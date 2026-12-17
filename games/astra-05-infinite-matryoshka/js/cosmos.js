import * as T from '../vendor/three.js';
import {seed,TAU,step} from './path.js';
import {uni} from './gl.js';

const discFns=`
float discAngle(float t){return .33+.038*t-.23*smoothstep(8.,14.,t);}
float squash(float t){return 1.37+.169*sin(.23*t);}
vec2 destination(float t){
 return vec2(.437,-.147)*smoothstep(6.99,12.39,t)+vec2(-.043,.021)*smoothstep(11.6,15.6,t);
}
`;
const space=discFns+`
uniform sampler2D spiral,weather;
vec3 backdrop(vec2 v,float st,float density){
  vec2 p=v*density+37.;
  vec2 i=floor(p),r=hash2(i),d=fract(p)-.13-.74*r;
  float light=hash(i+32.2);
  float dotR=.018+pow(light,18.)*.063;
  float inv=dotR/max(dotR,res.y>0.?density*1.1/res.y:.01);
  float a=ga(length(d)*inv/dotR);
  return mix(vec3(.53,.72,1.),vec3(1.,.75,.56),r.y)*(a*inv*inv*sq(light)*(.6+sq(light)*1.75))*step(st,r.x);
}
vec3 nebula(vec2 v){
  float approach=ramp(7.,12.,et);
  vec2 dp=v*.298;
  vec3 base=texture2D(weather,dp+.355).rgb;
  vec3 c=vec3(0.);
  float field=0.;
  // Semi-transparent emission plates, local depths and independent advection.
  for(int i=0;i<4;i++){
    float l=float(i);
    vec2 offset=vec2(.203,.116)*l;
    float distance=exp2(-.48*(et-11.)+.73*l);
    vec2 pos=rot(l*.95)*v*distance*.41+offset+base.gb*.026;
    vec3 stack=texture2D(weather,pos).rgb;
    float cloud=ramp(.28,.77,stack.x*.6+.4*stack.z);
    float variation=sq(ramp(.17,.82,stack.g));
    float bands=ga((stack.r+.19*stack.g-.69)*8.67);
    vec3 gas=mix(vec3(.19,.05,.31),vec3(.034,.18,.48),ramp(.29,.69,stack.g+.11*base.g));
    gas+=vec3(.371,.046,.13)*variation*bands;
    float filament=ga((stack.r+.21*base.g-.507)*34.);
    gas+=vec3(.074,.13,.247)*filament*ramp(.32,.8,stack.b);
    c+=gas*(.019+sq(cloud)*(.14+bands*.413));
    c*=exp(-(.24+.83*variation)*(1.-cloud));
    field+=cloud;
  }
  return c*(.18+.229*field)*approach;
}
vec3 blueSun(vec2 p,float radius){
  float d=max(.00001,length(p));
  float x=abs(p.x),y=abs(p.y);
  float f=radius/(d+radius*.031);
  float jet=exp(-y/(.00038+.004*radius))*exp(-x/(.04+radius*4.));
  jet+=.21*exp(-y/(.002+radius*.032))*exp(-x/(.024+radius*4.));
  float cross=ga((p.y+p.x*.72)*920.)*exp(-d/(.004+radius*.46));
  cross+=ga((p.y-p.x*1.39)*684.)*exp(-d/(.004+radius*.41));
  float ring=.073*ga((d-.74*radius)*228.);
  float a=atan(p.y,p.x);
  float ray=ramp(.008,.14,radius)*(.32+.5*noise(vec2(a*79.,.4))+.18*noise(vec2(a*351.,.3)))*exp(-d/(radius*1.65));
  float flare=ga(sin(a*5.+.48)*16.)*ramp(.01,.09,radius)*exp(-d/(radius*1.21));
  float ring2=ga((d/radius-3.86)*4.38)*ramp(.029,.14,radius);
  return vec3(.248,.536,1.36)*(f*f+.196*f+ray*.59)+vec3(.72,.95,1.21)*(.059*f*f*f+ring)+
    vec3(.139,.37,1.)*(jet+cross*.72+flare*.36)*ramp(.001,.022,radius)+vec3(.005,.014,.031)*ring2;
}
void main(){
 vec2 pos=screen(),p=rot(roll)*(pos-ec);
 vec2 v=rot(-discAngle(et))*(p/gr);v.y*=squash(et);
 v+=destination(et);
 float d=length(v);
 vec3 col=vec3(.00071,.00124,.00466);
 if(d<1.&&et<15.7){
   vec3 pix=texture2D(spiral,clamp(.5+.5*v,.001,.999),-.63).rgb;
   vec3 plate=pix*pix;
   float peak=max(max(plate.x,plate.y),plate.z);
   vec3 disk=plate/max(.024,1.-peak);
   float lit=1.42+.29*ramp(4.,8.,et);
   col+=disk*lit*ramp(15.7,11.8,et)*ramp(.02,.12,1.-d);
   col+=vec3(.19,.10,.084)*ga(d*9.);
 }
 vec2 uv=rot(roll*.28)*(pos-ec)*mix(.15/max(gr,.09),.9,ramp(2.,9.,et));
 float density=ramp(-3.,6.,et);
 col+=backdrop(uv,.78,51.)*(.162+.34*density);
 col+=backdrop(uv,.89,26.)*(.33+.96*density);
 if(et>7.)col+=nebula(p)*ramp(19.7,14.81,et);
 // A distant dust sheet behind the star. The low-contrast band remains
 // motionless with respect to the backdrop during the orbit.
 if(et>15. && et<23.){
   vec2 haze=rot(-.41)*p*vec2(.184,.49)+vec2(.01*et,.16);
   vec3 gas=texture2D(weather,haze).rgb;
   float filament=ga((haze.y+.11*gas.b+.084)*3.75);
   float stardust=pow(sat(gas.r*.841+gas.g*.45),3.);
   col+=vec3(.022,.026,.111)*filament*stardust*ramp(15.,18.5,et)*ramp(23.,21.7,et);
 }
 if(et>10.45){
   float m=ramp(16.26,19.64,et);
   vec2 sun=vec2(.439,.211)*m+vec2(.021,-.026)*ramp(14.3,11.,et);
   float size=.0021*exp(.907*(min(et,16.8)-11.91));
   size=mix(size,.083,ramp(16.74,19.3,et));
   col+=blueSun(p-sun,size)*ramp(10.45,12.,et);
   col+=vec3(.020,.042,.128)*ga(length(p-sun)*2.73)*ramp(10.45,11.3,et);
   float flare=ramp(.024,.114,size);
   col+=vec3(.008,.019,.043)*flare*ga(length(p+sun*.82)*11.8);
   col+=vec3(.005,.007,.017)*flare*ga((length(p+sun*.68)-.098)*90.6);
 }
 gl_FragColor=vec4(col,1.);
}
`;
const globe=`
uniform sampler2D vortices,weather;
float lightning(vec2 uv,float m){
  float j=sin(m*2.31+time*3.43);
  return (ga(j*9.)+.36*ga((j-.24)*18.))*ga(length(uv)*24.);
}
void main(){
 vec2 p=rot(roll)*screen();
 vec2 center=vec2(.184,-.042)*ramp(15.7,17.25,time)*ramp(18.42,17.,time)
              -vec2(.042,.026)*ramp(17.,18.78,time);
 center-=pr*vec2(.39,.235)*ramp(19.7,23.53,time);
 vec2 q=(p-center)/pr;
 float d=length(q),edge=1.-d;
 vec3 col=texture2D(tex,u).rgb;
 vec3 L=normalize(vec3(.856,.504,.209+.27*ramp(21.,25.,time)));
 float sun=dot(normalize(vec2(.0001)+q),L.xy);
 float on=ramp(16.92,17.74,time);
 vec3 scatter=mix(vec3(.002,.019,.076),vec3(.066,.486,1.29),ramp(-.64,.87,sun));
 float rim=exp(-abs(edge)*67.);
 if(d<=1.002){
   vec3 n=normalize(vec3(q,sqrt(max(0.,1.-d*d))));
   float mu=dot(n,L);
   vec2 uv=vec2(.5+atan(n.x,n.z)/TW,.515+asin(clamp(n.y,-.9999,.9999))/PI);
   uv.x+=.0098*(time-19.);
   vec2 coord=uv+vec2(.0017,.00048)*(time-19.);
   vec3 cover=texture2D(vortices,coord,-.31).rgb;
   vec3 fine=texture2D(weather,uv*2.62).rgb;
   vec3 hull=texture2D(weather,uv*6.47).rgb;
   vec3 alt=texture2D(vortices,coord+vec2(-.005,.002)*(time-19.)).bgr;
   vec2 shadowUV=vec2(.0021,.0014)*(1.32-.71*mu);
   float occluder=texture2D(vortices,coord+shadowUV).r;
   float bump=texture2D(vortices,coord+shadowUV*.14).r;
   float high=ramp(.49,.82,alt.r+.037*fine.g);
   float weathering=dot(cover.rg,vec2(.768,.232))+.132*(fine.g-.5)+.122*(hull.r-.46);
   float cloud=ramp(.389,.689,weathering);
   float surfaceLight=max(0.,mu)*.77+.183*ramp(-.19,.3,mu);
   float absorption=exp(-1.87*ramp(.41,.74,occluder));
   float dark=1.-ramp(-.12,.23,mu);
   float depths=ramp(.17,.89,.46*fine.b+.39*fine.r+.15*hull.b);
   vec3 sea=mix(vec3(.002,.037,.094),vec3(.007,.29,.272),depths);
   float fres=pow(1.-n.z,4.);
   vec3 ocean=sea*surfaceLight*(.21+absorption)+vec3(.002,.019,.049)*(.13+fres);
   vec3 H=normalize(L+vec3(0.,0.,1.));
   float spec=max(dot(H,n),.0001);
   float glitter=pow(spec,318.)*(.88+2.84*noise(uv*2707.))+pow(spec,53.)*.24;
   ocean+=vec3(.78,1.04,1.3)*glitter*absorption;
   vec3 cirrus=mix(vec3(.414,.63,.742),vec3(1.32,1.26,1.13),ramp(.02,.62,mu));
   float normal=sat(.66+2.47*(cover.r-bump)+.31*(hull.r-.45));
   cirrus*=((.14+.88*surfaceLight)*(.37+.89*normal)*(.46+.68*cover.g));
   cirrus*=mix(vec3(.051,.097,.182),vec3(1.),ramp(-.17,.18,mu));
   vec3 body=mix(ocean,cirrus,cloud);
   body=mix(body,vec3(.613,.82,1.)*(.024+surfaceLight),high*.48);
   float scatterSun=ramp(-.4,.38,mu);
   body+=vec3(.005,.111,.203)*(.04+.51*fres+.65*scatterSun*pow(1.-n.z,1.83));
   body+=vec3(.001,.002,.004)*dark;
   float bolt=lightning(uv-vec2(.403,.44),1.)+lightning(uv-vec2(.465,.292),1.7);
   bolt+=lightning(uv-vec2(.323,.518),1.94)+lightning(uv-vec2(.418,.519),3.94);
   float branches=ga((texture2D(weather,uv*11.4).x-.481)*71.);
   body+=vec3(.129,.219,.777)*bolt*(.054+cloud)*dark*(1.91+branches*2.3);
   body+=scatter*(rim*.62+.39*pow(1.-n.z,3.2));
   col=mix(col,body,on*ramp(-.0018,.0015,edge)*ramp(-.75,.006,edge*pr*res.y));
 }
 float bright=.22+.95*pow(max(0.,sun),8.);
 col+=scatter*on*bright*(.84*rim+.083*exp(-abs(edge)*11.));
 col+=vec3(.006,.093,.316)*on*ramp(.55,-.43,sun)*exp(-abs(edge)*24.);
 col+=vec3(.39,.68,1.)*on*ga(edge*231.)*bright;
 gl_FragColor=vec4(col,1.);
}
`;

