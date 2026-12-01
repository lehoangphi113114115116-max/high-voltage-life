import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {mkdir,readFile,rename,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser,renderMedia,renderStill,selectComposition} from '@remotion/renderer';
import {checkRenderTypes} from '../../optimizer/production-log.mjs';

const root=resolve(import.meta.dirname,'../../..');
const revisedHook=process.argv.includes('--cinematic-v3-1');
const cinematic=revisedHook||process.argv.includes('--cinematic-v3');
const edition=revisedHook?'v3-1':cinematic?'v3':'v1';
const run=join(root,'agent/runs',`grid-frequency-${edition}`);
const code=join(root,'src/episodes/grid-frequency');
const entry=join(code,cinematic?'episode-v3.tsx':'episode.tsx');
const timingFile=join(code,cinematic?`timing-${edition}.json`:'timing.json');
const compositionId=cinematic?`HVL-Grid-Frequency-Cinematic-${edition.toUpperCase()}`:'HVL-Grid-Frequency-50Hz';
const timing=JSON.parse(await readFile(timingFile,'utf8'));
const mode=process.argv[2];
if(!['--still-qc','--final'].includes(mode))throw new Error('Chọn --still-qc hoặc --final sau khi nội dung được duyệt.');
await mkdir(run,{recursive:true});
checkRenderTypes({root,runDir:run,entry});
const hash=createHash('sha256');
const inputs=[entry,join(code,'model.tsx'),timingFile,import.meta.filename];
if(cinematic)inputs.push(join(root,'agent/video/cinematic-engineering-v3.json'),join(root,'public',timing.audioAsset));
for(const path of inputs)hash.update(await readFile(path));
const revision=hash.digest('hex');
const build=join(run,revision.slice(0,16));
if(cinematic&&mode==='--final'){
  const accepted=process.argv.find(arg=>arg.startsWith('--approved-review='))?.slice('--approved-review='.length);
  const prepared=JSON.parse(await readFile(join(run,'visual-review.json'),'utf8'));
  if(accepted!==revision || prepared.revision!==revision)throw new Error('Cần xác nhận duyệt đúng bộ khung hình V3.');
}
const site=join(build,'bundle');
const segments=join(build,'segments');
await mkdir(segments,{recursive:true});
if(!existsSync(join(site,'index.html'))){
  await bundle({entryPoint:entry,outDir:site,enableCaching:true,symlinkPublicDir:true,
    ...(revisedHook?{webpackOverride:config=>({...config,resolve:{...config.resolve,
      alias:{...config.resolve?.alias,'./timing-v3.json$':timingFile}}})}:{})});
}
const browserExecutable=process.env.HVL_CHROMIUM_EXECUTABLE||join(root,'scripts/chromium-3d.sh');
const chromiumOptions={gl:'swangle'};
const browser=await openBrowser('chrome',{chromiumOptions,browserExecutable,logLevel:'warn'});
const exec=(program,args)=>execFileSync(program,args,{cwd:root,encoding:'utf8',stdio:['ignore','pipe','inherit']});
try{
  const common={serveUrl:site,chromiumOptions,browserExecutable,puppeteerInstance:browser,logLevel:'warn'};
  const composition=await selectComposition({...common,id:compositionId});
  const {durationInFrames,fps,width,height}=composition;
  if(durationInFrames!==timing.durationInFrames||fps!==30||width!==1080||height!==1920)throw new Error('Thông số composition chưa đúng.');
  if(mode==='--still-qc'){
    const folder=join(run,'frames-qc');
    await mkdir(folder,{recursive:true});
    const choose=cinematic?{
      city:timing.cues.dipHook+.49,network:timing.cues.network+2.7,hydro:timing.cues.plant+.45,
      rotor:timing.cues.slowing+.63,governor:timing.cues.gate+1.38,agc:timing.cues.agc+1.12,
      battery:timing.cues.inject+.89,shedding:timing.cues.shed+.99,closing:(timing.cta.followFrame+14)/30,
    }:{city:timing.cues.dipHook+.38,dam:timing.cues.dam+.70,rotor:timing.cues.slowing+.6,
      governor:timing.cues.gate+.75,agc:timing.cues.agc+1.15,battery:timing.cues.inject+.71,
      ufls:timing.cues.shed+.9,closing:(timing.cta.followFrame+10)/30};
    if(revisedHook){
      delete choose.city;
      Object.assign(choose,{
        'hook-ac':timing.cues.tap+.38,
        'hook-city':timing.cues.crowd+1.82,
        'hook-load':timing.cues.dipHook+1.4,
        'hook-anticipation':timing.hook.reveal-.30,
        'hook-50hz':timing.hook.reveal+.38,
      });
    }
    const ordered=Object.entries(choose).sort((a,b)=>a[1]-b[1]);
    for(const [key,second] of ordered){
      await renderStill({...common,composition,frame:Math.round(second*fps),imageFormat:'jpeg',jpegQuality:87,
        output:join(folder,key+'.jpg'),scale:.6});
    }
    if(cinematic)await writeFile(join(run,'visual-review.json'),JSON.stringify({revision,composition:composition.id,
      durationInFrames,fps,width,height,frames:Object.fromEntries(ordered.map(([key,second])=>
        [key,Math.round(second*fps)]))},null,2)+'\n');
    console.log(folder);
  } else {
    const list=[];
    const segmentLength=300;
    for(let first=0;first<durationInFrames;first+=segmentLength){
      const last=Math.min(durationInFrames-1,first+segmentLength-1);
      const count=last-first+1;
      const name=String(first).padStart(5,'0')+'.mp4';
      const outputLocation=join(segments,name);
      const frames=existsSync(outputLocation)
        ? Number(exec('ffprobe',['-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',outputLocation])) : 0;
      if(frames!==count){
        const staged=join(segments,'working.mp4');
        let mark=0;
        await renderMedia({...common,composition,outputLocation:staged,codec:'h264',crf:18,pixelFormat:'yuv420p',colorSpace:'bt709',x264Preset:'veryfast',
          imageFormat:'jpeg',jpegQuality:90,muted:true,overwrite:true,concurrency:2,frameRange:[first,last],
          onProgress:({renderedFrames})=>{
            if(renderedFrames>=mark+30 || (renderedFrames===count&&mark!==count)){
              mark=renderedFrames;
              console.log(`${first+renderedFrames}/${durationInFrames} frames · ${new Date().toISOString()}`);
            }
          }});
        await rename(staged,outputLocation);
      }
      list.push(`file '${name}'`);
    }
    const file=join(segments,'concat.txt');
    await writeFile(file,list.join('\n')+'\n');
    const audio=existsSync(join(run,'mix.wav'))?join(run,'mix.wav'):join(root,'public',timing.audioAsset);
    const output=join(root,cinematic?`out/hvl-ai-giu-tan-so-50hz-${edition}.mp4`:'out/hvl-ai-giu-tan-so-50hz.mp4');
    const staged=join(build,'complete.mp4');
    await mkdir(join(root,'out'),{recursive:true});
    exec('ffmpeg',['-v','error','-xerror','-y','-f','concat','-safe','1','-i',file,
      '-i',audio,'-map','0:v:0','-map','1:a:0','-map_metadata','-1','-c:v','copy',
      '-af','apad','-c:a','aac','-b:a','192k','-t',String(durationInFrames/fps),'-movflags','+faststart',staged]);
    const {streams,format}=JSON.parse(exec('ffprobe',['-v','error','-show_entries',
      'stream=codec_name,codec_type,width,height,avg_frame_rate,nb_frames,pix_fmt:format=duration,size','-of','json',staged]));
    if(!streams.some(s=>s.codec_name==='h264'&&s.width===1080&&s.height===1920&&s.pix_fmt==='yuv420p'
      &&s.avg_frame_rate==='30/1'&&Number(s.nb_frames)===durationInFrames)
      ||!streams.some(s=>s.codec_name==='aac')||Math.abs(Number(format.duration)-durationInFrames/fps)>.045){
      throw new Error('Kết quả không đạt thông số xuất bản.');
    }
    await rename(staged,output);
    await writeFile(join(run,'output.json'),JSON.stringify({output,streams,format},null,2)+'\n');
    console.log(output);
  }
} finally {
  await browser.close({silent:true});
}
