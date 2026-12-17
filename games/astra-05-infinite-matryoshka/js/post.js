import * as T from '../vendor/three.js';
import {uni,target} from './gl.js';
const highpass=`
vec3 pref(vec2 pos){
 vec3 c=texture2D(tex,pos).rgb;
 float y=dot(c,vec3(.29,.56,.15));
 float f=(.054+1.08*ramp(.11,.92,y));
 return min(c,vec3(7.))*f;
}
void main(){
 vec2 o=1.021/res;
 vec3 bright=.25*(pref(u+o)+pref(u-o)+pref(u+vec2(-o.x,o.y))+pref(u+vec2(o.x,-o.y)));
 gl_FragColor=vec4(bright,1.);
}`;
const shrink=`
uniform float scale;
void main(){
 vec2 a=vec2(.61,.722)*scale/res;
 vec2 b=vec2(-a.x,a.y);
 vec3 c=texture2D(tex,u).rgb*.18;
 c+=(texture2D(tex,u+a).rgb+texture2D(tex,u-a).rgb+texture2D(tex,u+b).rgb+texture2D(tex,u-b).rgb)*.125;
 c+=(texture2D(tex,u+a*2.).rgb+texture2D(tex,u-a*2.).rgb+texture2D(tex,u+b*2.).rgb+texture2D(tex,u-b*2.).rgb)*.08;
 gl_FragColor=vec4(c,1.);
}`;
const streak=`
void main(){
 vec3 c=vec3(0.);float weight=0.;
 for(int i=-7;i<=7;i++){
   float f=float(i)/7.;
   float w=ga(f*1.94);
   c+=texture2D(tex,u+vec2(f*.105,0.)).rgb*w;weight+=w;
 }
 gl_FragColor=vec4(c/weight,1.);
}`;
const film=`
uniform sampler2D source0,source1,source2,beams;
vec3 aces(vec3 c){
 c=max(vec3(0.),c);
 return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
}
vec3 transfer(vec3 x){
 return mix(12.92*x,1.055*pow(max(x,vec3(.000001)),vec3(.4166666667))-.055,step(.0031308,x));
}
vec3 subpixels(vec3 c,vec2 p){
 float k=ramp(44.49,46.39,time)*ramp(50.84,48.1,time);
 if(k<=.0001)return c;
 float spacing=exp(-.291*(time-46.7))*97.;
 vec2 f=(rot(-.02)*p+vec2(.14,.12))*spacing;
 vec3 grid=.85+.65*cos(f.x*TW+vec3(-.15,-2.245,-4.34));
 float scan=.72+.28*ramp(.52,.29,abs(fract(f.y)-.5));
 float wave=.042*sin(f.x*.26+f.y*.61+time*.53);
 float moat=1.-.211*ramp(.93,1.,cos(f.x*TW*3.))-.104*ramp(.964,1.,cos(f.y*TW));
 grid*=scan*moat+wave;
 return c*mix(vec3(1.),grid*1.245,k*.831);
}
void main(){
 vec2 p=screen(),center=u-.5;
 float edge=dot(center,center);
 float speed=.0011+.0031*ramp(4.,9.,et)+.0028*ramp(21.,24.,time)*ramp(26.,24.,time)
    +.0066*ramp(27.6,31.3,time)*ramp(37.,34.,time);
 float rotate=ramp(28.26,29.43,time)*ramp(31.2,29.92,time);
 vec2 velocity=speed*center+vec2(-p.y,p.x)*rotate*.012/ratio;
 vec3 c0=texture2D(tex,u).rgb;
 vec3 blr=.31*(texture2D(tex,u-velocity*.39).rgb+texture2D(tex,u+velocity*.39).rgb);
 blr+=.19*(texture2D(tex,u-velocity*.83).rgb+texture2D(tex,u+velocity*.83).rgb);
 vec3 c=mix(c0,blr,.41);
 vec2 shift=center*(.0037*edge+.000181);
 c.r=mix(c.r,texture2D(tex,u+shift).r,.59);
 c.b=mix(c.b,texture2D(tex,u-shift).b,.67);
 vec3 glow=.061*texture2D(source0,u).rgb+.161*texture2D(source1,u).rgb+.242*texture2D(source2,u).rgb;
 vec3 smear=texture2D(beams,u).rgb*vec3(.091,.111,.159);
 float night=ramp(24.,26.4,time)*ramp(44.88,42.8,time);
 float city=ramp(27.8,31.,time)*ramp(38.,34.,time);
 c=subpixels(c,p);
 c+=glow*(.71+.57*night)+smear*(.28+.41*city);
 float vig=1.-.50*ramp(.07,.54,edge);
 c*=vig;
 c=mix(c,vec3(dot(c,vec3(.299,.587,.114))),.057);
 c+=vec3(.00126,.00223,.0032)*exp(-max(c.g,0.)*64.);
 c=transfer(aces(c*(1.12+.056*night)));
 float grain=texture2D(noiseTex,gl_FragCoord.xy/256.+vec2(fract(time*13.77),fract(time*17.43))).g-.5;
 c+=grain*(.025+.012*length(c));
 gl_FragColor=vec4(c,1.);
}`;
export async function post(s){
  let {l,U}=s,mid=target(),far=target(),rays=target(),aa=new T.SMAAPass();
  await Promise.all([aa._areaTexture.image.decode(),aa._searchTexture.image.decode()]);
  Object.assign(U,{source0:uni(l.texture),source1:uni(mid.texture),source2:uni(far.texture),beams:uni(rays.texture),scale:uni(1)});
  const bright=s.layer(highpass),down=s.layer(shrink),flare=s.layer(streak),grade=s.layer(film);
  return (p,source)=>{
    if(s.quality!=='low'&&p.t>26.2&&p.t<45.9){
      aa.setSize(source.width,source.height);
      aa.render(s.renderer,s.a,source);source=s.a;
    }
    mid.setSize(l.width>>1,l.height>>1);far.setSize(l.width>>2,l.height>>2);rays.setSize(l.width>>1,l.height>>1);
    s.draw(bright,l,source);
    U.scale.value=5.7;s.draw(down,mid,l);
    U.scale.value=13.1;s.draw(down,far,mid);
    s.draw(flare,rays,mid);
    s.draw(grade,null,source);
  };
}
