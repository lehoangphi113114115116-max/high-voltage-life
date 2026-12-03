import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import story from '../../video/story-policy.json' with {type:'json'};

const root=resolve(import.meta.dirname,'../../..');
const run=join(root,'agent/runs/aviation-marker');
const review=await readFile(join(import.meta.dirname,'ban-duyet.md'),'utf8');
const segmenter=new Intl.Segmenter('vi',{granularity:'sentence'});
const scenes=[...review.matchAll(/^> (.+)$/gmu)].map(([,p])=>[...segmenter.segment(p)].map(s=>s.segment.trim()));
assert.equal(scenes.length,11);
assert.equal(scenes.at(-1).at(-1),story.cta.narration);
await mkdir(run,{recursive:true});
const save=(name,data)=>writeFile(join(run,name),JSON.stringify(data,null,2)+'\n');
await save('scenes.json',scenes);
await writeFile(join(run,'voice.txt'),scenes.flat().join('\n')+'\n');
const directions=scenes.flatMap((lines,scene)=>lines.map((line)=>{
  if(scene===0)return {line,role:'hook',...(line.endsWith('?')?{emphasis:'lắp nó lên đó',pauseAfter:{ms:480,reason:'question'}}:{})};
  if(line===story.cta.narration)return {line,role:'cta'};
  if(line.endsWith('?'))return {line,role:'microhook',pauseAfter:{ms:470,reason:'question'}};
  if(/dòng tuần hoàn có thể rất lớn|hai điện trở rời|Tải vẫn có điện/u.test(line))
    return {line,role:'result',pauseAfter:{ms:550,reason:'observe'}};
  return {line,role:'explanation'};
}));
await save('direction.json',directions);
const output=join(run,'voice.manifest.json');
execFileSync(process.execPath,['voice/scripts/prepare-script.mjs',join(run,'voice.txt'),output,
  '--production-master=v4.1','--hook-beats='+scenes[0].length,'--direction-map='+join(run,'direction.json')],{cwd:root,stdio:'inherit'});
const manifest=JSON.parse(await readFile(output,'utf8'));
assert.equal(manifest.narration.synthesisSpeed,.99225);
