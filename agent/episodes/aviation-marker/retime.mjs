import assert from 'node:assert/strict';
import {copyFile,mkdir,readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {alignNarration,analyzeNarration,timedPhrases} from '../../narration-timing.mjs';
import {alignMotion} from '../../motion-plan.mjs';
import {closingBeat,splitClosing} from '../../video/closing.mjs';

const root=resolve(import.meta.dirname,'../../..');
const run=join(root,'agent/runs/aviation-marker');
const read=async name=>JSON.parse(await readFile(join(run,name),'utf8'));
const wav=join(run,'voice-final.wav');
const [scenes,report]=await Promise.all([read('scenes.json'),read('voice-final.report.json')]);
const beats=report.narration.beats;
assert.deepEqual(beats.map(x=>x.displayText),scenes.flat());
assert.equal(report.voice,'Quốc Tuấn');
assert.equal(report.speed,.99225);
const audio=analyzeNarration(wav,beats,report.narration.profile);
assert.notEqual(audio.pacing.status,'revise');
const fps=30;
const durationInFrames=Math.ceil((audio.duration+.6)*fps);
const {karaoke}=alignNarration(report.displayText,beats,audio);
let sentence=0,token=0;
const sceneTimes=scenes.map(group=>{
  const first=sentence;
  sentence+=group.length;
  return beats[first].startMs/1000;
});
const wordsByBeat=beats.map(({displayText})=>{
  const words=displayText.split(/\s+/u);
  const timed=karaoke.slice(token,token+words.length);
  assert.deepEqual(timed.map(word=>word.text),words);
  token+=words.length;
  return timed;
});
assert.equal(token,karaoke.length);
const phrases={
  tower:[1,'dựng một đường dây'], helicopter:[2,'Từ buồng lái'], risk:[2,'sợi dây mảnh'],
  paint:[3,'màu cam'], install:[4,'lắp một quả cầu'], plate:[5,'một tấm phẳng'],
  contrast:[6,'Trắng hoặc đỏ'], multiple:[7,'Nhiều quả cầu'], split:[8,'hai nửa vỏ'],
  light:[9,'đèn cảnh báo'], reveal:[10,'quả cầu cảnh báo hàng không'],
};
const cues=Object.fromEntries(Object.entries(phrases).map(([key,[scene,phrase]])=>{
  const offset=scenes.slice(0,scene).flat().length;
  const index=scenes[scene].findIndex(line=>line.includes(phrase));
  assert.notEqual(index,-1,phrase);
  const [cue]=alignMotion({cues:[{phrase,change:key}]},wordsByBeat[offset+index],fps);
  return [key,cue.frame/fps];
}));
const captions=wordsByBeat.flatMap(words=>{
  let i=0;
  return timedPhrases(words).map(({text})=>{
    const chunk=words.slice(i,i+=text.split(' ').length);
    return {start:chunk[0].startMs/1000,end:chunk.at(-1).endMs/1000+.09,
      words:chunk.map(({text,startMs,endMs})=>({text,start:startMs/1000,end:endMs/1000}))};
  });
});
for(let i=0;i<captions.length-1;i++)captions[i].end=Math.min(captions[i].end,captions[i+1].start);
const {cta}=splitClosing([closingBeat({motion:{}})],karaoke,fps,durationInFrames);
const audioAsset='generated/aviation-marker/facebook-master.wav';
await mkdir(join(root,'public/generated/aviation-marker'),{recursive:true});
await copyFile(wav,join(root,'public/generated/aviation-marker/quoc-tuan.wav'));
const timing={durationInFrames,audioAsset,scenes:sceneTimes,cues,captions,cta};
await writeFile(join(root,'src/episodes/aviation-marker/timing.json'),JSON.stringify(timing,null,2)+'\n');
await writeFile(join(run,'pacing.json'),JSON.stringify(audio.pacing,null,2)+'\n');
console.log(JSON.stringify({seconds:durationInFrames/fps,cues,words:karaoke.length}));
