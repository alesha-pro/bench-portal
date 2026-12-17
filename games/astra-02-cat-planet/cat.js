import * as T from 'three';
import {V,grid,skull,tilt,skinBody,skinTail,skinHead,skinEar,skinNose,oval,pathTube,hearth,sin,cos,PI,TAU,ss,mix,profile,bell,abs,seeds} from './shapes.js';
import {thread,yarn} from './filaments.js';
export function cat(scene,shader,quality){
 const ginger=0xe98e4a,cinnamon=0xc76a32,cream=0xffddae,maroon=0x3a1d1b;
 function put(g,k,c,parent=scene,xyz=null,rot=null){
  const m=new T.Mesh(g,shader.mat(k,c));parent.add(m);if(xyz)m.position.set(...xyz);if(rot)m.rotation.set(...rot);
  if(k!==5&&k!==6&&k!==8&&k!==9)m.layers.enable(1);
  m.renderOrder=[3,0,2,1,0,4,1,5,6,6,2][k];return m;
 }
 const head=new T.Group();head.position.copy(skull);head.quaternion.copy(tilt);scene.add(head);
 const body=put(skinBody(),0,ginger),tail=put(skinTail(),2,cinnamon),face=put(skinHead(),1,ginger,head);
 const ears=[-1,1].map(side=>put(skinEar(side),3,cinnamon,head));
 const nose=put(skinNose(),4,0xdf7975,head);
 const string=(points,r,color,parent=head)=>put(pathTube(points,r),5,color,parent);
 const mouth=[[0,-.46,1.476],[0,-.58,1.398],[0,-.637,1.36]];
 string(mouth,.009,maroon);
 const whiskers=[],rng=seeds(82421);
 for(const s of [-1,1]){
  const root=(x,y,d=.012)=>V(x*s,y,profile(x,y)+d);
  string([root(0,-.622),root(.104,-.698),root(.252,-.73),root(.443,-.696)],u=>.009*(1.-u*u),maroon);
  for(let i=0;i<15;i++){
   const p=root(.234+.08*(i%4)+.032*rng(),-.395-.062*(i%3)+.015*rng());const len=.84+.62*rng();
   const high=(i/14-.62)*1.44+.179*(rng()-.5);
   const path=Array.from({length:7},(_,j)=>{const f=j/6;return p.clone().add(V(s*(1.57*len*f),high*f+.192*sin(f*3.15)-.11*f*f,.318*f+.283*sin(3*f)))});
   whiskers.push(thread(head,shader,path,rng(),.0045+.002*rng()))
  }
  for(let i=0;i<7;i++){
   const p=root(.511+rng()*.26,.462+.175*rng());
   whiskers.push(thread(head,shader,[p,p.clone().add(V(.08*s,.113,.076)),p.clone().add(V(s*(.08+.41*rng()),.316+.21*rng(),.27))],rng(),.0032));
  }
 }
 const ham=put(oval([1.49,1.13,1.30]),7,ginger,scene,[-2.05,-.85,.072],[0,-.1,-.39]);
 const breast=put(oval([1.47,1.28,1.12]),7,cream,scene,[1.5,-.92,.078],[0,-.24,.58]);
 const belly=put(oval([2.49,1.68,1.114]),7,cream,scene,[-.169,-.314,-1.003],[0,-.08,-.22]);
 const paws=[];
 function paw(center,rotation,scale){
  const f=new T.Group();f.position.set(...center);f.rotation.z=rotation;f.scale.setScalar(scale);scene.add(f);
  const pawGeo=grid(96,80,(u,v)=>{
   const a=(u-.5)*TAU,b=(v-.5)*PI,c=sin(a)*cos(b),z=cos(a)*cos(b);
   const tip=ss(.07,-.671,c),y=.446*sin(b)*(.89+.18*tip),crease=bell((abs(y)-.14)/.035)*ss(-.521,-.881,c);
   return V(.15+1.037*c+.054*crease,y+.031*c*c,.436*z+.13*tip-.042*crease*ss(-.1,.22,z))
  });
  paws.push(put(pawGeo,10,cream,f));
 }
 paw([.411,-1.278,1.189],.291,1.133);paw([.29,-1.604,.534],.506,1.12);paw([-1.538,-1.561,.744],PI-.446,1.27);
 const ember=put(new T.SphereGeometry(.432,64,48),6,0xffc76d);ember.position.copy(hearth);
 const moon=put(new T.SphereGeometry(.437,64,48),9,0x258a9c);
 const spin=yarn(moon,shader,scene);
 function stone(r,color){
   const g=new T.IcosahedronGeometry(r,6),a=g.attributes.position;
   for(let i=0;i<a.count;i++){
    const p=V().fromBufferAttribute(a,i),x=p.x/r,y=p.y/r,z=p.z/r,d=1+.168*sin(x*4.56+y)*cos(y*3.19+z)+.086*sin(z*11.81+x*9.17);
    a.setXYZ(i,d*p.x*1.231,d*p.y*.932,d*p.z*1.016);
   }
   g.computeVertexNormals();return put(g,8,color)
 }
 const rocks=[stone(.183,0x92887c),stone(.108,0x73828a)];
 return {body,head,face,tail,ears,moon,whiskers,ham,paws,update(t){
  head.visible=t>15.44;
  face.material.transparent=t<17.83;
  face.renderOrder=t<17.83?8:0;
  for(const ear of ears){
   ear.material.transparent=t<17.83;
   ear.renderOrder=t<17.83?9:1;
  }
  for(const m of whiskers)m.visible=t>18.45&&t<45.2;
  moon.visible=t>20.1&&t<43.;
  for(const m of rocks)m.visible=t>21.&&t<44.;
  for(const m of [ham,breast,belly,tail,ember,...paws])m.visible=t>16.4&&t<45.47;
  shader.u.flick.value=-.194*bell((t-41.214)/.131)+.118*bell((t-41.406)/.174)-.052*bell((t-41.673)/.165)+.016*sin(t*1.86);
  moon.position.set(-4.99+.28*cos(.18*t),1.49+.36*sin(t*.23),1.+1.6*sin(.165*t));moon.rotation.y=t*.19;
  spin(t);
  rocks[0].position.set(4.42+.52*sin(t*.25),-1.20-.32*cos(t*.19),.649+1.55*sin(.24*t));rocks[1].position.set(5.2+.42*sin(.25*t),-.72+.21*cos(.24*t),1.03+1.7*sin(.24*t));
  rocks.forEach((r,i)=>r.rotation.set(.23*t+i*7.1,.33*t+i*4.1,.216*t));
 }}
}
