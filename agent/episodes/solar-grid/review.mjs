import {mkdir, mkdtemp, rm} from 'node:fs/promises';
import {join, resolve} from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {checkRenderTypes} from '../../optimizer/production-log.mjs';

const root = resolve(import.meta.dirname,'../../..');
const entryPoint = join(root,'src/episodes/solar-grid/episode.tsx');
const runDir = join(root,'agent/runs/solar-grid');
const output = resolve(process.argv[2] ?? join(runDir,'frames'));
const options = process.argv.slice(3);
const slugs = options.find(arg=>arg.startsWith('--only='))?.slice(7).split(',');
await mkdir(runDir,{recursive:true});
await mkdir(output,{recursive:true});
checkRenderTypes({root,runDir,entry:entryPoint});
const bundleDir = await mkdtemp(join(runDir,'review-bundle-'));
const width = 1080, height = 1920, fps = 30;
const moments = [
  ['01-nhu-cau',6],['02-dan-pin-dc',21],['03-inverter',29],['04-hoa-luoi',40],
  ['05-hai-nguon',56],['06-may-che',65],['06-ban-dem',72],['07-phat-du',82],
  ['08-zero-export',96],['09-mat-luoi',108],['10-sac-pin',121],['10-du-phong',129],['10-tai-du-phong',131.3],['11-tong-ket-cta',143],
];
let browser;
try {
  const site = await bundle({entryPoint,outDir:bundleDir,enableCaching:true,symlinkPublicDir:true});
  const browserExecutable = process.env.HVL_CHROMIUM_EXECUTABLE || join(root,'scripts/chromium-3d.sh');
  const chromiumOptions = {gl:'swangle'};
  browser = await openBrowser('chrome',{chromiumOptions,browserExecutable,logLevel:'warn'});
  const common = {serveUrl:site,chromiumOptions,browserExecutable,puppeteerInstance:browser,logLevel:'warn'};
  const inputProps={referenceTiming:true};
  const composition = await selectComposition({...common,inputProps,id:'HVL-SOLAR-GRID'});
  if(composition.width!==width || composition.height!==height || composition.fps!==fps) throw new Error('Unexpected review composition format.');
  for(const [name,t] of moments) {
    if(slugs && !slugs.includes(name)) continue;
    await renderStill({...common,composition,inputProps,frame:Math.round(t*fps),imageFormat:'png',output:join(output,`${name}.png`)});
    console.log(`Keyframe ${name}`);
  }
} finally {
  await browser?.close({silent:true});
  await rm(bundleDir,{recursive:true,force:true});
}
