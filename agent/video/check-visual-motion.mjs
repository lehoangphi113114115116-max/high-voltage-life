import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

export function checkVisualMotion(file,{from=0,to,holdSeconds=2,noiseDb=-48}={}){
  const duration=Number(execFileSync('ffprobe',[
    '-v','error','-select_streams','v:0','-show_entries','stream=duration','-of','csv=p=0',file
  ],{encoding:'utf8'}).trim());
  const until=to??duration;
  if(!Number.isFinite(duration)||from<0||from>=duration||until<=from||until>duration+.001||holdSeconds<=0)throw new Error('Invalid visual motion range.');
  // Inspect the picture itself, with the top labels and bottom karaoke outside the crop.
  const filter=`crop=iw:trunc(ih*0.55/2)*2:0:trunc(ih*0.21/2)*2,scale=240:-2,format=gray,freezedetect=n=${noiseDb}dB:d=${holdSeconds},metadata=mode=print:file=-`;
  const events=execFileSync('ffmpeg',[
    '-v','error','-xerror','-nostdin','-ss',String(from),'-i',file,'-map','0:v:0','-an','-t',String(until-from),'-vf',filter,'-f','null','-'
  ],{encoding:'utf8',maxBuffer:1024*1024});
  const intervals=[];
  let start;
  for(const match of events.matchAll(/lavfi\.freezedetect\.freeze_(start|end)=([\d.]+)/g)){
    const at=from+Number(match[2]);
    if(match[1]==='start')start=at;
    else if(start!==undefined){
      intervals.push({start,end:at,seconds:at-start});
      start=undefined;
    }
  }
  if(start!==undefined)intervals.push({start,end:until,seconds:until-start});
  return {duration,from,holdSeconds,noiseDb,intervals};
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [file,...options]=process.argv.slice(2);
  if(!file)throw new Error('Usage: node agent/video/check-visual-motion.mjs <mp4> [--from=<seconds>] [--report-only]');
  const from=Number(options.find(value=>value.startsWith('--from='))?.split('=')[1]??0);
  const report=checkVisualMotion(file,{from});
  console.log(JSON.stringify(report,null,2));
  if(report.intervals.length&&!options.includes('--report-only'))process.exitCode=1;
}
