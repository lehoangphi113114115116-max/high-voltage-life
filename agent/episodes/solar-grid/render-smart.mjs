import assert from 'node:assert/strict';
import {mkdir,mkdtemp,readFile,rm} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser,renderMedia,renderStill,selectComposition} from '@remotion/renderer';
import preset from '../../video/facebook-ready-hq-v5.json' with {type:'json'};

const root=resolve(import.meta.dirname,'../../..');
const entryPoint=join(root,'src/episodes/solar-grid/episode.tsx');
const work=join(root,'agent/runs/solar-grid/smart-revision');
await mkdir(work,{recursive:true});
const timing=JSON.parse(await readFile(join(root,'src/episodes/solar-grid/timing.json'),'utf8'));
const {video,renderer}=preset;
const fps=video.fps;
const cut=Math.ceil(timing.map.find(k=>k.visual===11).audio*fps);
const dir=await mkdtemp(join(work,'bundle-'));
const chromiumOptions={gl:renderer.gl};
const browserExecutable=process.env.HVL_CHROMIUM_EXECUTABLE||join(root,'scripts/chromium-3d.sh');
let browser;
try{
  const serveUrl=await bundle({entryPoint,outDir:dir,enableCaching:true,symlinkPublicDir:true});
  browser=await openBrowser('chrome',{chromiumOptions,browserExecutable,logLevel:'warn'});
  const common={serveUrl,chromiumOptions,browserExecutable,puppeteerInstance:browser,logLevel:'warn',timeoutInMilliseconds:120000};
  const id='HVL-SOLAR-GRID';
  if(process.argv.includes('--check')){
    for(const [mode,frames] of [['full',[8,34,91,130,195,282,330,752]],['bands',[752]]]){
      const inputProps={mode};
      const composition=await selectComposition({...common,id,inputProps});
      for(const frame of frames) await renderStill({...common,composition,inputProps,frame,
        imageFormat:'png',output:join(work,`check-${mode}-${frame}.png`)});
    }
  }else{
    const tail=process.argv.includes('--opening-tail');
    const question=timing.captions.find(c=>c.words.slice(0,5).map(w=>w.text).join(' ')==='Và làm sao hai nguồn');
    const patchStart=Math.ceil((question.start+.90)*fps);
    for(const [mode,frames] of (tail?[['full',[patchStart,cut-1]]]:
      [['full',[0,cut-1]],['bands',[cut,timing.durationInFrames-1]]])){
      if(process.argv.includes('--only-opening')&&mode!=='full')continue;
      if(process.argv.includes('--only-bands')&&mode!=='bands')continue;
      const inputProps={mode};
      const composition=await selectComposition({...common,id,inputProps});
      assert.equal(composition.durationInFrames,timing.durationInFrames);
      assert.equal(composition.width,video.width);
      assert.equal(composition.fps,fps);
      assert.equal(composition.height,mode==='full'?video.height:686);
      const total=frames[1]-frames[0]+1;
      let mark=0;
      await renderMedia({...common,composition,inputProps,frameRange:frames,
        outputLocation:join(work,mode==='full'?(tail?'opening-tail.mp4':'opening.mp4'):'bands.mp4'),codec:video.codec,crf:mode==='full'?video.crf:10,
        pixelFormat:video.pixelFormat,colorSpace:video.colorSpace,x264Preset:renderer.x264Preset,
        muted:true,imageFormat:renderer.imageFormat,concurrency:tail?1:renderer.concurrency,onProgress:({renderedFrames})=>{
          if(renderedFrames>=mark+120||renderedFrames===total&&mark!==total){
            mark=renderedFrames;
            console.log(`${mode} ${mark}/${total}`);
          }
        }});
    }
  }
}finally{
  await browser?.close({silent:true});
  await rm(dir,{recursive:true,force:true});
}
