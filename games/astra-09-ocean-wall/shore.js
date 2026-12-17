import * as T from './vendor/three-r187.js'
import {material,skyFunctions} from './common.js'
import {seed} from './track.js'

const landV=`
varying vec3 P;
void main(){
  P=vec3(position.x,0.,position.y);
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const landF=skyFunctions+`
varying vec3 P;
uniform mat4 sunVP;
uniform sampler2D shadeMap, mirror;
float shadowAt(vec3 pos){
  vec3 q=(sunVP*vec4(pos,1.)).xyz*.5+.5;
  if(abs(q.x-.5)>.499||abs(q.y-.5)>.499)return 0.;
  if(abs(q.x-.5)>.26)return 0.;
  float block=0.,sum=0.;
  for(int i=0;i<5;i++){
    float a=2.39996*float(i);
    vec2 off=vec2(cos(a),sin(a))*.012;
    vec4 z=texture2D(shadeMap,q.xy+off);
    float m=step(z.r+.00015,q.z)*z.a;
    sum+=m;block+=z.r*m;
  }
  float blur=.0026+.0053*min(length(pos),12.);
  if(sum>.001)blur=.0039+min(.085,.018*60.*(q.z-block/sum));
  float a=0.,weight=0.;
  for(int i=0;i<12;i++){
    float k=float(i)*2.399963+h1(gl_FragCoord.xy)*6.28;
    vec2 off=vec2(cos(k),sin(k))*sqrt((float(i)+.13)/12.)*blur;
    vec4 z=texture2D(shadeMap,q.xy+off);
    a+=z.a*step(z.r+.00015,q.z);
  }
  return a/12.;
}
void main(){
  vec2 p=P.xz;
  float radial=length(p);
  float sh=shadowAt(P);
  vec3 eye=normalize(cameraPosition-P);
  float dist=length(cameraPosition-P);
  float up=smoothstep(.01,.49,rise);
  vec3 v=noise3(p*.053);
  vec3 n0=noise3(p*.25);
  vec2 warp=.14*vec2(v.y,n0.x)+.035*vec2(n0.y,n0.z);
  float radius=3.05+1.56*(v.x-.5)+.4*(n0.y-.5)+sq(1.-finish)*35.;
  float edge=radius-radial;
  if(finish>0.&&edge<0.)discard;
  vec3 sand=texture2D(grains,p*.39+v.xy*.02).rgb*2.-1.;
  vec3 g=texture2D(grains,p.yx*1.21).rgb*2.-1.;
  vec2 sp=p*.19+tm*vec2(.008,-.05)+warp*.28;
  vec3 swell0=normalTex(sp*.55);
  vec3 swell1=normalTex(sp*1.7+vec2(tm*.023,-tm*.035)+swell0.xy*.004);
  float shore=.48+.57*sin(tm*1.3+p.x*.46)+v.b*.7+n0.y*.15+.14*swell0.b+.041*swell1.b;
  shore-=1.8*smoothstep(11.,22.,tm);
  float erosion=mix(p.y-shore,edge-.33,finish);
  float sea=1.-smoothstep(-.12,.085,erosion);
  float wet=1.-smoothstep(1.56,4.96,erosion+v.x*.72);
  wet=mix(wet,.28+.71*(1.-smoothstep(.18,1.33,edge)),finish);
  vec2 granular=sand.rg*.8+g.rg*.41;
  vec2 annulus=vec2(0.);
  float ring=length(p);
  annulus=normalize(p+.0001)*cos(ring*42.-tm*7.)*.028*exp(-ring*2.);
  vec2 ripples=vec2(.083,.135)*(swell0.xy*.83+swell1.xy*.53);
  float stepNumber=floor((p.y-.16)/.53);
  float side=mod(stepNumber,2.)*2.-1.;
  vec2 fuv=vec2(p.x-.132*side-.038*p.y,p.y-.44-stepNumber*.53);
  fuv.x+=fuv.y*.137*side;
  fuv+=n0.xy*.009;
  float footprint=length(fuv*vec2(17.4+4.6*sin(fuv.y*31.+1.),7.28));
  float packed=(1.-smoothstep(.81,1.17,footprint))*smoothstep(.15,.77,p.y)*(1.-.87*sea);
  float ridge=(1.-smoothstep(.06,.42,abs(footprint-1.04)))*smoothstep(.15,.8,p.y)*(1.-.68*sea);
  granular+=normalize(fuv+.0001)*ridge*.89;
  vec2 slope=mix(granular*(.127-.082*wet),ripples+annulus,sea);
  slope+=swell1.xy*.014*wet;
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  vec3 ref=reflect(-eye,n);
  vec3 reflDir=vec3(ref.x,abs(ref.y),ref.z);
  float f=.026+.974*p5(1.-sat(dot(eye,n)));
  vec3 reflected=skyAt(reflDir,2.2+1.31*(1.-sea));
  float sunDist=length(reflDir-sun);
  vec3 base=vec3(.168,.105,.074)*(.46+.5*v.r+n0.g*.32+.82*granular.y);
  base*=1.-packed*.56+.27*ridge;
  float sandPatch=smoothstep(.18,.72,n0.b+.04*swell0.z);
  float sheen=sat((.31+.63*wet)*(.79+.29*sandPatch));
  vec3 dry=base*(1.21-.57*wet)*(.72-.53*sh);
  dry+=vec3(.18,.083,.034)*sat(.2+.68*dot(n,sun))*(1.-sh);
  vec3 foam=texture2D(lightmap,p*.56+warp*.28+tm*vec2(.008,-.013)).rgb;
  float border=abs(erosion+.21+.097*foam.g+.116*swell1.r);
  float foamMask=1.-smoothstep(0.,.36+.36*v.g,border);
  foamMask=foamMask*(.17+.83*foam.g+.52*foam.b)+max(.0,foam.g*.83-.22)*exp(-abs(erosion)*1.3);
  float white=smoothstep(.18,.64,foamMask+.09*swell0.z);
  float ca=caustics(p+vec2(0.,tm*.18),tm);
  vec2 coord=gl_FragCoord.xy/size;
  vec4 img=texture2D(mirror,coord+vec2(.46,.69)*slope*sat(radial*1.5));
  vec3 golden=vec3(2.36,1.28,.47)*exp(-sunDist*25.)*wet;
  vec3 L=mix(dry,reflected*(.12+.71*f)+golden,wet*.82+.09*sea);
  L*=1.-.52*sh;
  L=mix(L,img.rgb*.56+.02,wet*img.a*.92);
  if(up>0.){
    float p0=1.-smoothstep(.0,.64,sunDist);
    vec3 cool=vec3(.007,.033,.052)*(.91+v.r*.7)+vec3(.018,.06,.063)*wet*sea;
    vec3 water=vec3(.009,.091,.114)*(.65+.88*v.b+.34*swell0.z+f*.48);
    water+=vec3(2.1,1.47,.53)*pow(p0,4.);
    vec3 lit=mix(cool,water,wet*sheen);
    lit+=base*vec3(.77,1.,.84)*(.3+.77*sandPatch)*(1.-.73*sea);
    lit+=vec3(.107,.264,.21)*ca*(.36+.64*v.g);
    lit+=vec3(.31,.129,.032)*exp(-abs(p.x*.36))*(1.-.64*sea)*smoothstep(.2,.97,finish);
    lit*=1.-finish*(.17+.083*pow(sat(1.-edge),2.));
    lit+=finish*vec3(.27,.43,.24)*caustics(p*.67,tm)*.94;
    lit*=1.-.69*sh;
    lit=mix(lit,img.rgb*.4+.011,wet*img.a*.89);
    L=mix(L,lit,up);
  }
  L+=mix(vec3(1.,.67,.42),vec3(.31,.66,.69),up)*white*(.49+.44*sand.x)*(1.-sh*.7);
  L*=1.-.68*exp(-ring*6.);
  L*=1.-packed*.31+ridge*.19;
  L+=vec3(.073,.043,.024)*swell0.x*granular.y*wet;
  float shine=step(.47,granular.y+.1*n0.g)*step(.82,n0.b+.14*v.b);
  L+=vec3(1.,.75,.52)*shine*(.41+.58*wet);
  L=mix(L,vec3(.14,.27,.29),sat((dist-10.)*.013)*.45);
  gl_FragColor=vec4(max(L,.0),1.);
}`
export function beach(u){
  const g=new T.PlaneGeometry(1200,1200,4,4)
  const m=new T.Mesh(g,material(u,landV,landF,{side:T.DoubleSide}))
  m.frustumCulled=false
  m.renderOrder=-20
  return m
}

// A single watertight profile per garment, gathered at wrists, waist and hems.
function tailor(){
  const xyz=[],kinds=[],indices=[],detail=[]
  const random=seed(33917)
  function profile(kind,rings,n=32){
    const offset=xyz.length/3
    for(let j=0;j<rings.length;j++){
      const [y,x,z,rx,rz,pleat=.02,slant=0]=rings[j]
      for(let i=0;i<n;i++){
        const a=i*Math.PI*2/n
        const folds=1+pleat*(.62*Math.sin(a*7+y*3)+.35*Math.sin(a*13-y*6)+.38*Math.sin(a*3+y*4)+.13*Math.sin(a*21-y))
        xyz.push(x+Math.cos(a)*rx*folds,y+slant*Math.cos(a)+pleat*.014*Math.sin(a*6),z+Math.sin(a)*rz*folds)
        kinds.push(kind); detail.push(a,y)
        if(j){
          const k=offset+n*j+i,l=offset+n*j+(i+1)%n
          indices.push(k-n,k,l,l,l-n,k-n)
        }
      }
    }
  }
  for(const side of [-1,1]){
    const s=side
    profile(0,[
      [.013,s*.149,-.039,.067,.117],[.049,s*.15,-.048,.069,.128],[.078,s*.146,-.027,.065,.101],[.131,s*.144,.006,.059,.064],[.17,s*.142,.002,.065,.071,.076],
      [.208,s*.139,.008,.059,.067,.057],[.22,s*.14,.003,.069,.073,.067],[.36,s*.129,0,.069,.078,.054],[.419,s*.121,-.009,.066,.071,.064],[.449,s*.119,-.018,.067,.068],
      [.48,s*.116,-.014,.073,.072,.032],[.57,s*.104,-.013,.081,.085,.035],[.68,s*.105,-.008,.095,.094,.056],[.75,s*.095,-.006,.099,.106],[.891,s*.082,.003,.101,.113],[.92,s*.08,0,.076,.074]
    ])
    const x=.263*s
    profile(2,[
      [.719,x+.022*s,.011,.014,.025],[.758,x+.027*s,.008,.026,.041],[.801,x+.028*s,.0,.033,.052],[.862,x+.028*s,-.011,.027,.035],[.93,x+.024*s,.004,.03,.041]
    ])
    profile(1,[
      [.846,s*.289,-.018,.044,.051],[.88,s*.29,-.008,.05,.054,.13],[.89,s*.289,-.006,.047,.054,.064],
      [.96,s*.289,-.001,.058,.062,.068],[1.031,s*.282,.01,.063,.067,.07],[1.081,s*.277,.025,.056,.067,.055],
      [1.096,s*.275,.031,.069,.074,.07],[1.12,s*.273,.034,.062,.07,.065],[1.19,s*.257,.014,.064,.075,.04],
      [1.289,s*.234,.001,.072,.086,.053],[1.36,s*.215,.0,.077,.092,.049],[1.404,s*.19,.0,.069,.077,.022],[1.442,s*.158,.001,.026,.044]
    ])
  }
  profile(1,[
    [.71,-.012,.044,.223,.165,.124,-.018],[.724,-.01,.044,.225,.168,.113,-.015],[.77,-.007,.04,.219,.166,.097,-.013],
    [.816,-.008,.031,.215,.15,.08,-.009],[.894,-.005,.021,.202,.144,.066,-.008],[.952,0,.014,.19,.129,.061],
    [1.001,0,.009,.181,.122,.05],[1.041,0,.007,.181,.122,.073],[1.07,0,.012,.172,.113,.073],[1.17,0,.011,.188,.117,.064],
    [1.25,0,.005,.211,.129,.037],[1.317,0,.003,.23,.13,.041],[1.364,0,.0,.235,.129,.027],[1.409,0,.005,.215,.115,.027],
    [1.451,0,.004,.14,.092],[1.478,0,.0,.099,.083],[1.49,0,.0,.078,.075]
  ],52)
  profile(2,[[1.379,0,0,.08,.064],[1.5,0,.0,.062,.063],[1.57,0,-.015,.06,.067]])
  profile(2,[[1.519,0,-.045,.045,.053],[1.551,0,-.033,.071,.079],[1.593,.002,-.02,.083,.096],[1.624,0,-.014,.086,.099],[1.681,0,-.003,.09,.098],[1.733,0,.002,.076,.082],[1.755,0,.005,.03,.051]])
  profile(3,[[1.58,0,.031,.073,.069,.055],[1.64,.002,.009,.094,.102,.055],[1.694,-.004,-.008,.102,.106,.082],[1.738,-.01,.0,.093,.095,.084],[1.772,-.009,-.002,.069,.072,.101],[1.786,-.006,.006,.019,.027,.08],[1.79,0,0,.001,.001]])
  profile(4,[[1.369,0,.069,.125,.079,.06,.018],[1.414,0,.033,.144,.117,.082,.013],[1.465,0,.015,.132,.118,.092,-.009],[1.499,0,.003,.109,.09,.071,-.02],[1.519,0,.005,.098,.086,.07,-.009],[1.53,0,.004,.078,.07,.06]])
  // Free edge of the scarf carries its own deformation parameter.
  for(let h=0;h<2;h++){
    const o=xyz.length/3
    for(let i=0;i<35;i++){
      const q=i/34
      for(let j=0;j<4;j++){
        const b=j/3
        xyz.push(-.058-q*(h?.454:.63)+.009*b,1.464-.109*q-.024*h-.048*b,.08+.184*q+b*.053+.012*h)
        kinds.push(5+h);detail.push(q,b)
        if(i&&j){
          const a=o+4*i+j
          indices.push(a-5,a-4,a,a,a-1,a-5)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('kind',new T.Float32BufferAttribute(kinds,1))
  g.setAttribute('detail',new T.Float32BufferAttribute(detail,2));g.setIndex(indices);g.computeVertexNormals()
  return g
}
const humanV=`
attribute float kind;
attribute vec2 detail;
varying vec3 P,NN;
varying float tag;
varying vec2 dt;
void main(){
  vec3 x=position;
  float sway=.007*sin(tm*1.67)+.003*cos(tm*2.8);
  x.x+=sway*x.y*x.y*.5;
  if(kind>1.5&&kind<3.5&&x.y>1.49){
    float tiltY=.19*smoothstep(15.,24.,tm)+.03*cos(tm*1.16);
    vec2 head=x.yz-vec2(1.504,.018);
    x.yz=mat2(cos(tiltY),sin(tiltY),-sin(tiltY),cos(tiltY))*head+vec2(1.504,.018);
  }
  if(kind>.5&&kind<1.5){
    float tail=1.-smoothstep(.68,1.04,x.y);
    float wave=sin(27.*x.x+5.*tm+x.z*19.);
    x.z+=tail*(.02*wave+.012*sin(tm*7.53+13.*x.x));
    x.x+=tail*(-.016+.012*cos(tm*4.43+7.*x.z));
    x.y+=tail*(.022*sin(x.x*15.+5.*tm)+.009*wave)+.004*sin(tm*1.49);
  }
  if(kind>4.5){
    float v=detail.x;
    x.y+=v*(.056*sin(8.6*v-6.2*tm+kind)+.036*cos(3.1*v-3.4*tm+kind)+.03*detail.y);
    x.z+=v*(.04*sin(v*9.-4.*tm)+.016*cos(v*22.-8.*tm+detail.y));
  }
  P=(modelMatrix*vec4(x,1.)).xyz;
  NN=normalize(mat3(modelMatrix)*normal);
  tag=kind;dt=detail;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const humanF=`
uniform float shadowOnly;
varying vec3 P,NN;
varying float tag;
varying vec2 dt;
void main(){
  if(shadowOnly>.5){gl_FragColor=vec4(vec3(gl_FragCoord.z),1.);return;}
  vec3 n=normalize(NN);
  vec3 v=normalize(cameraPosition-P);
  if(tag>=4.5)n=normalize(cross(dFdx(P),dFdy(P)));
  float up=smoothstep(.02,.68,rise);
  vec3 sunColor=mix(vec3(1.57,.76,.39),vec3(.37,.93,1.05),up);
  vec3 cloth=tag<.5?vec3(.015,.018,.024):vec3(.022,.026,.033);
  if(tag>1.5)cloth=tag<2.5?vec3(.11,.049,.031):vec3(.019,.013,.012);
  if(tag>3.5)cloth=vec3(.22,.034,.017);
  float rim=power(1.-abs(dot(n,v)),3.4);
  float l=sat(dot(n,sun)+.14);
  float ka=.22+.15*n.y;
  float cc=caustics(P.xy*2.,tm);
  vec3 col=cloth*(ka+sunColor*(.95*l+.21*up*cc));
  col+=sunColor*(.082+.59*l)*rim*(.31+.42*l);
  if(tag>4.5)col+=vec3(.31,.035,.008)*(.5+.4*sin(dt.x*9.-tm*4.));
  gl_FragColor=vec4(col,1.);
}`
export function walker(u){
  return new T.Mesh(tailor(),material(u,humanV,humanF,{side:T.DoubleSide}))
}
