import * as T from './vendor/three.module.js';
import {base} from './timeline.js';
import {shade} from './shadows.js';

export const fall=`
float progress(vec3 p,vec4 home,float clock){
  float ht=clamp(p.y/max(home.z,1.),0.,1.12);
  float birth=20.5+home.w*6.5+min(3.8,length(home.xy-well.xz)*.008);
  return smoothstep(0.,1.,(clock-birth+ht*6.)/13.2);
}
vec3 turn(vec3 p,float a,vec4 home){
  vec3 v=p-well;
  float sg=sign(home.x+.001);
  float r=length(home.xy-well.xz);
  float angle=sg*1.57+home.w*2.1+a*(3.5+home.w);
  vec3 goal=vec3(1.17*cos(angle),.20*cos(angle)+.055*sin(angle),sin(angle))*(40.+38.*home.w);
  v.xz=rot(-a*a*.7)*v.xz;
  v.xy=rot(a*(.56+home.w*.67))*v.xy;
  vec3 bend=mix(v,goal,a*(.72+.28*a));
  bend.y+=sin(PI*a)*(15.+home.w*31.);
  return bend+well;
}
vec3 tide(vec3 centre,vec3 offset,vec4 home,float q,float id){
  vec3 f=turn(centre,q,home);
  vec3 dir=normalize(well-f+vec3(.01));
  vec3 axial=dir*dot(offset,dir);
  vec3 transverse=offset-axial;
  float s=q*q;
  vec3 spread=vec3(sin(id*26.2),cos(id*27.),sin(id*31.44));
  return f+(transverse*pow(1.-q,5.)+axial*(1.+s*2.1))*(1.-smoothstep(.37,.78,q))+spread*sin(PI*q)*q*5.4;
}
`;

