import * as T from './vendor/three.module.js';
import {base,seed} from './timeline.js';
import {air,fall} from './matter.js';

// Lofted hover taxi, powered cowlings, segmented glazing and paired tail runners.
// Station format: longitudinal axis, half beam, keel, shoulder, roof.
function skimmer(){
 const pos=[],tag=[];
 function tri(a,b,c,k){pos.push(...a,...b,...c);tag.push(k,k,k);}
 function quad(a,b,c,d,k){tri(a,b,c,k);tri(a,c,d,k);}
 function loft(rows,mat,sx=0){
  let old;
  for(let [z,w,y,m,h] of rows){
   let pts=[[.67*w+sx,y,z],[w+sx,m,z],[.87*w+sx,h,z],[-.87*w+sx,h,z],[-w+sx,m,z],[-.67*w+sx,y,z]];
   if(old)for(let i=0;i<6;i++){let j=(i+1)%6;quad(old[i],old[j],pts[j],pts[i],mat);}
   else for(let j=2;j<6;j++)tri(pts[0],pts[j],pts[j-1],mat);
   old=pts;
  }
  for(let j=2;j<6;j++)tri(old[0],old[j-1],old[j],mat);
 }
 function pod(x,y,z,w,h,d,m){
  loft([[z-d/2,w/2,y-h*.5,y,y+h*.5],[z+d/2,w/2,y-h*.5,y,y+h*.5]],m,x);
 }
 loft([[-2.44,.83,-.21,.018,.32],[-2.12,1.07,-.27,0,.36],[-.83,1.05,-.32,0,.35],[.64,.98,-.32,.07,.29],[1.88,.99,-.24,.04,.16],[2.32,.78,-.16,.027,.105]],0);
 loft([[-1.44,.9,.28,.32,.4],[-.73,.82,.31,.61,.78],[.25,.76,.27,.57,.73],[1.31,.87,.22,.28,.3]],1);
 pod(0,.747,-.24,1.32,.073,1.15,0);pod(.28,.836,-.21,.42,.128,.28,3);
 pod(0,-.05,-2.445,1.63,.11,.036,4);
 pod(0,.07,2.337,1.09,.147,.01,1);
 for(let k of [-1,1]){
   pod(.7*k,.12,2.265,.43,.125,.118,2);
   pod(.79*k,-.019,2.287,.14,.072,.115,2);
   pod(.78*k,.17,-2.44,.44,.117,.17,4);
   for(let j of [-1,1]){
     pod(1.03*k,-.089,1.46*j,.332,.45,1.038,0);
     pod(1.03*k,-.325,1.46*j,.26,.087,.86,2);
     pod(.78*k,-.34,1.46*j,.58,.16,.52,1);
   }
   pod(1.005*k,.113,0,.051,.065,3.5,3);
   pod(.89*k,.34,.54,.3,.078,.12,0);
   pod(.84*k,.475,-.44,.044,.34,.055,0);
 }
 const g=new T.InstancedBufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('slot',new T.Float32BufferAttribute(tag,1));
 g.computeVertexNormals();return g;
}

