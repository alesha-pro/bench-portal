import * as T from 'three';
import {PI,TAU,canvas,map,rng,mix,clamp,smooth} from './core.js';

export function roomMaps(){
 const rand=rng(81021);
 const noiseGrid=Float32Array.from({length:128*128},rand);
 function fog(x,y,wrap=128){
  const i=Math.floor(x),j=Math.floor(y),a=smooth(0,1,x-i),b=smooth(0,1,y-j);
  const f=(x,y)=>noiseGrid[(x&(wrap-1))+128*(y&(wrap-1))];
  return mix(mix(f(i,j),f(i+1,j),a),mix(f(i,j+1),f(i+1,j+1),a),b)
 }
 const log=canvas(768,768),ld=log.createImageData(768,768);
 for(let i=0;i<768*768;i++){
  const x=i%768/768,y=Math.floor(i/768)/768;
  const band=fog(x*8,y*3,8),swirl=fog(x*5+1,y*2);
  const u=x+.071*band+.037*swirl+.017*fog(x*19,y*7);
  const mod=.24*fog(54*u,2*y)+.16*fog(157*u,6*y)+.082*Math.sin(TAU*72*u)+.07*Math.sin(162*TAU*u+band*20);
  const b=.31+.32*band+.17*swirl+mod+.07*rand();
  const k=Math.pow(b,1.6);
  ld.data.set([94+145*k,41+122*k,23+82*k,255],i*4)
 }
 log.putImageData(ld,0,0);
 const wood=map(log);
 const oak=wood.clone();oak.rotation=PI/2;oak.repeat.set(1,2);oak.needsUpdate=true;
 const plaster=canvas(512),W=512;
 plaster.fillStyle='#cfb790';plaster.fillRect(0,0,W,W);
 for(let i=0;i<51000;i++){
  let x=rand()*W,y=rand()*W;
  plaster.fillStyle=i%3?'#fff0cb38':'#77624742';plaster.fillRect(x,y,1,1+rand()*4)
 }
 for(let j=0;j<8;j++){
  plaster.fillStyle='#8a6a553d';plaster.fillRect(j*64-2,0,5,W);
  plaster.fillStyle='#efd6a39f';plaster.fillRect(j*64+3,0,2,W);
 }
 for(let i=0;i<=4;i++)for(let j=-1;j<=4;j++){
  plaster.save();plaster.translate(i*128,j*128+(i%2)*64);
  for(let sx of [-1,1]){
   plaster.save();plaster.scale(sx,1);
   plaster.beginPath();plaster.moveTo(0,-64);plaster.bezierCurveTo(56,-17,51,27,0,64);plaster.bezierCurveTo(88,20,89,-13,0,-64);
   plaster.strokeStyle='#996f58a6';plaster.lineWidth=2;plaster.stroke();
   plaster.beginPath();plaster.moveTo(0,41);plaster.bezierCurveTo(10,10,32,18,29,-14);plaster.bezierCurveTo(19,-7,13,-7,10,10);
   plaster.bezierCurveTo(14,-27,3,-21,0,-40);
   plaster.fillStyle='#9d7559b0';plaster.fill();plaster.restore();
  }
  for(let m=0;m<8;m++){
   plaster.rotate(PI/4);plaster.beginPath();plaster.ellipse(0,9,3,8,0,0,TAU);plaster.fillStyle='#f7d497';plaster.fill()
  }
  plaster.restore();
 }
 const wallpaper=map(plaster,true,10.5,4.8);
 const parquet=canvas(1536);
 parquet.fillStyle='#352117';parquet.fillRect(0,0,1536,1536);
 parquet.translate(768,768);parquet.rotate(-PI/4);
 const plank=(x,y,rot)=>{
  parquet.save();parquet.translate(x,y);parquet.rotate(rot);
  parquet.drawImage(log.canvas,rand()*400,rand()*200,220,480,.65,.65,62.7,254.7);
  parquet.fillStyle='rgba(69,36,12,'+(.18+rand()*.5)+')';parquet.fillRect(0,0,64,256);
  parquet.strokeStyle='rgba(255,200,94,.32)';parquet.lineWidth=1.8;parquet.strokeRect(1,1,62,254);parquet.restore()
 };
 for(let j=-9;j<=9;j++)for(let i=-32;i<=32;i++){
  const x=i*64,y=i*64+j*512;
  plank(x,y,0);plank(x+256,y+256,PI/2)
 }
 const floor=map(parquet,true,2.2,1.8);floor.anisotropy=4;
 const vel=canvas(512),vd=vel.createImageData(512,512);
 for(let i=0;i<512*512;i++){
   let x=i%512,y=Math.floor(i/512),u=x+(y%12>=6?4:0);
   let b=134+45*Math.sin(PI*(u%8)/8)+30*Math.sin(PI*(y%6)/6)+28*fog(x/22,y/16)+24*(rand()-.5)+12*Math.cos((x+y)*TAU/4);
   vd.data.set([b,b,b*.98,255],i*4)
 }
 vel.putImageData(vd,0,0);
 const velvet=map(vel,true,3,1.3);velvet.anisotropy=4;
 const lace=canvas(384),l=lace;
 l.lineWidth=2.9;l.strokeStyle='#ffe8c4';
 for(let i=0;i<=3;i++)for(let j=0;j<=3;j++){
  l.save();l.translate(i*128,j*128);
  for(let n=0;n<16;n++){
   l.rotate(PI/8);l.beginPath();l.ellipse(0,32,5,22,0,0,TAU);l.stroke();
   if(n%2===1){l.beginPath();l.ellipse(0,63,15,21,0,0,TAU);l.stroke()}
  }
  for(let r of [5,11,24,43,48,55]){l.beginPath();l.arc(0,0,r,0,TAU);l.stroke()}
  l.restore()
 }
 const crochet=map(lace,true,2,1);
 const dial=canvas(512),c=dial;
 c.fillStyle='#d3b983';c.fillRect(0,0,512,512);c.translate(256,256);
 for(let j=0;j<60;j++){
  c.fillStyle='#35201a';c.fillRect(-2,-233,j%5?2:7,j%5?12:25);
  c.rotate(PI/30)
 }
 c.font='bold 51px serif';c.textAlign='center';c.textBaseline='middle';
 for(let i=1;i<=12;i++){
  let a=PI*i/6;
  c.fillText(['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i-1],176*Math.sin(a),-176*Math.cos(a))
 }
 c.font='italic 26px serif';c.fillText('Янтарь',0,72);
 const clock=map(c);
 const page=canvas(512,768);
 page.fillStyle='#f9e6bc';page.fillRect(0,0,512,768);page.fillStyle='#886648';page.font='bold 57px serif';page.fillText('В Е С Т И',72,82);
 for(let k=0;k<3;k++){
  for(let y=114;y<711;y+=8){
   let x=26+156*k;
   for(let i=0;i<8;i++){
    page.fillRect(x,y,7+rand()*10,2+rand());x+=18;
   }
  }
 }
 const paper=map(page);
 return {wood,oak,wallpaper,floor,velvet,crochet,clock,paper}
}

export function probe(renderer){
 const W=256,H=128,d=new Float32Array(W*H*4);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=(x+.5)/W,v=(y+.5)/H;
  const phi=TAU*u-PI,z=Math.sin(phi),theta=(v-.5)*PI;
  let f=Math.sin(theta);
  let glow=Math.pow(Math.max(Math.cos(phi-2.82)*Math.cos(theta-.28),0),35);
  let shade=clamp(.7+f*.47);
  let tint=.18+Math.pow(Math.abs(Math.sin(phi*8)*.75+.25*Math.sin(phi*13)),8)*.48;
  let window=0;
  if((u>.885||u<.04)&&v>.39&&v<.72&&Math.abs(v-.595)>.004&&Math.abs(u-.966)>.003&&Math.abs(u-.918)>.003)window=3.5+3*glow;
  const bulb=24*Math.pow(Math.max(0,Math.cos(phi-1.81)*Math.cos(theta-.43)),412);
  let ceiling=f>.45?.48:0;
  d.set([.34*shade+glow+tint+window+bulb,.27*shade+tint*.58+glow*.48+.68*window+bulb*.42,.39*shade+tint*.29+glow*.25+.45*window+bulb*.15,1],(y*W+x)*4)
 }
 const tex=new T.DataTexture(d,W,H,T.RGBAFormat,T.FloatType);tex.mapping=T.EquirectangularReflectionMapping;
 tex.colorSpace=T.LinearSRGBColorSpace;tex.needsUpdate=true;
 const generator=new T.PMREMGenerator(renderer),target=generator.fromEquirectangular(tex);
 generator.dispose();tex.dispose();
 return target.texture
}
