import * as T from './lib/three.js';
import {V,PI,TAU,clamp,lerp,generator} from './timeline.js';

export const BONE=0, GILT=1, HYPHA=2, NERVE=3, CARAPACE=4, BARK=5, SILVER=6,
 ARTERY=7, CELL=8, HAIR=9, ABALONE=10, PILEUS=11, WINDOW=12, OCULUS=13, AUREOLE=14;
const STRIDE=19, ringNormal=V(0,0,0), tmp=V(0,0,0);
const pi2=TAU;

// Each culled bay is a single indexed surface. Centerline and growth time stay in
// the vertex stream, so pausing or jumping in time doesn't rebuild a single mesh.
class Batch {
 constructor(){
  this.arr=new Float32Array(4096*STRIDE);this.n=0;this.faces=[];this.start=1e6;
 }
 vertex(p,n,c,birth,kind,size,style,u,v,old=c,when=-999) {
  if(this.n*STRIDE>=this.arr.length){const b=new Float32Array(this.arr.length*2);b.set(this.arr);this.arr=b;}
  let k=this.n++*STRIDE;const a=this.arr;
  a[k++]=p.x;a[k++]=p.y;a[k++]=p.z;
  a[k++]=n.x;a[k++]=n.y;a[k++]=n.z;
  a[k++]=c.x;a[k++]=c.y;a[k++]=c.z;
  a[k++]=birth;a[k++]=kind;a[k++]=size;a[k++]=style;
  a[k++]=u;a[k++]=v;
  a[k++]=old.x;a[k++]=old.y;a[k++]=old.z;a[k]=when;
  this.start=Math.min(this.start,birth);
 }
 quad(a,b,c,d){this.faces.push(a,b,c,c,b,d)}
 finish() {
  const g=new T.BufferGeometry(), data=new T.InterleavedBuffer(this.arr.slice(0,this.n*STRIDE),STRIDE);
  for(const [key,start,count] of [['position',0,3],['normal',3,3],['aCenter',6,3],['aData',9,4],['uv',13,2],['aBud',15,4]])
   g.setAttribute(key,new T.InterleavedBufferAttribute(data,count,start));
  // Bucket by future growth. The partially developed rings still grow in the
  // vertex stage, but dormant branches aren't submitted to the rasterizer.
  const n=216,counts=new Uint32Array(n+1),bins=new Uint16Array(this.faces.length/3);
  const f=this.faces;
  for(let i=0;i<f.length;i+=3){
    const v=Math.min(this.arr[f[i]*STRIDE+9],this.arr[f[i+1]*STRIDE+9],this.arr[f[i+2]*STRIDE+9]);
    const bucket=Math.max(0,Math.min(n-1,Math.floor(v*8)));
    bins[i/3]=bucket;counts[bucket+1]+=3;
  }
  for(let i=1;i<=n;i++)counts[i]+=counts[i-1];
  const idx=this.n<65536 ? new Uint16Array(f.length) : new Uint32Array(f.length);
  for(let i=0;i<f.length;i+=3){
    const k=bins[i/3],j=counts[k];
    idx[j]=f[i];idx[j+1]=f[i+1];idx[j+2]=f[i+2];counts[k]+=3;
  }
  g.userData.bins=counts;
  g.setIndex(new T.BufferAttribute(idx,1));
  g.computeBoundingSphere();
  return g;
 }
}
export class Loom {
 constructor(scene,materials,detail=1) {
  this.scene=scene;this.materials=materials;this.batches=new Map();this.items=[];
  this.detail=detail;this.rand=generator(0xc61765);this.area='network';this.total=0;
 }
 bay(name){this.area=name}
 batch(kind) {
  const group=kind>=WINDOW?'glass':kind===CELL||kind===HAIR?'seed':kind===HYPHA?'hypha':kind===SILVER||kind===ARTERY?'heart':'bone';
  const id=this.area+'-'+group;
  if(!this.batches.has(id)){const b=new Batch();b.group=group;b.id=id;this.batches.set(id,b)}
  return this.batches.get(id);
 }
 flush(){
  this.batches.forEach(b=>{
   if(!b.n)return;
   const m=new T.Mesh(b.finish(),this.materials[b.group]);
   m.name=b.id;m.userData.kind=b.group;m.userData.birth=b.start;
   m.userData.distance=b.id.startsWith('lace')?48:1e5;
   if(b.group==='seed'||b.group==='heart')m.frustumCulled=false;
   m.renderOrder=b.group==='glass'?1:0;
   this.scene.add(m);this.items.push(m);this.total+=b.faces.length/3;
  });
  this.batches.clear();
 }
 show(t,shadow=false) {
  for(const m of this.items){
   const k=m.userData.kind;
   m.visible=t>=m.userData.birth && !(k==='seed'&&t>2.51||k==='hypha'&&t>24.8||
     (shadow&&(k==='seed'||k==='hypha'||k==='glass'||k==='heart')));
   if(m.visible)m.geometry.setDrawRange(0,m.geometry.userData.bins[Math.min(216,Math.floor(t*8))]);
  }
 }