const body=`
attribute vec4 A,B,C,Q,E;
varying vec3 wn,wp,localp,tint;
varying vec4 tag, block;
varying vec2 tex;
vec3 xq(vec3 t0){return t0+2.*cross(Q.xyz,cross(Q.xyz,t0)+Q.w*t0);}
void main(){
 vec3 off=xq(position*B.xyz),p=A.xyz+off;
 float k=A.w;
 float l=0.;
 if(E.z>0.){
   float far=smoothstep(245.,355.,length(E.xy-well.xz));
   l=progress(A.xyz,E,phase);
   float advance=progress(p,E,phase);
   if(l>0.||advance>0.){
     float hide=smoothstep(18.,63.,length(turn(A.xyz,l,E)-cameraPosition));
     hide=mix(1.,hide,smoothstep(19.,25.,t));
     float q=mix(l,advance,(1.-far)*.81*hide);
     off*=(1.-far*smoothstep(.04,.28,l))*hide;
     p=tide(A.xyz,off,E,q,hash(A.xz+A.y));
   }
 }else if(E.z<0.){
   float gait=E.w*84.+t*4.1;
   p.x+=.022*cos(gait)*sat(p.y);
   p.y+=.017*sin(gait*2.);
   p.z+=.21*sin(E.w*47.+.45*t);
 }else if(k==3.||k==4.){
   float id=hash(A.xz+A.y);
   l=smoothstep(12.+id*6.,28.+id*2.,phase);
   if(l>0.){
      off.xy=rot(l*13.)*off.xy;off.yz=rot(l*8.2)*off.yz;
      vec3 rise=A.xyz+vec3(sin(id*18.+l*7.)*4.,90.+64.*id,-39.)*sin(l*1.57);
      p=mix(rise,well,l*l)+off*(1.-l);
   }
 }
 wn=xq(normal);wp=p;localp=A.xyz+off;
 tint=C.xyz;tag=vec4(k,B.w,C.w,l);block=E;tex=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
export const air=`
vec3 atmosphereAt(vec3 p, vec3 c){
 float dist=length(cameraPosition-p);
 float height=max(0.,.5*(p.y+cameraPosition.y));
 float street=exp(-height*.045);
 float fog=1.-exp(-dist*(.00245+.0075*street));
 float hot=smoothstep(16.,33.,t);
 vec3 cool=vec3(.024,.056,.102);
 vec3 streetLight=mix(vec3(.073,.017,.059),vec3(.008,.071,.105),smoothstep(-15.,9.,p.x));
 vec3 colour=mix(cool,streetLight,street);
 colour=mix(colour,vec3(.042,.015,.030),hot);
 float side=dot(normalize(well-cameraPosition),normalize(p-cameraPosition));
 colour+=vec3(.036,.086,.134)*pow(max(0.,side),27.)*(1.-hot);
 float disappear=smoothstep(30.,41.,t);
 return mix(c,colour,fog)*(1.-disappear*.96);
}
`;
const fragment=`
uniform sampler2D adsV,adsH,roomAtlas;
uniform samplerCube envLight;
varying vec3 wn,wp,localp,tint;
varying vec4 tag,block;
varying vec2 tex;
vec3 paint(vec3 n,vec3 v,vec3 baseColour,float roughness,float metal){
 vec3 l=normalize(vec3(-.52,.77,-.49)),h=normalize(l+v);
 float nl=max(0.,dot(n,l)),nv=max(.005,dot(n,v)),nh=max(.001,dot(n,h)),hv=max(.001,dot(h,v));
 float a=sq(roughness),a2=a*a,k=sq(roughness+1.)*.125;
 vec3 f0=mix(vec3(.04),baseColour,metal);
 vec3 F=f0+(1.-f0)*pow(1.-hv,5.);
 float D=a2/(PI*sq(nh*nh*(a2-1.)+1.));
 float G=1./(4.*(nv*(1.-k)+k)*(nl*(1.-k)+k));
 vec3 spec=textureLod(envLight,reflect(-v,n),roughness*7.).rgb;
 vec3 diffuse=textureLod(envLight,n,6.).rgb;
 vec3 key=mix(vec3(.29,.57,1.),vec3(1.,.29,.12),smoothstep(14.,31.,t));
 vec3 ibl=spec*(f0+(1.-f0)*pow(1.-nv,5.));
 vec3 c=baseColour*(diffuse*.58+vec3(.091,.157,.236)*max(0.,dot(n,normalize(vec3(1.,.4,.6)))));
 c+=key*nl*(baseColour*(1.-metal)/PI+F*D*G)*1.65+ibl;
 float rim=pow(1.-nv,3.);
 c+=rim*(mix(vec3(.06,.18,.29),vec3(.27,.047,.023),smoothstep(15.,28.,t)))*.65;
 return c;
}
vec3 architecture(vec3 n,vec3 V){
 vec2 P=vec2(dot(localp.xz-block.xy,normalize(vec2(n.z+.000001,-n.x))),localp.y);
 float id=block.w;
 vec2 spacing=vec2(.74+id*.57,1.99+fract(17.*id)*1.14);
 vec2 f=P/spacing;
 vec2 cell=floor(f),a=fract(f);
 float lit=hash(cell+floor(200.*id));
 float floorN=hash(vec2(id*30.,cell.y));
 float continuous=step(.63,id);
 vec2 size=vec2(.37+continuous*.082,.255+.11*fract(id*7.3));
 vec2 aa=min(vec2(.26),.55*fwidth(f)+.007);
 vec2 mask=1.-smoothstep(size-aa,size+aa,abs(a-.5));
 float pane=mask.x*mask.y*step(abs(n.y),.6);
 vec2 room=mod(vec2(floor(lit*67.),floor(32.*floorN+43.*lit)),8.);
 vec2 local=clamp((a-.5)/(size*2.)+.5,0.,1.);
 float interior=textureLod(roomAtlas,(room+local*.90+.05)*.125,clamp(log2(max(.001,length(cameraPosition-wp)*.175)),0.,6.)).r;
 pane*=.39+.84*interior;
 float fogLoss=smoothstep(130.,800.,length(wp-cameraPosition));
 float power=pow(lit,3.1)*(.12+floorN*.88)*(.92+.08*sin(2.*t+lit*35.));
 vec3 ice=mix(vec3(.36,.62,.91),tint,.42);
 vec3 glow=mix(ice,vec3(1.,.52,.24),float(lit>.91)*step(.40,floorN));
 float rib=float(mod(cell.x,6.)<1.)*step(.17,id)*.78;
 float bands=1.-smoothstep(.023,.052,abs(fract(f.y*.25)-.5));
 vec3 ref=reflect(-V,n);
 vec3 glass=textureLod(envLight,ref,2.7).rgb*(.08+.31*pow(1.-max(0.,dot(n,V)),3.));
 vec3 c=vec3(.006,.012,.020)*(1.+lit*.68)+glass*(.21+pane*.53);
 c*=mix(1.,.47,rib);
 c+=pane*(1.-rib)*power*glow*(.72-.44*fogLoss);
 c+=tint*bands*(.054+.64*step(.8,floorN))*step(.34,id);
 float mullion=1.-smoothstep(.021,.054,abs(a.x-.47));
 c*=1.-mullion*.36*step(.44,id);
 c+=vec3(.023,.052,.061)*step(.946,a.y)*step(.43,id);
 c+=vec3(.041,.080,.117)*max(0.,n.y);
 float facing=pow(max(.0,dot(n,normalize(well-wp))),1.6);
 c+=vec3(.31,.115,.047)*smoothstep(17.,29.,t)*facing*(.29+.71*lit);
 return c;
}
void main(){
 float k=floor(tag.x+.5);
 vec3 n=normalize(wn),V=normalize(cameraPosition-wp);
 vec3 c=vec3(.0);
 if(k==1.){
   c=architecture(n,V);
 } else if(k==2.){
   c=tint*tag.z*(.96+.04*sin(t*5.+tag.y));
 } else if(k==3. || k==4.){
   vec2 tiles=k==3.?vec2(8.,4.):vec2(4.,8.);
   float cell=floor(tag.y+.5);
   vec2 uvIndex=vec2(mod(cell,tiles.x),tiles.y-1.-floor(cell/tiles.x));
   vec2 coord=(uvIndex+mix(vec2(.014),vec2(.986),tex))/tiles;
   float light=k==3.?texture(adsV,coord).r:texture(adsH,coord).r;
   light*=.88+.12*cos(tex.y*590.+2.*t);
   float glitch=1.-.69*step(.985,hash(vec2(cell,floor(t*6.))));
   light+=.13*exp(-50.*abs(tex.y-fract(.34*t+cell*.17)))*step(.6,fract(cell*.64));
   c=tint*(.004+tag.z*pow(light,1.8)*glitch);
 } else {
   vec3 surf=tint;
   vec4 dirt=noise4(localp.xz*18.+localp.y*vec2(.19,11.6));
   surf*=.61+.26*dirt.x+.13*dirt.y;
   if(k==5.){
      vec2 p=(tex-.5)*2.;float radius=length(p);
      float fan=step(.13,radius)*step(radius,.83);
      float blade=sin(atan(p.y,p.x)*7.+radius*4.+18.*t);
      surf*=mix(1.,.075+.18*blade+.29*step(.6,sin(137.*radius)),fan);
   }
   if(k==6.)surf*=.50+.37*smoothstep(.12,.45,fract(localp.y*7.2));
   c=paint(n,V,surf,.32+tag.y*.48,.36)*.48;
   if(wp.y<20.&&t<18.)c*=.29+.71*softShade(wp+n*.035);
   c+=surf*mix(vec3(.52,.054,.18),vec3(.02,.38,.67),smoothstep(-1.2,2.,wp.x))*sq(sat(1.-abs(wp.y-3.)*.17));
   c+=tint*tag.z;
   if(k==11.){
      float band=step(.73,cos(92.*tex.y));
      float dark=step(tex.y,.16)+step(.84,tex.y);
      c=mix(vec3(.36,.013,.002),vec3(1.52,.118,.017),sin(tex.y*PI))*(.63+.36*n.y);
      c*=1.-.47*band-.42*dark;
   }
   if(k==7.||k==8.){
     vec3 rim=mix(vec3(.65,.036,.095),vec3(.01,.37,.55),step(0.,wp.x));
     float ridge=pow(1.-abs(dot(n,V)),2.);
     c=.066*c+.36*surf+ridge*rim*(.10+.15*float(k==8.));
     if(k==8.)c+=vec3(.13,.15,.17)*.4*step(.97,abs(sin(tex.x*PI*14.)))*sat(n.y);
   }
 }
 c=mix(c,c*.42+tint*.185,smoothstep(.14,.64,tag.w));
 c*=1.-smoothstep(.51,.86,tag.w);
 c*=1.-smoothstep(29.,37.,t)*.86;
 gl_FragColor=vec4(atmosphereAt(wp,c),1.);
}`;

const zQuat=new T.Quaternion(),euler=new T.Euler(),unitUp=new T.Vector3(0,1,0),dir=new T.Vector3();
export const rgb={pink:[1,.035,.21],red:[1,.055,.014],cyan:[.009,.72,1],blue:[.03,.16,1],amber:[1,.42,.065],lilac:[.53,.045,1],white:[.69,.87,1],warm:[1,.66,.32],teal:[.025,.84,.74],wall:[.12,.18,.234],iron:[.065,.082,.114],black:[.025,.028,.043]};
export const neons=[rgb.cyan,rgb.pink,rgb.amber,rgb.lilac,rgb.white,rgb.red,rgb.teal];
export function matter(scene,u){
 const material=new T.ShaderMaterial({uniforms:u,vertexShader:base+fall+body,fragmentShader:base+air+shade+fragment});
 const shapes={
   box:new T.BoxGeometry(1,1,1),
   block:new T.BoxGeometry(1,1,1),
   far:new T.BoxGeometry(1,1,1),
   glass:new T.BoxGeometry(1,1,1),
   drum:new T.CylinderGeometry(.5,.5,1,12),
   taper:new T.CylinderGeometry(.31,.50,1,9),
   tube:new T.CylinderGeometry(.5,.5,1,6),
   round:new T.SphereGeometry(.5,10,7),
   dome:new T.SphereGeometry(.5,14,5,0,Math.PI*2,0,Math.PI*.42),
   spike:new T.ConeGeometry(.5,1,8),
   panel:new T.PlaneGeometry(1,1)
 };
 const sets={},batches={};let home=null;
 function put(shape,x,y,z,w,h,d,k,col,glow=0,rot=null,arg=0,mass=home){
   const list=sets[shape]??=(Array.from({length:5},()=>[]));
   const q=rot?(rot.w===undefined?zQuat.setFromEuler(euler.set(...rot)):rot):zQuat.identity();
   list[0].push(x,y,z,k);list[1].push(w,h,d,arg);list[2].push(col[0],col[1],col[2],glow);
   list[3].push(q.x,q.y,q.z,q.w);list[4].push(...(mass??[0,0,0,0]));
 }
 function box(...args){put('box',...args);}
 function line(a,b,r,k,col,pow=0,round=false){
   dir.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=dir.length();
   zQuat.setFromUnitVectors(unitUp,dir.normalize());
   put(round?'tube':'box',(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,len,r,k,col,pow,zQuat);
 }
 function board(x,y,z,w,h,rotY,vertical,index,col,pow=2.5){
   const a=[0,rotY,0];
   box(x,y,z,w+.095,h+.095,.18,0,rgb.iron,0,a);
   put('panel',x+.1*Math.sin(rotY),y,z+.1*Math.cos(rotY),w,h,1,vertical?3:4,col,pow,a,index);
 }
 return {put,box,line,board,
   attach(m){home=m},
   finish(){
     for(const [name,passes] of Object.entries(sets)){
       const g=new T.InstancedBufferGeometry().copy(shapes[name]);
       g.instanceCount=passes[0].length/4;
       for(let i=0;i<passes.length;i++)g.setAttribute('ABCQE'[i],new T.InstancedBufferAttribute(new Float32Array(passes[i]),4));
       const mesh=new T.Mesh(g,material);mesh.frustumCulled=false;mesh.name=name;scene.add(mesh);batches[name]=mesh;
       mesh.renderOrder=['block','drum','glass'].includes(name)?3:name==='far'?4:1;
     }
     return batches;
   }
 };
}
