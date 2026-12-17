import * as T from './vendor/three.module.js';
import {seed} from './timeline.js';

export function noiseMap(){
 const rand=seed(10007),data=new Uint8Array(256*256*4);
 for(let i=0;i<data.length;i++)data[i]=Math.floor(rand(0,256));
 let tex=new T.DataTexture(data,256,256);
 tex.magFilter=tex.minFilter=T.LinearFilter;tex.wrapS=tex.wrapT=T.RepeatWrapping; tex.needsUpdate=true;
 return tex;
}
function plate(w,h){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 return canvas.getContext('2d',{alpha:false});
}
function bake(ctx){
 const tex=new T.CanvasTexture(ctx.canvas);tex.anisotropy=4;tex.needsUpdate=true;return tex;
}
const vertical=[
 '夜市場','ラーメン','ネオン','深夜','МЕТРО','旅館','電気街','銀座',
 '食堂','月明','ORBIT','ホテル','夜行','東京','星雲','КАФЕ',
 'BAR','寿司','氷室','新宿','工場','БАР','夢','ネコ',
 '拉麺','明日','SORA','МОРЕ','未来','ゼロ','НИКС','空間'];
const horizontal=[
 '夜市場','ЛАПША','KAI / 05','夜行','OPEN','АТЛАС','電気街','RAMEN',
 '海鳥','ТАКСИ','東京','24 H','NOIR','ГОРОД','MIZU','ラーメン',
 'АМБРА','КИНО','NOVA','ラ イ ブ','НИКС','夜空','時 間','龍',
 '北橋','SYNTH','КОФЕ','銀河','YUME','食堂','ТУМАН','01:47'];
