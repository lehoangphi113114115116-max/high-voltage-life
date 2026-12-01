import * as T from 'three';
import {smoothStep} from '../../illustration/motion';

type Point = [number, number, number];
const v = (p:Point) => new T.Vector3(...p);
const tau = 2*Math.PI;

export function buildModel(canvas:HTMLCanvasElement) {
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'low-power'});
  renderer.setSize(790,800,false);
  renderer.setClearColor(0,0);
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(31,790/800,.1,100);
  const body=new T.Group(), guts=new T.Group(), top=new T.Group(), front=new T.Group(), sides=new T.Group();
  scene.add(body); body.add(guts,top,front,sides);
  const sky=new T.HemisphereLight(0xfff3d8,0x57779c,1.95);
  const key=new T.DirectionalLight(0xffe8c6,2.6);key.position.set(-4,8,6);
  const rim=new T.DirectionalLight(0x80d9ff,2.2);rim.position.set(4,3,-5);
  scene.add(sky,key,rim);
  const material=(color:string,shine=28)=>new T.MeshPhongMaterial({color,shininess:shine,specular:0x73818a});
  const paint=material('#497f82'),brass=material('#d79853'), dark=material('#243f51'),edge=material('#99b7ad'), fin=material('#397379'), steel=material('#58667a'),bolt=material('#d2d5b8'), ceramic=material('#3a6473',77);
  const series=material('#db7640',65),common=material('#e4a25c',65), amber=material('#f6ae47',85);
  function mesh(parent:T.Object3D,geo:T.BufferGeometry,mat:T.Material,p:Point) {
    const obj=new T.Mesh(geo,mat);obj.position.set(...p);parent.add(obj);return obj;
  }
  const box=(g:T.Object3D,p:Point,w:number,h:number,d:number,m:T.Material)=>mesh(g,new T.BoxGeometry(w,h,d),m,p);
  const cylinder=(g:T.Object3D,p:Point,a:number,b:number,h:number,m:T.Material,n=32)=>mesh(g,new T.CylinderGeometry(a,b,h,n),m,p);
  function wire(g:T.Object3D,pts:Point[],r:number,m:T.Material) {
    const path=new T.CurvePath<T.Vector3>();
    for(let i=1;i<pts.length;i++)path.add(new T.LineCurve3(v(pts[i-1]),v(pts[i])));
    return mesh(g,new T.TubeGeometry(path,(pts.length-1)*4,r,8,false),m,[0,0,0]);
  }
  // Concrete foundation, rails and oil tank. The front and side panels can withdraw.
  box(body,[0,-1.47,0],4.1,.23,2.72,material('#a9a99c'));
  for(const x of [-1.02,1.02]) box(body,[x,-1.27,0],.28,.18,2.24,dark);
  box(body,[0,-1.08,0],3.53,.22,2.14,paint);
  box(front,[0,.25,.96],3.35,2.52,.13,paint);
  for(const x of [-1.51,-.84,.84,1.51])box(front,[x,.23,1.07],.082,2.25,.1,edge);
  box(front,[0,.19,1.05],.72,.44,.09,dark);
  for(const y of [.12,.21,.30])box(front,[0,y,1.11],.4,.019,.015,bolt);
  box(sides,[0,.25,-.95],3.35,2.52,.12,paint);
  for(const sign of [-1,1]) {
    box(sides,[sign*1.64,.25,0],.13,2.5,1.94,paint);
    for(let i=0;i<9;i++)box(sides,[sign*1.82,.17,-.79+i*.197],.47,1.76,.078,fin);
    for(const y of [-.63,.98])box(sides,[sign*1.85,y,0],.22,.13,1.85,edge);
  }
  box(top,[0,1.57,0],3.6,.19,2.19,edge);
  box(top,[0,1.71,0],3.38,.1,2.03,paint);
  for(const x of [-1.53,-.76,0,.76,1.53]) for(const z of [-.93,.93])cylinder(top,[x,1.695,z],.054,.058,.075,bolt,6);
  function bushing(x:number,z:number,height:number) {
    const rings=7;const y=1.79;
    cylinder(top,[x,y,z],.26,.31,.12,brass);
    cylinder(top,[x,y+height*.5,z],.094,.146,height,ceramic);
    for(let i=0;i<rings;i++){
      const h=y+.15+i*(height-.3)/(rings-1),r=.247-.053*i/rings;
      cylinder(top,[x,h,z],r*.57,r,.068,ceramic);
      cylinder(top,[x,h-.047,z],r,r*.7,.028,ceramic);
    }
    cylinder(top,[x,y+height,z],.094,.11,.18,brass);
    box(top,[x,y+height+.1,z],.18,.09,.17,bolt);
  }
  bushing(-1.05,-.24,1.47); bushing(.18,.37,1.12); bushing(1.15,-.26,.83);
  // Closed laminated core and a single continuous, center-tapped helix.
  for(let i=0;i<7;i++) {
    const z=-.235+i*.079, m=i%2===0?steel:dark;
    for(const x of [-.77,.77])box(guts,[x,.36,z],.37,2.37,.074,m);
    for(const y of [-.78,1.51])box(guts,[0,y,z],1.9,.29,.074,m);
  }
  const cx=-.77, cy=-.59, rise=1.9, turns=16, radius=.53;
  function windingPoint(f:number):Point {
    const a=f*turns*tau+Math.PI/2;
    return [cx+radius*Math.cos(a),cy+rise*f,radius*Math.sin(a)];
  }
  class Helix extends T.Curve<T.Vector3>{
    constructor(private a:number,private b:number){super();}
    getPoint(t:number){return v(windingPoint(this.a+(this.b-this.a)*t));}
  }
  const helix=(a:number,b:number,m:T.Material)=>mesh(guts,new T.TubeGeometry(new Helix(a,b),320,.046,8,false),m,[0,0,0]);
  helix(0,.5,common);helix(.5,1,series);
  for(const [fraction,toX,toY] of [[1,-1.43,1.65],[.5,.35,.68],[0,.25,-.64]]) {
    const start=windingPoint(fraction);
    const end:Point=[toX,toY,.65];
    wire(guts,[start,[start[0],start[1],.65],[toX,start[1],.65],end],.043,brass);
    mesh(guts,new T.SphereGeometry(.085,14,10),amber,end);
  }
  const pads=[new T.Vector3(-1.43,1.65,.65),new T.Vector3(.35,.68,.65),new T.Vector3(.25,-.64,.65)];
  const flux=T.MathUtils.clamp;
  const markers=Array.from({length:10},()=>mesh(guts,new T.SphereGeometry(.062,10,8),new T.MeshBasicMaterial({color:0x67f6e4}),[0,0,0]));
  const coreLoop=[[-.77,-.78],[-.77,1.51],[.77,1.51],[.77,-.78],[-.77,-.78]];
  const distances=[0,2.29,3.83,6.12,7.66];
  return {
    draw(time:number, open:number, detail:number, phase:number, showFlux:boolean, highlight:boolean) {
      const cover=smoothStep(open);
      top.position.y=cover*2.9;front.position.set(-cover*5.3,-cover*.25,cover*1.2);sides.position.set(cover*5,0,-cover*2.4);
      for(const group of [top,front,sides])group.visible=cover<.995;
      common.color.set(highlight?'#21afa2':'#e4a25c');
      const angle=.37+.17*Math.cos(time*.27)-detail*.13+.09*Math.sin(phase*4);
      const aimY=.66-detail*.32+(1-cover)*.27;
      const dist=10.3+1.75*(1-cover)-detail*2.8-.35*smoothStep(phase);
      camera.position.set(Math.sin(angle)*dist,aimY+3.25-detail*.8,Math.cos(angle)*dist);
      camera.lookAt(-detail*.15,aimY,0);camera.updateMatrixWorld();
      markers.forEach((m,i)=>{
        m.visible=showFlux;
        const s=((i/markers.length+.085*Math.sin(time*2.5)+1)%1)*7.66;
        let j=0;while(j<3 && distances[j+1]<s)j++;
        const t=flux((s-distances[j])/(distances[j+1]-distances[j]),0,1);
        m.position.set(T.MathUtils.lerp(coreLoop[j][0],coreLoop[j+1][0],t),T.MathUtils.lerp(coreLoop[j][1],coreLoop[j+1][1],t),.32);
      });
      renderer.render(scene,camera);
      return pads.map(p=>{const q=p.clone().project(camera);return [(q.x+1)/2,(1-q.y)/2];});
    },
    dispose(){
      scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();if(!Array.isArray(o.material))o.material.dispose();}});
      renderer.dispose();
    }
  };
}
