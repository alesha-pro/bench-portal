import {T, TAU, PI, V, newCanvas, seed, clamp, tex, AX, AZ, AS} from './common.js';
import outlines from './art/letters.js';

export const PW=2.37, PH=3.35;
export const letters='АБВГДЕЖЗИКЛМНОПРСТУФХЧШЯABCDEFGHIJKLMNOPQRSTUVWXYZ';
const fnt=(c,s)=>{c.font=s+'px Folio'};
const rect=(c,x,y,w,h,a)=>{c.lineWidth=a;c.strokeRect(x,y,w,h)};
const line=(c,x1,y1,x2,y2,r)=>{c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=r;c.stroke()};
const circ=(c,x,y,r,w)=>{c.beginPath();c.arc(x,y,r,0,TAU);c.lineWidth=w;c.stroke()};
function star(c,x,y,r,b=6){
 c.beginPath();
 for(let j=0;j<=b*2;j++){const a=PI*j/b,s=r*(j%2===1?.23:1);c.lineTo(x+s*Math.sin(a),y+s*Math.cos(a))}
 c.fill();
}
function tendril(c,x,y,r,flip=1,turn=1){
 c.save();c.translate(x,y);c.scale(r*flip,r*turn);
 c.beginPath();c.moveTo(.02,.94);c.bezierCurveTo(-.015,.62,.45,.76,.27,.39);c.bezierCurveTo(.16,.18,.08,.52,.005,.35);
 c.bezierCurveTo(-.083,-.12,.63,-.01,.55,.2);c.bezierCurveTo(.46,.38,.3,.06,.78,.04);c.stroke();
 c.beginPath();c.moveTo(.08,.32);c.bezierCurveTo(.09,.06,.26,.074,.365,.108);c.bezierCurveTo(.294,.14,.24,.356,.08,.32);c.fill();
 for(let i=0;i<4;i++){
   c.save();c.translate(.13+.12*i,.55-.136*i);c.rotate(.73);c.beginPath();c.ellipse(0,0,.064,.022,0,0,TAU);c.fill();c.restore();
 }
 star(c,.39,.39,.094,4);star(c,.86,.053,.097,4);star(c,.035,.955,.088,4);c.restore();
}
function orrery(c,x,y,r,seed0=51){
 const rng=seed(seed0);c.save();c.translate(x,y);c.scale(r,r);
 for(let i=0;i<148;i++){
   c.rotate(TAU/148);let n=i%37===0?.09:i%4===0?.042:.022;
   line(c,0,.89,0,.89+n,.0037);
 }
 for(const [size,w] of [[1,.006],[.963,.0025],[.885,.008],[.755,.004],[.695,.003],[.49,.004],[.282,.004],[.24,.011],[.218,.004]])circ(c,0,0,size,w);
 for(let k=0;k<8;k++){
   c.rotate(PI/4);circ(c,0,.427,.362,.0027);line(c,0,.23,0,.973,.004);
   c.beginPath();c.moveTo(0,.862);c.lineTo(.04,.255);c.lineTo(0,.227);c.fill();
   star(c,0,.84,.037);star(c,.134,.69,.038);
 }
 for(let i=0;i<240;i++){
   const a=rng()*TAU,b=.26+.55*rng();
   star(c,b*Math.cos(a),b*Math.sin(a),.004+rng()**3*.022,4);
 }
 for(let k=0;k<23;k++){c.rotate(TAU/23);line(c,0,.113,0,.193,.003)}
 star(c,0,0,.161,12);circ(c,0,0,.072,.008);c.restore();
}

