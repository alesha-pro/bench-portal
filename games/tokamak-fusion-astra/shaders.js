const camera = `
uniform vec3 uRight, uUp, uBack, uFocus;
uniform vec2 uScale;
vec4 project(vec3 p) {
  vec3 d = p-uFocus;
  return vec4(dot(d,uRight)*uScale.x, dot(d,uUp)*uScale.y, -dot(d,uBack)*0.054, 1.);
}`;

export const groundVert = `#version 300 es
out vec2 screen;
void main() {
  screen = vec2((gl_VertexID == 1) ? 3. : -1., (gl_VertexID == 2) ? 3. : -1.);
  gl_Position = vec4(screen, .99, 1.);
}`;

export const groundFrag = `#version 300 es
precision highp float;
in vec2 screen;
out vec4 frag;
${camera}
float stroke(float v) {return 1.-smoothstep(.0, max(.001, fwidth(v)), abs(v));}
void main() {
  vec3 cp = uFocus + uRight*screen.x/uScale.x + uUp*screen.y/uScale.y;
  vec3 floorP = cp + uBack*((-3.17-cp.y)/max(.085,uBack.y));
  vec2 g=floorP.xz; float r=length(g);
  vec2 gr=abs(fract(g*.65+.5)-.5)/max(fwidth(g*.65),vec2(.0001));
  float grid=1.-smoothstep(0.,1.,min(gr.x,gr.y));
  float fade=exp(-r*r*.007);
  float angle=atan(g.y,g.x);
  float ring=stroke(r-5.64)*.40 + stroke(r-5.76)*.25 + stroke(r-6.03)*.27;
  float tick=stroke(fract(angle*28.64789+.5)-.5)*step(5.76,r)*step(r,5.93);
  float axis=(stroke(g.x)+stroke(g.y))*.16;
  float shadow=exp(-pow(r/4.7,4.))*.65;
  vec3 base=mix(vec3(.036,.064,.081),vec3(.105,.153,.175),exp(-dot(screen*vec2(.86,1.),screen)*1.4));
  base+=vec3(.17,.28,.30)*fade*(grid*.11+ring+tick*.37+axis);
  base*=1.-shadow;
  float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  frag=vec4(base+(grain-.5)*.009,1.);
}`;

export const metalVert = `#version 300 es
precision highp float;
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in float material;
layout(location=3) in float cut;
uniform float uCut;
${camera}
out vec3 P, N;
flat out int id;
void main() {
  P=position; N=normal; id=int(material+.5);
  gl_Position = (cut>=0. && cut<uCut) ? vec4(2.,2.,2.,1.) : project(position);
}`;

export const metalFrag = `#version 300 es
precision highp float;
in vec3 P, N;
flat in int id;
out vec4 frag;
uniform vec3 uBack;
uniform float uLoad,uHeat,uFlash;
vec3 studio(vec3 r) {
  float sky=smoothstep(-.38,.90,r.y);
  vec3 env=mix(vec3(.008,.016,.021),vec3(.30,.39,.46),sky);
  env+=vec3(2.0,1.63,1.18)*smoothstep(.70,.94,dot(r,normalize(vec3(-.75,.83,.51))));
  env+=vec3(1.04,1.33,1.68)*smoothstep(.72,.89,dot(r,normalize(vec3(1.,.5,-.65))));
  env*=.62+.38*smoothstep(-.06,.19,abs(r.x+.27*r.z));
  env+=vec3(.64,.75,.81)*exp(-abs(r.y-.36)*18.)*smoothstep(-.7,.15,r.z);
  return env;
}
void main() {
  vec3 n=normalize(N), v=uBack;
  if (dot(n,v)<0.) n=-n;
  vec3 r=reflect(-v,n);
  vec3 tint=vec3(.19,.26,.29);
  if(id==1) tint=vec3(.68,.73,.71);
  if(id==2) tint=vec3(.89,.285,.078);
  if(id==3) tint=vec3(.93,.59,.265);
  if(id==5) tint=vec3(.12,.162,.177);
  if(id==6||id==7) tint=vec3(.42,.40,.365);
  float diffuse=.08+.32*max(0.,dot(n,normalize(vec3(-.56,.88,.65))))+.13*max(0.,dot(n,normalize(vec3(.91,.1,-.3))));
  float lathe=sin(P.y*239.+length(P.xz)*84.)*.018+sin(dot(P,vec3(13.,8.,27.)))*.014;
  float ao=.57+.43*smoothstep(-2.,2.,P.y);
  vec3 col=(tint*diffuse*.63+tint*studio(r)*(.73+.12*pow(1.-abs(dot(n,v)),3.)))*ao*(1.+lathe);
  if(id==0||id==6){
    float grooves=abs(fract(atan(P.z,P.x)*8.59437+.5)-.5);
    col*=.73+.27*smoothstep(.015,.15,grooves);
    float shadow=abs(sin(9.*atan(P.z,P.x)));
    col*=.73+.27*smoothstep(.09,.72,shadow);
  }
  if(id==6){
    vec2 tile=fract(vec2(atan(P.z,P.x)*8.59437,atan(P.y/1.98,(length(P.xz)-3.09)/1.53)*2.54648));
    vec2 corner=abs(tile-.5)-vec2(.36,.32);
    float bolt=length(corner*vec2(1.,1.45));
    col*=mix(.38,1.,smoothstep(.021,.052,bolt));
    float slot=abs(fract(tile.x*5.)-.5);
    col*=1.-.17*(1.-smoothstep(.013,.080,slot))*smoothstep(.26,.42,abs(tile.y-.5));
  }
  vec3 center=vec3(normalize(P.xz)*3.09,0.).xzy;
  vec3 toward=center-P;
  float distanceToRing=length(toward);
  float plasmaBounce=exp(-distanceToRing*.85)*max(0.,dot(n,normalize(toward)))*uHeat;
  col+=mix(vec3(.12,.53,.88),vec3(.70,.19,.59),smoothstep(.5,1.9,abs(P.y)))*plasmaBounce*1.9;
  if(id==7) col+=vec3(1.,.19,.018)*(.14+uLoad*.068);
  col+=vec3(.62,.27,.17)*uFlash;
  frag=vec4(pow(1.-exp(-col*1.42),vec3(.48)),1.);
}`;

