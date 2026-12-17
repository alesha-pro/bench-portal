import * as T from "./vendor/three.js";
import {V,uniforms,pass,target,common} from "./core.js";

const lens=common+`
varying vec2 tc;
uniform sampler2D plate,zmap,bloom,filtered;
uniform vec2 viewport,nearFar;
uniform float focus,fade,fov;
uniform vec4 motion;
float depthAt(vec2 p){float z=texture2D(zmap,p).x;return nearFar.x*nearFar.y/(nearFar.y-z*(nearFar.y-nearFar.x));}
vec3 viewPos(vec2 uv,float d){
  return vec3((uv-.5)*d*fov*vec2(1.77777778,1.),-d);
}
float contact(vec2 uv,float d){
  vec3 center=viewPos(uv,d);
  vec3 n=normalize(cross(dFdx(center),dFdy(center)));
  if(d>nearFar.y*.73)return 1.;
  vec2 direction=vec2(.953,.302);
  float sum=0.;
  float scale=.034*d;
  for(int i=0;i<8;i++){
    direction=mat2(-.73737,.67549,-.67549,-.73737)*direction;
    vec2 v=uv+direction*vec2(.5625,1.)*(.0028+float(i)*.0021);
    vec3 delta=viewPos(v,depthAt(v))-center;
    float len=length(delta);
    sum+=max(.0,dot(n,delta)/max(.0001,len)-.12)*(1.-smoothstep(.0,scale,len));
  }
  return max(.38,1.-sum*.21);
}
vec3 aces(vec3 c){
  return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
}
vec3 srgb(vec3 a){return mix(12.92*a,1.055*pow(a,vec3(1./2.4))-.055,step(.0031308,a));}
void main(){
  vec2 q=tc-.5;float r=dot(q,q);vec2 uv=tc;
  float wash=exp(-sq((t-36.455)/.227))+exp(-sq((t-44.785)/.216));
  vec4 crest=texture2D(noiseMap,vec2(uv.x*.52,uv.y*.59+t*.923));
  uv+=wash*(crest.rg-.5)*.123;
  vec3 base=texture2D(plate,uv).rgb;
  float d=depthAt(uv);
  float dof=clamp(abs(1.-focus/max(d,.001))-.044,0.,.92)*mix(.047,.0031,inner);
  float grain=hash(gl_FragCoord.xy+floor(t*30.));
  float ao=contact(uv,d);
  vec3 c=base;
  if(dof>.0012){
    float total=1.;vec2 o=vec2(.91,.43);
    for(int i=0;i<18;i++){
      o=mat2(-.7374,.6755,-.6755,-.7374)*o;
      vec2 k=uv+dof*o*sqrt((float(i)+.32)/18.)*vec2(.5625,1.);
      vec3 s=mix(texture2D(plate,k).rgb,texture2D(filtered,k).rgb,smoothstep(.005,.019,dof));
      float f=1.+.71*sat(max(s.r,s.b));
      c+=s*f;total+=f;
    }
    c/=total;
  }
  c*=mix(ao,1.,smoothstep(.0017,.009,dof));
  vec2 dir=motion.xy*q+motion.zw*smoothstep(.35,.94,tc.x);
  if(length(dir)>.00082){
    vec3 trail=vec3(0.);
    for(int j=0;j<6;j++)trail+=texture2D(plate,uv+dir*((float(j)+.5)/6.-.5)).rgb;
    c=mix(c,trail/6.,.63*(1.-smoothstep(.002,.009,dof)));
  }
  c+=texture2D(bloom,tc).rgb*.265;
  if(wash>.001){
    float scatter=crest.r*.62+crest.g*.31+crest.b*.21;
    c=mix(c,vec3(.076,.252,.31)*scatter*(.3+1.49*tc.y),wash*wash*.9);
    c+=vec3(.14,.41,.45)*wash*smoothstep(.52,.94,scatter);
  }
  vec2 shift=.0035*r*q*(1.-smoothstep(.002,.013,dof));
  c.r+=.46*(texture2D(plate,uv+shift).r-base.r);
  c.b+=.46*(texture2D(plate,uv-shift).b-base.b);
  float edge=smoothstep(.027,.57,r);
  c*=1.-edge*.6;
  c=aces(max(vec3(0.),c*mix(.91,1.29,inner)));
  c=srgb(c);
  c+=vec3(.002,.005,.011);
  c+=(grain-.5)*.024;
  gl_FragColor=vec4(c*fade,1.);
}`;

