// Shared equations for the cloth, its lofts, individual filaments and shadow casters.
export const globals=`
uniform sampler2D ornament, relieved, warp;
uniform float clockTime, flight, iris, dusk;
const vec2 dims=vec2(3.,1.68);
const vec3 sun=vec3(-.915,.163,.369);
float hash12(vec2 p) {
 vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 h+=dot(h,h.yzx+33.33);
 return fract((h.x+h.y)*h.z);
}
float sat(float v){return clamp(v,0.,1.);}
float gate(float x,float a,float b,float soft){
 return smoothstep(a-soft,a+soft,x)*(1.-smoothstep(b-soft,b+soft,x));
}
float beam(vec3 p){
 vec2 wp=p.yz+vec2(.235,.464)*(p.x+3.12);
 float x=wp.y+.06*wp.x-.36;
 float c=gate(x,.0,1.21,.060)+gate(x,1.31,2.37,.085);
 return c*gate(wp.x,-1.05,.96,.13)*(1.-.67*gate(wp.x,.376,.475,.065))*(.84+.16*sin(wp.y*16.64+sin(wp.x*1.4)));
}
float rise(vec2 p,float id){
 float d=max(abs(p.x)*.666667,abs(p.y)*1.19048);
 float a=clockTime-12.7-5.65*(1.-d)-id*.19+.33*sin(p.x*7.+id);
 return smoothstep(0.,1.92,a)+.116*sin(4.*(a-1.55))*smoothstep(1.55,1.88,a)*exp(-max(0.,a-1.9)*2.);
}
float bend(vec2 p){return exp(-pow(abs(p.x-(.688-.018*clockTime))/.010,2.))*exp(-1800.*p.y*p.y);}
vec2 printed(vec2 p){
 float q=smoothstep(3.,10.,clockTime)*(1.-smoothstep(14.,19.,clockTime));
 vec2 xy=abs(p);
 float drift=.0075*q*sin(xy.x*18.-clockTime*2.7+xy.y*12.);
 vec2 uv=p+vec2(drift*sin(9.*xy.y),drift*.6)*sign(p);
 uv.y+=.0031*bend(p);
 return uv/dims+.5;
}
float ground(vec2 p,vec3 data){
 float belly=(.5+.5*sin(p.x*13.5+p.y)*cos(p.y*2.4+p.x*2.3))*.004;
 belly+=.010*smoothstep(.65,.84,p.y)*(.5+.5*sin(p.x*21.));
 float lip=.008*smoothstep(.974,1.,max(abs(p.x)/1.5,abs(p.y)/.84));
 float age=rise(p,data.g*10.2);
 float base=belly+lip+.0008*bend(p)+.00042*sin(p.x*83.+p.y*11.)+data.r*.006;
 float lane=mix(.52,1.,smoothstep(.015,.05,abs(p.y)));
 float h=age*data.r*.086*lane;
 return base+h*(1.-.78*smoothstep(.57,.9,data.g));
}
vec3 loft(vec3 pos,vec3 recipe){
 float a=rise(recipe.xy,recipe.z);
 a*=1.-.74*iris*(1.-smoothstep(.34,.46,length(recipe.xy)));
 return vec3(pos.xy,pos.z*a+.001);
}
`;
export const pcss=`
uniform sampler2D shadowTex;
uniform mat4 toSun;
uniform float texel;
float penumbra(vec3 p,vec3 n){
 vec3 q=(toSun*vec4(p+n*.0007,1.)).xyz*.5+.5;
 float z=q.z-.00042;
 float gap=z-texture2D(shadowTex,q.xy).x;
 float r=mix(.85,4.4,smoothstep(.001,.045,gap))*texel;
 float sum=0.;
 vec2 k=vec2(.932,.364);
 for(int i=0;i<6;i++){
   float d=texture2D(shadowTex,q.xy+sqrt(float(i)+.5)*.41*r*k).x;
   sum+=smoothstep(-.00048,.00048,d-z);
   k=mat2(-.73737,-.67549,.67549,-.73737)*k;
 }
 return sum*.166667;
}
`;
export const groundVertex=globals+`
varying vec3 wp;
varying vec2 local;
void main(){
 local=position.xy;
 vec3 m=textureLod(relieved,printed(local),.65).rgb;
 wp=vec3(local,ground(local,m));gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
`;
export const groundFragment=globals+pcss+`
varying vec3 wp;
varying vec2 local;
uniform float hole;
void main(){
 float r=length(local);
 if(r<hole-.0002)discard;
 vec2 xy=local;
 float a=(.24+max(clockTime-38.,0.)*.58)*iris*(1.-smoothstep(.22,.352,r));
 xy=mat2(cos(a),sin(a),-sin(a),cos(a))*xy;
 vec2 u=printed(xy);
 vec3 weave=texture2D(warp,xy*7.4).rgb;
 vec3 small=texture2D(warp,xy*24.3).rgb;
 vec2 st=u+(weave.gb-.5)*.00092;
 vec3 albedo=texture2D(ornament,st).rgb;
 vec3 reg=texture2D(relieved,st).rgb;
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 n=normalize(n+vec3((weave.gb-.5)*.57+(small.gb-.5)*.18,0.));
 vec3 v=normalize(cameraPosition-wp);
 float ndl=max(dot(n,sun),0.);
 float s=flight>0.?penumbra(wp,n):1.;
 float shaft=beam(wp);
 vec3 lamp=vec3(.175,.239,.518)+vec3(2.02,1.08,.413)*(.062+shaft*1.13);
 float fres=pow(1.-sat(dot(v,n)),3.);
 vec3 key=vec3(2.48,1.27,.57);
 vec3 light=mix(lamp,vec3(.172,.214,.481)+(.174+1.58*ndl)*s*key,flight);
 light*=1.-.74*iris;
 float cloth=.50+.70*weave.r+.36*small.r;
 float patrol=sin(r*75.-clockTime*5.5+sin(xy.y*21.));
 float hot=smoothstep(.84,.99,patrol)*smoothstep(7.,13.,clockTime)*.57;
 vec3 col=albedo*light*cloth;
 col+=.075*sqrt(albedo+.015)*fres*key*(.23+s)*cloth;
 col+=albedo*vec3(1.,.48,.08)*hot*(reg.r*6.);
 float wave=(clockTime-6.2)*.161;
 float awake=smoothstep(6.4,8.4,clockTime)*(1.-smoothstep(14.,16.75,clockTime));
 float ember=exp(-44.*abs(r-wave))+exp(-37.*abs(r-max(.0,wave-.47)));
 col+=awake*ember*vec3(2.78,.91,.11)*smoothstep(.05,.12,reg.r)*cloth;
 col*=1.-.26*smoothstep(.968,.998,max(abs(local.x)/1.5,abs(local.y)/.84));
 col+=iris*vec3(.15,.34,.48)*exp(-15.*abs(r-hole))*cloth;
 col+=iris*(vec3(.75,.02,.12)+vec3(.09,.36,.74)*reg.g)*pow(reg.r*7.,3.)*exp(-12.*abs(r-hole))*cloth;
 gl_FragColor=vec4(col,1.);
}
`;
export const castVertex=globals+`
attribute vec3 recipe;
void main(){gl_Position=projectionMatrix*viewMatrix*vec4(loft(position,recipe),1.);}
`;
export const buildingVertex=globals+`
attribute vec3 recipe, strand, tint;
varying vec3 wp,st,dye;
varying float lift;
void main(){
 wp=loft(position,recipe);
 st=strand;
 dye=tint;
 lift=rise(recipe.xy,recipe.z);
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
`;
export const buildingFragment=globals+pcss+`
varying vec3 wp,st,dye;
varying float lift;
void main(){
 if(lift<.013)discard;
 vec3 v=normalize(cameraPosition-wp);
 vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
 float top=smoothstep(.47,.92,n.z);
 vec2 weaveUV=mix(st.xy,wp.xy,top*.88);
 vec3 w=texture2D(warp,weaveUV*6.8).rgb;
 vec3 w2=texture2D(warp,vec2(weaveUV.x,weaveUV.y+.16*weaveUV.x)*23.).rgb;
 vec3 f=normalize(vec3(-n.y,n.x,.0001));
 vec3 nn=normalize(n+(w.g-.5)*.82*f+(w.b-.5)*.64*cross(f,n)+vec3(w2.gb-.5,0.)*.18);
 float ndl=sat(dot(nn,sun));
 vec3 side=texture2D(ornament,vec2(.505+st.x*.756,.092+st.y*1.55)).rgb;
 vec3 roof=texture2D(ornament,wp.xy/dims+.5+(w.gb-.5)*.00062).rgb;
 vec3 col=mix(dye,side,st.z);
 float con=1.-smoothstep(.18,.65,lift);
 col=mix(col,roof,max(con,top*.77));
 float sh=penumbra(wp,n);
 float rim=pow(1.-sat(dot(n,v)),3.);
 float ao=.48+.52*smoothstep(.0,.057,wp.z);
 float forward=pow(max(dot(-sun,v),0.),4.);
 float velvet=.46+.72*w.r+.41*w2.r;
 vec3 shadow=vec3(.223,.257,.527)+vec3(.42,.164,.07)*max(-n.z,0.);
 vec3 sunTint=vec3(3.4,1.52,.57);
 vec3 light=shadow*ao*(.74+.32*n.z)+sunTint*sh*(.14+1.29*ndl);
 float glow=sh*(.052+.82*rim)*(.36+forward*1.14);
 vec3 c=col*light+sqrt(col+.005)*glow*sunTint*(.32+w.r);
 c*=velvet;
 vec2 knots=(st.xy+vec2(.0012*sin(86.*st.y),.0))*vec2(132.,179.);
 float crossStitch=abs(fract(knots.x+floor(knots.y)*.5)-.5)+abs(fract(knots.y)-.5);
 float pick=1.-smoothstep(.19,.36,crossStitch);
 float vline=1.-smoothstep(.19,.27,abs(fract(knots.y*.20)-.5));
 float twinkle=.76+.24*sin(clockTime*2.12+floor(knots.x)*17.+st.y*56.);
 c+=vec3(1.37,.536,.169)*pick*vline*twinkle*st.z*(1.-top)*(1.-smoothstep(.157,.647,length(cameraPosition-wp)));
 c*=1.-iris*.75;
 c+=iris*exp(-7.*abs(length(wp.xy)-.275))*sqrt(col)*vec3(.73,.29,1.28)*velvet;
 gl_FragColor=vec4(c,1.);
}
`;
export const fibreVertex=globals+`
attribute vec3 seed;
uniform vec2 anchor;
uniform vec4 comb;
varying vec3 pigment;
varying vec2 fiber;
void main(){
 vec2 p=(floor(anchor/comb.x)+seed.xy)*comb.x;
 vec2 hash=p*1461.+seed.z*35.902;
 float a=hash12(hash);
 float b=hash12(hash.yx+5.282);
 float c=hash12(hash+78.28);
 float d=hash12(p*1031.+33.);
 vec2 strandRoot=p+comb.x*(vec2(a,b)-.5)*1.76;
 float run=position.y;
 float lengthRatio=(.49+.64*d+.19*c+.79*step(.988,b));
 float h=comb.z*lengthRatio;
 vec2 uv=printed(strandRoot);
 vec3 data=textureLod(relieved,uv,0.).rgb;
 vec3 root=vec3(strandRoot,ground(strandRoot,data));
 float n=sin(p.y*455.+p.x*98.+sin(490.*p.x)*2.);
 vec2 lay=vec2(.20+.16*n+.23*b,-.25+.33*d+.25*n);
 float phase=6.283*c+4.4*run+(clockTime*.34);
 vec2 arc=lay*run*run+(vec2(a,b)-.5)*run*.59;
 arc+=vec2(cos(phase),sin(phase))*(.042+.045*b)*run;
 arc+=vec2(-.07,.23)*bend(p)*run*run;
 vec3 wp=root+vec3(arc,run)*h;
 vec3 axis=normalize(vec3(lay*2.*run+(vec2(a,b)-.5)*.58+.31*vec2(-sin(phase),cos(phase)),1.));
 vec3 v=normalize(cameraPosition-wp);
 vec3 lat=normalize(cross(v,axis));
 vec2 f=abs(p-anchor)/comb.w;
 float falloff=(1.-smoothstep(.65,1.,max(f.x,f.y*1.45)));
 float wd=(.72+.54*c)*comb.y*(1.-.86*run*run)*falloff;
 wp+=lat*position.x*wd;
 vec3 base=textureLod(ornament,uv,0.).rgb;
 vec3 hh=normalize(sun+v);
 float anisotropic=pow(max(0.,1.-abs(dot(axis,hh))),8.);
 float back=pow(sat(dot(sun,-v)),5.);
 float dense=smoothstep(.22,1.,run);
 vec3 gold=vec3(2.33,1.06,.38);
 float scatter=smoothstep(.38,1.,run)*(.068+anisotropic*.55+back*.53)*(a+.25);
 vec3 light=mix(vec3(.12,.24,.56),vec3(1.63,.793,.42),run*run);
 pigment=(base*light+gold*(sqrt(base)+.05)*scatter)*(.72+1.11*a)*(.28+.72*run);
 pigment+=vec3(.14,.18,.52)*(.28+.67*run)*base;
 pigment*=.61+.47*d+.34*c;
 fiber=position.xy;
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
`;
export const fibreFragment=`
varying vec3 pigment;
varying vec2 fiber;
void main(){
 float ridge=1.-.49*abs(fiber.x-.2);
 gl_FragColor=vec4(pigment*ridge,1.);
}
`;
