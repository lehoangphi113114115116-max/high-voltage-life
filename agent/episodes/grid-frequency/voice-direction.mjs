import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {join, resolve} from 'node:path';

const run = resolve(process.argv[2]);
const cinematic = process.argv.includes('--cinematic-v3');
const script = await readFile(join(import.meta.dirname,'ban-duyet.md'),'utf8');
const segmenter = new Intl.Segmenter('vi',{granularity:'sentence'});
const scenes = [...script.matchAll(/^> (.*)$/gm)].map(([,text]) =>
  [...segmenter.segment(text)].map(({segment})=>segment.trim()));
const lines = scenes.flat();
const directions = [
  ['hook','bật máy lạnh',160], ['surprise','tần số tụt',240,'climax'], ['question','phát thêm',330,'question'],
  ['setup','đập thủy điện',180], ['setup','điện đến thành phố',210], ['explanation','năm mươi héc',245],
  ['phenomenon','cùng lúc',178], ['consequence','chưa kịp tăng',245], ['explanation','nhả động năng',190],
  ['discovery','giảm theo',280,'reveal'], ['microhook','chặn đà giảm',328,'question'],
  ['explanation','chặn đà giảm',206], ['solution','mở thêm cánh hướng nước',212],
  ['solution','tăng công suất',202], ['result','điều tần sơ cấp',278],
  ['surprise','vẫn dưới năm mươi héc',242,'suspense'], ['microhook','kéo nó về',298,'question'],
  ['explanation','AGC',232], ['result','gần năm mươi héc',275],
  ['microhook','đột nhiên ngừng phát',346,'question'], ['consequence','ngay lập tức',245],
  ['solution','cấp thêm công suất',195], ['solution','còn dư công suất',172],
  ['explanation','nguồn dự phòng',274], ['microhook','vẫn không đủ',340,'question'],
  ['solution','cắt một phần phụ tải',204], ['explanation','mức thiếu công suất giảm',200],
  ['result','sa thải phụ tải theo tần số thấp',282], ['conclusion','cả một hệ thống điều khiển',218],
  ['conclusion','giữ được nhịp',280], ['cta','comment'],
];
if (lines.length !== directions.length || scenes.length !== 9) throw new Error('Lời thoại không khớp bản duyệt 50 Hz.');
const v3Pauses = [
  [360], [565,'climax'], [470,'question'],
  [380], [410], [570,'observe'], [370], [430], [390], [570,'climax'], [490,'question'],
  [390], [410], [545,'observe'], [730,'observe'],
  [555,'climax'], [470,'question'], [405], [680,'observe'],
  [485,'question'], [610,'climax'], [425], [430], [640,'transition'],
  [470,'question'], [420], [550,'observe'], [670,'observe'], [450], [600,'observe'],
];
const take = directions.map(([role,emphasis,ms,reason='sentence'],i)=>({
  line:lines[i],role,emphasis,...(ms ? {pauseAfter:cinematic ? {ms:v3Pauses[i][0],reason:v3Pauses[i][1] ?? 'sentence'} : {ms,reason}} : {}),
  ...([2,10,16,19,24].includes(i) ? {ending:{phrase:i===2?'bằng cách nào':i===19?'thì sao':i===24?'quá thấp':i===10?'đà giảm':'nó về',
    contour:i===10 || i===24?'pivot':'open'}} : {}),
}));
await mkdir(run,{recursive:true});
await writeFile(join(run,'voice.txt'),lines.join('\n')+'\n');
await writeFile(join(run,'direction.json'),JSON.stringify(take,null,2)+'\n');
await writeFile(join(run,'scenes.json'),JSON.stringify(scenes,null,2)+'\n');