 // Parallel transport, rather than Frenet, prevents a half turn at an inflection.
 // Encode the undistended center separately on every cross section.
 tube(path,radius,t0,t1,kind=BONE,sides=7,rings=0,style=0,ridge=0) {
  const b=this.batch(kind);
  const m=Math.max(2,Math.round((rings||Math.max(3,path.length*2))*this.detail));
  const n=Math.max(3,Math.round(sides*(.7+.3*this.detail)));
  const curve=typeof path==='function'?null:new T.CatmullRomCurve3(path,false,'catmullrom',.46);
  const points=Array(m+1),rr=Array(m+1);
  for(let i=0;i<=m;i++){
   const u=i/m; points[i]=curve?curve.getPoint(u):path(u);
   rr[i]=typeof radius==='function'?radius(u):Array.isArray(radius)?lerp(radius[0],radius[1],u):radius;
  }
  const side=V(0,0,0),up=V(0,0,0),tangent=V(0,0,0),normal=V(0,0,0);
  let dist=0,prior=-999;
  for(let i=0;i<=m;i++) {
   const j=Math.max(i-1,0),k=Math.min(i+1,m),p=points[i],r=rr[i],u=i/m;
   tangent.subVectors(points[k],points[j]);
   const l=tangent.length()||1; tangent.multiplyScalar(1/l);
   if(i===0)side.copy(Math.abs(tangent.x)<.9?V(1,0,0):V(0,0,1));
   side.addScaledVector(tangent,-side.dot(tangent)).normalize();
   up.crossVectors(tangent,side);
   if(i>0)dist+=p.distanceTo(points[j]);
   const birth=typeof t0==='function'?t0(u):lerp(t0,t1,u);
   for(let a=0;a<n;a++){
    const phi=a/n*pi2, c=Math.cos(phi),s=Math.sin(phi);
    const rib=ridge?1+ridge*(Math.cos(phi*5+u*5)+.39*Math.cos(phi*3-u*7)):1;
    ringNormal.copy(side).multiplyScalar(c).addScaledVector(up,s);
    tmp.copy(p).addScaledVector(ringNormal,r*rib);
    normal.copy(ringNormal).addScaledVector(tangent,(rr[j]-rr[k])/l).normalize();
    b.vertex(tmp,normal,p,birth,kind,r,style,phi,dist,points[j],prior);
   }
   prior=birth;
   if(i){const off=b.n-2*n;
    for(let a=0;a<n;a++){
     const A=off+a,B=off+(a+1)%n;
     b.quad(A,B,A+n,B+n);
    }
   }
  }
 }
 // uv-parameterized membrane. The unexpanded edge can be a hinge or a line.
 sheet(fn,nu,nv,t0,t1,kind=BARK,style=0,origin=null,weight=1){
  const b=this.batch(kind),p=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)p.push(fn(i/nu,j/nv));
  const a=V(0,0,0),c=V(0,0,0);
  for(let j=0,k=0;j<=nv;j++)for(let i=0;i<=nu;i++,k++){
   const u=i/nu,v=j/nv;
   a.subVectors(p[k+(i<nu?1:0)],p[k-(i>0?1:0)]);
   c.subVectors(p[k+(j<nv?nu+1:0)],p[k-(j>0?nu+1:0)]);
   a.cross(c).normalize();
   const pos=p[k];
   b.vertex(pos,a,origin?origin(u,v,pos):pos,typeof t0==='function'?t0(u,v):lerp(t0,t1,v),kind,weight,style,u,v);
   if(i&&j){const e=b.n-1;b.quad(e-nu-2,e-nu-1,e-1,e)}
  }
 }
 bead(p,r,t,kind=GILT,stretch=1,style=0,n=8,delay=.2){
  this.tube(u=>V(p.x,p.y-Math.cos(u*PI)*r*stretch,p.z),u=>Math.max(.0001,r*Math.sin(PI*u)),t,t+delay,kind,n,Math.max(4,n*.56),style);
 }
}

