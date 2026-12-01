import {spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {appendFileSync, closeSync, fstatSync, mkdirSync, openSync, readSync, writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const diagnostic = /\b(?:error|failed|failure|warning|exception|traceback)\b/iu;

function logTail(file) {
  const fd = openSync(file, 'r');
  try {
    const size = fstatSync(fd).size;
    const position = Math.max(0, size - 24 * 1024);
    const bytes = Buffer.alloc(size - position);
    const length = readSync(fd, bytes, 0, bytes.length, position);
    return bytes.subarray(0, length).toString('utf8').split(/[\n\r]+/u);
  } finally {
    closeSync(fd);
  }
}

export function runLogged({root, runDir, stage, command, args, env = process.env}) {
  const logs = resolve(runDir, 'logs');
  mkdirSync(logs, {recursive: true});
  const file = resolve(logs, `${stage}-${randomUUID().slice(0,8)}.log`);
  const fd = openSync(file, 'wx');
  const start = Date.now();
  let result;
  try {
    result = spawnSync(command, args, {cwd: root, env, stdio: ['ignore', fd, fd]});
  } finally {
    closeSync(fd);
  }
  const success = result.status === 0;
  const seconds = Math.round((Date.now() - start) / 10) / 100;
  appendFileSync(resolve(runDir, 'commands.jsonl'), JSON.stringify({stage, success, seconds,
    exitCode: result.status, signal: result.signal, log: file}) + '\n');
  if (!success) {
    const tail = logTail(file);
    const relevant = tail.filter(line => diagnostic.test(line));
    const excerpt = (relevant.length ? relevant : tail.filter(line => line.trim())).slice(-6);
    throw new Error([`${stage} thất bại (${result.error?.message ?? result.status ?? result.signal}). Log: ${file}`,
      ...excerpt.map(line => line.trim().slice(0,320))].join('\n'));
  }
  const warnings = logTail(file).filter(line => /\bwarn(?:ing)?\b/iu.test(line)).slice(-2);
  console.log(`${stage} đạt (${seconds}s). Log: ${file}`);
  for (const warning of warnings) console.warn(warning.trim().slice(0,320));
}

export function checkRenderTypes({root, runDir, entry}) {
  mkdirSync(runDir, {recursive: true});
  const path = resolve(runDir, `tsconfig.render-${randomUUID().slice(0,8)}.json`);
  writeFileSync(path, JSON.stringify({extends: resolve(root, 'tsconfig.json'),
    files: [resolve(root, entry)], include: [], compilerOptions: {noEmit: true}}));
  return runLogged({root, runDir, stage: 'typecheck', command: 'node_modules/.bin/tsc', args: ['-p', path]});
}
