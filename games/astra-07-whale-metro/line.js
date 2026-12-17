import * as T from 'three';
import {Batch,grid,surf,common,shader,surfaceVary,surfaceVertex} from './kit.js';
import {rail,FRONT,seed} from './motion.js';
const outsideF=common+surfaceVary+`
void main(){
 vec3 V=normalize(cameraPosition-P),n=normalize(N);
 if(!gl_FrontFacing)n=-n;
 vec3 l=normalize(vec3(-.86,.58,-.69));
 float key=sat(dot(l,n)),rim=pow(1.-sat(dot(n,V)),3.);
 vec3 c=C*(vec3(.11,.18,.31)*(.79+n.y*.31)+vec3(.57,.82,1.26)*key)
    +vec3(.13,.25,.43)*(rim*.55+.19*sat(n.y))*M.y;
 c+=C*M.z;
 float distanceToView=length(cameraPosition-P);
 if(t<35.7){
   float damp=1.-smoothstep(30.,35.7,t);
   float mist=smoothstep(13.,68.,distanceToView)*damp;
   c=mix(c*.28+.72*c*(1.-damp),vec3(.019,.067,.088),mist);
 }
 float f=1.-exp(-.00074*distanceToView);
 vec3 sky=mix(vec3(.029,.077,.126),vec3(.41,.66,.97),smoothstep(689.,2500.,distanceToView));
 gl_FragColor=vec4(mix(c,sky,f),1.);
}`;
const iron=surf(0x606769,.39,.78),dark=surf(0x131b1f),car=surf(0x16525d,.36,.24),line=surf(0xf1dfbb,.32,.1),roof=surf(0x8a9b9c,.41,.38);
const light=surf(0xffac52,.37,.02,3.3),head=surf(0xffebc1,.32,.13,8.24),tail=surf(0xff3c1f,.3,.01,3);
function coach(first,last,r){
  const B=new Batch();
  B.box(0,.904,0,2.795,2.91,21.05,car,.142);
  B.box(0,2.31,0,2.794,.57,21.013,roof,.258);
  B.box(0,-.412,0,2.51,.31,21.26,iron,.09);
  B.box(0,-.416,0,.36,.25,21.77,dark);
  for(const s of [-1,1]){
    B.box(s*1.401,.684,0,.055,.097,20.972,line);
    B.box(s*1.40,.106,0,.044,.038,20.978,iron);
    for(let j=0;j<20;j++){
      const z=-9.51+j;
      B.box(s*1.397,1.492,z,.043,.972,.917,dark,.021);
      B.box(s*1.428,1.496,z,.029,.842,.786,r()>.076?light:dark,.014);
      B.box(s*1.446,1.708,z,.019,.029,.796,iron);
      if(j%5===0||j%5===4)B.box(s*1.446,1.501,z-.219,.019,.824,.027,iron);
      if(j%5===2||j%5===3){
        B.box(s*1.454,1.268,z,.023,1.558,.041,iron);
        B.box(s*1.433,.466,z,.036,.754,.75,car);
      }
    }
    for(const a of [-1,1]){
      B.box(0,-.572,a*7.12,2.28,.371,2.698,iron);
      for(const k of [-1,1])B.rod([s*.791,-.546,7.12*a+k*.89],[s*1.09,-.546,7.12*a+k*.89],.328,dark,10);
    }
  }
  for(let j=0;j<9;j++)B.box(0,2.619,-8.4+2.1*j,.59,.131,1.014,iron,.047);
  if(first||last){
    const s=first?-1:1;
    B.box(0,1.494,10.544*s,2.63,1.493,.088,dark,.042);
    B.box(0,1.504,10.589*s,2.394,1.15,.042,surf(0x416571,.22,.52),.021);
    B.box(0,1.504,10.622*s,.067,1.15,.026,iron);
    B.box(0,.008,10.592*s,.374,.211,.364,dark);
    for(const p of [-1,1]){
      B.rod([1.07*p,1.029,10.62*s],[.49*p,1.672,10.647*s],.018,dark,7);
      B.rod([.248*p,1.58,10.63*s],[.835*p,1.786,10.653*s],.025,dark,7);
      B.box(1.171*p,.699,10.614*s,.204,.173,.028,tail);
    }
    B.box(0,2.179,10.632*s,.976,.148,.024,light);
    B.box(0,.582,10.552*s,2.608,.128,.031,line);
    for(let k=0;k<4;k++)B.rod([(k-1.5)*.476,.184,10.568*s],[(k-1.5)*.476,.184,10.69*s],.184,first?head:tail,12);
  }
  return B.geometry();
}
const wayV=common+surfaceVary+`
attribute vec3 ink;attribute vec4 response;
void main(){
 P=position;N=normal;C=ink;M=response;st=uv;
 float dist=max(-position.z-95.,0.);
 if(response.w>.5&&response.w<1.5){
   P.z+=mod(scroll,1.28);
   dist=max(-P.z-95.,0.);
 }
 P.x-=1.386*(dist-153.*tanh(dist/153.));
 P.y+=.169*(dist-135.*tanh(dist/135.));
 float bend=smoothstep(860.,2150.,dist);
 P.x-=454.*bend;
 P.y+=223.*bend;
 float distanceToView=length(cameraPosition-P);
 if(response.w>2.5){
   P.y-=(uv.y-.5)*.00231*distanceToView;
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const beamV=common+surfaceVary+`
void main(){
 st=uv;
 vec3 b=position;
 float D=length(b-cameraPosition);
 vec2 dir=normalize(cameraPosition.zx-b.zx)*vec2(1.,-1.);
 b.xz+=dir*(uv.x-.5)*(.92+.00327*D);
 P=b;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const beamF=common+surfaceVary+`
void main(){
 float fade=smoothstep(32.1,35.5,t)*(1.-smoothstep(430.,1130.,-P.z));
 fade*=(1.-smoothstep(.08,.95,st.y))*smoothstep(.0,.02,st.y);
 float core=exp(-11.3*abs(st.x-.5))+.18*exp(-4.2*abs(st.x-.5));
 float ring=exp(-.016*abs(P.y+21.))*smoothstep(.03,.09,st.y);
 float line=.83+.17*cos(t*1.38+.07*P.y);
 gl_FragColor=vec4(vec3(.31,.656,1.)*(line+.41*ring),fade*core*.91);
}`;
export function makeTrain(U,scene){
  const r=seed(3294),mat=shader(U,surfaceVertex,outsideF);
  const set=new T.Group();scene.add(set);
  const coaches=[];
  const middle=coach(false,false,r);
  for(let i=0;i<7;i++){
    const g=i===0||i===6?coach(i===0,i===6,r):middle;
    const obj=new T.Mesh(g,mat);coaches.push(obj);set.add(obj);
  }
  const B=new Batch();
  for(const s of [-1,1]){
    B.append(grid(370,3,(u,v,i,j)=>[s*(j<2?.692:.846),j===0||j===3?-1.035:-.86,120-2390*u]),iron);
    B.append(grid(570,1,(u,v)=>[s*(.702+.126*v),-.848,120-2390*u]),surf(0xacddff,.24,.8,1.23));
    B.append(grid(570,1,(u,v)=>[s*1.193,-.92-(.25+.56*u)*v,120-2390*u]),surf(0x8ebeff,.26,.8,1.03,3));
  }
  for(let i=0;i<451;i++){
    const z=40-1.28*i;
    B.box(0,-1.06,z,2.54,.13,.24,surf(0x55535a,.62,.14,0,1));
  }
  const lights=new Batch();
  for(let i=0;i<46;i++){
    const z=-21-i*21;
    B.box(0,-1.435,z,3.093,.374,.411,iron);
    const p=rail(z);
    lights.append(grid(1,8,(u,v)=>[p.x,p.y-.51-228*v,z]),iron);
  }
  const pillars=lights.mesh(shader(U,beamV,beamF,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true}),scene);
  pillars.frustumCulled=false;pillars.renderOrder=7;
  const tracks=B.mesh(shader(U,wayV,outsideF),scene);tracks.frustumCulled=false;
  return {update({t,lead}){
    set.visible=t>34.3;tracks.visible=t>24;pillars.visible=t>32.1;
    if(!set.visible)return;
    let z=FRONT+10.67-lead;
    for(const car of coaches){
      const p=rail(z),a=rail(z+3),b=rail(z-3);
      const delta=a.sub(b);
      car.position.copy(p);car.position.y+=.86;
      car.rotation.order='YXZ';
      car.rotation.y=Math.atan2(delta.x,6);
      car.rotation.x=-Math.atan2(delta.y,Math.hypot(delta.x,6));
      z+=21.73/(delta.length()/6);
    }
  }};
}
