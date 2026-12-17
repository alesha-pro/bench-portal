import * as T from './lib/three.js';
import contours from './art/letters.js';
export {T};
export const TAU=2*Math.PI, PI=Math.PI, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const SECS=54, S=.135, H=1.64, FRONT=10.392304845, AX=.626, AZ=-.63, AS=.315;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
export const ease=(a,b,x)=>{const v=clamp((x-a)/(b-a));return v*v*(3-2*v)};
export function seed(s) {return ()=> {s=(Math.imul(1664525,s)+1013904223)>>>0;return s*2.3283064365386963e-10}}
export const hue=x=>new T.Color(x);
export function mesh(parent,geo,mat,x=0,y=0,z=0) {
 const m=new T.Mesh(geo,mat); m.position.set(x,y,z);parent.add(m);return m;
}
export function group(parent,x=0,y=0,z=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
export const mtl=(color,roughness=.65,metalness=0,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
const unitBox=new T.BoxGeometry();
export function box(p,m,x,y,z,w,h,d,r=0){
 if(r)return mesh(p,new T.RoundedBoxGeometry(w,h,d,2,r),m,x,y,z);
 const o=mesh(p,unitBox,m,x,y,z);o.scale.set(w,h,d);return o;
}
export function plane(p,m,x,y,z,w,h,rx=-PI/2){
 const o=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.x=rx;return o;
}
export function lathe(p,m,x,y,z,pts,segments=36){
 return mesh(p,new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a,b)),segments),m,x,y,z);
}
export function path(p,m,pts,rad=.01,n=16,closed=false){
 const cr=new T.CatmullRomCurve3(pts.map(a=>V(...a)),closed);
 return mesh(p,new T.TubeGeometry(cr,n,rad,6,closed),m);
}
export function newCanvas(w,h=w) {
 const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d');
}
export function tex(ctx,srgb=true,repeat=false,af=4){
 const t=new T.CanvasTexture(ctx.canvas);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=af;
 if(repeat)t.wrapT=t.wrapS=T.RepeatWrapping;return t;
}
export function glyph(letter,depth=.12,fancy=false) {
 const path=new T.ShapePath();
 for(const [cmd,...params] of contours[letter]){
   if(cmd==='M')path.moveTo(...params);
   if(cmd==='L')path.lineTo(...params);
   if(cmd==='Q')path.quadraticCurveTo(...params);
   if(cmd==='C')path.bezierCurveTo(...params);
   if(cmd==='Z')path.currentPath.closePath();
 }
 const shapes=path.toShapes();
 if(!fancy){
   // Simplify curves below the projected pixel footprint, keeping counters and serifs.
   const simplify=p=>{
     const a=p.getPoints(2);
     for(let i=a.length-2;i>0;i--){
       const prev=a[i-1],next=a[i+1],v=a[i];
       const err=Math.abs((v.x-prev.x)*(next.y-prev.y)-(v.y-prev.y)*(next.x-prev.x))/(.00001+prev.distanceTo(next));
       if(err<.011)a.splice(i,1);
     }
     return a;
   };
   for(let i=0;i<shapes.length;i++){
     const src=shapes[i],dst=new T.Shape(simplify(src));
     dst.holes=src.holes.map(h=>new T.Path(simplify(h)));shapes[i]=dst;
   }
 }
 const g=new T.ExtrudeGeometry(shapes,{curveSegments:fancy?6:1,depth,bevelEnabled:fancy,bevelThickness:.009,bevelSize:.006,bevelSegments:2});
 g.computeBoundingBox();return g;
}
export const pageY=(x,z)=>.284+.127*Math.pow(Math.max(0,Math.sin(PI*(Math.abs(x)+.03)/2.56)),.65)-.065*Math.exp(-Math.abs(x)*9)+.007*Math.cos(3*z+Math.abs(x));
export const AY=pageY(AX,AZ)+.008, Atilt=Math.atan((pageY(AX+.01,AZ)-pageY(AX-.01,AZ))/.02);
export const inside=(x,y,z)=>[x*S,H+y*S,(z-FRONT)*S];
export const U=(value)=>({value});
export const filmTime=U(0);
export function interpolated(keys,t) {
 if(t<=keys[0][0])return keys[0].slice(1);
 let i=1;while(i<keys.length-1 && t>keys[i][0])i++;
 const a=keys[i-1],b=keys[i],prev=keys[Math.max(0,i-2)],next=keys[Math.min(keys.length-1,i+1)];
 const dt=b[0]-a[0],s=clamp((t-a[0])/dt),s2=s*s,s3=s*s2;
 return a.map((a0,j)=>{
   const q=b[j]-a0;
   let da=(b[j]-prev[j])/(b[0]-prev[0])*dt,db=(next[j]-a0)/(next[0]-a[0])*dt;
   if(q*(a0-prev[j])<=0)da=0;
   if(q*(next[j]-b[j])<=0)db=0;
   da=clamp(da,-Math.abs(q)*2.2,Math.abs(q)*2.2);db=clamp(db,-Math.abs(q)*2.2,Math.abs(q)*2.2);
   return a0+(3*s2-2*s3)*q+(s3-2*s2+s)*da+(s3-s2)*db;
 }).slice(1);
}
export const screenVS='varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
