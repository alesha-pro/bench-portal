import {uni} from './gl.js';
export const rainfall=`
float rain(vec2 p,float scale,float speed){
 p.x+=.193*p.y;p.y+=time*speed;
 p*=vec2(scale,.13*scale);
 vec2 n=floor(p),c=fract(p);
 float r=hash(n+13.143);
 vec2 d=c-vec2(.18+.64*r,.27+.43*hash(n-.083));
 float line=ga(d.x*(13.+13.*r))*ga(d.y*5.8);
 return line*smoothstep(.69,.99,r);
}
vec3 mist(vec2 p,float k){
 vec3 c=vec3(.32,.537,.81)*(rain(p,64.,1.37)*.16+rain(p+.151,112.,2.03)*.29);
 c+=vec3(.38,.593,.67)*rain(p-.23,33.,2.41)*.139;
 return c*k;
}
`;
const storm=rainfall+`
uniform sampler2D city, weather;
vec3 bokeh(vec2 p,float layer){
 vec2 cell=floor(p)+layer;
 vec2 r=hash2(cell),v=fract(p)-(.29+.42*r);
 float v0=hash(cell+.92);
 float sz=.104+.136*r.x;
 float d=length(v)/sz;
 float disc=ramp(1.17,.61,d)+.37*ga((d-.872)*9.);
 vec3 tint=mix(vec3(.112,.443,.836),vec3(.958,.247,.039),step(.64,r.y));
 return tint*(disc*pow(v0,3.)*ramp(.32,.71,v0));
}
vec3 stormFront(vec2 p){
  float below=ramp(24.2,26.7,time);
  float rush=exp(-.828*(time-23.47));
  vec2 v=(p+vec2(.1,.042))*.42*rush;
  vec3 fog=vec3(.013,.052,.084);
  float sun=ga(length(p-vec2(.34,.46))*1.87);
  float bolt=ga((time-25.176)*11.)+.63*ga((time-25.42)*13.);
  if(time<27.19){
    vec3 cloud=vec3(0.);
    float trans=1.;
    for(int i=0;i<6;i++){
      float m=float(i);
      vec2 coord=rot(.64*m)*v*(1.+m*1.432)+vec2(.218,.392)*m+.029*time;
      vec3 h=texture2D(weather,coord).rgb;
      float amount=ramp(.19,.71,.48*h.r+.52*h.b);
      float silver=ga((h.x-.68)*8.1)*ramp(.51,.91,h.y);
      vec3 light=mix(vec3(.016,.042,.079),vec3(.376,.49,.55),ramp(.18,.79,h.g+sun*.19));
      float lit=texture2D(weather,coord+vec2(.00094,.0017)*(1.+.22*m)).g;
      light*=.72+.9*sat(.3+3.25*(h.g-lit));
      light+=silver*vec3(.89,1.06,1.18);
      cloud+=light*amount*trans;
      trans*=1.-amount*.78;
    }
    cloud+=vec3(.41,.621,.72)*trans;
    cloud+=vec3(.25,.37,.506)*sun*.319;
    cloud*=1.-.762*ramp(24.,25.5,time);
    fog=mix(cloud,fog,ramp(24.83,27.19,time));
  }
  vec3 tone=vec3(.0019,.0097,.021)+vec3(.021,.082,.111)*ga(length(p-vec2(-.39,.41))*2.08);
  vec2 scroll=p+vec2(-.036,.10)*(time-26.);
  tone+=bokeh(scroll*4.46,3.)*.37+bokeh(scroll*2.51+.34,7.)*.149;
  tone+=bokeh((p+vec2(.16,-.063)*time)*8.86,11.)*.24;
  float ray=ga((p.x+.262*p.y+.292)*6.7)+.43*ga((p.x+.178*p.y+.37)*14.);
  tone+=vec3(.004,.019,.043)*ray*ramp(-.36,.39,p.y);
  tone+=vec3(.112,.025,.007)*ga(length(p-vec2(.64,-.37))*2.74);
  tone+=vec3(.005,.043,.071)*ramp(.1,.48,p.y);
  vec3 sky=mix(fog,tone,ramp(25.53,27.26,time));
  sky+=mist(p,.81*ramp(24.28,25.9,time));
  return sky+vec3(.35,.42,.62)*bolt*(.2+.72*sun);
}
// Snell's law on entry and exit. For a unit sphere the second intersection
// after refraction is -2 dot(normal, ray) along the internal ray.
vec2 bend(vec3 n,float ior){
 vec3 wave=refract(vec3(0.,0.,-1.),n,1./ior);
 vec3 back=n-2.*dot(n,wave)*wave;
 vec3 seen=refract(wave,-normalize(back),ior);
 return -seen.xy/max(.287,-seen.z);
}
vec3 glass(vec2 q,float d,vec2 p){
 vec3 n=vec3(q,sqrt(max(.00001,1.-d*d)));
 vec2 refracted=bend(n,1.3328);
 float travel=ramp(29.77,31.11,time);
 float turn=PI*ramp(30.98,28.43,time);
 vec2 focused=refracted*max(.852,dr*2.);
 vec2 projection=rot(turn)*mix(focused,p,travel);
 vec2 uv=projection/ratio+.5;
 float mask=mix(ramp(1.049,.761,length(projection*vec2(.914,1.81))),1.,ramp(30.16,31.08,time));
 vec3 cityLight=texture2D(city,clamp(uv,.002,.998)).rgb;
 vec2 disp=rot(turn)*(bend(n,1.3414)-refracted)*(1.-travel)*(.062+.45*d*d);
 cityLight.r=texture2D(city,clamp(uv-disp,.002,.998)).r;
 cityLight.b=texture2D(city,clamp(uv+disp,.002,.998)).b;
 float F=.024+.976*pow(max(0.,1.-n.z),3.88);
 vec3 env=vec3(.013,.08,.134)*(.12+.84*sat(.7+q.y));
 float br=ga(length((q-vec2(-.581,.62))*vec2(4.3,3.68)));
 float caustic=ga((d-.886-.036*q.x)*21.8)*(.54*ga((q.x+.338)*2.7)+ga((q.x-.648)*3.91));
 env+=vec3(.374,.69,.807)*(br+.27*caustic);
 env+=vec3(.82,.208,.045)*ga(length(q-vec2(.614,-.631))*4.65);
 float reflection=ramp(.649,.998,d);
 vec3 c=mix(env,cityLight,mask*(1.-.32*reflection));
 c*=mix(vec3(.871,.979,1.054)*(.84+.47*ramp(.4,1.,d)),vec3(1.),travel);
 c=mix(c,env+vec3(.114,.264,.314),F*(1.-travel));
 c+=vec3(1.04,1.24,1.32)*(.653*caustic*(.19+.81*ramp(-.15,-.62,q.y))+.041*br);
 float rim=ga((d-.9818)*107.);
 c+=vec3(.178,.597,.82)*(rim*.694+ga((d-.931)*41.)*.22)*(1.34+.73*q.x);
 float streak=ga((d-.887)*42.)*ga((q.x+.381)*3.71)*ramp(.43,.76,q.y);
 c+=vec3(1.2,1.28,1.4)*(1.48*streak+.74*ga(length((q-vec2(.78,.37))*vec2(49.,24.))));
 float arc=ga((d-.847)*93.)*ga((q.x-.51)*12.2)*ramp(-.421,-.72,q.y);
 c+=vec3(1.34,.94,.41)*arc;
 float lamp=ga(length((q+vec2(.624,.43))*vec2(37.,21.)));
 c+=vec3(.16,.43,.75)*lamp;
 c+=vec3(1.69,.63,.19)*ga((d-.949)*64.)*ga((q.x-.7)*4.7)*ramp(.29,-.21,q.y);
 return c;
}
vec3 satellites(vec2 p,vec3 bg,float cells,float speed,float offset){
 vec2 pos=(p+vec2(.13,1.)*speed*time)*cells+offset;
 vec2 cell=floor(pos);
 vec2 r=hash2(cell);
 vec2 q=(fract(pos)-.26-.46*r)/(.021+.092*pow(r.x,4.));
 q.y*=.88;
 float d=length(q),k=ramp(1.34,.67,d)*ramp(.81,.986,r.y);
 vec3 c=vec3(.019,.061,.089)+vec3(.47,.73,.92)*(ga((d-.8)*5.)*.37+.67*ga(length(q-vec2(-.27,.55))*3.));
 return mix(bg,c,k);
}
void main(){
 vec2 p=rot(.47*roll)*screen();
 vec3 c=stormFront(p);
 if(time<25.38){
    float m=ramp(22.79,25.37,time);
    float wind=texture2D(weather,p*.44*exp(-.94*(time-23.2))+.128).b;
    c=mix(texture2D(tex,u).rgb,c,sat(m+.92*m*(1.-m)*(wind-.46)));
 }
 if(time>24.45){
   float appear=ramp(24.45,26.72,time);
   vec3 back=satellites(p,satellites(p,c,4.,.223,.7),7.,-.144,4.);
   c=mix(c,back,appear);
   vec2 centre=.044*vec2(sin(time*1.7),cos(time*1.85))*ramp(30.,25.1,time);
   vec2 q=(p-centre)/dr;
   float up=max(q.y,0.);
   q.x*=.977+.097*up*up+.018*cos(time*3.2)*q.y;
   q.y*=.967+.028*sin(time*4.3)-.021*q.y;
   q.x+=.013*q.y*q.y*sin(time*3.14);
   float d=length(q),aa=max(.0017,1.23/(dr*res.y));
   if(d<1.+aa){
     vec3 local=glass(q/max(1.,d),min(.999999,d),screen());
     c=mix(c,local,ramp(1.+aa,1.-aa,d)*appear);
   }
   c+=vec3(.025,.116,.169)*appear*ga((d-1.)*24.);
   if(time>31.1)c=mix(c,texture2D(city,u).rgb,ramp(31.1,31.29,time));
 }
 gl_FragColor=vec4(c,1.);
}`;
export function weather(s){
 s.U.city=uni(null);
 const lens=s.layer(storm);
 return function(p,out,input,city){
  s.U.city.value=city?.texture||null;
  s.draw(lens,out,input);
 };
}
