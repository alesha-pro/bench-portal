import * as T from 'three';
import {PI,TAU,canvas,map,rng} from './core.js';

// Intentionally limited vegetable-dye palette; colour numbers are also the relief key.
export const dyes=['#2a1526','#b43730','#7b1025','#172b40','#edc389','#be782f','#577d7d','#df6f43','#f1d7aa','#482037','#9d202d','#3e4951','#721429'];
const [ink,scarlet,madder,lapis,butter,yellow,celadon,coral,cream,plum,ruby,slate,wine]=dyes;

// The same set of points is used twice: pen strokes on the weave, then lofts above it.
export function cityPlan(){
 const result=[];
 const seed=rng(393);
 function tile(x,y,r,kind,h,tw=0,cat=4){
  result.push({x:x*.001,y:y*.001,r:r*.001,kind,h:h*.001,tw,cat});
 }
 for(let row=0;row<3;row++){
  for(let i=0;i<5;i++){
   let x=442+i*169+row*3, y=125+row*174+13*Math.sin(row*2+i*3.3),r=(i+row)%3===0?69:77;
   for(let sx of [-1,1])for(let sy of [-1,1]){
    let kind=(row+i)%2===0?'dome':'steps';
    let h=(row===0? [93,155,108,171,88][i]+26*Math.sin(i*4+sy*2.5):65+seed()*125);
    tile(sx*x,sy*y,r,kind,h,kind==='dome'?PI/8:0,kind==='dome'?4:5);
    if(i<4)tile(sx*(x+85),sy*(y+78),33,'needle',92+seed()*174,0,6);
   }
  }
 }
 for(let j=-2;j<=2;j++)for(let sy of [-1,1]){
  tile(j*169,sy*472,73,j%2?'steps':'dome',78+seed()*128,0,4);
 }
 for(let sx of [-1,1])for(let j=-5;j<=5;j++)
  tile(sx*1357,j*136,j===0?61:57,j===0?'gate':'wall',j===0?46:98+seed()*52,0,7);
 for(let sy of [-1,1])for(let j=-10;j<=10;j++)
  tile(j*135,sy*696,56,'wall',90+seed()*86,0,7);
 for(let i=0;i<24;i++){
  let a=(i+.5)*TAU/24;
  tile(Math.cos(a)*350,Math.sin(a)*350,39,i%3===1?'needle':'dome',i%3===1?117:41+12*Math.cos(i*7),a,6);
 }
 return result
}

