const studio = /* glsl */ `
float softbox(vec3 r, vec3 center, vec2 size, float blur) {
  vec3 side = normalize(cross(vec3(0,1,0),center));
  vec3 up = cross(center,side);
  float front = dot(r,center);
  vec2 uv = abs(vec2(dot(r,side),dot(r,up))) / max(.01,front);
  vec2 mask = 1.0 - smoothstep(size - blur, size + blur, uv);
  return mask.x * mask.y * step(.0,front);
}

vec3 reflectedStudio(vec3 r, float rough) {
  float horizon = exp(-abs(r.y + .08) * 7.0);
  vec3 col = mix(vec3(.027,.038,.038),vec3(.12,.145,.15),smoothstep(-.4,.9,r.y));
  col += vec3(.29,.34,.32) * horizon;
  col += vec3(.29,.33,.35) * pow(max(0.,dot(r,normalize(vec3(-.62,.56,.50)))),3.);
  col += vec3(.30,.32,.30) * softbox(r,normalize(vec3(-.14,.36,-.92)),vec2(.84,.22),rough+.13);
  col += vec3(1.35,1.46,1.48) * softbox(r,normalize(vec3(-.8,.8,.55)),vec2(.29,.70),rough);
  col += vec3(.73,.92,1.14) * softbox(r,normalize(vec3(.52,.68,-.75)),vec2(.11,.73),rough);
  col += vec3(.95,.65,.40) * softbox(r,normalize(vec3(-.74,.22,-.65)),vec2(.48,.036),rough);
  col += vec3(.64,.72,.71) * softbox(r,normalize(vec3(.66,.13,.84)),vec2(.63,.07),rough);
  return col;
}
bool removed(vec3 p) {
  return p.z > 0. && p.x > -.15*p.z && p.x < 2.55*p.z;
}
`;

export const hardwareVertex = `
varying vec3 vPoint;
varying vec3 vNormal;
void main() {
  vec4 p = vec4(position,1.);
  vec3 n = normal;
  #ifdef USE_INSTANCING
    p = instanceMatrix * p;
    n = mat3(instanceMatrix) * n;
  #endif
  vPoint = (modelMatrix * p).xyz;
  vNormal = normalize(mat3(modelMatrix) * n);
  gl_Position = projectionMatrix * viewMatrix * vec4(vPoint,1.);
}
`;

export const hardwareFragment =
  studio +
  `
uniform vec3 tint;
uniform float polish;
uniform float cut;
uniform float emission;
uniform float turning;
varying vec3 vPoint;
varying vec3 vNormal;
void main(){
  if(cut>.5 && removed(vPoint)) discard;
  vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1. : -1.);
  vec3 v = normalize(cameraPosition-vPoint);
  float light = .26+.74*max(0.,dot(n,normalize(vec3(-.55,1.,.49))));
  float fres = pow(1.-max(dot(n,v),0.),4.);
  vec3 reflection = reflectedStudio(reflect(-v,n),mix(.17,.027,polish));
  float tool = 1. + turning*.038*sin(length(vPoint.xz)*270. + vPoint.y*190.);
  vec3 color = tint*light*(1.-.56*polish) + reflection*mix(vec3(.095),tint,polish)*(.44+polish*.71);
  color = color*tool + .21*fres*reflection + tint*emission;
  gl_FragColor = vec4(clamp(color,0.,1.),1.);
}
`;

export const surfaceVertex = `
uniform float amp, wave, waveK, k, ringK, ringPhase, ring, probeOn;
uniform vec2 magnet;
varying vec3 vPoint;
varying vec3 vNormal;
varying float vCrest;
varying vec2 vRest;
const float radius = 2.16;
float heightAt(vec2 p){
  float r = length(p);
  float window = 1. - smoothstep(radius*.72,radius,r);
  vec2 d = p-magnet;
  float envelope = mix(1.-.19*dot(p,p)/(radius*radius),exp(-dot(d,d)*.94),probeOn);
  vec3 arg = k * vec3(p.x, -.5*p.x+.8660254*p.y, -.5*p.x-.8660254*p.y);
  float normDist = sqrt(max(.00001,(3. - dot(cos(arg),vec3(1.))) / 4.5));
  float crest = pow(max(0.,1.-normDist),1.15) / (1.+.58*normDist);
  float hex = amp*envelope*(1.115*crest-.115);
  float standing = wave*cos(waveK*p.x*.846092)*cos(waveK*p.y*.533038);
  float ripple = ring*sin(ringK*r-ringPhase)*exp(-.24*r);
  float h = window*(hex+standing+ripple)+.026*exp(-35.*(radius-r));
  return h > -.23 ? h : -.23-.15*(1.-exp((h+.23)/.15));
}
void main(){
  vec2 p=position.xz;
  vRest=p;
  float h=heightAt(p);
  const float eps=.007;
  vec2 grad=vec2(heightAt(p+vec2(eps,0))-heightAt(p-vec2(eps,0)),
                 heightAt(p+vec2(0,eps))-heightAt(p-vec2(0,eps)))/(2.*eps);
  vec2 lean=(magnet-p)*probeOn*.29;
  vPoint=vec3(p.x+lean.x*h,1.075+h,p.y+lean.y*h);
  #ifdef FLUID_SECTION
    vPoint=mix(vec3(p.x,.68,p.y),vPoint,position.y);
  #endif
  float shear=1.-probeOn*.29*h;
  vNormal=normalize(vec3(-grad.x,shear+dot(lean,grad),-grad.y));
  vCrest=max(0.,h);
  gl_Position=projectionMatrix*viewMatrix*vec4(vPoint,1.);
}
`;

export const surfaceFragment =
  studio +
  `
uniform float cut;
varying vec3 vPoint;
varying vec3 vNormal;
varying float vCrest;
varying vec2 vRest;
void main(){
  if(cut>.5 && removed(vec3(vRest.x,0.,vRest.y))) discard;
  vec3 n=normalize(vNormal);
  vec3 v=normalize(cameraPosition-vPoint);
  vec3 reflected=reflectedStudio(reflect(-v,n),.036);
  float fresnel=pow(1.-max(0.,dot(n,v)),3.5);
  float ao=.79+.21*smoothstep(.0,.32,vCrest);
  vec3 liquid=vec3(.013,.017,.021)+ao*reflected*(.55+.35*fresnel);
  gl_FragColor=vec4(clamp(liquid,0.,1.),1.);
}
`;

export const floorFragment = `
varying vec3 vPoint;
float grid(vec2 p) {
  vec2 width = max(fwidth(p),vec2(.0001));
  vec2 distanceToLine=abs(fract(p-.5)-.5)/width;
  return 1.-smoothstep(.35,1.,min(distanceToLine.x,distanceToLine.y));
}
void main(){
  vec2 p=vPoint.xz;
  float falloff=exp(-dot(p,p)*.014);
  float gridFade=exp(-dot(p,p)*.009);
  float shade=smoothstep(1.85,3.6,length((p-vec2(.24,-.19))*vec2(.97,1.0)));
  float grain=fract(sin(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))*1543.);
  vec3 floorColor=mix(vec3(.093,.116,.12),vec3(.24,.28,.263),falloff);
  floorColor+=grid(p*2.)*.033*gridFade+grid(p*.4)*.026*gridFade;
  floorColor*=.39+.61*shade;
  gl_FragColor=vec4(floorColor+(grain-.5)*.011,1.);
}
`;
