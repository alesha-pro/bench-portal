import * as T from 'three';
import {Batch,TAU,grid,surf,shader,common,surfaceVary} from './kit.js';
import {seed,spline,ease,clamp,mix} from './motion.js';
// Body stations: longitudinal distance, half beam, lip height, crown and belly.
const sections=[
 [0,.16,-1.47,-1.08,-1.86],[1,6.1,-1.49,.18,-5],[4,11.8,-1.38,2.5,-8.4],
 [9,15,-1.37,5.4,-12.1],[18,18.1,-1.02,10.5,-15.6],[32,21.7,.2,15.9,-19.2],
 [49,23.4,1.51,20.7,-21.1],[60,23.7,1.98,22.9,-22],[78,22.5,2.23,23.5,-20.9],
 [97,20.3,2.26,21,-18.5],[116,16.9,2.18,18.4,-14.8],[137,12.5,1.77,14.08,-10.9],
 [157,8.3,.25,9.9,-8.7],[179,4.96,-.35,6.19,-6.91],[191,4.71,.32,4.03,-3.8],
 [197,5.34,.46,2.41,-2.27],[201,2.99,.8,1.36,-.35],[202,.01,.9,.95,.8]
];
function bodyPoint(u,z,up){
  const [width,lip,top,belly]=spline(sections,z);
  const theta=(u-.5)*Math.PI, c=Math.cos(theta), s=Math.sin(theta);
  let pleat=0;
  if(!up)pleat=(.08*Math.cos(87*theta)+.19*Math.cos(44*theta))*ease(4,22,z)*(1-ease(74,114,z));
  const edge=up?lip+1.4*(1-ease(10,54,z)):lip;
  return [(width+pleat)*s,edge+(up?top-edge:belly-edge)*c+pleat*c,z];
}
const fishV=common+surfaceVary+`
attribute vec3 ink;attribute vec4 response;
varying vec3 L;
uniform mat4 spine[22];
vec3 hinge(vec3 p){
  float u=clamp(p.z*.095,0.,20.99);
  int i=int(floor(u));
  vec3 a=(spine[i]*vec4(p,1.)).xyz;
  vec3 b=(spine[i+1]*vec4(p,1.)).xyz;
  return mix(a,b,fract(u));
}
void main(){
 st=uv;M=response;C=ink;
 vec3 p=position;L=p;
 float k=floor(M.w+.5);
 if(k==1.||k==3.||k==4.||k==7.)p.y+=jaw*13.2*(1.-smoothstep(0.,55.,p.z));
 if(k==5.){
   float f=smoothstep(19.,70.,abs(p.x));
   p.y+=sin(t*.79+sign(p.x)*.71+f*1.7)*13.*f;
 }
 if(k==6.)p.y+=sin(t*.7+abs(p.x)*.09)*abs(p.x)*.19;
 P=hinge(p)+vec3(0.,0.,nose);
 N=normal;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const fishF=common+surfaceVary+`