export function weave(quality){
 let width=quality===2?4800:quality===0?2400:3600,height=Math.round(width*.56);
 const C=canvas(width,height),I=canvas(1500,840),both=[C,I],motifs=cityPlan();
 const tw=TAU;
 let id=1;
 const idColor=Array.from({length:10},(_,j)=>dyes.map((d,k)=>'rgb('+[1,8,2,6,10,7,9,7,12,4,3,8,3][k]*3+','+j*25+','+k*16+')'));
 const color=(g,col)=>g===C?col:idColor[id][dyes.indexOf(col)];
 for(const g of both){g.translate(g.canvas.width/2,g.canvas.height/2);g.scale(g.canvas.width/3000,-g.canvas.width/3000);g.lineCap='round';g.lineJoin='round'}
 function tr(x,y,a=0,s=1,sy=s){for(const g of both){g.save();g.translate(x,y);g.rotate(a);g.scale(s,sy)}}
 function pop(){for(const g of both)g.restore()}
 function path(points,fill,stroke,w=1,closed=true){
  const p=new Path2D();if(typeof points==='function')points(p);
  else {p.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)p.lineTo(points[i],points[i+1]);}
  if(closed)p.closePath();
  for(const g of both){
   if(fill){g.fillStyle=color(g,fill);g.fill(p)}
   if(stroke){g.strokeStyle=color(g,stroke);g.lineWidth=w;g.stroke(p)}
  }
 }
 const dot=(x,y,r,c,stroke,w=1,s=1)=>path(p=>p.ellipse(x,y,r,r*s,0,0,tw),c,stroke,w);
 const rect=(x,y,w,h,c,stroke,l)=>path([x-w/2,y-h/2,x+w/2,y-h/2,x+w/2,y+h/2,x-w/2,y+h/2],c,stroke,l);
 const ring=(a,w,c)=>rect(0,0,3000-2*a,1680-2*a,null,c,w);
 const line=(pts,c,w)=>path(pts,null,c,w,false);
 function star(x,y,r,ri,n,a,c,stroke,w){
  let p=[];
  for(let j=0;j<n*2;j++){let b=a+PI*j/n,s=j%2?ri:r;p.push(x+Math.cos(b)*s,y+Math.sin(b)*s)}
  path(p,c,stroke,w)
 }
 function tiny(x,y,r,c=cream,sub=coral){
  star(x,y,r,r*.43,8,PI/8,c,ink,r*.12);dot(x,y,r*.34,sub,ink,r*.11);
 }
 function bud(x,y,rot,s,c=celadon){
  tr(x,y,rot,s);path(p=>{p.moveTo(0,0);p.bezierCurveTo(9,5,11,22,5,27);p.lineTo(0,38);p.lineTo(-4,29);p.bezierCurveTo(-15,17,-7,6,0,0)},c,ink,1.8);
  line([0,2,0,22],cream,1.6);pop()
 }
 function florets(x,y,r,c=cream,d=coral,spin=0){
  tr(x,y,spin,r/34);
  star(0,0,34,24,8,0,ink,yellow,2);
  star(0,0,29,18,8,0,c,lapis,2);
  star(0,0,19,14,8,PI/8,d,ink,2);dot(0,0,9,ink,yellow,2);dot(0,0,4,cream);
  for(let i=0;i<8;i++)dot(23*Math.cos(i*PI/4),23*Math.sin(i*PI/4),1.75,madder);
  pop();
 }
 function diamond(r,flip=false){
  tr(0,0,0,r/72);
  const c=flip?lapis:madder,d=flip?butter:celadon;
  path([0,73,18,56,32,56,32,48,48,48,48,32,56,32,56,18,73,0,56,-18,56,-32,48,-32,48,-48,32,-48,32,-56,18,-56,0,-73,-18,-56,-32,-56,-32,-48,-48,-48,-48,-32,-56,-32,-56,-18,-73,0,-56,18,-56,32,-48,32,-48,48,-32,48,-32,56,-18,56],c,ink,6);
  star(0,0,70,47,8,0,c,butter,2.2);
  for(let j=0;j<4;j++){
    tr(0,0,j*PI/2);line([0,54,10,40,24,40,24,30,13,30,13,35],d,3);
    line([0,54,-10,40,-24,40,-24,30,-13,30,-13,35],d,3);
    dot(0,45,2.6,cream);tiny(37,37,9,d,cream);pop()
  }
  star(0,0,45,28,4,0,ink,coral,4);florets(0,0,34,flip?cream:coral,flip?scarlet:butter);
  pop();
 }
 function lotus(r,flip=false){
  tr(0,0,0,r/76);
  star(0,0,76,51,12,0,lapis,ink,5);
  star(0,0,72,48,12,0,flip?celadon:scarlet,butter,2);
  for(let k=0;k<12;k++){
    tr(0,0,k*PI/6);path([13,31,9,49,0,65,-9,49,-13,31],flip?madder:lapis,ink,1.7);
    path([7,34,0,56,-7,34],flip?coral:butter,yellow,1.4);dot(0,40,3,madder);
    pop()
  }
  dot(0,0,36,ink,cream,2);florets(0,0,34,butter,flip?celadon:ruby);pop();
 }
 function repeatSide(at,step,fn){
  for(const sy of [-1,1])for(let j=0;j<2;j++){
   let m=(j?840:1500)-at,n=Math.round(2*m/step);
   tr(0,0,(j+sy)*PI/2); // one horizontal and one vertical on each side
   pop();tr(0,0,j*PI/2+(sy<0?PI:0));
   for(let i=0;i<n;i++){tr(-m+(i+.5)*2*m/n,(j?1500:840)-at,0,2*m/n/step);fn(i);pop()}
   pop()
  }
 }
 rect(0,0,3000,1680,wine);
 // small-scale filling ground in half-drop repeat
 for(let y=-552,j=0;y<=553;y+=46,j++)for(let x=-1220+(j%2)*23;x<=1220;x+=46){
  let a=(Math.trunc((x+y)/46))%2;
  if(a)star(x,y,9,4,8,0,ruby,plum,1.3);
  else {star(x,y,8,5,4,0,scarlet,madder,1.3);dot(x,y,2.7,yellow)}
 }
 id=2;
 // Recurved palmettes and angular stems. The avenue stays open along y=0.
 for(let sx of [-1,1])for(let sy of [-1,1]){
  tr(0,0,0,sx,sy);
  for(let row=0;row<3;row++)for(let i=0;i<6;i++){
   const x=356+i*169,y=41+row*174;
   tr(x,y);
   for(let j of [1,-1]){
    tr(0,0,0,j,1);
    let stem=p=>{p.moveTo(0,0);p.bezierCurveTo(46,0,23,28,43,48);p.bezierCurveTo(56,62,76,54,85,82)};
    line(stem,ink,7.6);line(stem,yellow,3);
    bud(26,12,-1.37,.89,coral);bud(32,32,.71,.69,celadon);
    bud(0,0,.33,.87,cream);
    if(row<2){tr(0,173,0,1,-1);line(stem,ink,7);line(stem,celadon,2.6);
     bud(27,17,-1.32,.8,butter);bud(32,32,.71,.68,coral);pop()}
    tiny(70,16,13,celadon);tiny(46,79,12,coral);pop()
   }
   florets(0,0,18,coral,butter);pop();
  }
  pop()
 }
 id=3;
 for(let side of [-1,1]){
  tr(0,0,0,side,1);
  for(let i=0;i<12;i++){
   tr(297+i*84.5,0);
   line([0,0,22,13,42,0,65,-13,85,0],ink,8);
   line([0,0,22,13,42,0,65,-13,85,0],butter,3.5);
   tiny(0,0,16,i%2?coral:cream,celadon);
   tiny(42,0,11,celadon);pop();
  }
  pop()
 }
 // five guard stripes, ivory sawtooth, wide midnight vine, running dog.
 id=7;
 for(let [a,w,c] of [[141,282,ink],[142,269,ruby],[143,262,butter],[143,256,ink],[143,249,madder],[145,229,lapis],[143,217,cream],[143,206,ruby],[143,197,ink],[143,171,butter],[143,165,madder],[143,155,lapis],[143,122,plum],[143,114,lapis],[143,107,ink]])ring(a,w,c);
 for(const a of [24,262])repeatSide(a,30,i=>path([-14,-5,-4,-5,0,-9,4,-5,14,-5,5,1,0,7,-5,1],i%2?cream:yellow,ink,1.4));
 for(const a of [50,236])repeatSide(a,36,i=>{path([-18,-9,-6,-9,0,-3,6,-9,18,-9,6,9,-6,9],i%2?celadon:coral,ink,1);star(0,1,6,3,4,0,cream)});
 for(let a of [74,212])repeatSide(a,44,i=>line([-22,-4,-12,5,12,5,22,-5],i%2?coral:butter,2.5));
 repeatSide(143,68,i=>{
  tr(0,0,0,1,i%2?-1:1);line([-35,-25,0,25,35,-25],yellow,4);bud(0,8,.7,.98);bud(0,8,-.7,.98,coral);florets(0,-12,23,i%2?coral:butter,lapis);pop();
 });
 id=8;
 for(let sx of [-1,1])for(let sy of [-1,1]){
  tr(sx*1217,sy*557,0,-sx,-sy);
  path([0,0,355,0,327,22,282,29,282,47,235,47,192,96,135,101,109,128,105,181,61,221,47,280,30,291,0,338],lapis,butter,5);
  path([0,0,294,0,242,30,178,60,137,72,93,113,63,179,0,271],madder,coral,5);
  tr(42,42);lotus(76,true);pop();
  tr(91,94);diamond(36);pop();florets(191,28,31);florets(31,186,31);pop()
 }
 for(const {x,y,r,kind,tw,cat} of motifs){
  id=cat;
  tr(x*1000,y*1000,tw);
  if(kind==='needle')diamond(r*1000,true);
  else if(kind==='dome')lotus(r*1000,Math.abs(y)>.32);
  else if(kind==='steps')diamond(r*1000,true);
  else {diamond(r*1000,false)}
  pop()
 }
 // Nested central medallion. Angular details are sampled again by the tunnel shader.
 id=9;
 star(0,0,343,291,16,0,lapis,ink,8);star(0,0,332,284,16,0,madder,butter,5);
 for(let i=0;i<32;i++){
  tr(0,0,i*PI/16);
  line([-29,283,0,311,29,283],coral,4);tiny(0,293,16,cream);
  pop();
 }
 dot(0,0,282,ink,butter,5);dot(0,0,271,lapis,ruby,6);
 for(let k=0;k<8;k++){
  tr(0,0,k*PI/4);
  for(let s of [-1,1]){
   tr(0,0,0,s,1);
   path([0,259,30,232,23,195,50,163,72,175,61,208,75,220,89,198,77,166,41,118,0,111],madder,coral,4);
   bud(41,193,-.72,1.3,cream);bud(38,172,-.23,1.2,celadon);bud(13,192,-.51,1.12,yellow);
   tiny(36,233,12,butter);pop()
  }
  tr(0,225);diamond(31,true);pop();tr(0,0,PI/8);florets(0,234,32,coral,celadon);pop();pop();
 }
 star(0,0,211,156,8,0,madder,ink,9);star(0,0,202,149,8,0,cream,yellow,5);
 star(0,0,181,128,8,0,lapis,ink,4);star(0,0,155,114,8,0,madder,coral,5);
 for(let k=0;k<8;k++){tr(0,0,k*PI/4);florets(0,126,23);tr(0,0,PI/8);tiny(0,132,12,lapis);pop();pop()}
 lotus(108,true);diamond(47);florets(0,0,23);
 const pattern=map(C);pattern.anisotropy=4;
 const relief=map(I,false);relief.anisotropy=2;
 return {motifs,pattern,relief};
}

