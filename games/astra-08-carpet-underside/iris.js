import * as T from 'three';
import {group,mesh,clamp,PI,TAU,v,smooth,rng} from './core.js';

const tunnelVertex=`
uniform float clockTime,iris,hole;
varying vec3 local;
varying vec2 at;
void main(){
 float t=clockTime-38.;
 float z=position.y;
 float a=position.x;
 float scroll=t*.46+.012*t*t;
 float phi=a+scroll+z*.59;
 float petal=pow(.5+.5*cos(8.*a-z*.34),3.);
 float lip=.872+.128*petal;
 float b=max(z,0.);
 float r=exp(-.146*b);
 float layer=.5+.5*cos(6.2832*b);
 float rim=mix(1.035,lip*(1.-.065*layer),smoothstep(0.,.47,z));
 r*=rim;
 if(z<0.)r=1.035+(.085-.067*cos(z*6.2832))*(-z);
 vec3 p=vec3(hole*r*vec2(cos(phi),sin(phi)),.015+.023*sin(3.14159*clamp(-z,0.,1.)));
 p.z-=b*.052*(.29+.71*iris)+.011*(1.-petal)*smoothstep(0.,.49,b);
 p.z+=.0055*sin(6.2832*b);
 local=p;at=vec2(a,z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`;
const tunnelFragment=`
uniform sampler2D ornament, warp;
uniform float clockTime,hole,iris;
varying vec2 at;
varying vec3 local;
float band(float x,float w){
 float a=max(fwidth(x),.002);
 return 1.-smoothstep(w-a*.54,w+a*.54,abs(x-round(x)));
}
void main(){
 float a=at.x,z=at.y,t=clockTime-38.;
 float logR=-log2(max(.00001,length(local.xy)/max(.001,hole)));
 float angle=a-.041*t-.165*logR;
 float fold=abs(fract(angle*1.2732395+.5)*2.-1.);
 float flux=.16*t+.5*smoothstep(48.,52.6,clockTime)*t;
 float v=z-.25*flux;
 float phase=z+.085*cos(8.*a+1.6*logR);
 float r=.058+.235*exp2(-fract(v*.58)*2.);
 vec2 xy=r*vec2(cos(fold*.785398),sin(fold*.785398));
 vec3 medal=texture2D(ornament,.5+xy/vec2(3.,1.68)).rgb;
 vec3 edging=texture2D(ornament,vec2(.44+.14*fold,.087+sin(phase*6.283)*.046)).rgb;
 vec3 wool=texture2D(warp,vec2(13.8*a,z*.56)).rgb;
 vec3 jacquard=mix(medal,edging,.5+.42*cos(z*6.2832));
 float luma=dot(jacquard,vec3(.272,.650,.078));
 vec3 n=normalize(cross(dFdx(local),dFdy(local)));
 vec3 toEye=normalize(cameraPosition-local);
 float facing=clamp(dot(n,toEye),0.,1.);
 float rim=pow(1.-facing,2.);
 vec3 amber=vec3(2.92,1.04,.18),opal=vec3(.016,2.06,1.82),rose=vec3(1.64,.012,.38);
 float light=.5+.5*cos(v*2.83+cos(8.*a)*.7-.7*t);
 vec3 colour=mix(rose,opal,smoothstep(.38,.62,light));
 vec3 pulse=mix(amber,colour,.5+.5*sin(v*3.41-.42*t));
 vec3 dye=jacquard*vec3(1.2,.58,.66);
 vec3 c=mix(dye,(.027+2.54*luma)*colour+1.2*dye,.65*iris);
 c*=.11+.43*pow(wool.r,.42);
 c*=.34+.53*(.5+.5*cos(phase*6.283-.45));
 float whorl=band(phase*.5+.167*cos(a*16.),.026);
 float tooth=band(phase*2.0-.25*fold,.041);
 float ring=band(z+.012,.037);
 float trace=band(8.*a/6.283+1.12*logR-.15*t,.026);
 float gate=smoothstep(.45,.9,sin(z*3.12+.18*t+1.7*fold));
 c+=pulse*(ring*1.32+tooth*.47+trace*.51+.56*whorl)*(.056+luma*1.79+gate*.47)*(1.+rim);
 c+=.019*opal*rim;
 if(z<0.){
   float q=-z;
   float filigree=band(3.*q+.123*sin(32.*a),.106);
   c=mix(jacquard*(.33+wool.r),c,.43);
   c+=mix(amber,opal,.5+.5*cos(8.*a+q*3.14))*(filigree+.3*ring)*(.33+.71*luma);
 }
 c*=mix(.66,.94+.12*cos(t*4.1),iris);
 c*=exp(-.174*max(z+.13,0.));
 c+=mix(vec3(.004,.0,.021),vec3(.021,.175,.23),smoothstep(50.,52.,clockTime))*smoothstep(3.,18.,z);
 gl_FragColor=vec4(c,1.);
}
`;

