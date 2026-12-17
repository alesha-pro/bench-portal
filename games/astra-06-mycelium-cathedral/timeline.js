import {Vector3} from './lib/three.js';

export const LENGTH=54, BEAT=1.12, HIT=53.18, STEP=6.4, ALTAR=-44.8;
export const V=(x,y,z)=>new Vector3(x,y,z), PI=Math.PI, TAU=PI*2;
export const clamp=x=>Math.min(1,Math.max(0,x)), lerp=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{const k=clamp((x-a)/(b-a)); return k*k*(3-2*k)};
export function generator(seed=0x6ac6f) {
    return ()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296};
}
export function pulse(t) {
    const p=(t-HIT)/BEAT-Math.floor((t-HIT)/BEAT+.35);
    return Math.exp(-p*p*400)+.55*Math.exp(-((p-.187)**2)*490);
}

// Seconds, camera, point of regard, vertical focal angle, bank, focus distance, diaphragm.
// The knots are interpolated in time, not by distance: the spores would otherwise be
// passed in less than a single frame.
const rail=[
 [0,      .43,.386,-.79,    0,.265,-1.6,    38.5,-.024,.83,2.1],
 [1.38,   .15,.302,-.84,    0,.258,-1.6,    35,.006,.70,1.92],
 [1.84,  -.04,.356,-.86,    0,.255,-1.6,    32,.022,.72,1.45],
 [2.24,  -.31,.65,-.48,     0,.18,-1.6,     38,.033,1.25,.8],
 [3.2,   -1.7,3.1,.48,      0,.08,-1.8,     53,.055,3.83,.6],
 [4.6,   -3.7,5.27,3.71,    0,.03,-2.2,     57,.04,8.2,.55],
 [6.25,  -1.7,3.21,8.25,    0,.73,-3.5,     61,.019,11,.6],
 [8.7,    4.4,.85,9.28,    -1,2.9,-3.7,     62,-.004,11,.56],
 [11.6,   14,1.27,12,       0,5.9,-3.7,     62,-.041,16,.6],
 [14,    23.5,4,15,         0,9.61,-6.5,    59,-.038,24,.6],
 [17.2,  31,10.9,20,        0,12.8,-7.5,    51,-.032,36,.67],
 [19.8,  24,14.9,38.7,      0,16.5,-4.5,    47,-.014,44,.6],
 [22.4,  8,11.3,51,         0,17.4,-1,      45,0,49,.65],
 [24.4,  0,8.4,52,          0,16.9,-.05,    44,0,51,.57],
 [25.6,  0,6.25,47.2,       0,14.5,-.5,     42,0,45,.52],
 [27.5,  .3,3.58,30.4,      .1,9.1,-3.8,    47,.007,30,.5],
 [29.7,  .34,2.8,4,         0,5.85,-14,     65,.019,15,.49],
 [31.6, -.18,2.16,-6.8,     .5,7.2,-26,     67,.026,17,.48],
 [34.3, -1.65,1.08,-14.2,   -.3,6.77,-33,   65,.012,19,.5],
 [37.2, -.43,2.9,-22,       0,10,-41.3,     60,-.017,20,.48],
 [40.1,  1.94,6.1,-29.4,    0,10.9,ALTAR,   55,-.032,14,.64],
 [43.6,  4,8.83,-34.7,      0,10.66,ALTAR,  49,-.02,9.8,.8],
 [46.7,  1.9,10.3,-36.35,   0,10.42,ALTAR,  47,.01,7.2,1],
 [49,   -1.9,10.4,-37,      0,10.48,ALTAR,  46,.012,6.4,1.14],
 [50.8, -1.1,10.55,-39.7,   -.09,10.14,ALTAR,43,.005,3.48,1.32],
 [52.4, -.23,10.05,-41.87,  -.264,9.96,-43.6,37,0,1.49,1],
 [53.26,-.189,9.98,-42.22,  -.264,9.96,-43.6,31,0,1.18,.61],
 [54,   -.189,9.98,-42.26,  -.264,9.96,-43.6,31,0,1.18,.63]
];
function tangent(i,k){
 const b=rail[i],a=rail[i-1],c=rail[i+1];
 if(!a) return (c[k]-b[k])/(c[0]-b[0]);
 if(!c) return (b[k]-a[k])/(b[0]-a[0]);
 const d=(b[k]-a[k])/(b[0]-a[0]), e=(c[k]-b[k])/(c[0]-b[0]);
 return d*e>0 ? 2*d*e/(d+e) : 0;
}
export function positionCamera(cam,t){
 let i=0;
 while(i<rail.length-2 && t>rail[i+1][0])i++;
 const a=rail[i],b=rail[i+1],d=b[0]-a[0],h=clamp((t-a[0])/d);
 const v=k=>lerp(a[k],b[k],h*h*(3-2*h))+h*(1-h)*d*((1-h)*tangent(i,k)-h*tangent(i+1,k));
 const shake=(.0009+.007*smooth(3,9,t)+.035*pulse(t)*smooth(37,44,t))*(1-.9*smooth(46,52,t));
 const wave=Math.sin(1.45*t)+.13*Math.sin(6.88*t);
 cam.position.set(v(1)+shake*wave,v(2)+shake*(Math.cos(1.84*t)+.29*Math.sin(8.5*t)),v(3));
 cam.lookAt(v(4),v(5),v(6));cam.rotateZ(v(8)+.00086*wave);
 cam.fov=v(7);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 return [v(9),v(10)];
}
