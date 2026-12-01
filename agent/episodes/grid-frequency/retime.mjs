import assert from 'node:assert/strict';
import {copyFile, mkdir, readFile, writeFile} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {alignNarration, analyzeNarration, timedPhrases} from '../../narration-timing.mjs';
import {alignMotion} from '../../motion-plan.mjs';
import {closingBeat,splitClosing} from '../../video/closing.mjs';

const fps=30;
const root=resolve(import.meta.dirname,'../../..');
const run=resolve(process.argv[2]);
const revisedHook=process.argv.includes('--cinematic-v3-1');
const cinematic=revisedHook||process.argv.includes('--cinematic-v3');
const wav=join(run,'voice-final.wav');
const read=async name=>JSON.parse(await readFile(join(run,name),'utf8'));
const scenes=await read('scenes.json');
const report=await read('voice-final.report.json');
const narration=report.narration.beats;
assert.equal(report.voice,'Quốc Tuấn');
assert.equal(report.narration.profile,'energetic-science-storyteller-v2');
assert.equal(report.narration.mode,'continuous');
assert.deepEqual(narration.map(({displayText})=>displayText),scenes.flat());

const audio=analyzeNarration(wav,narration,report.narration.profile);
assert.notEqual(audio.pacing.status,'revise');
const durationInFrames=Math.ceil((audio.duration+.64)*fps);
if (!cinematic) {
  assert.ok(durationInFrames >= 90*fps && durationInFrames<=120*fps,'Thời lượng nằm ngoài khoảng 90–120 giây.');
}
const aligned=alignNarration(report.displayText,narration,audio);
let cursor=0;
const beatWords=narration.map(({displayText})=>{
  const wordCount=displayText.trim().split(/\s+/u).length;
  const words=aligned.karaoke.slice(cursor,cursor+wordCount);
  cursor+=wordCount;
  assert.equal(words.map(({text})=>text).join(' '),displayText);
  return words;
});
assert.equal(cursor,aligned.karaoke.length);
const closing=closingBeat({motion:{}});
const {cta}=splitClosing([closing],aligned.karaoke,fps,durationInFrames);
assert.ok(cta.startFrame < cta.commentFrame && cta.commentFrame < cta.followFrame);

