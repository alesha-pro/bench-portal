// Camera distances live in logarithmic space. Monotone Hermite avoids pumping
// at the knots, unlike a Catmull-Rom fit through points in world units.
export const DUR=52, ASPECT=16/9, TAU=2*Math.PI;
export const sat=x=>Math.max(0,Math.min(1,x)), mix=(a,b,u)=>a+(b-a)*u;
export function step(a,b,x){const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
export function seed(n){return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}}
export function spline(knots,log=true){
  const k=knots.map(([t,x])=>[t,log?Math.log(x):x]);
  function slope(i){return (k[i+1][1]-k[i][1])/(k[i+1][0]-k[i][0])}
  const m=k.map((v,i)=>{if(!i)return slope(0); if(i===k.length-1)return slope(i-1);
    let a=slope(i-1), b=slope(i);return a*b>0?2*a*b/(a+b):0});
  return t=>{
    let i=0;while(i<k.length-2&&k[i+1][0]<t)i++;
    const a=k[i],b=k[i+1],d=b[0]-a[0],f=sat((t-a[0])/d),j=1-f;
    let out=mix(a[1],b[1],f*f*(3-2*f))+f*j*d*(j*m[i]-f*m[i+1]);
    return log?Math.exp(out):out;
  }
}
export const eyeRadius=t=>.461*Math.exp(t<0?.16*t/(1-.439*t):.16*t+.0132*t*t);
const orbit=spline([[14,.0001],[16,.003],[17,.031],[18,.125],[19,.25],[20.6,.425],[22,.9],[23.2,2.31],[24.6,9],[26,40]]);
const drop=spline([[24,.003],[25.4,.028],[26.9,.122],[28.1,.288],[28.9,.413],[29.8,.85],[30.55,1.98],[31.3,4]]);
export const screenZ=-4.85, screenW=1.12;
const travel=spline([[24,1490],[28,1305],[30,1043],[31,765],[32,379],[33,161],[34,61],[35,21],[36,10],[37,6.5],[38,4.85],[39,3.82],[40,2.93],[41,2.24],[42,1.673],[43,1.22],[44,.91],[45,.693],[46,.562],[47,.503]]);
export function path(sec){
  let t=((sec%DUR)+DUR)%DUR, e=t>30?t-DUR:t, r=eyeRadius(e);
  const phase=t*TAU/DUR,
        roll=.044*Math.sin(phase*3)+.023*Math.sin(phase*2+.22)-.013+.002*Math.sin(phase*12),
        ex=(.015+.006*Math.sin(phase*8)+.003*Math.sin(phase*21))*(1-step(.5,5,e)),
        ey=.009*Math.sin(phase*7+.5)*(1-step(.5,5,e)),
        g=e<8?.24*r:.24*eyeRadius(8)*Math.exp(.37*(e-8)+.026*(e-8)*(e-8)),
        pupil=.358+.008*Math.sin(phase*14)+.003*Math.sin(phase*56-.42),
        planet=orbit(t), c=drop(t), dist=travel(t), z=dist+screenZ;
  return {t,e,r,pupil,ex,ey,phase,roll,g,planet,c,z,dist};
}
