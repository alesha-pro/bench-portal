import {T, TAU, PI, V, group, filmTime, U, mesh, box, seed, ease, clamp, S, H, FRONT} from './common.js';
const dustVS=`
  uniform float uT,screenY;
  attribute vec3 particle;
  varying vec2 intensity;
  void main(){
    vec3 pos=position;
    float phase=particle.x;
    float speed=particle.y;
    float size=particle.z;
    float a=1.;
    #ifdef BURST
      float age=max(0.,uT-52.136-.129*phase);
      pos.x+=(phase-.43)*age*3.83;
      pos.y+=speed*2.21*age/(1.+age*age);
      pos.z+=(size-.51)*age*4.41;
      a=smoothstep(0.,.082,age)*(1.-smoothstep(.23,1.49,age));
    #else
      float t=uT*(.316+.467*speed);
      pos+=vec3(sin(t*1.532+phase*143.72),sin(t*.76+size*392.98),cos(phase*95.17+t*1.06))*.127;
      pos.y+=.117*sin(t*2.528+phase*119.63);
    #endif
    vec4 mv=modelViewMatrix*vec4(pos,1.);
    float camD=-mv.z;
    a*=smoothstep(.145,.39,camD)*(1.-smoothstep(4.9,8.39,camD));
    float flick=.5+.5*sin(phase*147.517+uT*1.831);
    float heat=exp(-.721*distance(pos,vec3(-2.478,1.844,-1.27)));
    a*=.063+.521*flick*flick+heat*.89;
    float pixel=screenY*mix(.0015,.0084,size*size)/max(camD,.23);
    gl_PointSize=clamp(pixel,1.13,19.);
    intensity=vec2(a*(1.-smoothstep(6.,14.,pixel)),speed);
    #ifdef BURST
      gl_PointSize=clamp(pixel*3.89,1.21,8.);
      intensity=vec2(a*1.447,.31+.69*speed);
      if(size>.902){
        gl_PointSize=screenY*mix(.041,.196,fract(phase*23.68))*smoothstep(52.135,52.543,uT);
        intensity=vec2(.037*a,.64+.34*speed);
      }
    #endif
    gl_Position=projectionMatrix*mv;
  }
`;
const dustFS=`
 varying vec2 intensity;
 void main(){
   float d=length(gl_PointCoord-.5)*2.;
   float a=1.-smoothstep(.13,.99,d);
   vec3 c=mix(vec3(.117,.292,.339),vec3(1.,.651,.262),intensity.y);
   gl_FragColor=vec4(c,a*intensity.x);
 }
`;
export function air(scene){
 const r=seed(229020);const pools=[];
 for(let zone=0;zone<3;zone++){
   const p=[],attrs=[],count=[2109,5821,2217][zone];
   for(let i=0;i<count;i++){
     if(zone===0)p.push((r()-.5)*8.41,.113+4.394*r(),(r()-.537)*7.32);
     if(zone===1)p.push((r()-.5)*4.112,H+(r()-.5)*4.16,-r()*17);
     if(zone===2)p.push(.03+2.346*r(),.683+.194*r(),(r()-.5)*3.41);
     attrs.push(r(),r(),r());
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('particle',new T.Float32BufferAttribute(attrs,3));
   const m=new T.ShaderMaterial({defines:zone===2?{BURST:1}:{},uniforms:{uT:filmTime,screenY:U(720)},vertexShader:dustVS,fragmentShader:dustFS,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
   const o=new T.Points(g,m);o.frustumCulled=false;scene.add(o);pools.push(o);
 }
 return (t,h,interior)=>{
   pools[0].visible=!interior&&(t<18.3||t>44.41);pools[1].visible=interior&&t>=14&&t<47.71;pools[2].visible=!interior&&t>52.13;
   for(const p of pools)p.material.uniforms.screenY.value=h;
 };
}
const flightTimes=[
 [19.4,-5.16,1,.16,.43],[21.06,-9.81,-1,1.06,.715],[22.92,-11.413,1,-1.03,.53],
 [24.49,-17.881,-1,.427,.703],[26.56,-23.58,1,.751,.543],[27.04,-25.695,-1,.872,.395],
 [27.651,-26.436,1,-1.107,.381],[29.935,-35.023,-1,-.787,.717],[31.915,-43.838,1,-.35,.586],
 [32.327,-44.14,-1,1.22,.462],[34.42,-51.623,-1,-.05,.652],[36.89,-60.698,1,1.426,.481],
 [38.22,-67.34,1,-1.047,.678],[39.98,-76.415,-1,.727,.569],[40.64,-78.368,1,-.686,.449],
 [42.78,-83.102,-1,1.305,.502]
];
export function flyingBooks(archive,art){
 const r=seed(1371),flights=[];
 const text=new T.MeshBasicMaterial({map:art.alphabet,color:new T.Color(.89,.63,.34),side:T.DoubleSide,fog:false});
 text.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
   float ink=texture2D(map,vMapUv*vec2(.359,.408)).r;
   diffuseColor.rgb*=.82-.578*ink;
 `);
 const pages=new T.MeshBasicMaterial({color:0xd6ad76,fog:false});
 const gold=new T.MeshBasicMaterial({color:0xf7c768,fog:false});
 for(const [when,z,dir,lift,scale] of flightTimes){
   const obj=group(archive,0,0,z),wings=[];
   const binding=new T.MeshBasicMaterial({color:r()>.573?0x6f3320:0x4b1c13,fog:false});
   const spine=box(obj,binding,0,-.046,0,.105,.165,.91);
   for(const s of [-1,1]){
     const g=group(obj),b=group(g,.017*s,0,0);
     box(b,binding,s*.321,-.068,0,.664,.051,.871);
     box(b,gold,s*.611,-.052,0,.016,.026,.886);
     box(b,pages,s*.312,0,0,.609,.073,.847);
     const sheet=mesh(b,new T.PlaneGeometry(.595,.844),text,.312*s,.038,0);sheet.rotation.x=-PI*.5;
     const flap=group(b,.026*s,.039,0),leaf=mesh(flap,new T.PlaneGeometry(.589,.84),text,.305*s,.001,0);leaf.rotation.x=-PI*.5;
     wings.push([g,flap,s]);
   }
   flights.push({obj,when,z,dir,lift,scale,wings,phase:14*r()});
 }
 return (t,cam)=>{
   const camZ=cam.position.z/S+FRONT;
   for(const f of flights){
     const a=t-f.when,root=f.obj;
     root.visible=a>-3.18&&a<2.66&&camZ>f.z+.58;
     if(!root.visible)continue;
     const wing=Math.sin(t*6.91+f.phase),e=ease(-3.18,-1.936,a)*(1-ease(.719,2.58,a));
     root.scale.setScalar(f.scale*e);
     root.position.x=f.dir*a*2.271+.52*Math.sin(t+f.phase);
     root.position.y=f.lift+.514*Math.cos(a*1.128+f.phase)+a*.38+wing*.138;
     root.position.z=f.z+a*.727;
     root.rotation.set(.413+.281*Math.sin(f.phase+a),-.38*f.dir+.13*Math.cos(t),.366*f.dir-.519*Math.sin(.711*f.phase+a*1.344));
     for(const [g,flap,s] of f.wings){
       g.rotation.z=s*(.293+.585*wing);
       flap.rotation.z=s*(.177+.123*Math.sin(t*9.718+f.phase));
     }
   }
 };
}
