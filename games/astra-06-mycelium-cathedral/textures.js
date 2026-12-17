import * as T from './lib/three.js';
import {generator,lerp,clamp,PI,TAU} from './timeline.js';

function map(bytes,n){
 const tx=new T.DataTexture(bytes,n,n,T.RGBAFormat,T.UnsignedByteType);
 tx.minFilter=T.LinearMipmapLinearFilter;tx.magFilter=T.LinearFilter;
 tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.generateMipmaps=true;tx.needsUpdate=true;
 return tx;
}
// Tileable etched marrow. Height derivatives are prefiltered with the albedo.
export function marrow(n=512) {
 const r=generator(732147),f=new Float32Array(n*n),bytes=new Uint8Array(n*n*4);
 for(let freq=4,amp=.51;freq<=n;freq*=2,amp*=.685) {
  const a=Float32Array.from({length:freq*freq},()=>r()-.5);
  const sample=(x,y)=>a[(x%freq)+freq*(y%freq)];
  for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k++){
   let u=x*freq/n,v=y*freq/n;
   const i=u|0,j=v|0;
   u-=i;v-=j;u*=u*(3-2*u);v*=v*(3-2*v);
   f[k]+=amp*lerp(lerp(sample(i,j),sample(i+1,j),u),lerp(sample(i,j+1),sample(i+1,j+1),u),v);
  }
 }
 for(let y=0,k=0;y<n;y++)for(let x=0;x<n;x++,k++){
  const sample=(i,j)=>f[(i+x+n)%n+n*((y+j+n)%n)];
  const h=f[k],dx=sample(1,0)-sample(-1,0),dy=sample(0,1)-sample(0,-1);
  bytes[4*k]=255*clamp(.5+dx*7.7);
  bytes[4*k+1]=255*clamp(.5+dy*7.7);
  bytes[4*k+2]=255*clamp(.5+h*1.22);
  bytes[4*k+3]=255*clamp(.5+(h*4-sample(1,0)-sample(-1,0)-sample(0,1)-sample(0,-1))*3.1);
 }
 return map(bytes,n);
}
// F1, F2 and a per-cell pigment; the gap F2-F1 is the vein mask.
export function tesserae(n=512){
 const r=generator(123007),bytes=new Uint8Array(n*n*4),count=16;
 const seed=Array.from({length:count*count},()=>[r(),r(),r()]);
 for(let j=0,m=0;j<n;j++)for(let i=0;i<n;i++,m+=4) {
  const x=i*count/n,y=j*count/n,ix=x|0,iy=y|0;
  let d1=16,d2=16,tone=0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
   const xx=ix+dx,yy=iy+dy;
   const [a,b,c]=seed[(xx+count)%count+((yy+count)%count)*count];
   const d=(xx+a-x)**2+(yy+b-y)**2;
   if(d<d1){d2=d1;d1=d;tone=c}else if(d<d2)d2=d;
  }
  bytes[m]=clamp((Math.sqrt(d2)-Math.sqrt(d1))*2.44)*255;
  bytes[m+1]=255*tone;bytes[m+2]=255*clamp(Math.sqrt(d1));bytes[m+3]=255;
 }
 return map(bytes,n);
}
export function skyProbe(renderer) {
 const w=256,h=128,colors=new Float32Array(w*h*4);
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
  const el=(j/h-.5)*PI,az=(i/w-.5)*TAU;
  const x=Math.cos(el)*Math.cos(az),y=Math.sin(el),z=Math.sin(az)*Math.cos(el);
  const west=Math.max(0,-.71*x+.512*y+.476*z)**30;
  const east=Math.max(0,.502*x+.622*y-.601*z)**14;
  const pavement=Math.max(0,.46-y)**2;
  const base=.02+.26*Math.max(0,y);
  colors[k++]=base*.47+west*6.22+east*.25+.025*pavement;
  colors[k++]=base*.76+west*3.26+east*2.05+.024*pavement;
  colors[k++]=base+west*1.234+east*2.88+.033*pavement;colors[k++]=1;
 }
 const tx=new T.DataTexture(colors,w,h,T.RGBAFormat,T.FloatType);
 tx.mapping=T.EquirectangularReflectionMapping;tx.needsUpdate=true;
 const gen=new T.PMREMGenerator(renderer),probe=gen.fromEquirectangular(tx);
 gen.dispose();tx.dispose();return probe;
}
