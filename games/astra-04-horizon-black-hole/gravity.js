import {shade} from './shadows.js';
// Spherical symmetry: all screen rays of a given impact parameter lie
// on the same orbit, up to a rotation. Bake trajectories, not imagery.
// u = r_s/r, u'' + u = 3/2 u², b_c=sqrt(27)/2, G=c=1.
// Kick-drift-kick integration, 216 steps; observer starts at infinity.
// RGBA = inverse radius, escape angle, escape flag, derivative du/dphi.
export const geodesics=`
float F(float u){return 1.5*u*u-u;}
void main(){
  const float h=.045;
  float b=2.598076211*exp((v.x-.5)*5.2);
  float u=0.,du=1./b, exitAngle=0.,pass=0.;
  vec2 sampleUD=vec2(0.);
  float k=v.y*216.;
  for(int j=0;j<216;j++){
    vec2 p=vec2(u,du);
    du+=.5*h*F(u); u+=du*h; du+=.5*h*F(u);
    if(k>float(j))sampleUD=mix(p,vec2(u,du),min(1.,k-float(j)));
    if(u>=1.){if(k>float(j)+1.)sampleUD=vec2(1.,0.);break;}
    if(u<=0.){
      exitAngle=h*(float(j)+p.x/max(1.e-9,p.x-u));pass=1.;
      if(k>float(j)+1.)sampleUD=vec2(0.);break;
    }
  }
  gl_FragColor=vec4(sampleUD.x,exitAngle,pass,sampleUD.y);
}`;
export const atmosphere=shade+`
uniform sampler2D frame, sceneDepth, orbits, skyline;
uniform vec2 cameraClip;
uniform mat4 invVP,prevVP;
uniform vec3 eyeWorld;
uniform float budget;
float atDepth(vec2 p){float z=texture(sceneDepth,p).r;return cameraClip.x*cameraClip.y/(cameraClip.y+(cameraClip.x-cameraClip.y)*z);}
vec3 world(vec2 p){return texture(frame,p).rgb;}
vec3 unproject(vec2 p){
 vec4 q=invVP*vec4(p*2.-1.,texture(sceneDepth,p).r*2.-1.,1.);
 return q.xyz/q.w;
}
float contact(vec2 p,float z){
 if(z>175.||t>30.)return 1.;
 float occ=0.,R=clamp(.047*z,.15,3.5);
 vec2 vec=vec2(.53,.85);
 for(int j=0;j<8;j++){
   float span=.22+.115*float(j);
   float nearD=atDepth(p+vec*(R/z)*span/ar);
   float dist=z-nearD;
   occ+=smoothstep(.017,.25,dist/R)*(1.-smoothstep(.35,1.6,dist/R));
   vec=mat2(-.737,.676,-.676,-.737)*vec;
 }
 return 1.-occ*.083;
}
vec3 shaft(vec3 worldPos,vec2 uv){
  vec3 ray=worldPos-eyeWorld;
  float len=min(length(ray),62.);
  ray=normalize(ray);
  float scatter=0.,glow=0.;
  vec3 air=vec3(0.);
  float jitter=hash(gl_FragCoord.xy);
  for(int i=0;i<7;i++){
    vec3 p=eyeWorld+ray*len*(float(i)+jitter)/7.;
    float nearGround=exp(-.22*abs(p.y));
    vec4 m=noise4(p.xz*.18+p.y*.063+vec2(t*.083,-t*.21));
    float smoke=nearGround*(.2+.75*m.x)*smoothstep(.28,.69,m.y);
    scatter+=smoke*visibility(p);
    float lamp=exp(-.13*sq(abs(p.x)-5.)-.14*sq(p.y-2.85));
    float strip=.29+.71*smoothstep(.35,.92,m.w);
    vec3 hue=mix(vec3(1.,.047,.22),vec3(.026,.59,1.),smoothstep(-1.8,2.8,p.x));
    air+=hue*lamp*strip*(.084+.83*smoke);
  }
  return (vec3(.072,.135,.19)*scatter+air)*len*.0049*(1.-smoothstep(13.5,18.,t));
}
// Velocity comes from an analytic shutter-open camera, not the playback history.
vec3 photographic(vec2 uv,vec3 worldPos,float z){
  vec4 prior=prevVP*vec4(worldPos,1.);
  vec2 speed=clamp(.5*(prior.xy/prior.w+1.)-v,vec2(-.027),vec2(.027));
  float coc=min(10.,abs(1./z-1./lensFocus)*11.)*pix.y;
  vec3 sum=world(uv);
  if(length(speed)+coc<pix.y*.85||t>35.)return sum;
  vec2 h=vec2(1.,0.);
  for(int j=0;j<6;j++){
    vec2 motion=speed*(float(j)-2.5)*.14;
    sum+=world(uv+motion+h*coc*.8/ar);
    h=mat2(.50,.866,-.866,.50)*h;
  }
  return sum*.14285714;
}
// Angular integration through the rotating slab, for one image of the disk.
vec4 disk(float b,float az,float u,float du,vec2 d,float inc,float onset){
 if(u<=.040||u>.569||onset<=.001)return vec4(0.);
 float R=1./u;
 vec3 pos=vec3(d*sin(az),cos(az));
 float theta=atan(pos.z,pos.x);
 float beta=inversesqrt(max(1.,2.*(R-1.)));
 float doppler=sqrt(1.-beta*beta)/max(.20,1.-beta*pos.x*cos(inc));
 float shift=doppler*sqrt(max(.15,1.-u));
 float slope=sqrt(sq(d.y*cos(inc))+sq(sin(inc)));
 float span=min(.29,.035/max(.08,slope));
 float opacity=0.;
 vec3 plasma=vec3(0.);
 for(int j=0;j<5;j++){
    float k=.4*(float(j)-2.);
    if (budget<.7 && abs(k)>.61)continue;
    float invR=max(.02,u+du*k*span);
    float r=1./invR;
    float h=smoothstep(2.82,3.48,r)*(1.-smoothstep(5.,12.3,r));
    if(h<.0001)continue;
    float a=theta-12.3*phase*pow(invR,1.5)+k*span*d.x;
    vec2 p=vec2(cos(a),sin(a));
    vec4 turbulent=noise4(p*(1.8+r*.26)+vec2(r*4.2,k));
    float roll=vn(vec2(a*1.83+12.,r*3.5+phase*.26));
    float rr=r+.15*turbulent.x+.089*turbulent.z+.074*roll;
    vec4 n=noise4(vec2(rr*17.+turbulent.y,p.x*1.6+p.y*1.2+2.*k));
    vec4 n2=noise4(vec2(rr*61.+n.z,p.y*3.+p.x+k*4.));
    float strand=.064+1.55*pow(.69*n.x+.25*n2.w+.40*turbulent.y,4.);
    strand*=.62+.78*roll;
    float density=h*strand*(1.-k*k)*(.24+.42/(1.+r*.28));
    vec3 ion=mix(vec3(1.,.135,.015),vec3(1.,.56,.19),smoothstep(.25,.86,pow(3.3*invR,.73)*shift));
    ion=mix(ion,vec3(.54,.82,1.),smoothstep(.76,1.18,pow(3.3*invR,.73)*shift));
    float neon=smoothstep(5.,12.,r)*.78;
    ion=mix(ion,mix(vec3(1.,.038,.23),vec3(.035,.6,1.),smoothstep(-.2,.4,pos.x+.48*n.z)),neon);
    float light=(.125+2.68*pow(invR*3.,2.65))*pow(doppler,2.8)*(.37+1.26*n2.x);
    plasma+=ion*light*density;
    opacity+=density;
 }
 float A=1.-exp(-opacity*onset*1.14);
 return vec4(plasma*(A/max(.001,opacity)),A);
}

vec3 beyond(vec2 p){
  float st=smoothstep(47.45,53.,t);
  p*=rot(.048*phase+.021*(t-47.));
  float r=length(p),a=atan(p.y,p.x)/TAU+.5;
  float ring=.248+.038*st+.68*exp(-2.65*max(0.,t-46.05));
  float x=r-ring, ad=abs(x);
  vec4 city=textureLod(skyline,vec2(a,-(x/ring)*1.14+.475),max(0.,log2(4096.*pix.y/(TAU*ring))-.4));
  float h=city.r;
  float photon=exp(-sq(x/.00114));
  vec3 red=vec3(1.,.022,.007);
  vec3 c=vec3(1.,.97,.90)*photon*5.8;
  c+=red*(1.18*exp(-ad*250.)+.052*exp(-ad*32.));
  c+=vec3(1.,.87,.78)*h*exp(-ad*11.)*1.51;
  c+=red*.57*exp(-sq((x-.004)/.003));
  return c*smoothstep(45.94,47.25,t);
}

void main(){
  vec2 q=(v-hole)*ar;
  if(t>=46.8){gl_FragColor=vec4(beyond((v-.5)*ar),0.);return;}
  q=rot(-rotation)*q;
  float r=max(.000001,length(q)), norm=r/radius;
  vec2 d=q/r, unit=rot(rotation)*d;
  float lu=.5+log(max(norm,.0744))/5.2;
  float phi=atan(sin(tilt),-d.y*cos(tilt));
  vec4 ray=texture(orbits,vec2(lu,phi/9.72));
  if(norm<.076){
    float b=norm*2.598076211;
    ray.x=sin(phi)/b+.5*sq((1.-cos(phi))/b);
    ray.w=cos(phi)/b+sin(phi)*(1.-cos(phi))/(b*b);
  }
  float acc=smoothstep(17.,32.,t);
  float delta=ray.y-PI;
  if(norm>13.3)delta=.7698/norm;
  float warp=sin(delta)*min(.87,radius*mix(1.35,.98,smoothstep(8.,35.,t))+.049);
  float outer=1.-smoothstep(2.8,7.4,norm);
  vec2 warpUV=hole+rot(.041*outer*delta)*unit*(r-warp)/ar;
  float dist=atDepth(v);
  float occlude=(1.-smoothstep(.05*wellDist,.70*wellDist,dist));
  occlude*=1.-smoothstep(.95,1.14,1./max(norm,.001));
  float weight=(1.-occlude)*mix(.34,1.,outer);
  vec2 source=mix(v,warpUV,weight);
  source=1.-abs(1.-abs(source));
  vec3 hit=unproject(v);
  vec3 col=photographic(source,hit,dist);
  col*=contact(v,dist);
  if(t<18.)col+=shaft(hit,v);
  float inner=mix(smoothstep(-pix.y*.64,pix.y*.64,r-radius),ray.z,smoothstep(.10,.5,radius));
  col*=inner;
  float haze=exp(-abs(norm-1.)*4.2);
  col+=vec3(.11,.29,.56)*haze*(1.-acc)*inner;
  float trans=1.;
  if(norm<5.7){
    vec4 sec=texture(orbits,vec2(lu,(phi+PI)/9.72));
    vec4 tertiary=texture(orbits,vec2(lu,(phi+TAU)/9.72));
    vec4 rear=disk(norm,phi+TAU,tertiary.x,tertiary.w,d,tilt,acc);
    vec4 arch=disk(norm,phi+PI,sec.x,sec.w,d,tilt,acc);
    vec4 mainImage=disk(norm,phi,ray.x,ray.w,d,tilt,acc);
    col=col*(1.-rear.a)+rear.rgb;
    col=col*(1.-arch.a)+arch.rgb;
    col=col*(1.-mainImage.a)+mainImage.rgb;
    trans=1.-mainImage.a;
  }
  float photon=exp(-abs(r-radius)/max(pix.y*.82,.002*radius));
  vec3 edge=mix(vec3(.35,.72,1.),mix(vec3(1.,.25,.05),vec3(1.,.9,.67),.5+.5*d.x),acc);
  col+=photon*edge*(1.7+.7*d.x)*(1.+acc)*trans;
  float fore=1.-smoothstep(.09*wellDist,.32*wellDist,dist);
  fore*=smoothstep(11.,13.,t)*(1.-smoothstep(17.,21.,t));
  col=mix(col,world(v),fore*.024*(1.-inner));
  if(t>38.){
    float redshift=smoothstep(38.45,45.12,t);
    float lum=dot(col,vec3(.28,.58,.14));
    col=mix(col,vec3(lum*1.8+col.r*.64,lum*.132,lum*.022),redshift);
    col*=1.-smoothstep(45.05,46.48,t);
    col+=beyond((v-.5)*ar);
  }
  gl_FragColor=vec4(max(vec3(0.),col),0.);
}`;
