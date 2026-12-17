import * as T from './vendor/three-r187.js'
import {material,quadVertex,screenPass} from './common.js'

const bloomF=`
uniform sampler2D hdr;
varying vec2 st;
void main(){
  vec3 sum=vec3(0.);
  for(int k=0;k<9;k++){
    vec2 a=vec2(k%3,k/3)-1.;
    vec3 s=texture2D(hdr,st+a*2.18/size).rgb;
    float m=max(max(s.r,s.g),s.b);
    sum+=s*smoothstep(.78,2.1,m);
  }
  gl_FragColor=vec4(sum/9.,1.);
}`
const finishF=`
uniform sampler2D hdr, zmap, bloom;
uniform float focus;
uniform mat4 prevClip;
varying vec2 st;
vec3 aces(vec3 c){return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(.4166667))-.055,step(vec3(.0031308),c));}
// The near-field patch of the sea has already peeled away from the strand.
// Solve the camera ray against its bowed surface and refract the HDR world.
vec3 wake(vec3 L,vec2 pos){
  vec3 d=ray(pos);
  float riseTime=smoothstep(-.37,2.15,tm);
  float z0=2.21-.061*tm;
  float travel=(z0-cameraPosition.z)/d.z;
  vec3 q=cameraPosition+d*travel;
  vec2 xy=q.xy;
  float a=.01*sin(9.*xy.x+tm*2.)+.05*sin(3.9*xy.x-tm*.87);
  q+=d*((a+.072*xy.y)/d.z);
  xy=q.xy;
  vec2 uv=xy*vec2(.42,.31)+vec2(.019*tm,-.12*tm);
  vec3 w=normalTex(uv*.42);
  vec3 n0=noise3(uv*.39+vec2(.2,.86));
  vec3 n1=noise3(uv*vec2(2.1,.74)+.013*n0.rg+.014*w.xy);
  float peak=exp(-sq((xy.x-1.365)*3.8))+.59*exp(-sq((xy.x-.33)*4.3));
  float top=(.315+riseTime*.55)*(.066+.78*peak+.31*n0.g*n0.g+.09*n1.r+.072*sin(xy.x*29.+tm*3.));
  float y=xy.y;
  float b=top-y;
  float fade=(1.-smoothstep(1.67,3.47,tm));
  if(y<.0||b<-.003||fade<.001)return L;
  float s=clamp(y/max(.038,top),0.,1.);
  vec3 fine=normalTex(uv*2.35+vec2(w.x*w.y,w.x)*.009);
  vec3 m=texture2D(lightmap,uv+vec2(.034*n1.g,.017*n0.y)).rgb;
  float foam=smoothstep(.55,.84,m.g+.56*m.b+.17*n1.y);
  float edge=1.-smoothstep(.0007,.013,b);
  float wavelet=pow(abs(1.-2.*n1.y),1.3);
  vec2 slope=(vec2(.67*w.x,.81*w.y)+.28*fine.rg+.69*(n1.xy-.53))*.47;
  slope.y+=.75*edge-.46*exp(-b*31.);
  vec3 nr=normalize(vec3(slope.x,slope.y,1.));
  float gl=power(sat(dot(nr,normalize(vec3(-.44,.74,.2)))),11.);
  vec2 distortion=(slope*.58+vec2(.0,.12*s+.18*wavelet))*vec2(.13,.26);
  vec3 transmitted=texture2D(hdr,clamp(pos+distortion,.001,.999)).rgb;
  vec3 reflectL=texture2D(hdr,clamp(vec2(pos.x,1.-pos.y)+slope*.18,.001,.999)).rgb;
  float lit=exp(-abs(xy.x-1.47)*2.);
  vec3 water=transmitted*vec3(.41,.61,.76)*(.64+.56*n1.g)+vec3(.003,.033,.055)*(.2+.62*n1.g);
  water=mix(water,reflectL*(.95+lit),sat(.1+edge*.86+wavelet*.54));
  water+=vec3(1.28,.87,.44)*(edge*(.11+.79*wavelet)+.096*foam+gl*.9+max(0.,.48-n1.r)*.37)*(.23+1.07*lit);
  water+=vec3(.21,.31,.43)*m.r*(.11+edge*.39+.16*n1.z);
  water+=vec3(.15,.065,.032)*(foam+.22*m.b);
  float film=smoothstep(.0,.013,y)*smoothstep(-.002,.002,b);
  film*=1.-smoothstep(2.07,3.31,tm+.37*n1.r);
  return mix(L,water,film*.95);
}
// Rotated depth kernel: accumulate occlusion within a local contact radius.
float contact(float z,vec2 px){
  float occ=0.;
  float reach=clamp(size.y*.073/max(.7,z),1.6,12.);
  float a=h1(gl_FragCoord.xy)*PI*2.;
  vec2 stepDir=vec2(sin(a),cos(a))*px;
  for(int j=0;j<6;j++){
    vec2 o=stepDir*(.24+.145*float(j))*reach;
    float sampleZ=depthToEye(texture2D(zmap,st+o).r);
    float d=z-sampleZ;
    float fall=1.-smoothstep(.025,.18+z*.012,d);
    occ+=smoothstep(.0016+z*.00023,.018+z*.002,d)*fall;
    stepDir=mat2(-.7374,.6755,-.6755,-.7374)*stepDir;
  }
  return 1.-.078*occ;
}
void main(){
  vec2 q=st-.5;
  vec2 px=1./size;
  float r=dot(q,q);
  vec3 L=texture2D(hdr,st).rgb;
  float depth=texture2D(zmap,st).r;
  float z=depthToEye(depth);
  vec4 vPrev=prevClip*vec4(st*2.-1.,depth*2.-1.,1.);
  vec2 trail=clamp(.5+.5*vPrev.xy/vPrev.w-st,vec2(-.013),vec2(.013));
  float speed=length(trail*size);
  float coc=clamp(abs((z-focus)/max(z,.5))*.8,0.,3.)*(1.+4.3*(1.-smoothstep(1.07,2.71,tm)));
  if(coc>.68||speed>.91) {
    vec3 sum=L;
    float wt=1.;
    for(int i=0;i<7;i++){
      float a=float(i)*2.39996;
      vec2 dv=vec2(cos(a),sin(a))*sqrt((float(i)+.35)/7.);
      vec2 offset=trail*(float(i)-3.)/6.+dv*px*coc*1.025;
      vec3 c=texture2D(hdr,st+offset).rgb;
      float l=1.+.21*max(max(c.r,c.g),c.b);
      sum+=c*l;wt+=l;
    }
    L=mix(L,sum/wt,max(smoothstep(.68,1.24,coc),smoothstep(.91,2.94,speed)));
  }
  if(ql>.5&&z<17.)L*=contact(z,px);
  vec2 shift=q*px*r*1.87;
  L.r=mix(L.r,texture2D(hdr,st+shift).r,.43);
  L.b=mix(L.b,texture2D(hdr,st-shift).b,.43);
  vec3 glow=textureLod(bloom,st,1.2).rgb*.059+textureLod(bloom,st,2.95).rgb*.074+textureLod(bloom,st,4.6).rgb*.098;
  for(int j=-4;j<=4;j++){
    float x=float(j);
    vec2 p=vec2(.0178*x,0.);
    glow+=textureLod(bloom,st+p,1.35).rgb*(.0047-.00091*abs(x));
  }
  if(tm<3.5)L=wake(L,st);
  float through=1.-smoothstep(.02,.38,abs(48.15-tm));
  L=(L+glow)*exposure;
  L*=1.-r*(.72+.49*r);
  if(through>.0){
    vec3 w=normalTex(st*.39+tm*.1);
    vec3 liquid=vec3(.08,.52,.73)*(.86+.41*w.b)+vec3(.65,.72,.43)*exp(-length(q)*4.8);
    L=mix(L,liquid,through*.72)+through*vec3(.027,.16,.22);
  }
  L*=vec3(1.028,1.,.986);
  L=aces(max(.0*L,L));
  L=srgb(L);
  L+=(h1(gl_FragCoord.xy+floor(30.*tm)*.381)-.5)*.014;
  L*=1.-smoothstep(52.67,53.97,tm);
  gl_FragColor=vec4(L,1.);
}`
export function grade(u){
  const opts={depthWrite:false,depthTest:false}
  return {
    bloom:screenPass(material(u,quadVertex,bloomF,opts)),
    finish:screenPass(material(u,quadVertex,finishF,opts))
  }
}
