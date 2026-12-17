import * as T from '../vendor/three.js';
import {seed,step} from './path.js';
import {glsl as shared,target,uni,vec} from './gl.js';
const glsl=shared.replace('varying vec2 u;','const vec2 u=vec2(.5);');

// Merge the block faces at construction time. xyz is in metres, uv in metres
// on each facade; awning stores the construction family, seed, width, height.
class Architecture{
  pos=[];nor=[];uv=[];param=[];index=[];
  face(center,dx,dy,type,id){
    let n=dx.clone().cross(dy).normalize(),w=dx.length(),h=dy.length(),i=this.pos.length/3;
    for(const [a,b]of [[0,0],[1,0],[1,1],[0,1]]){
      let p=center.clone().addScaledVector(dx,a-.5).addScaledVector(dy,b-.5);
      this.pos.push(...p.toArray());this.nor.push(...n.toArray());this.uv.push(a*w,b*h);
      this.param.push(type,id,w,h);
    }
    this.index.push(i,i+1,i+2,i,i+2,i+3);
  }
  prism(c,x,y,z,type,id){
    const a=x.clone().negate(),b=y.clone().negate(),d=z.clone().negate();
    this.face(c.clone().addScaledVector(z,.5),x,y,type,id);
    this.face(c.clone().addScaledVector(d,.5),a,y,type,id);
    this.face(c.clone().addScaledVector(x,.5),d,y,type,id);
    this.face(c.clone().addScaledVector(a,.5),z,y,type,id);
    this.face(c.clone().addScaledVector(y,.5),x,d,type,id);
    this.face(c.clone().addScaledVector(b,.5),x,z,type,id);
  }
  box(x,y,z,w,h,d,type,id=0,yaw=0){
    let c=Math.cos(yaw),s=Math.sin(yaw);
    this.prism(vec(x,y,z),vec(c*w,0,-s*w),vec(0,h,0),vec(s*d,0,c*d),type,id);
  }
  beam(a,b,width,type,id=0){
    let y=b.clone().sub(a),x=y.clone().cross(Math.abs(y.x)<.99*y.length()?vec(1,0,0):vec(0,1,0)).normalize().multiplyScalar(width);
    this.prism(a.clone().lerp(b,.5),x,y,x.clone().cross(y).normalize().multiplyScalar(width),type,id);
  }
  compile(mat){
    let geom=new T.BufferGeometry();
    for(const [attr,values,n] of [['position',this.pos,3],['normal',this.nor,3],['uv',this.uv,2],['awning',this.param,4]])
      geom.setAttribute(attr,new T.Float32BufferAttribute(values,n));
    geom.setIndex(this.index);geom.computeBoundingSphere();
    return new T.Mesh(geom,mat);
  }
}
const cityVS=`
attribute vec4 awning;
flat varying vec4 code;
varying vec3 wp,wn;
varying vec2 faceUV;
void main(){
 wp=position;wn=normal;faceUV=uv;code=awning;
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}`;
const air=`
uniform sampler2D weather;
const vec3 tungsten=vec3(1.35,.443,.094),sodium=vec3(1.61,.247,.041),argon=vec3(.151,.548,1.17);
vec3 fogColour(vec3 ray){
 float u=smoothstep(-.4,.4,ray.x+.15);
 vec3 fog=mix(vec3(.125,.056,.107),vec3(.015,.087,.158),u);
 fog+=vec3(.32,.061,.017)*ga((ray.x+.44)*2.4)*ga(ray.y*5.46);
 return fog;
}
vec3 atmosphere(vec3 c,float d,vec3 rd,float y){
 float s=.00072+.00093*exp(-max(0.,y+64.)*.022);
 float k=exp(-s*max(0.,d-50.));
 vec3 gas=fogColour(rd)*(.33+.52*ramp(210.,1410.,d));
 gas*=.42+.86*ramp(246.,-79.,y);
 vec3 air=vec3(.87,.042,.021)*ga((y+36.)*.036)*(.14+.16*noise(rd.xy*213.))*smoothstep(128.,784.,d);
 return c*k+(gas+air)*(1.-k);
}
`;
const facadeFS=glsl+air+`
flat varying vec4 code;
varying vec3 wp,wn;
varying vec2 faceUV;
float band(float x,float centre,float iw,float aa){
 return ramp(iw+aa,max(iw-aa,0.),abs(x-centre));
}
// Analytic window boxes: intersect a view ray with the walls of a lit interior.
vec3 apartment(vec2 uv,vec2 view,float id,vec3 lamp){
 vec2 start=uv*2.-1.;
 vec3 d=normalize(vec3(view*.98,-1.));
 vec3 inv=1./(d+vec3(.0001));
 vec3 farFace=abs(inv)-vec3(start,1.)*inv;
 float t=min(farFace.x,min(farFace.y,farFace.z));
 vec3 p=vec3(start,1.)+d*t;
 float room=.16+.31*(1.+p.y)+.17*ga(p.y*4.);
 room*=.51+.39*(1.-abs(p.x)*.45);
 room*=1.-.55*step(.98,abs(p.x));
 float curtain=1.-smoothstep(.15,.36,uv.x+.16*id);
 curtain+=smoothstep(.82-id*.14,.88-id*.13,uv.x);
 vec2 framed=abs(vec2(p.x+.07,p.y-.09));
 float frame=step(max(framed.x*.8,framed.y),.26);
 room*=1.-frame*.64;
 float bookcase=step(.42,p.x)*step(p.y,.52);
 room*=1.-bookcase*(.47+.32*step(.91,fract(p.y*3.6)));
 float lum=ga((p.x+.13)*4.)*ga((p.y-.62)*3.7);
 float silhouette=step(uv.y,.32+.16*step(.62,uv.x))*step(.14,uv.x);
 room=room*(1.-.77*silhouette)+lum;
 room=mix(room,.16+.12*sin(uv.x*156.),sat(curtain*.94));
 room*=.81+.15*noise(wp.xy*10.);
 return lamp*max(.018,room);
}
void main(){
 vec3 cam=wp-cameraPosition;float d=length(cam);vec3 rd=cam/d;
 float id=code.y,type=code.x;
 float eye=max(.025,-dot(wn,rd));
 float F=.04+.96*pow(1.-eye,5.);
 vec3 reflected=reflect(rd,wn);
 vec3 sky=mix(vec3(.013,.027,.043),fogColour(reflected)*.33,ramp(-.8,.43,reflected.y));
 float tilt=wn.x*.46-.27*wn.y+.51;
 vec3 c=vec3(.004,.011,.021)*tilt;
 if(type<5.5&&wn.y<.5){
    bool home=type>4.5;
    float ph=home?3.48:3.12+1.51*fract(id*23.8471);
    float pw=home?4.52:mix(1.58,4.12,fract(id*5.15));
    vec2 scale=vec2(pw,ph);
    vec2 f=faceUV/scale;
    if(home)f=wp.xy/scale+.5;
    vec2 rid=floor(f),win=fract(f),aa=min(vec2(.49),fwidth(f)*.78+.0012);
    vec2 name=rid+vec2(id*233.7,id*879.);
    float suite=hash(floor(rid*vec2(.31,.89))+id*42.2);
    float accent=hash(name),floorseed=hash(vec2(rid.y,id*651.));
    float isCold=step(.46,fract(id*17.))*step(.44,suite)+step(.934,accent);
    vec3 hue=mix(mix(sodium,tungsten,.43+.56*suite),mix(argon,vec3(.57,.92,1.),accent),sat(isCold));
    float activity=step(.48,.56*suite+.27*accent+.17*floorseed)*(.12+1.76*pow(accent,4.));
    if(type<1.5)activity*=.58+.42*step(.54,floorseed);
    if(home)activity*=step(.521,hash(rid+35.22))*.82;
    vec2 opening=type<1.5?vec2(.42,.33):vec2(.347,.31);
    if(type>2.5)opening=vec2(.36,.382);
    if(home)opening=vec2(.433,.397);
    float hole=band(win.x,.5,opening.x,aa.x)*band(win.y,.5,opening.y,aa.y);
    vec3 room=hue*(.013+.76*activity);
    float blinds=band(win.y,.5+.28*(accent-.5),.263,aa.y);
    vec3 glass=mix(vec3(.003,.01,.021),sky,F+.113);
    float reflectors=ga((reflected.x+.502)*5.14)*ga((rd.y-.031)*4.41);
    glass+=vec3(.117,.039,.029)*reflectors*((1.-eye)+.18);
    vec3 inside=room*(.119+.65*blinds);
    if(d<285.){
      vec2 view=vec2(dot(rd,vec3(wn.z,0.,-wn.x)),rd.y)/eye;
      inside=mix(inside,apartment((win-.5)/opening*.5+.5,view,accent,room*1.37),ramp(281.,147.,d));
    }
    float metallic=pow(abs(reflected.x),4.)*sq(ramp(.52,.98,accent));
    glass+=vec3(.027,.081,.17)*metallic;
    glass+=inside*(1.-F);
    float grout=band(win.y,.046,.022,aa.y);
    float mullion=band(win.x,.506,.019,aa.x);
    if(home){
       mullion=max(mullion,band(win.x,.289,.014,aa.x));
       mullion=max(mullion,band(win.x,.708,.014,aa.x));
       mullion=max(mullion,band(win.y,.768,.016,aa.y));
    }
    vec3 concrete=mix(vec3(.009,.013,.022),vec3(.032,.047,.065),sat(tilt)*.57+.23*floorseed);
    if(home){
      vec2 slab=wp.xy;
      concrete=mix(vec3(.012,.019,.029),vec3(.061,.035,.042),.27+.21*fb(slab*.73));
      float stripes=band(fract(slab.x*8.),.5,.14,aa.x*16.);
      float stains=texture2D(weather,slab*vec2(.38,.051)).g;
      concrete*=.46+.67*stains+.56*stripes;
      concrete+=vec3(.013,.025,.045)*max(.01,wn.z)*pow(max(0.,1.-abs(wn.x)),3.);
      concrete+=vec3(.208,.033,.004)*ga((abs(wp.x)-2.08)*3.59)*ga(wp.y*.69);
      concrete*=1.-.59*(1.-smoothstep(.12,.28,win.y));
      // Glass receives a second, defocused skyline on the opposite bank.
      vec2 coord=vec2(wp.x*.47,wp.y*.76)+reflected.xy*6.2;
      float bank=hash(floor(coord));
      vec2 edge=abs(fract(coord)-.5);
      float specular=ga(edge.x*3.86)*ga(edge.y*4.41)*pow(bank,7.);
      glass+=mix(vec3(.007,.031,.073),vec3(.421,.101,.02),suite)*specular*.46;
      glass+=vec3(.008,.023,.059)*sq(stains)*(.18+.76*sq(accent));
      float voile=.24*ga((win.x-.13)*8.)+.46*ga((win.x-.84)*8.);
      glass=mix(glass,vec3(.047,.038,.026)*(sin(win.x*73.)*.27+.33),voile*.54*step(.34,accent));
    }
    concrete*=.89-.67*grout;
    c=mix(concrete,glass,hole*(1.-.96*mullion*ramp(498.,117.,d)));
    float w=fract(faceUV.x/code.z);
    float seam=band(win.y,.848,.029,aa.y);
    float edge=max(band(w,.04,.008,aa.x*.12),band(w,.96,.008,aa.x*.12));
    if(type<3.5){
      float every=step(.87,floorseed);
      c+=mix(argon,tungsten,step(.5,fract(id*6.7)))*seam*every*(.06+1.77*pow(id,5.));
      c+=mix(vec3(.54,.021,.06),argon,id)*edge*step(.72,id)*.54;
    }
    c+=vec3(.047,.069,.078)*grout*tilt;
 }else{
   c+=sky*(.13+.34*F)*(.16+.72*tilt);
   if(type>5.5&&type<6.5){
     c+=vec3(.017,.014,.015)*(.21+.75*noise(faceUV*.8));
     if(wp.y< -59.&&wn.y>.94&&wp.z<330.){
       float road=wp.x+.02*wp.z;
       float puddle=texture2D(weather,wp.xz*vec2(.027,.038)).b;
       c*=.27+.35*puddle;
       float shoulder=ga((abs(road)-10.)*1.8);
       c+=tungsten*shoulder*(.129+.71*noise(vec2(wp.z*.091,.35)));
       float lanes=ga((abs(road)-4.6)*.58);
       float car=pow(abs(sin(wp.z*.193+time*1.647*sign(road))),7.);
       c+=mix(vec3(.918,.021,.004),vec3(.75,.761,.66),step(0.,road))*lanes*car;
       c+=vec3(.027,.057,.103)*puddle;
     }
   }
   if(type>6.5&&type<7.5)c=vec3(.037,.023,.019)*(.13+tilt)*(.24+noise(faceUV*4.));
   if(type>7.5&&type<8.5)c=tungsten*(.41+id*1.8);
   if(type>8.5&&type<9.5)c=argon*(.76+1.67*id);
   if(type>9.5&&type<10.5)c=vec3(2.96,.017,.007)*(.21+.79*smoothstep(.03,.41,sin(time*3.+id*11.)));
   if(type>10.5&&type<11.5){
     c=mix(vec3(.019,.029,.043),vec3(.128,.044,.022),.32+.32*wn.y)*(.6+.7*tilt);
     c+=vec3(.06,.023,.008)*ramp(-53.,-30.,wp.y)*ramp(25.,-12.,wp.y);
     c*=.81+.31*texture2D(weather,wp.xy*.048).g;
     if(abs(wp.y+34.45)<.07&&wn.y>.99){
       float x=dot(vec2(wp.x,wp.z-514.),vec2(.95796,-.28691));
       float z=dot(vec2(wp.x,wp.z-514.),vec2(.28691,.95796));
       float cars=pow(abs(sin(.122*x+time*2.7*sign(z))*.71+.29*sin(x*.033)),5.);
       c+=mix(vec3(2.71,.025,.003),vec3(1.42,1.8,2.65),step(0.,z))*ga((abs(z)-5.)*.48)*cars;
     }
   }
   if(type>11.5&&type<12.5){
     c=vec3(.013,.019,.035)*(.47+.64*noise(wp.xy*5.));
     c+=vec3(.076,.031,.007)*ga((abs(wp.x)-2.14)*3.)*ga(wp.y*.74);
     c+=vec3(.006,.024,.036)*ramp(.83,-.41,wn.x);
     c+=vec3(.013,.022,.027)*ga((wp.y+.9)*1.8);
   }
 }
 c=atmosphere(c,d,rd,wp.y);
 gl_FragColor=vec4(c,1.);
}
`;
const skyVS=`
varying vec3 viewRay;
void main(){
 vec3 eye=(vec4(position.x/projectionMatrix[0].x,position.y/projectionMatrix[1].y,-1.,0.)*viewMatrix).xyz;
 viewRay=eye;
 gl_Position=vec4(position.xy,.999995,1.);
}`;
const skyFS=glsl+air+`
varying vec3 viewRay;
void main(){
 vec3 rd=normalize(viewRay);
 vec3 horizon=fogColour(rd)*1.53;
 float h=rd.y;
 vec2 proj=vec2(rd.x,rd.z)/(.34+max(0.,h));
 vec3 n=texture2D(weather,proj*vec2(.28,.61)+.037).rgb;
 vec3 m=texture2D(weather,proj*vec2(.1,.29)+.03*n.r+vec2(.0018*time,.024)).rgb;
 float storm=ramp(.24,.74,n.x*.22+m.b*.78);
 vec3 high=mix(vec3(.024,.035,.071),vec3(.007,.026,.095),ramp(-.6,.54,rd.x));
 vec3 c=mix(horizon,high,ramp(-.17,.36,h+.11*(m.g-.43)));
 float glow=ga((rd.x+.421)*3.34)*ga((h-.04)*7.9);
 c+=vec3(1.24,.29,.036)*glow;
 c+=vec3(.44,.086,.026)*ga((h-.092)*18.)*sq(m.x)*ramp(.35,-.17,rd.x);
 c*=1.-storm*.69;
 c+=vec3(.028,.063,.143)*ramp(.4,.88,m.g);
 gl_FragColor=vec4(c,1.);
}`;
const waterVS=`varying vec3 wp;
void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`;
const waterFS=glsl+`
uniform sampler2D mirrorMap;
varying vec3 wp;
void main(){
  vec2 v=gl_FragCoord.xy/res;
  vec2 p=wp.xz;
  float speed=time*1.29;
  vec2 rip=texture2D(noiseTex,p*vec2(.00086,.00363)+vec2(.14,.005)*speed).rg-.5;
  vec2 wave=texture2D(noiseTex,p*vec2(.0018,.00953)-vec2(.02,.004)*speed).rg-.5;
  vec2 cap=texture2D(noiseTex,p*vec2(.005,.018)+vec2(.003,.003)*speed).rg-.5;
  vec2 diff=rip*.32+wave*.48+cap*.28;
  vec2 coord=vec2(v.x,1.-v.y)+diff*vec2(.021,.192);
  vec3 img=texture2D(mirrorMap,coord).rgb;
  float d=distance(cameraPosition,wp);
  vec3 c=img*(.40+.34*diff.y);
  c+=vec3(.012,.043,.067)*(.43+diff.x);
  float stripe=.012*noise(p*vec2(.145,1.1));
  c+=vec3(.53,.26,.13)*stripe;
  gl_FragColor=vec4(c,1.);
}`;

