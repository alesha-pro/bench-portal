import * as T from "./vendor/three.js";
import {V,A,path,uniforms,common,mesh,target,group,canvasTex,mix,pass,S,rand,sat} from "./core.js";
import {trawler} from "./ship.js";
import {ocean,height,oceanGrid} from "./waves.js";
import {leviathan} from "./abyss.js";
import {squall} from "./weather.js";
import {keyShadow} from "./illumination.js";

function lightning(seed){
  const r=rand(532+seed);
  return canvasTex(768,1024,(c,w,h)=>{
    c.strokeStyle='white';c.lineCap='round';c.lineJoin='round';
    function fork(x,y,dx,dy,width,depth){
      let a=x,b=y;
      const n=depth?Math.floor(11+r()*13):58;
      for(let i=0;i<n;i++){
        const q=r()-.5;
        const nx=a+dx+(r()-.5)*59/(1+depth*.72), ny=b+dy*(.45+r()*1.22)+q*14/(1+depth);
        c.beginPath();c.moveTo(a,b);
        for(let j=1;j<5;j++)c.lineTo(mix(a,nx,j/5)+(r()-.5)*14/(1+depth),mix(b,ny,j/5)+(r()-.5)*8/(1+depth));
        c.lineTo(nx,ny);c.lineWidth=Math.max(.42,width*(1.3-i*.7/n));c.globalAlpha=depth?Math.max(.11,.73-i*.7/n):1;c.stroke();
        if(depth<3&&r()<(depth===0?.24:.096))fork(nx,ny,(r()<.5?-1:1)*(4+13*r())/(1+depth*.35),dy*(.25+.58*r()),width*.41,depth+1);
        a=nx;b=ny;
      }
    }
    fork(414,-3,(r()-.5)*5,19,4.7,0);
  },false,false)
}
const cloudFS=common+`
varying vec2 tc;
uniform sampler2D bolt;
uniform vec2 strike;
uniform vec3 eye;
uniform mat3 basis;
uniform float lens;
float field(vec3 p){
  vec2 uv=p.xz*.097+vec2(-.014*t,.0023*t);
  vec4 f=texture2D(noiseMap,uv+vec2(.027,.115)*p.y);
  vec4 g=texture2D(noiseMap,uv.yx*2.54-vec2(p.y*.16,p.y*.08)+.054*f.r);
  float thickness=f.r*.69+g.r*.29+f.g*.17+g.g*.129;
  float ceiling=abs(p.y-1.05)*.55;
  return sat((thickness-.436-ceiling)*4.9);
}
void main(){
  vec2 q=(tc-.5)*vec2(1.77778,1.);
  vec3 rd=normalize(basis*vec3(q*lens,-1.));
  float horizon=rd.y;
  float line=pow(sat(1.-abs(horizon-.01)*2.1),2.);
  vec3 base=mix(vec3(.006,.014,.024),vec3(.116,.206,.248),line);
  float localFlash=exp(-length((tc-strike)*vec2(2.8,2.1))*3.3);
  vec3 c=base+vec3(.106,.197,.28)*flash*localFlash;
  vec3 origin=eye*.0016; float a=1.;vec3 volume=vec3(0.);
  vec3 direction=normalize(vec3(rd.x,max(.062,rd.y+.099),rd.z));
  float stepLen=.063/direction.y;
  float along=(.39-origin.y)/direction.y+hash(gl_FragCoord.xy)*stepLen;
  float lightning=0.;
  if(horizon>-.1&&sub<1.){
    for(int i=0;i<20;i++){
      vec3 test=origin+direction*along;
      float n=field(test);
      float k=n*.31;
      float transmissivity=1.-n;
      float luma=.045+pow(transmissivity,2.)*.41+.036*test.y;
      float scatter=1.-abs(test.y-1.);
      vec3 light=vec3(.104,.17,.207)*luma;
      float energy=flash*localFlash*(scatter+.23)*(.12+.69*transmissivity);
      light+=vec3(.273,.63,.98)*energy;
      lightning+=a*energy*n;
      volume+=a*k*light;
      a*=1.-k;
      along+=stepLen;
    }
    c=mix(c,volume+c*a,smoothstep(-.041,.186,horizon));
  }
  float sun=pow(max(.0,dot(normalize(vec3(-.45,.12,-.88)),rd)),19.);
  c+=vec3(.12,.122,.09)*sun*(.08+.82*a);
  // The glass distorts the silhouettes of the casement and the warm shade at the horizon.
  float polar=atan(rd.x,-rd.z);
  float lensDist=.025*sin(polar*27.+.23*t)+.02*sin(rd.y*11.+.37*t);
  vec2 w=vec2(polar+.56+lensDist,rd.y+.017*sin(15.*polar));
  float windowGlow=exp(-length(w*vec2(2.,1.86))*5.);
  float panes=(1.-smoothstep(.185,.221,abs(w.x)))*smoothstep(.006,.026,abs(w.x))*smoothstep(.008,.029,abs(w.y-.134));
  float casement=panes*(1.-smoothstep(.215,.256,w.y));
  c+=vec3(.033,.078,.095)*(windowGlow*.33+casement*.57)*inner*(1.-sub);
  c*=1.-.15*inner*(1.-casement)*windowGlow;
  vec2 dome=vec2(polar-.623+lensDist*.61,rd.y-.091);
  float bulb=exp(-length(dome)*24.);
  float shade=(1.-smoothstep(.056,.088,abs(dome.x)+dome.y*.49))*smoothstep(-.011,.014,dome.y)*(1.-smoothstep(.053,.082,dome.y));
  c+=vec3(.31,.144,.038)*(bulb+.29*shade)*inner*(1.-sub);
  vec2 lightningUV=(tc-strike)/vec2(.357,.535)+vec2(.5,.5);
  float mask=texture2D(bolt,lightningUV).a;
  mask*=smoothstep(.0,.08,lightningUV.y)*(1.-smoothstep(.77,1.,lightningUV.y));
  mask*=smoothstep(.02,.09,lightningUV.x)*(1.-smoothstep(.89,.97,lightningUV.x));
  c+=vec3(.64,1.34,2.17)*mask*arc*11.;
  if(sub>0.){
    vec3 deep=mix(vec3(.0003,.002,.011),vec3(.003,.047,.12),sat(.48+1.64*rd.y));
    c=mix(c,deep*(1.+.5*flash),sub);
  }
  gl_FragColor=vec4(c,1.);
}`;

