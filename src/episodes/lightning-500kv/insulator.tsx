import React,{useLayoutEffect,useRef} from 'react';
import * as T from 'three';
import {Bolt} from './landscape';
import {smoothStep} from '../../illustration/motion';

type Point=[number,number,number];
function makeScene(canvas: HTMLCanvasElement) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(720,810,false);
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(32,720/810,.1,80);
  const light=new T.HemisphereLight(0xdccffe,0x29485b,2.7);
  const key=new T.DirectionalLight(0xffeed0,2.8); key.position.set(-4,6,6);
  const rim=new T.DirectionalLight(0x6af8e9,2.1); rim.position.set(3,0,-3);
  scene.add(light,key,rim);
  const metal=new T.MeshPhongMaterial({color:0x3e6076,shininess:54,specular:0x8abbd0});
  const bright=new T.MeshPhongMaterial({color:0x9ab8bd,shininess:74,specular:0xc2d8d8});
  const glass=new T.MeshPhongMaterial({color:0x449f8f,shininess:99,specular:0x86ffd8});
  const mesh=(geo:T.BufferGeometry,mat:T.Material,p:Point)=>{
    const m=new T.Mesh(geo,mat);m.position.set(...p);scene.add(m);return m;
  };
  function beam(p:Point,q:Point,w:number,mat:T.Material) {
    const a=new T.Vector3(...p),b=new T.Vector3(...q);
    const c=a.clone().add(b).multiplyScalar(.5);
    const m=mesh(new T.BoxGeometry(w,b.distanceTo(a),w*.69),mat,[c.x,c.y,c.z]);
    m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
  }
  for (const z of [-.38,.38]) {
    beam([-3.28,-2.73,z],[-2.53,4.24,z],.19,metal);
    beam([-2.57,2.64,z],[.12,2.64,z],.19,metal);
    beam([-2.62,1.49,z],[.12,2.64,z],.13,metal);
    beam([-1.81,2.61,z],[-1.2,2.08,z],.12,metal);
    beam([-3.19,-1.95,z],[-2.67,.52,z],.13,metal);
    beam([-3.01,.23,z],[-2.55,1.72,z],.12,metal);
  }
  for (const x of [-2.58,-1.81,-1.06,-.37,.12])beam([x,2.64,-.38],[x,2.64,.38],.16,metal);
  beam([0,2.64,0],[0,2.32,0],.14,bright);
  const profile=[[0,.091],[.115,.089],[.15,.054],[.305,.034],[.365,-.005],[.37,-.048],[.343,-.078],[.29,-.08],[.233,-.039],[.145,-.03],[.103,-.06],[0,-.06]].map(([x,y])=>new T.Vector2(x,y));
  const shed=new T.LatheGeometry(profile,42);
  const cap=new T.CylinderGeometry(.09,.1,.105,20);
  for(let i=0;i<16;i++){
    const y=2.25-i*.195;
    mesh(shed,glass,[0,y,0]);mesh(cap,bright,[0,y+.096,0]);
  }
  beam([0,-.738,0],[0,-1.32,0],.16,bright);
  beam([-.23,-1.32,0],[.23,-1.32,0],.11,bright);
  const bundle=[[-.22,-1.38],[.22,-1.38],[-.22,-1.79],[.22,-1.79]];
  for(const [x,y] of bundle) {
    const wire=mesh(new T.CylinderGeometry(.047,.047,16,16),bright,[x,y,0]);
    wire.rotation.x=Math.PI/2;
  }
  for(const z of [-3.9,2.7])for(let i=0;i<4;i++){
    const [x,y]=bundle[i], [q,r]=bundle[(i+2)%4];
    const [u,v]=i<2?bundle[1-i]:[q,r];
    beam([x,y,z],[u,v,z],.07,metal);
  }
  return {
    draw(time:number,local:number,visible:number) {
      const p=smoothStep(local/4.8);
      const angle=.79-.38*p+.09*Math.sin(time*.29);
      const d=11.6-1.3*p;
      camera.position.set(Math.sin(angle)*d,1.9-.67*p,Math.cos(angle)*d);
      camera.lookAt(-.26+.21*p,.51-.16*p,0);
      camera.updateMatrixWorld();
      rim.intensity=2.1+visible*3;
      renderer.render(scene,camera);
      return [[0,2.55,.08],[.22,-1.38,0]].map(p=>{
        const vec=new T.Vector3(...p).project(camera);
        return [(vec.x+1)*540,(1-vec.y)*607.5+260];
      });
    },
    dispose(){
      scene.traverse(obj=>{if(obj instanceof T.Mesh)obj.geometry.dispose();});
      [metal,bright,glass].forEach(mat=>mat.dispose());
      renderer.dispose();
    }
  };
}

export function Insulator({time,local,arc,upperLabel,lowerLabel,reverse}:{time:number;local:number;arc:number;upperLabel:boolean;lowerLabel:boolean;reverse:boolean}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const svg=useRef<SVGSVGElement>(null);
  const scene=useRef<ReturnType<typeof makeScene>|null>(null);
  useLayoutEffect(()=>{scene.current=makeScene(canvas.current!);return()=>scene.current?.dispose();},[]);
  useLayoutEffect(()=>{
    const coords=scene.current?.draw(time,local,arc);
    if (!coords || !svg.current) return;
    const [[x,y],[bx,by]]=coords;
    const height=by-y;
    const j=11*Math.sin(time*29);
    const line=`M ${x} ${y} L${x+72+j} ${y+height*.18} ${x+47} ${y+height*.32} ${x+101-j} ${y+height*.50} ${bx+68+j} ${y+height*.68} ${bx+80} ${y+height*.8} ${bx} ${by}`;
    for(const path of svg.current.querySelectorAll('.arc path'))path.setAttribute('d',line);
    svg.current.querySelector('.upper')?.setAttribute('transform',`translate(${x} ${y})`);
    svg.current.querySelector('.lower')?.setAttribute('transform',`translate(${bx} ${by})`);
  },[time,local,arc]);
  return <>
    <canvas ref={canvas} style={{position:'absolute',left:0,top:260,width:1080,height:1215}}/>
    <svg ref={svg} width="1080" height="1920" style={{position:'absolute',left:0,top:0}}>
      <g className="arc"><Bolt d="" opacity={arc} warm={!reverse}/></g>
      <g className="upper" opacity={upperLabel?1:0}><path d="M8 0l68 -75h137" fill="none" stroke="#ade8e7" strokeWidth="3"/><circle r="8" fill="#ade8e7"/><text x="83" y="-88" fontSize="35" fontWeight="700" fill="#f4fafb">Xà thép</text></g>
      <g className="lower" opacity={lowerLabel?1:0}><path d="M6 0l78 34h126" fill="none" stroke="#fae1aa" strokeWidth="3"/><circle r="8" fill="#fae1aa"/><text x="97" y="22" fontSize="35" fontWeight="700" fill="#fae1aa">Dây pha</text></g>
    </svg>
  </>;
}
