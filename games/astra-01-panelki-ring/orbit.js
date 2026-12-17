import * as T from 'three'
import {R,W,PI,TAU,V,dice,at,material,mesh,cloud,buf,one,Batch,batchVS,rot} from './core.js'

const skyVS=`
varying vec3 ray;
void main(){
  ray=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.)*mat3(viewMatrix);
  gl_Position=vec4(position.xy,1.,1.);
}
`
const skyFS=`
varying vec3 ray;
float mist(vec2 a){
  return texture2D(nv,a).b*.42+texture2D(nv,a*2.37+.569).b*.31+
    texture2D(nv,a*6.17+.373).b*.18+texture2D(nv,a*11.81+.616).b*.09;
}
vec3 heavens(vec3 dir){
 vec3 rd=vec3(dir.x,dir.y*cos(spin)+dir.z*sin(spin),dir.z*cos(spin)-dir.y*sin(spin));
 vec3 col=vec3(.00175,.0024,.00396);
 vec2 milky=vec2(dot(rd,vec3(-.772,.385,-.519)),dot(rd,vec3(.466,.875,-.131)));
 float cloud=mist(milky*.95+.23);
 float dust=mist(milky*2.-.27);
 float s=milky.y+cloud*.43-.36;
 float thick=exp(-abs(s)*6.2)*pow(sat(cloud+.28),3.1);
 float lane=exp(-abs(s+dust*.24-.14)*34.);
 col+=vec3(.028,.042,.076)*thick*(1.-lane*.77)*(.65+1.1*dust);
 col+=vec3(.034,.01,.006)*exp(-abs(s+.08)*15.)*dust*dust;
 float sd=distance(dir,sunDir);
 vec2 radial=normalize(dir.xy-sunDir.xy);
 float cor=texture2D(nv,radial*.174+vec2(.371,time*.00093)).a;
 float plasma=texture2D(nv,(dir.xy-sunDir.xy)*8.16+vec2(.651,time*.0017)).b;
 float limb=smoothstep(.014,.024,sd);
 col+=vec3(.73,.024,.003)*(.00053/(.00049+sd*sd)+.16*exp(-sd*5.8));
 col+=vec3(.95,.048,.004)*exp(-sd*42.)*(1.6+1.35*cor);
 col+=vec3(1.5,.168,.018)*exp(-abs(sd-.023-.003*cor)*171.)*(.39+cor+plasma);
 col+=vec3(3.2,.84,.29)*(1.-smoothstep(.0219,.0238,sd))*(1.2-.36*limb)*(.28+.937*plasma);
 return col;
}
void main(){
 vec3 dir=normalize(ray);
 vec3 fog=fogLight*(.82+texture2D(nv,dir.xy*.56+time*.001).b*.3);
 float open=smoothstep(16.2,33.,time);
 vec3 sky=heavens(dir);
 gl_FragColor=vec4(mix(fog,sky,open),1.);
}
`
function spaceSky(scene){
 mesh(scene,new T.PlaneGeometry(2,2),material(skyVS,skyFS,{depthWrite:false}),99)
 const rnd=dice(197),p=[],data=[]
 for(let i=0;i<87000;i++){
   let a=TAU*rnd(),r=rnd(-1,1),b=Math.sqrt(1-r*r)
   p.push(b*Math.cos(a),r,b*Math.sin(a));data.push(rnd(),rnd(),Math.pow(rnd(),13))
 }
 let g=new T.BufferGeometry();g.setAttribute('position',buf(p));g.setAttribute('star',buf(data))
 let mat=material(`
 attribute vec3 star;
 varying vec3 emission;
 void main(){
  vec3 v=vec3(position.x,position.y*cos(spin)-position.z*sin(spin),position.z*cos(spin)+position.y*sin(spin));
  vec4 c=projectionMatrix*vec4(mat3(viewMatrix)*v,1.);
  c.z=c.w*.9999999;gl_Position=c;
  float band=exp(-abs(dot(position,vec3(.466,.875,-.131))-.116)*9.);
  float amp=(.017+star.z*.78)*(.55+star.x)*(.81+.86*band);
  emission=smoothstep(22.,35.,time)*mix(vec3(.55,.7,1.),vec3(1.,.79,.64),star.y)*amp;
  gl_PointSize=clamp((1.16+star.z*2.32)*resolution.y/870.,1.,5.);
 }
 `,`
 varying vec3 emission;
 void main(){
  vec2 q=gl_PointCoord-.5;
  gl_FragColor=vec4(emission*exp(-dot(q,q)*18.),1.);
 }
 `,{transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 let o=cloud(scene,g,mat,1)
 return t=>o.visible=t>22
}
function strip(x1,x2,r1,r2,segments=620){
 let p=[],uv=[],ind=[],n=[],l=Math.hypot(x1-x2,r1-r2)
 for(let i=0;i<=segments;i++){
   let a=i*TAU/segments
   for(let [x,r,h] of [[x1,r1,0],[x2,r2,l]]){
     p.push(...at(x,r,a).toArray())
     n.push((r1-r2)/l,-(x2-x1)*Math.cos(a)/l,(x2-x1)*Math.sin(a)/l)
     uv.push(a*R,h)
   }
   if(i){let k=i*2;ind.push(k-2,k,k-1,k,k+1,k-1)}
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',buf(p));g.setAttribute('uv',buf(uv,2));g.setAttribute('normal',buf(n));g.setIndex(ind)
 return g
}
const steel=`
vec3 metal(vec3 base, vec3 n,vec3 p, float rough){
 vec3 v=normalize(cameraPosition-p);
 vec3 l=sunDir;
 vec3 key=normalize(vec3(.57,.8,-.46));
 vec3 fill=vec3(.083,.149,.246)*(.19+.86*sat(dot(n,key)))+vec3(.01,.017,.031);
 float nl=sat(dot(n,l));
 float r2=sq(.22+.6*rough);
 float spec=.13*r2/sq(sq(sat(dot(normalize(l+v),n)))*(r2-1.)+1.);
 float rim=pow(1.-abs(dot(v,n)),3.);
 vec3 c=base*(fill+vec3(.69,.076,.021)*nl);
 c+=vec3(.78,.072,.013)*(spec*.96+rim*.52)*(.26+.74*nl);
 c+=vec3(.119,.178,.267)*pow(sat(dot(normalize(key+v),n)),22.)*(.76+.48*rough);
 c+=textureLod(skyProbe,reflect(-v,n),2.+rough*2.).rgb*base*.053;
 return c;
}
`
const hullVS=`
varying vec3 vP,vN;varying vec2 st;
void main(){
  vP=position;vN=normal;st=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}
`
const hullFS=steel+`
varying vec3 vP,vN;varying vec2 st;
void main(){
 vec3 n=normalize(vN);
 vec2 p=st/vec2(157.,62.);
 float f=rand2(floor(p));
 vec2 a=abs(fract(p)-.5);
 float line=smoothstep(.439,.51,max(a.x,a.y));
 float plate=rand2(floor(p*vec2(5.,2.)));
 float noise=texture2D(nv,st*.00096).b;
 vec3 base=vec3(.64,.69,.78)*(.27+.61*f+.32*plate)*(.56+.78*noise);
 float spine=smoothstep(.42,.475,abs(fract(p.x*.17)-.5));
 float vents=step(.67,f)*smoothstep(.33,.412,abs(fract(p.y*4.)-.5));
 vec3 c=metal(base,n,vP,f)*(.95-.81*line)*(.96-.47*spine-.27*vents);
 c+=vec3(.128,.033,.006)*step(.749,plate)*step(.9,fract(p.y*4.));
 gl_FragColor=vec4(air(c,length(vP-cameraPosition)),1.);
}
`
const structureFS=steel+`
flat varying vec4 vPaint; varying vec3 vP,vN,vPos;
void main(){
  float d=length(vP-cameraPosition);
  vec3 c=vPaint.rgb*vPaint.a;
  if(vPaint.a>9.)c*=.12+.88*pow(.5+.5*cos(time*3.42+vP.x*.002+vP.y*.00065),8.);
  if(vPaint.a<=0.){
    vec3 n=normalize(vN);
    vec2 p=(vP.xy+vP.zy+vP.xz)*.01159;
    float f=rand2(floor(p));
    float tile=rand2(floor(p*3.1));
    vec2 a=abs(fract(p)-.5);
    float edge=1.-.53*smoothstep(.454,.5,max(a.x,a.y));
    vec3 paint=vPaint.rgb*(.63+.37*f+.24*tile);
    c=metal(paint,n,vP,.19+.6*tile)*edge;
    float lamp=exp(-length(vP.yz-vec2(R,0.))*.00284);
    c+=vec3(.37,.086,.008)*lamp*paint;
  }
  gl_FragColor=vec4(air(c,d),1.);
}
`
const iron=0x707b83,light=0xb6b8b5,dark=0x282f38,zinc=0x89929a
function hub(b){
 for(let k of [-1,1]){
   b.rod(V(k*1990,R,0),V(k*1250,R,0),145,dark,-1,'pipe')
   b.rod(V(k*1480,R,0),V(k*1130,R,0),241,light,-1,'pipe')
   b.rod(V(k*1560,R,0),V(k*1500,R,0),179,[1,.227,.035],2.1,'pipe')
   b.rod(V(k*2200,R,0),V(k*1975,R,0),82,iron,-1,'pipe')
   for(let i=0;i<19;i++){
      let a=i*TAU/19,h=at(k*1620,179,a)
      b.frame(h,rot(-a))
      b.box(0,0,0,407,49,16,light,-1)
      b.box(k*166,0,0,66,68,36,iron,-1)
      b.box(k*203,0,0,28,17,15,[.36,.63,1.],3.4)
      b.box(-k*276,-38,0,151,79,46,iron,-1)
      b.box(-k*308,-82,0,75,17,38,light,-1)
      b.frame()
   }
   for(let x=1740;x<2000;x+=71)b.rod(V(k*x,R,0),V(k*(x+24),R,0),171,light,-1,'pipe')
   for(let i=0;i<6;i++){
     const door=k===1&&i===5
     let a=door?-.858:i*TAU/6+.04
     for(let [r0,r1] of (door?[[130,1005],[1680,R]]:[[130,R]])){
       b.rod(at(k*1320,r0,a),at(k*1320,r1,a),23,iron)
       b.rod(at(k*1473,r0,a),at(k*1480,r1,a),28,light)
       b.rod(at(k*1490,r0,a+.02),at(k*1490,r1,a+.003),7,dark)
     }
     for(let r=246;r<R;r+=278){
       if(door&&r<1610&&r+278>1050)continue
       let p=at(k*1320,r,a),q=at(k*1460,r+140,a),s=at(k*1320,r+278,a)
       b.rod(p,q,8,light);b.rod(q,s,8,light)
       b.frame(q,rot(-a))
       b.box(0,0,0,78,41,86,iron,-1)
       if(r>3800||r<880)b.box(42*k,0,0,12,16,17,[.26,.59,1.],1.32)
       b.frame()
     }
   }
 }
 b.rod(V(-1250,R,0),V(1250,R,0),38,[1,.176,.019],3.51,'pipe')
 for(let x=-1120;x<1121;x+=140)b.rod(V(x-8,R,0),V(x+8,R,0),54,iron,-1,'pipe')
}
function trim(b){
 let rnd=dice(918)
 for(let k=0;k<176;k++){
   let a=k*TAU/176,q=rot(-a),c=at(0,R+350,a)
   b.frame(c,q)
   b.box(0,-49,0,2846,115,k%6===0?71:19,k%4?iron:dark)
   if(k%4===1){
     b.box(-441,-62,-43,1152,169,59,zinc)
     b.box(416,-55,36,1372,174,46,dark)
     b.box(944,-102,0,193,158,137,light)
   }
   if(k%3===1)b.box(37,-55,-38,857,183,44,light)
   for(let s of [-1,1]){
     let x=s*(W+28)
     b.box(x,130,0,85,328,41,light)
     b.box(x,231,0,98,84,107,iron)
     b.box(x,51,0,95,73,114,dark)
     if(k%4===0){
       b.box(x,34,0,145,261,137,iron)
       b.box(x+s*79,8,0,18,19,27,[1,.024,.005],12)
     }
     b.box(x+s*36,161,-47,27,58,123,iron)
     b.box(x+s*43,301,26,34,44,111,zinc)
     b.box(x-s*51,375,11,94,73,142,iron)
     b.box(x-s*76,415,38,16,8,16,k%5?[1,.42,.084]:[.32,.69,1.],1.92)
     if(k%8===0){
       b.box(x+s*61,156,0,212,369,147,iron)
       b.box(x+s*144,121,0,167,204,152,light)
       b.rod(V(x+s*176,122,0),V(x+s*318,122,0),70,dark,-1,'pipe')
       b.rod(V(x+s*308,122,0),V(x+s*338,122,0),89,light,-1,'pipe')
       b.rod(V(x+s*339,122,0),V(x+s*344,122,0),67,dark,-1,'pipe')
       b.rod(V(x+s*344,122,0),V(x+s*348,122,0),22,[.39,.72,1.],3.61)
       for(let j=0;j<4;j++){
          b.box(x+s*231,33+57*j,73,24,26,15,[.77,.91,1.],1.8)
          b.box(x,0,-174-j*32,436,91,16,iron)
       }
     }
   }
   for(let j=0;j<6;j++){
     b.box(rnd(-1280,1280),-43,rnd(-71,71),rnd(86,218),rnd(54,124),rnd(24,48),rnd()>.4?iron:light)
   }
   if(k%11===0){
     let loc=rnd(-482,482)
     b.box(loc,-87,0,1624,173,137,iron)
     b.box(loc,-211,0,1591,104,83,dark)
     for(let j=-3;j<=3;j++){
       b.box(loc,-206,j*58,1484,202,22,0x415765)
       b.box(loc,-315,j*58,1457,21,19,0x8e9192)
     }
     for(let s of [-1,1]){
        b.box(loc+734*s,-186,0,101,214,457,iron)
        b.box(loc+734*s,-302,0,55,25,42,[1,.046,.006],13)
     }
   }
 }
 b.frame()
}
function collar(b){
 // Aperture follows the camera at x=1424, as it crosses the pressure shell.
 const c=V(W,3822,-1016)
 for(let layer=0;layer<3;layer++){
   let r=336+layer*14
   for(let i=0;i<48;i++){
     let a=TAU*i/48
     function v(j){return V(c.x+layer*74,c.y+r*Math.cos(j),c.z+r*Math.sin(j))}
     b.rod(v(a),v(a+TAU/48),15,dark)
     if(layer===1){
       b.rod(v(a).add(V(-79,0,0)),v(a).add(V(79,0,0)),9,iron)
       if(i%4===0){
         b.frame(v(a),rot(a))
         b.box(0,17,0,201,47,42,iron)
         b.box(92,17,0,51,59,59,zinc)
         b.box(121,19,0,7,13,22,[.39,.64,1.],2.36)
         b.frame()
       }
     }
     if(i%3===0)b.rod(v(a).add(V(2,-17*Math.cos(a),-17*Math.sin(a))),v(a+.065).add(V(2,-17*Math.cos(a),-17*Math.sin(a))),2.86,[1,.34,.06],3)
   }
 }
 for(let end of [-1,1]){
   const a=-.858,r=1340+end*351
   b.frame(at(W+29,r,a),rot(-a))
   b.box(0,0,0,193,54,168,iron)
   b.box(106,-end*22,0,66,83,123,dark)
   b.box(138,-end*45,0,26,32,131,zinc)
   b.box(157,-end*45,0,17,8,88,[.78,.216,.053],2.16)
   b.frame()
 }
}
function membrane(group){
 const g=new T.CircleGeometry(334,72)
 g.rotateY(PI/2);g.translate(W+84,3822,-1016)
 const mat=material(`
 varying vec2 st;varying vec3 wp;
 void main(){
  wp=position;st=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 }
 `,`
 varying vec2 st;varying vec3 wp;
 void main(){
   vec3 v=normalize(cameraPosition-wp);
   vec3 probe=textureLod(skyProbe,reflect(-v,vec3(1.,0.,0.)),1.2).rgb;
   float r=length(st-.5)*2.;
   float film=texture2D(nv,st*vec2(.69,.14)).b;
   float frost=smoothstep(.69,.97,r)*(.2+.8*film);
   float lip=1.-smoothstep(.002,.014,abs(r-.916));
   float seam=1.-smoothstep(.00054,.002,abs(st.x-.5));
   float shade=.32*smoothstep(0.,127.,cameraPosition.x-wp.x);
   vec3 c=probe*.28+vec3(.059,.144,.23)*(.31+frost)+vec3(.61,.216,.07)*lip;
   gl_FragColor=vec4(c,shade*(.26+frost+.39*lip+.63*seam));
 }
 `,{depthWrite:false,transparent:true,side:T.DoubleSide})
 return mesh(group,g,mat,8)
}
export function orbit(scene){
 const view=spaceSky(scene)
 let group=new T.Group();scene.add(group)
 const hull=material(hullVS,hullFS,{side:T.DoubleSide})
 for(let a of [[-W,W,R+367,R+367],[W,W,R+367,R-24],[-W,-W,R-24,R+367]])
   mesh(group,strip(...a),hull,6)
 const b=new Batch()
 hub(b);trim(b);collar(b);membrane(group)
 b.finish(group,material(batchVS,structureFS,{defines:{ORBIT:1}}),7)
 return t=>{group.visible=t>15;view(t)}
}