const trajectory=`
attribute vec4 lane,pace;
vec3 flight(float tm,vec3 v){
 float id=pace.z;
 float flightTime=min(tm,14.+id*2.);
 float q=smoothstep(11.9+id*4.,24.+id*5.,tm);
 vec3 p=lane.xyz+vec3(pace.x,.0,pace.y)*flightTime;
 p.y+=.102*sin(tm*2.2+id*31.);
 if(pace.x==0.){
    p.x+=.30*sin(tm*.94+id*26.);
    p.y+=.72*cos(tm*.4+id*2.);
 }else{
    p.y+=sin(tm*.67+id*59.)*.45;
 }
 v.xz=rot(lane.w)*v.xz;
 v.xy=rot(.055*sin(tm*3.9+id*11.)+q*(id*26.-13.))*v.xy;
 v.yz=rot(.029*cos(tm*2.+id*45.)+q*(id*15.-11.))*v.yz;
 if(q>0.){
   p+=vec3(14.*sin(id*45.+q*6.),97.+id*45.,-66.)*sin(q*1.57);
   p=turn(p,q,vec4(p.x,p.z,51.,id));
 }
 return p+v*(1.-q*q)*pace.w;
}
`;
const hullVertex=fall+trajectory+`
attribute float slot;
varying float section,finish;
varying vec3 wp;
void main(){
 wp=flight(phase,position);
 section=slot;finish=pace.z;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
const hullFragment=air+`
varying float section,finish;
varying vec3 wp;
uniform samplerCube envLight;
void main(){
 float k=floor(section+.5);
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 vec3 V=normalize(cameraPosition-wp),refl=reflect(-V,n);
 vec3 colour=pal(finish);
 vec3 ink=textureLod(envLight,refl,2.).rgb;
 vec3 c=.14*ink+.006;
 if(k==0.)c=ink*.32+colour*(.017+.127*max(0.,n.y));
 if(k==2.)c=vec3(3.5,5.7,8.);
 if(k==3.)c=colour*2.82;
 if(k==4.)c=vec3(4.8,.066,.008);
 c+=pow(1.-abs(dot(n,V)),3.)*vec3(.09,.24,.41);
 gl_FragColor=vec4(atmosphereAt(wp,c),1.);
}`;
const tailVertex=fall+trajectory+`
varying vec4 light;
void main(){
 float u=position.x;
 vec3 p=flight(phase-u*.51,vec3(.76*position.z,.12,-2.41));
 vec3 q=flight(phase-u*.51-.013,vec3(.76*position.z,.12,-2.41));
 vec4 eye=viewMatrix*vec4(p,1.);
 vec3 d=mat3(viewMatrix)*(q-p);
 eye.xy+=normalize(vec2(-d.y,d.x)+vec2(.00001))*position.y*(.07+.03*u);
 gl_Position=projectionMatrix*eye;
 light=vec4(mix(vec3(1.,.074,.032),vec3(.088,.71,1.),step(.51,pace.z)),(1.-u)*(1.-u)*.87*(1.-smoothstep(19.,26.,phase)));
}`;
const tailFragment=`varying vec4 light;void main(){gl_FragColor=light;}`;
function traces(){
 const g=new T.InstancedBufferGeometry(),pos=[],index=[];
 for(let side of [-1,1])for(let i=0;i<=12;i++){
  let k=pos.length/3;
  pos.push(i/12,-1,side,i/12,1,side);
  if(i)index.push(k-2,k-1,k,k-1,k,k+1);
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);return g;
}
export function transit(scene,u){
 const lanes=[],paces=[];
 const rnd=seed(668);
 function car(x,y,z,vx,vz,s=.88){
    lanes.push(x,y,z,Math.atan2(-vx,vz));paces.push(vx,vz,rnd(),s);
 }
 car(-1.91,4.1,54,0,-10.2,.79);
 car(1.95,4.74,-19,0,11.4,.83);
 car(2.41,5.33,-92,0,13.4,.71);
 car(-2.17,3.86,82,0,-9.45,.86);
 car(1.69,5.01,-107,0,9.52,.84);
 car(-1.93,3.54,131,0,-10.12,.69);
 for(let i=0;i<13;i++){
    let z=-71-i*14.,dir=i%2?-1:1;
    car(-dir*rnd(100,290),rnd(21.,91.),z,dir*rnd(8,19),.06,rnd(.87,1.25));
 }
 for(let i=0;i<45;i++){
    let z=-rnd(195,390),dir=i%2?-1:1;
    car(-dir*rnd(120,420),rnd(70.,159.),z,dir*rnd(10,29),.03,rnd(.92,1.4));
 }
 car(-5.3,8.82,-190,0,9.32,1.17);
 car(6.31,14.15,-220,0,10.71,1.);
 car(3.7,10.45,2,0,-4.49,1.03);
 const vehicles=[];
 for(let [g,vs,fs,glowing] of [[skimmer(),hullVertex,hullFragment,false],[traces(),tailVertex,tailFragment,true]]){
    g.setAttribute('lane',new T.InstancedBufferAttribute(new Float32Array(lanes),4));
    g.setAttribute('pace',new T.InstancedBufferAttribute(new Float32Array(paces),4));
    g.instanceCount=lanes.length/4;
    const m=new T.ShaderMaterial({vertexShader:base+vs,fragmentShader:base+fs,uniforms:u,side:T.DoubleSide,transparent:glowing,depthWrite:!glowing,blending:glowing?T.AdditiveBlending:T.NormalBlending});
    const body=new T.Mesh(g,m);
    body.frustumCulled=false;body.renderOrder=glowing?109:1;
    scene.add(body);vehicles.push(body);
 }
 return time=>{for(const v of vehicles)v.visible=time<29.5;};
}