export function post(renderer,shared,q){
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const aa=new T.SMAAPass(),clean=target(256,144),b1=target(80,45),b2=target(80,45),defocus=target(128,72);
  const u={...shared,...uniforms({plate:null,filtered:defocus.texture,viewport:new T.Vector2(),zmap:null,bloom:b2.texture,hot:b1.texture,nearFar:new T.Vector2(),focus:9,fade:1,fov:1,motion:new T.Vector4()})};
  const filter=pass(`varying vec2 tc;uniform sampler2D plate;uniform vec2 viewport;
  void main(){
    vec2 delta=2./viewport;
    vec3 sum=vec3(0.);
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)sum+=texture2D(plate,tc+vec2(float(i),float(j))*delta).rgb;
    gl_FragColor=vec4(sum/9.,1.);
  }`,u);
  const brightest=pass(`varying vec2 tc;uniform sampler2D plate; uniform vec2 viewport;
    void main(){
      vec2 o=1.55/viewport;
      vec3 c=texture2D(plate,tc+o).rgb+texture2D(plate,tc-o).rgb+texture2D(plate,tc+o*vec2(1.,-1.)).rgb+texture2D(plate,tc+o*vec2(-1.,1.)).rgb;
      gl_FragColor=vec4(max(vec3(0.),.25*c-.34),1.);
    }`,u);
  const smear=pass(`varying vec2 tc;uniform sampler2D hot;
  void main(){
    vec3 sum=texture2D(hot,tc).rgb;
    vec2 o=vec2(1.,0.);
    for(int i=0;i<24;i++){
      o=mat2(-.7374,.6755,-.6755,-.7374)*o;
      sum+=texture2D(hot,tc+o*(float(i)+.52)*.0017*vec2(.64,1.)).rgb;
      sum+=texture2D(hot,tc+vec2(.009*(float(i)-11.5),0.)).rgb*.32;
    }
    gl_FragColor=vec4(sum/25.,1.);
  }`,u);
  let k=q;
  const finish=pass(lens,u);
  function resize(w,h,quality){
    k=quality;b1.setSize(Math.ceil(w/5),Math.ceil(h/5));b2.setSize(b1.width,b1.height);
    clean.setSize(w,h);aa.setSize(w,h);u.viewport.value.set(w,h);defocus.setSize(Math.ceil(w/6),Math.ceil(h/6));
  }
  function draw({img,camera:eye,focus},cue){
    if(k>0)aa.render(renderer,clean,img);
    u.plate.value=k>0?clean.texture:img.texture;
    u.zmap.value=img.depthTexture;u.nearFar.value.set(eye.near,eye.far);u.focus.value=focus;u.fade.value=cue.fade;
    u.fov.value=2*Math.tan(eye.fov*Math.PI/360);
    const t=cue.t,hit=(at,scale)=>Math.exp(-(((t-at)/scale)**2));
    const zoom=.025*hit(15.63,.82)-.046*hit(47.61,1.38);
    u.motion.value.set(zoom,zoom,-.027*hit(52.49,.38),-.011*hit(52.49,.31)+.037*hit(54.01,.71));
    renderer.setRenderTarget(defocus);renderer.render(filter,camera);
    renderer.setRenderTarget(b1);renderer.render(brightest,camera);
    renderer.setRenderTarget(b2);renderer.render(smear,camera);
    renderer.setRenderTarget(null);renderer.render(finish,camera)
  }
  return {resize,draw,ready:Promise.all([aa._areaTexture.image.decode(),aa._searchTexture.image.decode()])}
}