const SEA=-67,GROUND=-61;
export function district(s){
 let r=seed(993458),outdoor=new T.Scene(),blocks=new Architecture(),near=new Architecture(),bridge=new Architecture(),points=[],colors=[],lights=[];
 const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:s.U,vertexShader:skyVS,fragmentShader:skyFS,depthTest:false,depthWrite:false}));
 backdrop.frustumCulled=false;backdrop.renderOrder=-1e5;outdoor.add(backdrop);
 const mat=new T.ShaderMaterial({uniforms:s.U,vertexShader:cityVS,fragmentShader:facadeFS});
 function glow(x,y,z,k,power=1){points.push(x,y,z);colors.push(k,power,r())}
 function building(x,z,w,h,d,style,cap=false){
   let id=r();
   blocks.box(x,GROUND+.5*h,z,w,h,d,style,id);
   let top=GROUND+h;
   if(style<3.5)blocks.box(x,top-.81,z,w+.59,.78,d+.64,id>.67?9:8,r()*.34);
   if(z>-730&&w>20){
     let m=h>170?2:1;
     for(let k=0;k<m;k++){
       let h1=Math.min(w*.29,r()*27)+2;
       blocks.box(x,top+h1*.5,z,w*(.74-k*.22),h1,d*(.76-k*.19),6,id);top+=h1;
     }
     if(r()>.39||cap){
       let antenna=cap?65:5+r()*15;
       blocks.box(x,top+antenna*.5,z,cap?1.7:.47,antenna,cap?1.6:.48,6,id);
       blocks.box(x,top+antenna,z,.86,1.15,.8,10,id);
       glow(x,top+antenna+.5,z,2,.73);
     }
     for(let k=0;k<6;k++)glow(x+(r()-.5)*w,GROUND+h*r(),z+d*.5+.2,r()>.7?1:0,.39+r());
   }
 }
 for(let row=0;row<12;row++){
   let z=-169-row*99;
   for(let i=-17;i<=17;i++){
     let x=i*86+10*(r()-.5);
     if(row<3&&Math.abs(i)<2)continue;
     let w=23+r()*50,h=27+Math.pow(r(),2.89)*252+r()*24;
     building(x,z,w,h,28+r()*43,1+Math.floor(r()*4));
   }
 }
 for(let i=0;i<420;i++){
   let x=(r()-.5)*8850,z=-1390-r()*1845;
   building(x,z,32+r()*95,48+r()*r()*473,48+r()*64,1+(i%4));
 }
 for(let i=0;i<6;i++)for(let j=1;j<22;j++)for(const sign of [-1,1]){
   const x=sign*(63+j*76+r()*10),z=-87+i*69;
   let h=27+r()*r()*212;
   if(i==5)h*=.52;
   building(x,z,26+r()*41,h,34+r()*27,1+Math.floor(r()*4));
 }
 // A few recognisable terraces break up the horizontal silhouette.
 for(const [x,z,w,y]of [[-336,-42,75,368],[262,-116,86,312],[633,123,61,361],[-152,-300,48,241]]){
   building(x,z,w,y,w*.82,2,true);
   for(let i=0;i<5;i++){
     const d=w*(1.2-.166*i);
     blocks.box(x,GROUND+y-42+16*i,z,d,17,d*.86,1,.71);
     blocks.box(x,GROUND+y-35+16*i,z,d+.42,.82,d*.86+.42,x>0?9:8,.78);
   }
 }
 for(let sign of [-1,1])for(let k=0;k<4;k++){
    const span=45+r()*13;
    let x=sign*(span*.5+16+k*k*6.2+r()*8);
    building(x,42+k*65+sign*13,span,72+r()*142,42+r()*16,k%3+1);
 }
 for(let i=0;i<2;i++)for(let k=-16;k<=16;k++)if(Math.abs(k)>1){
   building(89*k+41,862+94*i,58,43+r()*r()*178,49,1+(k+22)%4);
 }
 blocks.box(0,GROUND-4.2,-663,4910,8,1970,6);
 blocks.box(0,GROUND-4,1480,4610,8,1360,6);
 for(const side of [-1,1])for(let i=0;i<17;i++){
   let z=i*17.9+12,x=side*10.24-.02*z;
   blocks.box(x,GROUND+4.63,z,.18,9.8,.18,7);
   blocks.box(x,GROUND+9.5,z,1.11,.31,.49,8);
   glow(x,GROUND+9.8,z,0,1.31+.23*Math.cos(z*.81));
 }
 for(const row of [325,802]){
   blocks.box(0,GROUND-.3,row,3270,.59,1.8,8,.17);
   for(let i=-65;i<=65;i++){
     let x=i*26;
     blocks.box(x,GROUND+3.6,row, .24,7,.24,7);
     glow(x,GROUND+7.4,row,0,1.23);
   }
 }
 const yaw=.291,midZ=514,Y=-36;
 function local(x,y,z){return vec(x*Math.cos(yaw)+z*Math.sin(yaw),y,midZ-x*Math.sin(yaw)+z*Math.cos(yaw))}
 function span(x,y,z,w,h,d,k,id=0){let c=local(x,y,z);bridge.box(c.x,c.y,c.z,w,h,d,k,id,yaw)}
 function lamp(x,y,z,k,v){const p=local(x,y,z);glow(p.x,p.y,p.z,k,v)}
 span(0,Y,0,2250,3.1,24,11);
 for(let side of [-1,1]){
   let z=side*11;
   span(0,Y-4.,z,2049,.51,.56,11);
   for(let i=-100;i<100;i++){
     let x=i*5.,a=local(x,Y-1.27,z),b=local(x+2.5,Y-4.,z),c=local(x+5.,Y-1.27,z);
     bridge.beam(a,b,.34,11);bridge.beam(b,c,.34,11);
   }
   span(0,Y+2.1,z,2050,.35,.31,8,.75);
   span(0,Y-.94,z*1.102,2050,.25,.34,8,.2);
   let prev=null;
   for(let i=-95;i<=95;i++){
     let x=i*4.5,f=Math.abs(x),y=f<139?Y+12+66*(x/139)**2:Y+8+70*(Math.max(0,1-(f-139)/232))**2;
     let p=local(x,y,z);
     if(prev)bridge.beam(prev,p,.61,8,.42);
     prev=p;
     if(i%2===0)span(x,(y+Y)*.5,z,.19,y-Y,.19,11);
     if(i%3===0)lamp(x,y,z,0,.8);
     if(i%4===0){
       span(x,Y+6,z,.21,9,.19,11);
       lamp(x,Y+10.7,z,side<0?1:0,1.61);
     }
   }
 }
 for(let x of [-139,139]){
   for(let side of [-1,1]){
     span(x,-9,side*11,7,122,6.7,11);
     span(x,-9,side*11+3.43,1.24,121,.28,8,.38);
     span(x,53,side*11,3.2,5.8,3.2,8,.94);
     lamp(x,56,side*11,2,1.71);
   }
   for(let y of [Y-7,9,34,48])span(x,y,0,7.38,4.45,31,11);
   for(let j of [-1,1])for(let y of [-13,30]){
     bridge.beam(local(x+j*3.55,y-12,-9),local(x+j*3.55,y+12,9),.88,11);
     bridge.beam(local(x+j*3.55,y-12,9),local(x+j*3.55,y+12,-9),.88,11);
   }
   span(x,Y-15,0,16,31,39,6);
 }
 // The target building has a true opening 4.18 × 2.82 m in the near facade.
 const hx=2.09,hy=1.41;
 for(let k of [-1,1]){
   near.box(k*(17.5+hx*.5),0,-.112,35-hx,122,.224,5,.344);
   near.box(0,k*(30.5+hy*.5),-.112,2*hx,61-hy,.224,5,.344);
 }
 for(let k=-17;k<=17;k++){
   let y=(k+.5)*3.48;
   near.box(0,y,.13,70,.255,.52,12);
   near.box(0,y+.127,.237,69.98,.044,.47,11);
   near.box(0,y-.092,.238,70,.095,.41,7);
   if(k>=-6&&k<=6)for(let j=-5;j<=5;j++){
     if(Math.abs(j)>0&&r()>.64){
       const x=j*4.52-.94;
       near.box(x,y+.271,.334,.819,.531,.491,12);
       for(let i=0;i<6;i++)near.box(x,y+.119+i*.055,.599,.722,.025,.04,7);
     }
     if(r()>.32&&Math.abs(j)>.1){
       const x=j*4.52;
       near.box(x,y+.055,.612,4.31,.131,.977,12);
       near.box(x,y+1.,1.043,4.31,.061,.051,11);
       for(let i=-5;i<=5;i++)near.box(x+i*.412,y+.53,1.043,.023,.893,.024,11);
     }
   }
 }
 for(let k=-7;k<7;k++){
   let x=(k+.5)*4.52;
   near.box(x,0,.106,.226,122,.44,12);
   near.box(x+.133,0,.145,.033,122,.36,11);
 }
 for(let k of [-1,1]){
   near.box(k*(hx-.07),0,.084,.16,2*hy,.36,12);
   near.box(k*(hx-.56),0,.1,.084,2*hy,.17,12);
   near.box(0,k*(hy-.05),.071,2*hx,.116,.32,12);
 }
 near.box(0,.889,.07,4.21,.085,.17,12);
 near.box(0,-1.376,.188,4.31,.159,.53,6);
 for(let side of [-1,1]){
   near.box(side*2.174,0,.296,.024,111,.069,11);
   near.box(side*2.069,0,.182,.017,2.71,.072,7);
   near.box(side*2.012,0,.16,.029,2.715,.023,11);
   near.box(side*1.51,0,.226,.022,2.76,.035,11);
   for(let y of [-1.299,-.422,.496,1.28])near.box(side*2.214,y,.341,.081,.049,.072,6);
 }
 const far=blocks.compile(mat),deck=bridge.compile(mat),front=near.compile(mat);
 outdoor.add(front,deck,far);
 const haloGeo=new T.BufferGeometry();
 haloGeo.setAttribute('position',new T.Float32BufferAttribute(points,3));
 haloGeo.setAttribute('lamp',new T.Float32BufferAttribute(colors,3));
 const halo=new T.Points(haloGeo,new T.ShaderMaterial({uniforms:s.U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
    attribute vec3 lamp;uniform vec2 res;uniform float time;
    varying vec3 light;
    void main(){
      vec4 p=viewMatrix*vec4(position,1.);float d=-p.z;
      gl_Position=projectionMatrix*p;
      gl_PointSize=clamp((1.+8.*res.y/max(d,.1))*lamp.y,1.5,65.);
      light=lamp.x<.5?vec3(1.23,.41,.082):(lamp.x<1.5?vec3(.24,.56,1.):vec3(1.86,.047,.007));
      light*=exp(-max(0.,d)*.0011);
      if(lamp.x>1.5)light*=.14+.86*smoothstep(.13,.5,sin(3.41*time+lamp.z*6.));
    }`,
  fragmentShader:`
    varying vec3 light;
    void main(){vec2 p=gl_PointCoord-.5;float d=dot(p,p);gl_FragColor=vec4(light*(exp(-d*148.)*3.+.272*exp(-d*17.)),1.);}
  `}));
 outdoor.add(halo);
 const mirror=target(true),reflection=new T.PerspectiveCamera(),lake=new T.Mesh(new T.PlaneGeometry(5400,6900),
     new T.ShaderMaterial({vertexShader:waterVS,fragmentShader:waterFS,uniforms:{...s.U,mirrorMap:uni(mirror.texture)}}));
 lake.rotation.x=-Math.PI/2;lake.position.y=SEA;
 outdoor.add(lake);
 return function(p,cam,out){
  const renderer=s.renderer;
  far.visible=p.t<34.73;deck.visible=p.t<32.92;halo.visible=p.t<34.62;
  backdrop.visible=p.t<34.7;
  lake.visible=false;
  if(p.t<32.83){
   let width=s.quality==='low'?.33:.54;
   let w=Math.round(out.width*width),h=Math.round(out.height*width);
   if(mirror.width!==w||mirror.height!==h)mirror.setSize(w,h);
   reflection.copy(cam);
   reflection.position.y=2*SEA-cam.position.y;
   reflection.rotation.x=-cam.rotation.x;reflection.rotation.z=-cam.rotation.z;
   renderer.setRenderTarget(mirror);renderer.clear();
   renderer.render(outdoor,reflection);
   lake.visible=true;
  }
  renderer.setRenderTarget(out);renderer.render(outdoor,cam);
 }
}
