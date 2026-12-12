import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdir,mkdtemp,readFile,rm,rename,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser,renderMedia,selectComposition} from '@remotion/renderer';
import currentMaster from './production-master-v5.json' with {type:'json'};
import {checkVisualMotion} from './check-visual-motion.mjs';
import {verifyVoiceTimeline,approveDelivery} from './voice-first.mjs';

const root=resolve(import.meta.dirname,'../..');
const [slug,approval]=process.argv.slice(2);
if(!/^[a-z][a-z0-9-]*$/u.test(slug??''))throw new Error('Usage: render-facebook.mjs <episode> --approved-review=<sha256>');
const run=join(root,'agent/runs',slug), source=join(root,'src/episodes',slug);
const review=JSON.parse(await readFile(join(run,'visual-review.json'),'utf8'));
const timing=JSON.parse(await readFile(join(source,'timing.json'),'utf8'));
const hash=createHash('sha256');
for(const input of review.input)hash.update(await readFile(join(root,input)));
assert.equal(review.revision,hash.digest('hex'));
assert.equal(approval,`--approved-review=${review.revision}`);
assert.ok(review.input.includes(`public/${timing.audioAsset}`));
const legacyDelivery='agent/video/facebook-ready-hq.json';
const isLegacy=review.input.includes('agent/video/production-master-v4.1.json') &&
  !review.input.includes('agent/video/production-master-v5.json');
const delivery=isLegacy?legacyDelivery:currentMaster.delivery;
assert.ok(review.input.includes(delivery),'Bản duyệt phải chứa preset xuất bản.');
const preset=JSON.parse(await readFile(join(root,delivery),'utf8'));
const {video:v,audio:a}=preset;
const voiceFirst=await verifyVoiceTimeline(join(root,'public',timing.audioAsset),timing,v.fps);
const renderer=preset.renderer??{gl:'swangle',concurrency:2,x264Preset:'fast',imageFormat:'png'};
const exec=(cmd,args)=>execFileSync(cmd,args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','pipe']});
const work=await mkdtemp(join(run,'final-hq-'));
const browserExecutable=process.env.HVL_CHROMIUM_EXECUTABLE||join(root,'scripts/chromium-3d.sh');
const chromiumOptions={gl:renderer.gl};
let browser;
try {
  const serveUrl=await bundle({entryPoint:join(source,'episode.tsx'),outDir:join(work,'bundle'),enableCaching:true,symlinkPublicDir:true});
  browser=await openBrowser('chrome',{chromiumOptions,browserExecutable,logLevel:'warn'});
  const common={serveUrl,chromiumOptions,browserExecutable,puppeteerInstance:browser,logLevel:'warn'};
  const composition=await selectComposition({...common,id:review.composition});
  assert.equal(composition.width,v.width);assert.equal(composition.height,v.height);
  assert.equal(composition.fps,v.fps);assert.equal(composition.durationInFrames,timing.durationInFrames);
  const picture=join(work,'picture.mp4'), staged=join(work,'complete.mp4');
  let mark=0;
  await renderMedia({...common,composition,outputLocation:picture,codec:v.codec,crf:v.crf,
    pixelFormat:v.pixelFormat,colorSpace:v.colorSpace,x264Preset:renderer.x264Preset,muted:true,
    imageFormat:renderer.imageFormat,concurrency:renderer.concurrency,onProgress:({renderedFrames})=>{
      if(renderedFrames>=mark+150||(renderedFrames===composition.durationInFrames&&mark!==renderedFrames)){
        mark=renderedFrames;console.log(`${mark}/${composition.durationInFrames}`);
      }
    }});
  exec('ffmpeg',['-y','-v','error','-i',picture,'-i',join(root,'public',timing.audioAsset),
    '-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-profile:a','aac_low',
    '-ar',String(a.sampleRate),'-ac',String(a.channels),'-b:a',a.aacBitrate,
    '-af','apad','-t',String(composition.durationInFrames/composition.fps),'-movflags','+faststart',staged]);
  const probe=JSON.parse(exec('ffprobe',['-v','error','-show_streams','-show_format','-of','json',staged]));
  const [pv,pa]=['video','audio'].map(type=>probe.streams.find(s=>s.codec_type===type));
  assert.equal(pv.profile,v.profile);assert.equal(pv.codec_name,v.codec);assert.equal(pv.pix_fmt,v.pixelFormat);
  assert.equal(pv.color_space,v.colorSpace);assert.equal(pv.avg_frame_rate,`${v.fps}/1`);
  assert.equal(Number(pv.nb_frames),composition.durationInFrames);
  assert.equal(pv.width,v.width);assert.equal(pv.height,v.height);
  assert.equal(pa.codec_name,'aac');assert.equal(pa.profile,'LC');
  assert.equal(Number(pa.sample_rate),a.sampleRate);assert.equal(pa.channels,a.channels);
  const loudness=exec('bash',['-c','ffmpeg -nostdin -hide_banner -i "$1" -af loudnorm=print_format=json -f null - 2>&1','ffmpeg',staged]);
  const values=JSON.parse(loudness.match(/\{\s*"input_i"[\s\S]*?\}/u)[0]);
  const [minimum,maximum]=a.loudnessWindow??[-16,-14];
  assert.ok(Number(values.input_i)>=minimum&&Number(values.input_i)<=maximum&&Number(values.input_tp)<=a.maxTruePeak,
    JSON.stringify(values));
  let motion;
  const qc=isLegacy?null:currentMaster.continuousVisualMotion?.qc;
  if(qc){
    const full=checkVisualMotion(staged,qc);
    const final=checkVisualMotion(staged,{...qc,from:Math.max(0,full.duration-qc.finalSeconds)});
    motion={full,final};
    await writeFile(join(run,'visual-motion-qc.json'),JSON.stringify(motion,null,2)+'\n');
    if(full.intervals.length||final.intervals.length){
      await rename(staged,join(run,'visual-motion-qc-candidate.mp4'));
      throw new Error('Phát hiện hình gần như đứng yên. Xem visual-motion-qc.json để sửa bản MP4 tạm theo phạm vi.');
    }
  }
  await mkdir(join(root,'out'),{recursive:true});
  const output=join(root,'out',`hvl-${slug}.mp4`);
  await approveDelivery(staged,voiceFirst,join(run,'voice-first-delivery.json'),output);
  await rename(staged,output);
  await writeFile(join(run,'facebook-hq-output.json'),JSON.stringify({
    output,loudness:values,...probe,...(motion?{motion}:{}),
    ...(!isLegacy&&currentMaster.postRenderDelivery?{
      postRenderDelivery:{...currentMaster.postRenderDelivery,status:'pending'}
    }:{})
  },null,2)+'\n');
  console.log(output);
}finally{
  await browser?.close({silent:true});
  await rm(work,{recursive:true,force:true});
}
