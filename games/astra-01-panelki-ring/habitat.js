import * as T from 'three'
import {PI,TAU,V,dice,material,mesh,buf,one,Batch,canvasTexture,rot} from './core.js'
import {buildings} from './city.js'
const white=0xe4eef1,iron=0x333f48,zinc=0x88909a,brick=0x823a2a
const sample=(a,random)=>a[Math.floor(random(0,a.length))]
export function illuminatedText(group,b,word,x,y,z,w,h,color,background,power=1,size=159){
 const map=canvasTexture(1024,244,c=>{
   c.fillStyle=background;c.fillRect(0,0,1024,244)
   c.strokeStyle=color;c.lineWidth=6;c.globalAlpha=.57;c.strokeRect(11,11,1002,222)
   c.globalAlpha=1;c.font='bold '+size+'px sans-serif';c.textAlign='center';c.textBaseline='middle'
   c.fillStyle=color;c.fillText(word,512,130,948)
 },false)
 const mat=material(`
 varying vec2 st; varying float dist;
 void main(){
  st=uv;vec3 p=bend((modelMatrix*vec4(position,1.)).xyz);dist=length(cameraPosition-p);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }
 `,`
 varying vec2 st; varying float dist;uniform sampler2D ink;uniform float emission;
 void main(){
  vec3 paint=texture2D(ink,st).rgb;
  gl_FragColor=vec4(air(paint*emission*(.83+.17*texture2D(nv,st).b),dist),1.);
 }
 `,{},{ink:one(map),emission:one(power)})
 let o=mesh(group,new T.PlaneGeometry(w,h),mat)
 o.quaternion.copy(b.orientation)
 o.position.copy(V(x,y,z).applyQuaternion(b.orientation).add(b.origin))
}
export function span(b,start,end,sag,r,col=iron,count=14){
 let prev=start
 for(let j=1;j<=count;j++){
   let t=j/count,p=start.clone().lerp(end,t)
   p.y-=sag*4*t*(1-t)
   b.rod(prev,p,r,col,-1);prev=p
 }
}
function porch(b,x){
  b.box(x,1.39,.177,2.59,2.62,.33,iron,-1)
  b.box(x,1.39,.39,1.8,2.48,.13,0x466570,-1)
  b.box(x,1.85,.49,1.57,.85,.1,[1,.54,.18],.6)
  b.box(x,1.34,.58,.087,2.42,.09,iron,-1)
  b.box(x,1.35,.62,.51,.047,.07,zinc,-1)
  for(let i=0;i<3;i++)b.box(x,.24+i*.125,1.72-i*.48,2.73,.16,.83,zinc)
  for(let k of [-1,1]){
    b.box(x+1.29*k,1.53,1.53,.081,2.88,.08,zinc,-1)
    b.box(x+1.29*k,1.2,1.2,.074,.08,1.8,iron,-1)
  }
  b.box(x,3.06,.99,3.71,.264,2.27,zinc)
  b.box(x,3.239,.99,3.78,.104,2.37,white,-3)
  b.box(x,2.83,.71,.78,.13,.31,[1,.5,.16],5.8)
}
function balcony(b,x,y,w,type,rnd,detail){
 const paint=sample([0x72898d,0x747870,0xb2a797,0x576d75,0x8a6a59,0x717779],rnd)
 const frame=sample([0x959fa0,0x887665,0x545555,0xadb0a6],rnd)
 let glass=rnd()>.27,depth=rnd(.94,1.34)
 b.box(x,y,.63,w+.13,.196,1.53,zinc)
 b.box(x,y+.594,depth,w,1.067,.155,paint)
 b.box(x,y+1.176,depth,w+.088,.144,.209,frame,-1)
 for(let j of [-1,1]){
   b.box(x+j*(w*.5-.071),y+.68,depth*.5,.141,1.21,depth,paint)
   if(glass)b.box(x+j*(w*.5-.071),y+2.0,depth*.5,.092,1.56,depth,0x172e3b,-2)
 }
 if(glass){
    let glassCol=sample([0x23313e,0x294554,0x132535,0x182c32],rnd)
    let lit=rnd()>.79
    b.box(x,y+2.027,depth,w,1.65,.082,lit?[1,.524,.186]:glassCol,lit?rnd(.25,1.12):-2)
    if(detail){
     for(let k=0;k<5;k++)b.box(x-w*.5+k*w*.25,y+2.025,depth+.067,.068,1.74,.072,frame)
     b.box(x,y+2.37,depth+.09,w,.066,.068,frame)
     if(lit)b.box(x+.42,y+2.02,depth+.077,w*.18,1.62,.021,0x83614a)
    }
 }else if(detail){
   b.box(x,y+1.4,depth,w,.066,.061,zinc,-1)
   for(let i=0;i<=9;i++)b.box(x+(i/9-.5)*w,y+1.26,depth,.03,.31,.03,iron,-1)
   if(rnd()>.56){
     let z=depth+.399
     for(let k of [-1,1])b.rod(V(x+k*w*.48,y+.94,depth),V(x+k*w*.48,y+2.46,z),.036,iron)
     span(b,V(x-w*.48,y+2.46,z),V(x+w*.48,y+2.46,z),.115,.019)
     for(let q=-1;q<=1;q++){
       const h=rnd(.58,1.38)
       b.box(x+q*.77,y+2.35-h*.5,z,.704,h,.06,sample([white,0xaa4e37,0xb7bda9,0x528696],rnd),-6,rot(0,rnd(-.11,.11),rnd(-.07,.07)))
     }
   }
 }
 b.box(x,y+1.27,depth+.078,w+.162,.075,.27,white,-3)
 if(detail){
   let spacing=type===1?.21:.39
   for(let t=-w/2+.11;t<w/2;t+=spacing)
      b.box(x+t,y+.62,depth+.09,.027,1.012,.035,frame,-1)
   if(rnd()<.31)for(let i=0;i<4;i++){
     let h=rnd(.08,.44)
     b.post(x+1.02+i*.084,y+1.238-h*.5,depth+.204,.032,h,0xb7d5dd,-2,'twig')
   }
 }
}
function conditioner(b,x,y){
 b.box(x,y,.296,1.02,.67,.58,0xb9b6aa)
 b.box(x,y+.385,.32,1.04,.12,.612,white,-3)
 b.rod(V(x+.131,y,.582),V(x+.131,y,.616),.251,iron,-1,'pipe')
 for(let k=-3;k<=3;k++)b.box(x+.139,y+k*.057,.627,.41,.018,.026,zinc)
 for(let k of [-1,1])b.box(x+k*.39,y-.38,.25,.059,.08,.63,iron)
}
function dish(b,x,y){
 b.rod(V(x,y-.5,0),V(x,y+.05,.5),.046,zinc)
 b.oval(x,y,.54,.48,.51,.077,0xc4bda5,-1,rot(-.41,.26))
 b.rod(V(x,y-.29,.56),V(x+.24,y-.04,1.09),.028,iron)
 b.oval(x+.24,y-.04,1.09,.071,.058,.114,zinc)
}
function wall(group,b,width,floors,type,detail,rnd,number){
 const cols=Math.floor(width/3.2+.01),h=floors*2.95+1.47
 let stride=type===1?4:5
 for(let k=0;k<cols;k++){
   let x=(k+.5)*3.2-width*.5
   let bay=(k%stride===1||k%stride===3&&type===2)
   let divider=k%stride===0
   if(divider){
     b.box(x-1.57,h*.5,.079,.19,h,.21,0x6d7777)
     b.post(x-1.37,h*.5,.298,.079,h,0x747b7a,-1)
   }
   if(k%8===3)porch(b,x)
   for(let j=0;j<floors;j++){
     let y=j*2.95+.74
     if(bay&&j>=1){
       balcony(b,x,y,type===1?3.95:3.19,type,rnd,detail)
       if(j===floors-1){
         b.box(x,y+2.94,.61,3.48,.148,1.63,0x898181)
         b.box(x,y+3.033,.62,3.51,.114,1.69,white,-3)
       }
     }else if(detail){
       b.box(x,y+.61,.106,1.88,.116,.287,white,-3)
       if(j>0&&rnd()<.115)conditioner(b,x+.64,y+.22)
       if(j>0&&rnd()<.065)dish(b,x-1.13,y+1.05)
     }
   }
 }
 b.box(0,.49,.02,width,.98,.52,0x526573)
 b.box(0,3.71,.07,width,.135,.266,0x939899)
 b.box(0,h-.28,.03,width,.291,.66,0x525b5c)
 b.box(0,h-.075,.04,width,.177,.729,white,-3)
 if(detail&&number)illuminatedText(group,b,'ГАГАРИНА   '+number,width*.5-2.7,3.061,.43,3.41,.727,'#e9f2ed','#164172',.89)
}
function rooftop(b,x,z,w,d,floors,id){
 let rnd=dice(id+511),h=floors*2.95+1.41
 b.box(x,h-.041,z,w+.39,.461,d+.39,0xaebbc1)
 for(let i=0;i<Math.ceil((w+d)/36);i++){
   let px=x+rnd(-.32,.32)*w,pz=z+rnd(-.28,.28)*d,hh=rnd(1.2,3.9)
   b.box(px,h+hh*.5,pz,4.74,hh,3.67,0x6d7274)
   b.box(px,h+hh,pz,5,.23,3.92,white,-3)
   b.post(px+.6,h+hh+.63,pz,.18,1.39,iron)
   b.post(px+.6,h+hh+1.35,pz,.28,.1,zinc)
   b.rod(V(px+2.1,h+.45,pz-.8),V(px+4.93,h+.45,pz-.8),.209,zinc)
   if(rnd()>.47){
      b.post(px,h+hh+2.83,pz,.056,6.3,iron)
      for(let k=0;k<5;k++)b.box(px,h+hh+5.7-.408*k,pz,2.05-k*.24,.067,.065,zinc)
      if(rnd()>.51)b.oval(px,h+hh+6.13,pz,.166,.21,.178,[1,.01,.002],12)
   }
 }
}
export function architecture(group,b,lights){
 let rnd=dice(9118)
 buildings.forEach(([x,z,w,d,floors,type,id],i)=>{
    rooftop(b,x,z,w,d,floors,id)
    let right=w<d,sign=x<19?1:-1
    b.frame(V(x+(right?sign*w*.5:0),0,z+(right?0:d*.5)),rot(0,right?sign*PI/2:0))
    wall(group,b,right?d:w,floors,type,i<5,rnd,[12,14,11,16,18][i])
    b.frame()
 })
 for(let z of [9,-10,-31]){
   span(b,V(-15.2,10.8,z),V(30.96,13.2,z-6),1.84,.029)
   span(b,V(-15.2,11.6,z+.55),V(30.96,14.1,z-6.09),1.654,.02)
 }
 span(b,V(-15.12,7.49,13.6),V(1.77,6.08,8.2),.58,.032)
 span(b,V(1.77,6.08,8.2),V(-5.98,5.93,-18),1.16,.023)
 span(b,V(-15.12,16.8,1.3),V(6.1,17.7,-35.3),3.07,.023)
}
export function kiosk(group,b,lights){
 b.frame(V(8.1,0,-15.8),rot(0,-.361))
 b.box(0,1.67,0,5.56,3.19,3.6,0x485f65,-5)
 b.box(0,3.28,0,6.11,.18,4.13,iron)
 b.box(0,3.43,0,6.13,.213,4.18,white,-3)
 b.box(0,3.06,2.08,5.97,.927,.19,0x8c2c1f)
 b.box(0,3.61,2.05,6.11,.118,.362,white,-3)
 illuminatedText(group,b,'ПРОДУКТЫ',0,3.087,2.194,5.856,.775,'#ffe2ba','#981611',2.09,185)
 b.box(0,1.69,1.85,5.12,1.87,.11,[1,.757,.401],.93)
 b.box(-2.036,1.25,1.954,1.27,2.38,.136,iron)
 b.box(-2.036,1.76,2.03,1.07,1.37,.06,[.95,.65,.24],.66)
 b.box(-1.56,1.1,2.096,.062,.32,.089,zinc)
 let rnd=dice(611)
 for(let j=0;j<4;j++){
   let y=.88+.38*j
   b.box(.669,y,2.029,3.83,.039,.205,iron)
   for(let x=-1.09;x<2.5;x+=rnd(.11,.19)){
      let h=rnd(.171,.335)
      b.box(x,y+h*.5,1.983,.117,h,.127,sample([0x92281f,0x446654,0xd9b972,white,0xceb464],rnd),rnd(.21,.57))
      b.box(x,y+h*.5,2.053,.117,h*.21,.028,white,.65)
   }
 }
 for(let i=0;i<=3;i++)b.box(-1.306+i*1.294,1.697,2.12,.095,1.89,.14,iron)
 b.box(.61,.79,2.16,4.04,.092,.31,white,-3)
 b.box(-1.96,.31,2.45,1.776,.32,.89,zinc)
 b.box(.62,2.54,2.121,3.92,.07,.14,[.54,.8,1.],2.43)
 lights.push([7.3,3.07,-13.16,.86,.164,.035,8.14])
 b.frame()
}
export function garages(b){
 const shade=[0x715044,0x555f5a,0x4c646c,0x756e59]
 for(let i=0;i<4;i++){
    b.frame(V(-11.33+3.9*i,0,-27.6),rot(0,-.034*i))
    b.box(0,1.423,0,3.72,2.55,5.9,shade[i],-5)
    b.box(0,2.75,0,3.874,.142,6.03,zinc,-1)
    b.box(0,2.85,0,3.92,.156,6.14,white,-3)
    b.oval(0,2.9,.04,2.05,.244,3.3,white,-3)
    for(let j=-7;j<=7;j++)b.box(j*.221,1.375,2.986,.081,2.317,.086,shade[i],-1)
    for(let j of [-1,1])b.box(j*1.77,1.39,3.05,.093,2.56,.123,iron)
    b.box(0,1.351,3.02,.04,2.41,.06,iron)
    b.box(.18,1.256,3.086,.243,.16,.108,zinc,-1)
    b.frame()
 }
}