export function dropCapShape() {
 const c=newCanvas(512);c.translate(256,256);c.scale(412,-412);
 c.fillStyle='#fff';c.beginPath();
 for(const [cmd,...p] of outlines['А']){
   if(cmd==='M')c.moveTo(...p);
   if(cmd==='L')c.lineTo(...p);
   if(cmd==='Q')c.quadraticCurveTo(...p);
   if(cmd==='C')c.bezierCurveTo(...p);
   if(cmd==='Z')c.closePath();
 }
 c.fill('evenodd');return tex(c,false);
}
export function paperArt(side,dim=1550){
 const w=dim,h=Math.round(dim*PH/PW),c=newCanvas(w,h),rand=seed(side>0?356:191);
 const sc=w/PW;c.scale(sc,sc);c.fillStyle='#e1bf89';c.fillRect(0,0,PW,PH);
 for(let j=0;j<440;j++){
   const x=rand()*PW,y=rand()*PH,r=.012+.297*rand()**2;
   const g=c.createRadialGradient(x,y,.001,x,y,r);
   g.addColorStop(0,rand()>.52?'#fff5c632':'#7a471a14');g.addColorStop(1,'rgba(146,98,34,0)');
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
 for(let j=0;j<12000;j++){
   const x=rand()*PW,y=rand()*PH,r=.0006+rand()**5*.0038;
   c.fillStyle=rand()>.6?'#50260542':'#fff3be47';c.fillRect(x,y,r,rand()*.004);
 }
 for(let j=0;j<4;j++){
   const X=j%2===0?PW:0,Y=j===3?PH:0,X2=j===0?PW-.154:j===2?.31:0,Y2=j===3?PH-.147:j===1?.197:0;
   if(j===2)continue;
   const g=c.createLinearGradient(X,Y,X2,Y2);g.addColorStop(0,'#582500c2');g.addColorStop(.19,'#a6682c63');g.addColorStop(1,'#b27c2b00');
   c.fillStyle=g;c.fillRect(0,0,PW,PH);
 }
 const inner=side===1?0:PW;
 const g=c.createLinearGradient(inner,0,inner+side*.414,0);g.addColorStop(0,'#2b140bf4');g.addColorStop(.32,'#4b231078');g.addColorStop(1,'#87472300');
 c.fillStyle=g;c.fillRect(0,0,PW,PH);
 for(let j=0;j<1376;j++){
   const x=rand()*PW,y=rand()*PH;
   const rad=.0009+rand()**5*.013;
   c.beginPath();c.arc(x,y,rad,0,TAU);c.fillStyle=rand()>.52?'#71370423':'#fde4af3c';c.fill();
 }
 c.strokeStyle=c.fillStyle='#674022';rect(c,.15,.145,PW-.3,PH-.29,.004);rect(c,.171,.164,PW-.342,PH-.328,.0018);
 for(const sx of [-1,1])for(const sy of [-1,1]){c.lineWidth=.011;tendril(c,sx===1?.156:PW-.156,sy===1?.156:PH-.156,.317,sx,sy)}
 c.textAlign='center';c.fillStyle='#703f25';fnt(c,.058);
 c.fillText(side===1?'К Н И Г А    П Е Р В А Я':'Г Е О М Е Т Р И Я    Т И Ш И Н Ы',PW/2,.308);
 line(c,.486,.365,PW-.486,.365,.0029);star(c,PW/2,.365,.03,4);
 c.fillText(side===1?'XIII':'XII',PW/2,3.098);
 c.textAlign='left';c.strokeStyle=c.fillStyle='#301a12';
 const text='Где кончается одна строка, там начинается другая. Так устроены и наши залы. Первый хранитель сказал мне, что свет в окнах верхнего яруса есть свет настольной свечи, а тихий шум за стеной есть шелест страницы. Я взошёл по лестнице и оказался у основания той же лестницы. На переплёте были выбиты созвездия, но ни одного из них я не узнавал. Вдоль стен тянулись полки, над ними блестели медные поручни. Стоило произнести слово, и загорались тысячи огней. Ночью книги покидали свои места и возвращались едва слышно, как птицы. Когда я открыл последнюю из них, на её первой странице увидел себя самого и свечу. Под рукой моей дрожали литеры. Утром в тишине оставалось только золото на корешках. ';
 const words=(text+text+text).split(' ');let k=side===1?0:34;
 if(side===1){
   c.fillStyle=c.strokeStyle='#7e3421';fnt(c,.147);c.fillText('Р Х И В',.856,1.028);
   c.fillStyle=c.strokeStyle='#3d2015';fnt(c,.084);c.fillText('не имеет границ.',1.401,1.028);
   fnt(c,.073);c.fillText('Здесь нет последней двери.',.85,1.158);c.fillText('В каждой букве целый зал.',.85,1.269);
   c.lineWidth=.0028;rect(c,AX-.211,AZ+PH/2-.229,.424,.456,.0022);
   for(const i of [-1,1])for(const j of [-1,1]){c.lineWidth=.022;tendril(c,AX-i*.21,AZ+PH/2-j*.226,.113,i,j)}
   c.save();c.translate(AX,AZ+PH/2);
   c.strokeStyle=c.fillStyle='#8b4e29';rect(c,-.204,-.222,.41,.444,.0011);
   for(const d of [-1,1]){
     for(let j=0;j<18;j++){
       const p=(j-8.5)*.013;
       star(c,d*(.186+Math.sin(j*1.086)*.006),p,.0037,4);
       star(c,p,d*(.203+Math.sin(j*1.086)*.006),.0033,4);
     }
     star(c,d*.176,0,.017,4);star(c,0,d*.196,.017,4);
     for(let j=0;j<9;j++)line(c,d*(.104+.0069*j),-.169,d*(.121+.0069*j),-.133,.00081);
   }
   c.restore();
   c.fillStyle=c.strokeStyle='#6d371f';orrery(c,PW/2,.578,.169);
   for(let z of [-1,1]){
     c.save();c.translate(PW/2,.581);c.scale(z,1);
     for(let j=0;j<11;j++){c.lineWidth=.0018;c.beginPath();c.moveTo(.193,.002);c.bezierCurveTo(.24,.002,.4,.011*j,.64,.002);c.stroke()}
     star(c,.692,0,.036,5);c.restore();
   }
 }else{
   c.fillStyle=c.strokeStyle='#51321c';orrery(c,PW/2,1.065,.573);
   fnt(c,.057);c.textAlign='center';c.fillText('Р и с .   V I .    Н е б е с н ы е   с ф е р ы',PW/2,1.75);c.textAlign='left';
 }
 c.fillStyle='#331f15';fnt(c,.075);
 for(let y=side===1?1.439:1.906;y<2.99;y+=.104){
   let line='',indent=rand()<.14?.113:0;
   const len=1.737-indent;
   while(c.measureText(line+words[k]).width<len)line+=words[k++]+' ';
   c.fillText(line,.327+indent,y,len);
 }
 return tex(c);
}
export function surfaceTextures(){
 const r=seed(73107), c=newCanvas(512);
 c.fillStyle='#898989';c.fillRect(0,0,512,512);
 const pix=c.getImageData(0,0,512,512);
 for(let i=0;i<pix.data.length;i+=4){
   const val=80+r()*108;pix.data[i]=pix.data[i+1]=pix.data[i+2]=val;
 }
 c.putImageData(pix,0,0);
 for(let i=0;i<15656;i++){
   c.strokeStyle=r()<.5?'#22222241':'#eaeaea65';
   const x=512*r(),y=512*r(),a=TAU*r(),rad=2+r()**3*34;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*rad*.5+3*r(),y+Math.sin(a)*rad*.5+4*r(),x+Math.cos(a)*rad,y+Math.sin(a)*rad);c.lineWidth=.25+r()*.9;c.stroke();
 }
 const fiber=tex(c,false,true);fiber.repeat.set(5.14,7.1);
 const worn=fiber.clone();worn.repeat.set(2,3);
 const skin=newCanvas(1024),seeds=[];
 skin.fillStyle='#896448';skin.fillRect(0,0,1024,1024);
 for(let i=0;i<23000;i++){
   skin.save();skin.translate(r()*1024,r()*1024);skin.rotate(r()*TAU);
   const rad=1+r()**4*13;
   skin.beginPath();skin.ellipse(0,0,rad,rad*.596,0,0,TAU);skin.fillStyle=r()<.5?'#1c0b053c':'#edb47c37';skin.fill();skin.restore();
 }
 for(let i=0;i<1180;i++){
   let x=r()*1024,y=r()*1024;
   skin.beginPath();skin.moveTo(x,y);let a=r()*TAU;
   for(let k=0;k<r()**3*32+3;k++){a+=(r()-.5)*1.34;x+=Math.cos(a)*3.93;y+=Math.sin(a)*3.93;skin.lineTo(x,y)}
   skin.lineWidth=.47+r()*.59;skin.strokeStyle=r()<.23?'#f7d7a454':'#270b0561';skin.stroke();
 }
 for(const sign of [0,1]){
   for(let i=0;i<1950;i++){
     const x=r()*1024,y=Math.abs(Math.pow(r(),3.5)*43-1024*sign);skin.fillStyle='#ebd2b247';skin.fillRect(x,y,r()*6,r()*4);
   }
 }
 const leather=tex(skin,false,true);
 const thread=newCanvas(1024,256);
 for(let i=0;i<256;i++){
   const v=(.555+r()*.423),variant=i%4===0?.749:1;
   thread.fillStyle='rgb('+[216,180,125].map((v0)=>v0*v*variant).join(' ')+')';thread.fillRect(0,i,1024,1);
 }
 for(let i=0;i<1650;i++){
   const x=r()*1024,y=r()*256;thread.strokeStyle=r()<.6?'#512a1a38':'#ffd18540';line(thread,x,y,x+r()*128,y+r()*2,.2+r());
 }
 const sheets=tex(thread,true,true);
 const d=newCanvas(1536,1024);d.fillStyle='#684122';d.fillRect(0,0,1536,1024);
 for(let i=0;i<8800;i++){
   const y=r()*1024,len=46+1490*r(),x=r()*1700-len*.5;
   d.strokeStyle=r()<.455?'#1c100b2d':'#ac734423';d.lineWidth=.5+r()**5*2.6;
   d.beginPath();d.moveTo(x,y);d.bezierCurveTo(x+len*.4,y+1.4+4*r(),x+len*.67,y+Math.sin(y/95)*27,x+len,y+8*r());d.stroke();
 }
 for(let i=0;i<340;i++){
   const x=r()*1536,y=r()*1024;d.strokeStyle='#d1a36a3a';line(d,x,y,x+(r()-.5)*70,y+(r()-.5)*46,.4+r());
 }
 for(let i=0;i<8;i++){
   line(d,0,i*128,1536,i*128,2.5);d.fillStyle='#27170e';d.fillRect(0,i*128,1536,2);
 }
 const oak=tex(d,true,true);oak.repeat.set(2.3,3.1);
 const f=newCanvas(1024);f.fillStyle='#e6bc72';f.strokeStyle='#e6bc72';f.scale(1024,1024);
 rect(f,.046,.042,.908,.916,.006);rect(f,.057,.056,.886,.888,.0018);
 rect(f,.074,.073,.852,.854,.0023);
 for(const x of [1,-1])for(const y of [1,-1]){
   f.lineWidth=.01;tendril(f,x===1?.087:.913,y===1?.083:.917,.235,x,y);
 }
 f.translate(.5,.5);f.scale(1,.726);orrery(f,0,0,.316);
 for(let i=0;i<16;i++){f.rotate(PI/8);star(f,.36,0,.011,4)}
 const cover=tex(f);
 const a=newCanvas(1024);a.fillStyle='#27180f';a.fillRect(0,0,1024,1024);a.fillStyle='#f3ddad';a.textAlign='center';fnt(a,28);
 for(let j=0;j<32;j++)for(let i=0;i<32;i++)a.fillText(letters[Math.floor(r()*letters.length)],16+i*32,26+j*32);
 const alphabet=tex(a,false,true,4);
 return {fiber,worn,oak,sheets,cover,alphabet,leather};
}
export function shelfAtlas(){
 const c=newCanvas(2048,2048),r=seed(46);
 const palette=['#4c1d13','#5c3721','#2a3328','#85351d','#553826','#1d2520','#43251c','#392114','#5a2418','#785739'];
 c.fillStyle='#130b08';c.fillRect(0,0,2048,2048);
 for(let j=0;j<16;j++){
   const base=j*128+119;
   let x=0;
   while(x<2046){
     const width=12+r()**1.5*33,height=74+r()*39;
     const shade=palette[Math.floor(r()*palette.length)];
     c.save();c.translate(x,base);c.fillStyle=shade;c.fillRect(0,-height,width,height);
     c.fillStyle=r()>.873?'#2d1e11':'#150c0b78';c.fillRect(2,-height*.815,width-3,height*.285);
     c.fillStyle=r()<.078?'#ffdc88':'#b48246';c.textAlign='center';fnt(c,Math.min(width*.63,15));
     c.fillText(letters[Math.floor(r()*letters.length)],width*.47,-height*.615);
     for(const y of [-height+4,-height+7,-height*.844,-height*.517,-height*.479,-height*.274,-13,-8]){
       c.fillStyle='#c99251';c.fillRect(1,y,width-2,.9+r()*1.7);
       c.fillStyle='#341608';c.fillRect(1,y+2.3,width-2,.8);
     }
     const sh=c.createLinearGradient(0,0,width,0);sh.addColorStop(0,'#000000be');sh.addColorStop(.18,'#00000000');sh.addColorStop(.38,'#efc79544');sh.addColorStop(.66,'#371b0708');sh.addColorStop(1,'#0a0302d8');
     c.fillStyle=sh;c.fillRect(0,-height,width,height);c.restore();x+=width+1;
   }
   const g=c.createLinearGradient(0,base-128,0,base+3);
   g.addColorStop(0,'#060303ed');g.addColorStop(.26,'#120c082c');g.addColorStop(.765,'#0c060300');g.addColorStop(1,'#080303cc');
   c.fillStyle=g;c.fillRect(0,base-128,2048,132);
   c.fillStyle='#5d361e';c.fillRect(0,base,2048,10);c.fillStyle='#bc8245';c.fillRect(0,base,2048,2);
   c.fillStyle='#1a0e07';c.fillRect(0,base+8,2048,3);
 }
 return tex(c,true,true,4);
}