// Grow a feeding network. Free attractors vote for the nearest apex in a spatial
// hash grid. Only the frontier is extended each iteration; retired tips stay put.
// A bottom-up pipe model assigns radii before the paths are consolidated.
export function mycelium(L) {
 const r=generator(29261), attract=[],nodes=[],index=new Map(),cell=1.55;
 const key=(x,z)=>Math.floor(x/cell)*211+Math.floor(z/cell);
 function append(x,z,parent) {
  const p={x,z,parent,kids:[],dx:0,dz:0,n:0,load:0,dist:parent?parent.dist+Math.hypot(x-parent.x,z-parent.z):0};
  if(parent)parent.kids.push(p);
  const k=key(x,z); if(!index.has(k))index.set(k,[]);index.get(k).push(p);nodes.push(p);return p;
 }
 for(let i=0;i<3750;i++){
  const a=r()*TAU,rad=.17+Math.pow(r(),.8)*16;
  attract.push({x:Math.cos(a)*rad*1.24,z:-1.6+rad*Math.sin(a)*1.12,alive:true});
 }
 for(let j=0;j<7;j++)for(const s of [-1,1])for(const wide of [5.35,10.25])for(let k=0;k<78;k++)
   attract.push({x:wide*s+(r()-.5)*4,z:-j*6.4+(r()-.5)*8,alive:true});
 const mother=append(0,-1.6,null);
 for(let i=0;i<16;i++)append(Math.cos(i*PI/8)*.15,Math.sin(i*PI/8)*.15-1.6,mother);
 for(let it=0;it<192;it++){
  let count=0;
  for(const a of attract){
   if(!a.alive)continue;
   let win=null,best=cell*cell;
   const k=key(a.x,a.z);
   for(let j=-1;j<=1;j++)for(let x=-1;x<=1;x++){
    const bin=index.get(k+x*211+j); if(!bin)continue;
    for(const p of bin){
     const q=(p.x-a.x)**2+(p.z-a.z)**2;
     if(q<best){best=q;win=p}
    }
   }
   if(best<.124){a.alive=false;continue}
   if(win){win.dx+=(a.x-win.x)/Math.sqrt(best);win.dz+=(a.z-win.z)/Math.sqrt(best);win.n++}
  }
  const end=nodes.length;
  for(let j=0;j<end;j++){
   const p=nodes[j];if(!p.n)continue;
   const angle=Math.atan2(p.dz,p.dx)+.52*(r()-.5),d=.186+r()*.129;
   p.dx=p.dz=p.n=0;
   append(p.x+Math.cos(angle)*d,p.z+Math.sin(angle)*d,p);count++;
  }
  if(!count)break;
 }
 const xyz=p=>V(p.x,.023+.032*Math.sin(p.x*4+p.z*3)+.027*Math.cos(p.x*2.3-p.z),p.z);
 for(let i=nodes.length-1;i>=0;i--){
  const p=nodes[i];p.load=Math.max(1,p.load);
  if(p.parent)p.parent.load+=p.load;
  p.w=Math.min(.058,.0091*Math.sqrt(p.load));
  p.birth=1.86+Math.pow(p.dist+.001,.846)*.369;
 }
 L.bay('hyphae');
 for(const start of nodes)if(start.kids.length!==1)for(const next of start.kids){
  const line=[xyz(start),xyz(next)];let tip=next;
  while(tip.kids.length===1){tip=tip.kids[0];line.push(xyz(tip))}
  const w=next.w*(.75+.4*r());
  L.tube(line,[w,tip.kids.length?tip.w*.9:.001],start.birth,tip.birth,HYPHA,w>.04?7:4,line.length+1,1+r());
  if(w>.042||r()<.05){
   const p=xyz(tip);
   L.bead(p,Math.max(tip.w,.014)*1.036,tip.birth-.045,HYPHA,1.1,r(),6);
  }
 }
 // The hair roots depart tangentially from the primary mycelium. Branch radius
 // decreases by sqrt(2), preserving its parent's hydraulic cross section.
 function split(p,angle,length,t,radius,order) {
  const phase=TAU*r(),end=t+length*(.21+r()*.17);
  const curl=(r()-.5)*.94;
  const path=u=>{
    const a=angle+curl*u+.112*Math.sin(u*6.4+phase)+.033*Math.sin(18*u+phase);
    return V(p.x+Math.cos(a)*u*length,.015+.031*Math.sin(u*9+phase)+.066*(1-u)*Math.sin(4*u+phase)**2,p.z+Math.sin(a)*u*length);
  };
  L.tube(path,[radius,.57*radius],t,end,HYPHA,4,11,phase);
  if(!order)return;
  for(const s of [-1,1]) {
    const u=s<0?.57+r()*.39:1;
    split(path(u),angle+curl+s*(.212+.656*r()),length*(.726+.194*r()),lerp(t,end,u),radius*.707,order-1);
  }
 }
 for(let i=0;i<11;i++)split(V(0,.02,-1.6),TAU*i/11,1.26+1.264*r(),1.83+.174*r(),.024+r()*.011,4);
 L.flush();
}