function particles(s){
  const geom=new T.BufferGeometry(),armCount=1<<20, nearCount=23132,count=armCount+nearCount;
  const pos=new Float32Array(count*3),a=new Uint8Array(count*2),r=seed(81701);
  for(let i=0;i<count;i++){
    if(i<nearCount){
      pos[i*3]=r()*2-1; pos[i*3+1]=r()*2-1; pos[i*3+2]=r();
    }else{
      const radius=.009+.94*r()*Math.sqrt(r());
      const t=2.045*Math.log(radius+.074)+(i&1)*Math.PI+(r()+r()+r()-1.5)*.81;
      pos[i*3]=Math.cos(t)*radius;pos[i*3+1]=Math.sin(t)*radius;
      pos[i*3+2]=(r()+r()-1)*(.051+.21*radius);
    }
    a[i*2]=255*r();a[i*2+1]=255*r();
  }
  geom.setAttribute('position',new T.BufferAttribute(pos,3));
  geom.setAttribute('metal',new T.BufferAttribute(a,2,true));
  // Interleaved, deterministic LOD; integrated faint stellar light is retained in the disc atlas.
  const uniforms={...s.U,nearCount:uni(nearCount),lod:uni(1)};
  const shader=new T.ShaderMaterial({uniforms,blending:T.AdditiveBlending,transparent:true,depthTest:false,depthWrite:false,
  vertexShader:discFns+`
   uniform vec2 res,ec;
   uniform float gr,et,roll,nearCount,lod;
   attribute vec2 metal;
   varying vec3 tint;
   varying vec2 direction;
   varying float trail;
   mat2 rotate(float t){float c=cos(t),s=sin(t);return mat2(c,s,-s,c);}
   void main(){
     float bright=pow(metal.y,16.);
     vec2 p;float bw,gain;
     float amt=smoothstep(7.,12.,et);
     if(float(gl_VertexID)<nearCount){
       float progress=position.z-.165*max(0.,et-8.04);
       float distance=exp2(fract(progress)*7.2-4.6);
       p=position.xy/distance;
       p=rotate(.023*et-roll)*p;
       bw=(.78+3.16*bright)*(.63+.29/distance);
       gain=(.07+1.84*bright)*smoothstep(8.,11.,et)*(1.-smoothstep(15.,17.66,et));
       gain*=smoothstep(.018,.81,distance)*(1.-smoothstep(2.36,6.,distance));
       gain*=.8+.2*sin(23.*position.z+3.1*et);
       trail=min(7.3,amt*length(p)*.011*res.y);
     }else{
       vec2 xy=position.xy-destination(et);xy.y/=squash(et);
       float depth=1./gr-position.z;
       p=rotate(discAngle(et)-roll)*xy/max(depth,.00001);
       float lineScale=res.y/720.;
       float flux=min(1.,gr*.34*lineScale);
       gain=(.011+.84*bright)*flux*flux*(1.-smoothstep(12.73,15.4,et));
       gain*=(1.-smoothstep(.58,.94,length(position.xy)))*step(.00001,depth);
       gain*=lod;
       bw=clamp(.61*lineScale+(.134+2.18*bright)*sqrt(gr)*lineScale,.65,6.);
       trail=amt*length(p)*.00263*res.y;
     }
     tint=mix(vec3(.49,.68,1.19),vec3(1.33,.77,.39),metal.x*metal.x)*gain;
     direction=normalize(p+vec2(.0001));
     trail=1.+trail/max(.67,bw);
     gl_PointSize=clamp(bw*trail,1.,17.);
     gl_Position=vec4((p+ec)*vec2(1.125,2.),0.,1.);
   }`,
   fragmentShader:`
    varying vec3 tint;
    varying vec2 direction;
    varying float trail;
    void main(){
      vec2 d=gl_PointCoord-vec2(.5);d.y=-d.y;
      vec2 q=vec2(dot(d,direction),dot(d,direction.yx*vec2(-1.,1.))*trail);
      gl_FragColor=vec4(tint*exp(-dot(q,q)*15.5),1.);
    }`});
  const pts=new T.Points(geom,shader);pts.frustumCulled=false;
  const camera=new T.OrthographicCamera();
  return p=>{
    if(p.e<.62||p.e>=17.66)return;
    const density=s.quality==='low'?.073:1;
    let n=Math.min(1,density*(.077+.923*step(4.,8.,p.e)));
    uniforms.lod.value=(1/Math.sqrt(n))*step(.62,4.,p.e);
    geom.setDrawRange(0,nearCount+(p.e>15.4?0:Math.floor(n*armCount)));
    s.renderer.render(pts,camera);
  };
}
export function cosmos(s){
  const disc=s.layer(space),planet=s.layer(globe),stars=particles(s);
  return function(p,out,scratch){
    let next=p.e>16.92;
    s.draw(disc,next?scratch:out);stars(p);
    if(next)s.draw(planet,out,scratch);
  };
}
