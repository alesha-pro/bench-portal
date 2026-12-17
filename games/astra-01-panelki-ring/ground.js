import * as T from 'three'
import {PI,TAU,V,dice,material,mesh,clamp,smooth,buf,one,Batch,rot,canvasTexture,lampGL} from './core.js'
const white=0xe4eef1,iron=0x323b46,zinc=0xa7a9a8
const cars=[
 [-9.31,10.49,-.09,0x91402a],[6.14,8.56,-.52,0x537487],
 [-10.62,-13.52,-.37,0x908877],[6.38,-28.37,1.26,0x436974],
 [28.86,3.8,2.65,0x72503b],[28.81,-7.2,2.84,0x78938c],
 [27.13,-29.,2.92,0xa2adb0],[26.5,-35.,3.12,0x4b614c]
]
// Independent channels for boot prints, wheel tracks and compacted snow.
function impressions(){
 let rnd=dice(7332)
 let tex=canvasTexture(2048,2048,(c,w,h)=>{
   c.fillStyle='#000';c.fillRect(0,0,w,h)
   c.scale(w/56,h/56);c.translate(23,33)
   c.globalCompositeOperation='lighter'
   function oval(x,y,w,h,t,color){
     c.save();c.translate(x,y);c.rotate(t);c.scale(w,h)
     c.fillStyle=color;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore()
   }
   function boot(x,z,dir,side){
     c.save();c.translate(x,z);c.rotate(dir+.078*side)
     oval(0,0,.132,.198,0,'#360000')
     oval(0,-.064,.087,.111,0,'#9a0000')
     oval(0,.098,.078,.074,0,'#a00000')
     for(let k=-3;k<=3;k++){
       c.fillStyle='#4a0000';c.fillRect(-.064,k*.037,.127,.02)
     }
     c.restore()
   }
   function walk(fn,start,end){
     let i=0
     for(let z=start;z<end;z+=rnd(.408,.71)){
       let x=fn(z),f=fn(z+.24)-x,s=(++i)%2?1:-1
       let dir=Math.atan(f/.24)
       boot(x+.122*s+rnd(-.04,.04),z,dir,s)
     }
   }
   walk(z=>-1.39-z*.235+.63*Math.sin(z*.294),-25,26)
   walk(z=>-.71-z*.114+.42*Math.cos(z*.403),-20,28)
   walk(z=>-6.81+z*.46+.57*Math.sin(z*.443),-23,23)
   walk(z=>-1.65-z*.63,-13,16)
   walk(z=>1.1+.213*z+Math.sin(z*.24),-25,27)
   for(let s of [-1,1]){
     for(let k=0;k<2;k++){
       c.beginPath()
       for(let z=-32;z<24;z+=.12){
         let x=s*.726+(k===0?-7.7+1.62*Math.sin(z*.18):5.17+.94*Math.sin(z*.21))
         c.lineTo(x,z)
       }
       c.strokeStyle='#004700';c.lineWidth=.32;c.stroke()
       c.strokeStyle='#005b00';c.lineWidth=.176;c.stroke()
       c.setLineDash([.049,.081]);c.strokeStyle='#004300';c.lineWidth=.206;c.stroke();c.setLineDash([])
     }
   }
   for(let [x,z,a] of cars)for(let i=0;i<5;i++)oval(x,z,1.5-.14*i,2.87-.161*i,-a,'#00002d')
   for(let [x,z,w,d] of [[-6.62,-6.3,1.63,1.56],[1.77,8.2,.88,.68],[-5.98,-18,.85,.77],[8.67,-14.6,4.32,3.67],[-5.6,-27.33,10.92,4.93]]){
     for(let k=0;k<4;k++)oval(x,z,w*(1.-k*.166),d*(1.-k*.166),0,'#00002a')
   }
 })
 tex.colorSpace=T.NoColorSpace;tex.flipY=false
 return tex
}
const terrainVS=`
varying vec3 p,wp,n;
void main(){
 p=position;n=normal;wp=bend(p);
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
`
const terrainFS=lampGL+`
varying vec3 p,wp,n;
uniform sampler2D tracks;
vec3 mark(vec2 uv){return texture2D(tracks,uv).rgb;}
void main(){
 vec2 uv=p.xz;
 float d=length(wp-cameraPosition);
 vec4 rough=texture2D(nv,uv*.135);
 vec4 med=texture2D(nv,uv*.0198);
 vec2 st=(uv+vec2(23.,33.))/56.+(rough.rg-.5)*.00048;
 vec3 footprints=mark(st);
 vec2 slope=vec2(dot(mark(st+vec2(.00063,0.)).rg-mark(st-vec2(.00063,0.)).rg,vec2(.59,.44)),
  dot(mark(st+vec2(0.,.00063)).rg-mark(st-vec2(0.,.00063)).rg,vec2(.59,.44)));
 vec3 N=normalize(n+vec3(rough.r-.5,0.,rough.g-.5)*.28+vec3(slope.x,.0,slope.y));
 vec3 albedo=vec3(.727,.832,.92)*(.49+.48*med.b+.17*rough.b+.095*rough.r);
 float road=1.-smoothstep(6.6,8.2,abs(p.x-19.)+.32*rough.b);
 float churn=.18+.73*smoothstep(.12,.56,med.r);
 float furrow=abs(fract((abs(p.x-19.)-1.536)*.6618+.5)-.5);
 float track=1.-smoothstep(.047,.14,furrow);
 float slush=road*(.49+.26*churn+.16*track);
 albedo*=vec3(1.-slush);
 float trail=sat(footprints.r*.96+footprints.g*.63);
 albedo*=1.-.59*trail;
 vec3 eye=normalize(cameraPosition-wp);
 vec3 sky=overhead(p,N),lights=localLight(p,N);
 float ao=1.-.84*footprints.b;
 vec3 c=albedo*(sky*ao+lights)*(.73+.27*ao);
 // Blue light diffusing through the shadowed edges of snowdrifts.
 c+=vec3(.018,.045,.072)*pow(1.-sat(dot(N,eye)),2.)*(1.-slush)*(.5+.5*med.b)*ao;
 vec3 l=normalize(lamp-p);
 float crystal=pow(sat(dot(normalize(l+eye),N)),39.)*step(.875,rough.g);
 c+=sodium*crystal*(.082+.38*med.r);
 c+=.29*reflection(N,eye,.16)*road*pow(1.-sat(dot(N,eye)),3.);
 gl_FragColor=vec4(air(c,d),1.);
}
`
export function terrain(group){
 let g=new T.PlaneGeometry(56,56,320,320)
 g.rotateX(-PI/2);g.translate(5,0,-5)
 let p=g.getAttribute('position')
 let piles=[[-11.47,12.64,2.5,1.1,.35],[-7.88,11.,1.19,1.53,.21],[1.65,8.06,.91,1.39,.32],[-6.81,-5.7,1.76,1.21,.26],[-1.9,-10.35,3.,1.04,.37],[4.56,2.,1.36,4.,.46],[-9.45,1.8,1.6,4.92,.58],[-10.13,-17,2.05,3.1,.34]]
 for(let i=0;i<p.count;i++){
   let x=p.getX(i),z=p.getZ(i)
   let path=smooth(1.21,4.77,Math.abs(x+1.68+z*.22-.4*Math.sin(z*.29)))
   let n=.013*Math.sin(z*3+x*.28)+.062*Math.sin(x*.84-z*.33)+.039*Math.cos(x*2+z*.72)
   n+=.009*Math.cos(x*11.54+z*.46)*Math.sin(z*8.93-x*.913)
   let y=.071+.024*Math.sin(z*1.32+x)*Math.cos(.67*x-z*.45)+(.106+n)*path
   for(let [X,Z,u,v,L] of piles)y+=L*Math.exp(-(((x-X)/u)**2+((z-Z)/v)**2))
   y+=.29*Math.exp(-(((x-10.68)/1.46)**2))*(1.+.42*Math.sin(z*1.04))
   y*=smooth(6.82,8.84,Math.abs(x-19))
   y*=smooth(0.,1.41,Math.min(28-Math.abs(x-5),28-Math.abs(z+5)))
   p.setY(i,y)
 }
 g.computeVertexNormals()
 let tracks=impressions(),mat=material(terrainVS,terrainFS,{},{tracks:one(tracks)})
 mesh(group,g,mat,0)
}
function sedan(b,x,z,yaw,c){
 b.frame(V(x,.092,z),rot(0,yaw))
 const body=c,chrome=0x9a9e9e,glass=0x172633
 b.box(0,.677,0,1.714,.518,4.198,body,-5)
 b.box(0,.899,.04,1.723,.181,4.12,body,-5)
 b.box(0,1.013,-.123,1.514,.096,2.27,body,-5)
 b.box(0,1.339,-.184,1.428,.317,1.87,glass,-2)
 b.box(0,1.532,-.148,1.486,.085,1.941,body,-5)
 b.box(0,1.252,.963,1.47,.729,.119,glass,-2,rot(-.685))
 b.box(0,1.264,-1.255,1.406,.647,.089,glass,-2,rot(.651))
 // Snow follows the roof, bonnet and rear window rather than a single cap.
 b.oval(0,1.577,-.174,.834,.16,1.162,white,-3)
 b.oval(.023,1.034,1.541,.872,.118,.644,white,-3)
 b.oval(.04,1.069,-1.684,.876,.157,.554,white,-3)
 b.oval(.072,1.291,-1.27,.799,.413,.13,white,-3,rot(.65))
 b.oval(.083,1.066,1.23,.735,.09,.135,white,-3)
 b.oval(-.54,1.225,1.115,.128,.35,.078,white,-3,rot(-.653))
 b.rod(V(-.4,1.151,1.176),V(.207,1.212,1.092),.023,iron)
 b.rod(V(.145,1.14,1.176),V(.672,1.191,1.132),.019,iron)
 b.box(0,.906,2.12,1.718,.037,.048,chrome,-1)
 b.box(0,.732,2.124,.87,.272,.049,iron)
 b.box(0,.457,2.148,1.82,.129,.142,chrome,-1)
 b.box(0,.446,-2.111,1.817,.133,.096,chrome,-1)
 for(let k=-3;k<=3;k++)b.box(0,.727+k*.032,2.157,.85,.011,.027,chrome,-1)
 b.box(0,.411,2.229,.529,.137,.032,0xc1c4bd)
 for(let i=-2;i<=2;i++)b.box(i*.082,.419,2.248,.046,.082,.012,iron)
 for(let k of [-1,1]){
   b.box(k*.607,.772,2.13,.462,.247,.065,iron,-1)
   b.box(k*.607,.772,2.164,.409,.188,.061,0xb1b5ab,-1)
   for(let j=-4;j<=4;j++)b.box(k*.607+j*.043,.776,2.196,.012,.167,.009,0x76776e,-1)
   b.box(k*.757,.635,2.128,.135,.065,.049,0xd47418,-5)
   b.box(k*.584,.787,-2.123,.478,.198,.064,0x851511,-5)
   b.box(.866*k,.729,0,.022,.032,3.805,chrome,-1)
   b.box(.862*k,.995,0,.023,.046,3.94,0xe4e6e1,-3)
   b.box(.866*k,.503,0,.027,.042,3.849,iron,-1)
   b.box(.784*k,1.248,-.157,.036,.504,1.972,glass,-2)
   b.box(.785*k,1.277,-.172,.05,.469,.074,body,-5)
   b.box(.789*k,1.02,-.17,.077,.051,2.411,chrome,-1)
   b.box(.853*k,.708,-.224,.038,.49,.017,iron)
   b.box(.754*k,1.257,.971,.081,.723,.06,body,-5,rot(-.694))
   b.box(.731*k,1.231,-1.271,.074,.622,.074,body,-5,rot(.631))
   b.box(.896*k,1.094,.861,.229,.115,.151,iron,-1)
   for(let zz of [-1.299,1.326]){
      b.rod(V(.698*k,.385,zz),V(.9*k,.385,zz),.343,0x141b22,0,'pipe')
      b.rod(V(.9*k,.385,zz),V(.923*k,.385,zz),.213,chrome,-1,'pipe')
      b.rod(V(.92*k,.385,zz),V(.936*k,.385,zz),.111,iron,-1,'pipe')
      b.oval(.939*k,.177,zz,.351,.165,.468,white,-3)
   }
   for(let zz of [-.85,.12])b.box(.871*k,.869,zz,.034,.054,.168,chrome,-1)
 }
 b.frame()
}
function tree(b,x,z,H,rnd,depth=4){
 const tint=rnd()>.65?0x493c33:0x282832
 let p=V(x,.074,z)
 function twig(a,angle,pitch,length,radius,level){
   let dir=V(Math.sin(angle)*Math.sin(pitch),Math.cos(pitch),Math.cos(angle)*Math.sin(pitch))
   let q=a.clone().addScaledVector(dir,length)
   b.rod(a,q,radius,tint,-4,'twig')
   if(radius>.034&&Math.sin(pitch)>.34&&rnd()>.18){
     b.rod(a.clone().add(V(0,radius*.81,0)),q.clone().add(V(0,radius*.47,0)),radius*.72,white,-3,'twig')
   }
   if(level<=0){
     if(depth===3){
       let branch=q.clone().lerp(a,.32)
       b.rod(branch,q.clone().add(V(rnd(-.36,.36),rnd(.017,.46),rnd(-.28,.28))),.011,tint,-4,'twig')
       if(radius>.017)b.rod(q,q.clone().add(V(.16,.31,-.13)),.013,tint,-4,'twig')
     }
     return
   }
   twig(q,angle+rnd(-.51,.51),pitch*rnd(.56,1.06),length*rnd(.56,.88),radius*.657,level-1)
   let nn=level>2?2:1
   for(let i=0;i<nn;i++){
     let branch=q.clone().lerp(a,rnd(.08,.55))
     twig(branch,angle+rnd(.55,2.59)*(i%2===0?1:-1),rnd(.45,1.31),length*rnd(.36,.71),radius*.47,level-1)
   }
 }
 let radius=H*.019
 for(let s=0;s<6;s++){
   let q=p.clone().add(V(rnd(-.074,.076),H/6,rnd(-.112,.105)))
   b.rod(p,q,radius,tint,-4,'cone')
   if(s>=1)for(let side of [-1,1])twig(q.clone().lerp(p,rnd(.0,.72)),s*2.4+side*1.69,rnd(.61,1.06),H*rnd(.149,.297)*(1.-.062*s),radius*rnd(.36,.66),depth)
   radius*=.816;p=q
 }
 twig(p,0,.34,H*.136,radius,2)
 b.oval(x,.213,z,.803,.24,.94,white,-3)
}
function seat(b,x,z,a){
 b.frame(V(x,0,z),rot(0,a))
 for(let s of [-1,1]){
    b.box(s*.878,.457,0,.091,.668,.139,iron)
    b.box(s*.878,.82,-.258,.073,.96,.088,iron,0,rot(-.104))
    b.box(s*.878,.742,0,.087,.077,.654,iron)
 }
 for(let i=0;i<3;i++){
   b.box(0,.786,(i-1)*.177,2.26,.073,.157,0x72533b)
   b.box(0,.982+.143*i,-.269-i*.033,2.28,.113,.084,0x6b523c)
 }
 b.oval(.034,.843,0,1.228,.109,.329,white,-3)
 b.box(0,1.338,-.327,2.217,.079,.143,white,-3)
 b.frame()
}
export function dress(group,b){
 let rnd=dice(761)
 for(let coords of cars)sedan(b,...coords)
 for(let p of [[-10.93,4.53,11.18],[5.79,1.93,12.55],[-11.58,-18.31,13.31],[3.63,-20.2,9.68],[-2.33,-22.2,11.4],[11.59,-24,11.5],[-12.2,18.31,11.21]])tree(b,...p,rnd,3)
 for(let j=0;j<15;j++){
    for(let s of [-1,1])tree(b,19+s*rnd(9.26,10.45),-36-j*13.5+rnd(-3,3),rnd(6.,13.),rnd,1)
 }
 seat(b,-7.71,1.35,1.23);seat(b,2.64,-.92,-1.03);seat(b,-10.37,-9.47,1.21)
 for(let [x,z] of [[-7.77,2.88],[3.36,.04]]){
   b.post(x,.539,z,.257,.758,0x167285,-5)
   b.post(x,.93,z,.281,.093,iron,-1)
   b.post(x,.99,z,.237,.079,white,-3)
   for(let k=0;k<13;k++){
     let a=k*TAU/13
     b.post(x+.262*Math.cos(a),.568,z+.262*Math.sin(a),.012,.69,zinc)
   }
 }
 for(let i=0;i<49;i++){
    let x=rnd(-12.6,7.3),z=rnd(-3.5,6.6)
    if(Math.abs(x+1.68+.27*z)<4.85)continue
    let h=rnd(.29,1.04)
    for(let k=0;k<14;k++){
      let p=V(x+rnd(-.151,.154),.166,z+rnd(-.199,.199))
      let q=p.clone().add(V(rnd(-.51,.51),h*rnd(.38,1.37),rnd(-.49,.49)))
      b.rod(p,q,.012,0x604c31,-4,'twig')
      let sec=q.clone().lerp(p,.44)
      b.rod(sec,q.clone().add(V(.164,.094,.14)),.009,0x4d402d,-4,'twig')
      b.rod(sec,q.clone().add(V(-.138,.102,.091)),.007,0x4d402d,-4,'twig')
    }
    b.oval(x,.287,z,.796,.18,.541,white,-3)
 }
}
