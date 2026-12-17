import * as T from 'three';
import {RoundedBoxGeometry} from './lib/RoundedBoxGeometry.js';

export const PI=Math.PI, TAU=2*PI, W=3, H=1.68, duration=54, v=(...a)=>new T.Vector3(...a);
export const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x)), mix=(a,b,x)=>a+(b-a)*x;
export const smooth=(a,b,x)=>{let r=clamp((x-a)/(b-a));return r*r*(3-2*r)};
export function rng(a=7917){return ()=>{a|=0;a=a+0x6d2b79f5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
export function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})}
export function map(c,srgb=true,repeat=1,repeatY=repeat){let m=new T.CanvasTexture(c.canvas||c);m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(repeat,repeatY);if(srgb)m.colorSpace=T.SRGBColorSpace;return m}
export function group(parent,x=0,y=0,z=0){let p=new T.Group();p.position.set(x,y,z);parent.add(p);return p}
export function mesh(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);o.castShadow=o.receiveShadow=true;return o}
export const pbr=(color,roughness=.7,metalness=0,tex=null)=>new T.MeshStandardMaterial({color,roughness,metalness,map:tex});
export const flat=(color)=>new T.MeshBasicMaterial({color});
export const box=(p,m,x,y,z,w,h,d,r=0,s=2)=>mesh(p,r?new RoundedBoxGeometry(w,h,d,s,r):new T.BoxGeometry(w,h,d),m,x,y,z);
export const cyl=(p,m,x,y,z,rt,rb,h,n=24)=>mesh(p,new T.CylinderGeometry(rt,rb,h,n),m,x,y,z);
export const ball=(p,m,x,y,z,a,b=a,c=a,n=16)=>{let o=mesh(p,new T.SphereGeometry(1,n,Math.max(6,n/2)),m,x,y,z);o.scale.set(a,b,c);return o}
export const hoop=(p,m,x,y,z,r,t,seg=32)=>mesh(p,new T.TorusGeometry(r,t,6,seg),m,x,y,z);
export const lathe=(p,m,x,y,z,points,n=24)=>mesh(p,new T.LatheGeometry(points.map(([r,h])=>new T.Vector2(r,h)),n),m,x,y,z);
export function tube(p,m,pts,r,steps=24,sides=6,closed=false){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>v(...a)),closed),steps,r,sides,closed),m);
}
export function spline(t,keys){
 let i=0;while(i<keys.length-2&&keys[i+1][0]<t)i++;
 let A=keys[Math.max(0,i-1)],B=keys[i],C=keys[i+1],D=keys[Math.min(keys.length-1,i+2)],s=C[0]-B[0],u=clamp((t-B[0])/s);
 return B.slice(1).map((p,k)=>{
   let j=k+1,q=C[j],a=(p-A[j])/(B[0]-A[0]||1),b=(q-p)/s,c=(D[j]-q)/(D[0]-C[0]||1);
   let m=i===0?b:a*b<=0?0:2*a*b/(a+b),n=D===C?b:c*b<=0?0:2*c*b/(c+b);
   return mix(p,q,u*u*(3-2*u))+s*u*(1-u)*(m*(1-u)-n*u)
 });
}

// x/y are the rug warp and weft; z points from the knots into the sitting room.
// Columns: time, dolly, look-at point, angle of view, roll, focal plane, aperture.
const path=[
 [0, .731,.019,.015,  .689,.013,.008, 34, -5,.040,1.15],
 [1.8,.719,.013,.021, .658,.014,.007, 38,-2,.054,1.15],
 [2.65,.707,.018,.058, .590,.011,.004,39,0,.116,1.25],
 [3.85,.641,.038,.326,.361,.024,0,44,2,.39,.58],
 [5.5,.435,.018,1.44,.10,-.058,.025,46,0,1.49,.38],
 [8.8,.44,-.229,4.33,-.109,-.345,.104,46.5,0,4.09,.25],
 [10.75,.102,-.29,4.68,-.084,-.41,.1,45.5,-.55,4.45,.25],
 [12.8,-.24,-.241,4.29,.029,-.342,.04,44,-1,4.13,.23],
 [14.9,.32,.105,2.67,.48,-.09,.022,45,1.5,2.56,.31],
 [17,1.407,.213,1.10,.785,-.026,.032,49,4,1.14,.36],
 [19,1.514,.037,.539,.901,-.042,.04,55,6,.64,.39],
 [21.4,1.419,-.048,.29,1.082,-.022,.060,61,3,.37,.42],
 [24,1.247,-.009,.127,.941,.007,.077,66,-4,.25,.4],
 [26,1.071,.019,.058,.856,.002,.072,66,3,.18,.5],
 [29,.854,-.012,.066,.624,-.026,.089,63,-5,.19,.44],
 [31.8,.686,-.016,.049,.472,.031,.061,65,4,.175,.56],
 [34,.538,.016,.079,.336,.032,.079,61,6,.2,.46],
 [36,.419,.045,.122,.196,-.004,.065,59,-5,.21,.54],
 [38.1,.328,.089,.253,.041,.008,.048,57,-6,.33,.4],
 [40.7,.216,.229,.388,-.025,.015,.028,56,-3,.47,.35],
 [43,.009,.25,.56,-.009,.007,.01,53,6,.63,.29],
 [45.8,-.233,.09,.601,.008,.003,.012,54,12,.66,.33],
 [48,-.204,-.145,.579,0,-.007,.021,55,19,.56,.36],
 [50,.063,-.145,.616,.004,0,0,58,29,.55,.39],
 [51.25,.083,.024,.48,0,.008,-.013,63,42,.48,.44],
 [52,.03,.042,.19,0,0,-.21,71,72,.5,.32],
 [52.74,.004,0,-.43,0,0,-1.3,82,145,.65,.15],
 [54,0,0,-1.1,0,0,-2.7,85,205,.62,.15]
];
export function pose(cam,t){
 let [x,y,z,tx,ty,tz,fov,roll,focus,aperture]=spline(t,path);
 const w=Math.sin(t*1.4)+.5*Math.cos(t*2.1)+.13*Math.cos(t*5.9),shake=focus*.0018;
 cam.position.set(x+shake*w,y+shake*Math.sin(2*t),z+shake*.5*w);
 const tilt=1-smooth(2.2,6.4,t)+smooth(14,21.5,t)-smooth(36.3,42.4,t);
 cam.up.set(0,Math.cos(tilt*PI/2),Math.sin(tilt*PI/2));
 cam.lookAt(tx+shake*.5*w,ty+shake*w,tz);
 cam.rotateZ(roll*PI/180+.002*Math.cos(1.82*t));cam.fov=fov;
 cam.near=.00055+smooth(.125,1.5,focus)*.018;cam.far=16;
 cam.updateProjectionMatrix();cam.updateMatrixWorld();
 return {focus,aperture};
}
