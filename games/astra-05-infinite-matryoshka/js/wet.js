import * as T from '../vendor/three.js';
import {uni} from './gl.js';
import {rainfall} from './weather.js';

const lens=rainfall+`
uniform sampler2D zBuf,weather;
uniform vec3 viewport;
uniform mat4 cameraToWorld;
float distanceAt(vec2 uv){
 float d=texture2D(zBuf,uv).r;
 return viewport.x*viewport.y/max(.0001,viewport.y-d*(viewport.y-viewport.x));
}
vec3 gather(vec3 c,float z,float focus,float amount){
 // A split-aperture gather: the same taps estimate ambient obscurance
 // and integrate a scene-depth-dependent circle of confusion.
 float dst=abs(z-focus)/max(.041,z);
 float coc=min(9.,dst*3.17)*amount*(res.y/720.);
 float diameter=max(1.61,coc);
 float ao=0.;vec3 total=c;float weight=1.;
 vec2 axis=vec2(1.,0.);
 float clampDepth=.077+z*.013;
 for(int i=0;i<8;i++){
   vec2 uv=u+axis*(.52+.069*float(i))*diameter/res;
   float neighbor=distanceAt(uv);
   float dz=(z-neighbor)/clampDepth;
   ao+=ramp(.029,.41,dz)*ramp(3.72,.84,dz);
   vec3 sampleC=texture2D(tex,uv).rgb;
   float q=1.-.947*ramp(.027,.16,abs(dz))*ramp(.3,0.,dst);
   total+=sampleC*q;weight+=q;
   axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
 }
 return mix(c,total/weight,ramp(.25,1.8,coc))*(1.-ao*.069);
}
vec4 bead(vec2 p,float scale,float offset){
 vec2 cell=p*scale+offset;
 vec2 id=floor(cell);
 vec2 h=hash2(id+offset);
 float water=hash(id+33.875);
 vec2 q=fract(cell)-.216-.542*h;
 q.y+=.037*sin(time*1.701+water*84.84);
 float size=.027+.179*pow(water,2.65);
 q.x*=1.03+.057*sin(q.y*57.);
 q.y*=.76+.12*h.x-.43*q.y;
 q/=size;
 float rim=length(q);
 return vec4(q,rim,ramp(1.15,.869,rim)*ramp(.04,.433,h.y));
}
vec3 windowPane(vec3 c,vec2 wp,float z){
 float edge=max(abs(wp.x)/2.03,abs(wp.y)/1.386);
 float gate=ramp(1.,.99,edge)*ramp(34.46,36.,time)*ramp(37.97,37.27,time);
 if(gate<.001)return c;
 vec4 w=bead(wp,7.5,.037),tiny=bead(wp,18.822,4.71);
 if(tiny.a>w.a)w=tiny;
 float d=w.z;
 vec3 wet=c;
 float streak=fb(vec2(wp.x*29.,wp.y*2.3));
 float ceiling=ga((wp.y-.21*sin(7.*wp.x)-.25)*3.21);
 vec2 cell=vec2(31.,13.)*wp;
 float shine=ga(length((fract(cell)-.5)*6.7))*pow(hash(floor(cell)),5.);
 vec3 light=mix(vec3(.042,.21,.39),vec3(.448,.126,.033),ramp(-.62,.32,wp.x));
 wet+=light*(.037+.031*streak+.063*ceiling+.14*shine);
 wet+=vec3(.013,.021,.032)*ga((wp.x+.41)*3.87)*ga((wp.y-.36)*1.41);
 if(w.a>.001){
   vec2 ref=.057*w.xy/max(.57,z*.37);
   vec3 cityGlass=texture2D(tex,u+ref/ratio).rgb;
   float spec=ga(length((w.xy-vec2(-.27,.56))*5.39));
   float caustic=ga((d-.83)*7.1)*ramp(.16,-.94,w.y);
   vec3 ball=cityGlass*.537+light*.11;
   ball+=vec3(.56,.76,1.12)*(spec+.47*caustic);
   wet=mix(wet,ball,w.a);
 }
 return mix(c,wet,gate);
}
vec3 dust(vec3 ro,vec3 dir,float limit){
  vec3 lamp=vec3(-1.034,.073,-4.742),light=lamp-ro;
  float t=dot(light,dir);
  float d=length(light-dir*max(0.,t));
  float source=min(limit,t+.91);
  float nearGlow=exp(-d*4.2)*ramp(t-.34,t+.058,limit);
  float glow=0.;
  float lo=max(0.,t-.764),stepSize=max(0.,source-lo)/8.;
  for(int i=0;i<8;i++){
    vec3 q=(lo+stepSize*(float(i)+.5))*dir-light;
    float cone=ramp(.21,-.14,q.y)*ramp(.48-q.y*.33,.071,length(q.xz));
    float extinction=exp(-length(q)*2.36);
    glow+=stepSize*(.21+cone)*extinction;
  }
  return vec3(1.01,.386,.087)*(.148*nearGlow+.114*glow);
}
void main(){
 vec3 eye=cameraToWorld[3].xyz;
 vec3 ray=mat3(cameraToWorld)*vec3(screen()*viewport.z,-1.);
 float z=distanceAt(u);
 float focus=max(.1,eye.z-481.*ramp(29.,31.,time)*ramp(31.74,31.,time)+4.851*ramp(36.69,38.13,time));
 float room=ramp(33.51,37.4,time);
 vec3 c=texture2D(tex,u).rgb;
 if(time>28.92)c=gather(c,z,focus,mix(.56,1.12,room)*ramp(45.9,44.,time));
 if(time>34.&&time<38.){
    vec2 wp=(eye+ray*((.041-eye.z)/ray.z)).xy;
    c=windowPane(c,wp,z);
 }
 if(time>33.4&&time<45.9){
    vec3 rayDir=normalize(ray);
    vec3 emission=dust(eye,rayDir,z*length(ray));
    float fade=room*ramp(45.91,43.,time);
    c+=emission*fade;
    c+=vec3(.009,.019,.031)*fade*ramp(5.,1.,z)*ramp(.84,.11,abs(screen().x-.57))*.54;
    c*=1.+fade*.31;
 }
 if(time<38.)c+=mist(screen(),.47*ramp(28.64,31.03,time)*ramp(37.91,36.34,time));
 gl_FragColor=vec4(c,1.);
}
`;

export function wetLens(s){
 Object.assign(s.U,{zBuf:uni(s.w.depthTexture),viewport:uni(new T.Vector3()),cameraToWorld:uni(new T.Matrix4())});
 const pass=s.layer(lens);
 return (p,cam,src,out)=>{
   s.U.cameraToWorld.value.copy(cam.matrixWorld);
   s.U.viewport.value.set(cam.near,cam.far,2*Math.tan(cam.fov*Math.PI/360));
   s.draw(pass,out,src);
 };
}
