import {createHash} from 'node:crypto';
import {mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser,renderStill,selectComposition} from '@remotion/renderer';
import {checkRenderTypes} from '../../optimizer/production-log.mjs';
const root=resolve(import.meta.dirname,'../../..');
const run=join(root,'agent/runs/aviation-marker');
const source=join(root,'src/episodes/aviation-marker');
const entry=join(source,'episode.tsx');
const timing=JSON.parse(await readFile(join(source,'timing.json'),'utf8'));
const folder=join(run,'frames-qc');
await mkdir(folder,{recursive:true});
checkRenderTypes({root,runDir:run,entry});
const browserExecutable=process.env.HVL_CHROMIUM_EXECUTABLE||join(root,'scripts/chromium-3d.sh');
const chromiumOptions={gl:'swangle'};
const outDir=await mkdtemp(join(run,'review-bundle-'));
let browser;
try{
  const site=await bundle({entryPoint:entry,outDir,enableCaching:true,symlinkPublicDir:true});
  browser=await openBrowser('chrome',{chromiumOptions,browserExecutable,logLevel:'warn'});
  const common={serveUrl:site,chromiumOptions,browserExecutable,puppeteerInstance:browser,logLevel:'warn'};
  const composition=await selectComposition({...common,id:'HVL-AVIATION-MARKER'});
  if(composition.durationInFrames!==timing.durationInFrames)throw new Error('Timeline đã thay đổi trong lúc chuẩn bị bộ duyệt.');
  const {cues:c,cta}=timing;
  const moments={hook:2.6,river:timing.scenes[1]+.10,line:c.tower+2.75,helicopter:timing.scenes[2]+1.42,
    pilot:c.risk+.45,paint:c.paint+.67,assembly:c.install+.45,visibility:c.install+3.1,plate:c.plate+3.85,
    colors:c.contrast+1.75,span:c.multiple+2.04,cutaway:c.split+1.36,night:timing.scenes[9]+2.0,
    beacon:c.light+1.70,closing:(cta.followFrame+10)/30};
  const frames=Object.fromEntries(Object.entries(moments).map(([key,t])=>[key,Math.round(t*composition.fps)]));
  for(const [key,frame] of Object.entries(frames)){
    await renderStill({...common,composition,frame,imageFormat:'png',
      output:join(folder,key+'.png'),scale:1});
  }
  const input=['src/episodes/aviation-marker/episode.tsx','src/episodes/aviation-marker/objects.tsx',
    'src/episodes/aviation-marker/timing.json','src/episodes/lightning-shield-500kv/world-visual-review.tsx',
    'src/episodes/corona-ring-500kv/model.tsx','src/episodes/breaker-500kv/model.tsx',
    'src/compositions/ClosingCta.tsx','src/illustration/motion.ts','src/illustration/transformer-housing.ts',
    'agent/episodes/aviation-marker/ban-duyet.md','agent/episodes/aviation-marker/research.md',
    'agent/video/production-master-v4.1.json','agent/video/facebook-ready-hq.json',`public/${timing.audioAsset}`];
  const hash=createHash('sha256');
  for(const name of input)hash.update(await readFile(join(root,name)));
  await writeFile(join(run,'visual-review.json'),JSON.stringify({
    revision:hash.digest('hex'),composition:composition.id,width:composition.width,height:composition.height,
    fps:composition.fps,durationInFrames:composition.durationInFrames,frames,input
  },null,2)+'\n');
}finally{
  await browser?.close({silent:true});
  await rm(outDir,{recursive:true,force:true});
}