function tunnel(parent,u,q){
 const n=q===0?136:264,layers=q===0?188:336;
 let positions=[],index=[];
 for(let i=0;i<=layers;i++){
  for(let j=0;j<=n;j++){
   let p=positions.length/3;positions.push(j/n*TAU,i/layers*24-1,0);
   if(i&&j)index.push(p-n-2,p-n-1,p,p-n-2,p,p-1)
  }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(index);
 let mat=new T.ShaderMaterial({uniforms:u,vertexShader:tunnelVertex,fragmentShader:tunnelFragment,side:T.DoubleSide});
 mesh(parent,g,mat).frustumCulled=false;
}

// Faceted cup, dispersed transmission into the pre-glass HDR framebuffer.
export function crystalMaterial(u){
 return new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:`
 varying vec3 viewN,viewP;varying vec2 st;
 void main(){
  vec4 p=modelViewMatrix*vec4(position,1.);
  viewP=p.xyz;st=uv;viewN=normalize(normalMatrix*normal);
  gl_Position=projectionMatrix*p;
 }
 `,fragmentShader:`
 uniform sampler2D back;uniform vec2 viewport;
 varying vec3 viewN,viewP;varying vec2 st;
 void main(){
  vec2 screen=gl_FragCoord.xy/viewport;
  vec3 V=normalize(viewP);
  vec3 n=normalize(cross(dFdx(viewP),dFdy(viewP)));
  n=normalize(mix(n,(gl_FrontFacing?1.:-1.)*viewN,.42));
  vec3 r=refract(V,n,1./1.56);
  vec3 ref=reflect(V,n);
  float fr=.048+.952*pow(clamp(1.+dot(V,n),0.,1.),4.);
  vec2 offset=vec2(.047,.084)*((r-V).xy)/max(.22,-viewP.z*1.73);
  mat2 rot=mat2(.94,.342,-.342,.94);
  vec3 through=vec3(texture2D(back,screen+offset*.88).r,texture2D(back,screen+offset).g,texture2D(back,screen+offset*1.13).b);
  vec3 sky=texture2D(back,.5+rot*ref.xy*.42).rgb;
  float glint=max(0.,dot(ref,normalize(vec3(-.44,.71,.55))));
  vec3 white=vec3(13.1,9.8,7.5)*pow(glint,33.);
  vec3 spec=vec3(.14,.57,.78)*pow(abs(ref.y),5.)+vec3(1.5,.6,.219)*pow(abs(ref.x),12.);
  float strip=pow(max(0.,1.-abs(ref.x+.22)),18.);
  vec3 colour=mix(through*vec3(.77,.96,.99),sky*1.54+spec*.35,fr)+spec*.82+white;
  colour+=vec3(.76,1.34,2.51)*strip+fr*vec3(.158,.216,.37);
  gl_FragColor=vec4(colour,1.);
 }
 `})
}

export function portal(parent,u,quality){
 const root=group(parent);tunnel(root,u,quality);
 return t=>{root.visible=t>38.1&&t<53.08}
}
