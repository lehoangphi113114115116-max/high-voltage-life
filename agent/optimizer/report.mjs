import {createReadStream} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {createInterface} from 'node:readline';
import {resolve} from 'node:path';

async function records(path, visit, optional = false) {
  try {
    const stream = createReadStream(path, {encoding:'utf8'});
    const lines = createInterface({input:stream,crlfDelay:Infinity});
    for await (const line of lines) {
      if (line.trim()) visit(JSON.parse(line));
    }
  } catch (error) {
    if (!optional || error.code !== 'ENOENT') throw error;
  }
}

const count = value => Number.isSafeInteger(value) && value >= 0;

export async function summarizeRun(runDir, events) {
  let trackedCommands = 0;
  let failedCommands = 0;
  let finalRenders = 0;
  let reviewStills = 0;
  await records(resolve(runDir,'commands.jsonl'), event => {
    if (typeof event.success !== 'boolean' || typeof event.stage !== 'string') throw new Error('Log lệnh không hợp lệ.');
    trackedCommands++;
    failedCommands += Number(!event.success);
    finalRenders += Number(event.stage === 'render');
    reviewStills += Number(event.stage === 'still');
  }, true);
  const tokenFields = ['input_tokens','cached_input_tokens','output_tokens','reasoning_tokens'];
  const totals = Object.fromEntries(tokenFields.map(field=>[field,null]));
  const measured = Object.fromEntries(tokenFields.map(field=>[field,0]));
  let turns = 0;
  if (events) await records(events, event => {
    if (event.type !== 'turn.completed' || !event.usage) return;
    turns++;
    for (const field of tokenFields) {
      const value = event.usage[field] ?? (field === 'reasoning_tokens' ? event.usage.reasoning_output_tokens : undefined);
      if (count(value)) {
        totals[field] = (totals[field] ?? 0) + value;
        measured[field]++;
      }
    }
  });
  const notes = await readFile(resolve(runDir,'optimizer-run.json'),'utf8').then(JSON.parse).catch(error=>{
    if (error.code !== 'ENOENT') throw error;
    return {};
  });
  return {tokens: totals, turnsWithTokenField: measured, reportedCliTurns: turns,
    trackedCommands, failedCommands, finalRenders, reviewStills,
    chatToolCalls: count(notes?.chatToolCalls) ? notes.chatToolCalls : null,
    repairAttempts: count(notes?.repairAttempts) ? notes.repairAttempts : null,
    reusedAssets: Array.isArray(notes?.reusedAssets) ? notes.reusedAssets.filter(asset=>typeof asset === 'string') : [],
    verifiedSavings: null};
}
