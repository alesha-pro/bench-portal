import * as T from 'three';
export const DURATION = 52;
export const FRONT = -19.32;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export function ease(a,b,t){const s=clamp((t-a)/(b-a));return s*s*(3-2*s);}
export function seed(i=1024){return ()=>{i=(Math.imul(i,1664525)+1013904223)>>>0;return i/4294967296;};}
export function spline(keys, t, monotone=false){
  let i=0;
  while(i<keys.length-2 && t>keys[i+1][0]) ++i;
  const a=keys[Math.max(0,i-1)], b=keys[i], c=keys[i+1], d=keys[Math.min(i+2,keys.length-1)];
  const dt=c[0]-b[0], u=clamp((t-b[0])/dt), v=u*u;
  return b.slice(1).map((x,j)=>{
    ++j;
    let h=(c[j]-a[j])/(c[0]-a[0]), k=(d[j]-b[j])/(d[0]-b[0]);
    if(monotone){
      const m=(c[j]-b[j])/dt;
      if(m===0) h=k=0;
      else {h=clamp(h/m,0,2)*m;k=clamp(k/m,0,2)*m;}
    }
    return mix(x,c[j],v*(3-2*u))+dt*(h*(v*u-2*v+u)+k*(v*u-v));
  });
}
export function timeline(t){
  const eye=ease(.73,.88,t)*(1-ease(1.41,1.57,t));
  const flicker=(1-eye*.968) * (1-.68*ease(.42,.46,t)*(1-ease(.49,.56,t))) * (1-.58*ease(1.67,1.7,t)*(1-ease(1.73,1.8,t)));
  const water=ease(11.6,22.7,t);
  const open=ease(30.2,35.7,t)*(1-.72*ease(46.2,52,t));
  const run=Math.max(0,t-41), lead=run<4 ? run*run*4.2 : 67.2+33.6*(run-4);
  const nose=FRONT+13.8*(Math.min(t,42)-35.7)+(t>42?27.6*(1-Math.exp(-(t-42)*.5)):0);
  const scroll=13.8*t;
  return {t,eye,flicker,water,open,lead,nose,scroll};
}
// Channels in metres and degrees. The negative Z axis is the direction of travel.
const plan=[
// sec  x     y      z        yaw    pitch   bank   vFov   focus
[ 0,  -.82,1.18,  .19,       63,     1,     -1.4,   49,   2.6],
[ 1.2,-.78,1.20,  .02,       61,     3,     -1.1,   47,   3.3],
[ 2.1,-.69,1.21, -.18,       52,     2,      -.8,   49,   2.5],
[ 4.6,-.29,1.29,-1.14,       10,    -2,       .7,   56,   4.2],
[ 7.4, .08,1.14,-2.92,      -1.4,    1,       .1,   60,   4.8],
[ 9.7, .22,1.02,-4.22,      -5,      1,      -.5,   59,   3.6],
[12.5, .06,1.26,-5.97,       3,      0,      -.2,   54,   4.2],
[15.2,-.21,1.43,-7.55,      14,     -1,      1.6,   54,   3.5],
[17.5,-.42,1.34,-8.75,      44,      1,      1.9,   54,   3.0],
[19.6,-.39,1.24,-9.57,      73,      4,     -1.3,   48,   3.2],
[21.5,-.33,1.22,-10.08,     69,      6,     -2.3,   49,   3.4],
[23.8,-.13,1.28,-11.28,     22,      4,      -.6,   58,   3.3],
[25.8, .09,1.37,-14.17,      0,      0,       .8,   61,   3.8],
[27.4, .01,1.36,-16.62,     -2,     -3,       .7,   64,   2.25],
[28.7, .19,1.42,-17.43,      1,    -7.3,     -.6,   65,   1.44],
[29.1, .18,1.43,-17.57,      1,    -6.8,     -.6,   65,   1.39],
[30.5, .09,1.49,-17.97,      0,     -2,      -.2,   64,  19],
[32,  -.04,1.61,-18.96,      0,      3,       .2,   63,  25],
[33.4,-.05,1.83,-21.18,      0,      4,      1.7,   62,  25],
[34.8, .06,2.3, -25.2,      -1,      1,      2,     58,  32],
[35.8, .74,3.25,-32,        -7,     -1,     -1,     60,  43],
[36.8, 4.1,4.3, -39.2,     -45,     -2,     -5,     62,  55],
[37.8,12.8,5.1, -43.5,    -114,     -4,     -6,     63,  48],
[39.2,31,  8,   -42,      -146,     -5,     -4,     53,  68],
[41.1,71, 10,   -32,      -135,     -2,     -1.7,   45, 115],
[43, 136, 20,    -8,      -117,     -4,      1.2,   45, 172],
[45, 227, 35,    54,      -105,     -7,      1,     48, 230],
[47, 287, 46,   134,       -87,     -7,     -.5,    51, 280],
[49, 319, 52,   229,       -72,     -9.5,   -1.5,   51, 330],
[52, 322, 59,   321,       -55,     -9,      0,     49, 420]
];
const rad=Math.PI/180;
export function dolly(camera,t){
  let [x,y,z,yaw,pitch,bank,vf,focal]=spline(plan,t);
  if(t>25.8&&t<32)focal=spline(plan,t,true)[7];
  const A=1-ease(26,38,t);
  const sway=A*(.019*Math.sin(2.25*t+.37*Math.cos(.69*t))+.002*Math.cos(11*t));
  camera.position.set(x+sway, y+A*(.012*Math.cos(3.32*t)+.0017*Math.cos(23.6*t)), z);
  camera.rotation.set(rad*pitch+.003*A*Math.cos(3.19*t), -rad*yaw-.14*sway,rad*bank-.36*sway+.0008*Math.sin(9*t),'YXZ');
  camera.fov=vf;
  camera.near=.02+ease(33,45,t)*.8;
  camera.far=450+ease(28,35,t)*4300;
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return focal;
}
export function rail(z){
  const d=Math.max(-z-95,0);
  return new T.Vector3(-1.386*(d-153*Math.tanh(d/153)), -.86+.169*(d-135*Math.tanh(d/135)),z);
}