export const SEED=V(0,.265,-1.6);
export function seed(L) {
 L.bay('zygote');
 const rand=generator(8761), sphere=(a,b,r)=>V(r*Math.sin(b)*Math.cos(a),r*Math.cos(b),r*Math.sin(b)*Math.sin(a));
 L.sheet((u,v)=>sphere(u*TAU,v*PI,.149+.005*Math.sin(TAU*u*11+v*6)*Math.sin(PI*v*8)**2).add(SEED),
  88,50,-1,-1,CELL,0,()=>SEED);
 for(let i=0;i<430;i++) {
  const a=rand()*TAU,b=Math.acos(2*rand()-1);
  const h=.023+.049*rand()**3,s=.001+rand()*.00147;
  const hair=u=>sphere(a+.072*u*u,b+.021*u,.142+h*u).add(SEED);
  L.tube(hair,[s,.00033],-1,-1,HAIR,4,4,i);
  if(rand()<.55)L.bead(hair(1),s*1.35,-1,HAIR,1,i,5);
 }
 for(let i=0;i<29;i++){
  const a=TAU*i/29;
  L.tube(u=>sphere(a+.48*Math.sin(u*6+i*.3)+.03*Math.cos(u*23+i),u*PI,.1515).add(SEED),
    u=>.00253*Math.sin(PI*u)**.58,-1,-1,HAIR,5,45,i*.043);
 }
 L.flush();
}
