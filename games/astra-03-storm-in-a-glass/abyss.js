import * as T from "./vendor/three.js";
import {mesh,common,V,group,orb,lit,ring,pbr,S,rand,uniforms,pass} from "./core.js";

// A travelling skeleton with rib bands, flexible dorsal screens and jaw cirri.
const spine=`
vec3 vertebra(float x){
  float swim=smoothstep(2.,47.,x);
  float y=swim*(4.15*sin(.117*x-1.17*t)+1.7*sin(.055*x-.39*t));
  float z=swim*(12.*sin(.086*x-.83*t)-.27*x);
  return vec3(x,y,z);
}
float girth(float x){
  float muzzle=sqrt(sat((x+12.)/12.35));
  return (1.-smoothstep(154.,360.,x))*(.97+.033*cos(.86*x)+.017*sin(x*1.73)+.21*exp(-.005*sq(x-10.)))*muzzle;
}
vec3 skin(float x,float phi){
  float flute=.93+.055*pow(abs(cos(phi*7.+.11*x)),6.)+.023*cos(phi*3.+x*.49);
  float h=girth(x)*flute;
  float skull=1.-smoothstep(-4.,10.,x);
  return vertebra(x)+vec3(0.,7.87*h*cos(phi)*(1.-.25*skull)+.55*skull,8.12*h*sin(phi)*(1.-.19*skull));
}
`;
const bodyVS=common+spine+`
varying vec2 st;
varying vec3 wp,normalW;
void main(){
  float a=uv.x*6.283185;
  float x=372.*uv.y-12.;
  st=vec2(a,x);
  vec3 p=skin(x,a);
  vec3 tx=normalize(skin(x+.015,a)-skin(x-.015,a));
  vec3 ta=normalize(skin(x,a+.003)-skin(x,a-.003));
  normalW=normalize(cross(ta,tx));
  wp=(modelMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
const bodyFS=common+`
varying vec2 st;
varying vec3 wp,normalW;
void main(){
  float a=st.x,b=st.y;
  float d=length(cameraPosition-wp);
  vec3 V=normalize(cameraPosition-wp);
  vec3 N=normalize(normalW);
  vec2 coords=vec2(a*.36,b*.028);
  vec4 skin=texture2D(noiseMap,coords);
  vec4 cells=texture2D(noiseMap,coords*3.15+skin.rg*.037);
  float grain=.5*skin.g+.26*cells.g+.24*cells.b;
  vec3 L=normalize(vec3(-.26,.81,.58));
  float nl=sat(dot(N,L)),nv=abs(dot(N,V));
  float rim=pow(sat(1.-nv),2.72);
  float ripple=texture2D(noiseMap,wp.xz*.017+.006*t).r;
  float shafts=pow(sat(1.-2.9*abs(.47-ripple)),4.);
  vec2 scaleCoord=vec2(15.*a,.98*b);
  scaleCoord.y+=.5*mod(floor(scaleCoord.x),2.);
  vec2 scales=fract(scaleCoord)-.5;
  float velour=1.-smoothstep(.052,.123,abs(length(scales*vec2(1.29,.67))-.406));
  vec3 c=vec3(.001,.004,.018)*(.8+.65*skin.g)+vec3(.004,.032,.054)*grain*nl*nl;
  c+=vec3(.002,.029,.038)*velour*grain*nl*smoothstep(.34,.68,cells.g);
  c+=vec3(.009,.12,.17)*rim*(.24+.76*nl);
  c+=vec3(.006,.073,.105)*shafts*nl*grain*(1.+flash*2.4);
  float br=cos(a*2.);
  float ribbons=a*12.+sin(.42*b+br)*1.71+.67*sin(.79*b-a*8.)+.24*sin(b*2.+5.*a)+skin.g*1.8;
  float filaments=smoothstep(.90,.996,cos(ribbons))*smoothstep(.38,.76,skin.r+cells.b*.22);
  float stripe=sin(.91*b+2.51*br+.91*grain+sin(a*4.61));
  float ribs=smoothstep(.942,.998,stripe)*smoothstep(.48,.83,.24*grain+skin.g);
  vec2 dotfield=vec2(a*12.+.19*sin(.34*b),b*.64+1.44*br);
  vec2 dp=fract(dotfield)-.5;
  float bright=hash(floor(dotfield));
  float dots=(1.-smoothstep(.034,.21,length(dp)))*step(.71,bright);
  float envelope=.625+.375*cos(.267*b-1.6*t+5.*a);
  float emissive=(.54*filaments+.44*ribs+dots*1.57)*envelope;
  float rail=exp(-abs(a-1.06-.097*cos(.29*b))*29.);
  float glow=emissive+rail*(.14+.47*grain);
  glow*=smoothstep(-12.,-2.,b);
  c+=vec3(.008,.73,.774)*max(.0,glow);
  c+=vec3(.009,.25,.26)*pow(sat(dot(N,normalize(L+V))),12.)*grain*(.43+.19*velour);
  c+=vec3(.006,.044,.055)*exp(-.071*abs(b))*smoothstep(.16,1.,sin(a));
  c=mix(c,vec3(.001,.018,.063),1.-exp(-max(0.,d-19.)*.017));
  gl_FragColor=vec4(c,1.);
}`;
const sailVS=common+spine+`
attribute vec4 traits;
varying vec2 st;
varying vec3 wp;
varying float phi;
void main(){
  float x=traits.x, angle=traits.y, span=traits.z, width=traits.w;
  float s=uv.x,v=uv.y;
  float lengthwise=x+s*width;
  float tip=pow(sin(.01+pi*.989*s),.62);
  float ray=v*span*tip;
  float wavy=.46*sin(9.*s+2.41*v-.86*t+.21*lengthwise);
  float curl=angle+(.29*wavy+.09*v)*v;
  vec3 p=skin(lengthwise,angle)*vec3(1.,.985,.985);
  p+=ray*vec3(.71+.38*s,cos(curl),sin(curl));
  p.z+=wavy*ray*.24;
  phi=angle;st=uv;
  wp=(modelMatrix*vec4(p,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`;
const sailFS=common+`
varying vec2 st;varying vec3 wp;varying float phi;
void main(){
  float rib=smoothstep(.51,.976,cos(st.x*72.2));
  float edge=pow(st.y,8.);
  float fleck=texture2D(noiseMap,st*.53+vec2(phi,.0)).g;
  float pulse=.55+.45*sin(wp.x*.4+.81*t);
  vec3 c=vec3(.001,.013,.034)*(.58+fleck)+vec3(.007,.364,.419)*(.36*st.y+.77*edge)*(.08+.52*rib+.31*fleck)*(.44+.61*pulse);
  c=mix(c,vec3(.001,.024,.067),smoothstep(28.,104.,distance(wp,cameraPosition)));
  gl_FragColor=vec4(c,1.);
}`;
const irisFS=common+`
varying vec2 st;
void main(){
  vec2 p=(st-.5)*2.;float d=length(p);
  if(d>1.)discard;
  float a=atan(p.y,p.x);
  vec4 noiseI=texture2D(noiseMap,vec2(a*.132,d*.083));
  float fibers=.47+.33*sin(138.*a+.97*sin(a*31.)+d*1.94)+.17*cos(a*241.+d*4.);
  float iris=smoothstep(.14,.45,d)*(1.-smoothstep(.66,.788,d))*(.044+fibers*.61+noiseI.g*.41);
  float pupilDist=length(p*vec2(5.34+.68*sin(t*2.),1.76));
  float pupil=smoothstep(.87,1.14,pupilDist+noiseI.g*.16);
  float innerRim=exp(-abs(d-.735)*55.)*smoothstep(.21,.69,noiseI.r);
  float outerRim=exp(-abs(d-.91)*53.);
  vec3 c=vec3(.0008,.003,.014);
  c+=mix(vec3(.009,.77,.538),vec3(.021,.174,.271),d)*iris*pupil;
  c+=vec3(.58,.793,.262)*exp(-abs(pupilDist-1.15)*6.7)*fibers*1.18;
  c+=vec3(.021,.19,.16)*smoothstep(.71,.86,noiseI.g)*pupil;
  c+=vec3(.31,.84,.51)*innerRim*.54+vec3(.02,.195,.235)*outerRim;
  float gloss=exp(-length((p-vec2(-.267,.38))*vec2(.75,1.27))*14.);
  gloss+=.58*exp(-length(p-vec2(-.01,.52))*31.);
  c+=vec3(.47,.97,1.)*(gloss*1.13+pow(sat(p.y),4.)*.103);
  c*=1.-smoothstep(.69,.963,d)*.76;
  gl_FragColor=vec4(c,1.);
}`;
function sails(body,u){
  const geometry=[],r=rand(101);
  for(let j=0;j<76;j++){
    const k=j%4;
    const g=new T.PlaneGeometry(1,1,19,4);
    const prop=[];
    for(let i=0;i<g.attributes.position.count;i++){
      prop.push(-6.+Math.floor(j/4)*7.9+1.63*k,[0,.82,2.47,3.1][k],(k===0?5.3:k===2?6.5:3.4)*(.45+.75*Math.sin(.058*j+.47)**2),9.3)
    }
    g.setAttribute("traits",new T.Float32BufferAttribute(prop,4));geometry.push(g)
  }
  const o=mesh(T.mergeGeometries(geometry),new T.ShaderMaterial({uniforms:u,vertexShader:sailVS,fragmentShader:sailFS,side:T.DoubleSide}),body);o.frustumCulled=false;
  const whiskers=[];
  for(let j=0;j<32;j++){
    if(j>5&&j<11)continue;
    const g=new T.PlaneGeometry(1,1,42,6),p=[],a=(j/32)*6.283;
    const size=r()*.76+.65;
    for(let i=0;i<g.attributes.position.count;i++)p.push(a,size,r()*.16,j);
    g.setAttribute("traits",new T.Float32BufferAttribute(p,4));whiskers.push(g)
  }
  const twine=mesh(T.mergeGeometries(whiskers),new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:common+spine+`
    attribute vec4 traits;varying vec2 st;varying float light;
    void main(){
      float a=traits.x,s=uv.x,k=traits.y;
      float scale=(.21*(1.-s)+.035+traits.z*.11)*k;
      float phase=7.3*s+.38*traits.w-t*1.27;
      vec3 p=skin(-8.2,a);
      float lengthwise=k*s*26.;
      p.x+=lengthwise-3.*sin(pi*s);
      float r=3.6+7.83*sqrt(s)+3.63*sin(2.2*s)*k;
      p.y=r*cos(a)+s*2.48*sin(phase);
      p.z=r*sin(a)+s*2.11*cos(phase+.83);
      p.yz+=vec2(sin(uv.y*6.283),cos(uv.y*6.283))*scale;
      st=uv;light=smoothstep(.78,.99,cos(phase+t*2.06));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,fragmentShader:`varying vec2 st;varying float light;
      void main(){
        vec3 c=vec3(.001,.042,.074)+vec3(.02,.57,.59)*(light*.68+.34*st.x)*(.4+.6*sin(3.14159*st.y));
        gl_FragColor=vec4(c,1.);
      }`}),body);twine.frustumCulled=false
}
export function leviathan(scene,u,q){
  const body=group(scene);
  const mat=new T.ShaderMaterial({uniforms:u,vertexShader:bodyVS,fragmentShader:bodyFS,side:T.DoubleSide});
  const shell=mesh(new T.PlaneGeometry(1,1,92,716),mat,body);shell.frustumCulled=false;
  sails(body,u);
  const eye=group(body,-2.37,.14,8.22);
  orb(eye,pbr(0x031526,.15,.3),0,0,-.52,3.38,2.42,.94,36);
  const lens=mesh(new T.PlaneGeometry(5.56,4.65,21,19),new T.ShaderMaterial({uniforms:u,vertexShader:`
    varying vec2 st;void main(){st=uv;vec3 p=position;p.z+=.52*(1.-4.*dot(uv-.5,uv-.5));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:irisFS}),eye,0,0,.474);
  eye.rotation.y=-.16;eye.rotation.z=-.049;
  const count=q===2?38500:q?26100:16384,st=rand(8570);
  const seeds=Float32Array.from({length:count*3},st);
  const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(seeds,3));
  const dust=new T.Points(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:common+`
      uniform vec2 res; varying vec3 tint;
      void main(){
        vec3 p=position*vec3(103.,49.,88.)-vec3(51.5,42.,51.);
        p.y+=1.26*sin(p.x+.47*t)+.23*t;
        p.x+=1.43*cos(.49*t+p.y);
        float wake=(40.42-t)*10.2;
        float plankton=step(.85,fract(position.z*15.07))*smoothstep(.75,14.,p.x-wake);
        p.y-=plankton*6.1;
        p.z+=plankton*3.6*sin(p.x*.32-t);
        float d=distance(p,cameraPosition);
        float radius=.48+.69*fract(136.75*position.z);
        vec4 eye=viewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(radius*res.y*.106/max(1.,-eye.z),.7,28.);
        tint=mix(vec3(.092,.38,.51),vec3(.05,1.19,1.01),plankton);
        tint*=sub*smoothstep(.75,4.,d)*(1.-smoothstep(18.,66.,d))*(.26+.39*plankton)*(.64+.36*sin(692.23*position.x+2.21*t));
      }
    `,fragmentShader:`varying vec3 tint;void main(){
      float d=length(gl_PointCoord-.5);
      gl_FragColor=vec4(tint*(1.-smoothstep(.04,.45,d)),1.);
    }`}));
  dust.frustumCulled=false;dust.renderOrder=8;scene.add(dust);
  const shafts=pass(common+`
    varying vec2 tc;
    void main(){
      float a=atan(tc.x-.44,1.58-tc.y);
      vec4 light=texture2D(noiseMap,vec2(a*.49+.027*t,.073*t));
      vec4 fine=texture2D(noiseMap,vec2(a*2.4-.051*t,.016*t));
      float beam=pow(sat(.25*light.g+.53*light.r+.37*fine.r),3.);
      vec3 c=vec3(.007,.1,.133)*(.11+.89*beam)*(.13+.87*tc.y*tc.y);
      c+=vec3(.014,.173,.247)*beam*pow(sat(tc.y),1.77)*(.39+flash*1.88);
      gl_FragColor=vec4(c*sub,1.);
    }`,u,{transparent:true,blending:T.AdditiveBlending});shafts.renderOrder=10;scene.add(shafts);
  return {update({t,sub}){
    body.visible=t>34&&t<47;dust.visible=shafts.visible=sub>.001;
    body.position.set((40.42-t)*10.2,-19.94-9.37*(1-S(36,39.44,t))+.76*Math.cos(1.3*t),-.67+1.26*Math.sin(.91*t))
  }}
}
