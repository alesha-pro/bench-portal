import * as T from '../vendor/three.js';
import {ASPECT,step,seed,screenW,screenZ,spline} from './path.js';
import {district} from './city.js';
import {interior} from './room.js';
import {uni} from './gl.js';
import {wetLens} from './wet.js';
const orbitX=spline([[23,152],[29.4,63],[30.8,12],[32,-17],[33,3.5],[34,1.4],[35,-.41],[37,.016],[39,.076],[41,-.114],[43,-.017],[45,0]],false);
const orbitY=spline([[23,202],[28,109],[30,53],[31.5,22],[32,13],[33,7],[34,.34],[36,.11],[37,.033],[39,.105],[41,.158],[43,.036],[45,0]],false);
export function world(s){
 const cam=new T.PerspectiveCamera(50,ASPECT,.012,5600);
 const districtDraw=district(s),room=interior(s),filter=wetLens(s);
 const gate=new T.Mesh(new T.PlaneGeometry(4.15,2.81),new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:new T.Color(.834,.244,.057)}));
 gate.position.z=-.06;
 return function(p,out,eye){
   const {t,z}=p;
   let small=step(34,38,t),roll=p.roll*(1-step(42.6,45.1,t));
   cam.position.set(orbitX(t),orbitY(t),z);
   cam.fov=50+7*step(28,31,t)*step(36,32,t);
   cam.near=z>6?.41:.018;cam.far=z>6?6000:200;
   cam.lookAt(0,-.083*step(33.4,38,t)*step(44,40,t),screenZ*step(34,38.9,t));
   cam.rotateZ(roll);
   cam.updateProjectionMatrix();cam.updateMatrixWorld();
   s.renderer.setRenderTarget(out);
   s.renderer.clear();
   if(t<38.35)districtDraw(p,cam,out);
   if(t>33)room(p,cam,out,eye);
   if(t<34.82){
     gate.material.opacity=step(34.82,33,t);
     s.renderer.render(gate,cam);
   }
   filter(p,cam,out,s.h);
 };
}
