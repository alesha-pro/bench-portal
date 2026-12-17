import * as T from '../vendor/three.js';
import {seed} from './path.js';

// Same lid curves in the fragment material and the instanced root generator.
const curves=`
vec2 lids(float x,float phase){
  float xx=x*x;
  float a=.714-.124*xx-.0049*xx*xx-.074*x+.062*sin(x*1.97+.26)+.022*sin(x*3.16-1.32);
  float b=-.827+.088*xx+.0064*xx*xx-.046*x-.048*cos(x*2.52+.41)+.014*sin(x*4.8)+.008*sin(x*6.17);
  a+=.012*sin(phase*7.)+.006*cos(phase*23.);
  b+=.005*cos(phase*7.);
  return vec2(a,b);
}`;
const shader=curves+`
uniform sampler2D collagen,tissue;
float rect(vec2 p,vec2 ext,float width){
  vec2 d=abs(p)-ext;
  return ramp(width,-width,max(d.x,d.y));
}
// The camera is local to a 12 mm eye. Intersect the corneal cap, refract
// at the air/aqueous interface, then intersect the recessed iris plane.
vec2 aqueous(vec2 q,out vec3 n,out vec3 env){
  vec3 c=vec3(.035+.022*sin(phase*6.),.012*cos(phase*4.),3.64);
  vec3 ray=normalize(vec3(q,0.)-c),oc=c+vec3(0,0,1.38);
  float b=dot(ray,oc),det=b*b-dot(oc,oc)+2.8561;
  vec3 hit=c+ray*(-b-sqrt(max(det,.001)));
  n=normalize(hit+vec3(0,0,1.38));env=reflect(ray,n);
  vec3 wt=refract(ray,n,1./1.376);
  vec2 iris=hit.xy+wt.xy*((-.114-hit.z)/min(-.18,wt.z));
  return mix(iris,q,ramp(.91,1.29,length(q)));
}
vec3 reflection(vec3 env,vec2 q,float d,float lid){
  // Bent mullions of the room window are an environment reflection, not
  // painted on the iris. The view direction changes as the eye drifts.
  vec2 v=env.xy;
  vec2 w=rot(.155)*((v-vec2(-.534,.448))/max(.48,.55+.62*env.z));
  w+=vec2(.06*w.y-.055*w.x*w.y,-.2*sq(w.x)+.043*w.x);
  float f=.0097+.006*sat(er);
  float window=rect(w,vec2(.206,.249),f);
  float bar=rect(w+vec2(.016,0.),vec2(.012,.31),f*.57)+rect(w-vec2(0.,.048),vec2(.28,.009),f*.74);
  float slats=rect(w+vec2(.237,.025),vec2(.013,.208),.009);
  float key=(.34+.7*ramp(-.22,.18,w.y))*(window*max(.024,1.-bar)+.49*slats);
  key*=.34+.66*ramp(-.2,.154,.4-q.y);
  float silhouette=fb(v*24.+.084);
  key*=.27+.73*ramp(-.21,-.022,w.y+.145*silhouette);
  float cold=ga(length(w)*3.4);
  float sky=ramp(.14,.39,env.y-.24*env.x-.072*sin(env.x*11.));
  vec2 n=rot(.28)*(q-vec2(.7,.18));
  float lamps=ga(length(n*vec2(19.,36.)))+.19*ga(length((n+vec2(.112,-.024))*vec2(19.,27.)));
  float disk=ga(length((w-vec2(.134,.094))*24.));
  float rim=ga((d-.946)*27.)*ga((q.y+.277)*5.9)*ramp(.5,.96,q.x);
  vec3 light=vec3(.57,.783,1.)*(.26*key+.04*cold+.013*sky+.39*lamps+.085*rim);
  light+=vec3(1.36,1.19,1.05)*disk;
  return light*ramp(.023,.24,lid)*ramp(1.12,.925,d)*ramp(7.95,4.,et);
}
float ssSkin(float upper,float lower,vec2 p){
  return .46*exp(-sq((upper+.332-.046*sin(p.x*3.3))*17.))+.093*exp(-sq((upper+.426)*26.));
}
vec3 skin(vec2 p,vec3 pores,float lid,float upper,float lower){
  vec2 texel=1./vec2(3072.,1536.);
  vec2 uv=p/vec2(5.1,2.55)+.5;
  float t=texture2D(tissue,uv+texel*vec2(-1.,1.),.64).g;
  float h=texture2D(tissue,uv,.64).g;
  float deep=ssSkin(upper,lower,p);
  float backscatter=.16+.71*ramp(-.7,1.,-.61*p.x-.24*p.y-.01);
  float ridge=.24*ga((lid+.067)*21.)+.33*ga((upper+.169)*12.);
  float under=ga((lower+.27+.042*p.x)*24.)*.25+ga((lower+.31-.043*p.x)*36.)*.2;
  float cap=ga((upper+.036)*18.)*(.51+pores.b);
  float glow=.26+ridge+.16*pores.b+.32*pores.g;
  vec3 c=mix(vec3(.108,.031,.023),vec3(.397,.142,.075),sat(glow*(1.+h-t)));
  c=mix(c,vec3(.412,.117,.064),ga((lower+.048)*11.)*.61);
  c*=mix(vec3(.077,.061,.069),vec3(1.04,.87,.77),backscatter);
  c*=max(.07,1.-deep-under-.85*cap);
  c*=.56+.73*h+.38*(h-t);
  c+=vec3(.069,.081,.088)*(.15+ga((lower+.067)*27.))*max(0.,.25+1.4*(h-t));
  c+=vec3(.041,.031,.029)*sq(ramp(.9,.25,abs(p.x+.64)))*ramp(-.34,-.12,lower);
  c*=.54+.46*ga(lid*.96);
  float k=ga((upper+.078)*12.1);
  c*=1.-.31*k;
  c+=vec3(.029,.021,.016)*ga((lid+.11)*35.)*(.56+pores.g);
  // Scattered warmth at the ciliary margin and shallow folds following
  // the orbital rim. The folds disappear towards the centre of the lid.
  float lobes=.046*(pores.b-.5)+.021*(fb(p*9.4)-.5);
  float crease=lid+.193+.037*sin(3.9*p.x+.5)+lobes;
  float envelope=.31+.69*ramp(.54,1.64,abs(p.x+.34));
  c*=1.-.32*ga(crease*49.)*envelope;
  c+=vec3(.019,.012,.009)*ga((crease+.046)*39.)*envelope;
  float rim=ga((lower+.039+lobes*.21)*31.);
  c=mix(c,vec3(.331,.117,.077)*(.54+.49*pores.g),.39*rim);
  c+=vec3(.083,.061,.041)*ga((lower+.007+lobes*.35)*106.)*(.37+pores.b);
  return c;
}
void main(){
  vec2 p=rot(roll)*(screen()-ec)/er;
  vec2 drift=vec2(.026*sin(phase*5.)+.006*sin(phase*49.),.011*cos(phase*8.)+.002*cos(phase*28.));
  drift+=vec2(.012,-.004)*tanh(21.*sin(phase*9.-1.89));
  drift.y+=.004*tanh(14.*sin(phase*13.+2.31));
  vec2 q=p-drift*ramp(4.,.4,et);
  vec2 ab=lids(p.x,phase);
  vec2 uv=p/vec2(5.1,2.55)+.5;
  vec3 pores=texture2D(tissue,uv,.28).rgb;
  float upper=ab.x-p.y+.007*(pores.g-.5),lower=p.y-ab.y+.0035*(pores.g-.5);
  float lid=min(upper,lower);
  float d=length(q),fall=ramp(2.28,.74,d);
  vec3 n,env;vec2 ir=aqueous(q,n,env);
  float dist=length(ir);
  float alpha=atan(ir.y,ir.x)/TW+.5;
  float throbbing=pu+.0028*sin(alpha*TW*15.)+.002*sin(alpha*TW*38.-.65);
  float v=(dist-throbbing)/(.991-throbbing);
  vec2 ax=vec2(alpha,clamp(v,.003,.997));
  vec2 ddx=dFdx(ax),ddy=dFdy(ax);
  ddx.x-=round(ddx.x);ddy.x-=round(ddy.x);
  vec3 strom=textureGrad(collagen,ax,ddx*.79,ddy*.79).rgb;strom*=strom;
  float edge=(textureGrad(collagen,vec2(alpha,.126),ddx,ddy).g-.34)*.017;
  v+=edge;
  float key=.43+.39*q.y*(-.64)+.21*(-q.x)+.13*pores.b;
  float k=1.14-.28*smoothstep(.64,.99,dist);
  vec3 iris=strom*max(.065,.24+key)*k;
  iris*=mix(vec3(.24,.21,.19),vec3(.966,.955,1.018),ramp(.05,.67,upper));
  iris+=vec3(.37,.156,.027)*ga((v-.087)*11.)*(.31+.77*strom.r);
  iris*=ramp(-.019,.056,v);
  iris+=vec3(.006,.003,.002);
  vec3 cosmos=texture2D(tex,u).rgb*(.66+.34*ramp(.25,6.,et));
  cosmos*=.31+.69*ramp(.01,-.21,v);
  iris=mix(cosmos,iris,ramp(-.014,.008,v));
  vec3 whites=mix(vec3(.176,.085,.068),vec3(.395,.35,.311),fall);
  float capillaries=pores.r*(.18+.86*ramp(1.04,1.74,d));
  whites*=exp(-vec3(.31,1.28,1.49)*capillaries);
  whites+=vec3(.012,.011,.009)*(pores.b-.5);
  whites*=mix(vec3(.056,.024,.019),vec3(.81,.955,1.07),ramp(-.044,.54,upper));
  whites*=mix(vec3(.16,.082,.051),vec3(1.),ramp(-.03,.296,lower));
  whites*=.32+.76*ramp(1.51,-1.6,p.x);
  whites+=vec3(.018,.032,.043)*ga((p.x-1.43)*2.3)*ga((p.y-.04)*4.8);
  float bright=ga((q.x+1.27)*2.4)*ga((q.y-.11)*6.);
  whites+=vec3(.098,.13,.145)*bright*(.25+.92*sat(pores.g));
  float bloom=ga((d-1.181)*4.2)*ga((q.y+.13)*5.1);
  whites+=vec3(.047,.071,.092)*bloom;
  whites*=.91+.15*pores.g+.088*fb(p*9.1);
  float shadow=fb(vec2(p.x*45.-upper*2.,upper*.72));
  whites*=1.-.32*shadow*ga((upper-.081)*2.71);
  vec3 surface=mix(iris,whites,ramp(.943,1.103,dist+edge+(.5-pores.b)*.028));
  surface+=reflection(env,q,d,lid);
  float waterline=lower-.03-(pores.g-.5)*.015-.007*cos(13.*p.x-.42*sin(phase*7.));
  float line=ga(waterline*31.);
  float tears=ga(waterline*139.)*(.19+pores.b);
  float strip=.48*ga((p.x-1.18)*7.)+1.18*ga((p.x+.87)*5.)+.73*ga((p.x+.24)*5.7)+.86*ga((p.x+1.6)*7.8);
  float pin=ga((waterline-.009)*205.)*pow(noise(vec2(p.x*41.,.76)),6.);
  surface*=1.-.44*line-.18*ga((waterline-.035)*48.);
  surface+=vec3(.634,.81,1.)*(tears*strip+pin*.84+.023*line+.013*ga((upper-.016)*106.));
  float opening=ramp(-.013,.012+.022*ramp(1.,2.1,abs(p.x)),lid);
  if(opening<1.)surface=mix(skin(p,pores,lid,upper,lower),surface,opening);
  surface=mix(surface,texture2D(tex,u).rgb,ramp(7.15,8.94,et));
  gl_FragColor=vec4(surface,1.);
}
`;

