import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {access,readFile,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
import preset from '../../video/facebook-ready-hq-v5.json' with {type:'json'};

const root=resolve(import.meta.dirname,'../../..');
const run=join(root,'agent/runs/solar-grid');
const work=join(run,'smart-revision');
const timing=JSON.parse(await readFile(join(root,'src/episodes/solar-grid/timing.json'),'utf8'));
const {video:v,renderer}=preset;
const cut=Math.ceil(timing.map.find(k=>k.visual===11).audio*v.fps);
const total=timing.durationInFrames;
const body=total-cut;
const base=join(run,'visual-motion-qc-candidate.mp4');
const approved=join(root,'out/hvl-solar-grid.mp4');
let opening=join(work,'opening.mp4');
const strips=join(work,'bands.mp4');
const end=join(work,'body.mp4');
const combined=join(work,'combined.mp4');
const sec=frames=>(frames/v.fps).toFixed(8);
const ff=(...args)=>execFileSync('ffmpeg',['-hide_banner','-v','error','-xerror','-nostdin','-y',...args],
  {encoding:'utf8',maxBuffer:4*1024*1024});
const probe=file=>JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',file],{encoding:'utf8'}));
const stream=(probe,type)=>probe.streams.find(s=>s.codec_type===type);
const counts=file=>Number(stream(probe(file),'video').nb_frames);
assert.equal(counts(opening),cut);
const tail=join(work,'opening-tail.mp4');
if(await access(tail).then(()=>true,()=>false)){
  const first=cut-counts(tail);
  assert.ok(first>=0&&first<cut);
  const updated=join(work,'opening-updated.mp4');
  ff('-i',opening,'-i',tail,'-filter_complex_threads','2','-filter_complex',
    `[0:v]trim=end_frame=${first},setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0,settb=1/90000,setpts=N*3000[v]`,
    '-map','[v]','-r',String(v.fps),'-fps_mode','cfr','-frames:v',String(cut),'-an','-c:v','libx264','-profile:v','high','-crf',String(v.crf),
    '-preset',renderer.x264Preset,'-pix_fmt',v.pixelFormat,'-colorspace',v.colorSpace,'-color_trc',v.colorSpace,
    '-color_primaries',v.colorSpace,'-color_range','tv','-video_track_timescale','90000','-threads','2',updated);
  assert.equal(counts(updated),cut);
  opening=updated;
}
assert.equal(counts(strips),body);
const patch='[1:v]split[top0][bottom0];[top0]crop=1080:146:0:0[top];[bottom0]crop=1080:540:0:146[bottom];[0:v][top]overlay=0:170:shortest=1[mid];[mid][bottom]overlay=0:1220:shortest=1[picture]';
if(!process.argv.includes('--join-only')){
  ff('-ss',sec(cut),'-i',base,'-i',strips,'-filter_complex_threads','2','-filter_complex',patch,'-map','[picture]',
    '-frames:v',String(body),'-an','-c:v','libx264','-profile:v','high','-crf',String(v.crf),'-preset',renderer.x264Preset,
    '-pix_fmt',v.pixelFormat,'-colorspace',v.colorSpace,'-color_trc',v.colorSpace,'-color_primaries',v.colorSpace,
    '-color_range','tv','-video_track_timescale','90000','-threads','2',end);
}
assert.equal(counts(end),body);
const list=join(work,'smart.ffconcat');
await writeFile(list,`ffconcat version 1.0\nfile '${basename(opening)}'\nduration ${sec(cut)}\nfile 'body.mp4'\n`);
ff('-f','concat','-safe','1','-i',list,'-i',approved,'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',combined);
assert.equal(counts(combined),total);
const audioHash=file=>ff('-i',file,'-map','0:a:0','-c','copy','-f','streamhash','-');
assert.equal(audioHash(combined),audioHash(approved));
console.log(`Video ${cut} frame mở đầu, vùng chữ trên ${body} frame thân bài, âm thanh khớp bản đã duyệt.`);
