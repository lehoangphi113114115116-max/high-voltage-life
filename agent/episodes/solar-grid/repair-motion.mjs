import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdir,readFile,rename,writeFile,copyFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {checkVisualMotion} from '../../video/check-visual-motion.mjs';
import master from '../../video/production-master-v5.json' with {type:'json'};

const root=resolve(import.meta.dirname,'../../..');
const run=join(root,'agent/runs/solar-grid');
const smart=process.argv.includes('--smart');
const source=smart?join(run,'smart-revision','combined.mp4'):join(run,'visual-motion-qc-candidate.mp4');
const work=join(run,smart?'smart-motion-repair':'motion-repair');
const slug=smart?'hvl-solar-grid-smart':'hvl-solar-grid';
const reportName=smart?'smart-facebook-hq-output.json':'facebook-hq-output.json';
const downloads=smart?'hvl-dien-mat-troi-va-dien-luoi-smart.mp4':'hvl-dien-mat-troi-va-dien-luoi.mp4';
const {video:v,audio:a,renderer}=JSON.parse(await readFile(join(root,master.delivery),'utf8'));
const ff=(...args)=>execFileSync('ffmpeg',['-hide_banner','-v','error','-xerror','-nostdin','-y',...args],
  {encoding:'utf8',maxBuffer:4*1024*1024});
const probe=file=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file],{encoding:'utf8'}));
const stream=(info,type)=>info.streams.find(s=>s.codec_type===type);
const total=Number(stream(probe(source),'video').nb_frames);
const second=frames=>(frames/v.fps).toFixed(8);
const frame=time=>Math.round(time*v.fps);
const marks=execFileSync('ffprobe',['-v','error','-skip_frame','nokey','-select_streams','v:0',
  '-show_entries','frame=best_effort_timestamp_time','-of','csv=p=0',source],{encoding:'utf8'});
const keys=[...new Set(marks.split('\n').filter(line=>/^\d/u.test(line)).map(line=>frame(parseFloat(line)))),total];
assert.deepEqual(keys,[...keys].sort((a,b)=>a-b));
const qc=master.continuousVisualMotion.qc;
const findings=smart?checkVisualMotion(source,qc).intervals:
  JSON.parse(await readFile(join(run,'visual-motion-qc.json'),'utf8')).full.intervals;
const activity=[];
for(const {start,end} of findings){
  const first=frame(start),last=frame(end);
  const previous=activity.at(-1);
  if(previous && first<=previous.last+3) previous.last=Math.max(last,previous.last);
  else activity.push({first,last});
}
const blocks=[];
for(const {first,last} of activity){
  const from=keys.findLast(k=>k<=Math.max(0,first-6));
  const to=keys.find(k=>k>=Math.min(total,last+13));
  const previous=blocks.at(-1);
  if(previous && from<=previous.to) previous.to=Math.max(to,previous.to);
  else blocks.push({from,to});
}
await mkdir(work,{recursive:true});

const amplitude=Number(process.env.HVL_DOLLY_AMPLITUDE??'.064');
const transform=({from,to})=>{
  const moves=activity.filter(move=>move.first>=from&&move.first<to).map(({first,last})=>{
    const a=Math.max(0,first-from-5);
    const peak=last-from;
    const b=Math.min(to-from-1,peak+20);
    const rise=`clip((in-${a})/${Math.max(1,peak-a)},0,1)`;
    const release=`clip((${b}-in)/${Math.max(1,b-peak)},0,1)`;
    return {zoom:`${amplitude}*min(${rise},${release})`,on:`between(n,${a},${b})`};
  });
  const zoom=moves.map(m=>m.zoom).join('+');
  const enable=moves.map(m=>m.on).join('+');
  return `perspective=x0='-W*.44*(${zoom})':y0='-H*.48*(${zoom})':x1='W+W*.56*(${zoom})':y1='-H*.48*(${zoom})':x2='-W*.44*(${zoom})':y2='H+H*.52*(${zoom})':x3='W+W*.56*(${zoom})':y3='H+H*.52*(${zoom})':sense=destination:interpolation=cubic:eval=frame:enable='${enable}'`;
};