export function signage(upright){
 const ctx=plate(2048,2048),cols=upright?8:4,w=2048/cols,h=2048/(32/cols),map=upright?vertical:horizontal;
 const rng=seed(upright?57:316);
 function type(str,x,y,s,mw,colour,stroke=false) {
   ctx.font='700 '+s+'px Meridian, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   if(stroke){ctx.lineWidth=Math.max(2,s/26);ctx.strokeStyle=colour;ctx.strokeText(str,x,y,mw);}
   else{ctx.fillStyle=colour;ctx.fillText(str,x,y,mw);}
 }
 for(let i=0;i<32;i++){
   ctx.save();ctx.translate(w*(i%cols),h*(Math.floor(i/cols)));
   const name=map[i], positive=([1,4,7,11,17,23,26,28].includes(i));
   const light=positive?'#101010':'#fff',dark=positive?'#e0e0e0':'#030303';
   ctx.fillStyle=dark;ctx.fillRect(4,4,w-8,h-8);
   if(i%3!==1){
    ctx.strokeStyle=light;ctx.lineWidth=i%2===0?6:3;ctx.strokeRect(13,13,w-26,h-26);
    if(i%2===0)ctx.strokeRect(24,24,w-48,h-48);
   }
   if(upright){
      let s=Math.min(186,372/name.length);
      if(i%4===1){ctx.fillStyle=light;ctx.fillRect(23,62,4,371);ctx.fillRect(w-27,62,4,371);}
      type('N '+(220-i*2)+'    /    04',w/2,42,17,w-54,light);
      for(let j=0;j<name.length;j++)type(name[j],w/2,h/2+(j-(name.length-1)/2)*s-3,s*.96,w-72,light,i%7===2);
      type(i%3===0?'N I G H T':'O P E N   2 4',w/2,h-46,17,w-64,light);
   } else {
      let food=[1,7,15,29].includes(i);
      type(name,w*(food?.64:.50),119,111,food?283:w-59,light,i%6===0);
      if(food){
        ctx.save();ctx.translate(99,112);ctx.strokeStyle=light;ctx.lineWidth=6;
        ctx.beginPath();ctx.arc(0,0,48,0,Math.PI);ctx.closePath();ctx.stroke();
        for(let j=-1;j<=1;j++){ctx.beginPath();ctx.moveTo(j*17,-12);ctx.bezierCurveTo(j*17+20,-30,j*17-20,-35,j*17,-54);ctx.stroke();}
        ctx.fillStyle=light;ctx.fillRect(-25,52,50,5);ctx.restore();
      }
      type(['D I S T R I C T    0 4','N I G H T    M A R K E T','M I D N I G H T','K I T A    S T A T I O N'][i%4],w/2,202,20,w-70,light);
      for(let j=0;j<6;j++){ctx.fillStyle=light;ctx.fillRect(36+j*9,37,rng(2,7),10);ctx.fillRect(w-91+j*9,37,rng(2,7),10);}
   }
   ctx.fillStyle='#080808';for(let k=0;k<480;k++){ctx.globalAlpha=rng(0,.47);ctx.fillRect(rng(8,w-8),rng(8,h-8),rng(1,3),rng(1,5));}
   ctx.restore();
 }
 return bake(ctx);
}
export function ringCity(){
 let c=plate(4096,512),rand=seed(778);
 let horizon=c.createLinearGradient(0,50,0,267);
 horizon.addColorStop(0,'#000');horizon.addColorStop(.31,'#1c1c1c');horizon.addColorStop(.88,'#fff');
 c.fillStyle=horizon;c.fillRect(0,50,4096,217);
 for(let depth=0;depth<3;depth++){
   let x=0;
   while(x<4096){
     let w=rand(19,64)+depth*11,h=rand(28,142)-depth*21;
     h=Math.min(184,Math.max(15,h+(rand()>.87?57:0)));
     let y=267;
     c.fillStyle=['#222222','#0c0c0c','#010101'][depth];
     c.fillRect(x,y-h,w,h);
     c.fillRect(x+w*.2,y-h-8,w*.6,12);
     c.fillRect(x+w*.35,y-h-20,w*.27,14);
     if(rand()>.6){let m=rand(24,51); c.fillRect(x+w*.46,y-h-m,2,m);c.fillStyle='white';c.fillRect(x+w*.46,y-h-m,2,3);}
     c.fillStyle=['#b9b9b9','#dcdcdc','#ffffff'][depth];
     if(rand()>.48)c.fillRect(x+1,y-h+2,1.5,h-2);
     if(rand()>.68)c.fillRect(x,y-h,w,1);
     for(let j=4;j<h-2;j+=7){let on=rand();for(let k=3;k<w-2;k+=7)if(rand()>.47+on*.3)c.fillRect(x+k,y-h+j,3,3);}
     x+=w+rand(0,6);
   }
 }
 for(let i=0;i<410;i++){let x=rand(0,4096); c.fillStyle=rand()>.87?'#dfdfdf':'#505050';c.fillRect(x,267,rand(1,7),rand(3,36));}
 const map=bake(c);map.wrapS=T.RepeatWrapping;return map;
}

export function rooms(){
 const ctx=plate(1024,1024),r=seed(5954);
 for(let i=0;i<64;i++){
  ctx.save();ctx.translate(i%8*128,Math.floor(i/8)*128);
  const v=ctx.createLinearGradient(0,0,0,128);
  v.addColorStop(0,'#101010');v.addColorStop(.26,'#e0e0e0');v.addColorStop(.97,'#3f3f3f');
  ctx.fillStyle=v;ctx.fillRect(0,0,128,128);
  ctx.fillStyle='#fff';ctx.fillRect(22,17,79,6);
  ctx.fillStyle='#333';ctx.fillRect(0,24,7,89);ctx.fillRect(118,22,8,95);
  if(i%4===0){ctx.fillStyle='#151515';ctx.fillRect(64,0,4,128);}
  if(i%3===1)for(let y=9;y<75;y+=8){ctx.fillStyle='#424242';ctx.fillRect(4,y,120,4);}
  if(i%5!==3)for(let j=0;j<6;j++){
    ctx.fillStyle=j%2?'#434343':'#1c1c1c';
    ctx.fillRect(r(2,122),r(84,118),r(4,37),29);
  }
  if(i%9===1){
   ctx.fillStyle='#222';ctx.fillRect(46,71,25,44);ctx.beginPath();ctx.arc(56,62,9,0,Math.PI*2);ctx.fill();
  }
  ctx.restore();
 }
 return bake(ctx);
}
