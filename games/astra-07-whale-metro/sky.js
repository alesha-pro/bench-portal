import * as T from 'three';
import {common,shader,painted,Batch,surf,surfaceVertex,surfaceVary} from './kit.js';
import {seed} from './motion.js';
const skyV=`
varying vec3 ray;
void main(){
 ray=position;
 gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
 gl_Position.z=gl_Position.w*.9999998;
}`;
// Periodic 3D fBm, generated once. G is detail, R is the kilometre-scale weather field.
function weather(){
  const N=112,total=N*N*N,volume=new Uint8Array(total*2),r=seed(699);
  const low=new Float32Array(total),high=new Float32Array(total);
  for(const [m,gain,detail] of [[4,.5,0],[8,.264,.07],[16,.133,.20],[32,.069,.39],[64,.034,.34]]){
    const cube=Float32Array.from({length:m*m*m},()=>r()-.5);
    const axis=new Uint16Array(N),s=new Float32Array(N);
    for(let i=0;i<N;i++){
      const x=i*m/N;axis[i]=x|0;s[i]=(x-axis[i])**2*(3.-2.*(x-axis[i]));
    }
    for(let k=0,idx=0;k<N;k++){
      const z=axis[k],z0=z*m*m,z1=(z+1)%m*m*m,fz=s[k];
      for(let j=0;j<N;j++){
        const y=axis[j],y0=y*m,y1=(y+1)%m*m,fy=s[j];
        const a=z0+y0,b=z0+y1,c=z1+y0,d=z1+y1;
        for(let i=0;i<N;i++,idx++){
          const x=axis[i],x1=(x+1)%m,fx=s[i];
          const u=(cube[a+x]*(1-fx)+cube[a+x1]*fx)*(1-fy)+(cube[b+x]*(1-fx)+cube[b+x1]*fx)*fy;
          const v=(cube[c+x]*(1-fx)+cube[c+x1]*fx)*(1-fy)+(cube[d+x]*(1-fx)+cube[d+x1]*fx)*fy;
          const e=u*(1-fz)+v*fz;
          low[idx]+=gain*e;high[idx]+=detail*e;
        }
      }
    }
  }
  for(let i=0;i<total;i++){
    volume[2*i]=Math.max(0,Math.min(255,128+low[i]*312));
    volume[2*i+1]=Math.max(0,Math.min(255,128+high[i]*287));
  }
  const tex=new T.Data3DTexture(volume,N,N,N);
  tex.format=T.RGFormat;tex.minFilter=tex.magFilter=T.LinearFilter;
  tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping;tex.unpackAlignment=1;tex.needsUpdate=true;
  return tex;
}
const volumeF=common+`
varying vec3 ray;
uniform highp sampler3D cloud;
float shape(vec3 p,vec2 b){
 float cap=pow(abs((p.y+12.)*.0081),2.);
 float base=smoothstep(-103.,-43.,p.y);
 float gap=1.-smoothstep(72.,195.,length((p.xz-vec2(96.,92.))*vec2(1.19,.81)));
 return clamp((b.x-.53-.261*cap+.081*(b.y-.5)-.22*gap)*5.8,0.,1.)*base;
}
void main(){
 vec3 dir=normalize(ray),lightDir=normalize(vec3(-.82,.126,-.57));
 vec3 sum=vec3(0.);float through=1.;
 float forward=pow(sat(dot(lightDir,dir)),7.);
 float phase=.57+forward*1.21;
 vec3 scale=vec3(.00183,.00149,.00183);
 float seed=hash12(gl_FragCoord.xy);
 float range=68.+seed*3.49;
 for(int i=0;i<STEPS;i++){
    vec3 p=cameraPosition+dir*range;
    if(through<.015 || p.y>129. || p.y< -129.)break;
    float ds=(8.6+range*.053)*RATE;
    vec3 q=p*scale+vec3(.293+t*.00068,.497,.178+t*.00037);
    vec2 b=textureLod(cloud,q,0.).rg;
    float density=shape(p,b);
    if(density>.002){
      vec2 small=textureLod(cloud,q*3.347,0.).rg;
      density=sat(density+((small.r-.5)*.917+(small.g-.54)*.34)*smoothstep(0.,.31,density));
      float threshold=smoothstep(93.,189.,range)*(.34+.66*smoothstep(-.48,-.14,dir.y));
      float a=1.-exp(-.046*ds*density*threshold);
      vec3 sunShift=vec3(-.816,.482,-.521);
      float shade=shape(p+sunShift*22.,textureLod(cloud,q+sunShift*22.*scale,0.).rg);
      float light=exp(-3.12*shade)*(.61+.39*small.r);
      float scatter=(1.-exp(-.024*range));
      vec3 ambient=mix(vec3(.006,.009,.021),vec3(.044,.087,.157),sat((p.y+124.)*.0054));
      vec3 direct=vec3(.296,.476,.71)*phase*light*scatter;
      vec3 inner=vec3(.022,.032,.056)*(1.-density);
      vec3 radiance=(ambient+direct+inner)*mix(.93,1.32,small.r);
      sum+=a*through*radiance;through*=1.-a;
    }
    range+=ds;
 }
 gl_FragColor=vec4(sum,1.-through);
}`;
const skyF=common+`
varying vec3 ray;
uniform sampler2D city,cloudLayer;
uniform vec2 size;
void main(){
 vec3 d=normalize(ray);
 vec3 moon=normalize(vec3(-.82,.126,-.57));
 float sep=length(d-moon);
 vec3 twilight=mix(vec3(.006,.027,.074),vec3(.0018,.005,.019),smoothstep(-.02,.49,d.y));
 twilight+=vec3(.045,.078,.129)*exp(-9.*abs(d.y));
 vec3 c=twilight;
 c+=vec3(.32,.62,1.)*(.0034/(.009+sep*sep));
 float mask=1.-smoothstep(.046,.047,sep);
 vec2 moonuv=vec2(dot(d,vec3(.57,0.,-.82)),d.y-.126)*6.;
 float lunar=n2(moonuv)*.72+n2(moonuv*2.9)*.28;
 c+=vec3(.87,.98,1.126)*mask*(.034+1.46*lunar);
 vec2 w=vec2(atan(d.x,d.z),asin(d.y))*256.;
 float star=hash12(floor(w));
 c+=vec3(.69,.82,1.)*smoothstep(.969,1.,star)*(1.-smoothstep(.02,.26,length(fract(w)-.5)))*smoothstep(-.02,.34,d.y);
 if(d.y<0.){
    float k=(-314.-cameraPosition.y)/d.y;
    vec2 p=cameraPosition.xz+d.xz*k;
    vec3 lights=texture2D(city,p*.00069).rgb;
    float haze=1.-exp(-k*.00113);
    float district=smoothstep(.27,.72,n2(p*.00063));
    vec3 roads=lights*vec3(3.44,2.25,1.81)*(.29+district)*(1.+.076*cos(t*5.+131.*lights.r));
    roads+=textureLod(city,p*.00069,3.7).rgb*vec3(.48,.36,.18)*district;
    c=mix(vec3(.001,.004,.012)+roads,twilight,haze);
 }
 vec2 v=d.xz/(abs(d.y-.01)+.12)*.31+cameraPosition.xz*.00061;
 float clouds=n2(v*.43+t*.0006)*.46+n2(v)*.36+n2(v*3.6)*.18;
 float cl=smoothstep(.4,.66,clouds)*(1.-smoothstep(.25,.56,abs(d.y)));
 c=mix(c,vec3(.107,.183,.321)*(.41+cl*.43),cl*.36);
 vec4 fog=texture2D(cloudLayer,gl_FragCoord.xy/size);
 c=c*(1.-fog.a)+fog.rgb;
 float farGate=smoothstep(21.9,29.6,t);
 float aperture=smoothstep(29.9,34.,t);
 float lightWash=(1.-aperture)*farGate;
 c=mix(vec3(.001,.004,.008),c,farGate);
 c+=lightWash*vec3(.13,.55,.63)*(.039+.719*exp(-41.*length(d.xy)));
 c+=vec3(.32,.49,.68)*exp(-sq((t-34.72)*.98))*(.26+.66*max(0.,-d.z));
 gl_FragColor=vec4(c,1.);
}`;
// The far districts live in an emissive ground map. Nearer blocks have height,
// individually lit rooms, roof lamps, and the same integrated cloud transmittance.
const towerF=common+surfaceVary+`
uniform sampler2D cloudLayer;
uniform vec2 size;
void main(){
 float range=distance(P,cameraPosition);
 vec2 grid=st*M.xy;
 vec2 p=floor(grid)+vec2(M.z,M.w);
 vec2 w=abs(fract(grid)-.5);
 float light=hash12(p);
 float windows=(1.-smoothstep(.17,.27,w.x))*(1.-smoothstep(.14,.24,w.y));
 float coverage=sat(1.-.71*length(fwidth(grid)));
 windows=mix(.066,windows*smoothstep(.63,.77,light),coverage);
 vec3 color=vec3(.006,.015,.033)*(.47+.53*abs(N.z));
 vec3 lamp=mix(vec3(1.87,.786,.192),vec3(.36,.63,.89),smoothstep(.79,.93,light));
 if(abs(N.y)<.2)color+=lamp*windows*sat(.48+hash12(vec2(M.w,.43)))*1.46;
 else {
    vec2 dot1=abs(st-.5);
    color+=vec3(.96,.26,.07)*exp(-24.*length(dot1))*(.51+.49*sin(t*3.39+M.w));
 }
 float haze=1.-exp(-.00122*range);
 vec3 fog=vec3(.011,.037,.081);
 color=mix(color,fog,haze);
 vec4 cloud=texture2D(cloudLayer,gl_FragCoord.xy/size);
 color=color*(1.-cloud.a)+cloud.rgb;
 gl_FragColor=vec4(color,smoothstep(35.47,36.64,t)*(1.-smoothstep(652.,1052.,range)));
}`;
function towers(U,scene){
  const r=seed(5012),B=new Batch();
  for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
    const x=i*171+r()*99-40,z=j*171+r()*104-54;
    const a=r()*1.06-.58;
    const scale=r()**3;
    const h=11+scale*56;
    for(let k=0;k<13;k++){
      const u=(k%4-1.5)*23,v=((k>>2)-1)*29;
      if(r()<.27)continue;
      const height=8+h*(.21+.71*r()),length=11+r()*9,w=8+r()*7;
      B.box(x+u*Math.cos(a)+v*Math.sin(a),-314+height*.5,z+v*Math.cos(a)-u*Math.sin(a),
        w,height,length,surf(0x0c1724,Math.floor(w*.37),Math.floor(height*.33),r()*493,r()*57),0,[0,a,0]);
    }
  }
  const ob=B.mesh(shader(U,surfaceVertex,towerF,{side:T.FrontSide,transparent:true,depthWrite:true}),scene);
  ob.renderOrder=1;return ob;
}
function town(){
  const r=seed(10424);
  return painted(2048,2048,(g,w,h)=>{
    g.fillStyle='#030811';g.fillRect(0,0,w,h);
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      g.save();g.translate(i*256+128,j*256+128);
      g.rotate(r()*.89-.445+(j%2?.423:0));
      const s=r();
      for(let y=-122;y<126;y+=24)for(let x=-120;x<126;x+=14){
        if(r()<.21)continue;
        g.globalAlpha=1;g.fillStyle='rgb(23,27,'+(28+r()*9)+')';g.fillRect(x,y,10+r()*4,17+r()*4);
        for(let k=0;k<8;k++){
          g.fillStyle=r()>.29?'#ffb96d':'#a4c9eb';
          g.globalAlpha=.13+r()*.87;g.fillRect(x+r()*12,y+r()*20,1+r(),1+r());
        }
      }
      for(let q=-124;q<126;q+=54)for(let k=-122;k<126;k+=3){
        g.fillStyle=s>.73?'#ffd493':'#ffae5a';g.globalAlpha=.45+r()*.55;
        g.fillRect(q,k,1.8,1.8);g.fillRect(k,q-3,1.8,1.8);
      }
      g.restore();
    }
    for(let i=0;i<20;i++){
      g.strokeStyle=i%4?'#95501e':'#efb667';g.lineWidth=i%4?1.2:1.85;g.beginPath();
      const x=r()*2048;
      if(i%2){g.moveTo(x,0);g.bezierCurveTo(x+1400*r(),500,x-900*r(),1280,x,2048);}
      else {g.moveTo(0,x);g.bezierCurveTo(500,x-1200*r(),1280,x+735*r(),2048,x);}
      g.stroke();
    }
    for(let i=0;i<17;i++){
      const x=r()*2048,y=r()*2048;
      g.beginPath();g.ellipse(x,y,r()*114+12,r()*87+15,r()*2,0,Math.PI*2);
      g.strokeStyle=i%3?'#a2532e':'#f0aa65';g.lineWidth=i%3?.9:1.66;g.stroke();
      const glow=g.createRadialGradient(x,y,1,x,y,83);
      glow.addColorStop(0,'#ffb27651');glow.addColorStop(1,'#8a582000');
      g.fillStyle=glow;g.fillRect(x-83,y-83,166,166);
    }
  },true,true);
}
export function makeSky(U,scene,quality){
  U.city={value:town()};
  U.cloud={value:weather()};
  const layer=new T.WebGLRenderTarget(320,180,{type:T.HalfFloatType,depthBuffer:false});
  U.cloudLayer={value:layer.texture};
  const volume=new T.Scene();
  const steps=quality==='low'?26:quality==='ultra'?64:44;
  const cloudBox=new T.Mesh(new T.BoxGeometry(2,2,2),shader(U,skyV,volumeF,{defines:{STEPS:steps,RATE:(38/steps).toFixed(4)},depthWrite:false,depthTest:false,side:T.BackSide}));
  cloudBox.frustumCulled=false;volume.add(cloudBox);
  const ob=new T.Mesh(new T.BoxGeometry(2,2,2),shader(U,skyV,skyF,{depthWrite:false,side:T.BackSide}));
  ob.frustumCulled=false;ob.renderOrder=8;scene.add(ob);
  const blocks=towers(U,scene);
  return {update({t}){ob.visible=t>21.9;blocks.visible=t>35.47;},render(renderer,cam){
    if(!ob.visible)return;
    renderer.setRenderTarget(layer);renderer.render(volume,cam);
  },resize(w,h){let scale=quality==='low'?.22:quality==='ultra'?.43:.334;layer.setSize(Math.round(w*scale),Math.round(h*scale));}};
}
