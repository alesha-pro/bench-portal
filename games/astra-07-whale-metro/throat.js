import * as T from 'three';
import {grid,common,shader,TAU,Batch,surf,surfaceVertex,surfaceVary} from './kit.js';
import {seed,clamp} from './motion.js';
const tubeV=common+`
varying vec3 P; varying vec3 Q; varying float flesh,arch;varying vec2 panelST;
void main(){
 float z=position.z+mod(scroll,2.15);
 float u=uv.x*6.283185-1.570796;
 float wave=(water*.35+.65*smoothstep(11.8,20.6,t-(z+6.)*.23))*smoothstep(10.6,13.7,t);
 float blend=smoothstep(0.,1.,wave);
 float rel=z-nose, mouth=1.-smoothstep(28.,89.,rel);
 float phase=(z-scroll)*2.922414;
 float pulse=sin(3.3*t+.34*z);
 float throb=sin(phase+.62*sin(3.*u)+.62*sin(.4*z)+.22*pulse);
 float rib=pow(.5+.5*throb,3.);
 float aquatic=1.-smoothstep(23.,28.,t);
 float r=mix(2.72-.049*pow(.5+.5*cos(phase),10.),4.+aquatic*3.3+.38*sin(4.*u+.17*z)+.136*pulse-.54*rib+.49*mouth,blend);
 vec2 d=vec2(cos(u),sin(u));
 vec2 radius=(vec2(1.,.94)*r+vec2(12.,6.6)*mouth);
 vec3 p=vec3(radius*d+vec2(.13*blend*sin(.28*z),1.05+mouth*1.9),z);
 P=p;Q=vec3(d,0.);
 panelST=vec2(u,phase);
 flesh=blend;arch=rib;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const tubeF=common+`
