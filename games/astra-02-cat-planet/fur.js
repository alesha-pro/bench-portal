import * as T from 'three';
import {V,seeds,mix,clamp,ss,sin,cos,abs,max,min,exp,PI,TAU,atan2,sqrt} from './shapes.js';
import {timeGL,atmosphere} from './light.js';

const strand=`
attribute vec4 root,normalH,pack;
uniform float pitchPx,flick;
uniform sampler2D coat;
uniform int kind;
varying vec4 pigment;
varying vec3 spec;
varying vec2 along;
varying float key;
`;
const forestV=timeGL+strand+`
void main(){
 float s=root.w,h=position.y,side=position.x;
 vec3 n=normalH.xyz;
 vec2 uv=pack.xy;
 vec3 w=breathing(root.xyz);
 vec3 eye=cameraPosition-w;float range=length(eye);vec3 v=eye/range;
 float macro=ss(19.89,15.21,now);
 float elevation=ss(19.32,16.54,now);
 n=normalize(mix(n,vec3(0.,0.,1.),.807*macro));
 float wave=sin(17.4*w.x+21.3*w.y-now*2.096+.7*sin(w.y*9.3));
 float gust=wave*.106+.078*sin(41.*w.x-now*3.33+12.*w.y)+.031*pulse();
 vec3 guide=comb(uv,w,n,0);
 vec3 spread=normalize(cross(n,guide));
 vec3 offset=guide*(.132+.233*h+.085*s)+spread*(.108*(s-.51)+gust*h+.207);
 offset=mix(offset,vec3(-.111-.132*h,-.148-.178*h+gust*(.37+.51*h)+.103*(s-.5),0.),macro);
 float wind=sin(11.*s+41.*w.y-16.*w.x+now*2.05);
 float len=normalH.w*elevation*mix(.69,1.,macro);
 vec3 dir=n+offset+spread*(.041*wind*h);
 vec3 pt=w+(dir*h-.022*n)*len;
 vec3 facing=normalize(cross(dir,v));
 float width=pack.w*mix(.114,1.,macro)*elevation;
 float radius=width*(1.-.847*h)*(.84+.16*sin(11.*s+5.17*h));
 pt+=side*facing*radius;
 float grain=fract(131.217*s);
 float visible=ss(pack.z-.014,pack.z+.013,h*len);
 float lit=ss(.41,.978,h)*(.119+.89*visible);
 vec3 under=mix(vec3(.0028,.0041,.016),vec3(.015,.012,.026),s);
 float tilt=dot(normalize(dir+offset*h),normalize(v+sun+vec3(0.,0.,.01)));
 float shine=pow(max(0.,1.-tilt*tilt),14.);
 vec3 canopy=vec3(.159,.069,.024)*(.21+.94*s);
 vec3 warm=vec3(1.39,.579,.142);
 vec3 coatC=textureLod(coat,uv,1.61).rgb;
 vec3 base=mix(.31*coatC,under+canopy*lit*.39,macro);
 float cs=sat(dot(-v,sun)),phase=.074+.926*pow(cs,23.);
 vec3 flame=warm*lit*(.388+.888*grain)*(.281+.719*phase);
 vec3 color=base*(.39+.61*h)+flame*(.087+.316*shine+.23*phase)*macro;
 float dz=pt.z-1.314-.042*pulse();
 float highFog=exp(-clamp((dz+.061*sin(19.*w.x+5.*w.y))*13.,-1.22,1.84));
 float farFog=ss(1.14,1.99,range)*ss(.69,1.,air);
 float k=1.-exp(-range*range*(.312+1.06*highFog)*(.079+.921*air));
 k=max(k,farFog);
 vec3 haze=mix(vec3(.064,.079,.152),vec3(.321,.149,.096),ss(.061,.369,dz+range*.16));
 haze+=vec3(.921,.417,.131)*(.08+.92*phase)*(.32+.61*ss(.04,.36,dz+range*.17));
 haze=mix(haze,vec3(.81,.318,.145)+vec3(1.75,.939,.364)*pow(cs,22.),farFog);
 pigment=vec4(mix(color,haze,k),macro);
 spec=flame*(1.-k)*macro*(.438+.924*shine);
 along=vec2(side,h);key=s;
 gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
}`;
const forestF=`
uniform float now;
varying vec4 pigment;
varying vec3 spec;
varying vec2 along;
varying float key;
void main(){
 float x=abs(along.x),y=along.y;
 float q=y*(15.7+key*17.1)-.561*x+.216*sin(y*41.21+17.1*key)+key*117.;
 float twig=sin(6.28318*q)*.213+.118*sin(q*17.6+key*51.)+.631;
 float width=mix(.739,twig,pigment.a*smoothstep(.056,.27,y));
 width=mix(.243,width,smoothstep(.019,.26,y+key*.087));
 if(x>width)discard;
 float lit=smoothstep(.16,.73,x);
 vec3 c=pigment.rgb+spec*lit*.93;
 gl_FragColor=vec4(c,1.-smoothstep(15.43,18.76,now));
}`;
const guardV=timeGL+strand+`
attribute vec3 tangentU;
void main(){
 float s=root.w,h=position.y;
 vec3 p=root.xyz,n=normalH.xyz;
 vec2 uv=pack.xy;
 float len=normalH.w;
 vec3 guide=comb(uv,p,n,kind);
 if(kind==2||kind==7)guide=normalize(tangentU+.327*guide);
 if(kind==3){
  float a=flick*ss(.06,.96,uv.y)*(p.x>0.?1.:-.27);
  mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
  p.xy=R*(p.xy-vec2(.88*sign(p.x),.63))+vec2(.88*sign(p.x),.63);
  p.z+=a*.48;n.xy=R*n.xy;guide.xy=R*guide.xy;
 }
 bool ear=kind==3;
 vec2 atlas=kind==1?p.xy/3.28+.5:uv;
 float beta=fract(41.173*s+.382);
 float random=fract(912.641*s);
 float reed=fract(715.17*s);
 float light=sqrt(random);
 vec3 flow=normalize(guide+cross(n,guide)*(.51*(beta-.5)+.136*sin(p.x*11.+p.y*8.)+.051*sin(now*1.816+p.y*28.-p.x*13.)));
 float bristle=.249+.369*light+.096*sin(p.x*18.+p.y*27.+2.17*now);
 if(kind==1)bristle*=.796;
 if(ear)bristle=.35+random*.38;
 vec3 dir=flow*(.567+.461*h)+n*bristle;
 vec3 q=p+(dir*h-.014*n)*len;
 vec3 w=(modelMatrix*vec4(q,1.)).xyz;
 if(kind==0)w=breathing(w);
 vec3 v=cameraPosition-w;float distance=length(v);v/=distance;
 vec3 t=normalize(mat3(modelMatrix)*dir),N=normalize(mat3(modelMatrix)*n);
 vec3 across=normalize(cross(t,v)+vec3(.0000001));
 float pixel=pitchPx*distance;
 float thickness=mix(.00112,.00193,beta);
 if(kind==1)thickness*=ss(.012,.08,len)*.552+.285;
 float radius=max(thickness,pixel*.488);
 float rim=pow(1.-sat(dot(v,N)),2.11);
 float contour=ss(.05,.84,rim);
 w+=across*position.x*radius*(1.116-.862*h);
 vec3 l=hearth-w;float d=max(.2,length(l));l/=d;
 vec3 K=normalize(vec3(-.548,.696,.492)),B=normalize(vec3(.74,.335,-.61));
 float ns=sat(dot(N,l)*.68+.32),nl=sat(dot(N,K)*.719+.281),nb=sat(dot(N,B)*.61+.39);
 float angle=dot(normalize(t+.086*N),normalize(v+K));
 float kk=pow(max(0.,1.-angle*angle),21.);
 vec3 c=textureLod(coat,atlas,1.31).rgb;
 if(kind==3)c=mix(vec3(.543,.199,.062),vec3(.984,.774,.503),reed*.76);
 if(kind==7)c=mix(c,vec3(.804,.549,.29),.49);
 c=mix(c,vec3(.961,.816,.688),step(.962,reed)*.49);
 vec3 sky=vec3(.082,.099,.282);
 vec3 sunLight=vec3(1.,.559,.272);
 vec3 hue=sky+sunLight*nl*(.59+.21*kk)+vec3(2.41,.921,.21)*ns/(d*d+.214);
 vec3 strandC=c*hue*(.742+.514*random)*(.74+.364*h);
 strandC+=(nb*vec3(1.69,.811,.314)+vec3(.157,.316,.685))*(.16+1.24*reed)*rim;
 strandC+=sunLight*kk*(.071+.113*reed)*nl;
 float alpha=.716*ss(17.2,20.36,now)*ss(-.43,.12,dot(N,v));
 alpha*=clamp(thickness/radius,.36,1.);
 alpha+=.145*contour*ss(16.2,19.28,now);
 if(kind==3)alpha=max(alpha,.217)*ss(16.6,18.82,now)*(.32+.68*ss(.077,.167,abs(uv.x-.5)));
 if(kind==7)alpha*=.723;
 if(kind==1&&abs(p.x)<1.03){
  vec2 e=vec2(abs(p.x)-.556,p.y-.105);
  float open=ss(44.97,47.42,now)*(1.-ss(50.1,52.61,now));
  alpha*=ss(.924,1.11,length(e/vec2(.401,.061+.271*open)));
 }
 pigment=vec4(strandC,alpha);spec=vec3(0.);along=vec2(position.x,h);key=s;
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
const guardF=`varying vec4 pigment;varying vec2 along;
void main(){
 float a=pigment.a*(1.-smoothstep(.291,1.,abs(along.x)))*(.22+.78*smoothstep(.0,.148,along.y))*(1.-smoothstep(.53,1.,along.y));
 gl_FragColor=vec4(pigment.rgb,a);
}`;
function ribbon(count,segments,guard){
 const g=new T.InstancedBufferGeometry(),vs=[],idx=[];
 for(let i=0;i<=segments;i++){
  const k=i*2,t=i/segments;
  vs.push(-1,t,0,1,t,0);
  if(i)idx.push(k-2,k-1,k,k,k-1,k+1)
 }
 g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(vs,3));
 for(const key of ['root','normalH','pack'])g.setAttribute(key,new T.InstancedBufferAttribute(new Float32Array(count*4),4));
 if(guard)g.setAttribute('tangentU',new T.InstancedBufferAttribute(new Float32Array(count*3),3));
 g.instanceCount=count;return g;
}
function sampler(g){
 const [n,m]=g.userData.grid,positions=g.attributes.position.array,normals=g.attributes.normal.array;
 const p=V(),dir=V(),t=V();
 return function get(u,v){
  u*=n;v*=m;
  const x=min(n-1,u|0),y=min(m-1,v|0),i=(x+y*(n+1))*3,j=i+(n+1)*3;
  u-=x;v-=y;
  const a=(1-u)*(1-v),b=u*(1-v),c=(1-u)*v,d=u*v;
  const bilerp=(arr,k)=>a*arr[i+k]+b*arr[i+3+k]+c*arr[j+k]+d*arr[j+3+k];
  p.set(bilerp(positions,0),bilerp(positions,1),bilerp(positions,2));
  dir.set(bilerp(normals,0),bilerp(normals,1),bilerp(normals,2)).normalize();
  t.set(positions[i+3]-positions[i],positions[i+4]-positions[i+1],positions[i+5]-positions[i+2]).normalize();
  return [p,dir,t]
 }
}
export function groom(actor,shader,quality){
 const low=quality==='low',ultra=quality==='ultra',rng=seeds(982451653),pitchPx={value:.001};
 const uniform=(k,map)=>({...shader.u,pitchPx,kind:{value:k},coat:{value:map}});
 const forest=new T.Group(),trees=new T.ShaderMaterial({uniforms:uniform(0,shader.maps.mantle),vertexShader:forestV,fragmentShader:forestF,side:T.DoubleSide,forceSinglePass:true});
 actor.body.add(forest);
 const get=sampler(actor.body.geometry);
 const coverage=low?1512:ultra?4528:3120,units=[],rows=28,columns=3;
 // Project all roots onto a 2D strip perpendicular to the dawn key.
 // A max-filtered horizon gives long co-visible shadows over entire ridges.
 const dim=512,horizon=new Float32Array(dim*dim);
 const bin=(x,y)=>clamp(Math.floor((x+2.965)*110),0,511)+dim*clamp(Math.floor((y+.055*x-.506)*169),0,511);
 for(let row=0;row<rows;row++)for(let col=0;col<columns;col++){
  const g=ribbon(coverage,low?3:4,false),A=g.attributes,bounds=new T.Box3();
  for(let j=0;j<coverage;j++){
   const u=.279+(row+rng())/rows*.442;
   const a=-.564+(col+rng())/columns*1.458,v=.5+a/TAU;
   const [p,n]=get(u,v);const r=rng(),s=rng(),a1=rng();
   const clump=.17*sin(p.x*13.+p.y*19.+.65*sin(p.y*18))+.095*sin(p.y*31.-p.x*43.)+.094*sin(29.*p.x+12.*p.y);
   const edge=ss(.721,.673,u)*ss(-.555,-.371,a)*ss(.887,.68,a);
   const canopy=(.047+.016*s+.008*a1)*(.91+clump);
   const len=canopy*(.696+.423*r+.13*s*s)*edge;
   const w=(.00236+.00159*s+.00072*r)*(low?1.31:ultra?.863:1.);
   A.root.setXYZW(j,p.x,p.y,p.z,r);A.normalH.setXYZW(j,n.x,n.y,n.z,len);A.pack.setXYZW(j,u,v,0,w);
   const k=bin(p.x,p.y);horizon[k]=max(horizon[k],p.z+canopy*.544-.024*p.x);bounds.expandByPoint(p)
  }
  g.boundingSphere=bounds.getBoundingSphere(new T.Sphere());g.boundingSphere.radius+=.17;
  const m=new T.Mesh(g,trees);m.renderOrder=7;forest.add(m);units.push(m)
 }
 for(let j=0;j<dim;j++)for(let i=dim-2;i>=0;i--){
  const q=j*dim+i;horizon[q]=max(horizon[q],horizon[q+1]-.00029);
 }
 for(const m of units){
  const a=m.geometry.attributes;
  for(let i=0;i<coverage;i++){
   const x=a.root.getX(i),y=a.root.getY(i),z=a.root.getZ(i),q=bin(x,y);
   const level=(horizon[q]*2+(horizon[q-dim]||0)+(horizon[q+dim]||0))*.25+.024*x;
   a.pack.setZ(i,level-z)
  }
 }
 const guard=[];
 function hairs(owner,k,total){
  const amount=Math.round(total*(low?.419:ultra?1.571:1)),g=ribbon(amount,low?1:2,true),a=g.attributes,read=sampler(owner.geometry);
  for(let i=0;i<amount;i++){
   let u=rng(),v=rng();
   if(k===0){u=.044+.911*u;v=.268+.6*v}
   if(k===1){u=.204+.595*u;v=.054+.87*v}
   if(k===3){u=.214+.568*u;v=.029+.971*v}
   const [p,n,axis]=read(u,v);
   const s=rng(),r=rng(),j=rng();
   let len=(.066+.078*r)*(.866+.274*j);
   if(k===3){
    len*=.48+.92*ss(.52,1.,v);
    if(v>.966)len*=1.44;
    if(v>.16&&abs(u-.5)<.133)len*=.47;
   }else if(k===1){
    len*=.133+.796*ss(.36,1.35,abs(p.x))+.325*ss(.32,1.13,p.y);
    if(abs(p.x)<1.05&&abs(p.y-.11)<.371)len*=.52;
   }else if(k===2)len*=.795;
   else if(k===7)len*=.76;
   a.root.setXYZW(i,p.x,p.y,p.z,s);a.normalH.setXYZW(i,n.x,n.y,n.z,len);a.pack.setXYZW(i,u,v,0,1);a.tangentU.setXYZ(i,axis.x,axis.y,axis.z)
  }
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:uniform(k,owner.material.uniforms.coat.value),vertexShader:guardV,fragmentShader:guardF,
   side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false}));
  m.frustumCulled=false;m.renderOrder=11;owner.add(m);guard.push([m,k]);
 }
 hairs(actor.body,0,103000);hairs(actor.tail,2,47500);hairs(actor.face,1,71600);
 for(const ear of actor.ears)hairs(ear,3,15400);
 for(const paw of actor.paws)hairs(paw,7,3400);
 hairs(actor.ham,7,18100);
 return {update(t,camera,height){
   pitchPx.value=2*Math.tan(.5*camera.fov*PI/180)/height;
   forest.visible=t<18.76;
   trees.transparent=t>15.43;
   for(const [m,k] of guard)m.visible=t>16.2&&(k===1||t<45.1);
  }};
}