const cueMap={
  tap:[0,'bật máy lạnh'], dipHook:[1,'tần số tụt'], inquiry:[2,'phát thêm'],
  dam:[3,'đập thủy điện'], turbine:[3,'tua-bin'], plant:[3,'máy phát quay'], network:[4,'máy biến áp'],
  balanced:[5,'năm mươi héc'], load:[6,'hàng loạt thiết bị'], mismatch:[7,'lượng nước'],
  inertia:[8,'nhả động năng'], slowing:[9,'chậm đi một chút'], falling:[9,'giảm theo'],
  primaryQuestion:[10,'chặn đà giảm'], governor:[12,'Bộ điều tốc'], sensor:[12,'tốc độ quay giảm'],
  gate:[12,'mở thêm cánh hướng nước'], water:[13,'nhận thêm nước'], morePower:[13,'tăng công suất'],
  pfr:[14,'điều tần sơ cấp'], offset:[15,'vẫn dưới'], agcLead:[16,'kéo nó về'],
  control:[17,'Trung tâm điều độ'], agc:[17,'AGC'], setpoint:[17,'các tổ máy tham gia'], near:[18,'trở về'],
  trip:[19,'ngừng phát'], loss:[20,'thiếu hụt'], bess:[21,'Pin lưu trữ'], inject:[21,'cấp thêm công suất'],
  spinning:[22,'còn dư công suất'], dispatch:[23,'nguồn dự phòng'], danger:[24,'vẫn không đủ'],
  relay:[25,'Rơ-le'], shed:[25,'cắt một phần phụ tải'], less:[26,'mức thiếu công suất giảm'],
  ufls:[27,'sa thải phụ tải'], conclusion:[28,'cả một hệ thống điều khiển'], end:[29,'giữ được nhịp'],
};
const hookCues=revisedHook?{
  tap:[0,'bật một chiếc máy lạnh'],crowd:[0,'hàng triệu người'],
  dipHook:[1,'Nhu cầu điện tăng lên'],inquiry:[2,'Các nhà máy điện'],
  anticipation:[3,'Điều thú vị là'],reveal:[4,'50 héc'],
}:null;
const mappedCues=hookCues?{
  ...Object.fromEntries(Object.entries(cueMap).filter(([, [index]])=>index>=3)
    .map(([key,[index,phrase]])=>[key,[index+scenes[0].length-3,phrase]])),
  ...hookCues,
}:cueMap;
const cues=Object.fromEntries(Object.entries(mappedCues).map(([id,[index,phrase]])=>{
  const words=beatWords[index];
  const [mark]=alignMotion({cues:[{phrase,change:id}]},words,fps);
  return [id,mark.frame/fps];
}));
let line=0;
const sceneTimes=scenes.map(lines=>{
  const start=narration[line].startMs/1000;
  line+=lines.length;
  return {start,end:narration[line-1].endMs/1000};
});
const captions=beatWords.flatMap(words=>{
  const sizes=timedPhrases(words).map(({text})=>text.split(' ').length);
  for(let i=1;i<sizes.length;i++){
    if(sizes[i]<3&&sizes[i-1]>3){
      const move=Math.min(3-sizes[i],sizes[i-1]-3);
      sizes[i]+=move;
      sizes[i-1]-=move;
    }
  }
  let from=0;
  return sizes.map(size=>{
    const part=words.slice(from,from+size);
    from+=size;
    return {start:part[0].startMs/1000,end:part.at(-1).endMs/1000+.12,
      words:part.map(({text,startMs,endMs})=>({text,start:startMs/1000,end:endMs/1000}))};
  });
});
for(let i=0;i<captions.length-1;i++) captions[i].end=Math.min(captions[i].end,captions[i+1].start);
assert.deepEqual(captions.flatMap(caption=>caption.words.map(({text})=>text)),aligned.karaoke.map(({text})=>text));
assert.ok(captions.every(({start,end,words},i)=>start<end && (!i || start>=captions[i-1].end)
  && words.every(({start:a,end:b},j)=>b>=a && (!j || a>=words[j-1].end))));
const edition=revisedHook?'grid-frequency-v3-1':cinematic?'grid-frequency-v3':'grid-frequency';
const audioAsset=`generated/${edition}/quoc-tuan.wav`;
const asset=join(root,'public',audioAsset);
await mkdir(resolve(asset,'..'),{recursive:true});
await copyFile(wav,asset);
const write=(file,data)=>writeFile(file,JSON.stringify(data,null,2)+'\n');
const hook=hookCues?{crowd:cues.crowd,anticipation:cues.anticipation,reveal:cues.reveal}:undefined;
if(hook)assert.ok(cues.tap<hook.crowd && hook.crowd<cues.dipHook && cues.dipHook<cues.inquiry
  && cues.inquiry<hook.anticipation && hook.anticipation<hook.reveal && hook.reveal<sceneTimes[1].start);
const result={audioAsset,durationInFrames,scenes:sceneTimes,cues,captions,cta,...(hook?{hook}:{})};
const timingName=revisedHook?'timing-v3-1.json':cinematic?'timing-v3.json':'timing.json';
await write(join(root,'src/episodes/grid-frequency',timingName),result);
await write(join(run,'pacing.json'),audio.pacing);
await write(join(run,'alignment.json'),{duration:audio.duration,voice:report.voice,speed:report.speed,
  words:aligned.karaoke,scenes:sceneTimes,cues,cta});
console.log(JSON.stringify({duration:audio.duration,length:durationInFrames/fps,sceneTimes,cues,voice:report.voice,
  pacing:audio.pacing.status,longestPause:Math.max(...audio.pacing.gaps.map(gap=>gap.durationMs))}));
