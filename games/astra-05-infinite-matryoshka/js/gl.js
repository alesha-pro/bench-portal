import * as T from '../vendor/three.js';
import {seed,ASPECT} from './path.js';
export const uni=value=>({value});
export const vec=(...v)=>new T.Vector3(...v);
export const glsl=`
uniform float time,er,et,pu,gr,pr,dr,roll,phase;
uniform vec2 ec,res;
uniform sampler2D tex,noiseTex;
varying vec2 u;
const float PI=3.14159265359, TW=6.28318530718;
const vec2 ratio=vec2(1.7777777778,1.);
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float ga(float x){return exp(-x*x);}
float ramp(float a,float b,float x){float y=sat((x-a)/(b-a));return y*y*(3.-2.*y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float hash(vec2 p){vec3 p3=fract(p.xyx*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec2 hash2(vec2 p){vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}
float noise(vec2 p){return texture2D(noiseTex,(p+.5)/256.).r;}
float fb(vec2 p){return .52*noise(p)+.26*noise(p*2.15+5.)+.14*noise(p*4.34)+.08*noise(p*8.82);}
vec2 screen(){return (u-.5)*ratio;}
vec3 star(vec2 p,vec3 tint,float radius){
 float d=length(p)/radius;
 float line=exp(-abs(p.y)*240./max(.1,sqrt(radius)))/(1.+abs(p.x)*9.);
 return tint*(.75/(.003+d*d)+.4*exp(-d*1.45)+line*min(2.,20.*radius));
}
`;
const baseVS=`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const tri=new T.BufferGeometry();
tri.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
tri.setAttribute('uv',new T.Float32BufferAttribute([0,0,2,0,0,2],2));
const cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
export function layer(uniforms,fragmentShader){
  let plane=new T.Mesh(tri,new T.ShaderMaterial({uniforms,vertexShader:baseVS,fragmentShader:glsl+fragmentShader,depthTest:false,depthWrite:false,blending:T.NoBlending}));
  plane.frustumCulled=false;
  return plane;
}
export function target(depth=false){
  return new T.WebGLRenderTarget(16,9,{depthBuffer:depth,type:T.HalfFloatType});
}
export function stage(renderer,quality){
  renderer.autoClear=false;
  const rnd=seed(50403);
  let data=new Uint8Array(256*256*4);
  for(let i=0;i<data.length;i++)data[i]=Math.floor(rnd()*256);
  let n=new T.DataTexture(data,256,256,T.RGBAFormat);
  n.wrapS=n.wrapT=T.RepeatWrapping;n.minFilter=n.magFilter=T.LinearFilter;n.needsUpdate=true;
  const U={time:uni(0),et:uni(0),phase:uni(0),er:uni(0),pu:uni(0),ec:uni(new T.Vector2()),res:uni(new T.Vector2()),
            gr:uni(0),pr:uni(0),dr:uni(0),roll:uni(0),tex:uni(null),noiseTex:uni(n)};
  let a=target(), b=target(), w=target(true), h=target(), l=target();
  w.depthTexture=new T.DepthTexture(16,9,T.UnsignedIntType);
  function draw(mesh,dest,src=null){
    U.tex.value=src?src.texture:null;
    renderer.setRenderTarget(dest);
    renderer.render(mesh,cam);
  }
  function resize(x,y){
    U.res.value.set(x,y);
    for(const dest of [a,b,w,h])dest.setSize(x,y);
    l.setSize(Math.max(40,x>>2),Math.max(22,y>>2));
  }
  function set(p){
    for(const [u,v] of Object.entries({phase:p.phase,time:p.t,et:p.e,er:p.r,gr:p.g,pr:p.planet,dr:p.c,pu:p.pupil,roll:p.roll})) U[u].value=v;
    U.ec.value.set(p.ex,p.ey);
  }
  return {a,b,w,h,l,U,renderer,resize,set,draw,layer:frag=>layer(U,frag),quality};
}
export async function images(names){
  const loader=new T.TextureLoader().setCrossOrigin('anonymous');
  return Object.fromEntries(await Promise.all(Object.entries(names).map(async ([key,url])=>{
    const map=await loader.loadAsync('./assets/'+url);
    map.wrapS=map.wrapT=T.RepeatWrapping;map.flipY=false;
    return [key,uni(map)];
  })));
}
