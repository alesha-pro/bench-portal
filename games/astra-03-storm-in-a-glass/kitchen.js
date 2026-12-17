import * as T from "./vendor/three.js";
import {A,V,sat,rand,mix,S,tau,path,mesh,box,pole,group,wire,orb,lathe,ring,pbr,lit,common,uniforms,canvasTex,batch,target} from "./core.js";

import {vinylMaterial,glassFS} from "./optics.js";
import {handShape} from "./hand.js";
import {keyShadow} from "./illumination.js";
import {pantry,spoonShape} from "./pantry.js";
function stillLife(scene,u){
  const p=group(scene),ceramic=pbr(0xd0c9ae,.21,.035),blue=pbr(0x193b51,.28,.21),gold=pbr(0xe4a54d,.22,.71);
  const chrome=pbr(0x9da4aa,.194,.94),wood=pbr(0x331d11,.53,.025),r=rand(24);
  const plate=group(p,-2.7,0,.12);
  lathe(plate,ceramic,0,0,0,[[.01,.06],[.61,.05],[.64,.025],[.67,.003],[.715,.003],[.75,.04],[.77,.08],[1.46,.227],[1.514,.253],[1.53,.28],[1.498,.309],[1.23,.247],[1.1,.2],[.94,.126],[.65,.116],[.55,.09],[.01,.09]]);
  ring(plate,blue,0,.29,0,1.497,.021);ring(plate,gold,0,.256,0,1.24,.012);
  const spoon=group(p,1.62,.097,.35);spoon.rotation.y=-.79;
  spoonShape(spoon,chrome);
  const bread=pbr(0xa46a35,.87,.04);
  for(let j=0;j<67;j++){
    const x=r()*6-3,z=.94+r()*1.49,s=.006+.031*r()**3;
    const o=mesh(new T.DodecahedronGeometry(s),bread,p,x,s*.73,z);o.scale.set(1.31,.85,1.09);o.rotation.set(r(),r()*2,r())
  }
  const kitchen=group(scene);
  const jade=pbr(0x2d362e,.48,0),creme=pbr(0xb79f7d,.44,.07),iron=pbr(0x232524,.32,.76);
  box(kitchen,jade,0,3,-14,56,27,.5);
  box(kitchen,wood,0,.62,-10,38,.36,5);
  box(kitchen,wood,0,-2,-10,38,5.2,4.5);
  box(kitchen,wood,0,7.2,-13.1,30,.26,1.42);
  const win=lit(0x325476,.61),glow=lit(0xff9731,3);
  for(let i=0;i<3;i++){
    const x=-11+i*3.5;
    box(kitchen,win,x,5.72,-13,3.26,8,.33);
    box(kitchen,wood,x,4.78,-12.49,3.63,.28,.65);
    for(let n=0;n<13;n++){
      const b=orb(kitchen,r()<.3?glow:lit(0xacc8d1,1+r()*1.5),x-1.51+r()*2.9,1.87+3.4*r(),-12.72,r()*.108+.035);b.scale.y*=1.65;
    }
  }
  box(kitchen,creme,-7.6,1.59,-12.44,11,.31,2.49);
  box(kitchen,iron,5.4,.98,-9.4,6.1,.27,3.76);
  box(kitchen,creme,5.4,.23,-7.61,6.1,1.32,.33);
  for(let x=0;x<5;x++)orb(kitchen,iron,3.57+x*.9,.44,-7.3,.224,.224,.16);
  const red=pbr(0x953818,.27,.28);
  pole(kitchen,red,5.14,2.19,-9.1,1.36,1.75,1.32);
  ring(kitchen,iron,5.14,3.09,-9.1,1.33,.11);
  orb(kitchen,chrome,5.14,3.12,-9.1,1.35,.255,1.35);
  orb(kitchen,iron,5.14,3.53,-9.1,.27,.14,.27);
  ring(kitchen,glow,5.14,1.26,-9.1,1.24,.067);
  const lamp=group(kitchen,5.3,5.15,-7.6);
  pole(lamp,lit(0xe88837,1.58),0,.61,0,1.69,1.14,.65,48);
  pole(lamp,wood,0,3.9,0,.038,5.6);
  orb(lamp,lit(0xffd287,7),0,0,0,.432);
  ring(lamp,iron,0,.04,0,1.68,.051);
  const pl=new T.PointLight(0xffa058,48,22,2);pl.position.set(4.48,2.1,-5.47);scene.add(pl);
  pantry(kitchen,p,chrome,ceramic,creme,wood,iron);
  batch(kitchen,false,false);batch(p);
}
function motes(scene,u){
  const random=rand(2403);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from({length:4200},random),3));
  const mat=new T.ShaderMaterial({uniforms:u,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`uniform float t,flash;uniform vec2 res;varying vec3 dust;
    void main(){
      vec3 p=position*vec3(12.,6.2,14.)-vec3(6.,.4,10.);
      p.x+=.2*sin(t*.63+position.x*134.);
      p.y+=.26*cos(t*.44+position.z*61.);
      float d=distance(cameraPosition,p);
      vec4 v=viewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*v;
      gl_PointSize=clamp((.004+.023*position.x*position.z)*res.y/max(1.,d),1.,9.);
      vec3 light=mix(vec3(.056,.029,.012),vec3(.156,.073,.024),smoothstep(-1.,4.,p.x));
      light+=vec3(.051,.15,.19)*exp(-.52*length(p))*flash;
      dust=light*pow(.5+.5*sin(t*.69+position.y*711.),3.)*smoothstep(.5,4.,d);
    }`,
    fragmentShader:`varying vec3 dust;void main(){
      gl_FragColor=vec4(dust*(1.-smoothstep(.025,.482,length(gl_PointCoord-.5))),1.);
    }`
  });
  const dust=new T.Points(g,mat);dust.frustumCulled=false;scene.add(dust)
}
function tumbler(){
  const g=new T.BufferGeometry(),pos=[],ix=[],uv=[];
  const profile=[[.015,.68,0],[.008,.74,.1],[.032,.758,.37],[.081,.762,.54],[.133,.766,.8],[.192,.77,1],[2.194,.919,1],[2.218,.923,.99],[2.239,.928,.7],[2.255,.938,.25],[2.269,.948,0],[2.295,.952,0],[2.495,.965,0],[2.524,.968,0],[2.546,.958,0],[2.558,.939,0],[2.553,.906,0],[2.536,.892,0],[2.516,.889,0],[2.28,.878,0],[.296,.67,0],[.227,.654,0],[.194,.612,0],[.194,.001,0]];
  const fac=16,rat=[0,.028,.088,.25,.5,.75,.912,.972],N=fac*rat.length;
  for(let j=0;j<profile.length;j++){
    const [h,r,k]=profile[j];
    for(let i=0;i<=N;i++){
      const f=rat[i%rat.length],a=(Math.floor(i/rat.length)+f)*tau/fac;
      const R=r*mix(1,Math.cos(Math.PI/fac)/Math.cos((f-.5)*tau/fac),k);
      pos.push(R*Math.sin(a),h,R*Math.cos(a));uv.push(a/tau,h/2.558);
      if(i&&j){let s=j*(N+1)+i;ix.push(s-N-2,s-N-1,s,s-N-2,s,s-1)}
    }
  }
  g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g
}
const keys=[
  [0,-.235,7.32,3.48,1.19,27.8,.0],[3,-.089,7.64,2.72,1.24,27.3,.01],
  [7,.241,7.38,1.93,1.27,26.95,.015],[11,.43,6.86,2.06,1.32,25.9,-.015],
  [13.7,.36,4.67,1.78,1.47,24.9,-.032],[15.62,.27,2.01,1.58,1.5,26.8,-.034],
  [16.63,.19,1.125,1.52,1.48,29.7,.0],
  [46.95,.19,1.125,1.53,1.48,29.7,0],
  [47.81,.206,1.94,1.65,1.45,26.8,.03],[49.38,.167,5.41,2.51,1.29,26.85,-.02],
  [51.61,.064,7.7,2.35,1.2,27.2,0],[55,-.008,8.03,2.8,1.59,27.4,.014]
];
export function kitchen(renderer,shared,q,env,sea){
  const scene=new T.Scene(),view=new T.PerspectiveCamera(28,A,.026,62),glassLayer=new T.Scene();
  const img=target(640,360,true);
  const u={...shared,...uniforms({storm:sea.img.texture,room:null,res:new T.Vector2(),center:new T.Vector2(),extent:1,lift:0})};
  scene.environment=env;scene.environmentIntensity=.21;scene.background=new T.Color(0x101522);
  scene.fog=new T.FogExp2(0x180f0e,.016);
  const warm=new T.DirectionalLight(0xffb366,1.02);warm.position.set(5,7,-3);scene.add(warm);
  keyShadow(warm,4.5,q===2?2048:1024,6);
  warm.shadow.autoUpdate=false;warm.shadow.needsUpdate=true;
  const rim=new T.DirectionalLight(0x90d4ff,.32);rim.position.set(-7,4,-6);scene.add(rim);
  const bulb=new T.PointLight(0x53cfff,2,6.91,1.77);bulb.position.set(0,1.23,0);scene.add(bulb);
  const oil=vinylMaterial(u);
  const top=mesh(new T.PlaneGeometry(20,16),oil,scene);top.rotation.x=-Math.PI*.5;
  top.receiveShadow=true;
  stillLife(scene,u);
  motes(scene,u);
  const mat=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:`
    varying vec3 wp,p,n;varying vec2 st;
    void main(){n=mat3(modelMatrix)*normal;st=uv;p=position;wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}
  `,fragmentShader:glassFS});
  const cup=mesh(tumbler(),mat,glassLayer);
  const hand=handShape(glassLayer,u);
  let size=1;
  function resize(w,h){
    size=h;img.setSize(w,h);u.room.value?.dispose();
    const refractionBuffer=new T.FramebufferTexture(w,h);
    refractionBuffer.type=T.HalfFloatType;refractionBuffer.magFilter=refractionBuffer.minFilter=T.LinearFilter;
    u.room.value=refractionBuffer;u.res.value.set(w,h)
  }
  function draw(cue,poster){
    const {t,flash,inner,lift}=cue;
    let [angle,r,y,focus,fov,roll]=path(t,keys);
    view.position.set(Math.sin(angle)*r,y,Math.cos(angle)*r);
    view.fov=fov;view.updateProjectionMatrix();
    view.lookAt(poster?-1.08:-.121*Math.sin(t*.54),focus+.022*Math.sin(t*1.32),0);
    view.rotateZ(roll+.004*Math.sin(t*.845));view.updateMatrixWorld();
    cup.position.set(lift*.59,lift*3.45,.092*lift);
    cup.rotation.z=-.231*lift;
    hand.update(t,cup);
    const projected=V(0,1.35,0).applyQuaternion(cup.quaternion).add(cup.position).project(view);
    u.center.value.set(.5+.5*projected.x,.5+.5*projected.y);
    u.extent.value=2.49/(2.*Math.tan(fov*Math.PI/360)*Math.hypot(y-1.3,r));u.lift.value=lift;
    bulb.position.copy(cup.position).y+=1.3;bulb.intensity=1.22+flash*12.1;
    renderer.setRenderTarget(img);
    renderer.render(scene,view);
    renderer.copyFramebufferToTexture(u.room.value);
    renderer.autoClear=false;renderer.render(glassLayer,view);renderer.autoClear=true;
    return {img,camera:view,focus:Math.hypot(y-1.47,r)-.67};
  }
  return {resize,draw}
}
