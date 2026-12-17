import {T, U, V, TAU, PI, S, H, FRONT, filmTime, seed, glyph, clamp, group, mesh, box, plane, mtl, ease} from './common.js';
import {shelfAtlas} from './artwork.js';
import {haloTexture} from './desk.js';
const archVS=`
 attribute vec4 category;
 varying vec3 vPos,vNor,view,vScale;
 varying vec2 vTx;
 varying vec4 vCategory;
 uniform float uT;
 void main(){
   vec3 center=instanceMatrix[3].xyz;
   mat3 xf=mat3(instanceMatrix);
   float age=(uT-category.z)*1.41;
   float w=smoothstep(0.,1.,age);
   vPos=center+xf*position*max(.00001,w);
   if(w<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
   vPos.y-=1.24*(1.-w);
   vTx=uv;vCategory=vec4(category.xy,w,category.w);
   vNor=normalize(xf*normal);
   vScale=vec3(length(xf[0]),length(xf[1]),length(xf[2]));
   vec4 mv=modelViewMatrix*vec4(vPos,1.);
   view=mat3(viewMatrix)*vPos;
   gl_Position=projectionMatrix*mv;
 }
`;
const archFS=`
 varying vec3 vPos,vNor,view,vScale;
 varying vec2 vTx;
 varying vec4 vCategory;
 uniform sampler2D stacks,script,grain;
 uniform vec3 uEye;
 uniform float uT;
 const float TAU=6.283185;
 float saturate1(float x){return max(0.,min(1.,x));}
 vec3 f0Approx(vec3 r0,float x){return r0+(1.-r0)*pow(max(.001,1.-x),5.);}
 vec3 lightGGX(vec3 N,vec3 V,vec3 L,vec3 base,float metal,float rough){
   float ndl=max(.001,dot(N,L)),ndv=abs(dot(N,V))+.012;
   vec3 H=normalize(V+L);
   float ndh=max(.0,dot(N,H)),hdv=max(.001,dot(H,V));
   float a=rough*rough;
   float a2=a*a,B=ndh*ndh*(a2-1.)+1.;
   float d=a2/(3.14159*B*B+.0001);
   float k=rough*.5;
   float smith=.25/(mix(ndl,1.,k)*mix(ndv,1.,k));
   vec3 f=f0Approx(mix(vec3(.042),base,metal),hdv);
   return (base*(1.-metal*.84)+d*smith*f)*ndl;
 }
 void main(){
   float kind=vCategory.x,seed=vCategory.y,grow=vCategory.z;
   vec3 eye=uEye-vPos;
   float dist=length(eye);
   vec3 V=eye/max(.001,dist);
   vec3 N=normalize(vNor);
   vec3 A=abs(N);
   vec2 p=vTx;
   vec2 planar=vPos.xz*A.y+vPos.xy*A.z+vPos.zy*A.x;
   float noise=texture2D(grain,planar*.23).r;
   vec2 texCoord=planar*.167;
   float glyph=texture2D(script,texCoord).r;
   float metal=.24,rough=.6;
   vec3 base=vec3(.139,.059,.022);
   vec3 emit=vec3(0.);
   float atrium=step(-55.,vPos.z);
   vec2 local=mix(vPos.xy,vPos.xz,atrium);
   float flicker=.89+.08*sin(seed*37.+uT*1.2)+.03*sin(uT*7.37);
   if(kind<.5){
     base*=.81+noise;
   }else if(kind<1.5){
     vec2 towerUV=vec2((p.x*vScale.x/12.4+seed),p.y*.5+.0625*floor(seed*11.));
     vec3 spines=texture2D(stacks,towerUV).rgb;
     float detail=max(.001,min(min(p.x,1.-p.x),min(p.y,1.-p.y)));
     float cavity=mix(.428,1.,smoothstep(0.,.091,detail));
     base=spines*1.409*cavity;
     metal=.071;rough=.491;
     float sunlit=.43+.57*smoothstep(.06,.93,abs(cos(vPos.y*.674+vPos.x*.71+vPos.z*.417+seed*5.)));
     base*=sunlit;
     emit=spines*vec3(.051,.046,.032)+vec3(1.,.41,.087)*pow(spines.r,4.)*1.12*sunlit;
   }else if(kind<2.5){
     base=vec3(.583,.278,.064)*(.54+noise*.672);metal=.84;rough=.34;
     emit=base*.043;
   }else if(kind<3.5){
     base=vec3(.146,.153,.137)*(.79+.48*noise);metal=.139;rough=.72;
   }else if(kind<4.5){
     vec3 c=vec3(4.73,1.84,.38)*flicker;
     emit=c*(.41+.88*abs(dot(N,V)));
     base=vec3(.082);
   }else if(kind<5.5){
     base=vec3(.119,.066,.038)*(.66+noise*.6);metal=.29;
     emit=vec3(.24,.082,.011)*glyph*(.72+.27*sin(uT*1.2+vPos.x+vPos.y*.74));
   }else if(kind<6.5){
     base=mix(vec3(.068,.04,.021),vec3(.273,.179,.089),abs(N.y)*.71+.23);metal=.28;
     base*=.64+.74*glyph;
   }else if(kind<7.5){
     base=vec3(.061,.032,.019)*(.64+noise);metal=.32;
   }else if(kind<8.5){
     emit=vec3(2.63,.968,.207)*flicker;
   }else if(kind<9.5){
     emit=vec3(.102,.469,.621)*flicker;
   }else if(kind<10.5){
     base=vec3(.718,.441,.192);
     emit=vec3(.831,.377,.076)*(.18+.669*pow(seed,4.))*(1.+.131*sin(uT*2.+vPos.y*7.));
     metal=.731;rough=.31;
   }else{
     float band=min(abs(.146-p.y),abs(.872-p.y));
     float line=min(abs(.479-p.y),abs(.66-p.y));
     float edge=1.-pow(abs(p.x-.5)*2.,1.887);
     float screenWidth=max(.018,fwidth(p.y)*.819);
     float trim=(1.-smoothstep(.008,screenWidth,min(band,line)))*(.018/screenWidth);
     float plate=step(.483,p.y)*(1.-step(.65,p.y));
     float v=fract(seed*17.78);
     base=mix(vec3(.218,.055,.017),vec3(.022,.054,.045),step(.77,v));
     base=mix(base,vec3(.082,.027,.009),step(.27,v)*step(v,.62));
     base*=.413+.739*seed;metal=.173;
     float mark=texture2D(script,(vec2(p.x,clamp((p.y-.49)*6.,0.,1.))+floor(seed*31.))/32.).r;
     trim+=plate*mark;
     base=mix(base,vec3(.726,.426,.112),trim*.69);
     base*=.217+.783*edge;
     emit=vec3(1.,.49,.135)*trim*(.085+step(.908,seed)*.62);
   }
   base*=.91+.146*seed;
   base*=1.+(glyph-.47)*.33;
   float sector=cos(vPos.x*.71+vPos.z*.534+vPos.y*.623);
   float k=mix(vPos.z,vPos.y,atrium);
   float floorH=sin((k+1.74)*.946)*.5+.5;
   vec3 up=mix(vec3(0.,0.,1.),vec3(0.,1.,0.),atrium);
   vec3 light=normalize(vec3(.31,.28,.61)+up*1.28);
   vec3 goldDir=normalize(vec3(-.51,.17,.87)-.27*vec3(local.x,k,local.y)*.274);
   vec3 rim=vec3(.184,.638,.857)*(.78+.39*sector);
   vec3 warm=vec3(2.069,.822,.218)*(.428+.57*floorH)*(.83+.12*sin(vPos.z*.62+vPos.x*.47));
   vec3 color=lightGGX(N,V,light,base,metal,rough)*rim
               +lightGGX(N,V,goldDir,base,metal,rough)*warm;
   color+=base*(.102+.085*dot(N,up))*vec3(1.3,.99,.812);
   color+=emit;
   color+=base*(1.-grow)*vec3(2.16,.86,.06);
   float fogDepth=smoothstep(0.,1.,(dist-3.8)/54.);
   float fog=mix(.001,.935,pow(fogDepth,.71));
   vec3 haze=vec3(.019,.097,.134)*(.397+.546*smoothstep(.05,1.,-.65*V.y-.31*V.z));
   haze*=.67+.44*smoothstep(-18.,10.,k);
   float cx=length(local);
   float shafts=.046*exp(-.041*cx*cx)+.009*max(.0,cos(vPos.x*.746-vPos.z*.312));
   haze+=vec3(.154,.612,.817)*shafts*4.;
   float fogGate=smoothstep(12.,19.3,uT);
   color=mix(color,haze,fog*fogGate);
   gl_FragColor=vec4(color,1.);
 }
`;
const M=()=>new T.Matrix4();
const trs=(x,y,z,q=new T.Quaternion(),w=1,h=1,d=1)=>M().compose(V(x,y,z),q,V(w,h,d));
const rotation=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));
const yAxis=V(0,1,0);
const orient=(m,x,y,z,ax=0,ay=0,az=0)=>m.clone().multiply(trs(x,y,z,rotation(ax,ay,az)));
function construction(p,delta=0){
 const first=p.z>9.4?11.43+(22.94-p.z)*.186:13.945+(9.4-p.z)*.145;
 const spread=p.z>5.63?.138*Math.abs(p.y+1.92)+.098*Math.abs(p.x):0;
 return Math.min(25.1,first)+.035*p.y+.0125*Math.abs(p.x)+spread+delta;
}
export class Vault {
 constructor(parent,material,quality) {
   this.p=parent;this.mat=material;this.quality=quality;this.rand=seed(8569);this.blocks=new Map();this.faces=[];this.lights=[];this.pieces=new Map();
 }
 piece(m,kind,x,y,z,w,h,d,q,offset=0,shape='box'){
   const matrix=m.clone().multiply(trs(x,y,z,q,w,h,d));
   const center=V().setFromMatrixPosition(matrix);
   // The outer shell goes up half a beat ahead of the nearer bridge details.
   const hall=center.z<9&&Math.abs(center.x)>5.6;
   const birth=construction(center,offset+(this.rand()-.5)*.428+(hall?-.796:0));
   const index=shape+':'+Math.floor((12-center.z)/13)+':'+Math.floor((center.y+13)/22);
   if(!this.blocks.has(index))this.blocks.set(index,{minZ:center.z,maxZ:center.z,shape,first:birth,items:[]});
   const batch=this.blocks.get(index);batch.first=Math.min(batch.first,birth);batch.minZ=Math.min(center.z,batch.minZ);batch.maxZ=Math.max(center.z,batch.maxZ);
   batch.items.push([matrix,kind,this.rand(),birth,0]);
   if(kind!==1&&kind!==4&&kind!==8&&kind!==9&&kind!==11&&shape==='box'&&(w*h>.082||w*d>.08||d*h>.082)){
     this.faces.push({matrix,kind,birth,w,h,d,area:2*(w*h+w*d+h*d)});
   }
   return matrix;
 }
 beam(m,k,p0,p1,d,w=d,offset=0){
   const a=V(...p0),b=V(...p1),dir=b.clone().sub(a);
   const q=new T.Quaternion().setFromUnitVectors(yAxis,dir.clone().normalize()),mid=a.addScaledVector(dir,.5);
   this.piece(m,k,mid.x,mid.y,mid.z,w,dir.length()+.008,d,q,offset);
 }
 arc(m,r,y,z,w,d,kind,segments=25){
   for(let i=0;i<segments;i++){
     const a=(i+.5)*PI/segments;
     this.piece(m,kind,r*Math.cos(a),y+r*Math.sin(a),z,2*r*Math.tan(PI/(segments*2))+.025,w,d,rotation(0,0,a-PI*.5));
   }
 }
 letters(m,x,y,z,size,angle=0,delay=.12){
   const alphabet='АБКЯРМЖSLNVER';
   const ch=alphabet[Math.floor(this.rand()*alphabet.length)];
   this.piece(m,10,x,y,z,size,size,size,rotation(0,0,angle),delay,'glyph'+ch);
 }
 inscription(m,z,radius=2.721){
   const space=.334,body=2.854;
   for(let i=0;i<26;i++){
      const rad=PI*(i+.5)/26;
      this.letters(m,Math.cos(rad)*radius,.061+Math.sin(rad)*radius,z,.247,rad-PI*.5,.063+.13*this.rand());
   }
   for(const side of [-1,1]){
     for(let i=0;i<9;i++)this.letters(m,side*radius,-body+i*space+.198,z,.232);
   }
 }
 spines(m,width,z){
   for(let row=0;row<8;row++){
     let x=-width*.5+.089;
     const shelfY=-2.71+.705*row;
     while(x<width*.5-.296){
       const w=.097+this.rand()**1.8*.174,h=.451+this.rand()*.216;
       const q=rotation(0,0,this.rand()<.119?.051:0);
       this.piece(m,11,x+w*.5,shelfY+h*.5,z+.021+.056*this.rand(),w-.007,h,.168,q,.432);
       x+=w;
     }
     this.piece(m,0,0,shelfY-.036,z+.018,width,.079,.264);
     this.piece(m,2,0,shelfY-.046,z+.139,width,.013,.042);
   }
 }
 post(m,x,y,z,h,scale=1){
   this.piece(m,5,x,y+h*.5,z,.345*scale,h,.31*scale);
   for(const side of [-1,1]){
     this.piece(m,2,x+side*.172*scale,y+h*.5,z+.161*scale,.048*scale,h,.043*scale);
   }
   for(const yy of [y+.14,y+h-.145]){
     this.piece(m,0,x,yy,z,.526*scale,.295,.485*scale);
     this.piece(m,2,x,yy+.108,z,.547*scale,.058,.513*scale);
   }
 }
 lamp(m,x,y,z,h,tilt=0,scale=1) {
   const frame=orient(m,x,y,z,0,0,tilt);
   const h0=-h;
   this.piece(frame,2,0,-.5*h,0,.023,h,.023);
   this.piece(frame,4,0,h0,0,.365*scale,.546*scale,.365*scale,undefined,.31,'orb');
   for(let side of [-1,1]){
     this.piece(frame,2,0,h0+.247*scale*side,0,.326*scale,.086*scale,.326*scale);
     this.piece(frame,7,0,h0+.308*scale*side,0,.189*scale,.057*scale,.189*scale);
     this.piece(frame,2,.146*scale*side,h0,0,.021*scale,.51*scale,.017*scale);
   }
   const pos=V(0,h0,0).applyMatrix4(frame);
   this.lights.push({pos,sc:scale,birth:construction(pos,.95)});
 }
 shelf(m,x,z,w,h=5.675){
   const sub=orient(m,x,-.11,z);
   this.piece(sub,1,0,0,0,w,h,.46,undefined,.38);
   this.piece(sub,7,0,-h*.5+.062,.09,w+.05,.143,.44);
   this.piece(sub,2,0,h*.5-.087,.205,w,.071,.228);
   for(let k=-1;k<=1;k+=2)this.post(sub,k*w*.5,-h*.5,.23,h,.86);
   const q=Math.max(1,Math.round(w/3.024));
   for(let i=1;i<q;i++){
     const dx=-w*.5+w*i/q;this.piece(sub,0,dx,0,.238,.17,h,.29);this.piece(sub,2,dx,0,.399,.064,h,.069);
   }
 }
 rail(m,x,y,z,len,scale=1) {
   this.piece(m,7,x,y+.487*scale,z,len,.053,.093);
   this.piece(m,2,x,y+.573*scale,z,len,.066,.076);
   this.piece(m,2,x,y+.153*scale,z,len,.037,.053);
   const n=Math.ceil(len/(.428*scale));
   for(let i=0;i<=n;i++){
     const off=-len/2+i*len/n;
     this.piece(m,i%4===0?2:0,x+off,y+.27*scale,z,.065,.563*scale,.064);
   }
 }
 wall(m,door,bay,level,far){
   const floor=-3.048;
   if(door){
     for(let side of [-1,1]){
       this.shelf(m,side*4.477,0,2.84);
       this.piece(m,3,side*4.49,floor,0,3.05,.45,2.47);
       this.piece(m,5,side*4.49,floor,1.26,3.13,.581,.403);
       this.piece(m,2,side*4.49,floor+.298,1.26,3.22,.067,.41);
       this.post(m,side*2.708,-2.99,.358,3.116,1.36);
       if(!far)this.rail(m,side*4.506,floor+.31,1.318,2.94);
     }
     this.arc(m,2.749,.067,.351,.498,.913,5,far?13:24);
     this.arc(m,2.523,.06,.84,.076,.126,2,far?14:24);
     this.arc(m,2.979,.06,.866,.095,.14,2,far?13:24);
     this.piece(m,0,0,3.194,.317,12.03,.481,1.52);
     this.piece(m,2,0,3.04,.967,12,.071,.144);
     this.piece(m,3,0,floor,.201,5.94,.383,2.51);
     if(!far)for(const side of [-1,1])this.lamp(m,side*2.93,2.97,1.29,2.053+.59*this.rand(),.056*side,.954);
   }else{
     this.shelf(m,0,0,11.91);
     this.piece(m,0,0,floor,.57,12.03,.506,2.327);
     this.piece(m,5,0,floor-.121,1.69,10.571,.524,.241);
     this.piece(m,2,0,floor+.219,1.765,10.423,.074,.206);
     this.piece(m,2,0,floor-.338,1.768,10.417,.042,.169);
     if(!far)this.rail(m,0,floor+.203,1.764,10.438);
     if(!far)for(const x of [-3,3])this.lamp(m,x,3,1.527,1.514+1.339*this.rand(),.176*Math.sin(bay+level),.861+this.rand()*.423);
   }
 }
 flight(m,steps,w,run,rise,rail=true) {
   for(let i=0;i<steps;i++){
     const z=-run*i,y=rise*i;
     this.piece(m,6,0,y,z,w,Math.abs(rise)+.138,run+.024);
     this.piece(m,2,0,y+Math.abs(rise)*.5+.063,z+run*.5,w+.031,.031,.052);
     if(i%3===0&&rail)for(const sign of [-1,1]){
       this.piece(m,2,sign*(w*.5-.047),y+.622,z,.052,.992,.057);
       this.piece(m,8,sign*(w*.5-.047),y+1.123,z,.067,.067,.067);
     }
   }
   for(let sign of [-1,1]){
     const x=sign*(w*.5-.05),y=(steps-1)*rise,z=-(steps-1)*run;
     this.beam(m,5,[x,-.24,.13],[x,y-.24,z-.13],.342,.172);
     if(rail)for(const ky of [.598,1.083])this.beam(m,2,[x,ky,0],[x,y+ky,z],.048);
   }
 }
 spiral(m,r,angle,y,steps=61,dir=1){
   const stepA=dir*.412/r,dy=.166;let last;
   for(let i=0;i<steps;i++){
     const a=angle+i*stepA,ht=y+i*dy;
     const s=Math.sin(a),c=Math.cos(a);
     const block=orient(m,r*s,ht,r*c,0,a,0);
     this.piece(block,6,0,0,0,.492,.179,1.387);
     this.piece(block,2,0,.089,-.654,.432,.038,.098);
     const x=(r-.634)*s,z=(r-.634)*c;
     if(i%2===0){
       this.piece(m,2,x,ht+.511,z,.053,.872,.05);
       if(last){
         this.beam(m,2,[x,ht+.914,z],[last[0],last[1]+.914,last[2]],.054);
         this.beam(m,0,[x,ht-.226,z],[last[0],last[1]-.226,last[2]],.29,.127);
       }
       last=[x,ht,z];
     }
   }
 }
 generate(){
   const base=M();
   this.flight(orient(base,0,-8.278,22.43),33,4.26,.355,.158);
   for(let i=0;i<33;i++){
     for(let j=-10;j<=10;j++){
       this.letters(base,j*.187,-8.278+i*.158-.004,22.628-i*.355,.127,0,.018);
     }
   }
   const entrance=orient(base,0,0,FRONT);
   this.arc(entrance,2.731,.062,1.113,.487,.445,7,34);
   this.arc(entrance,2.458,.062,1.341,.072,.126,2,34);
   this.arc(entrance,2.983,.062,1.341,.078,.111,2,34);
   this.inscription(entrance,1.368);
   for(const k of [-1,1]){
     this.piece(entrance,7,2.721*k,-1.556,1.124,.459,3.277,.417);
     for(const side of [-1,1]){
       this.piece(entrance,2,2.721*k+side*.226,-1.556,1.323,.053,3.278,.061);
       this.piece(entrance,2,2.721*k+side*.246,-1.119,1.353,.053,1.097,.061);
     }
     this.post(entrance,k*3.356,-4.243,1.011,7.91,1.585);
     this.piece(entrance,2,k*3.353,3.639,1.026,.33,.33,.33,rotation(.71,0,.61));
     this.piece(entrance,8,k*3.353,3.761,1.026,.226,.409,.226,undefined,.5,'orb');
   }
   for(const h of [-1,1]){
     this.post(base,h*2.84,-4.65,10.581,4.816,1.97);
     this.lamp(base,h*2.738,2.73,11.87,2.041,.208*h,1.298);
   }
   // A horizontal sequence of hexagonal atria. Local vertical axes differ by 90° and 180°.
   const rolls=[0,PI/2,PI*1.5];
   for(let room=0;room<3;room++){
     const key=orient(base,0,0,-FRONT*room*2,0,0,rolls[room]);
     const levels=this.quality==='low'?2:3;
     for(let l=-levels;l<=levels;l++){
       for(let j=0;j<6;j++){
         const a=j*PI/3;
         const wall=orient(key,-FRONT*Math.sin(a),l*6.368,-FRONT*Math.cos(a),0,a);
         this.wall(wall,j%3===0,j,l,Math.abs(l)>1);
         if(l===0&&j===0)this.inscription(wall,.884);
         if(l===0&&j%3!==0&&(this.quality!=='low'||j===1||j===5))this.spines(wall,11.912,.283);
       }
     }
     this.spiral(key,5.39+.174*room,1.307+room,-7.42,92,room===1?-1:1);
     this.spiral(orient(key,0,0,0,0,0,PI/2),7.164,.212+room,-7.84,79,-1);
     this.flight(orient(key,-8.39,-4.81,-2.85,0,-1.636,.033),37,1.773,.422,.159);
     this.flight(orient(key,6.39,4.7,1.87,0,1.77,-.018),34,1.602,.401,.127);
     this.flight(orient(key,3.821,-7.166,.917,0,PI*.5,PI*.5),24,1.32,.391,.171);
     this.flight(orient(key,-5.14,1.85,4.49,0,-.036,.533),21,1.54,.422,.135);
     this.lamp(key,-3.326,7.524,2.156,6.373,.04,1.42);
     this.lamp(key,3.68,7.553,-3.265,5.301,-.19,1.713);
     this.lamp(orient(key,0,0,0,0,0,PI/2),1.137,8.375,3.553,4.85,.153,1.329);
   }
   const shaft=orient(base,0,0,-72.5,PI/2,0,0);
   for(let level=-9;level<=2;level++){
     for(let j=0;j<6;j++){
       const a=j*PI/3;
       const wall=orient(shaft,-FRONT*Math.sin(a),level*6.368,-FRONT*Math.cos(a),0,a);
       this.wall(wall,(j+level)%3===0,j,level,level< -3);
       if(j%2===0)this.flight(orient(wall,-4.56,-2.739,1.85,0,-1.722,.01),20,1.429,.387,.172);
     }
     if(level>-6){
       this.spiral(orient(shaft,0,6.368*level,0),5.12,level*3.147,-2.73,41,1);
       this.spiral(orient(shaft,0,6.368*level,0),7.17,PI-level*3.147,-2.73,41,-1);
     }
   }
   for(const b of this.blocks.values()){
     let geometry;
     if(b.shape.startsWith('glyph')){
       if(!this.pieces.has(b.shape))this.pieces.set(b.shape,glyph(b.shape.slice(5),.14));
       geometry=this.pieces.get(b.shape).clone();
     }else{
       geometry=b.shape==='box'?new T.BoxGeometry(1,1,1):new T.SphereGeometry(.5,8,6);
     }
     const instances=new T.InstancedMesh(geometry,this.mat,b.items.length),data=new Float32Array(b.items.length*4);
     b.items.forEach(([m,k,r,birth,param],i)=>{instances.setMatrixAt(i,m);data.set([k,r,birth,param],4*i)});
     geometry.setAttribute('category',new T.InstancedBufferAttribute(data,4));
     this.p.add(instances);b.mesh=instances;instances.computeBoundingSphere();delete b.items;
   }
 }
}
function lights(parent,arr){
 const map=haloTexture(),pos=[],states=[];
 for(const {pos:p,sc,birth} of arr){pos.push(...p.toArray());states.push(sc,birth)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('info',new T.Float32BufferAttribute(states,2));
 const mat=new T.ShaderMaterial({uniforms:{uT:filmTime,flare:U(map),uH:U(720)},blending:T.AdditiveBlending,transparent:true,depthWrite:false,
   vertexShader:`attribute vec2 info;uniform float uT,uH;varying float strength;
    void main(){
     vec4 mv=modelViewMatrix*vec4(position,1.);mv.z+=.041;
     float fade=smoothstep(info.y,info.y+.41,uT);
     strength=fade*.48*smoothstep(-6.,-.2,mv.z);
     gl_PointSize=clamp(uH*.268*info.x/max(.1,-mv.z),1.,310.);
     gl_Position=projectionMatrix*mv;
    }`,fragmentShader:`uniform sampler2D flare;varying float strength;void main(){gl_FragColor=vec4(1.,.428,.092,strength*texture2D(flare,gl_PointCoord).a);}`});
 const obj=new T.Points(geo,mat);obj.frustumCulled=false;parent.add(obj);return mat;
}
export function archive(parent,art,quality){
 const eye=V();
 const mat=new T.ShaderMaterial({uniforms:{uT:filmTime,uEye:U(eye),stacks:U(shelfAtlas()),script:U(art.alphabet),grain:U(art.worn)},vertexShader:archVS,fragmentShader:archFS});
 const library=new Vault(parent,mat,quality);library.generate();
 const lamps=lights(parent,library.lights);
 parent.scale.setScalar(S);parent.position.set(0,H,-FRONT*S);
 function tick(t,cam,res){
   parent.visible=t>10.61&&t<47.96;
   if(!parent.visible)return;
   lamps.uniforms.uH.value=res.y;
   eye.copy(cam.position).sub(parent.position).multiplyScalar(1/S);
   for(const b of library.blocks.values())b.mesh.visible=(b.maxZ>=eye.z-(quality==='low'?47:65)&&b.minZ<eye.z+1.98&&b.first<t);
 }
 return {tick,faces:library.faces};
}