const slices=[];
let prev=0;
for(const block of blocks){
  if(prev<block.from)slices.push({from:prev,to:block.from,change:false});
  slices.push({...block,change:true});prev=block.to;
}
if(prev<total)slices.push({from:prev,to:total,change:false});
for(let i=0;i<slices.length;i++){
  const slice=slices[i],path=join(work,`part-${i}.mp4`);
  const frames=slice.to-slice.from;
  const options=slice.change?['-vf',transform(slice),'-c:v','libx264','-profile:v','high','-preset',renderer.x264Preset,
    '-crf',String(v.crf),'-pix_fmt',v.pixelFormat,'-video_track_timescale','90000','-colorspace',v.colorSpace,
    '-color_primaries',v.colorSpace,'-color_trc',v.colorSpace,'-color_range','tv','-threads','2']:['-c:v','copy'];
  ff('-ss',second(slice.from),'-i',source,'-map','0:v:0','-an','-frames:v',String(frames),...options,path);
  assert.equal(Number(stream(probe(path),'video').nb_frames),frames,path);
  console.log(`${slice.change?'Dolly':'Giữ nguyên'} ${slice.from}–${slice.to}`);
}
const list=join(work,'parts.ffconcat');
await writeFile(list,'ffconcat version 1.0\n'+slices.map((slice,i)=>
  `file 'part-${i}.mp4'\nduration ${second(slice.to-slice.from)}`).join('\n')+'\n');
const staged=join(work,'verified.mp4');
ff('-f','concat','-safe','1','-i',list,'-i',source,'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',staged);
const info=probe(staged), video=stream(info,'video'), audio=stream(info,'audio');
assert.deepEqual([video.codec_name,video.profile,video.pix_fmt,video.color_space,video.width,video.height,video.avg_frame_rate,Number(video.nb_frames)],
  [v.codec,v.profile,v.pixelFormat,v.colorSpace,v.width,v.height,`${v.fps}/1`,total]);
assert.deepEqual([audio.codec_name,audio.profile,Number(audio.sample_rate),audio.channels],['aac','LC',a.sampleRate,a.channels]);
assert.equal(Number(info.format.duration),total/v.fps);
const audioHash=file=>ff('-i',file,'-map','0:a:0','-c','copy','-f','streamhash','-');
assert.equal(audioHash(staged),audioHash(source));
const full=checkVisualMotion(staged,qc);
const final=checkVisualMotion(staged,{...qc,from:full.duration-qc.finalSeconds});
const opening=smart?checkVisualMotion(staged,{...qc,to:10}):undefined;
await writeFile(join(work,'motion-qc.json'),JSON.stringify({full,final,opening},null,2)+'\n');
assert.deepEqual(full.intervals,[]);
assert.deepEqual(final.intervals,[]);
if(opening)assert.deepEqual(opening.intervals,[]);
const frameHashes=file=>ff('-i',file,'-map','0:v:0','-f','framemd5','-').split('\n')
  .filter(line=>/^0,/u.test(line)).map(line=>line.split(',').at(-1).trim());
const before=frameHashes(source),after=frameHashes(staged);
assert.equal(after.length,total);
for(const {from,to,change} of slices) if(!change)assert.deepEqual(after.slice(from,to),before.slice(from,to));
const loudnessText=execFileSync('bash',['-c','ffmpeg -nostdin -hide_banner -i "$1" -af loudnorm=print_format=json -f null - 2>&1','ffmpeg',staged],
  {encoding:'utf8'});
const loudness=JSON.parse(loudnessText.match(/\{\s*"input_i"[\s\S]*?\}/u)[0]);
assert.ok(Number(loudness.input_i)>=a.loudnessWindow[0]&&Number(loudness.input_i)<=a.loudnessWindow[1]);
assert.ok(Number(loudness.input_tp)<=a.maxTruePeak);
const output=join(root,'out',slug+'.mp4');
await mkdir(join(root,'out'),{recursive:true});
await rename(staged,output);
await copyFile(output,join('/workspace/shared/downloads',downloads));
await writeFile(join(run,reportName),JSON.stringify({output,...info,loudness,motion:{full,final,opening},
  repair:{method:'localized-dolly',activity,blocks,verifiedOriginalAudio:true,
    verifiedOriginalFrames:total-blocks.reduce((sum,block)=>sum+block.to-block.from,0)},
  postRenderDelivery:{...master.postRenderDelivery,status:'pending'}},null,2)+'\n');
console.log(output);