const filmPath=[
  // x, camera Y, z, target x, target y, target z, angle, roll
  [0, -54,14,108, 0,8,0,48,0],
  [7, -26,16,113, .5,8,0,47,.012],
  [12,-6,13,107, .4,7,0,46,.01],
  [15.5, 12,12,89,0,7,0,48,-.03],
  [17, 17,8,73,0,4,0,52,-.064],
  [19.5, 17,6.4,53,0,4,0,49,-.075],
  [23, 9,6.8,35,1,4.6,0,46,.052],
  [25, 2,7.4,29,1.7,4.1,0,44,.064],
  [27.5,-6,9.4,24,2,4.2,0,48,-.042],
  [30.3,-12,8.8,24,.7,4,0,46,-.069],
  [32.5,-9,5.9,21,0,4,0,49,.005],
  [34.8,-2,3.5,13,.8,2.5,0,57,.087],
  [35.7,2,1.5,10,2,.94,0,62,.041],
  [36.45,3,-3.5,10,2,-1.5,0,68,-.02],
  [38,4,-15,23,2,-11,-3,68,-.085],
  [40.5,.5,-17,30,0,-13,-4,62,-.032],
  [42.7,-6,-17,30,-3,-12,-3,62,.03],
  [44,-8,-12,28,-1,-7,0,66,.11],
  [45.35,-7,8,27,0,3,0,59,.08],
  [46.35,-2,20,58,1,6,0,56,.035],
  [47.6,2,18,96,0,7,0,49,-.02],
  [49.5,8,13,115,0,8,0,48,0],
  [55,18,13,136,0,9,0,47,-.013]
];
export function sea(renderer,shared,q,env){
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(48,A,.155,1500);
  scene.environment=env;scene.environmentIntensity=.32;scene.fog=new T.FogExp2(0x60849a,.0056);
  const sky=target(480,270),img=target(480,270,true),bolts=[0,1,2,3].map(lightning);
  const u={...shared,...uniforms({skymap:sky.texture,res:new T.Vector2(),bolt:bolts[0],strike:new T.Vector2(.5,.7),eye:camera.position,basis:new T.Matrix3(),lens:.9,beamPos:V(),beamDir:V()})};
  const clouds=pass(cloudFS,u);
  const bg=pass("uniform sampler2D skymap;varying vec2 tc;void main(){gl_FragColor=texture2D(skymap,tc);}",u);
  scene.add(bg);
  const rim=new T.DirectionalLight(0x94deff,2.2);rim.position.set(-21,27,-25);scene.add(rim);
  keyShadow(rim,17,q===2?2048:q?1024:512,3.3);
  const fill=new T.DirectionalLight(0x9dc9d5,.88);fill.position.set(12,11,17);scene.add(fill);
  const oceanMesh=ocean(scene,u,q);
  const vessel=trawler(scene,u),monster=leviathan(scene,u,q),rain=squall(scene,u,q);
  let W,H,Q=q;
  function resize(w,h,k){
    if(Q!==k){
      oceanMesh.geometry.dispose();oceanMesh.geometry=oceanGrid(k===0?146:k===1?262:384)
    }
    W=w;H=h;Q=k
  }
  function draw(cue){
    const {t,inner,flash,arc,sub,idx}=cue;
    let [x,y,z,a,b,c,fov,roll]=path(t,filmPath);
    const heave=vessel.update(t),rock=height(x,z,t,12);
    const boatTrack=S(15,21,t)*(1-S(35.25,37.35,t))+S(44.45,46,t)*(1-S(46,48,t));
    const follow=S(16,20,t)*(1-S(35.52,36.04,t))+S(44.93,45.45,t)*(1-S(45.45,47,t));
    y+=boatTrack*heave*.42;
    y=mix(y,Math.max(y,rock+2.6),follow);
    b+=heave*(.19+boatTrack*.68)*(1-sub);
    roll+=Math.sin(t*2.31)*.008+Math.cos(t*1.5)*.015;
    camera.position.set(x+.11*Math.sin(t*.97),y+.14*Math.cos(t*2.04),z);
    camera.fov=fov+Math.sin(t*1.4)*.27;camera.updateProjectionMatrix();
    camera.lookAt(a+.1*Math.cos(t*1.72),b+.12*Math.sin(t*2.45),c);
    camera.rotateZ(roll);camera.updateMatrixWorld();
    u.basis.value.setFromMatrix4(camera.matrixWorld);u.lens.value=2*Math.tan(camera.fov*Math.PI/360);
    u.strike.value.set(.5+mix([-.044,.054,-.062,.072][idx%4],[-.242,.24,-.212,.256][idx%4],inner),.714+Math.sin(idx)*.014);
    u.bolt.value=bolts[idx%4];rim.intensity=(2.65+10.*flash)*(1-sub*.86);fill.intensity=(.92+3.1*flash)*(1-sub*.98);
    scene.environmentIntensity=.32*(1-.9*sub);scene.fog.color.set(0x64879b).lerp(new T.Color(0x032248),sub);scene.fog.density=.0052+.014*sub;
    monster.update(cue,camera);rain.update(cue,Q);
    let k=mix(.6,1,S(11.65,14.1,t)*(1-S(48.45,50.15,t)));
    const w=Math.ceil(W*k),h=Math.ceil(H*k);
    img.setSize(w,h);u.res.value.set(w,h);sky.setSize(Math.ceil(w*(Q===2?.76:.5)),Math.ceil(h*(Q===2?.76:.5)));
    renderer.setRenderTarget(sky);renderer.render(clouds,camera);
    renderer.setRenderTarget(img);renderer.render(scene,camera);
    const eyeDist=V((40.42-t)*10.2-2.37,-19.8,8.17).distanceTo(camera.position);
    const rack=S(37.7,39.45,t)*(1-S(40.85,42.66,t));
    return {img,camera,focus:mix(camera.position.length(),eyeDist,rack)}
  }
  return {resize,draw,img,camera}
}
