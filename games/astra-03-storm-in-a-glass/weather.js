import * as T from "./vendor/three.js";
import {V,mesh,rand,common,tau,uniforms} from "./core.js";
import {spectrum,phase} from "./waves.js";
const rng=rand(61242);
const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending};
function points(scene,g,m){
  const s=new T.Points(g,m);s.frustumCulled=false;s.renderOrder=5;scene.add(s);return s;
}
function seeds(count){
  const g=new T.BufferGeometry(),p=Float32Array.from({length:count*3},rng);
  g.setAttribute('position',new T.BufferAttribute(p,3));return g;
}
const sprayVS=common+`
uniform vec4 waves[64];uniform vec2 speeds[64];
uniform vec2 res;
varying vec3 radiance;
varying float foggy;
void main(){
  vec3 seed=position;
  float life=fract(seed.z*45.+t*(.57+.24*seed.z));
  float u=t-life*.58;
  float r=seed.z<.39?15.:seed.z<.83?38.:105.;
  vec2 p=(seed.xy-.5)*2.*r;
  vec2 horizontal=vec2(0.);float y=0.;float jac=1.;
  for(int i=0;i<17;i++){
    vec4 w=waves[i];vec2 q=speeds[i];float a=dot(w.xy,p)-u*q.x+q.y;
    vec2 dir=normalize(w.xy);
    float wave=w.z*sin(a);
    horizontal+=w.w*w.z*dir*cos(a);
    y+=wave;jac-=w.w*wave*length(w.xy);
  }
  vec3 pt=vec3(p.x+horizontal.x,y,p.y+horizontal.y);
  vec2 hull=pt.xz*vec2(.105,.38);
  float closeToHull=1.-smoothstep(.063,.38,abs(length(hull)-1.));
  float emission=smoothstep(.26,.83,1.-jac+.21*closeToHull)+.7*closeToHull;
  foggy=step(.846,fract(seed.x*13.02));
  float envelope=sin(life*pi);
  pt.y+=.1+envelope*(seed.z*1.75+.42*closeToHull)+foggy*.31;
  pt.x+=life*(.82+2.*seed.z);
  pt.z+=life*.63;
  vec4 mv=viewMatrix*vec4(pt,1.);
  gl_Position=projectionMatrix*mv;
  float distanceToPoint=max(1.,-mv.z);
  float size=mix(.021+.056*seed.x,.56+1.28*seed.y,foggy);
  gl_PointSize=clamp(size*res.y/distanceToPoint,.71,mix(4.5,72.,foggy));
  radiance=vec3(.52,.78,.9)*mix(.78,.054,foggy)*envelope*emission*(1.+.58*flash)*exp(-distanceToPoint*.0095)*(1.-sub);
  if(emission<.016||sub>.985||distanceToPoint<1.15)gl_Position=vec4(3.,3.,3.,1.);
}`;
const sprayFS=`
varying vec3 radiance;varying float foggy;
void main(){
  vec2 p=gl_PointCoord-.5;
  float mask=1.-smoothstep(.02,.51,length(p));
  gl_FragColor=vec4(radiance*mask*mix(1.,mask,foggy),1.);
}`;
const rainVS=common+`
uniform vec3 beamPos,beamDir;
attribute float edge;
varying vec3 power;
void main(){
  vec3 seed=position;
  vec3 point=(seed-.5)*vec3(74.,45.,93.);
  point+=vec3(6.,-22.,-2.)*(t*(1.+.07*seed.x));
  point=mod(point-cameraPosition+vec3(37.,22.5,46.5),vec3(74.,45.,93.))-vec3(37.,22.5,46.5)+cameraPosition;
  point+=edge*vec3(.225,-.79,-.072)*(.44+.72*seed.z);
  vec3 delta=point-beamPos;
  float energy=smoothstep(.98,.999,dot(normalize(delta),beamDir))*exp(-.044*length(delta));
  vec4 p=viewMatrix*vec4(point,1.);
  gl_Position=projectionMatrix*p;
  float f=smoothstep(2.,8.,-p.z)*(1.-smoothstep(31.,53.,-p.z))*(1.-sub);
  power=(vec3(.17,.262,.296)*(.56+flash*.95)+vec3(.91,.58,.29)*energy*1.69)*f*(.12+.24*seed.x)*(.51+.49*edge);
}`;
const beamVS=`
uniform vec3 beamPos,beamDir;
varying vec3 rayP,radial;
varying float lengthAlong;
void main(){
  float s=uv.y;
  lengthAlong=35.*s;
  vec3 x=normalize(cross(beamDir,vec3(0.,1.,0.)));
  vec3 y=cross(x,beamDir);
  radial=cos(uv.x*6.2832)*x+sin(uv.x*6.2832)*y;
  rayP=beamPos+beamDir*lengthAlong+radial*(.291+4.3*s);
  gl_Position=projectionMatrix*viewMatrix*vec4(rayP,1.);
}`;
const beamFS=common+`
uniform vec3 beamPos,beamDir;
varying vec3 rayP,radial;
varying float lengthAlong;
void main(){
  vec3 eye=normalize(cameraPosition-rayP);
  float side=sat(abs(dot(normalize(radial),eye))+.035);
  float peak=pow(side,2.77);
  float density=.63+.43*texture2D(noiseMap,rayP.xy*.085-vec2(.03,.07)*t).g;
  float d=lengthAlong;
  float axial=1.-smoothstep(11.,35.,d);
  float f=peak*axial*exp(-d*.058)*density;
  f*=smoothstep(.12,1.,side)*1.43+1.95*exp(-d*.51);
  vec3 color=vec3(.42,.31,.18)*f*(1.-sub);
  gl_FragColor=vec4(color,1.);
}`;
export function squall(scene,u,q){
  const count=q===2?120000:q?87000:32768;
  const spray=points(scene,seeds(count),new T.ShaderMaterial({...add,uniforms:{...u,...uniforms({waves:spectrum,speeds:phase})},vertexShader:sprayVS,fragmentShader:sprayFS}));
  const n=q===2?48000:q?28500:12300;
  const g=new T.BufferGeometry(),vert=[],edge=[];
  for(let i=0;i<n;i++){const a=rng(),b=rng(),c=rng();vert.push(a,b,c,a,b,c);edge.push(0,1)}
  g.setAttribute('position',new T.Float32BufferAttribute(vert,3));g.setAttribute('edge',new T.Float32BufferAttribute(edge,1));
  const rain=new T.LineSegments(g,new T.ShaderMaterial({...add,uniforms:u,vertexShader:rainVS,fragmentShader:`varying vec3 power;void main(){gl_FragColor=vec4(power,1.);}`}));
  rain.frustumCulled=false;rain.renderOrder=6;scene.add(rain);
  const beam=mesh(new T.PlaneGeometry(1,1,56,9),new T.ShaderMaterial({...add,uniforms:u,side:T.DoubleSide,vertexShader:beamVS,fragmentShader:beamFS}),scene);
  beam.frustumCulled=false;beam.renderOrder=4;
  const sparkle=points(scene,seeds(1),new T.ShaderMaterial({...add,uniforms:u,vertexShader:`
    uniform vec3 beamPos;uniform vec2 res;
    void main(){vec4 p=viewMatrix*vec4(beamPos,1.);p.z+=.47;gl_Position=projectionMatrix*p;gl_PointSize=min(248.,res.y*4.8/max(2.,-p.z));}
  `,fragmentShader:`uniform float sub;
    void main(){vec2 st=gl_PointCoord-.5;float d=length(st);vec3 c=vec3(1.,.72,.342)*(exp(-d*10.)*1.51+exp(-abs(st.y)*156.)*exp(-abs(st.x)*8.)*.92+exp(-d*52.)*6.);gl_FragColor=vec4(c*(1.-sub),1.);}
  `}));
  return {update({sub,inner},quality){
    spray.visible=rain.visible=beam.visible=sparkle.visible=sub<.999;
    rain.geometry.setDrawRange(0,Math.round(Math.min(n,quality?48000:12300)*(.18+.82*inner))*2);
    spray.geometry.setDrawRange(0,Math.round(Math.min(count,quality?120000:32768)*(.36+.64*inner)))
  }}
}
