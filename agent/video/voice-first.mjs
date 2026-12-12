import assert from 'node:assert/strict';
import {execFileSync,spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createReadStream,readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {analyzeNarration,alignNarration} from '../narration-timing.mjs';

export const maxNarrationSilence = .8;
export const sha256 = async path => {
  const digest = createHash('sha256');
  for await (const bytes of createReadStream(path)) digest.update(bytes);
  return digest.digest('hex');
};

export function checkSilence(path, intentionalPauses = []) {
  const {streams,format} = JSON.parse(execFileSync('ffprobe', [
    '-v','error','-select_streams','a:0','-show_entries','stream=duration:format=duration','-of','json',path,
  ],{encoding:'utf8'}));
  const duration = Number(streams?.[0]?.duration ?? format?.duration);
  assert.ok(streams?.length && duration > 0, 'Thiếu luồng âm thanh hợp lệ.');
  const r = spawnSync('ffmpeg',['-nostdin','-hide_banner','-nostats','-i',path,'-map','0:a:0',
    '-af',`silencedetect=n=-40dB:d=${maxNarrationSilence}`,'-f','null','-'],{encoding:'utf8'});
  if (r.status !== 0) throw new Error('Không chạy được silencedetect.', {cause:r.error??r.stderr});
  const gaps = [];
  let start;
  for (const [,kind,value] of r.stderr.matchAll(/silence_(start|end):\s*([+-]?[\d.]+(?:e[+-]?\d+)?)/giu)) {
    if (kind==='start') start = Number(value);
    else if (start!==undefined) {
      gaps.push({start,end:Number(value)});
      start = undefined;
    }
  }
  if (start!==undefined) gaps.push({start,end:duration});
  assert.ok(!gaps.some(g=>g.start<.02 && g.end>duration-.02), 'Không phát hiện lời đọc.');
  const intentional = [];
  const abnormal = [];
  for (const gap of gaps.filter(g=>g.end-g.start>maxNarrationSilence+1e-6)) {
    const approved = intentionalPauses.find(p=>typeof p.reason==='string'&&p.reason.trim()&&
      Number.isFinite(p.start)&&Number.isFinite(p.end)&&
      Math.abs(gap.start-p.start)<=.10&&Math.abs(gap.end-p.end)<=.10);
    if (approved) intentional.push({...gap,reason:approved.reason});
    else abnormal.push(gap);
  }
  if (abnormal.length) throw new Error('Khoảng im lặng trên 0,8 giây: '+
    abnormal.map(({start,end})=>`${start.toFixed(2)}–${end.toFixed(2)}s`).join(', '));
  return {duration,intentional};
}

export async function lockNarration(file, report, {intentionalPauses=[],joinReviews=[]}={}) {
  assert.ok(report?.narration?.beats?.length && report.narration.mode==='continuous',
    'Cần WAV lời đọc liền mạch và mốc nhịp từ TTS.');
  const {beats,profile}=report.narration;
  const speech=checkSilence(file,intentionalPauses);
  assert.ok(Math.abs(beats.at(-1).endMs/1000-speech.duration)<.15,'Mốc lời đọc không khớp WAV.');
  assert.ok(beats.every((b,i)=>Number.isFinite(b.startMs)&&Number.isFinite(b.endMs)&&b.endMs>b.startMs&&
    b.startMs>=(beats[i-1]?.endMs??0)), 'Mốc lời đọc không tuần tự.');
  const analysis=analyzeNarration(file,beats,profile);
  const rate=8000;
  const pcm=execFileSync('ffmpeg',['-nostdin','-v','error','-i',file,'-map','0:a:0','-ac','1',
    '-ar',String(rate),'-f','f32le','-'],{maxBuffer:Math.ceil(speech.duration*rate*4)+65536});
  const level=(a,b)=>{
    let sum=0,count=0;
    for(let i=Math.max(0,Math.floor(a*rate));i<Math.min(pcm.length/4,Math.floor(b*rate));i++){
      const v=pcm.readFloatLE(i*4);
      if(Math.abs(v)<.012)continue;
      sum+=v*v;count++;
    }
    return count>30?10*Math.log10(sum/count):null;
  };
  // Report rhythm at joined beats separately from silences inside a sentence.
  const joins=beats.slice(0,-1).map((beat,i)=>{
    const next=beats[i+1];
    const gap=analysis.pacing.gaps.find(g=>g.startMs<=beat.endMs+50&&g.endMs>=next.startMs-50);
    const tail=level(Math.max(beat.startMs/1000,(gap?.startMs??beat.endMs)/1000-.30),(gap?.startMs??beat.endMs)/1000);
    const head=level((gap?.endMs??next.startMs)/1000,Math.min(next.endMs/1000,(gap?.endMs??next.startMs)/1000+.30));
    const levelChangeDb=tail===null||head===null?null:Number((head-tail).toFixed(1));
    const registerChange=beat.registerHz>0&&next.registerHz>0
      ? Number((12*Math.log2(next.registerHz/beat.registerHz)).toFixed(2)) : null;
    return {registerChange,reviewRegister:registerChange!==null&&Math.abs(registerChange)>6,levelChangeDb,reviewLevel:levelChangeDb!==null&&Math.abs(levelChangeDb)>10,afterBeat:i+1,time:next.startMs/1000,quietMs:gap?.durationMs??0,
      authoredMs:beat.pauseAfterMs??0,reason:beat.pauseAfterReason??'sentence'};
  });
  const unresolved=joins.filter(j=>(j.reviewLevel||j.reviewRegister)&&
    !joinReviews.some(r=>r.afterBeat===j.afterBeat&&typeof r.reason==='string'&&r.reason.trim()));
  if(unresolved.length)throw new Error('Rà điểm nối giọng tại giây '+unresolved.map(j=>j.time.toFixed(2)).join(', '));
  const lock={version:1,source:resolve(file),sha256:await sha256(file),
    duration:speech.duration,intentionalPauses,joins,joinReviews};
  return {lock,...analysis,...alignNarration(report.displayText,beats,analysis)};
}

export async function bindVoiceTimeline(lock, master, timeline, fps=30) {
  assert.equal(await sha256(lock.source),lock.sha256,'WAV nguồn đã đổi sau khi căn lời.');
  const {duration}=checkSilence(master,lock.intentionalPauses);
  assert.ok(Math.abs(lock.duration-duration)<=.055,'Master đã thay đổi thời lượng mạch lời.');
  const {durationInFrames,scenes=[],cues={}}=timeline;
  assert.ok(Number.isInteger(durationInFrames)&&durationInFrames/fps>=duration-.001&&
    durationInFrames/fps-duration<=.6,'Timeline phải kết thúc theo WAV.');
  assert.ok(scenes.every((t,i)=>Number.isFinite(t)&&t>=0&&t<duration&&(i===0||t>scenes[i-1]))&&
    Object.values(cues).every(t=>Number.isFinite(t)&&t>=0&&t<duration),'Mốc hình vượt hoặc sai thứ tự WAV.');
  return {...lock,masterSha256:await sha256(master),durationInFrames,fps,
    timelineSha256:createHash('sha256').update(JSON.stringify({durationInFrames,scenes,cues,tracks:timeline.tracks})).digest('hex')};
}

export async function verifyVoiceTimeline(master, timeline, fps=30) {
  const {voiceFirst}=timeline;
  assert.equal(voiceFirst?.version,1,'Thiếu khóa Voiceover-First. Hoàn thiện WAV trước khi dựng.');
  const sealed=await bindVoiceTimeline(voiceFirst,master,timeline,fps);
  assert.equal(sealed.masterSha256,voiceFirst.masterSha256,'Master đã đổi sau khi căn lời.');
  assert.equal(sealed.timelineSha256,voiceFirst.timelineSha256,'Mốc dựng đã đổi sau khi căn lời.');
  return sealed;
}

export async function approveDelivery(file, seal, receiptPath, output=file) {
  assert.equal(seal?.version,1,'Thiếu Voiceover-First trước khi bàn giao.');
  const audio=checkSilence(file,seal.intentionalPauses);
  assert.ok(Math.abs(audio.duration-seal.durationInFrames/seal.fps)<.13,'Thời lượng tiếng trong MP4 lệch timeline đã khóa.');
  const receipt={version:1,status:'passed',sourceSha256:seal.sha256,masterSha256:seal.masterSha256,
    output:resolve(output),sha256:await sha256(file),audio,intentionalPauses:seal.intentionalPauses};
  writeFileSync(receiptPath,JSON.stringify(receipt,null,2)+'\n');
  return receipt;
}

export async function requireDelivery(file, receiptPath) {
  assert.ok(receiptPath,'Cần phiếu QC âm thanh để bàn giao Drive.');
  const receipt=JSON.parse(readFileSync(receiptPath,'utf8'));
  assert.ok(receipt.version===1&&receipt.status==='passed'&&receipt.sha256===await sha256(file),
    'Phiếu QC âm thanh không khớp tệp bàn giao.');
  checkSilence(file,receipt.intentionalPauses);
  return receipt;
}

if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  const [mode,file,receipt]=process.argv.slice(2);
  if (mode==='check'&&file) console.log(JSON.stringify(checkSilence(file,receipt?JSON.parse(readFileSync(receipt,'utf8')):[])));
  else if (mode==='delivery'&&file&&receipt) console.log(JSON.stringify(await requireDelivery(file,receipt)));
  else throw new Error('voice-first.mjs check <audio> [intentional-pauses.json] | delivery <mp4> <receipt.json>');
}
