import * as T from 'three';
import {seed} from './motion.js';
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const TAU=2*Math.PI;
const unitBox=new T.BoxGeometry(1,1,1);
const spheres=new Map(), tubes=new Map();
const colour=new T.Color(), point=v(), axis=v(), norm=v(), up=v(0,1,0);
const mat4=new T.Matrix4(), mat3=new T.Matrix3(), q=new T.Quaternion();
export const surf=(col,rough=.57,metal=.01,glow=0,type=0)=>[col,rough,metal,glow,type];
function bevelBox(w,h,d,r){
  r=Math.min(r,w*.49,h*.49,d*.49);
  const geo=new T.BoxGeometry(w,h,d,3,3,3);
  const p=geo.attributes.position,n=geo.attributes.normal;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    norm.set(Math.abs(x)>w*.4?Math.sign(x):0,Math.abs(y)>h*.4?Math.sign(y):0,Math.abs(z)>d*.4?Math.sign(z):0).normalize();
    p.setXYZ(i,(w*.5-r)*Math.sign(x)+norm.x*r,(h*.5-r)*Math.sign(y)+norm.y*r,(d*.5-r)*Math.sign(z)+norm.z*r);
    n.setXYZ(i,norm.x,norm.y,norm.z);
  }
  return geo;
}
// One indexed stream per layer, with the surface response stored per vertex.
export class Batch {
  constructor(){this.p=[];this.n=[];this.c=[];this.s=[];this.uv=[];this.tri=[];}
  append(geo,style,pos=[0,0,0],rot=null,scale=[1,1,1],tile=null){
    const [color,r,m,e,kind]=style;
    colour.set(color);
    if(rot?.isQuaternion)q.copy(rot);
    else if(rot)q.setFromEuler(new T.Euler(...rot));
    else q.identity();
    mat4.compose(point.fromArray(pos),q,axis.fromArray(scale)); mat3.getNormalMatrix(mat4);
    const a=geo.attributes, len=a.position.count, base=this.p.length/3;
    for(let i=0;i<len;i++){
      point.fromBufferAttribute(a.position,i).applyMatrix4(mat4);
      norm.fromBufferAttribute(a.normal,i).applyNormalMatrix(mat3);
      this.p.push(point.x,point.y,point.z);
      this.n.push(norm.x,norm.y,norm.z);
      this.c.push(colour.r,colour.g,colour.b);
      this.s.push(r,m,e,kind);
      const u=a.uv?a.uv.getX(i):0,k=a.uv?a.uv.getY(i):0;
      if(tile)this.uv.push(tile[0]+u*tile[2],tile[1]+k*tile[3]);
      else this.uv.push(u,k);
    }
    if(geo.index)for(let i=0;i<geo.index.count;i++)this.tri.push(geo.index.array[i]+base);
    else for(let i=0;i<len;i++)this.tri.push(base+i);
    return this;
  }
  box(x,y,z,w,h,d,style,r=0,rot=null){
    return r?this.append(bevelBox(w,h,d,r),style,[x,y,z],rot):this.append(unitBox,style,[x,y,z],rot,[w,h,d]);
  }
  plane(x,y,z,w,h,style,rot=null,tile=null){
    this.append(new T.PlaneGeometry(w,h),style,[x,y,z],rot,[1,1,1],tile);return this;
  }
  ellipsoid(x,y,z,w,h,d,style,rot=null,sub=14){
    if(!spheres.has(sub))spheres.set(sub,new T.SphereGeometry(1,sub,Math.max(4,sub/2|0)));
    return this.append(spheres.get(sub),style,[x,y,z],rot,[w,h,d]);
  }
  rod(a,b,r,style,n=10,cap=true,r2=r){
    const k=n+'/'+(r2/r)+'/'+cap;
    if(!tubes.has(k))tubes.set(k,new T.CylinderGeometry(r2/r,1,1,n,1,!cap));
    const dir=v().fromArray(b).sub(v().fromArray(a)),len=dir.length();
    return this.append(tubes.get(k),style,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],new T.Quaternion().setFromUnitVectors(up,dir.normalize()),[r,len,r]);
  }
  tube(pts,r,style,n=18,sides=8,closed=false){
    const path=new T.CatmullRomCurve3(pts.map(pt=>pt.isVector3?pt:v().fromArray(pt)),closed);
    return this.append(new T.TubeGeometry(path,n,r,sides,closed),style);
  }
  geometry(){
    const g=new T.BufferGeometry();
    for(const [key,data,size] of [['position',this.p,3],['normal',this.n,3],['uv',this.uv,2],['ink',this.c,3],['response',this.s,4]])g.setAttribute(key,new T.Float32BufferAttribute(data,size));
    g.setIndex(this.tri);
    return g;
  }
  mesh(mat,group){const obj=new T.Mesh(this.geometry(),mat);if(group)group.add(obj);return obj;}
}
export function grid(nx,ny,fn){
  const g=new T.BufferGeometry(),p=[],uv=[],ix=[];
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const x=i/nx,y=j/ny;
    p.push(...fn(x,y,i,j));
    uv.push(x,y);
    if(i<nx && j<ny){const a=j*(nx+1)+i;ix.push(a,a+1,a+nx+1,a+1,a+nx+2,a+nx+1);}
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(ix);g.computeVertexNormals();
  return g;
}
export function painted(w,h,draw,srgb=true,repeat=false){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);
  if(srgb)t.colorSpace=T.SRGBColorSpace;
  if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
  t.anisotropy=4;
  return t;
}
export function roughNoise(){
  const ran=seed(737),N=512,b=new Uint8Array(N*N*4),tmp=new Float32Array(N*N);
  for(let oct=0;oct<8;oct++){
    const m=4<<oct;
    const cells=Float32Array.from({length:m*m},()=>ran()-.5);
    for(let y=0,i=0;y<N;y++){
      const v=y*m/N, iy=Math.floor(v),iy2=(iy+1)%m,fy=v-iy,ty=fy*fy*(3-2*fy);
      for(let x=0;x<N;x++,i++){
        const u=x*m/N,ix=Math.floor(u),ix2=(ix+1)%m,fx=u-ix,tx=fx*fx*(3-2*fx);
        const c0=cells[iy*m+ix]*(1-tx)+cells[iy*m+ix2]*tx,c1=cells[iy2*m+ix]*(1-tx)+cells[iy2*m+ix2]*tx;
        tmp[i]+=(c0*(1-ty)+c1*ty)*(.58**oct);
      }
    }
  }
  for(let i=0;i<N*N;i++){
    const nx=i%N===N-1?i-N+1:i+1,ny=(i+N)%(N*N);
    b[i*4]=Math.max(0,Math.min(255,Math.round(128+tmp[i]*178)));
    b[i*4+1]=Math.max(0,Math.min(255,Math.round(128+(tmp[nx]-tmp[i])*1530)));
    b[i*4+2]=Math.max(0,Math.min(255,Math.round(128+(tmp[ny]-tmp[i])*1530)));
    b[i*4+3]=ran()*255;
  }
  const tex=new T.DataTexture(b,N,N,T.RGBAFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
  return tex;
}
export function pmrem(renderer){
  const w=512,h=256,data=new Float32Array(w*h*4);
  for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
    const a=(i/w-.5)*TAU,b=(j/h-.5)*Math.PI;
    const x=Math.abs(Math.cos(a)*Math.cos(b)),y=Math.sin(b),z=Math.sin(a)*Math.cos(b);
    const light=y>0&&Math.abs(x/y-.38)<.083 && Math.cos(z/y*3)>-.93 ? 15:0;
    const window=Math.abs(y)<.34&&x>.32&&Math.cos(z/(x+.001)*2)>.09;
    const l=window?.022:.29+.26*y;
    data[k]=l+(y<0?.16:0)+light;data[k+1]=l*1.09+light*1.08;data[k+2]=l*.93+light*.89;data[k+3]=1;
  }
  const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType);
  t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;
  const gen=new T.PMREMGenerator(renderer),result=gen.fromEquirectangular(t);
  t.dispose();gen.dispose();return result.texture;
}
export function shader(U,vertexShader,fragmentShader,props={}){
  return new T.ShaderMaterial({uniforms:U,vertexShader,fragmentShader,side:T.DoubleSide,...props});
}
export const common=`
uniform float t, water, eye, flicker, jaw, nose, scroll, lead;
uniform sampler2D grainMap;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float n2(vec2 p){return texture2D(grainMap,p).r;}
float hash12(vec2 p){
 vec3 q=fract(vec3(p.xyx)*.1031);
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float ripple(vec2 v){
 vec2 u=v+vec2(.027,-.032)*t;
 float a=n2(u*.47); float b=n2(v.yx*.62+vec2(.026,.018)*t);
 float w=1.-smoothstep(.002,.052,abs(a-b));
 return w*w;
}
`;
export const surfaceVertex=`
attribute vec4 response;attribute vec3 ink;
varying vec3 P,N,C;
varying vec2 st;
varying vec4 M;
void main(){
 st=uv;M=response;C=ink;
 N=mat3(modelMatrix)*normal;
 P=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
export const surfaceVary=`
varying vec3 P,N,C;
varying vec4 M;
varying vec2 st;
`;
