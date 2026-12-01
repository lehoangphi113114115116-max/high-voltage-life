import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import cinematic from '../../video/cinematic-engineering-v3.json' with {type:'json'};
import energetic from '../../../voice/config/energetic-science-storyteller-v2.json' with {type:'json'};
import {directNarration} from '../../../voice/scripts/voice-director.mjs';
import settings from './voice-v3-1.json' with {type:'json'};

const root=resolve(import.meta.dirname,'../../..');
const run=join(root,'agent/runs/grid-frequency-v3-1');
const baseline=join(root,'agent/runs/grid-frequency-v3');
const read=async (dir,name)=>JSON.parse(await readFile(join(dir,name),'utf8'));
const old=await read(baseline,'voice.manifest.json');
const oldScenes=await read(baseline,'scenes.json');
const oldHook=old.narration.hookBeats;
const review=await readFile(join(import.meta.dirname,settings.review),'utf8');
const quotes=[...review.matchAll(/^> (.+)$/gmu)].map(([,line])=>line);
const hook=quotes.slice(0,quotes.length-oldScenes.length+1);
const body=oldScenes.slice(1);
assert.equal(hook.length,5);
assert.deepEqual(quotes.slice(hook.length),body.map(scene=>scene.join(' ')));
assert.equal(settings.synthesisSpeed,Number((cinematic.voice.speed*1.05).toFixed(3)));

const instructions=[
  {role:'hook',emphasis:'hàng triệu người',pauseAfter:{ms:365,reason:'sentence'}},
  {role:'surprise',emphasis:'khoan đã',pauseAfter:{ms:540,reason:'suspense'},
    ending:{phrase:'khoan đã',contour:'pivot'}},
  {role:'question',emphasis:'bao nhiêu điện',pauseAfter:{ms:520,reason:'question'},
    ending:{phrase:'bao nhiêu điện',contour:'open'}},
  {role:'phenomenon',emphasis:'rất quen thuộc',pauseAfter:{ms:625,reason:'reveal'},ending:false},
  {role:'surprise',emphasis:'50 héc',pauseAfter:{ms:645,reason:'climax'},ending:false},
].map((entry,i)=>({line:hook[i],...entry}));

const firstBody=body[0][0];
const voice=directNarration([...hook,firstBody].join(' '),
  text=>text.replace(/\b50 héc\b/giu,'năm mươi héc'),
  {...energetic.direction,pacing:cinematic.voice.pacing,maxDirectedPauseMs:cinematic.voice.maxDirectedPauseMs},
  {hookBeats:hook.length,useDirectedBoundaries:true,
    directions:[...instructions,{line:firstBody,role:'setup'}]});
const beats=[...voice.beats.slice(0,hook.length),...old.narration.beats.slice(oldHook)];
const scenes=[hook,...body];
assert.deepEqual(beats.map(beat=>beat.displayText),scenes.flat());
await mkdir(run,{recursive:true});
const save=(name,data)=>writeFile(join(run,name),JSON.stringify(data,null,2)+'\n');
await save('scenes.json',scenes);
await save('voice.manifest.json',{...old,displayText:scenes.flat().join('\n'),
  spokenText:beats.map(beat=>beat.spokenText).join('\n'),
  narration:{...old.narration,hookBeats:hook.length,synthesisSpeed:settings.synthesisSpeed,beats}});
console.log(run);
