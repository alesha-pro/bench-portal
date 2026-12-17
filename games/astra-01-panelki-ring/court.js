import * as T from 'three'
import {terrain,dress} from './ground.js'
import {architecture,kiosk,garages,span} from './habitat.js'
import { R,W,PI,TAU,V,dice,smooth,clamp,material,mesh,cloud,buf,inst,one,U,Batch,batchVS,batchFS,lampGL,rot,canvasTexture } from './core.js'
const iron=0x38414a, faded=0x8d938d, red=0xab291d, blue=0x1f7786, white=0xe2e6e8
const haloVS=`
attribute vec4 shine;varying vec4 tint;
void main(){
 vec4 p=viewMatrix*vec4(bend(position),1.);
 gl_Position=projectionMatrix*p;
 float dist=length(p.xyz);
 gl_PointSize=clamp(shine.w*resolution.y/max(dist,.1),1.,960.);
 tint=vec4(shine.rgb*fogAmount(dist),dist);
}
`
const haloFS=`
varying vec4 tint;
void main(){
 vec2 uv=(gl_PointCoord-.5)*2.;
 float r=length(uv);
 gl_FragColor=vec4(tint.rgb*(exp(-r*7.)+.22*exp(-r*2.8)+1.3*exp(-r*30.))*(1.-smoothstep(.48,1.,r)),1.);
}
`
function glows(group,lights){
 let g=new T.BufferGeometry();g.setAttribute('position',buf(lights.flatMap(l=>l.slice(0,3))))
 g.setAttribute('shine',buf(lights.flatMap(l=>l.slice(3)),4))
 cloud(group,g,material(haloVS,haloFS,{transparent:true,blending:T.AdditiveBlending,depthWrite:false}),14)
}
function lamp(b,x,z,h,lights,s=1){
 b.post(x+1.52,h/2,z,.115,h,iron,-1)
 b.post(x+1.52,.62,z,.179,1.24,iron,-1)
 b.post(x+1.52,1.24,z,.202,.078,0x768183,-1)
 b.post(x+1.52,1.82,z,.137,.45,0xa8a69d)
 b.post(x+1.52,1.954,z,.14,.106,0x832d1f)
 b.post(x+1.52,h-.28,z,.14,.16,0x788281,-1)
 b.box(x+1.52,h-.974,z,.323,.583,.219,0x525d62,-1)
 b.box(x+1.52,h-.698,z,.383,.122,.306,white,-3)
 b.rod(V(x+1.52,h-.47,z),V(x+.53,h+.18,z),.059,iron,-1)
 b.rod(V(x+.58,h+.18,z),V(x,h+.18,z),.057,iron,-1)
 b.oval(x,h+.15,z,.52,.15,.236,iron,-1)
 b.oval(x,h+.224,z,.5,.11,.216,white,-3)
 b.oval(x,h,z,.375,.115,.19,[1,.48,.18],24*s)
 lights.push([x,h-.15,z,2.7*s,1.11*s,.31*s,9])
}
function rocket(b,x,z){
 b.frame(V(x,0,z))
 b.post(0,3.15,0,.84,.32,red)
 b.post(0,1.75,0,.82,1.99,blue)
 b.post(0,4.4,0,.87,1.89,red,0,'point')
 for(let i=0;i<14;i++){
   let a=TAU*i/14
   b.post(.75*Math.cos(a),3,.75*Math.sin(a),.041,1.1,white)
 }
 for(let k=0;k<4;k++){
   let a=PI*k*.5+.36
   b.rod(V(.69*Math.cos(a),2.25,.69*Math.sin(a)),V(1.52*Math.cos(a),.12,1.52*Math.sin(a)),.126,red)
 }
 b.post(0,2.39,0,.856,.15,white)
 b.post(0,3.5,0,.842,.09,red)
 b.post(0,5.47,0,.05,.52,iron)
 for(let k of [-1,1]){
   b.post(.39*k,1.52,.84,.051,2.39,red)
 }
 for(let i=0;i<7;i++)b.box(0,.56+.284*i,.865,.88,.057,.077,0xe6b94b)
 b.post(0,3.542,0,.871,.076,white,-3)
 b.rod(V(0,1.811,.842),V(0,1.811,.902),.285,white)
 b.rod(V(0,1.811,.894),V(0,1.811,.924),.229,0x1d3342,-2)
 b.box(.096,5.239,0,.388,.24,.037,red)
 b.frame()
}
function swing(b,x,z){
 for(let k of [-1,1]){
   for(let j of [-1,1])b.rod(V(x+2.55*k,.1,z+1.2*j),V(x+2.55*k,3.14,z),.062,red)
   for(let j of [-1,1])b.rod(V(x+1.17*k+.39*j,.82,z),V(x+1.17*k+.39*j,3.12,z),.027,iron)
   b.box(x+1.17*k,.82,z,.91,.153,.52,blue)
   b.oval(x+1.17*k,.92,z,.49,.109,.27,white,-3)
 }
 b.rod(V(x-2.61,3.14,z),V(x+2.61,3.14,z),.071,blue)
}
function tramLine(b,lights){
 const rnd=dice(2359)
 for(let z=25;z>-1487;z-=22.5){
   b.post(19,4.75,z,.125,9.5,iron,-1)
   b.box(19,6.15,z,7.3,.09,.09,iron)
   for(let k of [-1,1]){
     const val=rnd()>.044?rnd(.68,1):.04
     b.rod(V(19,8.32,z),V(19+3*k,9.22,z),.073,iron)
     b.box(19+3*k,9.17,z,.879,.158,.479,[1,.5,.17],11*val)
     lights.push([19+3*k,9,z,1.67*val,.61*val,.147*val,7.1])
     b.box(19+2.3*k,5.83,z-11.25,.032,.032,22.55,iron)
     for(let j of [-1,1]) b.box(19+2.3*k+j*.76,.045,z-11.25,.131,.105,22.51,faded,-1)
     if(z>-255){
       b.box(19+8.31*k,.142,z-11.25,.36,.32,22.52,0xa7aeb5)
       b.box(19+8.31*k,.333,z-11.25,.376,.09,22.51,white,-3)
       b.box(19+2.3*k,6.,z,.07,.379,.104,faded)
       for(let i=0;i<6;i++){
         let zc=z-i*3.75
         b.post(19+k*8.55,.637,zc,.038,1.18,iron,-1)
         b.box(19+k*8.55,1.146,zc-1.875,.077,.082,3.77,iron)
         b.box(19+k*8.55,.772,zc-1.875,.045,.04,3.77,iron)
       }
     }
   }
 }
}
function street(group){
 let g=new T.PlaneGeometry(16.52,1510,1,410)
 g.rotateX(-PI/2);g.translate(19,.032,-717)
 const vs=`
 varying vec3 p,wp;
 void main(){
   p=position;wp=bend(p);gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
 }
 `
 const fs=`
 varying vec3 p,wp;
 void main(){
   vec3 eye=normalize(cameraPosition-wp);
   float d=distance(cameraPosition,wp);
   float sx=p.x-19.;
   vec2 coord=p.xz;
   vec4 rough=texture2D(nv,coord*vec2(.084,.015));
   vec3 normal=normalize(vec3((rough.r-.5)*.21,1.,(rough.g-.5)*.19));
   float x=abs(sx)+.082*(rough.r-.5),z=mod(p.z-2.5+11.25,22.5)-11.25;
   float rails=abs(abs(x-2.3)-.76);
   float track=1.-smoothstep(.03,.43,rails);
   float slush=smoothstep(.11,.94,rough.b)+.32*rough.r;
   float line=1.-smoothstep(.02,.082,abs(x-4.72));
   vec3 albedo=vec3(.134,.177,.215)*(.85+.39*slush);
   albedo=mix(albedo,vec3(.69,.77,.84)*slush,smoothstep(6.2,8.6,x+rough.a));
   albedo*=1.-.42*track;
   albedo+=vec3(.438,.384,.27)*line*step(.449,fract(.128*p.z));
   vec3 l=vec3(3.-x,9.2,-z);
   vec3 li=sodium*(32./(1.+dot(l,l)));
   vec3 c=albedo*(vec3(.091,.161,.275)+li);
   float spec=pow(sat(dot(normal,normalize(eye+normalize(vec3(sign(sx)*l.x,9.2,-z))))),16.);
   c+=li*(.72*spec+.029+.37*track)*slush;
   float dz=p.z-(-73.-(time-14.)*13.6);
   c+=vec3(.316,.018,.003)*exp(-sq((dz-8.)*.51)-sq((sx+2.3)*.57));
   c*=1.-.73*(1.-smoothstep(1.23,1.67,abs(sx+2.3)))*(1.-smoothstep(7.3,7.99,abs(dz)));
   c+=vec3(.294,.133,.022)*smoothstep(95.,592.,d)*rise;
   gl_FragColor=vec4(air(c,d),1.);
 }
 `
 mesh(group,g,material(vs,fs),0)
}
function tram(group,mat){
 const car=new T.Group();group.add(car)
 let b=new Batch()
 b.box(0,1.23,0,2.5,1.61,15,red)
 b.box(0,2.45,0,2.5,1.55,15,faded)
 b.box(0,3.36,0,2.61,.17,15.06,white,-3)
 b.box(0,2.31,7.51,2.18,1.12,.03,[.89,.52,.17],1.02)
 b.box(0,1.579,7.538,2.5,.21,.036,0xede1bf)
 b.box(0,2.29,7.536,.083,1.19,.05,iron)
 b.box(0,1.982,7.552,.396,.49,.031,iron)
 b.box(0,3.058,7.53,.672,.271,.042,[1,.55,.164],1.52)
 b.box(0,.625,7.579,2.424,.169,.151,iron)
 b.box(0,1.06,7.535,.581,.26,.08,0xc0b89e)
 b.box(0,3.561,-3.18,1.414,.393,2.64,faded)
 for(let i=-6;i<5;i++)b.box(0,3.772,-3.12+i*.21,1.235,.027,.107,iron)
 for(let k of [-1,1]){
   b.box(k*.94,.99,7.55,.18,.17,.06,[1,.04,.01],12)
   b.box(k*.94,1.24,7.55,.185,.165,.06,[1,.375,.019],3)
   b.box(k*.817,3.481,0,.068,.094,14.77,iron)
   b.box(k*1.23,1.57,.001,.07,.14,14.97,0xe0d2b7)
   for(let j of [-5,-4,4,5])b.rod(V(1.01*k,.37,j),V(1.141*k,.37,j),.347,iron)
   for(let i=-4;i<5;i++)b.box(k*1.251,2.4,i*1.56,.03,1.13,1.33,[1,.59,.23],1.5)
   b.rod(V(k*.28,3.38,1.14),V(k*.31,4.56,3.3),.071,iron)
   b.rod(V(k*.31,4.56,3.3),V(k*.34,5.82,1.63),.051,iron)
 }
 b.box(0,5.82,1.63,1.71,.08,.14,iron)
 b.finish(car,mat)
 const g=new T.BufferGeometry();g.setAttribute('position',buf(new Float32Array(3*152)))
 const sparks=cloud(car,g,material(`
 varying float power;
 void main(){
   float id=float(gl_VertexID);
   float r=hash(id*.127+.76),v=hash(id+17.),s=hash(id+468.446);
   float age=fract(time*2.85+r);
   vec3 p=vec3((s-.5)*age*2.1,5.829-.92*age*age+age*(v-.3),1.64+age*3.49);
   vec4 q=viewMatrix*vec4(bend((modelMatrix*vec4(p,1.)).xyz),1.);
  power=smoothstep(.08,.78,cos(time*12.+.9*cos(time*8.)))*(1.-age)*(.6+v);
   gl_Position=projectionMatrix*q;
  gl_PointSize=clamp((4.4-age*3.25)*resolution.y*.0014,1.,8.);
 }
 `,`
 varying float power;
 void main(){
   vec2 q=gl_PointCoord-.5;
   gl_FragColor=vec4(vec3(1.39,2.91,4.86)*power*exp(-dot(q,q)*13.),1.);
 }
 `,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),17)
 return t=>{car.position.set(16.7,.06,-73-(t-14)*13.6)}
}
function snow(scene){
 const geo=new T.BufferGeometry()
 const max=1048576
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(max*3),3))
 let vs=`
 varying vec4 tint; varying vec2 flake;
 void main(){
  float id=float(gl_VertexID);
  vec2 seed=vec2(mod(id,1024.),floor(id/1024.));
  vec3 r=vec3(rand2(seed+46.),rand2(seed+712.13),rand2(seed+3.61));
  float s=rand2(seed+106.),N=rand2(seed+51.81),flip=step(.965,N);
  float span=mix(36.,104.,step(94656.,id))+step(387000.,id)*192.;
  vec3 p=span*(r-.5);
  float flow=time*(.53+1.17*s);
  p.y+=mix(-flow,flow*1.29,flip);
  p.x+=sin(flow*1.4+r.y*38.)*.32+flow*(.29+flip*.6);
  p.z+=cos(flow*1.1+r.x*44.)*.37;
  float angle=atan(cameraPosition.z,R-cameraPosition.y);
  float height=R-length(vec2(cameraPosition.z,R-cameraPosition.y));
  vec3 cp=vec3(cameraPosition.x,height,R*angle);
  p=mod(p-cp+.5*span,span)-.5*span;
  float margin=(1.-smoothstep(.29,.49,length(p)/span));
  p+=cp;
  if(id<42.){
   // A handful of flakes escape the apparent fall and slide towards the axis.
   p=vec3(-8.11+6.4*r.x+.05*sin(time*2.8+N*5.)+time*(.51+.71*s),
          .35+2.3*r.y+time*(.49+.61*N),11.25+3.99*r.z);
   margin=1.-smoothstep(2.16,3.52,time);s=.86+1.41*s;N=.92;
  }
  vec3 world=bend(p);
  vec4 mv=viewMatrix*vec4(world,1.);
  gl_Position=projectionMatrix*mv;
  float d=length(mv.xyz),D=resolution.y;
  float bokeh=(1.-smoothstep(.16,3.1,d))*9.;
  float size=(.009+.023*s)*D/(.12+d);
  gl_PointSize=clamp(bokeh+size,1.35,46.);
  float energy=min(1.,size*size)*margin*(1.-.54*smoothstep(.0,6.,d))*smoothstep(.26,.98,d)*smoothstep(-.1,.1,p.y);
  float c=length(vec3(.25,6.25,8.2)-p);
  float beam=smoothstep(.1,.9,(6.25-p.y)/max(.01,c));
  vec3 alb=vec3(.59,.827,1.11)+sodium*min(12.,(.23+beam)*67./(1.+c*c));
  tint=vec4(alb,energy*(1.-smoothstep(17.,27.1,time))*(.523+.54*N));
  flake=vec2((r.x-.5)*.62-.31,1.-smoothstep(.25,2.77,d));
 }
 `
 let fs=`
 varying vec4 tint; varying vec2 flake;
 void main(){
  vec2 q=(gl_PointCoord-.5)*2.;
  q.x=(q.x+q.y*flake.x*(1.-flake.y))*(1.39-.39*flake.y);
  float r=dot(q,q);
  gl_FragColor=vec4(tint.rgb,tint.a*(1.-.6*flake.y)*(1.-smoothstep(.081+.39*flake.y,1.,r)));
 }
 `
 let points=cloud(scene,geo,material(vs,fs,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),18)
 return (t,q)=>{
   points.visible=t<27.1
   let count=q===0?94656:max
   geo.setDrawRange(0,count)
 }
}
export function court(scene){
 let group=new T.Group();scene.add(group)
 terrain(group);street(group)
 let mat=material(batchVS,batchFS)
 const b=new Batch(),lights=[]
 lamp(b,.25,8.2,6.25,lights)
 lamp(b,-7.5,-18,6,lights)
 lamp(b,-14,26,6,lights)
 rocket(b,-6.62,-6.3)
 architecture(group,b,lights);kiosk(group,b,lights);garages(b);dress(group,b)
 swing(b,-1.4,-12.5)
 tramLine(b,lights)
 b.finish(group,mat,0,true);glows(group,lights)
 let move=tram(group,mat),flurries=snow(scene)
 return (t,q)=>{group.visible=t<27;move(t);flurries(t,q)}
}
