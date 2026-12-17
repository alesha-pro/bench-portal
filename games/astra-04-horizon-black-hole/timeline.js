import * as T from './vendor/three.module.js';
export const SECONDS=53, ASPECT=16/9;
export const well = new T.Vector3(1.25,130,-282);
export const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
export function ramp(a,b,x){x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
export function seed(n=46578){
  return (a=0,b=1)=>{
    n=(n+0x6D2B79F5)|0;
    let t=Math.imul(n^n>>>15,1|n);
    t=t+Math.imul(t^t>>>7,61|t)^t;
    return a+(b-a)*((t^t>>>14)>>>0)/4294967296;
  };
}
// Non-uniform cubic Hermite with harmonic slopes for monotone coordinates.
export function curve(t,keys){
  let i=0;while(i<keys.length-2 && keys[i+1][0]<t)i++;
  const k=keys[i], l=keys[i+1], d=l[0]-k[0], s=clamp((t-k[0])/d);
  return k.slice(1).map((a,j)=>{
    j++;const f=m=>(keys[m+1][j]-keys[m][j])/(keys[m+1][0]-keys[m][0]);
    const m=n=>n<=0?f(0):n>=keys.length-1?f(n-1):f(n-1)*f(n)>0?2/(1/f(n-1)+1/f(n)):0;
    return a+(l[j]-a)*s*s*(3-2*s)+s*(1-s)*d*((1-s)*m(i)-s*m(i+1));
  });
}
// t, camera XYZ, vertical field of view, offset from sight line to singularity,
// yaw correction, roll, apparent critical impact parameter / frame height.
const marks=[
 [0, -.64,.53,46,57,17.6, 1.2, -1.6,.025],
 [1.7,-.42,.85,42.3,56.5,17.45,.2,-.6,.028],
 [5,.55,1.49,32,57,16.6,-1.8, 1.0,.034],
 [8,.49,1.64,19.1,60,17.2,1.7,.3,.041],
 [11,-.44,1.91,5.2,61,17.8,.6,-1.5,.053],
 [13,-.64,5.3,-4.8,64,16.3,-.5,-2,.065],
 [15,.5,19,-16,65,13.8,1.5,1.6,.081],
 [18,2,58,-32,62,10.4,3.6,4.5,.102],
 [21,1,101,-51,57,8,-1,1.6,.126],
 [24,-8,130,-69,54,5,-3.7,-3,.152],
 [28,-30,149,-89,50,2.8,-2.2,-5.5,.179],
 [32,-36,160,-105,48,1.1,1,-.8,.202],
 [36,-13,165,-132,49,-.2,1.5,3.3,.222],
 [39,5,163,-159,53,-1.1,-.4,6,.251],
 [41.2,7.9,157.4,-178,60,-.6,-2.3,3,.315],
 [42.4,8,157,-182,61,-.4,-2.5,2,.36],
 [44,3,148,-226,65,2.7,1,-3,.548],
 [46,1.3,136,-267,75,1.2,0,-11,1.17],
 [47,1.25,131,-279,76,0,0,-14,1.46],
 [53,1.25,130.2,-281.75,70,0,0,-15,2.6]
];
export function shot(t,cam,u){
  const [x,y,z,f,tilt,yaw,roll,r]=curve(t,marks);
  const amp=(.017+ramp(12,29,t)*.068+ramp(36,43,t)*.072)*(1-ramp(43,46,t));
  const s=Math.sin,c=Math.cos,deg=Math.PI/180;
  cam.position.set(x+amp*c(t*5.2),y+amp*s(t*3.7)*.6,z);
  const dir=well.clone().sub(cam.position);
  cam.fov=f;
  cam.rotation.order='YXZ';
  cam.rotation.set(Math.atan2(dir.y,Math.hypot(dir.x,dir.z))-tilt*deg+amp*.015*c(3*t),Math.atan2(-dir.x,-dir.z)+yaw*deg+amp*.014*s(5*t),roll*deg+amp*.025*s(2*t));
  cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
  const p=well.clone().project(cam);
  u.t.value=t; u.radius.value=r;
  u.hole.value.set(.5+p.x*.5,.5+p.y*.5);
  u.rotation.value=deg*(roll*.5+curve(t,[[0,12],[20,17],[28,8],[34,6],[39,-3],[46,-21],[53,-25]])[0]);
  u.wellDist.value=dir.length();
  u.tilt.value=deg*curve(t,[[0,12],[20,6],[26,7],[32,10],[37,7],[41,4],[43.5,6.5],[45,12],[46.6,25],[53,25]])[0];
  u.lensFocus.value=curve(t,[[0,5],[1.2,14],[7,21],[12,39],[17,105],[25,210],[36,158],[41,48],[44,27],[47,10],[53,10]])[0];
  u.phase.value=t<38?t:38+3.6*(1-Math.exp(-(t-38)/3.6));
}
export function U(values){return Object.fromEntries(Object.entries(values).map(([k,v])=>[k,{value:v}]))}
export const base=`
uniform float t,phase,radius,wellDist,tilt,rotation,lensFocus;
uniform vec2 pix,hole;
uniform vec3 well;
uniform sampler2D noiseTex;
const float PI=3.141592654;
const float TAU=6.283185307;
const vec2 ar=vec2(1.77777778,1.);
float sat(float s){return clamp(s,0.,1.);}
float sq(float s){return s*s;}
vec3 pal(float h){return h<.32?vec3(.025,.72,1.):h<.54?vec3(1.,.085,.25):h<.71?vec3(1.,.46,.08):h<.82?vec3(.56,.10,1.):vec3(.44,.72,1.);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float hash(vec2 p){vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
vec4 noise4(vec2 p){return texture(noiseTex,p*(1./256.));}
float vn(vec2 p){return noise4(p).x;}
float fb(vec2 p){
  mat2 r=mat2(1.60,1.22,-1.22,1.60);
  float a=.53*vn(p);p=r*p+11.3;
  a+=.27*vn(p);p=r*p+26.7;
  a+=.135*vn(p);p=r*p;a+=.065*vn(p);return a;
}
`;
