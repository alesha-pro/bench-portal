import * as T from './lib/three.js';
import {generator} from './timeline.js';
import {marrow,tesserae,skyProbe} from './textures.js';

export const common=`
uniform float uTime,uBeat,uInside,uMaturity;
uniform sampler2D uBone,uCell;
uniform samplerCube uSky;
varying vec3 vPos,vNormal;
varying vec3 vNatural;
varying vec2 vUv;
varying vec4 vData;
const vec3 teal=vec3(.057,1.,.682);
const vec3 amber=vec3(1.,.4,.094);
const vec3 crimson=vec3(1.,.026,.014);
const vec3 blue=vec3(.024,.233,1.);
const vec3 heart=vec3(0.,10.16,-44.8);
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float bell(float x){return exp(-x*x);}
float flash(float t){return bell((t-1.908)*13.);}
float rhythm(float t){
  float f=fract((t-53.18)/1.12+.35)-.35;
  return bell(f*20.)+.55*bell((f-.187)*22.);
}
float shiver(vec3 p){
 float r=length(heart-p);
 return rhythm(uTime-.029*r-.0017*r*r)*smoothstep(32.,41.,uTime);
}
`;
export const growVertex=common+`
attribute vec3 aCenter;
attribute vec4 aData;
attribute vec4 aBud;
void main(){
 float kind=aData.y;
 float age=uTime-aData.x;
 vec3 w=position;
 vec3 N=normal;
 float onset=0.;
 if(kind>7.5&&kind<9.5) {
   vec3 center=vec3(0.,.265,-1.6);
   vec3 off=w-center;
   float heartRate=.5+.5*sin(uTime*6.-.4);
   float tear=smoothstep(1.826,2.18,uTime);
   float grow=1.+.067*heartRate+.093*flash(uTime);
   float curl=sin(off.x*31.+uTime*2.)*cos(off.z*64.-off.y*29.);
   w=center+off*grow*(1.+.033*curl+tear*(1.2+curl)*2.);
   if(kind>8.5)w+=sin(w.zxy*22.+uTime*2.)*.005;
 } else if(kind>5.5&&kind<7.5) {
   vec3 p=position-heart;
   float time=uTime-.026*p.y;
   float pressure=rhythm(time);
   float twist=pressure*(.094-.039*p.y)+.018*sin(time*2.);
   mat2 rot=mat2(cos(twist),sin(twist),-sin(twist),cos(twist));
   p.xz=rot*p.xz;
   N.xz=rot*N.xz;
   p.xz*=1.-pressure*(.124-.02*p.y);
   p.y*=1.+pressure*.051;
   p.y+=.046*sin(time*2.2)+pressure*.083;
   w=heart+p*smoothstep(0.,1.,age);
 } else {
  float cambium=smoothstep(0.,.124+.68*min(.85,aData.z),age);
  if(kind>11.5){
   float wing=smoothstep(0.,1.017,age);
   vec3 span=position-aCenter;
   vec3 tangent=normalize(vec3(span.z+.001,0.,-span.x));
   w=aCenter+span*wing+tangent*length(span)*.47*sin(wing*3.141593);
  } else {
   vec3 offset=position-aCenter;
   float mature=1.+.038*sin(2.2*uTime+uv.y*3.1+aData.w)*exp(-max(age,0.));
   w=aCenter+offset*(.37+.63*smoothstep(.03,1.57,age))*sqrt(cambium)*mature;
   if(age<0.&&aBud.w> -100.){
    w=mix(aBud.xyz,aCenter,sat((uTime-aBud.w)/max(.00001,aData.x-aBud.w)));
    age=0.;
   }
   if(kind>1.5&&kind<2.5)w.y-=.325*smoothstep(16.,24.,uTime);
  }
  float breath=(.0095*sin(uTime*1.61+.14*w.z)+.014*uBeat*smoothstep(32.,42.,uTime))*smoothstep(0.,9.,position.y);
  w.x*=1.+breath;
  w.y*=1.+breath*.461;
 }
 vNormal=N;vPos=w;vUv=uv;vData=vec4(age,aData.yzw);vNatural=position;
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;

const light=`
uniform highp sampler2D uShadow;
uniform mat4 uLightMat;
uniform vec2 uTexel;
uniform float uDark;
// PCSS in the local coordinate system of the growing west front.
float shadowAt(vec3 p,vec3 N){
 if(uDark<.001)return 1.;
 vec4 v=uLightMat*vec4(p+N*.035,1.);
 vec3 q=v.xyz*.5+.5;
 if(any(lessThan(q,vec3(.002)))||any(greaterThan(q,vec3(.998))))return 1.;
 float z=q.z-.00026;
 vec2 search=uTexel*3.79;
 vec4 d=vec4(texture2D(uShadow,q.xy+search*vec2(.97,.37)).r,texture2D(uShadow,q.xy+search*vec2(-.27,.93)).r,
             texture2D(uShadow,q.xy-search*vec2(.97,.37)).r,texture2D(uShadow,q.xy-search*vec2(-.27,.93)).r);
 vec4 blockD=max(vec4(0.),vec4(z)-d);
 float pen=min(4.78,.86+31.7*dot(vec4(1.),blockD));
 vec2 ph=vec2(.71,.28);
 float vsm=0.;
 for(int j=0;j<8;j++){
   vec2 x=q.xy+uTexel*pen*ph*(.29+.131*float(j));
   float d0=texture2D(uShadow,x).r;
   vsm+=smoothstep(-.00032,.00023,d0-z);
   ph=mat2(-.7374,.6755,-.6755,-.7374)*ph;
 }
 return mix(1.,.039+.961*vsm*.125,uDark);
}
// The wet coat is a GGX microfacet lobe, on top of a warm translucent substrate.
float distribution(vec3 N,vec3 V,vec3 L,float rough){
 vec3 H=normalize(V+L);
 float n=sat(dot(N,H)),ndv=sat(dot(N,V)),ndl=sat(dot(N,L));
 float a=rough*rough;float a2=a*a;
 float d=a2/(3.14159*sq((n*n)*(a2-1.)+1.)+.00001);
 float k=sq(rough+1.)*.125;
 return min(9.,d*.25*ndl/((ndv*(1.-k)+k)*(ndl*(1.-k)+k)));
}
vec4 triplanar(vec3 w,vec3 N) {
 vec3 wt=abs(N);wt*=wt;wt/=dot(wt,vec3(1.))+.0001;
 return texture2D(uBone,w.xy).rgba*wt.z+texture2D(uBone,w.zy).rgba*wt.x+texture2D(uBone,w.xz).rgba*wt.y;
}
vec3 stain(vec3 p) {
 vec2 pos=vec2((p.z-p.y*.58-p.x*.25)/6.4,p.x*.124-p.y*.101);
 vec3 cell=texture2D(uCell,pos*vec2(.231,.416)).rgb;
 float mode=sin(3.14159*pos.x+.31*pos.y)*.76+.42*(cell.g-.5)+.24*sin(pos.y*18.);
 vec3 pigment=mix(crimson,amber,smoothstep(-.53,-.06,mode));
 pigment=mix(pigment,blue,smoothstep(.12,.29,mode));
 pigment=mix(pigment,vec3(.037,.71,1.),smoothstep(.73,.96,mode));
 float sill=pow(max(0.,sin(3.14159*fract(pos.x))),.79);
 return pigment*(.04+cell.r)*(.25+cell.g)*sill;
}
vec3 fog(vec3 c,vec3 p) {
 float d=length(cameraPosition-p);
 float far=smoothstep(2.15,7.,uTime);
 float inAir=1.-exp(-max(0.,d-1.6)*mix(.0078,.023,uInside));
 float ground=exp(-max(0.,p.y)*.53);
 vec3 col=mix(vec3(.003,.012,.016),vec3(.013,.03,.051),uInside);
 col+=ground*mix(vec3(.004,.009,.005),vec3(.012,.005,.003),uInside);
 return mix(c,col,far*inAir*.83);
}
`;

const bone=common+light+`
void main(){
 float kind=vData.y,age=vData.x;
 if(age<-.005)discard;
 vec3 V=normalize(cameraPosition-vPos);
 vec3 N=normalize(vNormal);
 N*=dot(V,N)<0.?-1.:1.;
 vec4 h=triplanar(vPos*.234,N);
 vec4 micro=texture2D(uBone,vec2(vUv.x*.19,vUv.y*.085)+vPos.xz*.067);
 float ribs=.5+.5*cos(vUv.x*7.+vUv.y*1.9+h.b*2.);
 vec3 bumps=vec3(h.r-.5,h.g-.5,micro.r-.5);
 N=normalize(N+bumps*.281+vec3(h.a-.5)*.081);
 float rim=pow(1.-sat(dot(V,N)),3.);
 vec3 R=reflect(-V,N);
 float gold=1.-smoothstep(.12,.4,abs(kind-1.));
 float nerve=1.-smoothstep(.19,.4,abs(kind-3.));
 float shell=1.-smoothstep(.22,.5,abs(kind-4.));
 float opal=1.-smoothstep(.21,.5,abs(kind-10.));
 vec3 ivory=mix(vec3(.126,.071,.042),vec3(.916,.797,.652),h.b);
 vec3 base=mix(ivory,vec3(.157,.063,.022),gold);
 base=mix(base,vec3(.039,.045,.051),shell);
 base*=.48+.29*micro.b+.159*ribs+.218*h.a;
 vec3 L=normalize(vec3(-.797,.682,.394));
 vec3 back=normalize(vec3(.52,.637,-.703));
 vec3 H=normalize(vec3(-vPos.x,7.-vPos.y,-45.-vPos.z));
 float gate=smoothstep(.2,5.5,-vPos.z);
 float visibility=shadowAt(vPos,N);
 float direct=(1.-.983*uInside*gate)*visibility;
 float key=max(0.,dot(L,N)*.843+.157);
 float wrap=max(0.,dot(back,N)*.72+.28);
 float rough=.267+.183*micro.a;
 vec3 sky=textureLod(uSky,R,rough*5.).rgb;
 vec3 field=textureLod(uSky,N,5.).rgb;
 vec3 fromWindow=stain(vPos);
 vec3 S=normalize(vec3(1.,.49,.54));
 float glass=uMaturity*gate;
 float edge=exp(-max(0.,age)*3.4);
 float plane=smoothstep(0.,1.5,vPos.y);
 float pulse=shiver(vPos);
 float sweep=bell((vPos.z+(uTime-28.96)*5.39)*.292)+.482*bell((vPos.z+(uTime-31.46)*5.39)*.423);
 float trans=pow(sat(-dot(N,L)),2.)*(.112+rim*.216);
 vec3 warm=vec3(1.75,1.288,.842);
 vec3 cold=vec3(.141,.426,.521);
 vec3 illum=direct*warm*(key+trans)+cold*(wrap*wrap+.14*rim)+field*.143;
 illum+=glass*fromWindow*(.128+sat(dot(S,N)))*1.07;
 illum+=vec3(.071,.11,.22)*glass*sat(dot(H,N));
 float cut=1.-smoothstep(36.,43.,uTime)*smoothstep(.12,1.6,abs(vPos.x))*.49;
 vec3 spec=direct*distribution(N,V,L,rough)*warm*.17+.218*cold*distribution(N,V,back,rough);
 spec+=sky*(.023+.066*gold+.167*rim)*(.26+.74*visibility);
 spec+=glass*fromWindow*.127*distribution(N,V,S,rough);
 vec3 col=base*illum*.684+spec;
 col*=cut*(.49+.38*plane+.19*h.b);
 col+=teal*(edge*1.968+bell(age*1.04-.47)*.115+(.047+.413*nerve)*rim*(1.-uMaturity*.89));
 col+=teal*nerve*(.061+2.91*sweep+1.32*pulse)*(.37+.733*micro.a);
 col+=vec3(.056,.473,.346)*sweep*(rim+h.b*.22);
 col+=amber*opal*(1.131+rim+1.6*pulse);
 col+=vec3(.69,.141,.051)*pulse*(.07+rim*.391);
 gl_FragColor=vec4(fog(col,vPos),1.);
}`;

const glass=common+light+`
void main(){
 if(vData.x<=0.)discard;
 vec3 V=normalize(cameraPosition-vPos);
 float oculus=step(12.5,vData.y);
 vec2 uv=vUv;
 vec2 q=uv*vec2(.432,1.706);
 q.x+=.041*sin(q.y*11.+vData.w);
 vec3 v=texture2D(uCell,q).rgb;
 float side=.5+.5*cos(uv.y*12.77+uv.x*3.43+vData.w*2.);
 float rib=.5+.5*cos(uv.y*32.+uv.x*8.+.4*v.g);
 float lead=smoothstep(.168,.317+fwidth(v.r)*.092,v.r);
 float chroma=sin(uv.y*9.1+uv.x*1.63+vData.w*2.16)*.687+.722*(v.g-.5);
 vec3 ruby=vec3(.76,.004,.026),sapphire=vec3(.012,.081,.736);
 vec3 color=mix(ruby,vec3(1.,.318,.021),smoothstep(-.48,-.314,chroma));
 color=mix(color,sapphire,smoothstep(-.092,.083,chroma));
 color=mix(color,vec3(.003,.429,.926),smoothstep(.624,.876,chroma));
 color=mix(color,vec3(1.,.766,.367),smoothstep(.82,.993,v.g)*.75);
 float phase=(.7+abs(dot(normalize(vNormal),V)))*(.612+v.b*.112+.136*sin(uv.y*4.));
 vec3 film=.5+.5*cos(phase*vec3(15.8,20.28,24.98)+vec3(.1,2.,4.));
 color*=.8+.587*film;
 float pop=bell((vData.x-1.)*1.28);
 vec3 tile=color*(.196+.631*side+.25*rib+.984*pop+.472*v.g)*(.171+.58*(1.-v.b));
 vec3 col=mix(vec3(.011,.006,.004),tile,lead);
 col*=1.+oculus*.426;
 col*=1.-.218*uInside;
 col*=1.-.847*smoothstep(30.,42.,uTime)*smoothstep(25.,41.,-vPos.z);
 col+=teal*pop*(1.-lead)*.66;
 gl_FragColor=vec4(fog(col,vPos),1.);
}`;

const root=common+`
void main(){
 if(vData.x<0.)discard;
 float tip=bell((vData.x-.1)*4.56);
 float tail=exp(-vData.x*.656);
 vec3 V=normalize(cameraPosition-vPos);
 float rim=pow(1.-abs(dot(V,normalize(vNormal))),2.);
 vec3 col=mix(vec3(.004,.052,.036),teal,tail);
 float h=texture2D(uBone,vPos.xz*.542).b;
 col*=.28+.86*rim+.26*sin(6.*uTime+vUv.y*12.+vData.w);
 col+=tip*vec3(.711,6.1,3.516);
 col+=tail*rim*vec3(.163,.634,.376);
 col*=.44+.832*h;
 col*=.39+.61*smoothstep(2.11,3.29,uTime);
 col*=1.-smoothstep(16.,24.2,uTime);
 gl_FragColor=vec4(col,1.);
}`;

const seedFragment=common+light+`
void main(){
 vec3 V=normalize(cameraPosition-vPos),N=normalize(vNormal);
 float rim=1.-abs(dot(N,V));
 float time=uTime,shock=flash(time);
 float p=.52+.48*sin(time*6.-.4);
 float hair=step(8.5,vData.y);
 vec4 h=triplanar(vPos*3.1,N);
 vec3 cell=texture2D(uCell,vUv*vec2(1.71,1.037)+.042*h.rg+.005*time).rgb;
 float vein=1.-smoothstep(.043,.172,cell.r);
 float breakUp=smoothstep(1.894,2.41,time);
 if(h.b<breakUp*1.14)discard;
 N=normalize(N+vec3(h.rg-.5,h.a-.5)*.244);
 vec3 R=reflect(-V,N);
 vec3 coat=textureLod(uSky,R,.6).rgb;
 vec3 col=mix(vec3(.001,.012,.007),vec3(.046,.311,.154),h.b*cell.g);
 col*=.27+.35*h.a+.49*p;
 col+=vec3(.021,.622,.498)*(.39+p)*rim*rim;
 col+=vec3(.055,.366,.223)*p*vein;
 col+=pow(1.-rim,10.)*vec3(.385,1.931,.615)*p*cell.g;
 col+=vec3(1.,.721,.167)*pow(1.-rim,53.)*(.22+1.046*p);
 col+=max(0.,dot(N,normalize(vec3(-.3,.61,.71))))*vec3(.04,.23,.091);
 col+=coat*(.073+.286*rim);
 col+=vec3(.37,.96,.81)*pow(sat(dot(N,normalize(vec3(-.36,.45,.75)))),39.);
 col=mix(col,vec3(.028,.253,.177)*(.112+rim+p*.29)+coat*.136,hair);
 col*=1.+shock*6.287;
 gl_FragColor=vec4(col,1.);
}`;

const chrome=common+light+`
uniform samplerCube uHall;
uniform sampler2D uWest;
void main(){
 vec3 N=normalize(vNormal),V=normalize(cameraPosition-vPos);
 N*=dot(N,V)<0.?-1.:1.;
 vec4 h=triplanar(vPos*.625,N);
 N=normalize(N+.0187*vec3(h.rg-.5,h.b-.5));
 vec3 R=reflect(-V,N);
 float f=pow(1.-sat(dot(N,V)),4.);
 float tube=step(6.5,vData.y);
 vec3 hall=textureLod(uHall,R,1.064).rgb;
 vec3 sky=textureLod(uSky,R,.731).rgb;
 vec3 col=(hall*1.32+sky*.354)*vec3(.807,.956,1.);
 float band=pow(sat(dot(R,normalize(vec3(-.634,.721,.098)))),31.);
 float strip=pow(sat(dot(R,normalize(vec3(.532,-.228,.778)))),67.);
 col+=(vec3(.671,.878,1.)*band+strip*vec3(.7,.42,.187))*.754;
 col+=f*vec3(.116,.231,.317);
 float beat=shiver(vPos);
 col+=.058*beat*amber;
 vec3 vein=mix(vec3(.174,.057,.016),vec3(.026,.102,.078),vData.w);
 vec3 wet=col*.468+vein*(.31+2.31*beat)*(.21+.79*sat(dot(N,normalize(vec3(-.29,.44,.71)))))+vec3(.163,.107,.054)*f;
 col=mix(col,wet,tube);
 // The final impossible reflection is a second render of the living west front.
 // It is projected onto a small convex patch of the moving ventricular wall.
 vec2 st=(vNatural.xy-heart.xy-vec2(-.247,-.211))*vec2(-1.51,1.51);
 vec2 rim=st*(.976+.112*dot(st,st))+.037*N.xy+.00371*(h.rg-.5);
 float frame=(1.-smoothstep(.358,.571,length(rim)))*(1.-tube);
 float transition=smoothstep(50.51,52.436,uTime);
 vec3 memory=texture2D(uWest,.5+rim).rgb*vec3(1.227,1.374,1.546);
 col=mix(col,memory+.117*sky+.127*hall+.026*teal*bell(length(st)*3.),frame*transition);
 gl_FragColor=vec4(fog(col,vPos),1.);
}`;

export function uniforms(renderer){
 const probe=skyProbe(renderer);
 const values={
  uTime:0,uBeat:0,uInside:0,uMaturity:0,uBone:marrow(),uCell:tesserae(),uSky:probe.texture,
  uHall:null,uWest:null,uPixel:new T.Vector2(),uReflection:null,uView:new T.Matrix4(),
  uShadow:null,uLightMat:new T.Matrix4(),uTexel:new T.Vector2(),uDark:0,
 };
 return Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}]));
}
export function materials(U){
 const m={};
 for(const [name,fragmentShader] of Object.entries({bone,glass,seed:seedFragment,hypha:root,heart:chrome})){
  m[name]=new T.ShaderMaterial({uniforms:U,vertexShader:growVertex,fragmentShader,side:T.DoubleSide});
 }
 return m;
}

const stoneVertex=`
 varying vec3 vPos;
 void main(){
  vPos=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(vPos,1.);
 }`;
const ground=common+light+`
uniform vec2 uPixel;
uniform sampler2D uReflection;
void main(){
 vec3 p=vPos;
 vec3 V=normalize(cameraPosition-p);
 vec4 h=texture2D(uBone,p.xz*vec2(.065,.144));
 vec4 g=texture2D(uBone,p.xz*.282);
 vec2 tile=abs(fract((p.xz+.005*g.rg)/vec2(1.381,2.11))-.5);
 float grout=smoothstep(.483,.497,max(tile.x,tile.y));
 float trim=bell((abs(p.x)-2.93)*23.)+bell((abs(p.x)-3.14)*17.);
 float grow=smoothstep(2.,7.,uTime);
 float wet=sat(.17+h.b*.72+g.a*.23);
 float light=grow*(1.-smoothstep(4.,24.,p.z));
 vec2 uv=vec2(gl_FragCoord.x*uPixel.x,1.-gl_FragCoord.y*uPixel.y);
 vec3 reflected=texture2D(uReflection,uv+(h.rg+g.rg-1.)*vec2(.006,.021)*(.352+1.-wet)).rgb;
 vec3 base=vec3(.009,.013,.017)*(.33+h.b)+.042*trim*amber*smoothstep(12.,18.,uTime);
 base+=stain(p)*.079*uMaturity*smoothstep(0.,7.,-p.z);
 float visibility=shadowAt(p,vec3(0.,1.,0.));
 base*=.41+.59*visibility;
 float fresnel=.12+.81*pow(1.-abs(V.y),3.8);
 vec3 col=base*(.26+.74*light)+reflected*(.174+.527*fresnel)*wet;
 col*=1.-.32*grout;
 col*=1.-exp(-.74*(sq(abs(p.x)-5.47)+sq(mod(p.z+3.2,6.4)-3.2)))*.96;
 col=mix(col*.266,col,grow);
 float coast=1.-smoothstep(11.,31.,abs(p.x));
 coast*=1.-smoothstep(49.,72.,abs(p.z));
 gl_FragColor=vec4(fog(col,p)*coast,1.);
}`;
export function floorMesh(U){
 const floor=new T.Mesh(new T.PlaneGeometry(338,338),new T.ShaderMaterial({
  uniforms:U,vertexShader:stoneVertex,fragmentShader:ground,side:T.DoubleSide}));
 floor.rotation.x=-Math.PI/2;floor.position.y=-.025;
 floor.renderOrder=2;floor.name='lacquer';return floor;
}

export function dust(U){
 const n=212000,positions=new Float32Array(3*n),rand=generator(766637);
 const scale=new Float32Array(n);
 for(let i=0;i<n;i++){
  let x=rand()-.5,y=rand(),z=rand()-.5;
  if(i<2400){x*=4.3;y*=2;z=z*3.6-1.6}
  else if(i<3800){x*=5;y*=2;z*=5}
  else {x*=65;y*=39;z=z*123-13.2}
  positions.set([x,y,z],3*i);scale[i]=rand();
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(positions,3));
 g.setAttribute('aSize',new T.BufferAttribute(scale,1));
 const m=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   attribute float aSize;
   uniform float uTime,uInside;
   uniform vec2 uPixel;
   varying vec3 vCol;
   void main(){
    float i=float(gl_VertexID);
    vec3 p=position;
    float a=aSize*22.31;
    float alpha=.109;
    float radius=.012*aSize*aSize;
    if(i<2400.){
     p+=.062*vec3(sin(a+uTime*.71),sin(i+uTime*.3),cos(a+uTime*.74));
     alpha=(.034+.382*pow(aSize,7.))*(1.-smoothstep(1.92,3.76,uTime));
     radius*=.169;
    }else if(i<3800.) {
     float tau=clamp(uTime-1.84,0.,3.);
     p=p*(.023+.86*(1.-exp(-tau*1.53)))+vec3(0.,.265,-1.6);
     alpha=smoothstep(0.,.092,tau)*(1.-smoothstep(.3,1.43,tau))*.736;
     radius*=.315;
    }else{
     p+=.61*vec3(sin(a+uTime*.31),cos(i+uTime*.36),cos(a+uTime*.29));
     alpha*=smoothstep(2.,6.6,uTime);
     alpha*=(.47+.53*sin(a+uTime*1.4))*(.21+1.7*pow(aSize,5.));
    }
    vec4 eye=viewMatrix*vec4(p,1.);
    float depth=-eye.z;
    if(alpha<.001||depth<.065||depth>68.){
     gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;vCol=vec3(0.);return;
    }
    gl_Position=projectionMatrix*eye;
    float size=radius/(uPixel.y*depth);
    gl_PointSize=clamp(size+1.831,1.,37.);
    vec3 cold=vec3(.37,1.,.764);
    vec3 warm=mix(vec3(.236,.644,1.),vec3(1.,.527,.191),aSize);
    vCol=mix(cold,warm,uInside)*alpha*smoothstep(.065,.29,depth)*(1.-smoothstep(23.,68.,depth));
    if(i<2400.){
     gl_PointSize+=3.7*pow(aSize,2.);
     vCol*=1.6;
    }
    float nearLight=exp(-.72*abs(p.x-.455*p.y+3.2));
    gl_PointSize+=uInside*aSize*aSize*nearLight*2.73;
    vCol*=(.61+.37*min(size,1.))*(1.+7.67*nearLight*uInside);
   }`,
   fragmentShader:`varying vec3 vCol;
   void main(){
    vec2 s=gl_PointCoord-.5;
    float f=max(0.,1.-4.*dot(s,s));gl_FragColor=vec4(vCol*f*f,1.);
   }`});
 const obj=new T.Points(g,m);obj.frustumCulled=false;obj.renderOrder=6;return obj;
}