export const plasmaVert = `#version 300 es
precision highp float;
layout(location=0) in vec2 angles;
${camera}
uniform float uShape,uTime,uKink,uCorePass,uTri;
out vec4 flux;
out vec3 N;
void main(){
  float tor=angles.x, pol=angles.y, s=(float(gl_InstanceID)+.5)/12.;
  if(uCorePass>.5) s=.31+.028*sin(4.*tor+2.*pol-uTime*.61)+.019*sin(9.*tor-3.*pol+uTime*.7);
  if(uCorePass>1.5) s=1.+.32*(float(gl_InstanceID)+.5)/5.;
  float cp=cos(pol+uTri*sin(pol));
  float r=3.09+.99*s*cp+uKink*.34*sin(tor+uTime*7.);
  float y=1.00*uShape*s*sin(pol)+uKink*.37*cos(tor+uTime*7.);
  vec3 p=vec3(r*cos(tor),y,r*sin(tor));
  N=normalize(vec3(cos(pol)*cos(tor),sin(pol)/uShape,cos(pol)*sin(tor)));
  flux=vec4(tor,pol,s,r);
  gl_Position=project(p);
}`;

// Sample concentric emission shells, weighting each path length by its viewing angle.
export const plasmaFrag = `#version 300 es
precision highp float;
in vec4 flux;
in vec3 N;
out vec4 frag;
uniform vec3 uBack;
uniform float uTime,uHeat,uLight,uPedestal,uElm,uFlash,uQ,uCorePass;
void main(){
  float a=flux.x,b=flux.y,s=flux.z,t=uTime;
  float shear=b-a/max(1.,uQ);
  float wave=sin(5.*b+2.*a-t*1.8)+.53*sin(9.*b-4.*a+t*.73)+.26*sin(13.*a+5.*b+t);
  float strands=pow(.5+.5*cos(19.*b+3.*sin(4.*a-b+t*.61)+wave*1.6-7.*a-t*1.42),7.);
  float veil=.63+.37*sin(6.*shear+wave+t*.71);
  if(uCorePass>1.5){
    float glow=exp(-pow((s-.93)/.19,2.))*(.004+.015*veil);
    frag=vec4(vec3(.66,.20,.81)*glow*uLight,1.);
    return;
  }
  if(uCorePass>.5){
    float face=abs(dot(normalize(N),uBack));
    vec3 color=mix(vec3(.11,.62,.87),vec3(1.,.81,.45),smoothstep(.32,1.,uHeat));
    color=mix(color,vec3(.95,.96,.89),(.44+.23*veil+.20*strands)*face);
    frag=vec4(color,uLight*(.10+.54*face)*(.73+.27*veil));
    return;
  }
  float core=exp(-s*s*8.);
  float layer=exp(-pow((s-.64)/.22,2.));
  float edge=exp(-pow((s-.91)/.12,2.));
  vec3 heart=mix(vec3(.20,.67,.97),vec3(1.,.74,.37),uHeat);
  vec3 light=heart*core*(.085+.038*veil) + vec3(.045,.50,.84)*layer*(.012+.060*strands+.036*veil);
  light+=vec3(.96,.042,.42)*edge*(.026+.14*strands+.018*veil)*(1.+.4*uPedestal+1.65*uElm);
  light+=vec3(.24,.46,.76)*strands*layer*.049;
  light+=vec3(1.,.49,.30)*uFlash*.20;
  float path=.78/max(.34,abs(dot(normalize(N),uBack)));
  frag=vec4(light*path*uLight,1.);
}`;

export const fieldVert = `#version 300 es
precision highp float;
${camera}
uniform float uQ,uShape,uTime,uKink,uBeam,uTri;
out float travel;
flat out int thread;
void main(){
  float f=float(gl_VertexID)/600.;
  thread=gl_InstanceID;
  float j=float(thread);
  float rho=.63+mod(j,3.)*.16;
  float q=1.+(uQ-1.)*rho*rho/.95;
  float tor=f*18.8495559;
  float pol=tor/max(.8,q)+j*2.39996;
  if(uBeam>.5){rho=.16; pol=j*1.0472+tor*0.16;}
  float r=3.09+.99*rho*cos(pol+uTri*sin(pol))+uKink*.34*sin(tor+uTime*7.);
  float y=uShape*rho*sin(pol)+uKink*.37*cos(tor+uTime*7.);
  gl_Position=project(vec3(r*cos(tor),y,r*sin(tor)));
  travel=tor;
}`;
export const fieldFrag = `#version 300 es
precision highp float;
in float travel;
flat in int thread;
uniform float uTime,uLight,uBeam;
out vec4 frag;
void main(){
  float flow=pow(.5+.5*cos(travel*2.-uTime*2.4+float(thread)),6.);
  vec3 color=mix(vec3(.11,.59,.66),vec3(.53,.77,.98),float(thread%3)/2.);
  frag=vec4(mix(color,vec3(1.,.39,.045),uBeam),mix(.115+.26*flow,.35+.5*flow,uBeam)*uLight);
}`;