function fringe(s){
  const g=new T.InstancedBufferGeometry(),vs=[],index=[],a=[],b=[],rand=seed(4329);
  for(let i=0;i<=16;i++){
    vs.push(i/16,-1,0,i/16,1,0);
    if(i){let n=i*2;index.push(n-2,n-1,n,n,n-1,n+1)}
  }
  for(let j=0;j<101;j++){
    const k=j>66?-1:1,x=(k===1?j/66:(j-67)/33)*4.36-2.18+.073*(rand()-.5),dx=.57*x-.26+.89*(rand()-.5);
    let count=(k>0?2:1)+Math.floor(rand()*(k>0?5:4)),len=(k>0?.353:.17)*(.65+.92*rand())*(1-.061*x*x);
    for(let i=0;i<count;i++){
      a.push(x+.068*(rand()-.5),dx+.63*(rand()-.5),k,len*(.49+.75*rand()));
      b.push((k>0?1:.81)*(.0039+.0067*rand()),.57+.42*rand(),rand(),rand());
    }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(index);
  for(const [key,v]of [['a',a],['b',b]])g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(v),4));
  g.instanceCount=a.length/4;
  const m=new T.ShaderMaterial({uniforms:s.U,transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,depthTest:false,
    vertexShader:curves+`
    attribute vec4 a,b;
    uniform float er,roll,phase;
    uniform vec2 ec,res;
    varying vec4 fiber;
    void main(){
      float f=position.x;
      vec2 roots=lids(a.x,phase);
      float y=a.z>0.?roots.x:roots.y;
      vec2 r=vec2(a.x,y+a.z*(.011+b.z*(a.z>0.?.062:.089)));
      float k=1.-b.w*.32;
      vec2 dir=vec2(a.y,a.z),d=vec2(a.y*.137+.34*(b.w-.5),a.z*(a.z>0.?.28:.36));
      vec2 p=r+a.w*(f*f*dir+2.*f*(1.-f)*d);
      vec2 v=normalize(mix(d,dir-d,f));
      float coc=.001+(1.01-k)*.033+.007*f+.002*abs(a.x);
      float w=b.x*(1.-f*f)*(.63+.47*abs(a.x))*(1.-.41*f);
      vec2 norm=vec2(v.y,-v.x);
      p+=norm*position.y*(w+2.2*coc);
      float s=sin(roll),c=cos(roll);
      p=mat2(c,-s,s,c)*p*er+ec;
      fiber=vec4(position.y,f,w/(w+.78*coc),b.y*(.72+.28*abs(v.y)));
      gl_Position=vec4(p*vec2(1.125,2.),0.,1.);
    }`,
    fragmentShader:`
    varying vec4 fiber;
    void main(){
      float x=fiber.x,f=fiber.y;
      float stripe=exp(-pow(abs(x)*1.94,2.03));
      float sheen=exp(-pow(abs(f-.39+.16*fiber.w)*7.1,2.))*exp(-pow(abs(x+.24)*3.2,2.));
      vec3 hair=vec3(.005,.002,.001)+vec3(.061,.038,.027)*sheen*fiber.z;
      gl_FragColor=vec4(hair,stripe*fiber.w*fiber.z*smoothstep(0.,.051,f));
    }`});
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;
  const cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
  return ()=>s.renderer.render(mesh,cam);
}
export function eye(s){
 const iris=s.layer(shader),lashes=fringe(s);
 return (p,out,input)=>{
   s.draw(iris,out,input);
   if(p.r<1.25)lashes();
 };
}