varying vec3 P,Q; varying float flesh,arch;varying vec2 panelST;
float disk(vec2 p,float r,float edge){return 1.-smoothstep(r-edge,r+edge,length(p));}
vec3 iris(vec2 p){
 vec2 b=p; p.x+=(t-1.15)*.24;
 p.y*=1.045;
 float r=length(p);vec2 dir=normalize(p);
 float grain=n2(p*3.5);
 float fibers=.63*n2(dir*2.4+grain*.072)+.37*n2(dir*8.25+r*.64);
 float wisps=n2(dir*19.86+r*1.16);
 float lid=b.x*b.x*.38+abs(b.y-.051*sin(4.*b.x))+.049*grain;
 float crease=n2(vec2(b.x*.69,(lid+.02*n2(b))*7.4));
 vec3 tissue=vec3(.045,.054,.052)*(.17+n2(b*vec2(.57,1.89)))*(.27+crease*1.3);
 vec3 color=mix(vec3(.019,.104,.109),vec3(.51,.249,.042),1.-smoothstep(.29,.537,r+.18*(grain-.5)));
 color*=.12+.95*sq(fibers)+.51*wisps+.69*smoothstep(.68,.82,grain);
 color*=1.-smoothstep(.42,.619,r);
 float pupil=length(p*vec2(.86,1.17))+.035*fibers;
 color=mix(vec3(.002,.008,.01),color,smoothstep(.294,.337,pupil));
 color=mix(tissue*.39,color,disk(p,.638,.057));
 color+=vec3(.082,.23,.26)*pow(sat(1.-abs(r-.542+.014*grain)*13.),3.)*sat(-p.y*2.)*fibers;
 color+=vec3(.023,.064,.063)*sat(.59-r)*n2(p*2.);
 color*=.31+.98*sat(-p.y*3.);
 color=mix(color,tissue,smoothstep(.455,.59,lid));
 color+=vec3(.057,.136,.126)*exp(-57.*abs(lid-.526))*crease*crease;
 vec2 spec=p-vec2(-.176,.151+.028*n2(p*7.));
 color+=vec3(.71,1.21,1.29)*exp(-length(spec*vec2(1.,3.))*24.);
 color+=vec3(.9,1.26,1.25)*disk(spec*vec2(1.,2.2),.053,.012)+.64*disk(p+vec2(.28,-.139),.017,.007);
 color+=vec3(.13,.29,.33)*pow(sat(1.-abs(lid-.32)*22.),2.)*sat(-p.y*4.)*disk(p,.52,.09);
 return color;
}
void main(){
 float rel=P.z-nose;
 if(rel<33.)discard;
 vec3 V=normalize(cameraPosition-P);
 float D=length(cameraPosition-P);
 float h=P.y;
 float z=P.z-scroll;
 float u=panelST.x;
 vec2 w=vec2(u*.77,z*.21);
 vec4 noise=texture2D(grainMap,w);
 float grit=.15+.85*noise.r;
 float ribs=pow(max(.0,cos(panelST.y)),3.);
 float wire=1.-smoothstep(.18,.58,abs(h-1.6));
 float cable=pow(sat(cos(h*52.+.22*sin(z))),1.4)*wire;
 float lamp=pow(sat(1.-abs(mod(z+.8,10.)-5.)*.98),2.)*exp(-17.*abs(h-1.76));
 float streak=exp(-5.*abs(h-1.76)-2.*abs(mod(z+.8,10.)-5.));
 vec3 base=vec3(.032,.046,.053)*grit*(.42+.57*ribs)*(1.-.81*cable);
 base+=vec3(.88,.49,.123)*(2.84*lamp+.41*streak);
 float p=sin(panelST.y*.54+.63*sin(3.*u)+.37*sin(z*.7));
 float beat=.59+.41*pow(sat(sin(t*3.9-.17*P.z)),4.);
 float groove=.5+.5*sin(27.*u+z*.48+1.4*noise.r);
 float vessel=abs(n2(w*.44)-.495+sin(u*13.+z*.37)*.048);
 float vein=exp(-vessel*83.)+exp(-vessel*15.)*.23;
 vec3 n=normalize(-Q+vec3(noise.gb-.5,.37*arch+.09*sin(z*2.))*1.32);
 float wet=pow(sat(dot(n,normalize(V+normalize(-Q+vec3(0.,.54,-.54))))),38.);
 vec3 organic=mix(vec3(.048,.004,.02),vec3(.64,.117,.133),arch*.54+noise.r*.47);
 organic*=.24+.56*grit+.17*groove;
 float subsurface=pow(sat(.47-.53*Q.y),2.)*(.24+.76*noise.r)*beat;
 organic+=vec3(.145,.042,.047)*subsurface;
 organic+=vec3(.024,.81,.83)*vein*(.07+beat)*(.56+sin(z*.6)*.32);
 organic+=vec3(.33,.54,.578)*wet;
 float nearWater=(1.-smoothstep(23.,28.,t));
 float tide=smoothstep(15.1,21.7,t);
 float ray=1.-exp(-(.013+(.094-.038*tide)*nearWater)*D);
 organic=mix(organic*(1.-nearWater*(.71-.19*tide)),vec3(.022,.12,.141)*(.53+.54*beat),ray);
 organic*=.44+.56*smoothstep(-2.,4.,h);
 vec3 c=mix(base,organic,flesh);
 if(eye>0.&&P.x>0.){
   vec2 q=vec2(-P.z-1.86+(t-1.1)*.32,h-1.49)*.76;
   c=mix(c,iris(q),eye);
 }
 c=mix(c,vec3(.001,.004,.008),smoothstep(19.,80.,D)*(1.-smoothstep(24.,29.,t)));
 if(t>26.){
   float light=exp(-.027*D)*(.17+.83*jaw);
   c+=vec3(.21,.57,.69)*light*wet*.39;
 }
 c*=1.-smoothstep(13.,49.,D)*.67;
 gl_FragColor=vec4(c,1.);
}`;
const mouthV=common+`
attribute vec3 ink;attribute vec4 response;
varying vec3 C,P,N;varying float kind;
void main(){
 C=ink;kind=response.w;vec3 p=position;N=normal;
 float y=p.y;
 float shift=1.-smoothstep(0.,55.,p.z);
 if(kind<1.5)p.y+=shift*jaw*12.36;
 if(kind>2.5)p.y+=shift*jaw*12.36;
 p.z+=nose;
 p.x+=sin(t*1.7+p.z*.6)*.18;
 P=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const mouthF=common+`
varying vec3 C,P,N;varying float kind;
void main(){
 vec3 V=normalize(cameraPosition-P);
 vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
 vec4 f=texture2D(grainMap,vec2(P.x*.18+P.z*.095,P.y*.26+P.z*.013));
 float rim=pow(sat(1.-abs(dot(n,V))),2.6);
 float back=sat(dot(n,normalize(vec3(-.4,.3,-1.))));
 float reveal=smoothstep(27.6,32.9,t);
 vec3 c=C*(.061+f.r*.217+.26*back)
 +vec3(.079,.254,.31)*rim*(.32+jaw*.68)*(.14+.63*f.r)
 +vec3(.079,.029,.03)*pow(f.r,4.);
 float d=length(cameraPosition-P);
 float glow=sat(1.-abs(P.z-nose-6.)*.052)*smoothstep(29.,33.7,t);
 c+=vec3(.057,.163,.229)*glow*(.073+.54*back);
 if(kind>1.5&&kind<2.5){
   float ridges=.67+.147*sin((P.x+f.r*.144)*9.32)+.24*sin(P.x*3.6+P.z*.21+f.g*.6);
   float ripple=n2(vec2(P.x*.81,(P.z-scroll)*.217));
   c*=ridges*(.74+.39*ripple);
   c+=vec3(.17,.32,.52)*pow(ripple,7.)*(.26+jaw);
 }
 if(kind>2.5)c=vec3(.008,.015,.023)+vec3(.093,.151,.217)*rim*f.r;
 float mist=(1.-exp(-.012*d))*(1.-.71*smoothstep(34.,37.,t));
 c=mix(c,vec3(.021,.083,.117),mist);
 gl_FragColor=vec4(c,1.);
}`;
export function makeThroat(U,scene){
  const geo=grid(64,740,(u,v)=>[0,0,14-v*200]);
  const tunnel=new T.Mesh(geo,shader(U,tubeV,tubeF));tunnel.frustumCulled=false;scene.add(tunnel);
  const B=new Batch(),rand=seed(862);
  const vault=new Batch();
  const profile=(a,z)=>{
    const w=12.25+1.67*Math.sin(z*.081);
    return [Math.sin(a)*w,-1.+Math.cos(a)*(3.91+7.14*clamp(z*.098)),z+2.3*(Math.sin(a)**2)];
  };
  vault.append(grid(72,64,(u,v)=>{
    const z=v*49.;
    return profile((u-.5)*Math.PI,z);
  }),surf(0x5a2531));
  for(let j=0;j<12;j++){
    const z=7.7+j*3.03,span=11.87+1.67*Math.sin(z*.081);
    for(const s of [-1,1]){
      const pts=Array.from({length:13},(_,i)=>profile(s*i/12*1.619,z+.17*Math.sin(i*.41)));
      vault.tube(pts,.54+rand()*.15,surf(0x6c3031),24,9);
      for(let k=0;k<21;k++){
        const f=.147+.802*k/21;
        const a=Math.asin(f);
        const [x,root,depth]=profile(s*a,z);
        const len=(2.4+f*f*6.51)*(.82+.3*rand());
        const dx=s*(1.26+rand()*.724);
        vault.append(grid(5,7,(u,v)=>{
          const z0=depth+.38*Math.sin(v*1.64)+.14*Math.cos(u*TAU)*(1.-v);
          return [x-dx*v*.88+Math.sin(u*TAU)*(.264-.254*v),root+.78-len*v,z0];
        }),surf(k%2?0x704942:0x4c2927));
      }
      // Combs on the outside of the jaw, attached to the upper gum.
      for(let k=0;k<17;k++){
        const zi=7.7+j*3.01+k*.176;
        const x=s*(10.21+9.14*(1.-Math.exp(-zi/18.)));
        const length=(4.38+rand()*1.16)*(1.-clamp((zi-14.)/34.));
        B.append(grid(5,6,(u,v)=>[x-s*v*1.12+Math.sin(u*TAU)*.113*(1.-v),1.36-length*v,zi+Math.cos(u*TAU)*.119*(1.-v)+v*.73]),surf(k%2?0x62403a:0x433435,.44,.17,0,3));
      }
    }
  }
  for(const s of [-1,1]){
    vault.append(grid(42,25,(u,v)=>{
      const z=u*52,a=Math.sin(z*.081);
      const bevel=1.91*Math.sin(Math.PI*v)+.24*Math.sin(4.6*v+.64*z)*Math.sin(Math.PI*v);
      return [s*(12.25+1.67*a-bevel),-1.-v*17,z+2.3+1.64*Math.sin(Math.PI*v)];
    }),surf(0x6e2b38));
  }
  vault.append(grid(64,91,(u,v)=>{
    const x=(u-.5)*32,z=v*110;
    return [x,-1.31-.003*x*x+.064*Math.sin(x*2.+Math.sin(z*.42))+.11*Math.sin(z*.46+x*.2),z];
  }),surf(0x974144,.46,0,0,2));
  const arch=B.mesh(shader(U,mouthV,mouthF),scene);arch.frustumCulled=false;
  const inner=vault.mesh(arch.material,scene);inner.frustumCulled=false;
  return {update({t}){
    tunnel.visible=t<35.;arch.visible=t>35.35;
    inner.visible=t>21.44&&t<35.35;
  }};
}