varying vec3 L;
void main(){
 float k=floor(M.w+.5);
 vec3 V=normalize(cameraPosition-P);
 vec3 n=normalize(N);
 vec3 geom=normalize(cross(dFdx(P),dFdy(P)));
 if(dot(n,V)<0.)n=-n;
 n=normalize(mix(n,geom,.28));
 vec2 uv=vec2(L.z*.032+L.x*.021,L.y*.074+L.x*.049);
 vec4 f=texture2D(grainMap,uv), g=texture2D(grainMap,uv*3.6);
 n=normalize(n+.164*vec3(f.gb-.5,g.b-.5));
 float ndv=sat(dot(n,V));
 float rim=pow(1.-ndv,3.);
 vec3 outgoing=normalize(vec3(-.825,.279,-.542));
 float nl=dot(n,outgoing);
 float light=sat(.33+.67*nl);
 float inter=1.-smoothstep(80.,125.,L.z);
 vec3 skin=C;
 if(k==2.){
   float stripe=pow(sat(.5+.5*cos(st.x*138.3+1.4*f.r)),7.);
   float white=smoothstep(.033,.27,sin(3.14159*st.x)-.14*(g.r-.51))*inter;
   skin=mix(skin,vec3(.47,.48,.44)*(.84-.62*stripe),white);
 }
 if(k==5.)skin=mix(skin,vec3(.49,.63,.66),smoothstep(31.,64.,abs(L.x))*smoothstep(.17,.54,f.r));
 float freckle=smoothstep(.64,.84,g.r)*smoothstep(.58,.81,f.r);
 float scratch=pow(sat(1.-34.*abs(n2(uv*vec2(.21,1.3))-.514)),4.)*smoothstep(.438,.8,g.r);
 skin*=.47+.94*f.r+.43*(g.r-.5);
 skin+=freckle*.24+scratch*.063;
 float shine=pow(sat(dot(n,normalize(outgoing+V))),41.);
 vec3 refl=reflect(-V,n);
 vec3 key=vec3(.23,.51,.93)*(.065+1.17*light)+vec3(.124,.221,.324)*sat(n.y)+vec3(.057,.057,.069);
 vec3 c=skin*key+vec3(.31,.71,1.26)*(.26*rim+.64*shine+.022*sat(refl.y));
 c+=vec3(.68,.84,1.)*pow(sat(.6*nl+.4*rim),4.)*.76;
 if(k==3.||k==8.)c=skin*(.061+.13*light)+vec3(.034,.049,.084)*rim;
 if(k==7.)c=C*(.49+.53*ndv);
 float D=length(P-cameraPosition);
 float fog=1.-exp(-D*.00076);
 c=mix(c,vec3(.021,.053,.117),fog);
 gl_FragColor=vec4(c,1.);
}`;
export function makeWhale(U,scene){
  const B=new Batch(),r=seed(421);
  const surface=(color,tag)=>surf(color,.27,.1,0,tag);
  const top=surface(0x34434b,1),bottom=surface(0x24323a,2),lining=surface(0x894a47,3),pearl=surface(0x776d5e,4),fin=surface(0x34434a,5),fluke=surface(0x303f4d,6);
  B.append(grid(124,161,(u,v)=>bodyPoint(u,202*v,true)),top);
  B.append(grid(164,161,(u,v)=>bodyPoint(u,202*v,false)),bottom);
  for(const upper of [true,false]){
    B.append(grid(44,45,(u,v)=>{
      const z=56*v;const [w,lip,crown]=spline(sections,z);
      const edge=lip+(upper?1.4*(1-ease(10,54,z)):0);
      return [(u*2-1)*w,edge+(upper?Math.max(0,crown-edge)*.42:-3.7)*Math.sin(u*Math.PI)*ease(0,18,z),z];
    }),upper?lining:surface(0x824042,8));
  }
  for(const s of [-1,1]){
    const coords=[];
    for(let z=1;z<57;z+=2){const [w,y]=spline(sections,z);coords.push([s*w,y+.35,z]);}
    B.tube(coords,.59,surface(0x6e7374,2),52,10);
    for(let i=0;i<42;i++){
      const u=i<18?.5+s*.408:.5+s*(i<31?.20:.035),z=3+r()*38,[x,y]=bodyPoint(u+r()*.05-.025,z,true);
      const size=.24+r()*.74;
      B.ellipsoid(x,y,z,size*.95,size*.92,size*1.26,surface(0x485457,1),null,9);
      if(r()>.4){
        B.ellipsoid(x,y+size*.82,z,size*.39,size*.25,size*.43,pearl,null,8);
        B.ellipsoid(x,y+size*1.02,z,size*.21,size*.081,size*.19,surface(0x191f1b,4),null,7);
      }
    }
    for(let j=0;j<13;j++){
      const z=52+r()*67,u=.5+s*(.23+r()*.179),len=3+r()*11;
      const path=Array.from({length:6},(_,i)=>{const [x,y,h]=bodyPoint(u+.005*s*i,z+len*i/5,true);return [x+s*.031,y+.041,h];});
      B.tube(path,.047+r()*.048,surface(0x8f9a93,1),10,5);
    }
    B.ellipsoid(23.22*s,3.23,51.2,1.24,2.23,3.38,surface(0x293b3d,1),null,22);
    B.ellipsoid(24.16*s,3.45,50.86,.49,1.02,1.79,surface(0x090e0e,7),null,20);
    B.ellipsoid(24.57*s,3.47,50.64,.21,.68,.74,surface(0xe19b42,7),null,18);
    B.ellipsoid(24.74*s,3.48,50.61,.18,.51,.38,surface(0x060f11,7),null,16);
    B.ellipsoid(24.859*s,3.67,50.57,.094,.142,.174,surface(0xfdfcea,7),null,10);
    B.append(grid(30,52,(u,f)=>{
      const rad=(1.-f)**.72*(.92+.46*Math.sin(.1+3.14*f));
      const x=17.8+48*f+4.83*Math.sin(f*3.1);
      const y=-3.35-22.16*f-6*Math.sin(f*3.6);
      const z=62.4+36*f+14.5*f*f;
      return [s*x,y+rad*(2.25*Math.sin(u*TAU)+.51*Math.cos(u*TAU)),z+(10.2+Math.sin(f*68.)*.77)*rad*Math.cos(u*TAU)];
    }),fin);
    B.append(grid(30,48,(u,f)=>{
      const y=.28+f*f*10.4;
      const z=198.8+17.6*f*f;
      const width=(1-f)**.61*(5.6+7*Math.sin(Math.PI*f));
      return [s*(f*43.2),y+2.91*Math.sin(TAU*u)*(1-f),z+(width+.28*Math.sin(51*f))*Math.cos(TAU*u)];
    }),fluke);
  }
  B.append(grid(24,26,(u,f)=>{
    const w=(1-f)**1.51;
    return [w*3.2*Math.sin(TAU*u),12.56+8.6*f,126+16.2*f+w*(18.2*Math.cos(TAU*u)+5.6*Math.sin(f*3.14))];
  }),bottom);
  const spine=Array.from({length:22},()=>new T.Matrix4());U.spine={value:spine};
  const ob=B.mesh(shader(U,fishV,fishF),scene);ob.frustumCulled=false;
  function update({t}){
    ob.visible=t>35.35;
    if(!ob.visible)return;
    const origin=new T.Vector3(0,0,0),v=new T.Vector3(),m=new T.Matrix4();
    for(let i=0;i<22;i++){
      const z=i/.095;
      const k=ease(50,187,z);
      const pitch=k*(.51*Math.sin(.913*t-.019*z)+.023);
      const yaw=k*.18*Math.cos(t*.67-.016*z);
      m.makeRotationFromEuler(new T.Euler(pitch,yaw,k*.071*Math.cos(t*.69)));
      spine[i].copy(m);spine[i].setPosition(v.set(0,0,-z).applyMatrix4(m).add(origin));
      origin.add(v.set(0,0,1/.095).applyMatrix4(m));
    }
  }
  return {ob,update};
}
