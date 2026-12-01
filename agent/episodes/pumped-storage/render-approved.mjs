import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {join, resolve} from 'node:path';
import {approvedScript} from '../../script-plan.mjs';
import {checkRenderTypes} from '../../optimizer/production-log.mjs';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition, openBrowser} from '@remotion/renderer';

const episode = import.meta.dirname;
const root = resolve(episode, '../../..');
const approval = JSON.parse(await readFile(join(episode,'approved-production.json'),'utf8'));
const scriptDir = join(episode,'approval');
const {topic} = JSON.parse(await readFile(join(scriptDir,'research.json'),'utf8'));
await approvedScript({runDir:scriptDir,topic,revision:approval.scriptRevision});
const exec = (program, args) => execFileSync(program,args,{cwd:root,encoding:'utf8'});
exec('sha256sum',['--quiet','--check',join(episode,'production-inputs.sha256')]);
if (process.argv[2] === '--verify') {
  console.log(`Bản duyệt ${approval.composition} · ${approval.durationInFrames} frame · SHA-256 đạt`);
  process.exit(0);
}
if (process.argv[2] !== '--render') {
  throw new Error('Dùng --verify để kiểm tra, hoặc --render sau khi người dùng đã duyệt.');
}
const run = join(root,'agent/runs/pumped-storage-v1.0-render');
await mkdir(run,{recursive:true});
checkRenderTypes({root,runDir:run,entry:approval.entry});

const renderBundle = join(run, 'render-bundle');
const segmentDir = join(run, 'segments');
await mkdir(segmentDir,{recursive:true});
if (!existsSync(join(renderBundle,'index.html'))) {
  await bundle({entryPoint: resolve(root, approval.entry), outDir:renderBundle, enableCaching:true, symlinkPublicDir:true});
}
const browserExecutable = process.env.HVL_CHROMIUM_EXECUTABLE || join(root,'scripts/chromium-3d.sh');
const chromiumOptions = {gl:'swangle'};
const browser = await openBrowser('chrome',{chromiumOptions,logLevel:'warn',browserExecutable});
try {
  const common = {serveUrl:renderBundle, chromiumOptions, logLevel:'warn', browserExecutable, puppeteerInstance:browser};
  const composition = await selectComposition({...common,id:approval.composition});
  if(composition.durationInFrames!==approval.durationInFrames || composition.fps!==30
      || composition.width!==1080 || composition.height!==1920) throw new Error('Composition differs from approval.');
  const boundaries = [0,120];
  while (boundaries.at(-1) + 300 < composition.durationInFrames) {
    boundaries.push(boundaries.at(-1) + 300);
  }
  boundaries.push(composition.durationInFrames);
  const segments = [];
  for (const [i,first] of boundaries.slice(0,-1).entries()) {
    const last=boundaries[i+1]-1;
    const count=last-first+1;
    const name=String(i+1).padStart(2,'0')+'.mp4';
    const outputLocation=join(segmentDir,name);
    segments.push(`file '${name}'\nduration ${(count/30).toFixed(9)}\n`);
    if (existsSync(outputLocation)) {
      const found=Number(exec('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=nb_frames','-of','csv=p=0',outputLocation]).trim());
      if (found===count) {
        console.log('Verified',i+1,first,last);
        continue;
      }
    }
    console.log('Start segment',i+1,first,last,new Date().toISOString());
    const startTime=Date.now();
    let mark=0;
    await renderMedia({...common,composition,outputLocation,codec:'h264',crf:18,x264Preset:'veryfast',imageFormat:'jpeg',
      jpegQuality:92, pixelFormat:'yuv420p', muted:true, overwrite:true, concurrency:2, frameRange:[first,last],
      onProgress:({renderedFrames})=>{
        if (renderedFrames>=mark+30 || (renderedFrames===count&&mark!==count)) {
          mark=renderedFrames;
          console.log('Rendered',i+1,renderedFrames,'/',count,'elapsed',Math.round((Date.now()-startTime)/1000),'s');
        }
      }});
    console.log('Finished',i+1,first,last,new Date().toISOString());
  }
  const list = join(segmentDir,'concat.txt');
  await writeFile(list,segments.join(''));
  await mkdir(join(root,'out'),{recursive:true});
  const output = join(root,'out/hvl-thuy-dien-tich-nang-quoc-tuan-v2.mp4');
  exec('ffmpeg',['-v','error','-xerror','-y','-f','concat','-safe','1','-i',list,
    '-i','public/generated/pumped-storage/quoc-tuan-v2.wav','-map','0:v:0','-map','1:a:0',
    '-map_metadata','-1','-c:v','copy','-af','apad','-c:a','aac','-b:a','192k','-t',
    String(composition.durationInFrames/composition.fps),'-movflags','+faststart',output]);
  const raw = exec('ffprobe',['-v','error','-show_entries','stream=codec_name,codec_type,width,height,avg_frame_rate,nb_frames',
    '-of','json',output]);
  const {streams} = JSON.parse(raw);
  const image = streams.find(item=>item.codec_type==='video');
  if (!image || image.codec_name!=='h264' || Number(image.nb_frames)!==composition.durationInFrames
      || image.avg_frame_rate!=='30/1' || image.width!==1080 || image.height!==1920
      || !streams.some(item=>item.codec_type==='audio' && item.codec_name==='aac')) {
    throw new Error(`Thông số MP4 không đạt: ${output}`);
  }
  console.log(output);
} finally {
  await browser.close({silent:true});
}
