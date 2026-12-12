import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {after,test} from 'node:test';
import {approveDelivery,bindVoiceTimeline,checkSilence,lockNarration,requireDelivery,verifyVoiceTimeline} from './voice-first.mjs';

const work=mkdtempSync(join(tmpdir(),'hvl-voice-first-'));
after(()=>rmSync(work,{recursive:true,force:true}));
const fixture=(name,filter)=> {
  const path=join(work,name);
  execFileSync('ffmpeg',['-nostdin','-v','error','-y','-f','lavfi','-i',filter,'-c:a','pcm_s16le',path]);
  return path;
};
const short=fixture('short.wav','aevalsrc=if(between(t\\,0.6\\,1.27)\\,0\\,0.2*sin(2*PI*220*t)):s=24000:d=2');
const long=fixture('long.wav','aevalsrc=if(between(t\\,0.6\\,1.51)\\,0\\,0.2*sin(2*PI*220*t)):s=24000:d=2');
const shifted=fixture('shifted.wav','sine=f=220:sample_rate=24000:duration=2.3');
const allQuiet=fixture('quiet.wav','anullsrc=r=24000:cl=mono:d=2');
const audioReport={displayText:'Một nhịp. Hai nhịp.',narration:{mode:'continuous',beats:[
  {startMs:0,endMs:600,displayText:'Một nhịp.',pauseAfterMs:670,pauseAfterReason:'question'},
  {startMs:1270,endMs:2000,displayText:'Hai nhịp.'},
]}};
const timeline={durationInFrames:66,scenes:[0,1.3],cues:{second:1.3}};
const locked=await lockNarration(short,audioReport);

test('accept natural pauses and reject internal and fully silent audio',()=>{
  assert.equal(checkSilence(short).duration,2);
  assert.throws(()=>checkSilence(long),/0,8 giây/u);
  assert.throws(()=>checkSilence(allQuiet),/Không phát hiện lời đọc/u);
});
test('allow a deliberate pause only when its exact range was documented',()=>{
  const approved={start:.6,end:1.51,reason:'Nhịp suy ngẫm đã duyệt sau câu hỏi.'};
  assert.equal(checkSilence(long,[approved]).intentional.length,1);
  assert.throws(()=>checkSilence(long,[{...approved,start:.02}]),/0,8 giây/u);
  assert.throws(()=>checkSilence(long,[{...approved,reason:''}]),/0,8 giây/u);
});
test('tie visual cues to the finished voice and reject changed timing or padded master',async()=>{
  const voiceFirst=await bindVoiceTimeline(locked.lock,short,timeline);
  await verifyVoiceTimeline(short,{...timeline,voiceFirst});
  await assert.rejects(verifyVoiceTimeline(short,{...timeline,cues:{second:1.4},voiceFirst}),/Mốc dựng đã đổi/u);
  await assert.rejects(bindVoiceTimeline(locked.lock,shifted,timeline),/Master đã thay đổi thời lượng/u);
  await assert.rejects(verifyVoiceTimeline(short,timeline),/Thiếu khóa/u);
});
test('reject stale, absent or failed audio QC before Drive',async()=>{
  const voiceFirst=await bindVoiceTimeline(locked.lock,short,timeline);
  const mp4=join(work,'clean.mp4');
  execFileSync('ffmpeg',['-nostdin','-v','error','-y','-f','lavfi','-i','color=s=64x64:d=2.2',
    '-i',short,'-map','0:v:0','-map','1:a:0','-c:a','aac','-af','apad=pad_dur=0.20','-t','2.2',mp4]);
  const receipt=join(work,'receipt.json');
  await assert.rejects(requireDelivery(mp4),/Cần phiếu QC/u);
  await approveDelivery(mp4,voiceFirst,receipt);
  assert.equal((await requireDelivery(mp4,receipt)).status,'passed');
  await assert.rejects(requireDelivery(long,receipt),/không khớp/u);
  writeFileSync(receipt,JSON.stringify({status:'failed'}));
  await assert.rejects(requireDelivery(mp4,receipt),/không khớp/u);
});

test('flag an abrupt register reset at the matching sentence boundary',async()=>{
  const report=structuredClone(audioReport);
  report.narration.beats[0].registerHz=125;
  report.narration.beats[1].registerHz=220;
  await assert.rejects(lockNarration(short,report),/Rà điểm nối giọng/u);
  const {lock}=await lockNarration(short,report,{joinReviews:[{afterBeat:1,reason:'Đã rà chuyển cao độ vào câu hỏi.'}]});
  assert.equal(lock.joins[0].reviewRegister,true);
});
