import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect} from 'react';
import {PerspectiveCamera,Vector3} from 'three';
import {AbsoluteFill,Audio,Composition,Img,registerRoot,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import {ClosingCta} from '../../../compositions/ClosingCta';
import {EngineeringLighting} from '../../../illustration/engineering-look';
import timing from '../timing.json';
import type {Vector3Tuple as Point} from 'three';
import {HouseWorld} from './world';
import {cueColor,ease,RCBOExploded} from './electrical';

const {scenes,cues:c}=timing;
const width=1080,height=1920;
const ivory='#faf0da',ink='#12282f',pale='#bfe6df';
type View={eye:Point;aim:Point;fov:number};
const shot=(eye:Point,aim:Point,fov=41):View=>({eye,aim,fov});
const wide=shot([10.85,12.99,23.55],[-.62,1.00,.48],41);
const wide2=shot([9.53,13.45,22.46],[-.50,1.11,.53],43);
const pole=shot([-8.13,4.55,9.12],[-5.67,2.78,3.55],46);
const meter=shot([-7.31,2.37,4.09],[-5.00,1.80,2.55],41);
const cabinet=shot([-3.28,1.98,2.19],[-3.88,1.48,.12],42);
const cabinetDetail=shot([-3.52,1.96,1.95],[-3.93,1.51,.15],40);
const along=shot([-1.90,5.54,9.04],[-2.18,1.40,1.44],41);
const lamps=shot([-2.15,3.56,5.48],[-2.73,1.59,.66],47);
const outletLead=shot([-3.18,2.64,6.12],[-2.71,1.29,.24],42);
const outlets=shot([-2.56,2.24,3.32],[-1.62,.48,.22],44);
const laundry=shot([6.39,4.60,4.91],[2.25,1.03,-1.87],38);
const residual=shot([1.93,1.25,8.90],[-.41,.05,0],42);
const residualEnd=shot([.93,1.55,8.69],[-.42,.05,0],42);
const construction=shot([6.18,10.84,19.70],[-.27,1.25,.25],44);
const interpolate=(a:Point,b:Point,x:number)=>a.map((v,i)=>v+(b[i]-v)*x) as Point;
const linear=(t:number,a:number,b:number)=>Math.max(0,Math.min(1,(t-a)/(b-a)));
function Camera({t,scene,isolated}:{t:number;scene:number;isolated:boolean}){
  const camera=useThree(s=>s.camera) as PerspectiveCamera;
  useLayoutEffect(()=>{
    const progress=linear(t,scenes[scene],scenes[scene+1]??timing.durationInFrames/30);
    let a=wide,b=wide2,p=progress;
    if(isolated){a=residual;b=residualEnd;p=linear(t,c.sense,c.trip);}
    else if(scene===0){a=wide;b=wide2;p=.18+.78*progress;}
    else if(scene===1){a=pole;b=meter;p=.02+.96*ease(t,scenes[1],Math.max(.8,c.meter-scenes[1]));}
    else if(scene===2&&t<c.main){
      a=shot([-7.30,2.38,4.13],[-5.00,1.76,2.55],41);
      b=shot([-6.66,2.20,3.56],[-5.00,1.58,2.55],39);
      p=linear(t,scenes[2],c.main);
    }else if(scene===2){
      a=shot([-2.78,2.42,2.82],[-3.87,1.69,.12],43);
      b=cabinetDetail;
      p=linear(t,c.main,scenes[3]);
    }
    else if(scene===3){a=cabinet;b=wide;p=.17+.80*ease(t,scenes[3],Math.max(1,c.branch-scenes[3]+1.9));}
    else if(scene===4){a=along;b=lamps;p=.14+.70*progress;}
    else if(scene===5){a=outletLead;b=outlets;p=.14+.81*ease(t,scenes[5],Math.max(.8,c.outlets-scenes[5]+1.6));}
    else if(scene===6){a=outlets;b=laundry;p=.08+.88*progress;}
    else if(scene===7&&t<c.rcbo){a=laundry;b=shot([5.59,3.72,4.24],[2.85,.97,-2.12],36);p=.12+.84*linear(t,scenes[7],c.rcbo);}
    else if(scene===7){a=cabinet;b=cabinetDetail;p=.27+.56*progress;}
    else if(scene===8){a=construction;b=wide2;p=.13+.78*progress;}
    const eye=interpolate(a.eye,b.eye,p);
    eye[0]+=(isolated?.053:.159)*Math.sin(t*(isolated?.52:.68));
    eye[1]+=(isolated?.035:.086)*Math.sin(t*.59);
    camera.position.set(...eye);
    camera.lookAt(new Vector3(...interpolate(a.aim,b.aim,p)));
    camera.fov=a.fov+(b.fov-a.fov)*p;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
  },[camera,t,scene,isolated]);
  return null;
}
function Tag({children,top=258}:{children:React.ReactNode;top?:number}){
  return <div style={{position:'absolute',top,left:91,maxWidth:828,background:'#10252cec',padding:'11px 16px',
    borderLeft:'4px solid #a2cbad',borderRadius:9,color:ivory,fontWeight:760,fontSize:29}}>{children}</div>;
}
function Card({children,top=1225}:{children:React.ReactNode;top?:number}){
  return <div style={{position:'absolute',left:93,top,width:789,borderRadius:15,border:'1px solid #718985',
    background:'#10262ef1',padding:'14px 18px',fontSize:24,color:ivory}}>{children}</div>;
}
const photos={
  meter:{name:'meter-official',caption:'EMIC · Công tơ điện tử 1 pha'},
  board:{name:'board',caption:'Schneider · Tủ Easy9, DIN, N/PE'},
  light:{name:'switch',caption:'Schneider · Công tắc AvatarOn A'},
  socket:{name:'outlet',caption:'Schneider · Ổ cắm âm tường'},
  rcbo:{name:'rcbo',caption:'Schneider · Acti9 iDPN Vigi'},
};
function Reference({type,t,at}:{type:keyof typeof photos;t:number;at:number}){
  const photo=photos[type];
  return <div style={{position:'absolute',top:type==='rcbo'?365:380,right:133,width:206,
    background:ink,color:ivory,borderRadius:10,border:'1px solid #738889',overflow:'hidden',opacity:ease(t,at,.46)}}>
    <Img src={staticFile('generated/home-power-reference/'+photo.name+'.jpg')} style={{
      width:206,height:type==='board'?210:179,objectFit:'contain',background:'#f0ece3'}}/>
    <div style={{fontSize:14,letterSpacing:1.1,padding:'5px 9px 0',color:'#badbd1'}}>ẢNH ĐỐI CHIẾU</div>
    <div style={{fontSize:17,padding:'4px 9px 8px',lineHeight:1.2}}>{photo.caption}</div>
  </div>;
}
function FeedLegend(){
  return <Card top={1243}><b style={{color:cueColor.L}}>L · Pha</b>　 <b style={{color:cueColor.N}}>N · Trung tính</b>
    <span style={{marginLeft:30}}>≈ 220 V AC · 50 Hz</span></Card>;
}
function LampsDiagram({t}:{t:number}){
  const series=t<c.parallel,broken=t>=c.seriesBreak,oneOpen=t>=c.lightsOut&&t<c.lightsOut+2.62;
  const isOff=(i:number)=>series?broken:i===1?t<c.control+.55:i===0&&oneOpen;
  const x=[162,372,582];
  return <Card top={1195}>
    <b>{series?(broken?'Một bóng đứt · Cả mạch hở':'Thử ba bóng nối tiếp'):'Ba nhánh song song'}</b>
    <svg width={750} height={155} viewBox="0 0 750 155">
      {series?<path d="M50 109V51H141 M183 51H351 M393 51H561 M603 51H706V109H395 M353 109H50"
        fill="none" stroke={broken?'#849495':cueColor.L} strokeWidth={3.5}/>:
        <><path d="M50 28H705" stroke={cueColor.L} strokeWidth={4}/><path d="M50 135H705" stroke={cueColor.N} strokeWidth={4}/>
        <text x="22" y="35" fill={cueColor.L} fontSize={22}>L</text><text x="20" y="142" fill={cueColor.N} fontSize={22}>N</text></>}
      {series&&<><circle cx={374} cy={110} r={20} stroke={cueColor.N} strokeWidth={3} fill="none"/>
        <path d="M362 110q6-10 12 0t12 0" stroke={cueColor.N} strokeWidth={3} fill="none"/></>}
      {x.map((u,i)=>{
        const y=series?51:97;
        const off=isOff(i);
        return <g key={u}>
          {!series&&<>
            <path d={`M${u} 28v21m0 17v12m0 38v19`} fill="none" stroke={off?'#828e8c':'#e1dec8'} strokeWidth={3}/>
            <path d={`M${u} 66l${off?18:0} -17`} stroke="#e1dec8" strokeWidth={3}/>
          </>}
          <circle cx={u} cy={y} r={19} fill={off?'#35484e':'#b78348'} stroke={off?'#859492':'#edbf72'} strokeWidth={1.4}/>
          {series&&broken&&i===1?<path d={`M${u-12} 57l8-12m9 15 8-12`} stroke="#f6bd62" strokeWidth={3}/>:
          <path d={`M${u-9} ${y-9}l18 18m0-18-18 18`} stroke={ivory} strokeWidth={2}/>}
        </g>;
      })}
      {series&&!broken&&<circle cx={260+39*Math.sin(t*7)} cy="51" r="5" fill="#ffe2a5"/>}
    </svg>
  </Card>;
}
function Earth({t}:{t:number}){
  const fault=t>=c.caseFault;
  return <Card top={1214}><b>Ví dụ TT · N và PE tách riêng phía căn nhà</b>
    <svg width={750} height={143} viewBox="0 0 750 143">
      <text x={45} y={26} fill={ivory} fontSize={21}>Nguồn</text><text x={581} y={26} fill={ivory} fontSize={21}>Vỏ máy giặt</text>
      <path d="M86 47H615" stroke={cueColor.L} strokeWidth="3"/><path d="M86 66h529" stroke={cueColor.N} strokeWidth="3"/>
      <path d="M86 66v39 M675 84v21" stroke="#7fd28b" strokeWidth="4"/>
      <path d="M86 105Q380 147 675 105" stroke={fault?'#f9bb61':'#81958c'} strokeDasharray="7 5" strokeWidth="3" fill="none"/>
      {[86,675].map(x=><path key={x} d={`M${x-12} 105h24m-20 6h16m-13 6h10`} stroke="#b7d27c" strokeWidth="2" fill="none"/>)}
      <path d="M605 38h70v46h-70m10-37h17v19h-17" stroke="#a8bab2" fill="none" strokeWidth="2"/>
      {fault&&<path d="M632 47l13 8-4 6 34 10" stroke="#ffc875" strokeWidth="3" fill="none"/>}
      <text x={266} y={120} fill={ivory} fontSize={18}>{fault?'Dòng sự cố qua PE và đất':'PE không mang dòng tải'}</text>
    </svg></Card>;
}
function Caption({t}:{t:number}){
  const line=timing.captions.find(v=>t>=v.start&&t<v.end);
  if(!line)return null;
  return <div style={{position:'absolute',top:1514,left:93,right:158,textAlign:'center',fontSize:40,fontWeight:790,lineHeight:1.23}}>
    <span style={{boxDecorationBreak:'clone',WebkitBoxDecorationBreak:'clone',background:'#11262dee',padding:'4px 11px',borderRadius:7}}>
      {line.words.map(({text,start,end},i)=><span key={i} style={{color:t>=start&&t<end?'#ffcf91':ivory}}>{i?' ':''}{text}</span>)}
    </span>
  </div>;
}
function NewEpisode(){
  const t=useCurrentFrame()/useVideoConfig().fps;
  const scene=Math.max(0,scenes.findLastIndex(s=>s<=t));
  const isolationStart=c.sense-.12,isolationEnd=c.trip+1.75;
  const isolated=t>=isolationStart&&t<isolationEnd;
  const cta=t>=timing.cta.startFrame/30;
  const photo=scene===1&&t>=c.meter+.14?{type:'meter',at:c.meter+.14}:scene===2&&t>=c.main+.22?
    {type:'board',at:c.main+.22}:scene===7&&!isolated&&t>=c.rcbo&&t<c.sense?{type:'board',at:c.rcbo}:scene===4&&t>=c.control-.09?{type:'light',at:c.control-.09}:
    scene===5&&t>=c.outlets+.26?{type:'socket',at:c.outlets+.26}:isolated?{type:'rcbo',at:isolationStart}:null;
  const amount=ease(t,isolationStart,.88)*(1-ease(t,isolationEnd-.52,.49));
  return <AbsoluteFill style={{background:isolated?'radial-gradient(ellipse at 48% 53%,#314a51,#152830 72%)':'linear-gradient(#617d84,#b4b9a3 66%,#515c4a)',
    color:ivory,fontFamily:'DejaVu Sans,sans-serif'}}>
    <ThreeCanvas width={width} height={height} dpr={1} shadows camera={{near:.035,far:110,fov:41}}>
      <Camera t={t} scene={scene} isolated={isolated}/>
      <EngineeringLighting night={.34}/>
      {isolated?<RCBOExploded t={t} amount={amount} fault={t>=c.leak&&t<c.trip} trip={t>=c.trip}/>:
        <HouseWorld t={t} scene={scene}/>}
    </ThreeCanvas>
    <div style={{position:'absolute',top:204,left:93,fontSize:22,fontWeight:780,letterSpacing:2.25,textShadow:'0 2px 5px #19323b'}}>
      <span style={{color:'#efbd78'}}>ϟ</span> HIGH VOLTAGE LIFE
    </div>
    {scene===0&&<Tag>Hệ thống điện trong nhà</Tag>}
    {scene===1&&t>=c.phase&&<FeedLegend/>}
    {scene===1&&t>=c.meter&&<Tag>Công tơ · Điện năng kWh</Tag>}
    {scene===2&&t>=c.main&&<Tag>{t<c.overload?'Aptomat tổng':t<c.shortCircuit?'Bảo vệ quá tải':t<c.cabinet?'Bảo vệ ngắn mạch':'Tủ phân phối · Thiết bị tổng'}</Tag>}
    {scene===3&&t>=c.branch&&<Tag>{t<c.fault?'Tách các mạch nhánh':'Ví dụ phối hợp · Nhánh lỗi ngắt'}</Tag>}
    {scene===4&&t>=c.series&&<LampsDiagram t={t}/>}
    {scene===5&&t>=c.outlets&&<Tag>Ổ cắm âm tường · Mạch nhánh</Tag>}
    {(scene===6&&t>=c.pe||scene===7&&t<c.rcbo)&&<Earth t={t}/>}
    {scene===7&&!isolated&&t>=c.rcbo&&<Tag>RCBO · Nhánh máy giặt</Tag>}
    {isolated&&<>
      <Tag>RCBO · Bóc tách nguyên lý</Tag>
      <Card top={1248}><b style={{color:pale}}>L và N đi qua vòng cảm biến</b><br/>
        {t<c.leak?'Dòng đi và về cân bằng':t<c.trip?'Có dòng rò · Tổng dòng qua vòng khác 0':'Tiếp điểm mở · Dòng tải và dòng rò dừng'}</Card>
    </>}
    {scene===8&&t>=c.construction&&<Tag>{t<c.pull?'Mặt cắt thi công · Ống và hộp trước':'Dây nằm trong ống đã đặt'}</Tag>}
    {scene===9&&!cta&&<Tag>Từ công tơ đến từng mạch trong nhà</Tag>}
    {photo&&<Reference type={photo.type as keyof typeof photos} t={t} at={photo.at}/>}
    <ClosingCta timing={timing.cta}/><Caption t={t}/><Audio src={staticFile(timing.audioAsset)}/>
  </AbsoluteFill>;
}
registerRoot(()=> <Composition id="HVL-HOME-POWER-REFERENCE" component={NewEpisode} fps={30}
  width={width} height={height} durationInFrames={timing.durationInFrames}/>);
