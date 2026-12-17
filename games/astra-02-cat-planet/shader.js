import * as T from 'three';
import {V,hearth,tilt} from './shapes.js';
import {assets,softShadows} from './library.js';
import {timeGL,atmosphere,shadowGL,pileGL,lightingGL} from './light.js';
import {eyeGL} from './eye.js';
const vertex=timeGL+`
varying vec3 N,W,P,flow;
varying vec2 U;
uniform int kind;
uniform float flick;
void main(){
 P=position;U=uv;
 vec3 q=position,n=normal;
 if(kind==3){
  float a=flick*ss(.06,.96,U.y)*(P.x>0.?1.:-.27);
  mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
  q.xy=R*(q.xy-vec2(.88*sign(P.x),.63))+vec2(.88*sign(P.x),.63);
  q.z+=a*.48;n.xy=R*n.xy;
 }
 if(kind==5)q.y+=.0053*U.x*U.x*sin(now*7.461+.37*P.x+P.z*9.6)+.01*U.x*U.x*sin(now*2.3+P.z);
 N=normalize(mat3(modelMatrix)*n);
 flow=normalize(mat3(modelMatrix)*(kind==9?q:comb(U,q,n,kind)));
 W=(modelMatrix*vec4(q,1)).xyz;
 if(kind==0)W=breathing(W);
 gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
}`;
const fragment=timeGL+atmosphere+shadowGL+lightingGL+pileGL+eyeGL+`
varying vec3 N,W,P,flow;
varying vec2 U;
uniform vec3 tint;
uniform int kind;
uniform sampler2D coat;
uniform sampler2D grains;
vec3 stellar(vec3 n,vec3 v){
 vec2 q=vec2(atan(n.x,n.z)*.159155,asin(n.y)*.3183);
 vec2 drift=vec2(now*.004,-now*.0037);
 float g=texture2D(vapor,q*1.72+drift).r;
 float spot=texture2D(vapor,q*5.06-drift+g*.073).g;
 float speck=texture2D(vapor,q*13.16+drift+spot*.032).b;
 float s=.46*g+.31*spot+.23*speck;
 float gain=.572+.599*sat(dot(n,v))+.121*pulse();
 vec3 c=mix(vec3(2.81,.32,.025),vec3(8.41,4.11,1.21),ss(.262,.714,s))*gain;
 return c+vec3(4.,1.12,.064)*pow(1.-sat(dot(n,v)),6.);
}
vec3 mineral(vec3 n,vec3 v){
 vec2 p=U*vec2(6.,3.);
 float r=texture2D(vapor,p).g,g=texture2D(vapor,p*4.).b;
 vec3 normal=normalize(n+(texture2D(vapor,U*3.).xyz-.5)*1.13);
 vec3 d=hearth-W;
 float k=sat(dot(normal,normalize(d)));
 float b=pow(1.-sat(dot(n,v)),3.);
 return tint*(.52+r*g)*(vec3(.091,.104,.187)+vec3(.811,.511,.281)*k)+vec3(.085,.162,.331)*b;
}
void main(){
 vec3 n=normalize(N),v=normalize(cameraPosition-W);
 if(kind==6){gl_FragColor=vec4(mist(stellar(n,v),W),1.);return;}
 if(kind==8){gl_FragColor=vec4(mist(mineral(n,v),W),1.);return;}
 if(kind==9){
  vec3 radial=normalize(flow);
  vec3 ln=normalize(mix(N,radial,.616));
  vec3 key=normalize(hearth-W);
  vec3 fleck=texture2D(vapor,P.xz*2.6).rgb;
  vec3 dye=tint*(.64+.54*fleck.r);
  float light=sat(.74*dot(ln,key)+.27);
  float lambert=sat(dot(ln,normalize(vec3(-.37,.826,.418))));
  vec3 c=dye*(vec3(.086,.122,.368)+1.36*lambert+vec3(1.28,.76,.397)*light);
  c+=vec3(.379,.511,.812)*pow(1.-sat(dot(v,radial)),3.97)*(.43+.47*ln.y);
  gl_FragColor=vec4(c,1.);return;
 }
 vec3 t=normalize(flow);
 float nv=sat(dot(n,v)),occ=1.,pileLight=1.;
 vec3 base=tint;
 vec2 uv=U;
 if(kind==1)uv=P.xy/3.28+.5;
 vec3 tuft=texture2D(vapor,uv*7.64).rgb-.5;
 float mask=air>.96?1.:shadow(W,n);
 if(kind==0||kind==1||kind==2||kind==7||kind==10){
  base=texture2D(coat,uv).rgb;
  if(kind==7){
   float value=dot(base,vec3(.35,.6,.05));
   base=mix(mix(base,tint,.146),tint*(.54+.72*value),ss(.115,.47,tint.b));
  }
  if(kind==10){
    base=mix(base,vec3(.938,.777,.54)*(.81+.4*base.g),ss(-.122,-.412,P.x+.107*tuft.r));
    occ=1.-.232*bell((abs(P.y)-.14)/.041)*ss(-.47,-.716,P.x);
  }
  vec2 tangent=vec2(dot(t,v),dot(cross(n,t),v));
  vec2 groom=kind==1?normalize(P.xy+vec2(.001,.061)):vec2(kind==2?1.:-1.,.4*sin(U.y*18.+U.x*14.6));
  pileLight=pileTrace(uv,vec3(tangent,nv),groom,kind==1?13.:19.);
  float fibre=texture2D(grains,uv*vec2(3.6,6.7)).r-.5;
  n=normalize(n+t*((pileLight-.916)*.253+.078*fibre)+.124*tuft);
  t=normalize(t+.62*tuft);
  if(kind==0){
   float underneath=ss(.86,-.88,W.z)*ss(-.41,.89,W.y);
   occ*=1.-.389*underneath;
   float cloud=texture2D(vapor,W.xy*.203+vec2(now*.00154,0)).r;
   occ*=1.-.32*ss(.611,.811,cloud)*ss(.05,1.16,W.z);
  }
  if(kind==1){
   occ*=1.-.351*bell(vec2((abs(P.x)-.542)/.442,(P.y-.104)/.241));
   vec2 pad=vec2(abs(P.x),P.y);
   float spots=bell((pad-vec2(.377,-.463))/vec2(.174,.086));
   vec2 freck=fract((pad+vec2(2.17*pad.y,.28*pad.x))*vec2(10.,16.)+.29*tuft.xy)-.5;
   base*=1.-.638*spots*bell(freck*4.71);
  }
  base*=max(.611,pileLight+.41*tuft.g+.021);
 }else if(kind==3){
  float x=abs(sin((U.x-.5)*6.283185)),h=U.y;
  float open=ss(.18,.65,h)*ss(.996,.814,h)*ss(.83,.626,x+.058*tuft.r)*ss(.012,.391,cos((U.x-.5)*6.283185));
  vec3 color=texture2D(coat,vec2(U.x*.227+.095,h*.57+.32)).rgb;
  float veins=abs(texture2D(vapor,vec2(P.x*.414,P.y*.181)).r-.576);
  vec3 bare=vec3(.94,.228,.146)*(.82+.41*tuft.b-.26*bell(veins*117.));
  base=mix(mix(tint,color,.57),bare,open);
  n=normalize(n+.143*tuft);
  occ=.769+.231*ss(.09,.66,h);
 }else if(kind==4){
  vec3 pores=texture2D(grains,P.xy*1.031).rgb-.5;
  n=normalize(n+.142*tuft+.19*pores);
  base=tint*(.81+.33*tuft.r+.34*pores.r);
 }
 vec3 c=shade(base,W,n,t,v,mask,occ,pileLight);
 if(kind==0&&air>.04){
   float phase=pow(sat(dot(-v,sun)),9.);
   vec3 high=vec3(.381,.164,.063);
   vec3 under=vec3(.049,.062,.138);
   vec3 c0=base*(under+high*ss(1.23,1.44,W.z)+vec3(.36,.14,.05)*phase);
   c=mix(c,c0,.974*air);
 }
 if(kind==3){
  float x=sin((U.x-.5)*6.283185),h=U.y;
  float shell=ss(.19,.57,h)*ss(.993,.76,h)*ss(.945,.45,abs(x))*ss(0.,.48,cos((U.x-.5)*6.283185));
  c+=vec3(.711,.074,.053)*shell*(.234+.56*h)*(.94+.38*tuft.r);
  c+=vec3(1.32,.449,.14)*pow(h,5.)*(.17+.73*(1.-nv));
 }
 if(kind==1)c=eyes(c,P,v,n,W);
 if(kind==4){
  float x=abs(P.x),y=P.y+.361;
  float noseHole=bell(vec2((x-.132)/.039,(y-.005-.571*(x-.132))/.018));
  float comma=bell(vec2((x-.102)/.022,(y+.023)/.028));
  c*=1.-.986*ss(.142,.66,max(noseHole,comma));
  c*=1.-.278*bell(P.x/.013)*ss(.022,-.083,y);
  c+=vec3(.82,.53,.324)*ggx(n,v,normalize(hearth-W),.419)*.61;
 }
 if(kind==5)c=base*(vec3(.58,.49,.415)+vec3(1.,.519,.138)*.92/(.3+distance(W,hearth)));
 c=mist(c,W);
 if((kind==3||kind==1)&&air>.5)c=mix(c,dawn(normalize(W-cameraPosition)),ss(.55,.961,air));
 if(any(isnan(c))||any(isinf(c)))c=max(vec3(.006),base*.21);
 gl_FragColor=vec4(clamp(c,vec3(0.),vec3(24.)),(kind==3||kind==1)?ss(15.44,17.83,now):1.);
}`;
const skyVert=`varying vec3 W;void main(){W=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}`;
export async function shaderSet(renderer,scene,quality){
 const maps=await assets(renderer,quality),shadow=softShadows(renderer,scene,quality);
 const u={...shadow.uniforms,widthPx:{value:.001},air:{value:1},now:{value:0},sun:{value:V(1,-.055,.024).normalize()},hearth:{value:hearth},
  flick:{value:0},vapor:{value:maps.vapor},grains:{value:maps.grains},dust:{value:maps.dust},pile:{value:maps.pile},skyIBL:{value:maps.env},
  irisTex:{value:maps.iris},spiral:{value:maps.spiral},
  invFace:{value:new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(tilt)).transpose()}};
 const skyMesh=new T.Mesh(new T.BoxGeometry(2,2,2),new T.ShaderMaterial({uniforms:u,vertexShader:skyVert,fragmentShader:timeGL+atmosphere+`varying vec3 W;void main(){vec3 r=normalize(W);gl_FragColor=vec4(mix(space(r),dawn(r),air),1.);}`,side:T.BackSide,depthWrite:false}));
 skyMesh.frustumCulled=false;skyMesh.renderOrder=90;scene.add(skyMesh);
 const defs={FUR_STEPS:quality==='ultra'?44:quality==='low'?10:32};
 return {u,maps,shadow,mat(kind,tint){
  let atlas=[maps.mantle,maps.face,maps.brush,maps.brush][kind]||maps.soft;
  return new T.ShaderMaterial({uniforms:{...u,coat:{value:atlas},kind:{value:kind},tint:{value:new T.Color(tint)}},defines:defs,vertexShader:vertex,fragmentShader:fragment});
 }};
}
