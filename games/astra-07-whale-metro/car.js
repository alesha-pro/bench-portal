import * as T from 'three';
import {Batch,TAU,grid,surf,shader,surfaceVertex,surfaceVary,common,painted} from './kit.js';
import {seed,ease} from './motion.js';
const rnd=seed(808);
const enamel=surf(0xbabda0,.42,.07), cream=surf(0xd9d7bb,.46,.05), steel=surf(0xa7aaa6,.32,.7), chrome=surf(0xd7d9d8,.13,.94);
const rubber=surf(0x151917,.79),black=surf(0x212923,.48,.13),moss=surf(0x466056,.43,.18),kick=surf(0x6c7661,.46,.3);
const seat=surf(0x924827,.41,.03,0,1),seam=surf(0x512714,.5),floor=surf(0x696354,.41,.09,0,2);
const light=surf(0xf1ffdc,.23,0,3.85,3),porcelain=surf(0xccc8af,.39),red=surf(0xff4929,.3,.08,2,4),glass=surf(0x131c24,.23,.4);
const glow=surf(0x7cffe4,.3,0,1.9,4),orange=surf(0xffab52,.3,.01,1.8,4);
const sticker=surf(0xffffff,.64,.02,0,5),screen=surf(0xffffff,.32,.03,.52,5);
const tile=i=>[(i%4)*.25+.0005, .75-.25*(i>>2)+.0005,.249,.249];
function art(){
  return painted(2048,2048,(g)=>{
    for(let i=0;i<16;i++){
      g.save();g.translate((i%4)*512,(i>>2)*512);
      const block=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
      const label=(s,x,y,size,c,bold=700)=>{g.fillStyle=c;g.font=bold+' '+size+'px Oswald, sans-serif';g.fillText(s,x,y);};
      const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();};
      const line=(x,y,X,Y,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();};
      const paper='#e8e0c8',ink='#253437',warn='#ab291d';
      block(0,0,512,512,paper);
      if(i===0||i===13){
        label('СХЕМА   ЛИНИЙ',22,42,29,ink);
        label('МЕТРОПОЛИТЕН',374,39,14,warn);
        for(let k=0;k<8;k++){
          g.save();g.translate(252+Math.sin(k*4)*93,265+Math.cos(k*2)*72);g.rotate((k%4)*Math.PI/4);
          const c=['#118554','#da3421','#459ac3','#1b488f','#b8891e','#d0952e','#973c7d','#48a89d'][k];
          line(-181,0,85,0,6,c);line(83,0,165,69,6,c);
          for(let l=0;l<8;l++){
            const x=l*39-179;
            circle(x,0,5,c);circle(x,0,2.8,paper);
            g.save();g.translate(x,-9);g.rotate(-.56);
            label(['Парус','Маяковая','Речная','Бухта','Мостовая','Амур','Сонная','Морская'][l],0,0,7,ink,400);
            g.restore();
          }
          g.restore();
        }
        g.strokeStyle='#875331';g.lineWidth=7;g.beginPath();g.arc(246,271,119,0,TAU);g.stroke();
        for(let k=0;k<11;k++){const a=k*TAU/11;circle(246+119*Math.cos(a),271+119*Math.sin(a),7,'#253437');circle(246+119*Math.cos(a),271+119*Math.sin(a),4,paper);}
      } else if(i===1){
        block(0,0,512,512,'#9b2f20');label('НЕ ПРИСЛОНЯТЬСЯ',20,323,54,paper);
      } else if(i===2){
        block(0,0,512,512,'#183c3c');label('07',18,188,190,'#fbc355');label('ЛУННАЯ',18,408,110,'#ffebbf');
      } else if(i===3){
        block(0,0,512,512,'#c04128');circle(344,210,157,'#ffdd8a');block(0,311,512,201,'#234445');
        for(let j=0;j<62;j++)block(314-rnd()*93,317+rnd()*188,rnd()*150,3,'#f3ac55');
        label('К МОРЮ',13,112,76,paper);label('Ночными экспрессами',15,472,29,paper,500);
      } else if(i===4){
        label('07',16,132,119,'#12463b');label('ПРИЛИВНАЯ ЛИНИЯ',126,114,39,ink);
        line(10,284,505,284,27,'#176555');
        for(let j=0;j<10;j++){
          const x=30+50*j;circle(x,284,13,ink);circle(x,284,8,paper);
          g.save();g.translate(x,323);g.rotate(1.16);
          label(['Сады','Тихая','Бриз','Порт','Вода','Волна','Мост','Река','Берег','Луна'][j],0,0,27,ink,500);g.restore();
        }
      } else if(i===5 || i===6){
        block(0,0,512,512,'#0b1515');circle(256,256,253,'#a19e81');circle(256,256,242,'#141c1a');circle(256,256,227,i===6?'#c5b997':'#232e29');
        const col=i===6?ink:paper;
        for(let k=0;k<61;k++){
          const a=-2.35+k/60*4.7; const L=k%5?192:172;
          line(256+211*Math.sin(a),256-211*Math.cos(a),256+L*Math.sin(a),256-L*Math.cos(a),k%5?3:7,k>48?warn:col);
          if(k%5===0)label(String(k*2),243+146*Math.sin(a),266-146*Math.cos(a),26,col);
        }
        label(i===6?'кПа':'км/ч',213,366,30,col);line(256,256,i===6?104:387,i===6?221:118,8,'#ef5435');circle(256,256,21,ink);
      } else if(i===7){
        block(0,0,512,512,'#071c1a');label('07    МАРШРУТ',20,77,58,'#82f7b2');label('70',17,299,216,'#affacc');label('км/ч',287,264,45,'#78dcb2');
        for(let j=0;j<13;j++)block(25+j*36,350,26,81,j<9?'#6eddaf':'#255e51');label('ВЫХОД      02:17',28,480,31,'#8ae8a7');
      } else if(i===8){
        block(0,0,512,512,'#e0c06c');block(12,12,488,488,'#233a39');label('ВАГОН   7507',31,200,77,paper);label('ЗАВОД   №   3     1987',32,394,51,paper);
      } else if(i===9){
        block(0,0,512,512,'#244964');circle(234,234,154,'#fff3d5');circle(274,181,157,'#244964');
        for(let k=0;k<100;k++)circle(rnd()*512,rnd()*430,rnd()*2,paper);
        label('ПЛАНЕТАРИЙ',24,465,71,paper);
      } else if(i===10){
        label('ПРАВИЛА  ПРОЕЗДА',23,54,32,warn);
        for(let j=0;j<27;j++)for(let k=0;k<2;k++)block(22+k*243,78+j*15,180+rnd()*43,5,j%7===1?warn:'#6b6552');
      } else if(i===11){
        block(0,0,512,512,'#c84933');circle(256,190,126,paper);block(237,104,38,169,warn);block(170,169,173,38,warn);label('АПТЕЧКА',40,455,95,paper);
      } else {
        block(0,0,512,512,'#192927');label('02:17',29,357,164,'#ed9f63');
      }
      for(let k=0;k<1300;k++)block(rnd()*512,rnd()*512,rnd()*4,rnd()*2,'rgba(49,33,21,.11)');
      g.restore();
    }
  });
}
function weathered(){
  const r=seed(130051);
  return painted(1024,1024,g=>{
    g.fillStyle='#000';g.fillRect(0,0,1024,1024);g.globalCompositeOperation='lighter';
    for(let i=0;i<1520;i++){
      const x=r()*1024,y=r()*1024,a=r()*TAU;
      const L=r()**6*86+1.3;
      g.lineWidth=r()**3*1.3+.22;
      g.strokeStyle='rgba(255,0,0,'+(.07+r()*.61)+')';
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*L*.38,y+Math.sin(a)*L*.44,x+Math.cos(a+.044)*L,y+Math.sin(a+.044)*L);g.stroke();
    }
    for(let j=0;j<18;j++){
      g.save();g.translate(60+r()*901,45+r()*930);g.rotate(r()*TAU);g.scale(1,1.43);
      for(let i=0;i<17;i++){
        g.strokeStyle='rgba(0,255,0,'+(.034+r()*.23)+')';g.lineWidth=.61+r()*.86;
        g.beginPath();g.ellipse(.16*i,i*.18,3+i*1.86,3.4+i*2.02,.017*i,.37+r()*.8,4.84+r()*.96);g.stroke();
      }g.restore();
    }
    for(let j=0;j<23000;j++){
      g.fillStyle='rgba(0,0,255,'+(.14+r()*.5)+')';
      g.fillRect(r()*1024,r()*1024,r()*1.53+.31,r()*1.32+.24);
    }
  },false,true);
}
const interiorFragment=common+surfaceVary+`
uniform float mirror,floorVisible;
uniform samplerCube studio;
uniform sampler2D art,worn,shade,floorGlass;
uniform mat4 shadeUV;
uniform vec2 size;
float pcss(vec3 p){
 vec3 sc=(shadeUV*vec4(p,1.)).xyz*.5+.5;
 if(sc.y<.001||sc.y>.999||sc.z<.051)return 1.;
 float surface=sc.z-.006;
 vec2 texel=vec2(.316,.0521);
 vec2 offset=vec2(.018,0.);
 float blockers=0.,height=0.;
 for(int i=0;i<4;i++){
   float d=texture2D(shade,sc.xy+offset*texel).r;
   float k=step(d,surface);
   height+=k*(surface-d);
   blockers+=k;offset=vec2(-offset.y,offset.x);
 }
 float radius=clamp(height/(blockers+.01)*.408,.008,.38);
 float shadeLevel=0.;
 offset=vec2(.44,0.);
 for(int i=0;i<9;i++){
    float d=texture2D(shade,sc.xy+offset*radius*texel).r;
    shadeLevel+=step(d,surface);
    offset=mat2(-.812,.73,-.73,-.812)*offset;
 }
 return 1.-.079*shadeLevel;
}
float ballast(float z,float x){
 float dark=exp(-sq((z+4.45)*.88))*.79+exp(-sq((z+13.25)*1.04))*.82;
 return 1.-dark*(.83+.17*sign(x));
}
vec3 lamps(vec3 n,vec3 v,vec3 diff,vec3 f0,float r,vec3 lp){
 vec3 delta=lp-P;float d2=dot(delta,delta);
 vec3 l=normalize(delta);vec3 h=normalize(v+l);
 float nl=sat(dot(n,l)),nh=sat(dot(n,h));
 float alpha=r*r+.024;
 float dist=sq(alpha)/max(.00005,sq(1.-nh*nh*(1.-alpha*alpha)));
 float k=sq(r+1.)*.125;
 float geom=1./((max(.05,dot(n,v))*(1.-k)+k)*(nl*(1.-k)+k));
 vec3 F=f0+(1.-f0)*pow(1.-sat(dot(h,v)),5.);
 return (diff+.25*F*geom*dist)*nl/(.54+d2);
}
void main(){
 if(abs(mirror)==1.&&mirror*P.x>1.286)discard;
 if(mirror>1.5&&P.y<.014)discard;
 float kind=floor(M.w+.5);
 vec3 n=normalize(N); if(!gl_FrontFacing)n=-n;
 vec3 V=normalize(cameraPosition-P); float ndv=sat(dot(V,n));
 vec2 w=abs(n.x)>.57?P.zy:abs(n.y)>.57?P.xz:P.xy;
 vec4 noise=texture2D(grainMap,w*.68);
 vec4 fine=texture2D(grainMap,w*3.8);
 vec3 wear=texture2D(worn,w*.864).rgb;
 float patina=noise.r-.5, grain=fine.a-.5;
 vec3 alb=C*(.94+.36*patina+.13*grain-.4*wear.b);
 float r=clamp(M.x+.14*patina+.08*grain+.41*wear.g+.075*wear.r,.06,.95);
 float metal=M.y;
 float rough=.033;
 if(kind==1.){
   float wrinkle=sin(w.x*148.+fine.r*9.)*smoothstep(.57,.77,noise.r);
   float edge=pow(sat(1.-max(abs(n.x),abs(n.y))),.39);
   float border=abs(mod(P.z+3.35+.483,.966)-.483);
   float rub=(.71-.61*smoothstep(.38,.47,border))*(.34+.66*noise.r);
   float crease=smoothstep(.386,.473,border)*pow(sat(.54+.46*cos(w.x*145.+w.y*74.+noise.r*11.)),6.);
   float scuff=wear.r+.65*edge*smoothstep(.51,.73,fine.r)+.057*rub+.11*crease;
   alb*=.98+.35*patina+.14*wrinkle+.14*grain;
   alb=mix(alb,vec3(.56,.32,.144),scuff*.53);
   rough=.21;r+=.095*fine.r-.12*scuff;
 }
 if(kind==2.){
   alb*=.81+.54*grain+.52*(fine.r-.5)+.42*wear.r-.39*wear.b;
   alb*=.82+.21*smoothstep(.2,.77,n2(P.xz*vec2(.9,.073)));
   rough=.12;
 }
 if(kind==5.)alb=texture2D(art,st).rgb*(.92+.15*patina);
 if(kind==3.||kind==4.){
   vec3 src=C*M.z;
   if(kind==3.){
     float center=floor((P.z+.05)/2.2+.5)*2.2-.05;
     float luminosity=ballast(center,P.x);
     if(luminosity<.4)luminosity*=.038;
     src*=flicker*luminosity*(.82+.13*sin(P.z*179.)+.14*noise.r)*mix(vec3(1.02,1.05,.95),vec3(.18,1.,1.22),water);
     src+=vec3(.024,.025,.017)*flicker;
   }
   gl_FragColor=vec4(src,1.);return;
 }
 vec3 grad=vec3(fine.g-.5,fine.b-.5,noise.b-.5);
 n=normalize(n+rough*grad);
 float z=clamp(floor((P.z+.05)/2.2+.5)*2.2-.05,-15.45,.4);
 z+=clamp(P.z-z,-.78,.78);
 vec3 beam=mix(vec3(.998,1.086,.866),vec3(.129,.787,.884),water);
 vec3 irradiance=beam*flicker*(.73+.27*ballast(P.z,P.x));
 vec3 diff=alb*(1.-metal),f0=mix(vec3(.045),alb,metal);
 float zone=smoothstep(-17.,-15.8,P.z);
 vec3 direct=lamps(n,V,diff,f0,r,vec3(.47,2.319,z))*ballast(P.z,1.)+lamps(n,V,diff,f0,r,vec3(-.47,2.319,z))*ballast(P.z,-1.);
 float side=abs(P.x);
 float ao=1.-.78*smoothstep(.63,1.05,side)*(1.-smoothstep(.03,.46,P.y));
 float moduleZ=abs(mod(P.z+3.35,4.4)-2.2);
 if(P.y<.08){
   ao*=1.-.8*exp(-29.*length(vec2(side-.781,moduleZ-1.47)));
   ao*=1.-.56*smoothstep(.61,.94,side)*(1.-smoothstep(1.38,1.65,moduleZ));
 }
 if(side>.85&&P.y>.445&&P.y<.98)ao*=.73+.27*smoothstep(.511,.557,P.y);
 if(kind==1.)ao*=.61+.39*smoothstep(0.,.051,abs(mod(P.z+3.35,4.4)-2.2-.484));
 float edge=max(0.,(P.y-2.01))*.86;
 float up=clamp(.06+.063*n.y+.087*P.y+.18*edge,.033,.42);
 vec3 bounce=vec3(.99,.94,.79)*up;
 vec3 reflection=reflect(-V,n);
 vec3 env=textureLod(studio,reflection,4.*r*(2.-r)).rgb;
 vec3 F=f0+(1.-f0)*pow(1.-ndv,5.);
 vec3 reflected=env*F*(1.-r*.83);
 float shadow=mirror==0.?pcss(P):1.;
 vec3 c=(.948*direct*shadow+diff*bounce*(.53+.47*shadow)+reflected)*irradiance*ao;
 if(kind==2.&&mirror==0.&&floorVisible>.5){
   vec2 q=gl_FragCoord.xy/size;
   vec3 sheen=textureLod(floorGlass,vec2(q.x,1.-q.y)+(fine.gb-.5)*.032,3.).rgb;
   c+=sheen*(.016+.095*pow(1.-ndv,4.))*ao;
 }
 vec3 port=mix(vec3(.034,.052,.072),vec3(.08,.6,.72),water);
 float leak=pow(sat(.92-abs(P.y-1.43)*.49),2.)*(.41+.59*side*.7);
 float caust=water*ripple(P.xz*.7+P.y*.71);
 vec3 seafloor=vec3(.17,.89,1.)*caust*(.43+1.4*smoothstep(1.86,2.31,P.y));
 float slit=1.-smoothstep(1.18,1.47,moduleZ);
 float flash=exp(-.6*sq(mod(P.z-scroll+2.,10.)-5.));
 c+=diff*(port*leak*.66+seafloor+vec3(.32,.126,.021)*flash*slit*(1.-water))*zone;
 c=mix(diff*(vec3(.085,.14,.16)+vec3(.15,.39,.39)*max(n.y,0.))+.13*reflected+vec3(.17,.36,.47)*diff*sat(n.z)+.14*direct,c,zone);
 c+=M.z*alb;
 float haze=1.-exp(-.0067*length(cameraPosition-P));
 c=mix(c,vec3(.12,.19,.18)*flicker,haze);
 gl_FragColor=vec4(c,1.);
}`;
const windowFragment=common+surfaceVary+`
uniform sampler2D leftGlass,rightGlass,worn;
uniform vec2 size;
void main(){
 vec3 v=normalize(cameraPosition-P); float d=sat(abs(v.x));
 vec2 uv=gl_FragCoord.xy/size;
 vec4 f=texture2D(grainMap,P.zy*.9);
 vec4 g=texture2D(grainMap,P.zy*vec2(2.7,.23));
 float dirty=.35*f.r+.65*g.r;
 vec2 r=vec2(1.-uv.x,uv.y)+(f.gb-.5)*.0026;
 vec3 col=P.x>0.?texture2D(rightGlass,r).rgb:texture2D(leftGlass,r).rgb;
 vec3 wear=texture2D(worn,P.zy*.87).rgb;
 float strength=.156+pow(1.-d,3.)*.41+.086*dirty+wear.r*.46;
 vec3 grime=vec3(.13,.17,.143)*dirty*(.52+.95*smoothstep(.56,.9,g.r))*flicker;
 col+=vec3(.25,.28,.24)*(wear.r+wear.b+wear.g*.6)*flicker;
 gl_FragColor=vec4(col*.63+grime,strength*(1.-.46*water));
}`;
const windscreen=common+surfaceVary+`
uniform sampler2D worn,art;
void main(){
 vec3 ray=normalize(P-cameraPosition);
 vec2 uv=vec2(P.x,P.y-1.17);
 vec4 n=texture2D(grainMap,uv*vec2(.96,1.1));
 vec3 scratch=texture2D(worn,uv*.68).rgb;
 float haze=smoothstep(23.,28.,t)*(1.-smoothstep(30.7,32.2,t));
 float rim=smoothstep(.62,1.18,abs(P.x));
 vec2 ref=(P.xy+ray.xy*.52-vec2(.27,1.05))*vec2(2.61,3.93)+.5;
 float mask=step(max(abs(ref.x-.5),abs(ref.y-.5)),.5);
 vec3 dial=texture2D(art,vec2(.75,.5)+.25*clamp(ref,0.,1.)).rgb*mask;
 vec2 panels=vec2(P.x+.72*ray.x,P.y+.66*ray.y-1.14);
 vec2 r=vec2(fract(panels.x*5.16)-.5,panels.y*11.);
 float lights=exp(-7.2*dot(r,r))*smoothstep(.28,.61,abs(panels.x));
 vec3 film=vec3(.023,.078,.112)*(n.r*.67+.29*rim);
 film+=vec3(.13,.19,.23)*(scratch.r*1.27+scratch.b);
 film+=vec3(.16,.51,.36)*lights+.16*dial;
 gl_FragColor=vec4(film,.54*haze);
}`;
function frame(B,x,cy,z,w,h,r,a,style){
  const P=[];
  for(let i=0;i<4;i++)for(let k=0;k<=4;k++){
    const ang=i*Math.PI/2+k*Math.PI/8;
    P.push([x,cy+(i<2?1:-1)*(h/2-r)+r*Math.sin(ang),z+(i===0||i===3?1:-1)*(w/2-r)+r*Math.cos(ang)]);
  }
  B.tube(P,a,style,40,7,true);
}
function handles(mat,layer){
  const H=new Batch();
  H.rod([0,.005,0],[0,-.141,0],.017,leather(),9);
  H.tube([[0,-.085,0],[0,-.155,-.051],[0,-.245,-.092],[0,-.257,0],[0,-.245,.092],[0,-.155,.051]],.015,porcelain,22,8,true);
  H.box(0,-.086,0,.047,.059,.051,steel,.009);
  H.rod([0,-.259,-.066],[0,-.259,.066],.019,porcelain);
  const g=H.geometry(),out=[];
  for(const s of [-1,1])for(let j=0;j<4;j++)for(let a=0;a<4;a++){
    const z=-1.15-j*4.4-.995+a*.66;
    const ob=new T.Mesh(g,mat);ob.position.set(s*.632,2.041,z);layer.add(ob);out.push([ob,s,z]);
  }
  return out;
}
function leather(){return surf(0x49352a,.51,.08);}
function relics(b){
  const cloth=surf(0x622638,.68,.02),copper=surf(0x956242,.28,.54),oak=surf(0x70371d,.23,.04);
  const redRibbon=surf(0x983548,.42,.11);
  const origin=[.949,.601,-1.805],shaft=(x,y,z)=>[origin[0]+x+.172*z,origin[1]+y-.027*z,origin[2]+z];
  b.rod(shaft(0,0,-.145),shaft(0,0,.864),.008,chrome);
  b.rod(shaft(0,0,-.149),shaft(0,0,-.077),.011,copper);
  b.append(grid(72,32,(u,v)=>{
    const a=u*TAU,rad=.012+.067*(Math.sin(v*1.95)**.81);
    const fold=1.+.199*Math.sin(10*a+v*6.)+.055*Math.sin(20*a-3*v);
    const squeeze=1.-.35*Math.exp(-(((v-.76)*16)**2));
    return shaft(Math.cos(a)*rad*fold*squeeze,Math.sin(a)*rad*fold*squeeze,.668*v-.082+v**5*.028*Math.sin(a*10));
  }),cloth);
  for(let j=0;j<10;j++){
    const a=j/10*TAU;
    b.ellipsoid(...shaft(Math.cos(a)*.062,Math.sin(a)*.062,.588),.007,.007,.02,copper,null,7);
  }
  b.rod(shaft(0,0,.402),shaft(0,0,.459),.059,redRibbon,19);
  b.ellipsoid(...shaft(.009,.058,.431),.011,.004,.011,copper,null,9);
  b.rod(shaft(0,0,.607),shaft(0,0,.677),.027,copper,14);
  b.tube([shaft(0,0,.681),shaft(0,.008,.881),shaft(0,.051,.965),shaft(0,.128,.962),shaft(0,.166,.897),shaft(0,.144,.839)],.021,oak,21,10);
  b.ellipsoid(...shaft(0,.144,.839),.021,.021,.021,copper);
  b.plane(.21,.004,-6.772,.101,.058,sticker,[-Math.PI/2,0,.327],tile(8));
  b.plane(-.47,.006,-12.14,.194,.246,sticker,[-Math.PI/2,0,-.38],tile(10));
  for(let i=0;i<8;i++){
    const z=-.05-i*2.2;
    for(const s of [-1,1]){
      for(const a of [-1,1]){
        const d=z+.915*a;
        b.box(s*.886,2.32,d,.048,.016,.134,steel,.005);
        b.rod([s*.886,2.305,d],[s*.886,2.297,d],.009,black,8);
        b.box(s*.477,2.191,d,.224,.026,.023,steel,.005);
      }
      b.rod([s*.632,2.041,z-.014],[s*.632,2.041,z+.014],.028,kick);
    }
  }
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const z=-1.15-i*4.4;
    for(const a of [-1,1]){
      const zc=z+a*1.472;
      b.rod([s*.781,.759,zc],[s*.781,.847,zc],.027,steel);
      b.rod([s*.781,1.583,zc],[s*.781,1.626,zc],.028,chrome);
      b.rod([s*.746,.791,zc],[s*.763,.791,zc],.009,rubber);
      for(const h of [.21,.926,1.936]){
        b.rod([s*1.317,h,zc],[s*1.312,h,zc],.011,steel,8);
        b.rod([s*1.313,h,zc],[s*1.31,h,zc],.003,rubber,6);
      }
      b.rod([s*1.316,.896,z+a*1.38],[s*1.313,.938,z+a*1.38],.016,kick);
    }
  }
}
function cockpit(b){
  const blue=surf(0x263c41,.45,.27);
  for(const s of [-1,1]){
    b.box(s*.94,1.17,-16.6,.96,2.34,.16,enamel);
    b.box(s*.455,1.05,-16.51,.045,2.1,.08,steel,.011);
    b.box(s*.464,1.05,-16.55,.016,2.1,.18,rubber);
    b.plane(s*.925,1.49,-16.514,.653,.777,sticker,null,tile(s===1?10:0));
    b.plane(s*.925,.92,-16.512,.28,.1,sticker,null,tile(8));
    b.box(s*1.395,1.19,-17.936,.12,2.38,2.61,blue);
    b.box(s*1.304,1.54,-17.95,.089,.97,1.67,rubber,.046);
    b.box(s*1.255,1.54,-17.95,.017,.87,1.54,glass,.009);
    b.box(s*1.319,1.59,-19.27,.181,1.29,.12,blue,.035);
    b.box(s*1.191,1.57,-19.258,.077,1.26,.105,rubber,.022);
  }
  b.box(0,2.247,-16.6,1,.353,.16,enamel);
  b.box(0,2.063,-16.6,1,.043,.18,steel);
  b.box(0,2.229,-16.5,.779,.241,.05,black,.018);
  b.plane(0,2.229,-16.469,.72,.196,screen,null,tile(2));
  b.box(0,2.343,-17.95,2.81,.114,2.79,blue);
  b.box(0,2.19,-19.237,2.8,.255,.168,blue);
  b.box(0,2.038,-19.23,2.42,.065,.15,rubber);
  b.box(0,.46,-19.245,2.8,1.11,.16,blue);
  b.box(0,.558,-18.865,2.63,.823,.79,blue,.055);
  b.box(0,.89,-18.714,2.58,.116,.883,black,.036);
  b.box(0,.976,-18.893,2.336,.357,.186,blue,.026,[-.42,0,0]);
  b.box(0,1.146,-18.95,2.389,.035,.207,black,.017);
  for(let j=0;j<7;j++){
    const x=(j-3)*.282-.177;
    if(j<4){
      b.rod([x,1.009,-18.805],[x,1.037,-18.739],.131,steel,26);
      b.plane(x,1.046,-18.721,.232,.232,screen,[-.42,0,0],tile(5+j%2));
    }else if(j===4){
      b.plane(x+.083,1.035,-18.737,.352,.236,screen,[-.42,0,0],tile(7));
    }else{
      for(let k=0;k<3;k++)for(let l=0;l<3;l++)b.box(x+.143+.068*k,.976+.055*l,-18.718-.023*l,.053,.026,.048,[glow,orange,glow,black,red][(k+j+l)%5],.007,[-.42,0,0]);
    }
  }
  for(let i=0;i<20;i++){
    const x=(i-9.5)*.103;
    b.box(x,.954,-18.512,.087,.025,.15,steel,.006);
    b.box(x,.984,-18.521,.064,.042,.098,i%6===0?red:black,.007);
    b.box(x,.987,-18.451,.044,.008,.013,i%3===0?glow:orange);
  }
  b.rod([-.819,.979,-18.454],[-.739,1.157,-18.313],.025,chrome);
  b.rod([-.843,1.157,-18.313],[-.628,1.157,-18.313],.046,leather(),14);
  b.rod([-.76,0,-17.62],[-.76,.48,-17.62],.11,black);
  b.box(-.76,.51,-17.62,.57,.143,.58,leather(),.065);
  b.box(-.76,.87,-17.401,.581,.746,.102,leather(),.05,[.127,0,0]);
  b.box(-.76,1.291,-17.351,.36,.194,.132,leather(),.054);
}
export function makeCar(U,scene){
  U.art={value:art()};U.worn={value:weathered()};U.mirror={value:0};
  const mat=shader(U,surfaceVertex,interiorFragment);
  const windowMat=shader(U,surfaceVertex,windowFragment,{transparent:true,depthWrite:true});
  const layer=new T.Group(),windows=new T.Group();scene.add(layer,windows);
  const b=new Batch(),W=new Batch();
  b.box(0,-.047,-8.63,2.85,.092,21.24,floor);
  b.box(0,2.427,-7.35,1.82,.1,18.6,cream);
  b.box(0,1.14,1.926,2.81,2.44,.141,moss);
  for(let i=0;i<8;i++){
    const z=-.05-i*2.2;
    b.box(0,2.367,z,1.81,.018,.022,steel);
    b.box(0,2.329,z,.28,.045,1.404,kick,.014);
    for(let k=0;k<20;k++)b.box(0,2.303,z-.61+k*.064,.239,.008,.025,black);
    for(const s of [-1,1]){
      b.box(s*.476,2.321,z,.281,.115,2.065,kick,.039);
      b.box(s*.476,2.269,z,.234,.082,1.987,steel,.029);
      b.box(s*.476,2.222,z,.186,.057,1.923,light,.027);
      b.box(s*.476,2.178,z,.012,.02,1.963,steel);
      for(const a of [-1,1])b.box(s*.476,2.235,z+a*.952,.246,.099,.036,kick,.012);
    }
  }
  for(const s of [-1,1]){
    b.box(s*1.129,2.219,-7.37,.63,.126,18.62,enamel,.026,[0,0,-s*.62]);
    b.box(s*1.317,2.033,-7.37,.16,.117,18.62,enamel,.019);
    b.box(s*.868,2.339,-7.37,.055,.072,18.62,steel,.018);
    b.rod([s*.632,2.041,1.73],[s*.632,2.041,-16.57],.021,chrome,14);
    b.box(s*.812,.003,-7.37,.017,.012,18.57,kick);
    for(let i=0;i<4;i++){
      const z=-1.15-i*4.4;
      const w=3.10;
      b.box(s*1.421,.516,z,.099,1.032,w,enamel);
      b.box(s*1.421,1.969,z,.099,.202,w,enamel);
      for(const a of [-1,1]){
        b.box(s*1.421,1.426,z+a*1.437,.099,.968,.224,enamel);
        b.box(s*1.353,1.059,z+a*1.521,.056,2.08,.041,steel,.012);
      }
      frame(b,s*1.363,1.453,z,2.704,.883,.094,.043,rubber);
      frame(b,s*1.329,1.453,z,2.714,.897,.094,.012,steel);
      W.plane(s*1.397,1.453,z,2.699,.854,glass,[0,-s*Math.PI/2,0]);
      b.box(s*1.369,1.681,z,.064,.049,2.642,steel,.011);
      b.box(s*1.328,1.672,z,.026,.023,2.644,rubber);
      b.box(s*1.352,1.453,z+.827,.05,.817,.043,steel,.008);
      for(const a of [-1,1])b.box(s*1.306,1.644,z+1.052*a,.053,.059,.139,kick,.014);
      b.box(s*1.324,.999,z,.067,.046,2.93,steel,.009);
      b.box(s*1.112,.19,z,.44,.332,2.896,kick,.033);
      b.box(s*1.149,.036,z,.486,.071,2.938,black,.009);
      b.box(s*.886,.263,z,.027,.161,2.775,black,.006);
      for(let a=0;a<5;a++)b.box(s*.867,.204+a*.027,z,.034,.013,2.767,steel,.004);
      b.box(s*1.115,.371,z,.577,.057,2.967,steel,.017);
      for(let j=0;j<3;j++){
        const zz=z+(j-1)*.966;
        b.box(s*1.095,.454,zz,.532,.149,.958,seat,.069);
        b.box(s*1.289,.728,zz,.138,.481,.958,seat,.069,[0,0,-s*.133]);
        b.rod([s*.827,.451,zz-.428],[s*.827,.451,zz+.428],.006,seam,6);
        b.rod([s*1.229,.929,zz-.418],[s*1.229,.929,zz+.418],.0062,seam,6);
      }
      for(const a of [-1,1]){
        const pos=z+1.47*a;
        b.tube([[s*1.325,.94,pos],[s*1.191,.899,pos],[s*.863,.833,pos],[s*.786,.768,pos],[s*.786,.453,pos],[s*.903,.391,pos]],.021,chrome,24);
        b.tube([[s*.781,.064,pos],[s*.781,.795,pos],[s*.786,1.656,pos],[s*.754,1.922,pos],[s*.628,2.049,pos],[s*.622,2.339,pos]],.02,chrome,20,10);
        b.rod([s*.781,.004,pos],[s*.781,.065,pos],.048,steel,12,true,.026);
        b.rod([s*.632,2.041,pos-.042],[s*.632,2.041,pos+.042],.031,steel);
      }
      b.plane(s*1.351,1.448,z-s*1.088,.342,.394,sticker,[0,-s*Math.PI/2,0],tile(((i+(s>0?0:1))%2)?9:3));
      b.plane(s*1.336,1.961,z,.362,.084,sticker,[0,-s*Math.PI/2,0],tile(8));
      b.plane(s*1.088,2.161,z,2.151,.293,sticker,[0,-s*Math.PI/2,s*.951,'ZXY'],tile(4));
    }
    for(let i=0;i<5;i++){
      const z=1.05-i*4.4;
      if(i===4){
        b.box(s*1.405,1,-16.187,.102,2.146,.762,moss);
        b.plane(s*1.347,1.407,-16.139,.513,.632,sticker,[0,-s*Math.PI/2,0],tile(s===1?0:10));
        continue;
      }
      for(const a of [-1,1]){
        const zz=z+a*.324;
        b.box(s*1.425,.42,zz,.1,.844,.638,moss,.011);
        b.box(s*1.425,1.928,zz,.1,.31,.638,moss,.011);
        for(const q of [-1,1])b.box(s*1.425,1.30,zz+q*.284,.1,.99,.065,moss);
        W.plane(s*1.399,1.302,zz,.559,.955,glass,[0,-s*Math.PI/2,0]);
        frame(b,s*1.363,1.305,zz,.538,.987,.087,.039,rubber);
        frame(b,s*1.331,1.305,zz,.551,.994,.086,.0085,steel);
        b.plane(s*1.367,1.001,zz,.269,.061,sticker,[0,-s*Math.PI/2,0],tile(1));
        b.box(s*1.361,.167,zz,.023,.235,.532,steel,.009);
        b.box(s*1.358,.538,zz,.016,.384,.454,kick,.006);
        b.box(s*1.336,1.014,z+a*.666,.087,2.048,.045,kick,.012);
        b.box(s*1.341,1.02,z+a*.019,.056,2.045,.035,rubber);
      }
      b.box(s*1.326,.013,z,.208,.029,1.266,steel);
      for(let k=0;k<5;k++)b.box(s*(1.237+k*.042),.027,z,.012,.006,1.243,black);
      b.box(s*1.293,2.025,z,.117,.118,1.36,enamel,.019);
    }
  }
  cockpit(b);relics(b);
  b.mesh(mat,layer);W.mesh(windowMat,windows).renderOrder=15;
  const front=new Batch();
  front.plane(0,1.57,-19.234,2.38,.945,glass);
  const pane=front.mesh(shader(U,surfaceVertex,windscreen,{transparent:true,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true}),scene);
  pane.renderOrder=13;
  const hangs=handles(mat,layer);
  return {layer,windows,update({t,water}){
    layer.visible=t<33.1;windows.visible=t<29;
    pane.visible=t>23&&t<32.2;
    for(const [ob,s,z] of hangs){
      ob.rotation.z=.065*Math.cos(t*2.43+z*.39)+water*.48*Math.sin(t*1.51+z*1.24+s);
      ob.rotation.x=.075*Math.sin(t*2.18+s)+water*.28*Math.sin(t*1.13+z*.7);
    }
  }};
}