// Mesoscopic strands: the valleys repeat, the twist, broken fibres and dye don't.
export function warpMap(){
 let n=768,ctx=canvas(n),p=ctx.createImageData(n,n),d=p.data,rand=rng(177);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=(y*n+x)*4,b=y/16+(Math.cos(x*TAU/64)*.028),u=x/12+.075*Math.cos(y*TAU/96)+.45*Math.floor(b),a=u-Math.floor(u),j=b-Math.floor(b);
  const ss=Math.sin(j*PI),f=Math.sin(a*PI),g=Math.sin(TAU*(3*u+.75*b+.065*Math.cos(x*TAU/24)));
  const v=.53*f+.45*ss+.11*g+rand()*.23;
  d[k]=v*185;d[k+1]=124+70*Math.cos(a*PI)+g*20+rand()*20;
  d[k+2]=124+71*Math.cos(j*PI)+12*g+rand()*19;d[k+3]=255;
 }
 ctx.putImageData(p,0,0);
 for(let i=0;i<4300;i++){
  let x=rand()*n,y=rand()*n;
  ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x+rand()*6,y+5,x+rand()*4-2,y+8,x+rand()*10-6,y+18*rand());
  ctx.strokeStyle=i%3?'rgba(228,129,128,.30)':'rgba(21,127,128,.32)';ctx.lineWidth=.32+rand()*.84;ctx.stroke();
 }
 return map(ctx,false)
}
