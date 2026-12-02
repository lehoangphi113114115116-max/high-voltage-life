import * as T from 'three';

type Point = [number, number, number];

export function createTransformerHousing() {
  const body=new T.Group(), top=new T.Group(), front=new T.Group(), sides=new T.Group();
  body.add(top,front,sides);
  const material=(color:string,shine=28)=>new T.MeshPhongMaterial({color,shininess:shine,specular:0x73818a});
  const paint=material('#497f82'),brass=material('#d79853'), dark=material('#243f51'),edge=material('#99b7ad'), fin=material('#397379'), steel=material('#58667a'),bolt=material('#d2d5b8'), ceramic=material('#3a6473',77);
  function mesh(parent:T.Object3D,geo:T.BufferGeometry,mat:T.Material,p:Point) {
    const obj=new T.Mesh(geo,mat);obj.position.set(...p);parent.add(obj);return obj;
  }
  const box=(g:T.Object3D,p:Point,w:number,h:number,d:number,m:T.Material)=>mesh(g,new T.BoxGeometry(w,h,d),m,p);
  const cylinder=(g:T.Object3D,p:Point,a:number,b:number,h:number,m:T.Material,n=32)=>mesh(g,new T.CylinderGeometry(a,b,h,n),m,p);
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
  return {body,top,front,sides,material,mesh,box,steel,dark,brass};
}
