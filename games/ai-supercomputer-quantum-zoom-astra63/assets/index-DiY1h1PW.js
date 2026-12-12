import{B as tt,V as U,a as de,b as Xe,D as gt,R as ho,L as Et,c as Dt,S as A,d as ut,C as lt,e as be,F as Z,f as po,M as ge,g as bt,h as Y,Q as mo,E as vo,i as Zo,j as Jo,T as en,I as ee,k as xt,P as _t,l as Rt,m as yt,n as O,G as Wt,o as ce,p as tn,q as Mt,O as Ct,r as zt,Z as go,s as bo,t as xo,u as on,v as nn,N as an,W as Pe,H as Te,U as ct,w as Le,x as sn,y as rn,z as yo,A as wo,J as ln,K as Vt,X as Ze,Y as ko,_ as Mo,$ as zo,a0 as cn,a1 as fn,a2 as To,a3 as So,a4 as un,a5 as dn,a6 as hn,a7 as pn,a8 as Ao,a9 as Xt,aa as Co,ab as mn,ac as vn,ad as gn,ae as bn,af as xn}from"./webgl-Sxjqr9MX.js";(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const o of document.querySelectorAll('link[rel="modulepreload"]'))n(o);new MutationObserver(o=>{for(const s of o)if(s.type==="childList")for(const a of s.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function t(o){const s={};return o.integrity&&(s.integrity=o.integrity),o.referrerPolicy&&(s.referrerPolicy=o.referrerPolicy),o.crossOrigin==="use-credentials"?s.credentials="include":o.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function n(o){if(o.ep)return;o.ep=!0;const s=t(o);fetch(o.href,s)}})();const He=new U;function J(i,e,t,n,o,s){const a=2*Math.PI*o/4,r=Math.max(s-2*o,0),l=Math.PI/4;He.copy(e),He[n]=0,He.normalize();const c=.5*a/(a+r),d=1-He.angleTo(i)/l;return Math.sign(He[t])===1?d*c:r/(a+r)+c+c*(1-d)}class Nt extends tt{constructor(e=1,t=1,n=1,o=2,s=.1){const a=o*2+1;if(s=Math.min(e/2,t/2,n/2,s),super(1,1,1,a,a,a),this.type="RoundedBoxGeometry",this.parameters={width:e,height:t,depth:n,segments:o,radius:s},a===1)return;const r=this.toNonIndexed();this.index=null,this.attributes.position=r.attributes.position,this.attributes.normal=r.attributes.normal,this.attributes.uv=r.attributes.uv;const l=new U,c=new U,d=new U(e,t,n).divideScalar(2).subScalar(s),u=this.attributes.position.array,h=this.attributes.normal.array,p=this.attributes.uv.array,b=u.length/6,v=new U,g=.5/a;for(let x=0,y=0;x<u.length;x+=3,y+=2)switch(l.fromArray(u,x),c.copy(l),c.x-=Math.sign(c.x)*g,c.y-=Math.sign(c.y)*g,c.z-=Math.sign(c.z)*g,c.normalize(),u[x+0]=d.x*Math.sign(l.x)+c.x*s,u[x+1]=d.y*Math.sign(l.y)+c.y*s,u[x+2]=d.z*Math.sign(l.z)+c.z*s,h[x+0]=c.x,h[x+1]=c.y,h[x+2]=c.z,Math.floor(x/b)){case 0:v.set(1,0,0),p[y+0]=J(v,c,"z","y",s,n),p[y+1]=1-J(v,c,"y","z",s,t);break;case 1:v.set(-1,0,0),p[y+0]=1-J(v,c,"z","y",s,n),p[y+1]=1-J(v,c,"y","z",s,t);break;case 2:v.set(0,1,0),p[y+0]=1-J(v,c,"x","z",s,e),p[y+1]=J(v,c,"z","x",s,n);break;case 3:v.set(0,-1,0),p[y+0]=1-J(v,c,"x","z",s,e),p[y+1]=1-J(v,c,"z","x",s,n);break;case 4:v.set(0,0,1),p[y+0]=1-J(v,c,"x","y",s,e),p[y+1]=1-J(v,c,"y","x",s,t);break;case 5:v.set(0,0,-1),p[y+0]=J(v,c,"x","y",s,e),p[y+1]=1-J(v,c,"y","x",s,t);break}}static fromJSON(e){return new Nt(e.width,e.height,e.depth,e.segments,e.radius)}}function yn(i,e=!1){const t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),o=new Set(Object.keys(i[0].morphAttributes)),s={},a={},r=i[0].morphTargetsRelative,l=new de;let c=0;for(let d=0;d<i.length;++d){const u=i[d];let h=0;if(t!==(u.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+d+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const p in u.attributes){if(!n.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+d+'. All geometries must have compatible attributes; make sure "'+p+'" attribute exists among all geometries, or in none of them.'),null;s[p]===void 0&&(s[p]=[]),s[p].push(u.attributes[p]),h++}if(h!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+d+". Make sure all geometries have the same number of attributes."),null;if(r!==u.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+d+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const p in u.morphAttributes){if(!o.has(p))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+d+".  .morphAttributes must be consistent throughout all geometries."),null;a[p]===void 0&&(a[p]=[]),a[p].push(u.morphAttributes[p])}if(e){let p;if(t)p=u.index.count;else if(u.attributes.position!==void 0)p=u.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+d+". The geometry must have either an index or a position attribute"),null;l.addGroup(c,p,d),c+=p}}if(t){let d=0;const u=[];for(let h=0;h<i.length;++h){const p=i[h].index;for(let b=0;b<p.count;++b)u.push(p.getX(b)+d);d+=i[h].attributes.position.count}l.setIndex(u)}for(const d in s){const u=Zt(s[d]);if(!u)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+d+" attribute."),null;l.setAttribute(d,u)}for(const d in a){const u=a[d][0].length;if(u===0)break;l.morphAttributes=l.morphAttributes||{},l.morphAttributes[d]=[];for(let h=0;h<u;++h){const p=[];for(let v=0;v<a[d].length;++v)p.push(a[d][v][h]);const b=Zt(p);if(!b)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+d+" morphAttribute."),null;l.morphAttributes[d].push(b)}}return l}function Zt(i){let e,t,n,o=-1,s=0;for(let c=0;c<i.length;++c){const d=i[c];if(e===void 0&&(e=d.array.constructor),e!==d.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=d.itemSize),t!==d.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=d.normalized),n!==d.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(o===-1&&(o=d.gpuType),o!==d.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;s+=d.count*t}const a=new e(s),r=new Xe(a,t,n);let l=0;for(let c=0;c<i.length;++c){const d=i[c];if(d.isInterleavedBufferAttribute){const u=l/t;for(let h=0,p=d.count;h<p;h++)for(let b=0;b<t;b++){const v=d.getComponent(h,b);r.setComponent(h+u,b,v)}}else a.set(d.array,l);l+=d.count*t}return o!==void 0&&(r.gpuType=o),r}let ne;function wn(){if(ne)return ne;const i=512,e=new Uint8Array(i*i*4);let t=968421;const n=()=>(t=Math.imul(1664525,t)+1013904223>>>0)/4294967296,o=Float32Array.from({length:i},()=>n()),s=Float32Array.from({length:i*16},()=>n());for(let a=0;a<i;a++)for(let r=0;r<i;r++){const l=(a*i+r)*4,c=r/32,d=a/32,u=Math.floor(c),h=c-u,p=a*16,b=(1-h)*s[p+u]+h*s[p+(u+1)%16],v=n(),g=v>.997?1:v<.002?0:.23+.51*v,y=(Math.floor(c*2)+Math.floor(d*2))%2?c:d;e[l]=Math.min(255,255*(.33*o[a]+.54*b+.13*g)),e[l+1]=255*(.28*o[a]+.32*b+.19+.165*Math.sin(a*.392699+Math.sin(r*.024543))),e[l+2]=255*g,e[l+3]=255*(.46-.28*Math.cos(y*Math.PI*4)+.084*Math.cos(y*Math.PI*24)+.15*v)}return ne=new gt(e,i,i),ne.wrapS=ne.wrapT=ho,ne.minFilter=Et,ne.magFilter=Dt,ne.generateMipmaps=!0,ne.anisotropy=4,ne.needsUpdate=!0,ne}const he=`
uniform sampler2D uShadow, uSurface;
uniform mat4 uLightMap;
uniform float uPenumbra;
float visibility(vec3 p,vec3 n){
  if(uPenumbra==0.)return 1.;
  vec3 l=(uLightMap*vec4(p+n*.006,1.)).xyz*.5+.5;
  float fade=smoothstep(.47,.5,max(abs(l.x-.5),abs(l.y-.5)));
  if(fade>=1.)return 1.;
  float light=0.;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
    float d=texture2D(uShadow,l.xy+vec2(float(x),float(y))*uPenumbra).r;
    light+=smoothstep(-.00061,.00001,d-l.z+.00024);
  }
  return mix(light/9.,1.,fade);
}
float pow5(float x){float q=x*x;return q*q*x;}
vec3 schlick(vec3 f0,float v){return f0+(1.-f0)*pow5(1.-sat(v));}
float stripPanel(float x,float w,float k) {
  return (1.-smoothstep(w-k,w+k,abs(x)))*w/(w+max(0.,k-w)*.56);
}
// Linear radiance in a stage with a large white overhead silk, black flags,
// a cool pair of tall edge lights and narrow copper-colored kickers.
vec3 environment(vec3 r, float rough) {
  float k=.006+.42*rough*rough;
  float upper=smoothstep(.06,.93,r.y);
  vec3 light=mix(vec3(.011,.016,.023),vec3(.24,.293,.351),upper);
  float card=r.z+.21*r.x-.308;
  float edge=abs(card);
  float g=stripPanel(card,.238,k*1.52)*upper;
  light+=vec3(.80,.902,1.)*g*(.306+1.83*sat(-r.x+.065));
  light+=vec3(1.,.974,.888)*stripPanel(edge-.267,.009,k)*upper*3.4;
  light+=vec3(.8,.885,1.)*stripPanel(r.z+.44,.108,k)*upper*2.65;
  float left=r.z-.24*r.y-.136;
  float west=smoothstep(.18,.82,-r.x);
  light+=vec3(.44,.76,1.)*west*(stripPanel(left,.068,k)*3.86+
    stripPanel(left-.112,.016,k)*5.1+gauss((left+.11)*2.8)*.48);
  float east=smoothstep(.12,.76,r.x);
  float right=r.z+.54+.148*r.y;
  light+=vec3(1.,.655,.361)*east*(stripPanel(right,.113,k)*4.25+stripPanel(right+.164,.019,k)*4.7);
  light+=vec3(1.,.865,.736)*east*stripPanel(r.z-.405-.12*r.y,.074,k)*1.6;
  float rear=smoothstep(.14,.88,r.z);
  float cut=r.y-.13*r.x-.405;
  light+=vec3(.63,.802,1.)*rear*(stripPanel(cut,.058,k)*2.4+stripPanel(cut-.105,.008,k)*4.1);
  light+=vec3(.33,.41,.536)*(stripPanel(r.y+.39+.23*r.x,.062,k)*.8+gauss((r.y+.61)*3.2)*.084);
  light+=vec3(.773,.831,.861)*stripPanel(r.x-.176*r.y+.712,.024,k)*rear*.99;
  // A black strip on the softbox breaks up long reflections in the metal.
  light*=1.-.85*stripPanel(r.x+.11,.044,k)*upper;
  return light*(1.-rough*.43);
}

// Trowbridge-Reitz distribution with correlated Smith visibility. The
// softbox solid angle sets the minimum width even on the polished surfaces.
vec3 ggx(vec3 n,vec3 v,vec3 l,vec3 f0,float rough,float source) {
  vec3 h=normalize(v+l);
  float nl=sat(dot(n,l)),nv=max(.002,dot(n,v));
  float nh=sat(dot(n,h)),vh=sat(dot(v,h));
  float a=rough*rough;
  float a2=max(.0004,a*a+source);
  float d=nh*nh*(a2-1.)+1.;
  float D=a2/(3.14159265*d*d);
  float smith=.5/max(.00001,nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2));
  return schlick(f0,vh)*D*smith*nl;
}
vec3 tangentOf(vec3 n){
  return normalize(cross(abs(n.y)<.95?vec3(0,1,0):vec3(0,0,1),n));
}
vec3 polish(vec3 n, vec4 s, float k){
  vec3 t=tangentOf(n);
  return normalize(n+k*(t*(s.b-.49)*.42+cross(t,n)*((s.r-.5)*1.37+(s.g-.5)*.68)));
}
vec3 metal(vec3 base,vec3 n,vec3 v,vec3 p,float rough,float metallic) {
  float a=clamp(rough,.068,.98), m=sat(metallic);
  base=clamp(base,0.,1.);
  float lit=visibility(p,n);
  vec3 N=normalize(uBasis*n),V=normalize(uBasis*v);
  vec3 key=normalize(vec3(-.43,.52,.83));
  vec3 rim=normalize(vec3(.72,.57,-.72));
  vec3 side=normalize(vec3(-.69,.055,-.76));
  vec3 f0=mix(vec3(.037),base,m);
  vec3 diffuse=base*(1.-m)*.31831;
  vec3 incident=vec3(.315,.39,.49)*(.67+.42*max(N.y,0.));
  incident+=vec3(3.06,3.304,3.5)*sat(dot(N,key))*lit;
  incident+=vec3(2.63,1.54,.88)*sat(dot(N,rim));
  vec3 reflected=reflect(-V,N);
  // Finite size of the studio gives parallax across long coplanar faces.
  vec3 r=normalize(reflected+.052*clamp(uBasis*p,vec3(-7.),vec3(7.)));
  vec3 env=environment(r,a);
  vec3 spec=env*schlick(f0,abs(dot(N,V)))*(.93-.25*a);
  spec+=ggx(N,V,key,f0,a,.027)*vec3(.91,1.,1.1)*lit;
  spec+=ggx(N,V,rim,f0,a,.017)*vec3(1.26,.845,.50);
  spec+=ggx(N,V,side,f0,a,.038)*vec3(.372,.676,1.12);
  // A grazing skylight still reaches the deeply shadowed cuts.
  vec3 scatter=base*(.038+.036*sat(N.y))*m;
  return diffuse*incident+(spec+scatter)*(.148+.852*lit);
}
`,Ue=[26,10,100,300,100,1e11/(260*100*300*100)],Pt=[1];for(const i of Ue)Pt.push(i*Pt.at(-1));const We=Pt.map(Math.log),Ft=We.at(-1),Po=[0,4.82,8.63,13.68,19.52,24.49,30],H={fov:40.5,distance:11.78,near:.72,far:84},kn=.147,Mn=1/Ue[1],Jt=[-1.066,.344,0],It=[-.223,.278,-.223],Fo=[-.21,-.108,0],Se=.453,De=[{anchor:[0,0,1.495],yaw:.145,pitch:.049,inner:.096,r:54},{anchor:Jt.map((i,e)=>i*Mn+(e===1?kn:0)),yaw:.184,pitch:.934,inner:.099,r:26},{anchor:Jt,yaw:.184,pitch:.934,inner:.091,r:8},{anchor:It,yaw:.184,pitch:.934,inner:.012,r:32},{anchor:[0,0,.938],yaw:.318,pitch:.228,inner:.063,r:20},{anchor:[0,0,0],yaw:-.322,pitch:.132,inner:.29,r:56},{anchor:Fo,yaw:-.238,pitch:.071,inner:0,r:Se*Ue[5]+.1}];function Bo(i,e){const t=i.length,n=i.slice(1).map((r,l)=>r-i[l]),o=n.map((r,l)=>(e[l+1]-e[l])/r),s=Array(t).fill(0),a=Array(t).fill(0);for(let r=1;r<t-1;r++){const l=2*(n[r-1]+n[r])-n[r-1]*a[r-1];a[r]=n[r]/l,s[r]=(6*(o[r]-o[r-1])-n[r-1]*s[r-1])/l}for(let r=t-2;r>0;r--)s[r]-=a[r]*s[r+1];return r=>{if(r<=i[0])return e[0];if(r>=i[t-1])return e[t-1];let l=0;for(;r>i[l+1];)l++;const c=(r-i[l])/n[l],d=1-c;return d*e[l]+c*e[l+1]+n[l]*n[l]/6*((d*d*d-d)*s[l]+(c*c*c-c)*s[l+1])}}const ke=Bo([0,1,2,3,4,5,6],We),qo=Bo([...Po.slice(0,6),27.94,30],[...We.slice(0,6),We[5]+Math.log(H.distance/Se),Ft]);function jo(i,e,t){if(e<=0)return 0;if(e>=i(t))return t;let n=0;for(let o=0;o<44;o++){const s=(n+t)*.5;i(s)<e?n=s:t=s}return(n+t)*.5}const _e=i=>jo(ke,i,6);function Ht(i){const e=Po.indexOf(i);return e<0?_e(qo(i)):e}const Lo=i=>jo(qo,ke(i),30),Uo=`
vec3 peWaves(float t){
  vec3 x=(t-vec3(2.,7.4,10.93))*vec3(.897,1.251,1.384);
  return exp2(-x*x);
}
`,zn=Uo+`
vec3 inCell(vec3 pos){
  return (pos-vec3(${It.join(",")}))*${Ue[3].toFixed(1)};
}
vec3 logicLight(vec2 q, float phase, float burst, out float power){
  vec2 bank=floor(q/12.+.5),local=q-12.*bank;
  float a=hash(bank+vec2(93,109));
  float shift=(q.x+q.y)*.0173;
  // Age of element (5,5) = (7.2 t + 14) - 5 - 5.
  float time=uTime*7.2+4.;
  vec3 event=peWaves(mod(time-shift,18.));
  float feed=event.x+.66*event.y;
  float carry=event.z;
  float scan=gauss((fract(time*.31-.056*(bank.x+bank.y)-.009*(local.x+local.y))-.5)*8.7);
  float pulse=gauss((fract(time*.145+.12*phase-shift*.38)-.5)*15.);
  float micro=gauss((fract(time*.39+a*.37-.017*local.x+.006*local.y)-.5)*11.);
  float arrival=gauss(length(local-vec2(a*5.-2.4,1.5))*1.37);
  vec3 cool=mix(vec3(.043,.347,.771),vec3(.029,.71,1.12),a);
  vec3 heat=vec3(1.31,.438,.063);
  float x=.057+feed*(.712+.527*a)+(.31+.68*a)*scan*.875;
  float y=carry*(.739+.395*a)+pulse*.287+burst;
  power=max(feed,carry)+.287*scan;
  vec3 outLight=cool*x+heat*y;
  outLight+=vec3(.865,.926,1.)*micro*(.031+power*.184+arrival*2.89);
  return outLight;
}
`,se=i=>Object.fromEntries(Object.entries(i).map(([e,t])=>[e,{value:t}])),W=`
uniform float uTime, uVoltage, uBurst, uAge, uGate, uFocus, uMist, uIndex;
uniform float uBiasTime,uKick,uSamplePhase;
uniform vec3 uFog,uEye;
uniform mat3 uBasis;
uniform mat4 uLocalView;
uniform int uMode;
uniform vec2 uSize;
float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 f=fract(p); p=floor(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),
             mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);
}
float gauss(float x){return exp2(-x*x);}
float burstAt(float x){
  float d=x-uAge*.84+.1;
  return (gauss(11.37*d)*.89+.11*gauss(7.1*(d+.077)))*uBurst;
}
vec3 foggy(vec3 col, float z) {
  float dz=max(0.,z-uFocus+min(2.35,uFocus*.22));
  float amount=1.-exp(-uMist*dz*dz);
  return mix(col,uFog,amount);
}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
`,E=W+`
uniform mat4 uInverseFrame;
uniform float uUnit;
mat4 partModel(){ return uInverseFrame*modelMatrix; }
vec4 toClip(vec4 localView){
  return projectionMatrix*vec4(localView.xyz*uUnit,localView.w);
}
`,xe=`
float lineAA(float d, float w){
  float aa=max(fwidth(d)*.62,.00001);
  return 1.-smoothstep(w-aa,w+aa,abs(d));
}
`,Tn=E+`
attribute vec4 aTint;
attribute vec4 aFinish;
// Constant per instance. Perspective interpolation of sliver triangles can
// give even identical endpoint values a negative sign on software WebGL.
flat varying vec4 vTint, vFinish;
flat varying vec3 vHalf;
varying vec3 vWorld,vNormal,vLocal;
varying float vDepth;
varying vec2 vUv;
void main(){
  vTint=aTint; vFinish=aFinish; vUv=uv;
  vec3 P=position, N=normal;
  #ifdef USE_INSTANCING
    mat3 B=mat3(instanceMatrix);
    vec3 sc=vec3(length(B[0]),length(B[1]),length(B[2]));
    B[0]/=sc.x; B[1]/=sc.y; B[2]/=sc.z;
    vHalf=sc*.5;
    #ifdef MACHINED
      float fillet=min(aFinish.w,min(vHalf.x,min(vHalf.y,vHalf.z))*.98);
      P=sign(position)*(vHalf-fillet)+normal*fillet;
    #else
      P*=sc;
    #endif
    vLocal=P;
    P=B*P+instanceMatrix[3].xyz;
    N=B*N;
  #else
    vLocal=position; vHalf=vec3(1.);
  #endif
  vec4 world=partModel()*vec4(P,1);
  vWorld=world.xyz;
  vNormal=normalize(mat3(partModel())*N);
  vec4 mv=uLocalView*world;
  vDepth=-mv.z;
  gl_Position=toClip(mv);
}
`,Sn=W+he+zn+`
flat varying vec4 vTint,vFinish;
flat varying vec3 vHalf;
varying vec3 vWorld,vNormal,vLocal;
varying float vDepth;
varying vec2 vUv;
void main() {
  vec3 n=normalize(vNormal), v=normalize(uEye-vWorld);
  vec3 base=vTint.rgb;
  float heat=vTint.w, kind=vFinish.x, val=vFinish.y, phase=vFinish.z;
  float fres=sat(1.-abs(dot(n,v)));
  float edge=0.;
  vec3 col=vec3(0.);
  float wave=burstAt(.46+dot(vWorld,vec3(.048,-.07,.02)));
  if(kind<4.5) {
    float rough=val, m=.83, recess=1.;
    vec2 coord=vec2(vLocal.x+vLocal.z*.38,vLocal.y+vLocal.z*.83);
    vec2 grainUV=coord+vec2(.24*phase,.713*phase);
    vec4 grain=texture2D(uSurface,grainUV*vec2(1.78,1.46));
    float pit=grain.b-.49;
    if(kind<.5) {
      m=.075;
      base*=.97+.22*pit;
      rough+=.16*pit;
      n=polish(n,grain,.053);
    } else if(kind<1.5) {
      // Fine bead-blast on the anodized aluminum. A very dark metal
      // still reflects white light on its protective dielectric skin.
      rough+=pit*.14;
      base*=1.+.19*pit;
      n=polish(n,grain,.06);
      m=.73+.18*smoothstep(.04,.21,luma(base));
    } else if(kind<2.5) {
      vec2 q=vLocal.xy*max(1.,phase);
      vec2 fw=fwidth(q);
      float aa=min(1.,.59*length(fw));
      q.y*=1.154701;
      q.x+=.5*mod(floor(q.y),2.);
      q=(fract(q)-.5)*vec2(1.,.866025);
      vec2 ap=abs(q);
      float d=max(ap.x,dot(ap,vec2(.5,.866025)));
      float hole=1.-smoothstep(.36-aa*.51,.389+aa*.51,d);
      float lip=gauss((d-.392)/(.021+aa*.275));
      float visibleHex=1.-smoothstep(.28,.84,aa);
      recess=mix(.54,1.-.963*hole,visibleHex);
      base*=1.+.26*lip*visibleHex;
      n=normalize(n+vec3(q,0)*lip*.95*visibleHex);
      m=.87;
    } else if(kind<3.5) {
      // Directional brushed finish plus the larger cutter pass.
      vec4 cuts=texture2D(uSurface,grainUV*vec2(.67,1.1));
      float tooth=sin(754.*coord.y+.31*sin(12.*coord.x));
      float resolved=1.-smoothstep(.0024,.009,fwidth(coord.y));
      cuts.r+=tooth*resolved*.142;
      n=polish(n,cuts,.156);
      base*=.99+.22*(cuts.g-.5)+.102*pit;
      rough+=.255*(cuts.r-.5)+.143*(cuts.g-.5);
      m=.94;
    } else {
      n=polish(n,grain,.024);
      base*=.963+.22*pit;
      m=.63;
    }
    col=metal(base,n,v,vWorld,rough,m)*recess;
    if(uIndex<.5) {
      float front=1.-smoothstep(1.62,2.55,abs(vWorld.x));
      float falloff=gauss((vWorld.z-1.56)/.71);
      vec3 light=mix(vec3(.032,.373,.705),vec3(.802,.214,.061),smoothstep(-.64,.6,vWorld.x));
      col+=light*(base*1.08+.022)*front*falloff*gauss((abs(vWorld.x)-1.31)/.45);
      col*=.392+(.682+.215*gauss((vWorld.y-.41)*.68))*front;
      float bay=gauss(vWorld.y*4.434)*gauss((abs(vWorld.x)-.59)*1.621);
      col+=mix(vec3(.108,.396,.701),vec3(.51,.384,.313),smoothstep(.23,.56,vWorld.x))*
        (.015+base)*bay*falloff*(.62+.38*n.z)*recess;
      // Off-axis light reflected by the polished uprights and the door
      // handles. The hexagonal recesses themselves stay dark.
      float wall=smoothstep(3.86,4.44,abs(vWorld.x));
      float beam=gauss((vWorld.y+.59-vWorld.z*.28)*.76)+.64*gauss((vWorld.y-2.45)*1.3);
      float door=gauss((fract(vWorld.z/2.59)-.5)*8.45);
      vec3 tint=mix(vec3(.132,.317,.541),vec3(.269,.21,.156),step(.0,vWorld.x));
      float skirt=gauss((abs(vWorld.y)-3.201)*3.92);
      col+=wall*tint*(.237+.961*beam+.34*skirt)*recess*(.036+base*.94)*(.51+.67*door);
      col+=wall*vec3(.121,.318,.534)*(.042+.082*door)*skirt;
    }
    if(abs(uIndex-1.)<.5) {
      // Grazing fill from the spring frame reaches beneath the rising lid.
      float socket=gauss(vWorld.x*1.021)*gauss(vWorld.z*1.385)*gauss((vWorld.y-.125)*5.062);
      float bank=gauss((abs(vWorld.x)-1.312)*4.1)*gauss(vWorld.z*1.77);
      float strip=gauss((vWorld.z+.12+.31*vWorld.x)*3.52);
      vec3 card=mix(vec3(.285,.503,.728),vec3(.791,.533,.345),smoothstep(-.71,.721,vWorld.x));
      col+=card*(.015+base*.684)*(.231+.769*strip)*(.62*socket+.372*bank)*(.613+.387*n.y);
    }
    if(abs(uIndex-2.)<.5) {
      float rake=gauss((vWorld.z+.54*vWorld.x-.12)*.577);
      vec3 source=mix(vec3(.329,.477,.671),vec3(.66,.466,.281),smoothstep(-2.42,2.15,vWorld.x));
      col+=source*(base*.251+.012)*(.189+.811*rake)*(.645+.355*n.y);
    }
    if(abs(uIndex-3.)<.5) {
      float lower=gauss((vWorld.y-.613)*.93);
      float trench=gauss((abs(vWorld.x)-3.627)*1.33);
      float macroPlane=gauss(length(vWorld.xz+vec2(.223))*4.12);
      col*=.346+.46*smoothstep(-1.,4.5,vWorld.y)+.283*macroPlane;
      col+=base*trench*lower*vec3(.036,.281,.479);
      // Light travels sideways between the exposed routing planes. A
      // tungsten edge returns a colder reflection than the rail under it.
      float outer=smoothstep(4.,6.02,max(abs(vWorld.x),.82*abs(vWorld.z)));
      float runs=gauss((vWorld.z+3.68-.47*vWorld.x)*.367)+.58*gauss((vWorld.z-2.42)*.731);
      vec3 wallLight=mix(vec3(.117,.298,.517),vec3(.61,.245,.103),sat(.42-.14*vWorld.z));
      col+=wallLight*outer*(.037+base*.442)*(.36+.64*runs)*(.82-.35*n.y);
      col+=base*vec3(.312,.546,.742)*runs*(.021+.23*trench)*gauss((vWorld.y-2.91)*.83);
      col+=base*vec3(.628,.131,.03)*(.27+.313*lower)*gauss((abs(vWorld.x)-4.59)*.97)*
        (.254+.732*gauss(fract(vWorld.z*.34)*2.4));
      vec3 q=inCell(vWorld);
      if(max(abs(q.x),abs(q.z))<64.&&q.y>-7.5) {
        float power;
        vec3 bounce=logicLight(q.xz,.0,wave,power);
        float sky=smoothstep(-4.9,.49,q.y)*(.412+.588*sat(n.y));
        float roll=gauss((q.z+.624*q.x-25.)*.047);
        float basin=smoothstep(6.68,32.25,length(q.xz));
        col*=.862+.343*basin+.354*roll;
        col+=vec3(.451,.352,.241)*sky*(.008+base*.184)*(.343+.657*roll);
        float coefficient=kind>=4.?.244:kind>=3.?.043:.017;
        col+=bounce*sky*(coefficient+.154*base)*(.351+.649*basin);
        heat+=power*.196;
      }
    }
    if(abs(uIndex-4.)<.5) {
      float surround=max(smoothstep(4.751,5.17,abs(vWorld.x)),1.-smoothstep(-2.22,-1.54,vWorld.z));
      col*=1.-surround*.594;
      vec3 rake=mix(vec3(.084,.246,.482),vec3(.427,.252,.076),smoothstep(.701,4.86,vWorld.x));
      float levels=gauss((vWorld.y-.92)*1.13)+.633*gauss((vWorld.y+1.036)*1.487);
      col+=rake*(.031+base*1.157)*surround*levels*(.623+.377*n.z);
    }
    col+=vec3(.68,.29,.05)*base*wave;
    if(uMode==3||uMode==4){
      vec3 dist=abs(vHalf-abs(vLocal));
      vec3 width=max(fwidth(vLocal),vec3(.0001));
      vec3 l=1.-smoothstep(vec3(0.),width*1.15,dist);
      edge=max(max(l.x*l.y,l.x*l.z),l.y*l.z);
      float shade=sqrt(max(0.,luma(col)));
      col=vec3(.016,.095,.17)*(.1+shade)+vec3(.033,.26,.44)*(edge*.78+pow(fres,3.))*(.27+shade);
      if(uMode==4) col*=vec3(1.2,1.4,1.65);
    }
  } else if(kind<5.5){
    float blink=phase>=0.? .34+.66*smoothstep(-.72,.05,sin(phase*271.+uTime*(2.5+mod(phase,4.)))):1.;
    col=base*val*blink;
    col+=vec3(1.34,.52,.081)*wave;
    heat+=.21*blink;
  } else if(kind<8.5){
    // Spatially continuous signal paths, cladded fiber and turbulent coolant.
    float scrollPhase=(kind>7.5?.16:.39)*uTime+.14*uBiasTime;
    float x=vUv.x, scroll=x-scrollPhase;
    float flow=smoothstep(.88,.99,cos(6.283*(scroll+phase)));
    float trail=pow(fract(scroll+phase),7.);
    float pulse=burstAt(x);
    float s=(1.-fres);
    if(kind>7.5) {
      // Transmitted light through the fluid and two reflective interfaces.
      vec3 ray=refract(-v,n,.742);
      vec3 r=uBasis*reflect(-v,n);
      vec3 ref=environment(r,.09);
      float swirl=noise(vec2(scroll*19.+ray.z,sin(vUv.y*6.283+uTime)*2.+scroll*11.));
      float glint=gauss((fres-.49)/.103);
      float coil=gauss((abs(fract(scroll*4.+vUv.y*1.7+swirl*.43)-.5))/.042);
      if(kind>8.1){
        float fraction=smoothstep(.06,.94,x+.083*(swirl-.45));
        base=mix(vec3(.014,.238,.448),vec3(.021,.358,.399),smoothstep(.08,.49,fraction));
        base=mix(base,vec3(.74,.216,.065),smoothstep(.49,.91,fraction));
        heat=.15+.53*fraction;
        flow+=.43*smoothstep(.9,.999,cos(14.*scroll+18.*phase));
      }
      float travel=kind>8.1?0.:smoothstep(-.1,.1,vWorld.x);
      vec2 aq=vec2((x+mix(-.094,.083,travel)*uTime)*99.+.29*sin(14.*x+uTime*1.6),
                   vUv.y*12.+phase*12.+.116*sin(29.*x+uTime*1.831));
      vec2 cell=floor(aq);
      float drop=hash(cell*1.624+23.371);
      vec2 jitter=vec2(hash(cell+73.491),hash(cell.yx-101.72))-.5;
      float dist=length((fract(aq)-.5-jitter*.47)*vec2(1.31,1.));
      float size=.094+.039*sin(drop*145.173);
      float aa=clamp(length(fwidth(aq))*.4,.026,.54);
      float bubble=smoothstep(.746,.971,drop)*gauss((dist-size)/aa)*.051/aa;
      float fr=.033+.94*pow5(fres);
      vec3 fluid=base*(.124+swirl*swirl*.56+.193*coil+flow*.57)*val*(.29+.78*s);
      fluid+=mix(base,vec3(.94),.217)*(.41*glint+.128*flow);
      col=fluid*(1.-fr)+ref*(fr+.044)+vec3(.291,.473,.524)*bubble;
      col+=vec3(.75,.89,1.)*(gauss((r.x+.684)*26.)+.264*gauss((r.y-.646)*31.))*(.19+.63*fres);
      if(kind>7.8 && kind<7.96){
        // Opposing lays of the fine stainless braiding on a hose.
        vec2 vBraid=vec2(vUv.x*max(12.,phase),vUv.y*17.);
        vec2 helix=vec2(vBraid.x+vBraid.y,vBraid.x-vBraid.y);
        float close=1.-smoothstep(.28,.96,length(fwidth(helix)));
        vec2 rope=cos(6.2831853*helix);
        float over=smoothstep(-.24,.24,sin(vBraid.x*3.14159)*sin(vBraid.y*3.14159));
        float wire=mix(rope.x,rope.y,over);
        float groove=pow5(.5-.5*wire);
        vec3 chrome=metal(vec3(.318,.379,.427),n,v,vWorld,.29+.064*wire*close,.88);
        chrome*=.98-.43*groove*close;
        col=mix(col,chrome,.93-.095*close*groove);
      }
    } else {
      float pulseCore=pow(sat(flow),4.);
      vec3 casing=mix(vec3(.008,.014,.023),base,.021);
      float pilot=kind>6.5?.172:.018;
      col=casing*(1.-.56*fres)+environment(uBasis*reflect(-v,n),.455)*(.043+.279*pow5(fres));
      col+=base*val*(pilot+trail*.118+pulseCore*1.694);
      col+=vec3(.66,.85,.98)*pulseCore*val*.418;
      if(kind>6.19&&kind<6.45){
        // A high-speed reflected packet on ENIG metallization.
        float packet=gauss((fract(scroll*.74+phase)-.5)*44.);
        float tail=gauss((fract(scroll*.74+phase)-.47)*16.);
        vec3 lead=mix(vec3(.37,.161,.064),vec3(.759,.404,.114),fract(phase*53.71));
        col=metal(lead,n,v,vWorld,.293,.947)*.816;
        col+=(base+.34)*val*(packet*2.76+.268*tail);
      }
    }
    col+=vec3(2.14,.71,.06)*pulse;
    heat+=flow*.12 + .22*pulse;
    if(uMode==3) col=base*(.098+1.39*flow+trail*.44)+vec3(1.,.48,.06)*(flow+pulse)*.86;
  } else if (kind<9.5) {
    // Conductive buses on the open center cell clocked with PE[5,5].
    float power;
    vec3 current=logicLight(inCell(vWorld).xz,phase,wave,power);
    col=current*(.798+.927*base)+base*.182;
    heat=power*.326+.42;
  } else {
    col=base*val;
  }
  if(abs(uIndex-3.)<.5 && vWorld.y<.298) {
    vec2 tile=abs(vWorld.xz-vec2(-.223));
    float well=1.-smoothstep(.018,.026,max(tile.x,tile.y));
    col*=1.-.68*well;
  }
  if(uMode==2) {
    // Temperature and radiance are intentionally separate channels.
    float temp=heat+.05*noise(vWorld.xy*2.+vWorld.z)+.08*sqrt(max(0.,luma(col)));
    if(kind>7.5&&kind<8.51)temp+=.13*pow(fres,2.);
    col=vec3(max(.005,temp+.14*wave));
  }
  gl_FragColor=vec4(foggy(col,vDepth),1.);
}
`;function eo(i,e){return new A({uniforms:i.u,defines:e?{MACHINED:1}:{},vertexShader:Tn,fragmentShader:Sn})}const I=(i,e=0,t=1)=>Math.max(e,Math.min(t,i)),Bt=(i,e,t)=>i+(e-i)*t;function R(i,e,t){const n=I((t-i)/(e-i));return n*n*(3-2*n)}const Me=[1,-1,-2,-4,-8,-9,-10],to=Me.map((i,e)=>{const t=e?i-Me[e-1]:Me[1]-i,n=e<6?Me[e+1]-i:t;return 2*t*n/(t+n)});function Ot(i){const e=Math.min(5,Math.floor(I(i,0,6))),t=I(i-e);return Bt(Me[e],Me[e+1],t*t*(3-2*t))+t*(1-t)*((1-t)*to[e]-t*to[e+1])}function An(i){if(i>=Me[0])return 0;if(i<=Me[6])return 6;let e=0,t=6;for(let n=0;n<24;n++){const o=(e+t)*.5;Ot(o)>i?e=o:t=o}return(e+t)*.5}function Eo(i){const[e,t]=[[0,"m"],[-2,"cm"],[-3,"mm"],[-6,"µm"],[-9,"nm"],[-10,"Å"]].find(([n])=>i>=n-1e-6)||[-10,"Å"];return Number((10**(i-e)).toPrecision(3))+" "+t}const dt=[["Rack","AI Supercomputer","Liquid cooling carries heat away from a rack of AI accelerators."],["Blade","Compute Blade","Coolant flows through copper microchannels above the processors."],["Silicon Die","Silicon Dies","A silicon interposer links two GPU dies to eight stacks of HBM3e memory."],["Tensor Cores","Tensor Cores","Each cell multiplies and accumulates as data sweeps across the array."],["2nm GAAFET","Gate-All-Around","One metal gate controls current through three silicon nanosheets."],["Si Lattice","Silicon Lattice","Each silicon atom bonds to four neighbors in a vibrating crystal."],["Quantum Core","Quantum Tunneling","Part of an electron wave passes through a barrier higher than its energy."]],Do=["Cinematic","Thermal","Signal","Quantum"],_o=.7,Gt=i=>1.5*Math.LN10*Math.sqrt(1+1.5*(_o-i)),Ro=i=>Math.exp(-2*Gt(i));function Cn(i,e,t){const n=Math.sin(i*3.1+2.081+t*Math.sin(i*24)*4);return I(R(-.69,-.17,n)*R(.04,.7,e)+t*.56)}const V=12;function Pn(){const i=[],e=[],t=[],n=[];for(let o=0;o<V*V;o++)i.push((o*19+Math.floor(o/V)*11+3)%13-6),e.push((o*7+Math.floor(o/V)*3+7)%11-5),t.push((o*5+1)%9);for(let o=0;o<V;o++)for(let s=0;s<V;s++){const a=[t[o*V+s]];for(let r=0;r<V;r++)a.push(a[r]+i[o*V+r]*e[r*V+s]);n.push(a)}return{a:i,b:e,c:t,partial:n}}function Fn(i,e,t,n=0){for(let o=0;o<V;o++)for(let s=0;s<V;s++){const a=o*V+s,r=e-o-s,l=n?(r%n+n)%n:r,c=I(Math.floor(l)+1,0,V);t[a*4]=I(128+i[a][c],0,255),t[a*4+1]=l>=0&&l<V?255:0,t[a*4+2]=c===V?255:0,t[a*4+3]=255}}const F=(i=0,e=0,t=0)=>new U(i,e,t),Wo=i=>new be(i),ht=Math.PI*2,k=[-1,1],Bn=F(0,1,0);function $(i=!1){return{blending:xo,blendSrc:i?zt:bo,blendDst:zt,blendSrcAlpha:go,blendDstAlpha:i?Ct:zt}}function j(i){let e=i>>>0;return()=>(e=Math.imul(1664525,e)+1013904223>>>0,e/4294967296)}function Ne(i,e=[0,0,0],t=[0,0,0]){const n=new Wt;return n.position.set(...e),n.rotation.set(...t),i.add(n),n}function C(i,e,t,n=[0,0,0],o=[0,0,0]){const s=new Rt(e,t);return s.position.set(...n),s.rotation.set(...o),i.add(s),s}const Fe=new Map;function qn(i){const e=[];let t=i;for(;;){const{width:o,height:s}=t,{data:a}=t.getContext("2d").getImageData(0,0,o,s);if(e.push({width:o,height:s,data:new Uint8Array(a.buffer)}),o===1&&s===1)break;const r=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(1,1);r.width=Math.max(1,o>>1),r.height=Math.max(1,s>>1),r.getContext("2d",{willReadFrequently:!0}).drawImage(t,0,0,r.width,r.height),t=r}const n=new gt(e[0].data,i.width,i.height);return n.mipmaps=e,n.magFilter=Dt,n.minFilter=Et,n.needsUpdate=!0,n}function Ie(i,e,t,n=!0,o=""){if(o&&Fe.has(o))return Fe.get(o);const s=typeof document<"u"?document.createElement("canvas"):new OffscreenCanvas(i,e);s.width=i,s.height=e;const a=s.getContext("2d",{willReadFrequently:!0}),r=i*e<=512*512;(r||typeof document>"u")&&(a.translate(0,e),a.scale(1,-1)),t(a,i,e);const l=r?qn(s):new on(s);return l.colorSpace=n?nn:an,l.anisotropy=8,o&&(l.name=o,Fe.set(o,l)),l}function wt(i,e,t,n,o,s=[0,0,0],a=1){return C(i,new O(n,o),new yt({map:e,color:new be().setScalar(a),transparent:!0,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1,depthWrite:!1}),t,s)}function fe(i,e,t,n,o,s=[0,0,0],a="#e6f5ff",r=1){const l=Ie(680,96,(c,d,u)=>{c.fillStyle=a,c.font='bold 74px "Liberation Sans",Arial,sans-serif',c.textAlign="center",c.textBaseline="middle",c.scale(d*.97/c.measureText(e).width,1),c.fillText(e,d*.5/c.getTransform().a,u*.55)});return wt(i,l,t,n,o,s,r)}function jn(){const i=[],e=[],t=[],n=[[.99,-.5],[1,.201],[.973,.377],[.914,.493],[.55,.5],[.46,.397],[.453,-.344]],o=48;for(let a=1;a<n.length;a++){const r=i.length/3;for(let l=0;l<o;l++){const c=l*ht/o,d=1+.202*Math.cos(6*c)+.043*Math.cos(12*c);for(let p=a-1;p<=a;p++){const[b,v]=n[p],g=p<4?b:b*d;i.push(Math.sin(c)*g,v,Math.cos(c)*g),e.push(l/o,v+.5)}const u=r+2*l,h=r+2*((l+1)%o);t.push(u,h,u+1,u+1,h,h+1)}}const s=new de;return s.setAttribute("position",new Z(i,3)),s.setAttribute("uv",new Z(e,2)),s.setIndex(t),s.computeVertexNormals(),s}const Ln={block:new tt,mill:new Nt(1,1,1,1,.095),shaft:new lt(1,1,1,12),round:new lt(1,1,1,32),hex:new lt(1,1,1,6),torx:jn(),bead:new ut(1,8,6),ball:new ut(1,16,10)},Un=new U,at=new mo,En=new vo,oo=new ge,Dn=new U,st=new be,m={polymer:{kind:0,rough:.71},steel:{kind:1,rough:.26},vent:{kind:2,phase:18,rough:.43},brush:{kind:3,rough:.32},crystal:{kind:4,rough:.23}},f={black:1119257,rubber:1251099,iron:3159612,gun:5792105,nickel:11187388,silver:14212835,gold:15844723,brass:13081441,copper:15505513,bronze:11295549,teal:2293723,cyan:1495039,blue:1402623,azure:7727871,amber:16747557,red:16723992,lime:10223433,ice:12709375};class D{constructor(e,t=e.scene){this.rig=e,this.parent=t,this.entries=new Map,this.paths=[],this.halos=[],this.cast=!0}add(e,t,n,o,s=0,a={}){const r=e+((a.kind||0)>=5?"_signal":"");this.entries.has(r)||this.entries.set(r,{profile:e,matrix:[],tint:[],finish:[]});const l=this.entries.get(r);a.q?at.copy(a.q):a.rot?at.setFromEuler(En.set(...a.rot)):at.identity(),oo.compose(Un.set(...t),at,Dn.set(...n)),l.matrix.push(...oo.elements),st.set(o),l.tint.push(st.r,st.g,st.b,a.heat??.24),l.finish.push(a.kind??1,a.strength??a.rough??.43,a.phase??-1,s)}box(e,t,n,o=0,s){this.add(o>0?"mill":"block",e,t,n,o,s)}light(e,t,n,o=1.6,s=-1,a){this.box(e,t,n,0,{kind:5,strength:o,phase:s,heat:.43,rot:a})}ball(e,t,n,o){this.add("ball",e,[t,t,t],n,0,o)}link(e,t,n,o,s={},a="shaft"){const r=F(...t).sub(F(...e)),l=r.length(),c=F(...e).addScaledVector(r,.5);if(l<1e-6)return;const d=new mo().setFromUnitVectors(Bn,r.normalize());this.add(a,c.toArray(),[n,l,n],o,0,{...s,q:d})}pipe(e,t,n,o={}){const s=e instanceof Zo?e:new Jo(e.map(p=>F(...p))),a=new en(s,o.steps??32,t,o.rings??8,o.closed??!1),r=a.attributes.position.count,l=new be(n),c=new Float32Array(r*4),d=new Float32Array(r*4),u=[o.kind??6,o.strength??1,o.phase??0,0],h=[l.r,l.g,l.b,o.heat??.35];for(let p=0;p<r;p++)c.set(h,p*4),d.set(u,p*4);return a.setAttribute("aTint",new Xe(c,4)),a.setAttribute("aFinish",new Xe(d,4)),this.paths.push(a),s}halo(e,t,n,o=.5,s=0,a=-1){const r=Wo(n).multiplyScalar(o);this.halos.push(...e,t,r.r,r.g,r.b,s,a)}build(){const e=this.rig;for(const[t,n]of this.entries){const o=Ln[n.profile].clone(),s=n.tint.length/4;o.setAttribute("aTint",new ee(new Float32Array(n.tint),4)),o.setAttribute("aFinish",new ee(new Float32Array(n.finish),4));const a=new xt(o,n.profile==="mill"?e.mill:e.solid,s);a.instanceMatrix.array.set(n.matrix),a.instanceMatrix.needsUpdate=!0,t.endsWith("_signal")?a.layers.enable(1):this.cast&&a.layers.enable(2),this.parent.add(a)}if(this.paths.length){const t=yn(this.paths,!1),n=C(this.parent,t,e.solid);n.layers.enable(1),this.cast&&n.layers.enable(2)}return this.halos.length&&_n(e,this.parent,this.halos),this.entries.clear(),this.paths.length=0,this.halos.length=0,this.parent}}function _n(i,e,t){const n=new ce().copy(new O),o=new tn(new Float32Array(t),9);n.setAttribute("aPoint",new Mt(o,4,0)),n.setAttribute("aRadiance",new Mt(o,3,4)),n.setAttribute("aFlare",new Mt(o,2,7)),n.instanceCount=t.length/9;const s=C(e,n,new A({uniforms:i.u,transparent:!0,depthWrite:!1,...$(),vertexShader:E+`
    attribute vec4 aPoint;
    attribute vec3 aRadiance;
    attribute vec2 aFlare;
    varying vec2 vUv; varying vec3 rad; varying float spike;
    void main() {
      vUv=uv*2.-1.; spike=aFlare.x;
      float phase=aFlare.y;
      float blink=phase>=0.? .34+.66*smoothstep(-.72,.05,sin(phase*271.+uTime*(2.5+mod(phase,4.)))):1.;
      vec4 pos=(uLocalView*partModel())*vec4(aPoint.xyz,1);
      rad=aRadiance*blink*exp(-uMist*pow(max(0.,-pos.z-uFocus+min(2.35,uFocus*.22)),2.));
      pos.xy+=position.xy*aPoint.w*vec2(1.+spike,1.);
      pos.z+=min(.11,aPoint.w*.12);
      gl_Position=toClip(pos);
    }`,fragmentShader:W+`
    varying vec2 vUv; varying vec3 rad; varying float spike;
    void main() {
      vec2 xy=vUv*vec2(1.+spike,1.);
      float d=length(xy);
      float f=gauss(3.*d)*.19+gauss(7.*d)*.42+gauss(15.*d);
      f+=spike*gauss(vUv.y*70.)*gauss(vUv.x*2.7)*.33;
      gl_FragColor=vec4(rad*f*(uMode==2?.11:1.),1.);
    }`}));s.frustumCulled=!1,s.renderOrder=6,s.layers.enable(1)}class Ae{constructor(e,t){this.index=e,this.scene=new po,this.cfg=t,this.u=se({uTime:0,uSamplePhase:0,uVoltage:.7,uBiasTime:0,uKick:0,uBurst:0,uAge:0,uGate:0,uMode:1,uIndex:e,uFocus:1,uMist:t.mist??.026,uFog:Wo(t.fog??595246),uSurface:wn(),uLightMap:new ge,uShadow:null,uPenumbra:0,uSize:new Y(1280,720),uEye:F(),uBasis:new bt,uUnit:1,uInverseFrame:new ge,uLocalView:new ge}),this.solid=eo(this,!1),this.mill=eo(this,!0),this.tick=[],this.labels=[]}synchronize(){const e=this.u,t=this.scene.matrixWorld,n=e.uInverseFrame.value.copy(t).invert();e.uEye.value.copy(this.cam.position).applyMatrix4(n);const o=e.uUnit.value=t.getMaxScaleOnAxis();e.uBasis.value.setFromMatrix4(t).multiplyScalar(1/o),e.uFocus.value=this.cam.position.length()/o;const s=e.uLocalView.value.multiplyMatrices(this.cam.matrixWorldInverse,t);s.multiplyScalar(1/o),s.elements[15]=1}update(e,t,n,o){const s=this.u,a=e.time-e.tokenTime-this.index*.127;s.uTime.value=e.time,s.uBiasTime.value=e.biasTime,s.uKick.value=e.priorKicks[this.index]+(e.tokenTime>=0?e.tokenStrength*R(0,1.64,a):0),s.uVoltage.value=e.voltage,s.uMode.value=e.mode,s.uAge.value=I(a,-2,10),s.uBurst.value=e.tokenStrength*R(-.12,.1,a)*(1-R(1.15,1.84,a)),s.uGate.value=Cn(e.time,e.voltage,s.uBurst.value),s.uSize.value.set(n,o);for(const r of this.tick)r(t,e,s)}}function qe(i,e,t,n=42,o=.32){const s=j(n),a=[];for(let c=0;c<e;c++)a.push((s()-.5)*t*2,(s()-.5)*t*1.4,(s()-.6)*t*1.7);const r=new de;r.setAttribute("position",new Z(a,3));const l=new A({uniforms:{...i.u,...se({alpha:o})},transparent:!0,depthWrite:!1,...$(),vertexShader:E+`
    varying vec3 col; uniform float alpha;
    void main(){
      float id=hash(position.xy);
      vec3 p=position + vec3(.24*sin(uTime*.45+id*112.),.28*cos(uTime*.51+id*731.),.07*sin(id+uTime));
      vec4 mv=(uLocalView*partModel())*vec4(p,1.);
      float weight=(.19+.81*pow(id,6.))*(.62+.38*sin(uTime*1.05+position.x*5.));
      col=mix(vec3(.16,.53,1.),vec3(.87,.95,1.),id)*alpha*weight*smoothstep(.23,3.,-mv.z);
      gl_Position=toClip(mv);
      float size=uSize.y*(.008+.052*id*id*id)/max(.01,-mv.z);
      if(uIndex==6.)size*=1.42;
      col*=min(1.,size*size);
      gl_PointSize=clamp(size,1.,19.);
    }`,fragmentShader:`
    varying vec3 col;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      float f=exp2(-7.*dot(p,p));
      gl_FragColor=vec4(col*f,1.);
    }`});i.scene.add(new _t(r,l))}const no=-3.19,Vo=Math.PI/2,Rn=[556993,14571811],X=m.steel,Ce=m.polymer,Qe={kind:1,rough:.21},No=9411501;function Wn(){return Ie(1024,128,(i,e,t)=>{i.fillStyle="#c5f3ff";for(let n=0;n<3;n++)i.beginPath(),i.moveTo(10+n*32,103),i.lineTo(56+n*32,22),i.lineTo(80+n*32,22),i.lineTo(34+n*32,103),i.fill();i.font='bold 94px "Liberation Sans",sans-serif',i.letterSpacing="10px",i.fillText("AXIOM",180,98),i.fillStyle="#84a6ba",i.fillRect(624,19,3,90),i.font="bold 82px monospace",i.letterSpacing="5px",i.fillText("X–01",695,94);for(let n=0;n<4;n++)i.fillRect(952+n*13,28,5,70)})}function Vn(i){const e=new Pe(4,4,{generateMipmaps:!0,minFilter:Et}),t=new A({uniforms:{...i.u,...se({mirror:e.texture})},vertexShader:E+`
      varying vec3 world;
      void main(){
        vec4 p=partModel()*vec4(position,1);
        world=p.xyz; gl_Position=toClip(uLocalView*p);
      }`,fragmentShader:W+xe+`
      varying vec3 world; uniform sampler2D mirror;
      void main(){
        vec2 q=world.xz;
        vec2 tile=abs(fract(q/1.38+.5)-.5);
        vec2 fw=max(fwidth(q)/1.38,vec2(.0001));
        float joint=min(tile.x/fw.x,tile.y/fw.y);
        vec2 uv=gl_FragCoord.xy/uSize;
        float grain=(hash(floor(q*560.))-.5)*.694;
        float streak=noise(q*vec2(36.,520.))-.5;
        uv+=vec2(.00089,.00247)*(grain+streak);
        float fres=pow(1.-normalize(uEye-world).y,2.);
        vec3 reflected=textureLod(mirror,uv,1.88-fres*1.23).rgb;
        float stone=noise(q*6.)*.12+hash(floor(q/1.38+.5))*.17+grain*.22+streak*.16;
        float lane=abs(q.x);
        float stripe=lineAA(lane-3.58,.025)+lineAA(lane-3.67,.008);
        vec3 base=vec3(.008,.011,.015)*(.64+stone);
        base+=stripe*vec3(.123,.127,.113);
        if(abs(lane-4.06)<.23) {
          base*=.19+.7*smoothstep(.63,.81,abs(sin(q.y*52.)));
        }
        float shade=smoothstep(-.1,.46,max(lane-1.57,abs(q.y)-1.35));
        float water=smoothstep(.43,.69,noise(q*vec2(3.,1.8))*.618+.41*noise(q*5.));
        float wear=gauss((lane-2.18)*2.6);
        float split=abs(fract(q.y/1.38+.5)-.5);
        float marker=(step(.13,split)*step(split,.22))*lineAA(lane-3.704,.034);
        vec3 col=base+reflected*(.214+.94*fres+water*.178+wear*.091);
        // The grazing strip lights are set back into the grille. Let a
        // little of their light scatter in the water film along the drain.
        float apron=gauss((lane-4.38)*4.57);
        float pattern=.7+.3*smoothstep(.018,.15,abs(fract((q.y+20.)/3.03)-.5));
        col+=apron*pattern*vec3(.044,.124,.173)*(.61+.48*water+.12*grain);
        col+=mix(vec3(.014,.063,.141),vec3(.123,.037,.014),step(.0,q.x))*
          gauss((lane-1.515)*2.19)*(.293+water*.21)*smoothstep(.09,2.7,q.y);
        // Low-angle spill from the cold white service bar under the bay.
        float sill=gauss((q.y-1.72)*2.52)*gauss(q.x*.756);
        col+=vec3(.048,.168,.246)*sill*(.68+.23*water+.094*streak);
        col+=vec3(.151,.091,.029)*marker;
        vec2 recess=abs(tile*1.38-.068);
        float rivet=length(recess);
        col*=1.-.88*(1.-smoothstep(.01,.019,rivet));
        col+=vec3(.093,.121,.137)*lineAA(rivet-.019,.0013)*.36;
        col*=.29+.71*smoothstep(.15,.93,joint);
        col+=vec3(.021,.028,.031)*gauss((joint-1.02)*4.);
        col*=shade;
        if(uMode==2) col=vec3(.095+luma(col)*.18);
        gl_FragColor=vec4(foggy(col,length(world-uEye)),1.);
      }`}),n=C(i.scene,new O(50,80),t,[0,no,-9],[-Vo,0,0]);i.before=(o,s,a)=>{if(e.texture.type=o.extensions.has("EXT_color_buffer_float")?Te:ct,e.setSize(Math.ceil(s*.76),Math.ceil(a*.76)),i.u.uUnit.value>5.8)return;const r=i.scene,l=r.position.clone();r.scale.y=-1,r.position.add(F(0,2*no,0).applyQuaternion(r.quaternion)),r.updateWorldMatrix(!0,!0),i.synchronize(),n.visible=!1,o.setRenderTarget(e),o.render(r,i.cam),n.visible=!0,r.scale.y=1,r.position.copy(l),r.updateWorldMatrix(!0,!0),i.synchronize()}}function Nn(i){const e=new D(i);e.cast=!1,e.box([0,4.54,-6],[13,.3,40],f.iron);for(const t of k){for(const n of[1.32,2.17,3.64,4.05,4.7])e.box([t*n,4.18,-4],[.128,.22,35],f.gun,.025),e.box([t*n,4.04,-4],[.16,.061,35],f.black);for(let n=0;n<7;n++){const o=(2.42+.156*n)*t;e.link([o,3.935,-21],[o,3.935,13],.072,[f.rubber,f.iron,2180467,10701858][n%4])}for(let n=-18;n<14;n+=.58)e.box([t*2.97,3.78,n],[1.59,.075,.09],f.gun);for(let n=-20;n<13;n+=3.03)e.box([t*1.72,4.11,n],[.72,.21,2.95],f.gun),e.box([t*1.72,3.993,n],[.5,.08,2.9],f.black),e.light([t*1.72,3.94,n],[.235,.026,2.72],14742524,4.24),e.box([t*1.72,3.965,n+1.421],[.532,.103,.084],f.iron,.012),e.light([t*1.72,3.933,n+1.365],[.346,.021,.021],10803701,1.1),e.light([t*4.39,3.27,n],[.033,.04,2.82],10540772,2.28),e.halo([t*1.71,3.91,n],3.32,11784928,.249),e.box([t*4.62,-3.12,n],[.41,.14,3.03],f.gun),e.light([t*4.4,-3.095,n],[.026,.024,2.68],10013917,2.68),e.box([t*4.65,3.36,n],[.64,.15,3],f.gun,.018)}for(let t=-20;t<14;t+=1.51){e.box([0,4.26,t],[2.4,.21,1.43],2768976,0,m.vent),e.box([0,4.08,t],[2.59,.08,.058],No);for(let n=0;n<13;n++)e.box([(n-6)*.18,4.12,t],[.12,.06,1.35],f.rubber)}for(const t of k)for(let n=0;n<11;n++){let o=.32+n*.086;e.pipe([[o*t,2.96,-.62],[o*t,3.58,-.8],[(.6+o)*t,3.98,-1.35],[(.95+o)*t,4.24,-3.68]],.04,n%5===0?8933177:f.gun,{kind:1,strength:.43,steps:22})}e.build()}function In(i,e){const t=j(34106+(e+1)),n=Ne(i.scene,[e*4.84,0,0],[0,-e*Vo,0]),o=new D(i,n);o.cast=!1;for(let s=-8;s<5;s++){const a=s*2.59;o.box([a,0,-.91],[2.55,6.31,1.64],f.black,.035,Ce),o.box([a,0,-.078],[2.32,5.99,.18],f.iron,0,{...m.vent,phase:15});for(const r of k){o.box([a+r*1.22,0,.027],[.099,6.18,.18],f.gun,.018),o.box([a+r*1.104,0,.038],[.073,5.67,.12],f.iron),o.light([a+r*1.18,2.67,.121],[.014,.211,.013],s%3===0?8441050:10138814,1.635),o.box([a+r*1.16,-.12,.167],[.06,.72,.13],f.nickel,.02),o.box([a+r*1.112,-.12,.18],[.041,.754,.077],f.black,.014,Ce);for(const l of k)o.box([a+r*1.172,l*.327-.12,.222],[.072,.047,.054],f.gun,.009,X),o.link([a+r*1.172,l*.327-.12,.231],[a+r*1.172,l*.327-.12,.251],.018,f.iron,Qe,"hex");o.box([a+r*1.181,1.572,.132],[.018,1.756,.016],7440018,.006,m.brush),o.box([a+r*1.181,-1.68,.132],[.017,1.566,.018],6583429,.006,m.brush)}for(let r=-9;r<=9;r++){const l=r*.28;if(o.box([a,l,.04],[2.08,.225,.09],r%5?2238765:2962231,0,{kind:2,phase:26,rough:.531}),o.box([a,l-.114,.092],[2.1,.02,.02],f.black),(r+10)%5===0)for(const d of k)o.box([a+.83*d,l-.134,.158],[.431,.032,.11],f.gun,.01),o.link([a+.906*d,l-.133,.197],[a+.906*d,l-.133,.217],.027,f.black,{},"hex");o.box([a-.905,l,.124],[.32,.116,.069],f.black);const c=t()>.85?f.amber:t()>.55?9358983:5883335;for(let d=0;d<5;d++)t()>.28&&o.light([a-1.02+d*.058,l,.165],[.021,.024,.011],c,1.8,t()*5);if(r%3===0&&(o.light([a+.927,l,.1],[.076,.019,.019],9621221,1.98),o.halo([a+.97,l,.13],.471,f.cyan,.172,.35)),r%4===0)for(let d=0;d<7;d++)o.box([a-.57+d*.173,l,.104],[.118,.158,.06],f.black),o.light([a-.57+d*.173,l+.04,.142],[.024,.012,.012],t()>.37?7782115:16756316,1.146,t()*6)}if(o.box([a,2.931,.018],[2.24,.387,.22],f.iron),o.box([a,-2.926,.014],[2.28,.314,.16],f.iron),o.light([a-.53,2.941,.132],[.413,.014,.016],13427437,1.196),Math.abs(s)<5&&fe(n,"R "+(50+s+e*12),[a+.62,2.925,.136],.55,.21,[0,0,0],"#d4eaff"),s%2===0){const r=(s%4===0?5:7)*.28,l=(s%3===0?6:5)*-.28;for(const c of[l,r]){o.box([a+.608,c,.127],[.436,.202,.104],3422268,.014,X),o.box([a+.608,c,.186],[.365,.157,.046],f.black,.007,Ce),o.light([a+.611,c+.085,.184],[.087,.013,.007],f.teal,.975);for(let d=0;d<4;d++){const u=a+.494+d*.077;o.box([u,c,.213],[.071,.088,.045],9608614,.007),o.box([u,c,.256],[.056,.066,.081],f.iron,.008,Ce)}}for(let c=0;c<4;c++){const d=a+.494+c*.077;o.pipe([[d,r,.285],[d,r-.012,.384],[a+.74+c*.042,r-.208,.499+c*.014],[a+.824+c*.041,r-.694,.401],[a+.823+c*.041,l+.66,.403],[a+.692+c*.052,l+.211,.451+c*.012],[d,l+.023,.365],[d,l,.285]],.018,c===0?3701160:2107178,{kind:c?1:6,strength:.44,steps:27,rings:6,phase:s*.285})}for(const c of[r-.694,l+.66])o.box([a+.885,c,.26],[.132,.064,.345],f.iron,.012),o.box([a+.885,c,.403],[.196,.055,.069],4541522,.009),o.box([a+.885,c,.439],[.089,.034,.011],f.nickel)}}o.build()}function Hn(i){const e=new D(i);e.cast=!1;const t=-11.18;e.box([0,.31,t],[9.8,7.6,.36],f.iron),e.box([0,3.639,t+.58],[9.66,.287,1.692],f.gun,.059);for(let n=-26;n<=26;n++)e.box([n*.18,3.126,t+.42],[.106,.67,.21],f.black);for(const n of k){e.box([1.16*n,-.57,t+.26],[2.22,5.16,.19],f.gun,0,m.vent),e.box([1.16*n,.52,t+.37],[1.48,1.71,.11],f.black,.032),e.light([1.19*n,.59,t+.43],[1.27,1.5,.01],3048368,.31);for(let o=0;o<4;o++)e.box([n*1.18,o*.36+.01,t+.45],[1.42,.071,.031],f.iron);e.box([n*2.4,-.52,t+.32],[.23,5.34,.32],f.gun),e.light([n*2.39,-.54,t+.509],[.058,5.25,.05],f.ice,4.4),e.halo([n*2.42,1.96,t+.53],4.611,11198463,.618,.28),e.box([n*3.486,1.52,t+.59],[.29,2.368,.062],f.gun,.025,m.brush),e.box([n*3.486,1.52,t+.631],[.193,2.21,.024],f.black);for(let o=0;o<3;o++)e.light([n*3.486,.823+.666*o,t+.659],[.057,.573,.015],16764061,2.68);e.halo([n*3.486,1.52,t+.67],1.846,16755826,.34,2.4);for(let o=0;o<6;o++)e.box([n*(2.92+.26*o),-.28,t+.34],[.2,6.46,.37],o%2===1?f.iron:f.black),e.light([n*3.48,-2.81+o*.25,t+.59],[.37,.016,.034],f.amber,1.65)}e.light([0,2.26,t+.456],[4.84,.119,.061],f.ice,3.8),e.halo([0,2.19,t+.52],6.6,9297919,.83,1.4),e.build()}function On(i){const e=new D(i);e.box([0,0,-.237],[3.18,6.28,1.86],f.black,.094,Ce);for(const t of k){e.box([0,t*1.673,1.16],[3.14,2.775,.1],f.iron,.048,m.vent),e.box([t*1.61,0,.005],[.087,6.21,2.35],f.gun,.032),e.box([t*1.665,0,0],[.044,5.76,2.004],f.iron,0,Ce);for(let n=0;n<22;n++)e.box([t*1.707,0,(n-10.5)*.088],[.06,5.7,.025],n%4===1?f.gun:f.black);e.box([t*1.531,0,1.29],[.14,6.19,.23],4738903,.026,m.brush),e.box([t*1.571,0,1.414],[.059,6.019,.073],f.black,.01),e.light([t*1.581,.065,1.46],[.011,5.81,.008],12308180,.93);for(let n=-2;n<=2;n++)e.halo([t*1.736,n*1.31,1.202],2.94,t>0?16745797:4573951,.087);e.box([t*1.348,-.019,1.24],[.16,5.38,.12],f.iron,.016);for(let n=-11;n<=11;n++)e.link([t*1.52,.253*n,1.405],[t*1.52,.253*n,1.439],.026,f.black,{},"hex"),e.link([t*1.52,.253*n,1.431],[t*1.52,.253*n,1.443],.014,f.silver,{},"hex");for(const n of[-2.93,2.93])e.box([t*1.623,n,.02],[.09,.245,2.21],f.nickel,.023,m.brush),e.box([t*1.635,n,1.178],[.032,.147,.18],f.gun),e.halo([t*1.584,n,1.49],.64,f.ice,.32,1.1)}e.box([0,-3.079,0],[3.42,.248,2.97],f.iron,.064),e.box([0,-2.801,1.242],[3.001,.369,.32],f.gun,.026,m.vent);for(const t of[3.09,2.637,-2.593,-2.986])e.box([0,t,1.282],[3.26,.09,.252],No,.022,m.brush);e.box([0,2.857,1.278],[3.14,.377,.245],f.iron,.02,m.brush);for(const t of k)for(let n=0;n<9;n++)e.box([t*(.874+n*.063),2.842,1.41],[.032,.221,.034],f.black,.008,{rot:[0,0,-.33]});wt(i.scene,Wn(),[.02,2.859,1.404],1.578,.202,[0,0,0],1.11),e.light([0,2.63,1.42],[2.99,.015,.02],14609136,1.81),e.light([0,-2.984,1.422],[2.98,.009,.014],6137287,1.17),e.box([0,-3.103,1.482],[1.814,.08,.027],f.black,.008),e.light([0,-3.128,1.502],[1.672,.009,.018],10343146,1.63);for(let t=0;t<18;t++)e.box([(t-8.5)*.157,-2.819,1.406],[.129,.27,.066],f.iron,.017),e.light([(t-8.5)*.157,-2.887,1.444],[.023,.011,.013],t%4?9883099:16758386,1.84,t*.39);e.build()}function Gn(i,e,t,n){const o=Math.abs(t)===2||Math.abs(t)===4,s=o?4607313:2633268;i.box([0,e,1.333],[2.355,.443,.252],s,.021,m.brush),i.box([0,e,1.471],[2.178,.368,.068],f.iron,.013,m.vent);for(const a of k){i.box([a*.786,e+.164,1.499],[.478,.054,.062],1317407,.006),i.box([a*.857,e+.165,1.536],[.217,.032,.015],9936281);for(let r=0;r<20;r++)i.box([a*(.764+r*.009),e+.162,1.546],[r%3?.003:.006,.024,.006],659476)}i.box([0,e+.208,1.486],[2.319,.033,.09],o?f.nickel:f.gun,.01,X),i.box([0,e-.213,1.4],[2.304,.052,.19],f.black,.011,Ce);for(const a of k){i.box([a*1.076,e,1.538],[.139,.348,.091],o?f.nickel:f.gun,.016,X);for(const r of k)i.link([a*.965,e+r*.135,1.5],[a*.965,e+r*.135,1.68],.039,f.gun),i.link([a*1.069,e+r*.12,1.578],[a*1.069,e+r*.12,1.602],.031,f.rubber,{},"hex");i.link([a*.965,e+.15,1.68],[a*.965,e-.15,1.68],.036,f.nickel,X),i.box([a*.54,e,1.527],[.454,.275,.072],f.black,.021);for(let r=0;r<3;r++){const l=a*(.385+r*.153);i.box([l,e-.027,1.58],[.124,.154,.09],f.nickel,.009),i.box([l,e-.017,1.63],[.102,.093,.02],f.black);const c=n()*9;i.light([l,e+.094,1.579],[.041,.018,.013],r===0?14649660:8775809,2.9,c),i.halo([l,e+.094,1.602],.163,r===0?14649660:8775809,.25,.22,c)}i.box([a*.821,e,1.537],[.083,.295,.08],a<0?1327189:7613974,.012),i.link([a*.817,e+.009,1.535],[a*.817,e+.009,1.744],.061,f.nickel,X,"hex"),i.light([a*.217,e,1.534],[.018,.226,.019],f.ice,.88)}if(o){i.box([0,e,1.553],[.484,.276,.077],f.black,.01);for(let a=0;a<9;a++){const r=(a-4)*.049;i.box([r,e+.012,1.594],[.032,.183,.041],f.gun),i.light([r,e-.079,1.621],[.025,.033,.013],a%4===2?f.amber:f.teal,1.84,n()*11)}i.light([0,e+.136,1.591],[.46,.015,.025],f.azure,1.14)}else{i.box([0,e,1.515],[.364,.236,.07],f.gun,.01,{...m.vent,phase:21}),i.box([0,e-.139,1.524],[.231,.028,.03],f.black,.004);for(let a=-6;a<=6;a++)i.light([a*.016,e-.139,1.542],[.012,.008,.006],a%5?6677196:16760662,1.76,n()*11)}}function $n(i,e){const t=new D(i),n=1.353*e,o=Rn[(e+1)/2],s=1.713,a=e<0?7259886:16755297,r=e<0?1336214:11289122;t.pipe([[n,-2.91,1.22],[n,-2.725,s],[n,-2.37,s],[n,2.35,s],[n,2.7,s],[n,3.13,1.22]],.094,o,{kind:8,strength:1.27,steps:96,rings:32,heat:e<0?.067:.78}),t.link([n+e*.132,-2.735,1.51],[n+e*.132,2.735,1.51],.036,f.nickel,X),t.link([n-e*.114,-2.627,1.574],[n-e*.114,2.627,1.574],.032,f.gun,X),t.link([n+e*.126,-2.719,1.723],[n+e*.126,2.719,1.723],.017,11319229,X);for(let l=-5;l<=5;l++){const c=l*.483;t.link([n,c-.071,s],[n,c+.071,s],.118,6845568,Qe,"round");for(const v of k){const g=(x,y,w,M,z="round")=>t.link([n,c+v*x,s],[n,c+v*y,s],w,M,Qe,z);g(.03,.039,.119,f.black),g(.068,.098,.124,f.nickel,"hex"),g(.097,.114,.104,f.rubber),g(.113,.127,.112,f.silver),g(.129,.135,.1,r),t.link([n+e*.133,c+v*.061,1.51],[n+e*.133,c+v*.093,1.51],.047,7963785,Qe,"hex")}if(t.box([n-e*.143,c,1.537],[.19,.087,.203],3422781,.024),t.halo([n,c-.211,s+.056],.643,o,.182,.45),t.light([n+e*.09,c+.237,s+.014],[.006,.176,.009],a,.61),l===0)continue;for(const[v,g,x,y,w]of[[1.339,1.237,.078,f.nickel,"round"],[1.257,1.209,.094,f.gun,"hex"],[1.207,1.173,.079,r,"round"],[1.173,1.112,.065,f.nickel,"round"]])t.link([e*v,c,s],[e*g,c,s],x,y,Qe,w);for(let v=0;v<4;v++){const g=1.121+.014*v;t.link([e*g,c,s],[e*(g+.007),c,s],.067,f.gun)}const d=.126+.047*Math.sin(l*2.56-e*2.13),u=.036*Math.cos(l*.91+e),h=[[e*1.144,c,s],[e*1.076,c+d*.31,s+.081+u],[e*(.949+u),c+d,s+.161+u],[e*.818,c+.044,s+.109],[e*.817,c+.009,1.692]];e>0&&h.reverse(),t.pipe(h,.042,o,{kind:7.91,strength:.716,steps:24,rings:16,phase:40,heat:e<0?.12:.72});for(const[v,g,x,y]of[[1.591,1.662,.074,f.nickel],[1.662,1.683,.073,f.iron],[1.683,1.728,.061,r],[1.719,1.765,.056,f.silver]])t.link([e*.817,c+.009,v],[e*.817,c+.009,g],x,y,X,"round");const p=(Math.abs(l)%2===0?-.119:-.243)+Math.sin(l*2.5+e)*.033,b=c+p;t.link([e*1.061,b-.136,1.965],[e*1.043,b+.012,1.976],.016,f.gun),t.box([e*1.231,b-.148,1.5],[.125,.155,.154],f.black,.014),t.box([e*1.04,b-.058,1.995],[.044,.144,.026],f.iron,.005),t.box([e*1.04,b-.063,2.011],[.012,.112,.006],f.nickel);for(let v=0;v<3;v++){const g=(.388+v*.152)*e;t.box([g,c-.024,1.691],[.101,.086,.133],1448479,.008,m.polymer),t.box([g,c+.018,1.72],[.073,.009,.115],6909553),t.box([g,c-.021,1.769],[.081,.073,.05],f.gun,.007),t.box([g,c-.014,1.794],[.075,.048,.009],f.black)}for(let v=0;v<11;v++){const g=v*.0113,x=(.388+Math.floor(v/4)*.152+(v%4-1.5)*.017)*e,y=[[x,c-.014,1.792],[x,c-.014,1.861+g*.44],[x+.042*e,c-.061-g*.41,1.925+g*.482],[(.704+g*1.33)*e,b+.032-g,1.948+g*.324+u],[(1.026+g*.44)*e,b-.009-g,1.964+g*.17],[(1.16+g*.53)*e,b-.132-g,1.822+g*.476],[(1.209+g*.427)*e,b-.147-g*.462,1.536]],w=e<0?v%4?2538239:9624572:v%5?16738105:16760410;t.pipe(y,.0064,w,{kind:6,strength:v%3===0?2.227:.751,steps:28,rings:6,phase:.161*l+v*.071+.097*e,heat:e<0?.22:.54})}}t.build()}function Kn(i){const e=new D(i);for(const t of k){const n=t*1.856;e.box([n,-.04,.155],[.445,6.124,2.323],1974822,.032,m.steel),e.box([n,-.031,1.337],[.428,6.013,.09],5792104,.026,m.brush),e.box([n,-.022,1.385],[.391,5.948,.014],856082,0,m.polymer),e.box([n+t*.229,-.02,.24],[.097,5.976,2.212],3488835,.024,m.brush);for(const o of k){e.box([n+o*.174,0,1.412],[.021,5.637,.078],f.gun,.008),e.box([n+o*.225,0,1.326],[.013,5.836,.064],f.nickel);for(const s of k)e.box([n+o*.164,s*2.841,1.409],[.075,.212,.077],f.nickel,.013),e.link([n+o*.164,s*2.832,1.442],[n+o*.164,s*2.832,1.459],.021,f.black,{},"hex")}for(let o=-5;o<=5;o++){const s=o*.495;e.box([n,s,1.415],[.265,.464,.076],2370609,.013,{...m.vent,phase:28});for(let a=-4;a<=4;a++)e.box([n,s+.041*a,1.457],[.223,.01,.026],4344139);if(o%3===0){e.box([n,s-.201,1.47],[.202,.049,.049],1119255,.009);for(let a=0;a<4;a++)e.light([n-.071+a*.037,s-.2,1.497],[.013,.017,.007],a===0?16746564:f.teal,1.1,o*.72+a)}for(let a=0;a<6;a++){const r=s-.192+.076*a;e.box([t*2.122,r,.185],[.021,.031,2.004],3159611)}}for(let o=-1;o<=1;o++){const s=o*1.771;e.link([n-t*.201,s-.329,1.496],[n-t*.201,s+.329,1.496],.024,f.nickel,X);for(const a of k)e.link([n-t*.201,s+.316*a,1.403],[n-t*.201,s+.316*a,1.512],.033,f.gun)}e.box([n,.001,-1.042],[.396,6.346,.26],f.iron,.041),e.box([n,-3.085,.039],[.542,.167,2.886],f.iron,.031),e.box([n,3.056,.07],[.536,.169,2.69],f.gun,.036,m.brush);for(let o=0;o<8;o++){const s=t*(1.744+o*.041);e.pipe([[s,3.023,.206],[s,3.357,.15],[s-.177*t,3.622,-.573],[s-.609*t,3.869,-2.688]],.019,o%3?1382940:4404011,{kind:1,strength:.36,rings:6,steps:18})}for(const o of k)fe(i.scene,o>0?t>0?"R   /   02":"L   /   01":"A    X    7",[n,o*2.853,1.421],.217,.054,[0,0,0],"#b4babc",.85)}e.build()}function Qn(i){const e=new A({uniforms:i.u,transparent:!0,depthWrite:!1,side:Le,vertexShader:E+`
      varying vec3 world, normalW;
      varying vec2 vUv;
      void main(){
        vUv=uv;
        vec4 p=partModel()*vec4(position,1.);
        world=p.xyz;
        normalW=normalize(mat3(partModel())*normal);
        gl_Position=toClip(uLocalView*p);
      }`,fragmentShader:W+xe+`
      varying vec3 world,normalW;
      varying vec2 vUv;
      void main(){
        vec3 ray=normalize(world-uEye);
        vec3 r=reflect(ray,normalW);
        float fres=pow(sat(1.-abs(dot(normalW,ray))),3.);
        float d=(3.98-world.y)/max(.001,r.y);
        vec3 p=world+r*d;
        float ceiling=gauss((abs(p.x)-1.72)/.245)*smoothstep(.02,.18,r.y);
        float spec=ceiling*(.6+.4*smoothstep(.08,.19,abs(fract(p.z/3.)-.5)));
        float edge=min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y)*3.29);
        float rim=lineAA(edge-.009,.0018);
        float shade=gauss((abs(r.x+r.y*.49)-.31)/.055)*.49;
        float a=(.031+spec*.182+fres*.233+shade*.068+rim*.27);
        vec3 col=vec3(.009,.019,.027)+vec3(.54,.733,.87)*(rim+spec+fres+shade*.35);
        if(uMode!=1)a*=.12;
        gl_FragColor=vec4(col,a);
      }`});for(const t of k){const n=new D(i),o=Ne(i.scene,[t*1.58,0,2.113]),s=new D(i,o);s.cast=!1;for(const r of[-2.51,2.51])n.box([t*1.59,r,1.754],[.081,.231,.685],f.iron,.022),n.link([t*1.58,r-.136,2.113],[t*1.58,r+.136,2.113],.06,f.nickel,X),s.box([-.082*t,r,0],[.134,.132,.054],f.gun,.012);for(const r of[-2.637,2.637])s.box([-.79*t,r,0],[1.569,.042,.04],f.iron,.007);const a=C(o,new O(1.558,5.25),e,[-.79*t,0,0]);a.renderOrder=4,i.tick.push(r=>{o.rotation.y=t*(.096+1.48*R(.018,.382,r))}),n.build(),s.build()}}function Yn(i){const e=new D(i);for(const t of k){e.box([t*.72,0,1.257],[.774,.429,.744],f.iron,.022,m.brush),e.box([t*.685,0,1.627],[.624,.389,.076],2634302,.009,m.vent),e.box([t*1.056,0,1.682],[.161,.381,.19],f.nickel,.02,X),e.light([t*1.052,0,1.784],[.028,.255,.012],8770787,3.68),e.halo([t*1.052,0,1.818],.84,11329023,.787,.96),e.box([0,t*.218,1.598],[1.986,.026,.154],f.nickel,.008,m.brush),e.light([0,t*.219,1.677],[1.918,.0038,.006],8701658,1.61),e.light([0,t*.195,1.649],[.616,.006,.007],10148079,2.146),e.halo([0,t*.195,1.662],.462,10612479,.337,.438),e.box([0,t*.205,1.677],[.543,.009,.006],f.iron,.0016);for(let o=-16;o<=16;o++)e.box([o*.0157,t*.205,1.681],[.011,.005,.003],o%4===0?f.nickel:f.gun);for(let o=0;o<17;o++){const s=t*(.497+o*.024);e.box([s,0,1.664],[.012,.27,.054],f.gun,.002,m.steel),o%4===0&&e.light([s,-.074,1.693],[.007,.061,.008],f.teal,2,o*.127)}e.box([t*.417,0,1.668],[.105,.331,.079],f.black,.008);for(let o=0;o<7;o++){const s=o*.041-.119;e.box([t*.413,s,1.711],[.088,.031,.02],f.gun,.004),e.box([t*.414,s,1.722],[.074,.021,.004],f.black,.002);for(let a=-2;a<=2;a++)e.light([t*.414+a*.012,s,1.725],[.009,.008,.003],o===6?f.amber:f.ice,2.1,.134*o+.02*a)}const n=t<0?f.cyan:f.amber;e.halo([t*.374,.009,1.732],.49,n,.427,.728),e.light([t*.344,0,1.665],[.0057,.332,.029],n,1.37);for(const o of k){e.box([t*.329,o*.187,1.473],[.105,.035,.365],f.nickel,.01,m.brush),e.link([t*.33,o*.187,1.646],[t*.33,o*.187,1.671],.012,f.iron,m.steel,"hex"),e.link([t*.33,o*.187,1.67],[t*.33,o*.187,1.673],.009,f.nickel,m.brush,"round"),e.link([t*.33,o*.187,1.672],[t*.33,o*.187,1.674],.005,f.black,{},"hex");for(let s=-2;s<=2;s++)e.box([t*(.298+s*.0051),o*.187,1.655],[.003,.021,.004],f.gun)}}e.build()}function Xn(){const i=new Ae(0,{fog:728619,mist:.0032}),e=j(111024);Vn(i),Nn(i),Hn(i),On(i),Kn(i);for(const n of k)In(i,n),$n(i,n);const t=new D(i);for(let n=-5;n<=5;n++)n!==0&&Gn(t,n*.483,n,e);return t.build(),Yn(i),Qn(i),qe(i,2312,10.28,947,.273),i.labels=[[[1.36,1.69,1.72],"Coolant return","Warm manifold"],[[-1.36,-.723,1.72],"Coolant supply","Cold manifold"]],i}const Zn=`// Flow under the optical flat. Physical fins below are visible through the
// fluid. A displaced sheet expresses the much smaller entrained bubbles.
varying vec2 q;
varying vec3 pos;
void main(){
  vec3 v=normalize(uEye-pos);
  vec2 edge=min(q,1.-q)*vec2(1.476,1.);
  float bevel=1.-smoothstep(.003,.019,min(edge.x,edge.y));
  vec3 n=normalize(vec3(sign(.5-q.x)*(1.-smoothstep(.0,.017,edge.x))*.41,1.,
    sign(q.y-.5)*(1.-smoothstep(.0,.017,edge.y))*.41));
  vec3 r=uBasis*reflect(-v,n);
  vec3 ray=refract(-v,n,1./1.483);
  vec2 p=q-ray.xz*vec2(.009,-.013);
  float t=uTime+uBiasTime*.16, manifold=smoothstep(.371,.438,abs(p.x-.5));
  float row=(p.y-.5)*52.;
  float channel=floor(row);
  float speed=.387+.189*hash(vec2(channel,15.31));
  float drift=p.x-speed*t;
  float eddy=noise(vec2(p.x*7.2-t*2.13,p.y*4.1));
  vec2 stream=vec2(p.x*24.-t*10.,p.y*48.);
  float curl=noise(stream*.45+vec2(.56,1.)*eddy*2.7);
  float filaments=noise(stream*vec2(.72,1.84)+curl*3.28);
  float wakes=pow(sat(filaments*1.24-.13),3.);
  float path=abs(fract(row)-.5);
  float line=1.-smoothstep(.156,.417,path);
  line=mix(.644,line,1.-smoothstep(.6,1.36,fwidth(row)));
  float glint=gauss(29.*(fract(drift+channel*.137)-.5));
  float dye=smoothstep(.172,.884,p.x+.16*(eddy-.5));
  vec3 fluid=mix(vec3(.009,.211,.431),vec3(.004,.133,.189),smoothstep(.04,.414,dye));
  fluid=mix(fluid,vec3(.305,.068,.023),smoothstep(.417,.944,dye));
  fluid*=.7+wakes+.362*curl+.511*glint+.546*manifold;
  vec2 cells=vec2(drift*6.1,row);
  float meniscus=length((fract(cells)-.5)*vec2(5.4,1.));
  float bubble=gauss(17.*(meniscus-.194))*smoothstep(.68,.89,hash(floor(cells)));
  float incident=burstAt(q.x);
  vec3 optical=environment(normalize(r+.018*pos),.067);
  float F=.036+.964*pow5(1.-sat(dot(v,n)));
  float strip=r.y+.35*r.x+.59;
  float window=r.x-.45*r.y+.481;
  vec3 reflection=optical*(F+.062)+vec3(.73,.898,1.)*(.206*stripPanel(window,.039,.017)+
     .41*stripPanel(window+.059,.005,.011)+.146*stripPanel(strip,.044,.036)+
     .226*stripPanel(strip+.05,.008,.01)+.21*gauss((strip-.156)*6.));
  // A bright polished meniscus on the beveled front and a darker ground rim.
  float polished=gauss(290.*(min(edge.x,edge.y)-.011));
  float alpha=.223+.175*line+.226*manifold+.27*bevel;
  vec3 color=fluid*(1.+bubble)+vec3(.611,.898,.998)*(wakes*.134+.71*bubble+.091*glint);
  color=mix(color,vec3(.93,.649,.216),incident*.54);
  color+=reflection+vec3(.603,.8,.91)*polished;
  if(uMode==2)color=vec3(.094+.784*dye+.089*wakes);
  if(uMode>=3)color=fluid*(.37+.47*incident)+vec3(.061,.232,.521)*(glint+line);
  gl_FragColor=vec4(color,alpha);
}
`,Jn=`uniform sampler2D maskTex;
uniform float flip;
varying vec2 tex;
varying vec3 p;
varying float depth;

// Three broad detector responses to the wavelength diffracted by a family
// of fine parallel conductors. Projected pitch follows the local grating.
vec3 dispersion(float lambda,float passband) {
  vec3 s=(lambda-vec3(628.,534.,453.))*vec3(.83,1.,1.)/passband;
  return exp2(-s*s)*vec3(1.07,.873,1.2);
}

void main(){
  vec2 q=tex;
  if(flip<0.)q.x=1.-q.x;
  vec2 plane=vec2(tex.x*2.006-1.003-flip*1.066,(.5-tex.y)*4.371);
  vec3 mask=texture2D(maskTex,q).rgb;
  vec3 v=normalize(uEye-p);
  vec2 pixel=1./vec2(1664.,3584.);
  vec2 slope=vec2(texture2D(maskTex,q+vec2(pixel.x,0.)).g,
                  texture2D(maskTex,q+vec2(0.,pixel.y)).g)-mask.g;
  vec3 n=normalize(vec3(-.037*flip*slope.x,1.,.047*slope.y));
  float mu=abs(dot(n,v));
  float ct=sqrt(1.-(1.-mu*mu)/2.1316);
  float metalDensity=smoothstep(.073,.718,mask.g);
  float direction=smoothstep(.154,.826,mask.b);
  float pattern=mask.r-.47;
  // Dielectric phase lag 4 pi n d cos(theta_t) / lambda. The smooth blue
  // oxide tint remains under the much brighter, narrow diffraction orders.
  float filmD=717.+203.*pattern+6.2*sin(plane.x*2.21+.41*plane.y);
  vec3 fringe=.5+.5*cos((12.56637*1.46*filmD*ct)/vec3(651.,528.,449.));
  vec3 edgeLight=environment(normalize(uBasis*reflect(-v,n)+.023*(uBasis*p)),.082);
  vec3 col=vec3(.002,.003,.006)+vec3(.013,.022,.063)*fringe;
  col+=edgeLight*vec3(.019,.023,.033)*(.39+metalDensity*.872);
  col+=vec3(.014,.006,.047)*(1.-mu)*2.4;

  vec2 proj=v.xz-vec2(.032,.572);
  float tilt=dot(proj,vec2(.705,.921))+.031*plane.y+.033*pattern;
  float tilt2=dot(proj,vec2(-.414,1.21))+.034*plane.x+.029*pattern;
  vec3 first=dispersion(501.+tilt*1240.+144.*pattern,38.);
  vec3 second=dispersion(465.-tilt2*1297.+206.*pattern,31.);
  vec3 powered=first*(.12+.88*direction)+second*(1.-.9*direction)*.83;
  float tangency=tilt*.879+proj.x*.116;
  float slit1=gauss(17.*(tangency+.016))+.56*gauss(29.*(tangency-.089));
  float slit2=gauss(20.*(tilt2+.004));
  vec3 response=vec3(.165,.652,.967)*gauss((tilt+.095)*21.)*direction;
  response+=vec3(.425,.135,.75)*gauss(tilt2*12.)*(1.-direction);
  vec3 diffracted=powered*(.197+slit1*.715+slit2*.397)+.342*response;
  // A thin oblique strip light catches the other grating direction,
  // notably on the shoulder of the far GPU.
  float angle=proj.x+.673*proj.y+.051*plane.y;
  float shoulder=gauss(12.5*(angle+.196));
  float sliver=gauss(76.*(angle+.151));
  vec3 order=dispersion(531.+893.*(angle+.159)+128.*pattern,38.);
  diffracted+=order*shoulder*(.814-.366*direction);
  diffracted+=vec3(.514,.823,1.)*sliver*(.312+.215*direction);
  col+=diffracted*(.034+.736*metalDensity*metalDensity);
  // Clock and power rail highlights. Resolve the last sub-micron teeth
  // analytically on approach instead of baking a bigger color map.
  vec2 grooves=plane*vec2(417.,381.);
  vec2 scale=1.-smoothstep(vec2(.114),vec2(.995),fwidth(grooves));
  vec2 ruled=scale*(.5+.5*cos(grooves*6.2831853));
  float tooth=mix(ruled.x,ruled.y,direction);
  float conductor=smoothstep(.606,.928,mask.g);
  float rim=min(min(q.x,1.-q.x),min(q.y,1.-q.y));
  float mirror=gauss(129.*(proj.y-.282*proj.x-.048))+.23*gauss(31.*(proj.y-.282*proj.x-.048));
  col+=(vec3(.594,.768,1.)*.14+fringe*.107)*(conductor+.161*tooth);
  col+=vec3(.46,.804,1.)*(.083+.194*metalDensity)*mirror;
  col*=.378+1.393*metalDensity;
  col*=.886+.114*visibility(p,n);
  // Integrate the tiny oxide highlights when a pixel spans whole banks
  // of logic, as it does through the bottom of the receding cold plate.
  float distant=smoothstep(.008,.052,length(fwidth(q)));
  float skim=gauss((q.y-.492+.59*(tex.x-.5))*6.7);
  vec3 bankTint=mix(vec3(.097,.077,.264),vec3(.067,.178,.251),direction);
  col+=bankTint*distant*(.124+.496*metalDensity);
  col+=vec3(.244,.536,.797)*distant*skim*(.056+.367*metalDensity);
  col+=powered*distant*(.027+.341*metalDensity);
  col*=1.+.59*distant;
  float row=floor(q.y*83.);
  float moving=cos((q.x*1.34-uTime*.632+row*.19)*6.2831);
  float packet=smoothstep(.991,1.,moving)*smoothstep(.54,.68,mask.g);
  float wave=burstAt(q.x*.63+q.y*.37);
  col+=vec3(.23,.594,.792)*packet*.38+vec3(2.22,.94,.082)*wave*(.055+.628*conductor);
  col+=vec3(.196,.311,.423)*(1.-smoothstep(.0001,.0021,rim));
  float hotspot=gauss(length((q-.5)*vec2(2.6,2.1)));
  if(uMode==2)col=vec3(.588+.215*hotspot+.14*mask.g+.126*mask.r+.23*wave);
  if(uMode>=3)col=vec3(.035,.515,.96)*(.049+mask.g*mask.g*.744+packet*2.18)+vec3(1.,.42,.06)*wave;
  // The permanent cut follows the dimensions of the four solids beneath it.
  if(flip>0.){
    vec2 qp=abs(plane+vec2(1.047,-.042));
    float edge=max(qp.x-.133,qp.y-.167);
    if(edge<0.)discard;
    vec2 lines=abs(fract(plane*71.)-.5);
    float lane=min(lines.x,lines.y);
    float path=smoothstep(.84,.97,cos(edge*468.));
    float wiring=step(.22,hash(floor(plane*19.)))*lineAA(lane,.074);
    float sparse=1.-smoothstep(.043,.266,edge);
    float detail=1.-smoothstep(.002,.009,length(fwidth(plane)));
    float metal=(path*.423+wiring*.164)*detail;
    col=col*(1.-.74*sparse)+vec3(.225,.103,.047)*metal*sparse;
    col+=vec3(.028,.25,.493)*lineAA(edge-.011,.0008);
  }
  gl_FragColor=vec4(foggy(col,depth),1.);
}
`,ue=[-Math.PI/2,0,0],le=(i,e,t,n,o=.09)=>{i.link([e,t-.45*o,n],[e,t+.056*o,n],o*1.26,2434856,m.steel,"round"),i.link([e,t-.14*o,n],[e,t+.121*o,n],o*1.13,f.black,m.polymer,"round"),i.add("torx",[e,t+.182*o,n],[o,.496*o,o],10986657,0,{...m.brush,rot:[0,Math.sin(41*e+37*n),0],phase:e+n})};function ae(i,e,t,n,o,s=!1,a=8283476){const r=o*1.87,l=(a===f.iron?.43:.68)*o,c=(h,p,b)=>s?[b,p,h]:[h,p,b],d=(h,p)=>[e+(s?0:h*r),n+p,t+(s?h*r:0)],u=Math.sin(e*842+t*617)>.31;i.box(d(0,l*.54),c(r,l,o),a,.134*o,{...m.polymer,rough:.42});for(const h of k)i.box(d(h*.434,l*.56),c(o*.422,l*1.15,o*1.079),u?f.nickel:9212308,.105*o,m.steel),i.box(d(h*.466,-.003),c(o*.679,.29*o,o*1.21),u?f.brass:f.nickel);(a===f.brass||a===10052401)&&i.box(d(-.235,l*1.061),c(.13*o,.06*o,.92*o),15059625)}function Io(i,e,t,n,o,s,a,r){const l=j(s),c=t<6?431:t>15?82:203,d=Ie(Math.round(t*c),Math.round(n*c),(u,h,p)=>{u.fillStyle=a,u.fillRect(0,0,h,p),u.lineCap="round";for(let b=0;b<(t<6?133:237);b++){u.save(),u.translate(l()*h,l()*p),u.rotate(Math.floor(l()*4)*Math.PI/2);const v=3+Math.floor(l()*12),g=l()*125+18,x=4+l()*4.8,y=25+l()*221;for(let w=0;w<v;w++){const M=w*x,z=M*.405;u.beginPath(),u.moveTo(0,M),u.lineTo(y-z,M),u.lineTo(y+g-z,M+g),u.lineTo(y+g+110,M+g),u.strokeStyle=r,u.lineWidth=1.86,u.stroke();for(const[S,B]of[[0,M],[y+g+110,M+g]])u.fillStyle=l()>.91?"#e7ae51":"#8b7756",u.beginPath(),u.arc(S,B,x*.39,0,Math.PI*2),u.fill(),u.fillStyle="#0a141c",u.beginPath(),u.arc(S,B,x*.225,0,Math.PI*2),u.fill()}u.restore()}u.save(),u.translate(h*.5,p*.5),u.scale(h/t,p/n);for(const b of t<6?[]:k){for(let g=0;g<50;g++){const x=(g-24.5)*.247,y=b*(2.685+.044*(g%2));u.beginPath(),u.moveTo(x,y),u.lineTo(x*.885,y-.4*b),u.lineTo(x*.885,y-.81*b),u.lineTo(x*.676,y-1.216*b),u.strokeStyle=g%7===0?"#ce9653":"#465253",u.lineWidth=.015,u.stroke(),u.beginPath(),u.arc(x,y,.027,0,Math.PI*2),u.strokeStyle="#d1a265",u.stroke()}u.strokeStyle="#c8cdb9a0",u.lineWidth=.008,u.textAlign="center",u.textBaseline="middle";const v=(g,x,y,w)=>{u.font="bold "+w+"px monospace",u.fillStyle=a;const M=u.measureText(g).width+w*.47;u.fillRect(x-M*.5,y-w*.46,M,w*.92),u.fillStyle="#dedfd4bb",u.fillText(g,x,y)};for(let g=0;g<9;g++){const x=(g-4)*.597-.117;u.strokeRect(b*3.296-.39,x-.282,.78,.564),u.strokeRect(b*3.985-.256,x-.259,.512,.518),v("L"+(310+g+(b>0?0:100)),b*3.18,x-.29,.064),v("C"+(217+g+(b>0?0:100)),b*4.093,x+.28,.067)}for(let g=-7;g<=7;g++){const x=g*.798;u.strokeRect(x-.389,b*3.204-.33,.778,.66),!(Math.abs(g)<4||Math.abs(g)===6)&&v("R"+(1100+g+(b>0?0:306)),x,b*2.803,.085)}for(let g=-3;g<=3;g++){const x=.772*g;u.strokeRect(x-.374,b*2.501-.461,.748,.922),v("C"+(1600+g+(b>0?0:306)),x,b*1.952,.089)}}u.restore(),u.strokeStyle="#cba664",u.lineWidth=3,u.strokeRect(18,18,h-36,p-36),u.lineWidth=1,u.strokeRect(24,24,h-48,p-48)},!0,"solder-mask-"+s);return C(e,new O(t,n),new A({uniforms:{...i.u,...se({solder:d})},vertexShader:E+`
    varying vec2 vUv;
    varying vec3 p;
    varying float depth;
    void main(){
      vUv=uv;
      p=(partModel()*vec4(position,1.)).xyz;
      vec4 mv=uLocalView*vec4(p,1.);
      depth=-mv.z;
      gl_Position=toClip(mv);
    }`,fragmentShader:W+he+`
    varying vec2 vUv;
    varying vec3 p;
    varying float depth;
    uniform sampler2D solder;
    void main(){
      vec3 base=texture2D(solder,vUv).rgb;
      vec3 v=normalize(uEye-p);
      vec4 cloth=texture2D(uSurface,p.xz*.68);
      vec3 n=normalize(vec3(.107*(cloth.a-.49),1.,.138*(cloth.g-.5)));
      float plating=smoothstep(.057,.36,base.r-base.b);
      vec3 col=metal(base*(.893+.207*cloth.a),n,v,p,mix(.65,.26,plating),.27+.67*plating);
      vec2 s=abs(p.xz)-vec2(1.8,1.38);
      float ao=smoothstep(.0,.53,length(max(s,vec2(.0))))*.67+.33;
      col*=mix(.28,.86,ao);
      if(uMode==2) col=vec3(.16+.23*base.r+.34*(1.-ao)+noise(p.xz*2.)*.075);
      if(uMode>=3) col=vec3(.04,.4,.87)*(.016+base.g*1.7);
      gl_FragColor=vec4(foggy(col,depth),1.);
    }`}),[0,o,0],ue)}function ea(){return Ie(1664,3584,(i,e,t)=>{const n=j(90234),o=(d,u,h,p,b,v,g)=>{i.fillStyle=`rgb(${Math.round(b)},${Math.round(v)},${Math.round(g)})`,i.fillRect(d,u,h,p)},s=(d,u,h,p)=>o(d,u,h,p,90,13,128),a=(d,u,h,p,b=!1,v=5)=>{s(d,u,h,p);for(let g=1;g<(b?p:h)-2;g+=v){const x=n()>.8?2:1,y=105+n()*105;b?o(d,u+g,h,x,y,161+n()*78,225):o(d+g,u,x,p,y,147+n()*84,31)}},r=(d,u,h,p,b,v=!1)=>{o(d,u,h,p,b,236,142),o(d+1,u+1,h-2,p-2,b,33,v?235:23);const g=v?p:h;for(let x=3;x<g-3;x+=4){const y=154+n()*55;v?o(d+2,u+x,h-4,2,b,y,232):o(d+x,u+2,2,p-4,b,y,17)}for(let x=8;x<(v?h:p)-4;x+=16)v?o(d+x,u+1,2,p-2,b,64,152):o(d+1,u+x,h-2,2,b,52,117)};function l(d,u,h,p,b){o(d,u,h,p,b-12,58,99);for(let v=0;v<91;v++){const g=Math.floor(n()*(h-12)/3)*3,x=Math.floor(n()*(p-12)/3)*3,y=n()<.58,w=3+Math.round(n()*8);o(d+g+1,u+x+1,y?w:2,y?2:w,b+43*n(),115+131*n(),y?211:43)}}function c(d,u,h,p){o(d,u,122,152,h,96,58),s(d+2,u+2,118,148);for(let b=0;b<2;b++)for(let v=0;v<2;v++){const g=d+5+57*b,x=u+5+54*v;r(g,x,52,23,h+14*n(),b===v),l(g,x+26,35,23,h-18),a(g+37,x+26,14,23,v===0,4)}r(d+5,u+116,77,30,h+32,p),r(d+86,u+116,30,30,h-22,!p),o(d+4,u+111,112,2,h,235,128)}s(0,0,e,t);for(let d=0;d<8;d++){const u=174+d*404;for(let h=0;h<4;h++)r(15,u+99*h,112,62,133+h*7,!0),a(16,u+64+99*h,112,26,!0),r(1516,u+99*h,68,85,121+h*6,!1),l(1593,u+99*h,49,85,108);a(134,u,41,395,!1,4),a(1480,u,29,397,!1,4);for(let h=0;h<2;h++){const p=186+h*755;o(p,u,527,396,119,186,127),s(p+2,u+2,523,392);const b=(d%4<2?98:129)+h*7+n()*13;for(let v=0;v<4;v++)for(let g=0;g<2;g++)c(p+7+v*129,u+7+g*161,b+(v%2?17:-6),(v+d)%2===0);for(let v=0;v<3;v++)l(p+8+v*171,u+333,62,53,b),r(p+74+v*171,u+333,99,53,b+15,!0);a(p+7,u+322,513,8,!0,3)}a(718,u,21,397),a(922,u,16,397);for(let h=0;h<8;h++)r(744,u+49*h,74,45,161+n()*19,!1),r(847,u+49*h,70,45,144+n()*19,!1);a(821,u,22,392),a(11,u+396,1628,8,!0,4)}for(const d of[15,3421])for(let u=0;u<16;u++){const h=11+u*103;r(h,d,95,60,140+u%4*11,!1),r(h,d+63,44,71,112,!0),l(h+47,d+63,48,71,122),a(h,d+137,95,9,!0,3)}for(let d=0;d<215;d++){const u=Math.floor(n()*(e-13)),h=Math.floor(n()*(t-13)),p=d%7===0?1327:457;d%2?o(u,h,1,p,167,206,30):o(u,h,p,1,197,195,230)}for(const d of k){const u=d<0?2:e-7;o(u,4,4,t-8,132,223,12);for(let h=3;h<t;h+=12)o(u-1,h,6,5,198,237,112)}},!1,"reticleMask")}function ta(i,e,t,n,o,s,a,r,l){const c=new A({uniforms:{...i.u,...se({maskTex:l,flip:r?-1:1})},polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-3,vertexShader:E+`
      varying vec2 tex;
      varying vec3 p;
      varying float depth;
      void main(){
        tex=uv;
        p=(partModel()*vec4(position,1.)).xyz;
        vec4 mv=uLocalView*vec4(p,1.);
        depth=-mv.z;
        gl_Position=toClip(mv);
      }`,fragmentShader:W+he+xe+Jn}),d=C(e,new O(s,a),c,[t,n,o],ue);return d.layers.enable(1),d}function ao(i,e,t,n,o,s,a,r){if(e>0){i.box([e,t,0],[n,o,s],a,.011,r);return}for(const l of k){const c=n/2-.133-l*.019;i.box([e+l*(n-c)/2,t,0],[c,o,s],a,.002,r);const d=s/2-.167-l*.042;i.box([e+.019,t,l*(s-d)/2],[.267,o,d],a,.002,r)}}function oa(i){const n=j(66512),o=j(73211);for(const s of k){for(let a=0;a<12;a++){const r=.353+a*.01,l=a%4?10705717:f.brass;i.box([-1.047+.133*s,r,.042],[.013,.0048,.335],l,.001,m.brush),i.box([-1.047,r,.042+.167*s],[.267,.0048,.011],l,.001,m.brush)}for(let a=0;a<3;a++){const r=.008*a;i.box([-1.047+s*(.136+r),.477,.042],[.005,.006,.338+r*2],a?f.brass:f.copper,.001,m.steel),i.box([-1.047,.477,.042+s*(.17+r)],[.277+r*2,.006,.005],a?f.brass:f.copper,.001,m.steel)}for(let a=-16;a<=16;a++){const r=a*.0078,l=a*.0097,c=a%5?11430209:f.brass;i.box([-1.047+s*.126,.41,.042+l],[.007,.129,.005],c,.0013,m.brush),i.box([-1.047+r,.41,.042+s*.16],[.005,.129,.007],c,.0013,m.brush);const d=.04+n()*.12;i.box([-1.047+s*(.156+d*.5),.479,.042+l],[d,.002,.0018],a%3?f.brass:5791367),i.box([-1.047+r,.479,.042+s*(.19+d*.5)],[.0018,.002,d],a%3?f.copper:f.brass);for(const u of[[-1.047+s*(.156+d),.48,.042+l],[-1.047+r,.48,.042+s*(.19+d)]])i.add("bead",u,[.0029,.0014,.0029],f.gold,0,m.steel);for(const u of[!1,!0]){const h=u?.16:.126,p=(M,z,S=0)=>u?[-1.047+r+S,z,.042+s*M]:[-1.047+s*M,z,.042+l+S],b=(M,z,S)=>u?[S,z,M]:[M,z,S],v=(M,z,S,B,L,N)=>i.box(p(h-M,z),b(S,B,L),N),g=(M,z,S,B)=>i.link(p(h-.005,M),p(h-.005,z),S,B,m.steel),x=.353+.01*(7+Math.floor(o()*5)),y=.353+.01*Math.floor(o()*7),w=o()>.66?11371869:12239558;if(Math.abs(a)%3===1||a%4===0){v(.004,x,.005,.0048,.0065,f.bronze),v(.004,y,.005,.0048,.0065,f.bronze),g(y,x,.00129,o()>.39?8801588:f.nickel);for(const M of[y,x])g(M-91e-5,M+91e-5,.00236,w);if(a%4===0){const M=x-.004,z=.006+.007*o();i.light(p(h-.00645,M-z*.5),b(93e-5,z,.00132),u?16751147:8644095,1.96,n()),v(.0046,.467,.0039,.009,.0048,5653819),v(.0058,.469,.0029,.001,.0048,w)}}else{v(.00364,x,.0013,.0038,.004,w);for(let M=0;M<3;M++)v(.00352,y+M*.003,.001,.0014,.0047,5716518)}}}}}function na(i,e){const t=(i<0?"A":"B")+(e+1),n=83622+(i>0?191:0)+e*17;return Ie(500,400,o=>{const s=j(n*967);o.fillStyle="#e0ddd4",o.font='bold 80px "Liberation Sans",sans-serif',o.fillText("HBM3e",19,102),o.font="bold 36px monospace",o.fillStyle="#a4a5a5",o.fillText("12-Hi  /  1024b",23,170),o.font="30px monospace",o.fillText("AK3–"+n,23,239);for(let a=0;a<42;a++)o.fillRect(26+a*6,291,1+Math.floor(s()*5),38);o.fillText("23-K5  "+t,22,370),o.fillStyle="#c4c3ba";for(let a=0;a<16;a++)for(let r=0;r<16;r++)(a===0||r===15||s()>.51)&&o.fillRect(336+a*9,238+r*9,9,9);o.fillStyle="#f5cc85",o.fillRect(438,39,28,28)},!0,"memoryMark-"+t)}function aa(i,e,t,n,o,s,a,r){i.box([n,.253,o],[1.246,.106,1.141],3747885,.043,{...m.crystal,rough:.134,heat:.46}),i.box([n,.289,o],[1.202,.064,1.118],1513754,.03,{...m.steel,rough:.089,heat:.465}),i.box([n,.312,o],[1.171,.019,1.082],10051630,.007,m.brush);for(let c=0;c<12;c++){const d=.351+c*.052,u=[1909548,3752012,1909031,3028032][c%4];i.box([n,d,o],[1.134,.041,1.012],u,.006,{...m.steel,heat:.5+c*.017}),i.box([n,d-.024,o],[1.143,.008,1.018],c===6?f.gold:10579523,0,m.brush),i.box([n,d+.012,o],[1.136,.004,1.015],8291463,0,m.steel)}const l={...m.steel,rough:.207};for(const c of k)for(let d=-10;d<=10;d++){const u=d*.052,h=d*.0464;d%3!==1&&(i.link([n+u,.318,o+c*.513],[n+u,.956,o+c*.513],.0078,9987118,l),i.link([n+c*.575,.318,o+h],[n+c*.575,.956,o+h],.0079,9987118,l));for(const p of[.321,.634,.953])i.add("bead",[n+u,p,o+c*.531],[.016,.018,.016],f.gold,0,l),i.add("bead",[n+c*.589,p,o+h],[.016,.018,.016],f.gold,0,l)}i.box([n,.963,o],[1.167,.054,1.046],6183769,.018,m.brush),i.box([n,1.009,o],[1.169,.092,1.054],1909031,.024,m.steel),i.box([n,1.052,o],[1.113,.031,.994],5461852,.014,m.steel),i.box([n,1.07,o],[1.086,.028,.969],2106152,.013,{...m.polymer,rough:.389,heat:.581,phase:n+o}),wt(e,t,[n,1.086,o],.926,.74,ue,.657);for(let c=-17;c<=17;c++){const d=c*.028,u=o+d,h=[[a*2.88,.254,u],[a*2.717,.242,u],[a*(2.628+d*.077),.229,u],[a*(2.358+d*.202),.224,u*.887],[a*2.094,.242,u*.887]];a>0&&h.reverse(),i.pipe(h,.0079,c%4?4773103:f.gold,{kind:6.24,strength:.39+r()*.61,steps:15,rings:6,phase:s*.173+Math.floor(c/6)*.211+c*.019+r()*.073,heat:.48}),i.add("bead",[a*2.717,.242,u],[.011,.01,.011],f.gold,0,l),i.add("bead",[a*2.119,.249,u*.887],[.011,.013,.011],f.gold,0,l)}i.halo([a*2.574,.289,o],.875,s%2?f.cyan:16744509,.119,.472)}function sa(i,e){const t=new D(i,e);t.box([0,-.025,0],[9.44,.21,6.54],1121823,.098,{...m.polymer,heat:.39}),t.box([0,.109,0],[8.32,.084,5.226],11831895,.036,{...m.brush,heat:.52}),t.box([0,.168,0],[8.24,.092,5.12],1250587,.029,{...m.steel,heat:.55});const n=j(75613),o=ea();oa(t);for(const a of k){const r=a*1.066;t.box([r,.258,0],[2.083,.11,4.49],15775326,.025,{...m.steel,heat:.69}),ao(t,r,.378,2.054,.157,4.454,1645861,{...m.steel,heat:.76}),ao(t,r,.454,2.028,.034,4.397,4739418,m.steel),ta(i,e,r,.478,0,2.006,4.371,a>0,o);for(let l=0;l<4;l++){const c=(l-1.5)*1.213;aa(t,e,na(a,l),a*3.389,c,l,a,n)}for(let l=0;l<44;l++){const c=(l-21.5)*.141;Math.abs(c)<2.55&&(ae(t,a*4.31,c,.102,.082,!1,l%4?f.brass:f.iron),ae(t,a*4.535,c,.102,.068,!1,f.gun))}for(let l=-24;l<=24;l++){const c=l*.18;for(let d=0;d<2;d++)ae(t,c,a*(2.865+.232*d),.105,.082,!0,d?f.iron:12555349);if(Math.abs(c)<2.35){t.box([c,.222,a*2.38],[.106,.026,.187],11634e3,.009,m.brush),t.box([c,.237,a*2.38],[.071,.014,.11],14527329,.005,m.steel);for(const d of k)t.box([c+d*.033,.224,a*2.276],[.008,.014,.105],f.copper)}}}for(let a=-55;a<56;a++){const r=a*.039;t.box([0,.347,r],[.143,.04,.021],f.brass,.005,m.steel),a%3===0&&t.light([0,.369,r],[.046,.009,.01],a%4?5101551:f.amber,1.54,a*.38+21)}const s=8094085;for(let a=-16;a<=16;a++)for(const r of k)ae(t,a*.331,r*3.902,-.365,.132,!0,f.gun),Math.abs(a)<10&&ae(t,r*5.372,a*.319,-.365,.136,!1,a%3?f.gun:f.iron);for(const a of k){t.box([a*4.834,-.062,0],[.245,.44,6.98],s,.034,m.brush),t.box([0,-.062,a*3.42],[9.68,.44,.231],f.nickel,.034,m.brush);for(const r of k)t.box([a*4.742,-.036,r*3.347],[.61,.51,.61],f.gun,.051,m.brush),le(t,a*4.741,.228,r*3.35,.2)}t.build()}function ra(i,e=i.scene){const t=new D(i,e),n=1185818;t.box([0,-.508,0],[13.72,.256,9.78],f.iron,.094,m.brush);for(let a=0;a<6;a++)t.box([0,-.301+a*.055,0],[13.3,.055,9.41],a%2?n:8081196,.012,m.polymer);Io(i,e,13.28,9.4,.008,372,"#0e1416","#374140");for(const a of k){t.box([a*6.819,-.105,0],[.215,.69,9.897],f.nickel,.043,m.brush),t.box([a*6.66,.158,0],[.33,.158,9.761],f.gun,.036,m.steel);for(let r=-4;r<=4;r++)le(t,a*6.676,.246,r*1.098,.086);for(const r of k){t.box([a*2.288,.117,r*1.54],[.712,.244,.556],f.gun,.053),t.link([a*2.315,.214,r*1.54],[a*2.315,.351,r*1.54],.156,f.nickel,m.steel,"hex"),t.link([a*2.315,.344,r*1.54],[a*2.315,.373,r*1.54],.126,f.brass,m.brush,"round"),t.link([a*2.315,.371,r*1.54],[a*2.315,.375,r*1.54],.092,f.black,{},"round"),t.box([a*2.284,.247,r*1.54],[.532,.051,.438],7896962,.023,m.brush);for(let l=0;l<3;l++){const c=.06+.044*l;t.box([a*2.301,c,r*1.54],[.735,.024,.547],2106924,.009)}le(t,a*2.068,.27,r*1.54,.046)}for(let r=0;r<2;r++){const l=a*(4.61+r*.29);t.box([l,.119,-.759],[.273,.195,6.9],f.iron,.026),t.box([l,.21,-.759],[.224,.18,6.739],r?13140044:14855273,.024,{...m.brush,phase:r+.3}),t.box([l,.301,-.759],[.135,.009,6.661],r?11494969:12748359,.004,m.brush);for(let c=-1;c<=1;c+=2)t.box([l+c*.092,.302,-.759],[.006,.003,6.67],f.gold);for(let c=0;c<6;c++)le(t,l,.311,c*1.19-3.764,.064);t.box([l,.113,3.013],[.22,.151,.77],f.gold,.026,m.steel);for(let c=-1;c<=1;c++)t.box([l+.049*c,.189,3.096],[.033,.009,.576],14070641,.003,m.brush)}for(const r of[-3.19,-.857,1.556]){const l=a*4.755;t.box([l,.17,r],[.608,.323,.174],f.black,.014,m.polymer);for(const c of k){const d=l+c*.145;t.box([d,.321,r],[.251,.059,.163],f.iron,.013,m.brush);for(const u of k)t.box([d,.356,r+u*.047],[.239,.015,.027],f.nickel,.006,m.steel);le(t,d,.359,r,.031),t.box([d+c*.137,.205,r],[.026,.272,.134],8291722,.007,m.steel)}}for(let r=0;r<3;r++){const l=a*(5.386+r*.396);t.box([l,.192,-.91],[.27,.377,5.82],f.black,.034,m.polymer);for(let c=0;c<2;c++)t.box([l+(c-.5)*.19,.395,-.91],[.064,.092,5.77],c?f.gun:f.iron);for(let c=0;c<57;c++)t.box([l,.377,c*.094-3.584],[.133,.033,.042],f.gold);for(const c of k)t.box([l,.369,c*2.86-.9],[.275,.191,.286],f.gun,.032),t.box([l,.475,c*2.86-.9],[.235,.05,.156],f.nickel,.015),t.box([l,.489,c*2.86-.9],[.093,.035,.094],f.iron,.009)}}const o=j(132),s=Ie(196,1792,(a,r,l)=>{a.textAlign="center";const c=l/9;for(let d=0;d<9;d++){const u=c*(d+.5);a.fillStyle="#94999b",a.font='bold 64px "Liberation Sans",sans-serif',a.fillText("R22",r/2,u+1),a.fillStyle="#a3a8ae",a.font="bold 29px monospace",a.fillText("PF7"+(60+d),r/2,u+43),a.beginPath(),a.arc(32,u+53,8,0,ht),a.fill()}},!0,"choke-set");for(const a of k){wt(e,s,[a*3.292,.531,-.117],.587,5.373,ue,.452).material.opacity=.729;for(let r=-4;r<=4;r++){const l=r*.597-.117,c=a*3.292;t.box([c,.086,l],[.73,.131,.546],f.iron,.021),t.box([c,.319,l],[.662,.412,.504],3948354,.068,{...m.polymer,heat:.62,phase:l});for(const h of k){t.box([c+h*.324,.128,l],[.077,.182,.327],8946042,.02,m.brush),t.box([c+h*.351,.044,l],[.066,.053,.417],13869667,.014,m.steel);for(let p=0;p<4;p++)t.box([c+h*.217,.099,l+(p-1.5)*.122],[.297,.082,.054],f.nickel,.008)}t.box([a*2.825,.108,l],[.167,.181,.397],1975079,.018,m.polymer);for(let h=-2;h<=2;h++)t.box([a*2.825,.047,l+h*.072],[.217,.076,.049],f.nickel,.011);t.light([a*2.841,.202,l-.103],[.026,.009,.048],r%4?9699172:f.cyan,1.68,o()*5);const d=a*3.985,u=(h,p,b,v,g)=>t.link([d,h,l],[d,h+p,l],b,v,g,"round");u(.037,.701,.218,f.gun,m.brush),u(.104,.548,.225,1516338,m.steel),u(.635,.051,.219,f.iron,m.steel),u(.665,.042,.213,8818840,m.steel),u(.698,.047,.208,f.nickel,m.brush),u(.735,.015,.179,7962758,m.steel),u(.742,.011,.165,10001826,m.brush);for(let h=0;h<3;h++){const p=ht*h/3;t.box([d+.077*Math.sin(p),.754,l+.077*Math.cos(p)],[.014,.004,.155],5067091,0,{...m.brush,rot:[0,p,0]})}t.box([d,.379,l+.223],[.068,.486,.007],11974317,.003,m.polymer);for(let h=0;h<3;h++)t.box([d,.263+.109*h,l+.227],[.04,.014,.005],f.gun)}for(let r=-22;r<=22;r++){const l=r*.266;for(let c=0;c<3;c++){const d=a*(c*.205+3.008);ae(t,l,d,.02,o()>.25?.069:.096,c%2>0,o()>.6?f.gun:10052401)}if(!(Math.abs(l)>2.6))for(let c=0;c<4;c++)ae(t,l+.08*(c%2),a*(2.173+c*.218),.02,.063*(1.23+o()*.41),!0,o()>.57?f.iron:f.brass)}for(let r=-13;r<=13;r++){const l=r*.212;ae(t,a*2.689,l,.02,.065,!1,f.gun),ae(t,a*4.344,l,.02,.063,!0,f.iron)}}t.box([0,-1.32,0],[16.45,.48,10.61],f.iron),t.box([0,.65,-7.43],[17.1,2.46,1.23],f.iron,0,m.vent);for(const a of k){const r=a<0?f.azure:16737069;t.box([a*7.16,-.527,0],[.881,.628,11.06],f.gun,.09,m.brush),t.box([a*7.205,-.217,0],[.371,.18,10.88],f.nickel,.052,m.steel),t.light([a*7.205,-.105,0],[.124,.046,10.84],r,2.1),t.box([a*7.21,-.355,5.589],[1.039,1.196,.367],f.gun,.079,m.steel),t.light([a*7.21,-.35,5.791],[.467,.139,.059],r,2.82),t.halo([a*7.21,-.35,5.882],3.2,r,.96,1.36),t.box([a*8.747,1.21,-.63],[.534,5.17,12.041],f.gun,.076,m.vent);for(let l=0;l<9;l++)t.box([a*8.394,1.56,l*1.317-5.584],[.211,5.02,.274],f.nickel,.052,m.steel),t.light([a*8.271,1.423,l*1.317-5.594],[.043,3.067,.092],r,1.41);t.light([a*4.42,3.677,-6.847],[7.858,.113,.26],r,1.98),t.halo([a*4.136,3.698,-6.637],4.316,r,1.21,1.46)}for(let a=-9;a<=9;a++){const r=.762*a;t.box([r,-.684,4.578],[.731,.371,.636],f.gun,.037,m.steel);for(let l=-1;l<=1;l++)t.box([r,-.697+l*.093,4.963],[.624,.041,.151],f.nickel,.02,m.brush);t.light([r,-.948,4.663],[.699,.032,.29],a%5===0?f.cyan:f.blue,1.228)}for(let a=-9;a<=9;a++){const r=a*1.13;t.box([r,.21,-6.66],[.984,2.879,.722],f.iron,.047,m.vent),t.box([r,1.866,-6.66],[.984,.427,.712],f.gun,.037),t.light([r,1.823,-6.292],[.451,.041,.04],a%3?f.cyan:f.amber,2.5);for(let l=0;l<11;l++)t.box([r,-.718+l*.216,-6.282],[.881,.037,.092],f.nickel);for(let l=0;l<6;l++)t.light([r-.261+.105*l,1.456,-6.276],[.068,.045,.032],l%2?f.lime:f.teal,1.6,l*.5)}for(const a of k)for(let r=0;r<9;r++)t.box([a*7.64,.012,4.35-r*1.16],[1.08,1.064,1.061],f.gun,.063),t.box([a*7.64,.56,4.35-r*1.16],[.96,.137,.926],f.black,.02),t.light([a*7.361,.638,4.35-r*1.16],[.062,.039,.416],f.cyan,1.16);for(let a=-7;a<=7;a++){const r=a*.836;t.box([r,.128,-4.029],[.75,.27,.782],f.black,.023),t.box([r,.272,-4.029],[.688,.058,.713],f.iron,.017);for(let l=0;l<10;l++)t.box([r-.284+l*.064,.116,-3.621],[.03,.061,.191],f.nickel)}for(const a of k){for(let r=0;r<5;r++){const l=a*(5.886-r*.832);t.box([l,.285,4.254],[.78,.539,1.18],ia,.041,m.brush),t.box([l,.278,4.866],[.717,.464,.071],f.black,.021),t.box([l,.289,4.909],[.572,.343,.044],f.iron,.014),t.box([l,.29,4.942],[.488,.242,.04],f.black),t.box([l,.565,4.29],[.682,.037,.928],f.gun,0,m.vent);for(let c=-3;c<=3;c++)t.box([l+c*.085,.597,4.317],[.048,.041,.725],f.nickel,.008),t.box([l+c*.062,.222,4.964],[.037,.018,.032],f.gold);t.light([l-.252,.47,4.91],[.078,.038,.019],r%2?f.amber:f.lime,2.1,r*.471),t.light([l+.252,.47,4.91],[.078,.038,.019],f.teal,2.1),t.halo([l+.252,.477,4.96],.48,f.teal,.33,.91)}t.box([a*.91,.169,4.196],[1.621,.327,.832],f.black,.025);for(let r=0;r<24;r++)t.box([a*(.217+r*.061),.338,4.192],[.025,.062,.646],f.gold)}t.build(),fe(e,"AXIOM   /   SXM  08",[4.48,.025,3.569],2.323,.194,ue),fe(e,"REV   3.1",[-3.49,.027,-3.574],1.15,.194,ue)}const ia=11848152;function la(i,e){const t=new A({uniforms:i.u,transparent:!0,depthWrite:!1,vertexShader:E+`
      varying vec2 q;
      varying vec3 pos;
      void main(){
        pos=(partModel()*vec4(position,1.)).xyz;
        q=uv;
        gl_Position=toClip(uLocalView*vec4(pos,1.));
      }`,fragmentShader:W+he+Zn});C(e,new O(3.812,2.562),t,[0,.414,0],ue)}function ca(i){const e=Ne(i.scene);e.name="coldPlate";const t=new D(i,e);t.box([0,-.052,0],[4.714,.189,3.478],7748130,.069,{...m.brush,heat:.66}),t.box([0,.035,0],[4.672,.042,3.476],f.iron,.017,m.steel),t.box([0,.101,0],[4.648,.096,3.448],9925219,.041,{...m.brush,heat:.79}),t.box([0,.158,0],[3.979,.079,2.799],3676946,.036,{...m.steel,heat:.72});for(const o of k){t.box([0,.29,o*1.516],[4.56,.344,.431],11692869,.048,{...m.brush,heat:.45}),t.box([o*2.125,.283,0],[.431,.366,2.923],12616797,.054,{...m.brush,heat:o<0?.27:.52}),t.box([0,.312,o*1.725],[4.268,.018,.023],f.gold,.009,m.steel),t.box([0,.237,o*1.726],[4.268,.012,.023],6633770,.005),t.box([0,.135,o*1.729],[4.412,.052,.023],f.nickel,.009,m.brush),t.box([0,.458,o*1.629],[4.383,.017,.028],13932399,.006,m.brush),t.box([0,.46,o*1.421],[4.345,.014,.007],7950648,.004);for(const s of k)t.box([o*2.155+s*.133,.469,0],[.008,.012,2.414],s<0?7553070:15838842,.004,m.brush),t.box([s*.755,.464,o*1.517],[.218,.011,.087],10445633,.005,m.brush);t.box([0,.463,o*1.334],[3.996,.024,.113],f.black,.01,m.polymer),t.box([o*1.934,.466,0],[.111,.023,2.751],f.black,.01,m.polymer),t.box([0,.473,o*1.292],[3.824,.023,.016],f.brass),t.box([0,.477,o*1.317],[3.86,.069,.054],f.nickel,.024,m.steel),t.box([o*1.918,.477,0],[.058,.067,2.669],f.nickel,.02,m.steel);for(let s=-4;s<=4;s++)o<0&&Math.abs(s)===3||le(t,s*.504,.472,o*1.522,.071);for(let s=-2;s<=2;s++)le(t,o*2.145,.474,s*.456,.075);for(const s of k){t.box([o*2.166,.097,s*1.512],[.741,.136,.626],f.nickel,.058,m.brush),t.link([o*2.315,-.331,s*1.54],[o*2.315,.138,s*1.54],.071,f.gun),t.link([o*2.315,-.06,s*1.54],[o*2.315,.014,s*1.54],.127,f.gun,m.brush,"hex");const a=[];for(let r=0;r<=84;r++){const l=ht*r/12;a.push([o*2.315+.103*Math.cos(l),-.302+.247*r/84,s*1.54+.103*Math.sin(l)])}t.pipe(a,.0126,f.silver,{kind:1,strength:.19,steps:96,rings:6});for(const r of[-.326,-.049])t.link([o*2.315,r,s*1.54],[o*2.315,r+.021,s*1.54],.121,f.gun,m.steel,"round");t.box([o*2.399,.177,s*1.515],[.21,.041,.406],f.gun,.016),le(t,o*2.407,.204,s*1.508,.067)}for(let s=0;s<6;s++)t.box([o*1.725,.273,(s-2.5)*.438],[.171,.152,.037],10112294,.014,m.brush);t.pipe([[o*1.663,.299,-1.503],[o*1.748,.286,-.747],[o*1.774,.277,1.22]],.102,o<0?1537436:10894361,{kind:8,strength:.91,rings:18,heat:o<0?.18:.7}),t.box([o*1.861,.36,0],[.011,.041,2.48],f.gold,.005,m.steel)}for(let o=-25;o<=25;o++){const s=o*.04926923076923077,a=.023*Math.cos(o*.404);t.box([a,.286,s],[3.26,.175,.0168],o%3?12612941:13469792,.005,{...m.brush,phase:o,heat:.54}),t.box([a,.375,s-.003],[3.209,.008,.012],13011034,.003,{...m.brush,phase:o,heat:.51});for(const r of k){const l=.16+Math.sin(o*.647)*.068;t.box([r*(1.615-l*.5),.374,s],[l,.026,.025],f.copper,.007,m.steel)}if(o===25)break;t.pipe([[-1.715,.292,s+.0245],[-1.124,.326,s+.0245],[0,.331,s+.0245],[1.736,.302,s+.0245]],.0189,f.cyan,{kind:8.25,steps:16,rings:8,strength:.51,phase:o*.071,heat:.33})}for(const o of k){const s=o*1.377,a=-1.438;for(const[r,l,c,d]of[[.436,.278,.185,f.black],[.518,.286,.151,f.silver],[.668,.247,.058,f.gun],[.722,.239,.197,f.iron],[.766,.247,.043,f.nickel],[.842,.263,.078,o<0?1136286:10302741],[.913,.25,.07,f.nickel],[.98,.223,.197,f.gun],[1.127,.231,.062,f.nickel]])t.link([s,r,a],[s,r+c,a],l,d,{...m.brush,heat:o<0?.149:.427+r*.18},r===.518?"hex":"round");for(let r=0;r<4;r++){const l=.986+r*.036;t.link([s,l,a],[s,l+.016,a],.227,f.nickel,m.steel,"round")}t.halo([s,.875,a+.217],.82,o<0?f.blue:f.red,.21,.14)}t.build(),la(i,e),fe(e,"AX    24 — 108     /     Cu   99.9",[0,.227,1.738],1.768,.086,[0,0,0],"#53291b",.78);for(const o of k)fe(e,o<0?"IN   01":"OUT   01",[o*.759,.477,1.516],.218,.082,ue,"#573320"),fe(e,o<0?"KX • 9":"REV. C",[o*1.248,.475,1.514],.212,.072,ue,"#603626");const n=new D(i,e);for(const o of k){const s=[[o*1.377,1.146,-1.438],[o*1.47,1.658,-1.529],[o*2.06,1.956,-1.782],[o*3.575,1.712,-2.17],[o*4.726,.998,-3.182],[o*5.188,.87,-5.733],[o*5.182,.729,-9.462]],a=n.pipe(s,.191,o<0?1212891:13776657,{kind:7.91,phase:158,strength:.726,steps:96,rings:24,heat:o<0?.139:.72});for(let r=0;r<4;r++){const l=.046+r*.149;for(const[c,d,u,h]of[[0,.008,.217,f.iron],[.008,.005,.22,f.nickel],[.013,.008,.211,r%2?f.black:o<0?1400720:9190689],[.021,.004,.22,f.nickel]])n.link(a.getPointAt(l+c).toArray(),a.getPointAt(l+c+d).toArray(),u,h,{...m.steel,heat:o<0?.139:.421},"round")}}n.build()}function so(i,e,t,n){const o=t?6:7,s=t?.39:.522,a=t?.957:1.28,r=(d,u,h=.088)=>t?[u,h,e*d]:[e*d,h,u],l=(d,u,h)=>t?[h,u,d]:[d,u,h],c=(d,u,h)=>{const p=Math.hypot(u[0]-d[0],u[2]-d[2]);if(p<1e-4)return;const b=Math.atan2(d[2]-u[2],u[0]-d[0]);i.box([(d[0]+u[0])*.5,.088,(d[2]+u[2])*.5],[p+.0015,.005,.0037],h,0,{...m.steel,rot:[0,b,0]})};for(let d=-o;d<=o;d++)for(let u=-1;u<=1;u++){const h=d*3+u,p=d*.054+u*.017,b=d*(t?.089:.077)+u*(t?.021:.018),v=(t?.576:.79)+(o*3+1-Math.abs(h))*.0097,g=Math.abs(b-p),x=h%3===0?f.brass:h%4?10383170:12682055;for(const w of k){const M=p+w*.0038,z=b+w*.0038,S=[r(s,M),r(v,M),r(v+g,z),r(a,z)];for(let B=1;B<4;B++)c(S[B-1],S[B],x)}const y=r(a,b,.091);if(i.box(y,l(.025,.011,.014),f.brass),i.box(r(a+.017,b,.095),l(.017,.013,.012),f.nickel),h%4===0){const w=p+.0038,M=b+.0038,z=new sn,S=[r(s,w,.092),r(v,w,.092),r(v+g,M,.092),r(a,M,.092)];for(let B=1;B<S.length;B++){const L=new U(...S[B-1]),N=new U(...S[B]);L.equals(N)||z.add(new rn(L,N))}i.pipe(z,.00258,h%3?f.cyan:f.amber,{kind:6.3,strength:1.956,phase:n(),steps:32,rings:5})}}}function fa(i){const e=new D(i),t=j(71662);e.box([0,.039,0],[4.19,.063,3.242],1580066,.028,m.steel),e.box([0,.071,0],[3.98,.017,3.129],858396,.007,m.polymer),Io(i,i.scene,3.91,3.09,.081,327,"#111e21","#334041"),e.box([0,.083,0],[1.21,.046,.921],f.iron,.018,m.vent);for(const n of k){e.box([n*1.956,.129,0],[.103,.116,3.12],f.nickel,.021,m.brush),e.box([0,.129,n*1.524],[3.867,.116,.092],f.nickel,.018,m.brush),e.box([n*.688,.103,0],[.072,.064,.989],f.iron,.008,m.brush),e.box([0,.103,n*.54],[1.438,.064,.069],6838605,.009,m.brush),e.box([n*.675,.132,0],[.024,.016,.987],11639419,.005,m.brush),e.box([0,.132,n*.529],[1.36,.012,.016],11968904,.005,m.brush),e.box([n*.629,.103,0],[.003,.017,.941],f.gold,0,m.steel),e.box([0,.121,n*.478],[1.304,.011,.009],f.brass,0,m.brush);for(let o=-11;o<=11;o++){const s=o*.038;e.box([n*.702,.133,s],[.011,.011,.024],f.black),e.box([n*.7,.14,s],[.01,.002,.011],f.brass),e.box([s*1.295,.134,n*.553],[.034,.007,.01],f.black)}for(const o of k){le(e,n*1.793,.12,o*1.368,.078),le(e,n*.671,.145,o*.532,.035),e.box([n*1.025,.11,o*.982],[.511,.056,.451],f.iron,.014,m.steel),fe(i.scene,(n>0?"C":"B")+(o>0?"17":"04")+"   ·   VDD",[n*.999,.086,o>0?1.284:-1.372],.421,.049,ue,"#85aeaf",.64);for(let s=0;s<12;s++){const a=n*(.704-s*.0108),r=o*(.631+s*.031),l=1.36+s%3*.022,c=[[a,.085,o*.446],[a,.085,r-o*.133],[a+n*.133,.085,r],[n*l,.085,r]];for(let d=0;d<c.length-1;d++)e.link(c[d],c[d+1],.0031,s%4?6710098:11897175,m.brush,"hex");e.link([n*l,.08,r],[n*l,.09,r],.0096,f.brass),e.link([n*l,.09,r],[n*l,.092,r],.0044,f.iron)}for(let s=0;s<12;s++){const a=s*.034;e.box([n*(.825+a),.15,o*.982],[.019,.041,.416],f.nickel,.005,m.brush),e.box([n*(.825+a),.118,o*.708],[.014,.02,.073],f.brass),e.box([n*(.825+a),.103,o*.749],[.014,.031,.023],f.brass),e.box([n*(.825+a),.092,o*.764],[.014,.01,.033],f.nickel)}}so(e,n,!1,t),so(e,n,!0,t);for(let o=-13;o<=13;o++)for(let s=0;s<3;s++){const a=t()>.61?f.gun:9855026;ae(e,n*(1.509+s*.132),o*.088,.084,.042,!1,a),Math.abs(o)<7&&ae(e,o*.089,n*(1.012+s*.136),.084,.044,!0,a)}for(let o=-7;o<=7;o++)e.box([n*1.352,.102,o*.077],[.135,.026,.051],f.iron,.006),e.light([n*1.342,.119,o*.077],[.034,.004,.009],o%5?7395310:f.amber,1.31,t())}e.build()}function ua(){const i=new Ae(1,{fog:859187,mist:.022});return ra(i),fa(i),ca(i),qe(i,587,9,663,.135),i.labels=[[[1.49,1.85,-.817],"Copper plate","Microchannel cooling"],[[-3.895,.721,.491],"Power stage","Voltage regulation"]],i}function da(i){const e=i.scene.getObjectByName("coldPlate");i.tick.push(t=>{const n=R(-.288,.123,t),o=R(-.18,.342,t);e.position.set(.303*o,.447+n*1.09+o*1.472,-.581*n-3.534*o),e.rotation.x=n*.091+o*.331,i.labels[0][0]=[1.39,e.position.y+.35,e.position.z+.19]})}function ha(){const i=new Ae(2,{fog:529193,mist:.014});return sa(i,i.scene),i.labels=[[[3.4,1.08,-.61],"HBM3e","12 DRAM layers"],[[-1.5,.48,-.9],"GPU die","Silicon interposer"]],i}const pa=`uniform sampler2D values;
uniform float clock;
varying vec3 p;
varying vec2 coord;
varying float dist;

float inset(vec2 q,vec2 size,float px) {
  vec2 d=abs(q)-size;
  return 1.-smoothstep(-px,px,max(d.x,d.y));
}
float grate(float p,float w){
  float footprint=fwidth(p);
  float s=1.-smoothstep(w-.42*footprint,w+.42*footprint+.001,abs(fract(p)-.5));
  return mix(s,w*2.,smoothstep(.38,1.14,footprint));
}

void main(){
  vec2 id=floor(p.xz/.446+6.);
  vec4 result=texture2D(values,(id+.5)/12.);
  float value=abs(result.r-.5)*2.;
  float t=mod(clock-id.x-id.y,18.);
  vec3 events=peWaves(t);
  float inputPulse=events.x;
  float accumulate=events.y;
  float carry=events.z;
  float burst=burstAt((id.x+id.y)/22.);
  float power=inputPulse+accumulate*.66+burst*.41;

  // Crossed row and column buses each feed two 4x4 multipliers.
  vec2 c=coord-.5,q=abs(c);
  float px=max(.0006,.56*length(fwidth(c)));
  float edge=max(q.x,q.y);
  float frame=lineAA(edge-.466,.008);
  vec2 base=q-.19;
  float block=inset(base,vec2(.168),px);
  float core=inset(base,vec2(.148),px);
  float vias=grate(min(q.x,q.y)*33.,.257)*lineAA(edge-.428,.018);
  float underlay=grate(c.x*81.,.139)*grate(c.y*86.,.192);
  float leads=grate(c.x*21.,.128)*lineAA(q.y-.392,.023)+
              grate(c.y*21.,.128)*lineAA(q.x-.392,.023);
  vec2 tile=(base+.15)*13.3333;
  vec2 cut=abs(fract(tile)-.5);
  float fill=inset(cut,vec2(.421),min(.75,px*11.))*core;
  float microSlots=grate(tile.x*5.,.201)*grate(tile.y*11.,.237);
  // Twice-paired local rails separate the banks of the four multipliers.
  // Each bank resolves into a second set of etched read and write lines.
  float polished=inset(cut,vec2(.379),min(.66,px*12.))*core;
  float channel=grate(tile.x*3.,.389)*grate(tile.y*3.,.383);
  float contacts=grate(tile.x*6.,.218)*lineAA(cut.y-.385,.024);
  float filament=grate(base.x*47.+base.y*6.,.128);
  float unit=hash(floor(tile)+id*4.+sign(c)*16.);
  float localClock=mod(t-.047*(tile.x+tile.y),1.);
  float working=gauss((localClock-.52)*6.);
  vec2 lanes=vec2(lineAA(c.x,.007),lineAA(c.y,.007));
  float rails=lanes.x+lanes.y+lineAA(edge-.372,.004);
  vec3 n=vec3(0,1,0),v=normalize(uEye-p);
  vec3 reflected=environment(uBasis*reflect(-v,n),.151);
  vec3 baseColor=vec3(.004,.008,.011)+reflected*.019;
  vec3 gold=vec3(.651,.302,.112)*(.118+.47*reflected);
  vec3 color=baseColor*(.55+.449*underlay+.452*block);
  color+=gold*(frame*.84+leads*.8+vias+(block-core)*.449);
  color+=vec3(.235,.296,.355)*(.12+.08*reflected)*rails;
  vec3 hot=mix(vec3(.019,.257,.622),vec3(.033,.831,1.173),result.r);
  vec3 molten=vec3(1.284,.418,.044);
  float tick=power*.912+.062*result.g*working;
  float state=(.099+value*.37)*(.23+result.g*.78+result.b*.37);
  color+=hot*(.038*core+fill*(.266+.423*unit+.283*filament))*state;
  color+=hot*(.45*rails+.21*frame+(.129+1.218*fill)*(.408+unit))*tick;
  color+=molten*(.384*(leads+vias)+.197*rails+fill*(.477+.687*unit))*(carry*1.46+burst*1.08);
  color+=(hot*tick+molten*carry)*gauss((edge-.446)*43.)*.22;
  color+=fill*(vec3(.032,.076,.097)+.23*color)*(microSlots-.13);
  color+=gold*(.364*max(0.,fill-polished)+.652*contacts*core);
  color*=1.+polished*.359*(channel-.63);
  color+=polished*working*hot*.213*channel*result.g;
  vec2 rc=coord-vec2(.127,.727);
  vec2 bc=coord-vec2(.797,.194);
  float footprint=max(.013,px);
  vec2 spike=(c+.134*vec2(cos(id.y),sin(id.x)))/footprint;
  float flash=gauss(3.7*(t-2.123))+gauss(3.7*(t-10.89))+burst;
  float seed=hash(id+16.);
  float glow=gauss(length(spike)*.477)+gauss(spike.y)*gauss(spike.x*.288)*.507;
  color+=mix(vec3(.44,.915,1.),vec3(.995,.707,.216),carry)*glow*flash*(2.39+seed*6.);
  color+=hot*gauss(length(rc)*27.)*(tick+.38);
  color+=molten*gauss(length(bc)*25.)*(carry+.183);
  vec2 f=vec2(coord.x,1.-coord.y);
  vec2 travel=abs(f-fract(clock));
  vec2 dots=exp2(-135.*travel*travel);
  color+=(vec3(.03,.82,1.)*dots.x*lanes.y+vec3(1.,.378,.02)*dots.y*lanes.x)*
    (result.g*.91+burst);
  if(uMode==2)color=vec3(.363+result.g*.126+value*.291+frame*.155+power*.25+fill*.113+carry*.077);
  if(uMode==3){
    // A moves across rows. B moves down columns with the MAC clock.
    vec2 arrow=f-vec2(fract(clock))+abs(f.yx-.5)*.72;
    vec2 head=vec2(lineAA(arrow.x,.028),lineAA(arrow.y,.028))*
      (1.-smoothstep(.111,.22,abs(f.yx-.5)));
    color=color*.826+(vec3(.06,.64,.94)*head.x+vec3(1.,.31,.021)*head.y)*result.g;
  }
  if(uMode==4)color=color*.42+vec3(.031,.162,.292)*(frame+rails);
  gl_FragColor=vec4(foggy(color,dist),1.);
}
`,Tt=.446,ze=[11891280,9589302,12153681,14919289,13667431,11566169],ma=923427;function va(i,e,t,n,o,s,a){const r=(p,b,v)=>[t+e*p,b,o+v],l=Math.floor(a()*3),c=ze[Math.floor(a()*ze.length)],d=a()>.65?f.brass:f.nickel;i.box(r(0,n*.5,0),[.627,n,.913],2369845,.033,m.steel);const u=a()>.48?[-.316,0,.316]:[-.231,.231],h=a()*13.54;for(const p of u)i.link(r(-.345,.02,p),r(-.345,n+.092,p),.046,a()>.42?f.gun:c,m.brush);for(let p=.24,b=0;p<n;p+=.372,b++){const v=p>3?c:7948078;i.box(r(0,p,0),[.739,.073,.993],v),i.box(r(-.291,p+.051,0),[.195,.033,.964],5062198);for(const g of u)i.box(r(-.337,p+.021,g),[.155,.097,.168],b%3?c:9921860),i.box(r(-.416,p+.021,g),[.022,.056,.093],d);if(s()>.65){const g=u.length===3?.151:0;i.box(r(-.381,p+.013,g),[.034,.089,.14],f.iron),i.light(r(-.401,p+.013,g),[.018,.028,.091],b%3?f.amber:8377851,1.66,h+b*.68)}}if(i.box(r(0,n+.035,0),[.811,.105,.974],c,.013,m.brush),i.box(r(0,n+.103,0),[.709,.068,.875],2500919,.013,m.steel),l===0)for(const p of[-.17,.17]){i.box(r(p,n+.159,0),[.304,.061,.814],6309684);for(const b of[-.233,0,.233])i.link(r(p,n+.169,b),r(p,n+.259,b),.101,f.gun,m.steel),i.link(r(p,n+.237,b),r(p,n+.268,b),.068,d,m.brush)}else if(l===1){for(let p=-3;p<=3;p++){const b=p*.093;i.box(r(b,n+.163,0),[.066,.147,.871],p%3?c:f.gun,.012,m.steel),i.box(r(b,n+.238,0),[.026,.011,.694],p%2?f.brass:f.bronze)}i.light(r(0,n+.242,0),[.017,.018,.441],f.amber,1.4,h)}else for(const p of k){i.box(r(0,n+.181,p*.216),[.671,.126,.329],c,.022,m.brush),i.box(r(0,n+.246,p*.216),[.604,.031,.223],4470320);for(const b of[-.21,.21])i.link(r(b,n+.249,p*.216),r(b,n+.291,p*.216),.068,d,m.steel);i.light(r(0,n+.266,p*.216),[.201,.014,.031],16759914,1.16,h)}}function ga(i){const e=new D(i),t=V,n=new Uint8Array(t*t*4),o=new gt(n,t,t),s={...i.u,...se({values:o,clock:0})},a=new A({uniforms:s,vertexShader:E+`
      varying vec3 p;
      varying vec2 coord;
      varying float dist;
      void main(){
        p=(partModel()*instanceMatrix*vec4(position,1.)).xyz;
        coord=uv;
        vec4 mv=uLocalView*vec4(p,1.);
        dist=-mv.z;
        gl_Position=toClip(mv);
      }`,fragmentShader:W+xe+he+Uo+pa}),r=new xt(new O(.368,.368),a,t*t-1);let l=0;const c=new ge;for(let d=0;d<t;d++)for(let u=0;u<t;u++){if(d===5&&u===5)continue;const h=(u-5.5)*Tt,p=(d-5.5)*Tt;e.box([h,.119,p],[.417,.231,.417],2698808,.019,{...m.steel,heat:.44}),e.box([h,.229,p],[.407,.071,.407],11167558,.012,{...m.brush,heat:.59}),e.box([h,.249,p],[.383,.056,.383],1186078,.008);for(const b of k){e.box([h+b*.204,.166,p],[.057,.059,.158],f.copper),e.box([h,.158,p+b*.204],[.158,.069,.057],f.gold),e.box([h+b*.195,.276,p],[.014,.034,.392],10447683,.003,m.brush),e.box([h,.276,p+b*.195],[.374,.034,.014],7753792,.003,m.steel);const v=Math.max(Math.abs(d-5),Math.abs(u-5))<2;for(let g=-2;g<=2;g++){const x=g*.062,y=g?12223054:9607843;if(e.box([h+b*.213,.251,p+x],[.024,.023,.034],y,v?.002:0,m.brush),e.box([h+x,.251,p+b*.213],[.034,.023,.024],y,v?.002:0,m.brush),v)for(const w of k)e.box([h+b*.215,.263,p+x+w*.008],[.016,.004,.004],f.brass),e.box([h+x+w*.008,.263,p+b*.215],[.004,.004,.016],f.brass)}}r.setMatrixAt(l++,c.makeRotationX(-Math.PI*.5).setPosition(h,.278,p))}r.name="array",r.layers.enable(1),i.scene.add(r),e.box([0,-.166,0],[5.761,.302,5.754],4335389,.125,m.brush);for(const d of k){for(let u=0;u<12;u++){const h=(u-5.5)*Tt;e.box([h,.136,d*2.779],[.334,.182,.167],f.bronze,.017),e.box([d*2.779,.146,h],[.165,.181,.325],f.bronze,.017),e.box([d*2.779,.242,h],[.125,.041,.245],4210758,.011),e.box([h,.239,d*2.779],[.244,.044,.125],4210758,.011);for(let p=-1;p<=1;p++)e.light([h+p*.068,.268,d*2.77],[.038,.016,.046],f.amber,1.79,u*.52+.098*p),e.light([d*2.77,.268,h+p*.068],[.046,.014,.038],f.cyan,1.91,u*.52+.097*p);for(let p=-3;p<=3;p++){const b=h+p*.0415,v=h*.33,g=p%2===0,x=g?.0108:.0081,y={kind:6.24,strength:g?1.291:.45,phase:u/12+p*.041,rings:6,steps:20},w=[[b,.119,d*2.755],[b,.104,d*3.151],[b+v,.103,d*3.886],[b+v,.109,d*5.677]],M=[[d*2.754,.119,b],[d*3.162,.103,b],[d*3.641,.103,b+v],[d*5.51,.121,b+v]];d<0&&(w.reverse(),M.reverse()),e.pipe(w,x,g?f.amber:f.copper,y),e.pipe(M,x,g?f.cyan:f.blue,y),e.box([b,.043,d*3.168],[.024,.111,.058],f.brass),e.box([d*3.168,.043,b],[.058,.111,.024],f.copper);for(const z of k)e.box([b,.112,d*(3.17+z*.054)],[.018,.067,.031],z>0?f.nickel:f.bronze),e.box([d*(3.17+z*.054),.112,b],[.031,.067,.018],z>0?f.nickel:f.bronze)}for(let p=-2;p<=2;p++){const b=3.424+p*.077;e.box([h*1.127,.032,d*b],[.481,.032,.031],p?6308661:f.brass),e.box([d*b,.032,h*1.127],[.031,.032,.481],p?5525843:f.brass)}for(const p of k){const b=h*1.318+p*.177;e.box([b,.049,d*4.237],[.051,.102,.642],f.bronze,.01,m.brush),e.box([b,.108,d*4.246],[.017,.021,.58],f.brass);for(let v=0;v<3;v++){const g=d*(4.116+v*.157);e.link([b,.089,g],[b,.181,g],.035,v===1?f.copper:f.nickel)}}e.box([h*1.33,.144,d*5.63],[.404,.303,.335],f.copper,.019,m.brush),e.box([h*1.33,.319,d*5.63],[.3,.065,.253],f.gold,.02,m.steel),e.light([h*1.33,.365,d*5.63],[.169,.029,.102],f.amber,1.29,u*.43)}e.light([d*2.912,.152,0],[.015,.016,5.822],f.cyan,1.51),e.light([0,.152,d*2.914],[5.839,.016,.015],16751416,1.46);for(let u=0;u<3;u++){const h=2.956+u*.054;e.box([d*h,.158,0],[.038,.049,5.978],u===1?f.iron:f.copper,.008,m.brush),e.box([0,.154,d*h],[5.852,.051,.036],u===1?f.iron:f.brass,.008,m.brush)}}e.build()}function ba(i,e){const t=new A({uniforms:i.u,transparent:!0,depthWrite:!1,vertexShader:E+`
    varying vec3 p,n,local,extent;
    void main(){
      mat4 m=partModel()*instanceMatrix;
      p=(m*vec4(position,1.)).xyz;
      n=normalize(mat3(m)*normal);
      extent=vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz));
      local=position*extent;
      gl_Position=toClip(uLocalView*vec4(p,1.));
    }`,fragmentShader:W+he+`
    varying vec3 p,n,local,extent;
    void main(){
      vec3 v=normalize(uEye-p);
      vec3 N=normalize(n);
      float fres=pow5(1.-sat(abs(dot(N,v))));
      vec3 edge=max(vec3(.00001),.5*extent-abs(local));
      float d=max(max(min(edge.x,edge.z),min(edge.x,edge.y)),min(edge.y,edge.z));
      float highlight=gauss(d/max(.0071,fwidth(d)));
      vec3 glass=environment(uBasis*reflect(-v,N),.087)*(.029+.495*fres);
      glass+=vec3(.073,.171,.201)*(.18+.87*highlight);
      glass+=vec3(.12,.21,.278)*fres;
      if(uMode==2)glass=vec3(.21);
      gl_FragColor=vec4(glass,.028+.134*fres+.51*highlight);
    }`}),n=new xt(new tt,t,e.length),o=new ge;e.forEach(([s,a,r,l,c,d],u)=>{n.setMatrixAt(u,o.makeScale(l,c,d).setPosition(s,a,r))}),i.scene.add(n)}function xa(i){const e=j(1386412),t=j(46725),n=[],o=new D(i);o.box([0,-.43,0],[40,.72,41],1119526,0,{kind:0,heat:.13});for(let s=0;s<54;s++){const a=(s-26.5)*.52;o.box([a,-.059,0],[.43,.06,30],2762288),o.box([0,-.02,a],[30,.021,.32],1843508)}for(let s=-6;s<=8;s++)for(let a=-7;a<=11;a++){if(s>=-4&&s<=4&&a<6)continue;const r=1.846*s,l=1.85*a,c=(.45+e()*1.46)*Math.min(4,Math.max(1,.629*(a-5),Math.abs(s)-4)),d=ze[Math.floor(e()*ze.length)];o.box([r,c*.5,l],[1.801,c,1.757],2501165,.048,m.steel),o.box([r,c+.033,l],[1.724,.095,1.68],d,.014,m.brush),o.box([r,c+.134,l],[1.49,.14,1.526],1514786,.014,m.steel);const u=e()>.48;for(let h=-4;h<=4;h++){const p=.149*h,b=u?0:p,v=u?p:0;o.box([r+b,c+.239,l+v],u?[1.29,.052,.082]:[.081,.052,1.278],h%3?d:f.brass),o.box([r+b+.04,c+.276,l+v-.046],u?[.867,.014,.017]:[.017,.014,.887],f.nickel),h%3===0&&o.add("bead",[r+b+.413,c+.286,l+v-.34],[.047,.026,.047],f.brass,0,m.steel),Math.abs(h)===4&&o.light([r+b,c+.271,l+v],u?[1.26,.017,.022]:[.022,.016,1.243],h>0?f.amber:f.ice,.94,e())}for(const h of k){const p=h<0?f.gold:f.copper;o.link([r+h*.731,.062,l+.718],[r+h*.731,c+.48,l+.718],.091,p),o.box([r+h*.739,c+.22,l],[.154,.174,1.264],f.bronze);for(const b of[-.47,.47])o.box([r+b,c*.5,l+h*.882],[.061,c,.06],t()>.4?f.bronze:f.gun),o.box([r+b,c+.032,l+h*.867],[.147,.112,.091],9004103);for(let b=0;b<3;b++){const v=c*(b+1)/4;o.box([r,v,l+h*.876],[1.586,.037,.044],d),o.box([r+h*.897,v,l],[.045,.037,1.554],f.gun)}}}for(let s=-12;s<=12;s++){const a=.583*s,r=8.63+.188*s;o.box([a,.142,9.746],[.309,.219,4.479],f.bronze),o.link([a,.06,9.041],[a,1.13,9.041],.144,f.copper),o.box([a,.384,9.925],[.13,.127,4.019],f.copper),o.box([a,.474,9.94],[.064,.041,3.361],f.gold),o.box([a,1.16,9.042],[.362,.109,.372],f.brass),s%2===0&&o.light([a,1.23,9.042],[.26,.027,.11],f.cyan,2.408,r)}for(const s of k){for(let a=-16;a<11;a++){const r=a*1.034,l=3.326+.17*Math.sin(a*1.742+.24*s)+e()*.37,c=a>3?3+Math.floor(e()*4):8+Math.floor(e()*5);for(let d=0;d<c;d++){const u=.213+.308*d,h=l+d*.073,p=.093+.009*d,b=ze[(d+Math.floor(e()*5))%ze.length],v={...m.brush,heat:.32+.31*e(),phase:d+.21*a},g=s*h;if(n.push([g+s*.819,u-.122,r,1.774,.068,1.026]),d%2===0){const x=1.09+e()*1.65;for(let y=-1;y<=1;y++){o.box([g+s*x*.5,u,r+y*.31],[x,p,.219],b,.024,v),o.box([g,u-.015,r+y*.31],[.039,p*.86,.128],5250829);for(const w of k)o.box([g+s*x*.5,u+p*.51,r+y*.31+w*.06],[x*.935,.009,.014],w>0?f.brass:6371616);o.box([g-s*.022,u-.013,r+y*.31],[.017,p*.55,.073],f.gun),e()>.55&&o.light([g-s*.032,u,r+y*.31],[.009,.024,.068],d%4?f.amber:f.ice,2.36,e()*6)}}else for(let x=0;x<4;x++){const y=g+s*(.08+x*.342);o.box([y,u,r],[.224,p,1.031],x===2?f.gun:b,.018,v),o.box([y-s*.056,u+p*.509,r],[.019,.007,1.018],14522463,0,m.steel),o.box([y+s*.059,u+p*.509,r],[.024,.008,1.017],7684651),x===0&&(o.box([y-s*.118,u+.019,r],[.034,.052,1.019],5777169),e()>.5&&o.light([y-s*.14,u+.022,r],[.012,.024,.929],16752419,1.18,e()*5))}for(let x=-1;x<2;x++){const y=g+s*(.074+(x===0?.371:0)),w=r+x*.31;o.link([y,u-.302,w],[y,u,w],.059,x===0?9868948:7828596,m.steel),o.link([y,u-.108,w],[y,u-.064,w],.073,f.bronze,m.steel),o.link([y,u-.243,w],[y,u-.217,w],.071,f.brass,m.steel)}}if(a%2===0){const u=[s*(l+.091),c*.302,r][1]+.394;for(let p=-1;p<=1;p++){const b=s*(l+p*.174);o.link([b,0,r],[b,u,r],.051,p===0?f.nickel:12350023,m.steel,"round");for(let v=.234;v<u;v+=.612)o.link([b,v-.045,r],[b,v+.028,r],.074,f.brass,m.brush),o.link([b,v-.064,r],[b,v-.042,r],.075,f.iron,m.steel);o.link([b,u-.187,r],[b,u,r],.088,f.gold,m.steel)}const h=s*(l-.26);o.box([h+s*1.591,u,r],[3.203,.166,.417],11891787,.034,m.brush),o.box([h+s*.274,u+.08,r],[.556,.111,.48],10644818,.016,m.steel),o.box([h+s*.274,u+.136,r],[.462,.021,.283],5586486,.009,m.brush);for(const p of k){o.box([h+s*1.747,u+.094,r+p*.126],[2.276,.016,.035],f.brass,.005,m.brush),o.box([h+s*1.747,u+.092,r+p*.063],[2.289,.016,.041],f.iron,.006),o.box([h+s*1.747,u-.024,r+p*.21],[2.682,.016,.011],f.gold);for(let b=-1;b<=1;b++)o.link([h+s*(.264+.131*b),u+.126,r+p*.093],[h+s*(.264+.131*b),u+.161,r+p*.093],.031,12424554,m.steel)}o.box([s*(l+2.895),u*.5,r],[.315,u,.317],f.bronze,.036),o.light([h+s*.273,u+.151,r],[.372,.011,.032],s<0?f.amber:f.cyan,1.98,e()*4),o.halo([h+s*.273,u+.163,r],.82,s<0?f.amber:f.cyan,.284,.746),n.push([h+s*1.589,u-.145,r,3.161,.065,.649])}for(let d=0;d<4;d++){const u=s*(6.28+d*.78+e()*.29),h=.95+e()*(a>4?1.4:6.19);va(o,s,u,h,r,e,t)}}for(let a=0;a<12;a++){const r=.223+a*.31,l=s*(3.14+.094*a);if(a%3===0&&o.pipe([[l,r,5.3],[l,r,3.697],[l,r,1.516],[l,r,-3.321],[l,r,-13]],.027,a===6?f.cyan:16745513,{kind:7,strength:1.04,phase:.21*a,rings:6}),!(s>0))for(let c=0;c<2;c++){const d=-4.723-.292*a-c*.247;o.box([0,r,d],[12,.138,.184],c?f.copper:10180136,.021,m.brush),o.box([0,r+.042,d+.092],[11.1,.014,.025],f.gold),o.box([0,r-.028,d+.092],[11.1,.011,.013],f.gun),a%3===0&&o.light([0,r+.078,d+.093],[10.8,.009,.021],f.amber,1.69);for(let u=-8;u<=8;u++){const h=u*.631;o.link([h,.13,d],[h,r,d],.038,f.gun),o.link([h,r+.048,d],[h,r+.085,d],.052,f.nickel),o.box([h,r-.011,d+.106],[.093,.066,.035],f.bronze,.011),o.box([h,r-.013,d+.124],[.06,.039,.011],f.brass),(u+a)%4===0&&o.light([h,r-.013,d+.134],[.042,.017,.006],f.ice,1.68,e())}n.push([0,r-.107,d,10.68,.039,.23])}}}for(let s=0;s<5;s++){const a=5.82+s*.34,r=.236+s*.331;o.box([0,r,a],[10.154,.211,.266],s%2?f.bronze:f.copper,.026,m.brush),o.box([0,r+.118,a],[10,.022,.072],f.brass);for(let l=-8;l<=8;l++)o.link([l*.592,.061,a],[l*.592,r,a],.088,f.copper)}ba(i,n),o.build()}function ya(i){const e=Ne(i.scene,It);e.scale.setScalar(1/Ue[3]),e.name="macLogic";const t=new D(i,e),n=j(51113);t.box([0,-47,0],[124,67,124],1645601,2.3,m.steel),t.box([0,-14,0],[122,14,122],1513500,2,m.steel);for(const o of k){t.box([o*60,-8,0],[3.8,14,121],10249287,.72,m.brush),t.box([0,-8,o*60],[119,14,3.8],8475193,.72,m.brush),t.box([o*56,-2,0],[4.11,5.06,115],f.iron,.25,m.brush),t.box([0,-2,o*56],[115,5.06,4.11],f.iron,.25,m.brush);for(let s=-2;s<=2;s++){const a=s*18.6;t.box([o*63,-8,a],[8.3,6.32,9.7],f.bronze,.8,m.brush),t.box([a,-8,o*63],[9.7,6.32,8.3],f.bronze,.8,m.brush);for(let r=-1;r<=1;r++){const l=a+r*2.81;for(const c of[-8.42,-5.46,-2.66]){const d=c===-2.66,u=d?f.nickel:9656369;t.box([o*63.23,c,l],[2.24,d?.56:2.84,2.14],u,.21,m.brush),t.box([l,c,o*63.23],[2.14,d?.56:2.84,2.24],u,.21,m.brush)}t.box([o*61.44,-2.76,l],[5.491,.479,.981],f.brass,.122,m.brush),t.box([l,-2.76,o*61.44],[.981,.479,5.491],f.brass,.122,m.brush)}}for(let s=0;s<3;s++){const a=o*(54.66+s*1.17),r=s===1?f.cyan:f.gold,l=s===1?{kind:9.2}:m.brush;t.box([a,.66,0],[.402,.314,113],r,.092,l),t.box([0,.66,a],[113,.314,.402],r,.092,l)}for(let s=-17;s<=17;s++){const a=s*3.18;t.box([o*60,-.21,a],[1.486,1.87,1.68],f.gun,.17,m.brush),t.box([a,-.21,o*60],[1.68,1.87,1.486],f.gun,.17,m.brush),t.box([o*59.28,.51,a],[3.785,.97,.756],f.brass,.14,m.steel),t.box([a,.51,o*59.28],[.756,.97,3.785],f.brass,.14,m.steel)}}for(let o=-4;o<=4;o++)for(let s=-4;s<=4;s++){if(o===0&&s===0)continue;const a=o*12,r=s*12,c=n()*1.08-.619-.68,d=Math.abs(o+s)%3===1,u=(v,g,x,y,w,M,z,S=0,B=m.steel)=>{t.box([a+(d?x:v),c+g,r+(d?v:x)],d?[M,w,y]:[y,w,M],z,S,B)},h=(v,g,x,y,w,M)=>{const z=a+(d?x:v),S=r+(d?v:x);t.link([z,c+g,S],[z,c+g+w,S],y,M,m.brush)},p=ze[Math.floor(n()*ze.length)];u(0,-3.37,0,11.03,6.77,11.03,f.iron,.246),u(0,-.69,0,11.12,.197,11.12,9000249,.087,m.brush),u(0,-.23,0,10.896,.357,10.91,4539203,.091),u(0,.024,0,10.48,.223,10.48,1055010,.096,m.crystal);for(const v of k){u(0,.19,v*4.938,9.964,.154,.163,p,.038,m.brush),u(v*4.926,.237,0,.121,.259,9.72,f.brass,.024),u(v*4.312,.294,0,.775,.281,9.263,2499626,.063,m.brush);for(let g=-1;g<=1;g++)u(v*4.308+g*.238,.523,0,.127,.127,8.935,g===0?f.gun:p,.028,m.brush);for(let g=-5;g<=5;g++)u(v*4.217,.574,g*.784,1.087,.113,.16,g%2?f.nickel:f.gun);for(const g of k)h(v*4.242,.112,g*4.513,.362,.776,f.iron),h(v*4.242,.75,g*4.513,.275,.228,f.brass),h(v*4.242,.975,g*4.513,.161,.027,3351841)}const b=(o*3+s)%4===0?4:3;for(let v=0;v<b;v++){const g=8.94/b,x=(v-(b-1)*.5)*g;u(0,.254,x,7.453,.21,g-.27,3488578,.08,m.steel),u(0,.376,x,7.336,.11,g-.384,1251363,0,m.crystal),u(0,.597,x,4.393,.265,g*.364,1716287,.091,m.crystal);for(const w of k){u(w*2.786,.759,x,1.252,.717,g*.593,5986903,.108,m.brush),u(w*2.786,1.12,x,1.108,.131,g*.489,p,.056,m.steel),h(w*2.733,1.173,x,.225,.075,f.brass),u(w*2.733,1.276,x,.137,.057,g*.53,f.gun);for(let M=-2;M<=2;M++)u(w*1.291,.741,x+.143*M,1.823,.052,M?.046:.094,M?6254965:f.cyan,0,M?m.steel:{kind:9.2,phase:n()});for(const M of k)u(w*2.122,.802,x+M*.311,.194,.173,.115,12485462),u(w*3.615,.602,x+M*.374,.591,.151,.224,10057304),u(w*2.831,1.193,x+M*.323,.893,.029,.041,5451288),Math.abs(o)+Math.abs(s)<5&&(h(w*3.184,1.053,x+M*.333,.073,.174,f.brass),h(w*3.184,1.227,x+M*.333,.049,.021,f.nickel));u(0,.543,x+w*(g*.403),6.939,.076,.072,p),u(w*1.87,.582,x+w*(g*.354),2.804,.062,.053,f.nickel)}const y=b===3?1.4:.993;u(0,.69,x,1.615,.61,y+.12,6906212,.048),u(0,1.012,x,1.407,.146,y,11435586,.029,m.brush),u(0,1.135,x,1.217,.123,y*.762,2631979,.049),u(0,1.271,x,.947,.113,y*.574,f.brass,.036,m.brush),u(0,1.327,x,.729,.049,.086,f.iron),u(0,1.368,x,.224,.048,.197,8733473);for(const w of k)u(w*.362,1.339,x,.037,.029,y*.56,f.gun);n()>.64&&u(0,1.362,x,.319,.051,.056,f.ice,0,{kind:9.2})}u(0,1.397,0,.111,.073,9.47,f.copper),u(0,1.444,0,.046,.035,9.354,f.amber,0,{kind:9.2});for(const v of k)h(0,.178,4.676*v,.17,1.196,9989452),h(0,1.381,4.676*v,.141,.076,f.brass),u(v*3.953,.591,0,.09,.121,8.471,f.gun),u(v*3.953,.673,0,.041,.059,8.349,f.cyan,0,{kind:9.2})}for(let o=-5;o<=4;o++){const s=o*12+6,a=Math.abs(s)<8?.638:1;t.box([0,-.728,s],[113,1.246,.721],f.iron,.113),t.box([s,-.68,0],[.703,1.319,112.78],2106407,.113);for(const r of k)t.box([0,.213,s+r*.266],[110.91,.212,.163],f.brass,.036,m.brush),t.box([s+r*.257,.613,0],[.178,.251,110.41],f.bronze,.042,m.brush);t.pipe([[-58,.361,s],[-29,.361,s],[0,.361,s],[58,.361,s]],.119,f.cyan,{kind:6.24,strength:1.169*a,phase:.143*o,steps:8,rings:6}),t.pipe([[s,.691,-58],[s,.691,0],[s,.691,58]],.109,f.amber,{kind:6.24,strength:1.046*a,phase:.143*o,steps:8,rings:6})}for(const o of k){t.box([o*6.29,-3.416,0],[.598,7.148,10.54],1186873,.107,m.steel);for(let s=-4;s<=4;s++){const a=s*.951;t.box([o*5.974,-2.984,a],[.41,5.884,.744],3686490,.064,m.brush),t.box([o*5.899,-2.891,a],[.39,5.726,.506],f.copper,.052,m.brush),t.box([o*6.924,-.14,a],[2.382,.208,.429],f.brass,.019,m.brush),t.box([o*5.881,-.148,a],[.432,.401,.497],f.gold,.062,m.steel),t.light([o*5.768,-2.861,a+.324],[.077,5.571,.042],f.blue,.443,.21*s);for(let r=-2;r<=2;r++){const l=r*.61-2;t.box([o*5.659,l,a],[.522,.305,.461],s%3?f.bronze:f.copper,.054,m.brush),t.box([o*5.382,l,a],[.112,.226,.343],f.gold,.037,m.brush),t.box([o*5.316,l,a],[.056,.149,.244],f.nickel,.02,m.steel),r%2===0&&t.light([o*5.273,l,a],[.039,.048,.178],f.amber,.68,s*.091)}}for(let s=-2;s<=2;s++)t.box([o*5.661,s*.61-2,0],[.152,.144,9.34],f.copper,.033,m.brush)}for(const o of k)for(let s=-5;s<=5;s++){const a=.966*s,r=-2.603+n()*.612;t.box([a,r,o*5.577],[.878,6.739,.488],f.gun,.095,m.brush);for(let l=-2;l<=2;l++)t.box([a+.168*l,r,o*5.317],[.104,6.263,.127],(l+s)%3?f.copper:f.gold,.031,m.brush),l%2===0&&t.light([a+.168*l,r,o*5.24],[.043,5.956,.029],f.cyan,.265,n())}t.build()}function wa(){const i=new Ae(3,{fog:ma,mist:.018});return ga(i),xa(i),ya(i),qe(i,1056,11,532,.24),i.labels=[[[1.722,.28,-.223],"12 × 12 MAC array","D = A × B + C"],[[-4.16,2.731,-.743],"M1 – M12","Copper interconnect"]],i}function ka(i){const e=i.scene.getObjectByName("array").material.uniforms,t=e.values.value,n=t.image.data,{a:o,b:s,partial:a}=Pn(),r=V;i.tick.push((l,c,d)=>{const u=(c.time*7.2+14)%18;Fn(a,u,n,18),t.needsUpdate=!0,e.clock.value=u,i.clock=u;const h=(Math.floor(u)+8)%18,p=Math.min(11,h),b=a[5*r+5];i.mac=b[p+1],i.pe={a:o[5*r+p],b:s[p*r+5],before:b[p],result:i.mac,step:p+1,hold:h>=12}})}const Ma=`varying vec3 p,n,localP;
varying float depth;
uniform int layer;

// Narrow cut through the deposited layers of the front facet.
float rc(vec2 xy,vec2 rad,float r) {
  vec2 t=abs(xy)-rad+r;
  return length(max(t,0.))+min(max(t.x,t.y),0.)-r;
}
void main(){
  vec3 N=normalize(n), v=normalize(uEye-p);
  if(!gl_FrontFacing) N=-N;
  float nv=sat(dot(v,N)), angle=1.-nv;
  float field=uGate*.77+uBurst*.28;
  float side=abs(p.x),center=abs(localP.y);
  float lip=rc(localP.xy,vec2(1.015,.248),.052);
  float outline=gauss(lip*102.);
  float alpha=1.;
  vec2 specimen=p.xy+vec2(p.z*.24,p.z*.819);
  vec4 grain=texture2D(uSurface,specimen*vec2(.77,1.452));
  vec3 c=vec3(0.);
  if(layer==0||layer==3||layer==4){
    if(layer!=4&&p.z>1.006&&lip<0.)discard;
    float lining=layer==3?1.:0.;
    float bands=sin(190.*p.z+3.*grain.b);
    vec3 k=mix(vec3(.907,.409,.094),vec3(.123,.109,.103),lining);
    if(layer==4)k=vec3(.32,.255,.173);
    float rough=.236+.176*(grain.r-.5)+.046*lining;
    vec3 brushed=polish(N,grain,layer==0?.138:.05);
    c=metal(k,brushed,v,p,rough,.964)*.713;
    float graze=gauss((center-.397)*81.);
    // The channel and gate cast colored reflections in the gap.
    float warm=gauss((p.z-.943)*5.)*max(0.,N.y)*.26;
    vec3 ray=uBasis*reflect(-v,brushed);
    c+=k*(.034+.081*graze+.139*sat(N.y)*(.76+.24*bands)+warm);
    float edge=gauss((side-1.165)*74.);
    c+=k*(.09+.36*pow5(angle))*field*(.75+edge);
    c+=vec3(.028,.252,.331)*gauss((center-.265)*47.)*(.027+.26*field);
    c+=k*(.123+.451*field)*outline*step(1.,p.z);
    float anis=abs(ray.y-.376-.218*ray.x);
    c+=k*stripPanel(ray.x+.46,.042,.032)*.627;
    c+=vec3(.776,.636,.401)*stripPanel(anis,.036,.081)*(.33+grain.r+.314*N.y)*(layer==0?1.:.213);
    // Cool reflected strip just inside the warm high-κ lip.
    float bevel=stripPanel(ray.z-.256*ray.x+.47*ray.y-.518,.015,.037);
    c+=vec3(.793,.819,.892)*bevel*(.047+.335*pow5(angle))*(.55+.68*grain.r);
    c+=vec3(.74,.563,.356)*gauss((lip-.025)*186.)*(.18+.12*sat(v.x))*step(1.117,p.z);
    float barrier=gauss((center-.361)*111.);
    c*=1.-barrier*.133;
    c+=vec3(.047,.17,.216)*gauss((center-.243)*124.)*field;
    c*=.44+.56*smoothstep(-1.12,.71,p.z);
    // Keep the unresolved gold edge visible across a wide pixel cone.
    float footprint=smoothstep(.021,.143,length(fwidth(localP)));
    c+=k*.286*footprint*(.59+.41*field);
    if(uMode>=3) c=vec3(.08,.44,.7)*(.081+outline+.63*angle+.26*edge);
  }else if(layer==1){
    // Reflection at air / dielectric, a second, offset interface and a
    // subtle field-dependent tint from light carried along the nanosheet.
    vec3 ray=refract(-v,N,.512);
    vec3 refl=uBasis*reflect(-v,N);
    float steps=gauss((side-1.331)*96.);
    float exitLine=gauss((center-.189)*125.);
    float f=.059+.941*pow5(angle);
    vec3 glints=environment(refl,.131)*f+environment(uBasis*ray,.224)*.117;
    float fr=gauss((ray.x+.296)*25.);
    vec3 transmitted=mix(vec3(.002,.017,.034),vec3(.044,.163,.271),angle);
    c=glints*(.526+.34*fr)+transmitted*.48;
    c+=vec3(.171,.713,1.19)*(steps*.477+exitLine*.32+angle*.194)*(.44+field);
    c+=vec3(.54,.85,.92)*gauss((p.z-1.064)*81.)*.15;
    c+=vec3(.617,.714,.83)*gauss((refl.x+.472)*42.)*gauss((refl.y+.21)*4.)*1.23;
    // The light caught in the long, glancing path through the edge of
    // the sleeve hides the supports across the far side of the well.
    float edgeF=smoothstep(.142,.218,center);
    alpha=.097+.036*field+.34*angle+.34*edgeF+.224*steps;
    alpha=mix(alpha,.989,edgeF*smoothstep(.24,.64,angle));
    if(uMode==3)alpha*=.32;
  }else{
    vec3 R=uBasis*reflect(-v,N),T=uBasis*refract(-v,N,.347);
    vec3 F=schlick(vec3(.074,.112,.157),nv);
    vec3 body=vec3(.001,.009,.024);
    float light=abs(N.z),face=sat(N.y);
    float etching=sin(97.*p.x+12.*p.z)*sin(198.*specimen.y);
    float mask=1.-smoothstep(.011,.052,fwidth(p.x));
    vec3 scatter=environment(T,.26)*vec3(.012,.069,.126);
    c=body+F*environment(R,.17)*.233+scatter*(.321+.22*grain.g);
    c+=vec3(.008,.061,.142)*(.102+.18*field)*(.35+grain.b+.17*mask*etching);
    float top=gauss((center-.115)*234.);
    float bank=gauss((abs(p.y)-.122)*230.)*(1.-smoothstep(.452,.534,side));
    float running=gauss((fract(p.x*2.-uBiasTime*2.13+sign(p.y)*.1)-.5)*13.);
    c+=vec3(.021,.356,.821)*(.126+.784*field)*(.498*top+.141*pow5(angle)+.042*light);
    c+=vec3(.165,.991,1.483)*bank*(.35+field*(.66+1.6*running));
    // Fine lattice channels seen through the anti-reflection layer.
    float lane=p.z*39.;
    float lattice=gauss((fract(lane)-.5)*6.)*(1.-smoothstep(.29,1.,fwidth(lane)));
    c+=vec3(.081,.267,.357)*lattice*face*(.15+.64*field);
    vec2 sites=p.xz*24.;
    float footprint=length(fwidth(sites));
    sites.x+=.5*mod(floor(sites.y),2.);
    float crystallite=gauss(8.*length(fract(sites)-.5))*(1.-smoothstep(.38,1.16,footprint));
    float front=gauss((p.z-.352)*3.8);
    float streak=gauss(43.*(fract(p.z*6.71)-.5))*gauss((fract(p.x*.69+.473*p.z-uBiasTime)-.5)*3.21);
    c+=vec3(.314,.689,1.073)*face*(crystallite*.091+.029*front*front+streak*.661*field);
    c+=vec3(.158,.372,.546)*face*pow(sat(.48+.52*cos((p.z-.27*p.x)*11.)),9.)*.068;
    float strands=0.;
    for(int i=0;i<5;i++){
      float fi=float(i);
      float y=(fi-2.)*.035-.005*sin(p.x*(5.+fi*.4)+uTime*2.81+fi*4.3);
      if(layer==5){
        float flare=1.-smoothstep(.022,.719,abs(p.x));
        y=mix(y,sign(fi-1.86)*(.049+.019*abs(fi-2.)),flare*.901);
      }
      float d=localP.y-y;
      float u=p.x*(.771+.124*fi)-uBiasTime*(1.3+.56*fi)-uTime*.19;
      float glint=gauss((fract(u+.268*fi)-.5)*7.);
      float spread=max(.0027,fwidth(localP.y)*.463);
      strands+=gauss(d/spread)*(.259+1.746*glint)*.0034/spread;
      strands+=gauss((d+.0051)/spread)*(.031+.271*glint)*.0034/spread;
    }
    c+=vec3(.141,.819,1.47)*strands*light*(.11+field);
    c+=vec3(1.,.351,.062)*burstAt(p.x/6.+.5);
    c*=mix(1.,.48,smoothstep(2.12,2.72,side));
    if(uMode==3)c*=.37;
  }
  if(uMode==2){
    float drift=noise(vec2(p.x*2.82,p.z*1.37+p.y*3.25)-uTime*.11);
    float hotspot=gauss((abs(p.x)-1.)*2.14);
    float heat=layer==0?.321:layer==1?.41:.527;
    c=vec3(heat+.181*field+.038*grain.r+.08*angle+.063*drift+.082*hotspot);
  }
  // A cleaved section of the middle nanosheet. The deposited films
  // thin out on approach to the cleavage *in material coordinates*.
  // Nothing here depends on camera distance or on the zoom timeline.
  if(layer==5||layer==1) {
    float thickness=smoothstep(.039,.183,length(p.xy));
    float coating=thickness*(.191+.809*smoothstep(.037,.472,side));
    coating+=.196*smoothstep(.04,.079,abs(p.y))*gauss(p.x*3.97);
    if(layer==1)coating=smoothstep(.091,.665,side);
    float cleave=smoothstep(.54,.825,p.z)*(1.-smoothstep(.082,.123,abs(p.y)));
    alpha*=mix(1.,coating,cleave);
    c+=vec3(.037,.24,.423)*(.139+.182*field)*cleave*gauss(side*2.17);
    float edge=gauss((abs(p.y)-.091)*101.)*gauss(p.x*2.01);
    c+=vec3(.091,.472,.861)*edge*(.146+.287*field);
    if(alpha<.0001)discard;
  }
  gl_FragColor=vec4(foggy(c,depth),clamp(alpha,0.,1.));
}
`,za=`varying vec3 p,n,localP;
varying vec4 edge;
varying float depth;
uniform float side;
void main(){
  vec3 v=normalize(uEye-p),N=normalize(n);
  vec2 uv=vec2(localP.x+.55*p.z,localP.y-.37*p.z);
  vec4 g=texture2D(uSurface,uv*vec2(.514,.94));
  float d=edge.x;
  float edgeWidth=max(.0001,fwidth(d)*.5);
  float facet=gauss(d/(.0091+edgeWidth));
  float ridge=facet*.0091/(.0091+edgeWidth);
  vec3 bevel=normalize(N-edge.yzw*(facet*.31));
  float nv=sat(dot(bevel,v)),f=pow5(1.-nv);
  // The growth vector follows each face. Thin stepped terraces bound
  // a darker, slightly translucent, monocrystalline interior.
  vec3 tangent=tangentOf(N);
  vec3 t=cross(N,tangent);
  float slope=dot(t,localP);
  float phase=dot(vec3(37.453,9.16,23.21),N);
  vec2 texel=vec2(dot(tangent,localP),slope);
  float grain=noise(uv*17.43);
  float w=slope+.22*dot(tangent,localP);
  float cycles=w*83.+.13*g.r;
  float growth=sin(cycles*6.283+phase)*(1.-smoothstep(.29,.84,fwidth(cycles)));
  float bands=w*44.391+.379*grain+.067*(g.r-.5);
  float stepEdge=gauss((fract(bands)-.43)*12.68)*(1.-smoothstep(.29,.735,fwidth(bands)));
  vec3 skin=normalize(polish(bevel,g,.116)+t*(.019*growth+.032*stepEdge));
  vec3 r=uBasis*reflect(-v,skin);
  vec3 ray=refract(-v,skin,.294);
  float plane=dot(N,normalize(vec3(-.354,.733,.468)));
  float lobe=.5+.5*sin(phase);
  vec3 albedo=mix(vec3(.009,.018,.032),vec3(.103,.149,.203),sat(.287+.541*plane+.151*lobe));
  vec3 c=metal(albedo,skin,v,p,.192+.126*(g.r-.49),.827)*.61;
  c+=environment(r,.116)*vec3(.011,.017,.022);
  float up=gauss((r.y+.137*r.z-.251)*17.);
  c+=vec3(.086,.128,.213)*(up*.52+f)*(1.+.26*growth);
  // Partially reflected light inside the epitaxy. The virtual adjacent
  // growth fronts shift with view angle, including on the darker faces.
  vec3 ref=localP+ray*(.16+.381*lobe);
  float crease=abs(abs(ref.x)+abs(ref.z)*.42-1.093);
  float inner=gauss((crease-.274)*13.)+.63*gauss((crease-.207)*57.);
  float vein=sin(18.*ref.y+19.367*crease+phase*.045);
  c+=vec3(.009,.037,.114)*(.574*inner+.124*(vein+.881)+.074*grain)*sat(nv);
  float haze=noise(texel*3.981+grain*.053);
  c*=.77+.077*growth+.184*(g.b-.5)+.183*haze-.17*stepEdge;
  c+=vec3(.027,.048,.077)*stepEdge*(.293+.41*inner);
  c+=vec3(.124,.245,.37)*ridge*(.064+.716*f+.352*sat(plane));
  c+=vec3(.751,.893,.956)*ridge*(.146+.393*lobe)*gauss((r.x+.345)*7.);
  float card=r.z-.15*r.y-.084;
  float gloss=stripPanel(card,.051,.072)*(.079+.21*lobe)*sat(plane+.61);
  float split=gauss((d-.018)*154.)*sat(.391+.497*plane);
  c+=vec3(.43,.67,.99)*gloss;
  c+=vec3(.821,.87,.969)*ridge*(.071+.117*sat(plane+.284))*sat(1.03-abs(N.x)*.647);
  c*=1.-.339*split;
  // Warm reflection of the lower contact at the outer extremity.
  c+=vec3(.052,.031,.024)*gauss((r.y+.673)*6.)*gauss((abs(p.x)-4.232)*1.49);
  float fleck=pow(sat((g.b-.47)*1.95),5.);
  c+=vec3(.617,.685,.741)*fleck;
  // Each sheet terminates at its own crystal front.
  float dist=abs(p.y-1.166*clamp(floor(p.y/1.166+.5),-1.,1.));
  float inlet=gauss((abs(p.x)-2.595)*2.63)*gauss(dist*5.72);
  float injection=inlet*(.054+.923*uGate);
  c+=vec3(.023,.52,1.17)*injection*(.187+g.b*.776);
  c+=vec3(.076,.453,1.)*injection*gauss(dist*35.)*(.17+.28*grain);
  float rim=gauss((r.x+.764)*7.)+gauss((r.x-.312)*16.);
  c+=mix(vec3(.056,.186,.331),vec3(.342,.192,.093),.489+.327*side)*rim*(.22+.58*f);
  c*=.35+.65*smoothstep(-2.12,-1.446,p.y);
  c*=.29+.71*smoothstep(.0,.437,1.839-p.y);
  c+=vec3(1.,.417,.054)*burstAt(side*.38+.5)*(.42+.67*inlet);
  if(uMode==2)c=vec3(.329+.03*g.b+.165*uGate+.224*inlet+.051*noise(p.xy*2.));
  if(uMode>=3)c=vec3(.035,.283,.584)*(.11+f+.63*ridge+.38*injection);
  gl_FragColor=vec4(foggy(c,depth),1.);
}
`;function Ta(i,e){const{n:t,height:n}=i,o=t.clone().multiplyScalar(n),s=F(Math.abs(t.y)>.95?1:0,Math.abs(t.y)>.95?0:1,0).cross(t).normalize(),a=F().crossVectors(t,s);let r=[[-5,-5],[5,-5],[5,5],[-5,5]].map(([l,c])=>o.clone().addScaledVector(s,l).addScaledVector(a,c));for(const l of e){if(i===l)continue;const c=[];for(const[d,u]of r.entries()){const h=r.at(d-1),p=u.dot(l.n)-l.height,b=h.dot(l.n)-l.height;p>0!=b>0&&c.push(h.clone().lerp(u,b/(b-p))),p<=0&&c.push(u)}if(r=c,r.length<3)return[]}return r}function Sa(i){const e=j(112463+i),t=[],n=[],o=[];for(const a of[-1,0,1]){const r=[],l=(d,u,h,p,b)=>{const v=F(d/1.089,u/.768,h/1.326);v.add(F(e()-.5,e()-.5,e()-.5).multiplyScalar(b));const g=p/v.length();r.push({n:v.normalize(),height:g})};for(const d of k){l(d,0,0,.968+.074*e(),.183),l(0,d,0,1.022,.054),l(0,0,d,.976+.093*e(),.263);for(const u of k){l(d,u,0,1.606+.197*e(),.074),l(d,0,u,1.406+.271*e(),.116),l(0,d,u,1.463+.311*e(),.091);for(const h of k)l(d,u,h,1.9+.306*e(),.141),l(d,u*.46,h*1.97,2.411+.18*e(),.061)}}const c=a*1.166-.052;for(const d of r){const u=Ta(d,r);if(!u.length)continue;const h=u.reduce((p,b)=>p.add(b),F()).multiplyScalar(1/u.length);for(const[p,b]of u.entries()){const v=u.at(p-1),g=v.clone().sub(b);if(g.lengthSq()<1e-11)continue;const x=g.normalize().cross(d.n).normalize(),y=h.clone().sub(v).dot(x);for(const w of[h,v,b])t.push(w.x,w.y+c,w.z),n.push(...d.n.toArray()),o.push(w===h?Math.abs(y):0,x.x,x.y,x.z)}}}const s=new de;return s.setAttribute("position",new Z(t,3)),s.setAttribute("normal",new Z(n,3)),s.setAttribute("facetEdge",new Z(o,4)),s}const Je=[-1.166,0,1.166];function pt(i,e,t,n){return e*=.5,t*=.5,i.moveTo(-e+n,-t).lineTo(e-n,-t).quadraticCurveTo(e,-t,e,-t+n).lineTo(e,t-n).quadraticCurveTo(e,t,e-n,t).lineTo(-e+n,t).quadraticCurveTo(-e,t,-e,t-n).lineTo(-e,-t+n).quadraticCurveTo(-e,-t,-e+n,-t)}function Oe(i,e,t,n,o,s){const a=pt(new ko,i,e,t);n&&a.holes.push(pt(new Mo,i-2*n,e-2*n,Math.max(.012,t-n)));const r=new zo(a,{depth:o,curveSegments:8,steps:1,bevelEnabled:!0,bevelSegments:3,bevelThickness:s,bevelSize:s});return r.translate(0,0,-o*.5),r.rotateY(Math.PI/2),r}const Ho=E+`
varying vec3 p,n,localP;
varying float depth;
void main(){
  localP=position;
  p=(partModel()*vec4(position,1.)).xyz;
  n=normalize(mat3(partModel())*normal);
  vec4 mv=uLocalView*vec4(p,1.);
  depth=-mv.z;
  gl_Position=toClip(mv);
}`,Aa=W+he+xe+Ma,Ye=8614234,qt=3488062,jt=13413241;function Ca(){const i=pt(new ko,2.126,.588,.083);return i.holes.push(pt(new Mo,2.022,.487,.061)),new zo(i,{depth:.153,curveSegments:8,steps:1,bevelEnabled:!0,bevelThickness:.009,bevelSize:.008,bevelSegments:3})}function Pa(i){const e=Oe(2.626,.864,.212,.108,2.356,.026),t=Oe(2.33,.567,.149,.033,2.548,.009),n=Oe(2.192,.451,.179,.067,2.688,.011),o=Oe(1.94,.217,.099,0,6.668,.018),s=Ca(),a=Oe(2.21,.483,.148,.095,.079,.005),r=[0,1,2,3,4,5].map(c=>new A({uniforms:{...i.u,...se({layer:c})},vertexShader:Ho,fragmentShader:Aa,transparent:c===1||c===5,depthWrite:c!==1&&c!==5,side:c===5||c===1?yo:Le}));Object.assign(r[5],{blending:xo,blendSrc:bo,blendDst:Ct,blendSrcAlpha:go,blendDstAlpha:Ct});const l=new D(i);for(const c of Je){C(i.scene,e,r[0],[0,c,0]).layers.enable(2),C(i.scene,t,r[3],[0,c,0]),C(i.scene,s,r[4],[0,c,1.192]);const d=C(i.scene,n,r[1],[0,c,0]);d.renderOrder=3;const u=C(i.scene,o,r[c===0?5:2],[0,c,0]);u.layers.enable(2),c===0&&(u.renderOrder=2);for(const h of k){C(i.scene,a,r[3],[h*1.398,c,0]);for(const[p,b,v]of[[1.164,11960393,.024],[1.207,qt,.031],[1.242,Ye,.018]]){for(const g of k)l.box([p*h,c+.325*g,0],[v,.131,2.32],b,.009,m.brush);l.box([p*h,c,1.224],[v,.617,.125],b,.009,m.steel)}if(l.halo([h*1.312,c,.967],.729,4775932,.217,.34),h<0)for(const p of k)for(let b=-1;b<=1;b++)l.box([0,c+p*(.322+b*.016),1.316],[2.033,.007,.014],b===0?7886134:16766091,.002,m.steel)}}C(i.scene,o,new yt({color:267553,side:wo})),l.box([0,0,.675],[1.478,.221,.04],463385,.011,m.polymer),l.box([0,.076,-1.226],[2.351,3.526,.196],f.brass,.035,m.brush);for(const c of k){const d=c*.583;l.box([0,d,-.213],[2.337,.335,2.218],11831632,.03,m.brush),l.box([0,d,1.049],[2.137,.246,.275],6640186,.027,m.brush),l.box([0,d,1.187],[2.157,.123,.044],11700298,.014,m.steel);for(const u of k)l.box([u*1.118,d,.046],[.134,.351,2.474],Ye,.023,m.brush)}l.box([0,-1.866,-.112],[1.934,.61,2.304],Ye,.076,m.brush),l.box([0,-1.842,1.062],[1.769,.304,.053],qt,.014,m.steel),l.box([0,-2.064,-.055],[2.364,.163,2.562],f.brass,.052,m.brush),l.box([0,1.753,-.172],[2.135,.321,1.938],Ye,.04,m.brush),l.box([0,1.934,-.172],[1.636,.092,1.621],f.gold,.025,m.brush),l.box([0,2.178,-.172],[1.541,.436,1.532],7699070,.053,m.brush),l.box([0,2.169,.594],[1.238,.28,.03],3356734,.014,m.steel);for(const c of k){l.box([c*.403,2.161,.612],[.277,.017,.009],jt,.003,m.brush);for(const d of[-.068,.068])l.box([c*.403,2.161+d,.612],[.184,.013,.011],9475994,.002,m.steel)}fe(i.scene,"G",[0,2.166,.614],.141,.194,[0,0,0],"#dad4c9",.67),l.box([0,2.397,-.172],[1.61,.133,1.619],f.copper,.033,m.brush),l.box([0,2.475,-.172],[1.407,.08,1.449],13339754,.028,m.steel);for(let c=-5;c<=5;c++)l.box([c*.119,2.509,-.172],[.017,.018,1.351],jt,.005,m.brush);l.build()}function Fa(i){const e=new D(i);for(const t of k){const n=t*3.642,o=new A({uniforms:{...i.u,...se({side:t})},vertexShader:`attribute vec4 facetEdge; varying vec4 edge;
`+Ho.replace("localP=position;","edge=facetEdge;localP=position;"),fragmentShader:W+he+xe+za,side:yo});C(i.scene,Sa(t),o,[n,0,0]).layers.enable(2);for(const[s,a,r,l,c,d]of[[-2.054,.253,1.802,2.446,qt,.054],[-1.998,.058,1.741,2.324,Ye,.012],[1.767,.131,1.712,2.347,7829619,.048],[1.86,.117,1.763,2.384,3422013,.031],[1.925,.044,1.604,2.23,jt,.011],[2.249,.656,1.537,2.119,8619913,.082],[2.582,.126,1.618,2.194,11828568,.045],[2.698,.178,1.746,2.308,f.copper,.064],[2.795,.053,1.617,2.158,7620144,.019],[2.824,.043,1.516,2.054,13547680,.012],[2.847,.032,1.486,2.028,10840909,.011]])e.box([n,s,0],[r,a,l],c,d,m.brush);e.box([n,2.244,1.062],[1.262,.427,.018],3356216,.006,m.brush);for(const s of k){e.box([n+s*.648,2.232,1.062],[.021,.491,.033],f.nickel,.006,m.steel);for(let a=0;a<3;a++)e.box([n+s*(.333+.073*a),2.221,1.075],[.022,.23,.011],a===0?13806971:7436155,.003,m.brush);for(let a=0;a<8;a++)e.box([n+s*.769,2.235,a*.222-.769],[.014,.461,.062],5264472,.006,m.steel)}fe(i.scene,t<0?"S":"D",[n,2.229,1.077],.163,.251,[0,0,0],"#e2dbcb",.731),e.link([n-.701,2.532,1.05],[n+.701,2.532,1.05],.009,14269844,m.steel);for(const s of k){e.box([n+s*.56,2.231,1.073],[.016,.378,.008],6645861,.003,m.brush),e.box([n+s*.542,2.231,1.073],[.011,.379,.008],1120035,.002,m.brush);for(let a=0;a<5;a++)e.box([n+s*.266,2.174+a*.025,1.073],[.018,.011,.008],a===2?11645607:5461073)}for(let s=0;s<9;s++)e.box([n-.62+.155*s,2.865,0],[.051,.009,1.806],12354654,.003,m.brush);for(const s of Je)e.halo([t*2.616,s,1.026],1.221,9036799,.244,.562)}e.build()}function Ba(i){const e=j(33104),t=97,n=new ce().copy(new O(1,1,48,1)),o=[];for(const r of Je)for(let l=0;l<t;l++)o.push(r,e(),e(),e());n.setAttribute("seed",new ee(new Float32Array(o),4)),n.instanceCount=t*3;const s=new A({uniforms:i.u,depthWrite:!1,transparent:!0,...$(),vertexShader:E+`
      attribute vec4 seed;
      varying vec2 q;varying float power,burst,phase;
      void main() {
        float speed=.072+uVoltage*.85+uBurst*.53;
        phase=seed.w;
        float t=fract(seed.y+(.072*uTime+.85*uBiasTime+uKick*.67)*(.48+.3*seed.w));
        float x=mix(-2.84,2.92,t);
        burst=burstAt(t);
        power=(.042+.958*uGate)*(.34+.79*seed.z)*smoothstep(0.,.076,t)*(1.-smoothstep(.91,1.,t));
        vec3 base=vec3(x,seed.x+(seed.z-.5)*.164+.012*sin(8.*t+uTime*4.+seed.w*138.),.991+.017*seed.w);
        if(seed.w<.411) base.y=seed.x+.14,base.z=seed.x==0.?.47+seed.z*.46:seed.z*1.94-.91;
        q=uv;
        float length=(.31+.923*speed)*(.473+seed.w);
        base.x+=(uv.x-.82)*length;
        // Route each filament and its entire tail around the cleave.
        // Avoid a jump in current at the join to the exposed crystal.
        if(seed.x==0.&&seed.w>=.411){
          float bend=1.-smoothstep(.053,.659,abs(base.x));
          float lane=seed.z-.5;
          float bank=sign(lane)*(.063+.063*abs(lane))+.003*cos(seed.w*61.+base.x*17.+uTime*3.1);
          base.y=mix(base.y,bank,bend);
          power*=1.-.786*bend;
        }
        vec4 mv=(uLocalView*partModel())*vec4(base,1.);
        mv.y+=position.y*(.069+.014*seed.w);
        gl_Position=toClip(mv);
      }`,fragmentShader:W+`
      varying vec2 q; varying float power,burst,phase;
      void main(){
        float y=(q.y-.5)*2.;
        y+=.052*sin(q.x*13.+phase*77.+uTime*4.4);
        float head=gauss((q.x-.82)*64.);
        float tail=pow(sat(q.x/.82),1.731)*(1.-smoothstep(.813,.872,q.x));
        float radius=length(vec2(.115,.514*fwidth(y)));
        float core=gauss(.826*y/radius)*head;
        float drift=.178*(.831-q.x);
        float ribbon=sin(10.*q.x+phase*32.+.218*uTime);
        float hair=gauss((y+drift*ribbon)*1.439/radius);
        float twin=gauss((y-drift*ribbon)*1.7/radius);
        float f=(core*3.75+hair*tail*.749+twin*tail*.391)*(.115/radius)+gauss(y*3.8)*tail*.045;
        float cluster=gauss((fract(q.x*6.7+phase*3.)-.5)*19.)*tail*gauss(y*3.99)*.571;
        vec3 c=mix(vec3(.071,.75,1.411),vec3(3.1,1.3,.069),burst);
        c=mix(c,vec3(1.81,2.25,2.74),.387*head);
        f+=cluster;
        if(uMode==2)c=vec3(.33);
        gl_FragColor=vec4(c*f*power,1.);
      }`}),a=C(i.scene,n,s);a.layers.enable(1),a.frustumCulled=!1,a.renderOrder=5}function qa(i){const e=Ne(i.scene);e.name="gateFields";const t=[];for(const s of k)for(const a of Je)for(let r=-4;r<=4;r++){const l=r*.224,d=new ln(F(s*1.08,a+.328,l),F(s*1.582,a+.92,l),F(s*2.127,a+.66,l),F(s*2.229,a+.151,l)).getPoints(32);for(let u=0;u<32;u++)t.push(...d[u].toArray(),...d[u+1].toArray())}const n=new de;n.setAttribute("position",new Z(t,3));const o=new Vt({color:16759605,transparent:!0,opacity:.21,...$(),depthWrite:!1});e.add(new Ze(n,o));for(const s of Je){const a=C(i.scene,new O(3.7,1.41),new A({transparent:!0,...$(),depthWrite:!1,uniforms:i.u,vertexShader:E+`
        varying vec2 vUv;
        void main(){
          vUv=uv;
          gl_Position=toClip((uLocalView*partModel())*vec4(position,1.));
        }`,fragmentShader:W+`
        varying vec2 vUv;
        void main(){
          vec2 p=abs(vUv-.5)*vec2(3.7,1.41);
          float d=length(max(p-vec2(.937,.168),0.))-.085;
          float f=gauss(d*11.)*(.21+.79*smoothstep(.49,.96,p.x));
          float h=gauss((p.y-.31)*9.)*(1.-smoothstep(.8,1.45,p.x));
          float w=smoothstep(.0,.23,d);
          float fringe=cos(d*63.-4.33*uTime);
          float g=gauss((d-.201)*6.9)*smoothstep(.78,1.172,p.x);
          vec3 c=(vec3(.036,.494,.852)*f+vec3(.765,.317,.048)*h)*uGate;
          c+=vec3(.024,.412,.76)*g*w*(.286+.047*fringe)*uGate;
          c*=smoothstep(.121,.236,p.y)+.59*smoothstep(.543,.686,p.x);
          gl_FragColor=vec4(c*(uMode==2?.11:.081),1.);
        }`}),[0,s,1.369]);a.renderOrder=4}}function ja(i){const e=j(5681),t=new D(i),n=1254186;for(const[o,s,a,r,l]of[[-2.979,.48,10.16,7.19,1842980],[-2.719,.166,10.37,5.08,4344142],[-2.616,.053,10.32,4.976,9136205],[-2.528,.14,10.163,4.761,1055008],[-2.434,.054,10.11,4.718,10318662],[-2.348,.098,10.064,4.632,n],[-2.209,.23,10.007,4.512,2567477],[-2.085,.042,9.986,4.497,1386545],[-2.046,.041,9.88,4.466,6641220],[-2.017,.036,9.816,4.421,n]])t.box([0,o,0],[a,s,r],l,.016,m.steel);for(const o of k){for(let s=0;s<8;s++){const a=o*(1.79+.358*s);t.box([a,-2.226,2.258],[.081,.186,.015],3687243,.006);for(let r=0;r<2;r++)t.box([a+o*(.103+.069*r),-2.218,2.258],[.029,.134,.016],5393482)}for(let s=0;s<6;s++){const a=1.588+s*.083,r=o*(3.148-s*.17);t.box([r,-1.984,a],[2.796+.407*s,.042,.038],s%3===2?12157783:7435639,.009,m.brush),t.box([r-o*(1.356+.21*s),-1.977,a],[.086,.049,.046],f.nickel,.009),t.link([r+1.268*o,-2.027,a],[r+1.268*o,-1.904,a],.022,f.brass)}for(let s=0;s<8;s++){const a=(2.007+s*.35)*o;for(let r=0;r<4;r++){const l=1.531+r*.156;t.link([a,-2.07,l],[a,-1.964,l],.042,3618362)}}}for(let o=-25;o<=25;o++){const s=o*.191,a=o%6===0?.142:.075,r=3.336+e()*.19,l=o%5===0?8474937:o%4?3422009:5855315;t.box([s,-2.771,r],[a,.118,2.024],l,.018,m.brush),t.box([s,-2.703,2.581],[a+.024,.052,.187],f.iron,.016),t.box([s,-2.674,2.582],[a*.653,.014,.111],f.brass),t.box([s,-2.823,r+.97],[a+.021,.261,.076],8606512,.012,m.brush),t.box([s,-2.686,r+.97],[a*.83,.043,.066],f.nickel,.007),o%6===0&&t.light([s,-2.71,3.477],[.017,.012,1.374],f.amber,.553,.56*o)}t.box([0,-3.201,4.106],[10.15,.568,1.294],2501171,.064,m.steel);for(let o=0;o<4;o++)t.box([0,-3.404+o*.124,4.748],[9.967,.056,.156],o%2?7884860:4409683,.014,m.brush);for(let o=-6;o<=6;o++){const s=o*.835,a=-2.83-.128*Math.sin(o),r=2.86+e()*.93;t.box([s,-2.29,a],[.795,.91,1.76],n,.041);for(let l=-2;l<=2;l++){const c=r-.071*e(),d=s+l*.121;t.box([d,c*.5-1.93,a],[.067,c,.866],l%2?4542305:7829883,.013,m.brush),t.box([d,c-1.946,a],[.078,.123,.914],13081193,.014);for(let u=0;u<3;u++)t.box([d,c-2.227-.521*u,a+.439],[.074,.061,.037],u%2?9541273:11637621,.007,m.brush),t.box([d,c-2.294-.521*u,a+.454],[.043,.034,.024],4543072,.004,m.steel);l%3===1&&t.light([d,c-1.941,a+.458],[.022,.026,.008],9424370,.4,o)}t.box([s,r-1.79,a],[.721,.172,.948],4012084,.025),t.box([s,r-1.639,a],[.57,.164,.743],1910575,.019);for(let l=0;l<3;l++)t.box([s-.229+l*.225,r*.5-1.331,a-.12],[.167,r+.655,.254],l%2?3290680:2633270,.024)}for(const o of k)for(let s=-3;s<=3;s++){const a=5.421*o,r=s*.548,l=1.72+e()*1.62;t.box([a,l*.5-2.259,r],[.42,l,.363],2369585,.033,m.steel);for(let c=0;c<3;c++)t.box([a,l-2.23+.051*c,r],[.438,.032,.435],c===1?7622713:4801596,.011);t.link([a,l-2.113,r],[a,l-.832,r],.126,6052178,m.brush),t.link([a,l-.873,r],[a,l-.712,r],.179,10054479,m.steel)}t.build()}function La(){const i=new Ae(4,{fog:792869,mist:.024});return ja(i),Pa(i),Fa(i),Ba(i),qa(i),qe(i,1652,10,566,.461),i.labels=[[[.714,1.526,1.126],"2 nm GAAFET","High-κ  /  HfO₂"],[[-1.864,.03,.96],"Si nanosheet","3 channels"]],i}function Ua(i){const e=i.scene.getObjectByName("gateFields").children[0].material;i.tick.push((t,n,o)=>{e.opacity=Math.min(1,15/o.uFocus.value)*(.074+.862*o.uGate.value)*(n.mode===4?.77:n.mode===3?.46:n.mode===2?.025:.086),e.color.set(n.mode===4?f.cyan:f.gold)})}const Ea=[[0,0,0],[0,2,2],[2,0,2],[2,2,0],[1,1,1],[1,3,3],[3,1,3],[3,3,1]];function Da(i,e=()=>!0){const t=[],n=[],o=new Map;for(let s=Math.floor(i[0][0]/4);s<=Math.floor(i[0][1]/4);s++)for(let a=Math.floor(i[1][0]/4);a<=Math.floor(i[1][1]/4);a++)for(let r=Math.floor(i[2][0]/4);r<=Math.floor(i[2][1]/4);r++)for(const[l,c,d]of Ea){const u=[4*s+l,4*a+c,4*r+d];!e(u)||u.some((h,p)=>h<i[p][0]||h>i[p][1])||(o.set(u.join(","),t.length),t.push(u))}return t.forEach(([s,a,r],l)=>{if(!(s%2))for(const[c,d,u]of[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]]){const h=o.get([s+c,a+d,r+u].join(","));h!==void 0&&n.push([l,h])}}),{atoms:t,bonds:n}}const Lt=new U,_a=new U(0,1,0),Ee=Math.tan(H.fov*Math.PI/360),Ra=new U(-.43,.52,.83).normalize(),Oo=463915;function Ut({anchor:i,yaw:e,pitch:t}){const n=new U(Math.cos(t)*Math.sin(e),Math.sin(t),Math.cos(t)*Math.cos(e)),o=new ge().lookAt(n,Lt,_a).transpose(),s=new U(...i).applyMatrix4(o).negate();return o.setPosition(s)}class Wa{constructor(){this.scene=new po,this.scene.background=new be(Oo),this.camera=new cn(H.fov,1,H.near,H.far),this.frames=[];let e=this.scene;for(let t=0;t<De.length;t++){const n=new Wt;n.name="anchor-"+t,t&&n.scale.setScalar(1/Ue[t-1]),e.add(n),e=n,this.frames.push(n)}}attach(e){const{index:t,scene:n}=e;return this.frames[t].add(n),n.name="contents-"+t,Ut(De[t]).decompose(n.position,n.quaternion,n.scale),e.cam=this.camera,e.key=Ra.clone().applyQuaternion(n.quaternion.clone().invert()),this.sync(e),e}sync(e){e.scene.updateWorldMatrix(!0,!1),e.synchronize()}update(e,t,n){const o=this.camera,s=t/n;o.aspect!==s&&(o.aspect=s,o.updateProjectionMatrix());const a=Math.min(1,s/1.31);this.logScale=ke(e.depth),this.zoom=Math.exp(this.logScale);const r=this.zoom*a;this.frames[0].scale.setScalar(r);const l=e.orbitYaw*.166,c=e.orbitPitch*.224;o.position.set(Math.cos(c)*Math.sin(l),Math.sin(c),Math.cos(c)*Math.cos(l)),o.position.multiplyScalar(H.distance),o.lookAt(Lt),o.updateMatrixWorld(!0),this.frames.at(-1).updateWorldMatrix(!0,!1);const d=H.distance+H.far*Math.hypot(1,Ee*s,Ee),u=n/(2*Ee),h=[];for(const[p,{inner:b,r:v}]of De.entries()){const g=this.frames[p].matrixWorld.elements[0],x=g*v;g*b>d||x*u<.18*(H.distance-x)||h.push(p)}return h}boundaries(e){const t=this.camera.aspect,n=H.distance+H.far*Math.hypot(1,Ee*t,Ee),o=Math.min(1,t/1.31),s=e/(2*Ee),a=[];for(const[r,{inner:l,r:c}]of De.entries())l&&a.push(_e(We[r]+Math.log(n/l/o))),a.push(_e(We[r]+Math.log(.18*H.distance/(s+.18)/c/o)));return a.filter(r=>r>0&&r<6)}stats(){const e=this.camera;return{eye:e.position.toArray(),target:Lt.toArray(),fov:e.fov,zoom:this.zoom,projection:e.projectionMatrix.toArray(),view:e.matrixWorldInverse.toArray(),frameScales:this.frames.map(t=>t.matrixWorld.elements[0])}}}const Va=`// Conservative rasterization bounds the work. Reconstruct the actual
// curved surface and the internal layers in the local crystal frame.
uniform mat4 projectionMatrix;
uniform float uUnit;
varying vec3 ray;
flat varying vec3 center;
flat varying float species,dim,atomId;
float arc(float p,float width,float dp){
  float w=max(width,dp);
  return gauss(p/w)*width/w;
}
void main(){
  vec3 v=-normalize(ray);
  vec3 delta=uEye-center;
  float radius=RADIUS*(1.+.05*abs(species));
  vec3 axis=cross(delta,v);
  float q=radius*radius-dot(axis,axis);
  if(q<=0.)discard;
  vec3 offset=cross(v,axis)+v*sqrt(q);
  vec3 pos=center+offset;
  vec3 N=normalize(offset);
  vec4 mv=uLocalView*vec4(pos,1.);
  vec4 projected=projectionMatrix*vec4(mv.xyz*uUnit,1.);
  gl_FragDepth=clamp(.5+.5*projected.z/projected.w,0.,1.);

  vec3 r=reflect(-v,N),bent=refract(-v,N,.759);
  float mu=sat(dot(N,v)),fres=pow5(1.-mu);
  float dist=length(axis)/radius;
  float px=clamp(.69*fwidth(dist),.001,.67);
  float wave=burstAt(center.x/14.+.5);
  float id=atomId;
  float vibration=sin(dot(center,vec3(.877,.91,1.415))-uTime*3.33+3.*id);
  float temperature=.53+vibration*.31;
  float phase=uTime*.611+6.28*id;
  vec3 tint=vec3(.008,.193,.469),electric=vec3(.154,.669,.937);
  if(species>0.){
    tint=vec3(.983,.242,.014); electric=vec3(1.265,.711,.197);
  }else if(species<0.){
    tint=vec3(.262,.041,.729); electric=vec3(.637,.312,.981);
  }
  tint=mix(tint,vec3(1.,.49,.057),.77*wave);

  // Ray through a low-index outer shell, with a denser valence cloud inside.
  // b is the closest approach after refraction and b^2+h^2 = shellRadius^2.
  float entrance=-dot(bent,N);
  vec3 nearest=N+entrance*bent;
  float b=length(nearest);
  float h=sqrt(max(0.,.643*.643-b*b));
  vec3 front=nearest-h*bent, back=nearest+h*bent;
  vec3 L=normalize(vec3(-.47,.56,.38)-center*.068);
  float lit=sat(dot(L,N)*.61+.42);
  vec3 reflected=environment(uBasis*r,.117);
  vec3 transmitted=environment(uBasis*reflect(bent,N+bent*2.*entrance),.26);
  float angle=atan(nearest.y+1.e-7,nearest.x);
  float twirl=.023*sin(angle*4.+phase*1.82)+.021*sin(12.*front.y+phase);
  float sparkle=noise(front.xz*13.+front.y*15.+phase*.14);
  float g=sin(12.*front.y-4.*front.x+2.5*front.z+phase);
  float arcs=arc(b-.585+twirl,.0087,px)*(.19+.81*sat(.66*g+.32));
  arcs+=arc(b-.477-.047*sin(angle*3.-phase),.005,px)*(.2+.425*sparkle);
  arcs+=arc(b-.371+.044*cos(phase*2.+back.z*9.+angle*2.),.004,px)*sparkle;
  vec3 shell=.036*tint+(.138+.17*lit)*tint*arc(b-.535,.143,px);
  shell+=electric*(.324*arcs+.139*arc(b-.642,.013,px));
  shell*=.35+.96*sparkle;
  vec3 color=vec3(.0009,.003,.007)+shell;
  color+=reflected*(.018+.218*fres);
  color+=transmitted*.012+electric*lit*lit*.043;
  float rim=arc(dist-.966,.020,px)+.34*arc(dist-.913,.0073,px);
  float corona=pow(1.-mu,2.);
  color+=mix(electric,vec3(.98),.223)*(.011+lit*.52)*rim;
  color+=tint*(1.061*corona+.17*gauss((dist-.927)*9.))*lit;
  color+=electric*(.178+.441*lit)*arc(dist-.811-twirl,.008,px)*pow(sat(dot(-N,L)+.51),2.);
  color+=electric*pow(sat(dot(-L,r)),41.)*.769;
  color+=vec3(1.2,1.387,1.51)*pow(sat(dot(r,L)),156.)*(.5+.94*lit);
  // A caustic on the side away from the key reveals the thickness of
  // the outer shell. Inside it, thin drifting electron density ridges
  // pick up the excitation of the local vibrational mode.
  float limb=gauss((dist-.864+.034*g)*15.77);
  float az=sin(3.*angle+1.14*phase-.731*g);
  float ripple=arc(b-.558-.044*az,.0043,px);
  float spot=gauss(dot(r,L)*2.37);
  float grazing=sat(-dot(v,L)+.737-1.11*dot(N,L));
  color+=electric*(.147*limb+.198*ripple)*(.163+.917*grazing);
  color+=vec3(.132,.687,.937)*(.076*rim+.042*fres)*grazing;
  color+=mix(tint,electric,.483)*spot*(.116*arc(b-.27-.041*az,.009,px)+.056*arcs);
  if(abs(species)>.5){
    float harmonic=.5+.5*sin(phase*1.164+angle*2.+3.*b);
    float bands=arc(dist-.942,.019,px)+.401*arc(dist-.801-.042*az,.021,px);
    float ring=arc(b-.417-.096*az,.021,px);
    color+=electric*(.28+harmonic*.642)*bands;
    color+=mix(tint,electric,.47)*ring*(.217+.212*grazing);
    color+=tint*(.109+.117*limb)*(gauss((dist-.941)*6.2)+grazing*.251);
  }
  // Crystalline nucleus within a graded, vibrating electron cloud.
  float coreSize=.086+.009*vibration+.025*abs(species);
  float vCore=b/coreSize;
  vec3 kNormal=normalize(nearest+v*sqrt(max(0.,coreSize*coreSize-b*b))+vec3(.00001));
  vec3 diamond=floor(kNormal*3.+.51)*.33;
  float facet=sat(dot(diamond,L)*.7+.36);
  float crystal=1.-smoothstep(.868-px/coreSize,1.006+px/coreSize,vCore);
  color+=mix(electric,vec3(.966,.976,1.),.32)*crystal*(.223+facet*facet*1.64);
  color+=electric*arc(b-coreSize,.0091,px)*.961;
  color+=tint*gauss(b*3.07)*(.32+.127*temperature+wave);
  color+=electric*gauss(b*8.11)*(.469+.251*vibration+wave);
  color+=vec3(3.501,3.701,3.997)*gauss(vCore*2.33);
  color+=electric*(.18+.14*vibration+.58*max(species,0.))*gauss(vCore*.752);
  float accent=arc(nearest.y-.028*sin(phase+3.*nearest.x),.0026,px);
  color+=electric*accent*.311*gauss(nearest.x*4.32);
  color*=.62+.428*lit+.083*id;
  color*=1.+abs(species)*.264+.421*max(0.,species);
  if(uMode==2)color=vec3(.36+.24*temperature+.279*mu+.16*rim+.169*crystal);
  if(uMode==3)color*=.44;
  if(uMode==4) {
    float grid=lineAA(fract(N.y*6.)-.5,.014)+lineAA(fract(atan(N.z,N.x)*2.54)-.5,.017);
    color=color*.61+electric*.34*grid;
  }
  float deep=max(0.,-mv.z-uFocus-.36);
  // The focused plane remains bright. Foreground and distant lobes share
  // the same falloff as the bonds and glows between them.
  // Distant sites tend to the same radiance as empty space. Extinction
  // includes the optical path to the lens as well as the crystal depth.
  float path=max(-mv.z*uUnit-34.,0.);
  color=mix(uFog,color,dim*exp2(-.19*deep-.0042*path*path));
  gl_FragColor=vec4(color,1.);
}
`,ve=1.139,Go=Ut(De[4]).invert().multiply(Ut(De[5])),Na=F(0,0,1).transformDirection(Go.clone().invert()).toArray().join(","),$t=E+`
vec3 shiftSite(vec3 p){
  if(dot(p,p)<.01)return vec3(0.);
  vec3 phase=p*1.68+p.yzx*.81;
  float speed=uMode==2?1.62:1.;
  float energy=(uMode==2?.109:.021)+uBurst*.037;
  float t=uTime*speed;
  return (sin(phase+vec3(t*4.1,-t*3.7,t*5.9))+
      .43*cos(p.zxy*3.2-t*4.2))*energy;
}
float visibility(vec3 p){
  float z=dot(p,vec3(${Na}));
  float front=smoothstep(1.36,4.16,z);
  return .021+.979*exp(-.115*min(200.,z*z))*(1.-.64*front);
}
`;function Ia(i){return new A({uniforms:i.u,vertexShader:$t+`
      attribute vec3 site;
      attribute float dopant;
      varying vec3 ray;
      flat varying vec3 center;
      flat varying float species,dim,atomId;
      void main(){
        // Phonons displace the site, but its internal phase is immutable.
        atomId=hash(floor(site.xy*13.+site.z*27.2));
        center=site+shiftSite(site);
        species=dopant;
        dim=visibility(site);
        ray=center+position-uEye;
        gl_Position=toClip(uLocalView*vec4(center+position,1.));
      }`,fragmentShader:W+he+xe+`
#define RADIUS ${Se}
`+Va})}function Ha(i){return new A({uniforms:i.u,transparent:!0,depthWrite:!1,...$(!0),vertexShader:$t+`
      attribute vec3 from,to;
      varying vec3 ray;
      flat varying vec3 a,d;
      flat varying float l,atten,originBond;
      void main(){
        a=from+shiftSite(from);
        vec3 b=to+shiftSite(to);
        d=normalize(b-a);
        originBond=0.;
        if(dot(from,from)<.01){a+=.372*d;originBond=1.;}
        if(dot(to,to)<.01){b-=.372*d;originBond=-1.;}
        l=length(b-a);
        atten=sqrt(visibility(from)*visibility(to));
        vec3 right=normalize(cross(d,vec3(0,1,0))), axis=cross(right,d);
        vec3 pos=mix(a,b,position.y+.5)+(position.x*right+position.z*axis)*.254;
        ray=pos-uEye;
        gl_Position=toClip(uLocalView*vec4(pos,1.));
      }`,fragmentShader:W+xe+`
      uniform mat4 projectionMatrix;
      uniform float uUnit;
      varying vec3 ray;
      flat varying vec3 a,d;
      flat varying float l,atten,originBond;
      void main(){
        vec3 v=normalize(ray),start=a-uEye;
        float b=dot(v,d);
        float k=max(.00001,1.-b*b);
        float nearest=(b*dot(v,start)-dot(d,start))/k;
        float s=clamp(nearest,0.,l);
        vec3 pos=a+s*d;
        vec3 rel=pos-uEye;
        vec3 offset=rel-dot(rel,v)*v;
        float dist=length(offset);
        // Depth-test the actual neck projected onto this ray. The
        // tessellated bounds must never occlude an adjacent site.
        vec4 mv=uLocalView*vec4(pos-offset,1.);
        vec4 clip=projectionMatrix*vec4(mv.xyz*uUnit,1.);
        gl_FragDepth=clamp(.5+.5*clip.z/clip.w,0.,1.);
        float localDepth=-mv.z;
        float deep=max(0.,localDepth-uFocus-.39);
        float softness=clamp(abs(1.-uFocus/max(localDepth,.01)),0.,1.);
        float norm=(s+max(0.,originBond)*.372)/(l+abs(originBond)*.372);
        float neck=pow(abs(norm-.5)*2.,2.1);
        float r=min(.0177+.219*neck,.091);
        float pixel=.374*localDepth/uSize.y;
        float scatter=min(.049,.086*max(0.,softness-.072))+pixel;
        float w=r+scatter;
        float energy=r/w;
        float pulse=burstAt(pos.x/14.+.5);
        float phase=dot(a,vec3(.757,2.67,1.419))+uTime*2.61;
        vec3 tangent=normalize(cross(d,v)+vec3(.00001));
        float side=dot(tangent,offset);
        float ribbonA=gauss((side-w*.978*sin(norm*14.719+phase))/(.0057+scatter));
        float ribbonB=gauss((side+w*.786*cos(norm*15.113+phase))/(.0076+scatter));
        float density=gauss(dist/w),halo=gauss(dist/(1.95*w));
        vec3 c=vec3(.01,.117,.249)*(density*.563+halo*.162);
        c+=vec3(.092,.643,.985)*halo*(.272*ribbonA+.147*ribbonB+.119*neck);
        c+=vec3(.661,.923,.974)*gauss(dist/(.0059+scatter))*.242;
        c+=vec3(.25,.77,1.)*density*(.37+1.3*neck)*gauss(11.*(norm-.37-.119*sin(phase)));
        c+=vec3(1.473,.511,.031)*pulse*(density+.076*halo);
        if(uMode==2)c=vec3(.222*density+.151*halo);
        if(uMode==3)c*=.32;
        if(uMode==4)c=vec3(.047,.392,.571)*density;
        float ends=smoothstep(.0,.186,nearest)*(1.-smoothstep(l-.186,l,nearest));
        float alongView=smoothstep(.0,.14,k);
        float fall=atten*exp2(-.19*deep)*(1.-.74*softness);
        float mask=ends*(1.-smoothstep(.149,.235,dist));
        // The inner field occupies a finite ball. Soften the far end
        // of a density bridge *in space* over one neck radius before it
        // reaches the back wall of that ball. A hard depth intersection
        // would leave a crescent visible from within the shell.
        if(abs(originBond)>.5){
          vec3 hit=pos-offset;
          const float boundary=${Se};
          float back=smoothstep(-.042,.042,dot(hit,v));
          mask*=1.-back*(1.-smoothstep(boundary+.002,boundary+.127,length(hit)));
        }
        vec3 result=c*energy*mask*fall*alongView;
        float inFocus=1.-smoothstep(.163,.428,softness);
        gl_FragColor=vec4(result,smoothstep(.006,.089,luma(result))*inFocus);
      }`})}function Oa(i){const e=new A({uniforms:i.u,transparent:!0,...$(),depthWrite:!1,vertexShader:E+`
      varying vec3 p;
      void main(){
        p=position;
        gl_Position=toClip(uLocalView*vec4(p,1.));
      }`,fragmentShader:W+he+xe+`
      varying vec3 p;
      void main(){
        vec3 n=normalize(p),v=normalize(uEye-p);
        vec3 eye=normalize(uEye);
        vec3 r=reflect(-eye,n);
        // Reflections of the distant lighting cards and the standing
        // bands belong to the curved valence surface. A ray angle at the
        // eye would keep a bright band in frame right up to near clipping.
        float d=length(cross(eye,n));
        float mu=sat(dot(n,v));
        float rim=pow(1.-mu,2.)*d*d;
        float wave=burstAt(.5);
        vec3 tone=mix(vec3(.107,.593,.936),vec3(1.,.438,.071),wave);
        // Fresnel ripples are concentric about the optical axis.
        // The local z pole is visible on this tilted crystal, so using
        // its longitude would create a pinwheel away from the center.
        vec3 right=tangentOf(eye);
        float phi=atan(dot(n,cross(eye,right)),dot(n,right)+.00001);
        float ripple=sin(7.*phi-uTime*1.24)*.009;
        float caustic=gauss((d-.951+ripple)*71.)*.651+gauss((d-.893-ripple)*124.)*.287;
        float light=pow(sat(dot(r,normalize(vec3(-.59,.75,.25)))),132.);
        vec3 c=tone*(rim*1.21+caustic)*(.68+.39*n.y+.16*sin(4.*n.x-1.71*uTime));
        c+=tone*gauss((d-.71-.08*sin(4.*phi+uTime*1.7))*27.)*.092;
        // Transmission through the center is clear. Glints live on
        // the valence surface and travel with the phonon phase.
        float stripe=gauss((d-.626-.061*cos(3.*phi-uTime*1.27))*42.);
        float side=sat(.49+.51*sin(2.*phi-uTime*1.49));
        c+=tone*(stripe*.106+gauss((d-.726)*8.)*.084)*(.23+.82*side);
        c+=environment(r,.21)*(.19*rim)+vec3(1.24,1.68,2.5)*light;
        if(uMode==4)c+=tone*.22*d*d*lineAA(fract(n.y*6.)-.5,.014);
        if(uMode==2)c=vec3(rim+.174*caustic);
        gl_FragColor=vec4(c,1.);
      }`}),t=C(i.scene,new ut(Se,160,112),e);t.name="valenceShell",t.renderOrder=8}function Ga(i){const e=new bt().setFromMatrix4(Go),t=F(),{atoms:n,bonds:o}=Da([[-51,51],[-18,18],[-52,41]],g=>{if(t.set(...g).multiplyScalar(ve).applyMatrix3(e),Math.abs(t.x)>47.45||Math.abs(t.y)>11.23||t.z<-21.8||t.z>3.92)return!1;const x=Math.max(0,Math.abs(t.y)-.95),y=Math.max(0,t.z+6.7);return Math.hypot(x,y)>11.7-Se-.181?!1:g[2]<=1||Math.hypot(t.x,t.y)>6.8}),s=j(3392),a=n.map(g=>g.map(x=>x*ve)),r=n.map(([g,x,y])=>g===0&&x===0&&y===0?0:g===-3&&x===1&&y===1?1:g===3&&x===-1&&y===1?-1:s()>.974?s()>.5?1:-1:0),l=a.findIndex(([g,x,y])=>!g&&!x&&!y),c=a.filter((g,x)=>x!==l),d=r.filter((g,x)=>x!==l),u=new ce().copy(new tt);u.setAttribute("site",new ee(new Float32Array(c.flat()),3)),u.setAttribute("dopant",new ee(new Float32Array(d),1)),u.instanceCount=c.length,C(i.scene,u,Ia(i)).frustumCulled=!1;const h=new ce().copy(new lt(1,1,1,9,1,!1));for(const[g,x]of["from","to"].entries())h.setAttribute(x,new ee(new Float32Array(o.flatMap(y=>a[y[g]])),3));h.instanceCount=o.length,C(i.scene,h,Ha(i)).frustumCulled=!1;const p=new ce().copy(new O(2.6,2.6));p.setAttribute("site",u.attributes.site),p.setAttribute("dopant",u.attributes.dopant),p.instanceCount=c.length;const b=new A({transparent:!0,depthWrite:!1,...$(),uniforms:i.u,vertexShader:$t+`
      attribute vec3 site;
      attribute float dopant;
      varying vec2 q;
      varying vec3 col;
      varying float scatter;
      void main(){
        vec4 p=(uLocalView*partModel())*vec4(site+shiftSite(site),1);
        vec3 tint=dopant==0.?vec3(.037,.354,.726):(dopant>0.?vec3(1.,.436,.036):vec3(.518,.084,1.));
        col=tint*visibility(site)*(.097+.133*abs(dopant)+burstAt(site.x/14.+.5)*.14);
        // Average light from the core across its outer shell when the
        // narrow peak is much smaller than one sensor sample.
        float cone=-2.*p.z/(projectionMatrix[1][1]*uSize.y);
        scatter=cone*cone/(cone*cone+.054)*visibility(site)*(.05+.486*uGate);
        q=position.xy/.453;
        p.xy+=position.xy;
        gl_Position=toClip(p);
      }`,fragmentShader:`
      varying vec2 q;varying vec3 col;
      varying float scatter;
      void main(){
        float r=length(q);
        vec3 c=col*exp2(-4.72*abs(r-1.));
        c+=vec3(.096,.526,1.)*exp2(-.672*r*r)*scatter;
        gl_FragColor=vec4(c,1.);
      }`}),v=C(i.scene,p,b);v.frustumCulled=!1,i.atoms=n.length,i.bonds=o.length}function $a(i){const e=[],t=j(304810);for(let a=0;a<31;a++){const r=a<5?1.64+t()*.231:t()*5.32-4.27;e.push(t(),(t()-.5)*7.55,r,t())}const n=new ce().copy(new O(1,1,72,1));n.setAttribute("seed",new ee(new Float32Array(e),4)),n.instanceCount=e.length/4;const o=new A({uniforms:i.u,transparent:!0,...$(!0),depthWrite:!1,side:Le,vertexShader:E+`
      attribute vec4 seed;
      varying vec2 tex;
      varying vec3 tint;
      varying float pulse,blur,phase,packet;
      void main(){
        tex=uv;
        float t=fract(seed.x+(.088*uTime+.321*uBiasTime+.26*uKick)*(.619+.621*seed.w));
        float span=2.08+uVoltage*1.97+.55*uBurst;
        float x=(t-.5)*19.+(uv.x-.851)*span;
        phase=seed.x*62.;
        packet=seed.w;
        float eventX=sin(seed.x*644.)*3.55;
        float scatter=.51*(smoothstep(eventX-.36,eventX+.52,x)-.5);
        float y=seed.y+.224*sin(x*1.48+phase)+.174*cos(x*1.349+seed.w*17.)+scatter;
        float z=seed.z+.14*cos(.88*x+phase);
        float avoid=gauss((x+.329*z)*.84)*gauss(z*.31);
        y+=sign(seed.y+.02)*.91*avoid;
        vec4 p=(uLocalView*partModel())*vec4(x,y,z,1.);
        blur=smoothstep(.094,.558,abs(1.-uFocus/max(.2,-p.z)));
        p.y+=position.y*(.453+.182*seed.w)*(.85+.67*blur);
        pulse=burstAt(x/17.+.5);
        tint=mix(vec3(.163,.841,1.196),vec3(1.63,.672,.124),step(.34,seed.w));
        tint*=smoothstep(-5.8,1.53,z)*(.52+.63*uVoltage+pulse*1.4);
        tint*=smoothstep(.014,.091,t)*(1.-smoothstep(.939,.997,t));
        gl_Position=toClip(p);
      }`,fragmentShader:W+`
      varying vec2 tex;
      varying vec3 tint;
      varying float pulse,blur,phase,packet;
      void main(){
        float x=tex.x-.851;
        float dy=(tex.y-.5)*2.;
        float focus=1./(1.+2.33*blur+smoothstep(.049,.201,fwidth(dy)));
        float head=gauss(x*42.)*gauss(dy*5.38);
        float comet=pow(sat(tex.x/.851),2.16)*(1.-smoothstep(.844,.888,tex.x));
        float tail=gauss(dy*31.*focus)*1.726*focus+gauss(dy*5.24)*.083;
        float ion=0.;
        for(int k=0;k<4;k++){
          float j=float(k)+1.;
          float y=dy-.653*x*sin(phase+j*11.+x*(28.+j*3.)+uTime*2.);
          float veins=gauss(41.*y*focus);
          ion+=veins*(.257+.091*sin(75.*x+phase+11.*j))*focus;
        }
        vec2 point=vec2(x*55.+uTime*.84,dy*5.57)+vec2(phase,packet*423.);
        point.y+=sin(18.*x+phase)*.48;
        float id=hash(floor(point));
        vec2 jitter=vec2(hash(floor(point)+1.),hash(floor(point)-1.));
        vec2 center=fract(point)-mix(vec2(.25),vec2(.75),jitter);
        float spark=gauss(length(center*vec2(8.,6.)))*smoothstep(.78,.964,id);
        spark*=gauss(dy*(1.37+1.27*comet));
        vec3 c=tint*(comet*(tail+ion+spark*6.3)+head*1.624);
        c+=mix(tint,vec3(1.3),.41)*gauss(x*71.)*gauss(dy*11.)*5.93;
        c+=tint*gauss(x*11.)*gauss(dy*2.68)*.261;
        c+=tint*gauss(dy*25.)*gauss(x*8.)*(.387+1.9*pulse);
        if(uMode==2) c=vec3(.59*head+.36*comet*gauss(dy*12.));
        if(uMode==3) {
          float chevron=gauss((abs(dy)+x*9.)*10.)*smoothstep(-.11,-.08,x);
          c+=tint*chevron;
        }
        float feather=(1.-smoothstep(.833,1.,tex.x))*(1.-smoothstep(.54,.99,abs(dy)));
        vec3 result=c*(1.-blur*.71)*feather;
        gl_FragColor=vec4(result,smoothstep(.003,.068,luma(result))*(1.-.83*blur));
      }`}),s=C(i.scene,n,o);s.layers.enable(1),s.frustumCulled=!1,s.renderOrder=5}function Ka(i){const e=Ne(i.scene);e.name="cell";const t=new fn(new tt(ve*4,ve*4,ve*4)),n=new To({color:9361919,dashSize:.096,gapSize:.074,transparent:!0,opacity:.48});for(const l of[-2,2])for(const c of[-2,2]){const d=t.clone().translate(l*ve,c*ve,-ve*2),u=d.attributes.position;for(let p=0;p<u.count;p++){if(F().fromBufferAttribute(u,p).lengthSq()>.001)continue;const b=F().fromBufferAttribute(u,p^1).setLength(Se);u.setXYZ(p,b.x,b.y,b.z)}const h=new Ze(d,n);h.computeLineDistances(),e.add(h)}const o=[],s=[F(1,1,1),F(1,-1,-1),F(-1,1,-1),F(-1,-1,1)];for(let l=0;l<4;l++)for(let c=0;c<l;c++)o.push(...s[l].toArray(),...s[c].toArray());const a=new de;a.setAttribute("position",new Z(o,3));const r=new Ze(a,new Vt({color:6619117,transparent:!0,opacity:.54}));r.scale.setScalar(ve),e.add(r)}function Qa(){const i=new Ae(5,{mist:.038,fog:Oo});return Oa(i),Ga(i),$a(i),Ka(i),qe(i,2760,11,347,.53),i.labels=[[[1.139,1.139,1.139],"Diamond cubic","a = 5.43 Å"],[[-1.139,-1.139,1.139],"Silicon","Eɡ = 1.12 eV"]],i}function Ya(i){const e=i.scene.getObjectByName("cell");i.tick.push((t,n,o)=>{e.visible=n.mode===4})}function Xa(i,e){const t=[],n=j(8425);for(let r=0;r<78;r++)t.push(r/78,n(),n());const o=new ce().copy(new O(1,1,2048,1));o.setAttribute("seed",new ee(new Float32Array(t),3)),o.instanceCount=t.length/3;const s=new A({uniforms:e,side:Le,depthWrite:!1,transparent:!0,...$(),vertexShader:E+`
      attribute vec3 seed;
      uniform float kappaL;
      varying vec3 c;
      varying float height;
      // Match both the phase and the envelope at the dielectric faces.
      // The exponentially attenuated solution in the gap is real.
      vec3 sampleWave(float x, float phase, float t){
        float a0=x-1.14,span=x-1.83;
        float k=6.9+.58*uVoltage;
        float amp=exp(-clamp(a0/.69,0.,1.)*kappaL);
        float env=.24+.76*gauss((fract((a0-t)/7.48+.5)-.5)*5.25);
        float radius=.021+.606*amp;
        float a=phase+1.411-1.6*t;
        if(a0<0.){
          float spread=smoothstep(0.,.342,-a0);
          float wave=(.393+.261*cos(2.*a0*k+.67))*(.63+.47*env);
          radius=mix(radius,wave,spread);
          float knot=.068*sin(2.75*x-.79*t+phase);
          a+=1.23*a0+spread*(.18*sin(a0*k-.6*t)+knot);
        }else if(span>0.){
          float spread=smoothstep(0.,1.34,span);
          float outAmp=pow(amp,.256);
          radius+=outAmp*(1.04+.58*env+.31*cos(3.7*span-t))*spread;
          a+=span*2.38+spread*.22*sin(span*4.773-t+phase);
        }
        radius*=.44+.68*seed.y;
        return vec3(radius*sin(a),radius*cos(a),env);
      }
      void main(){
        float x=position.x*22.,phase=seed.x*6.283185;
        float t=uTime*.93+1.84*uBiasTime+uKick*1.65;
        float amp=exp(-clamp((x-1.14)/.69,0.,1.)*kappaL);
        vec3 sampleAt=sampleWave(x,phase,t);
        vec4 p=uLocalView*vec4(x,sampleAt.xy,1.);
        vec2 gradient=sampleWave(x+.006,phase,t).xy-sampleWave(x-.006,phase,t).xy;
        vec3 dv=mat3(uLocalView)*vec3(.012,gradient);
        vec2 tangent=dv.xy-p.xy*(dv.z/min(p.z,-.001));
        vec2 normal=normalize(vec2(-tangent.y,tangent.x)+.0000001);
        float width=.012*(.531+seed.z);
        float support=max(width,.00129*(-p.z)*(720./uSize.y));
        p.xy+=normal*position.y*support;
        height=uv.y*2.-1.;
        float highlight=pow(sat(.5+.5*sin(phase-1.3*t+x*1.216)),11.);
        c=mix(vec3(.059,.646,1.318),vec3(.269,.187,1.12),seed.y);
        c=mix(c,vec3(1.483,.632,.082),smoothstep(.967,1.181,x));
        c=mix(c,vec3(.026,1.163,1.372),smoothstep(1.595,2.314,x));
        c*=.077+highlight*.286+seed.z*.063+burstAt(x/16.+.5)*.34;
        float gain=mix(amp,1.237*pow(amp,.317),smoothstep(1.83,2.507,x));
        c*=gain*(.513+.473*sampleAt.z);
        if(uMode==2)c=vec3(.056);
        c*=width/support*(1.-smoothstep(8.66,10.96,abs(x)));
        gl_Position=toClip(p);
      }`,fragmentShader:`
      varying vec3 c; varying float height;
      void main(){gl_FragColor=vec4(c*exp2(-3.43*height*height),1.);}
    `}),a=C(i.scene,o,s);a.frustumCulled=!1,a.layers.enable(1),a.renderOrder=3}function Za(i,e){const t=[],n=[];for(let r=0;r<4;r++)for(let l=0;l<34;l++){let h=function(v,g,x){for(let y=0;y<42;y++){const w=(v+g)/2;u(w)<c===x?v=w:g=w}return(v+g)/2};const c=.199+.43*l/33,d=(l-16)*.03,u=v=>v*v*Math.exp(2-2*v)*Math.cos(d)**2,p=h(0,1,!0),b=h(1,6,!1);for(const v of[-1,1]){let g;for(let x=0;x<=144;x++){const y=p+(b-p)*(.5-.5*Math.cos(x*Math.PI/144)),w=Math.min(1,c/u(y)),M=(r*.5+.25)*Math.PI+v*.5*Math.acos(w),z=[y*Math.cos(M)*Math.cos(d),y*Math.sin(M)*Math.cos(d),y*Math.sin(d)];if(g){t.push(...g,...z);const S=l%8===0?.216:.052;n.push(S,S)}g=z}}}const o=new de;o.setAttribute("position",new Z(t,3)),o.setAttribute("strength",new Z(n,1));const s=new A({uniforms:e,depthWrite:!1,transparent:!0,...$(),vertexShader:E+`
      attribute float strength;
      uniform mat3 orbitalFrame;
      uniform vec4 orbitalShape;
      varying vec3 c;
      void main(){
        vec3 p=transpose(orbitalFrame)*position*orbitalShape.w+orbitalShape.xyz;
        c=position.x*position.y<0.?vec3(.62,.104,1.37):vec3(.046,.86,1.44);
        c*=min(1.,.012*uSize.y/uFocus)*strength*(.47+.37*cos(length(position)*6.74+position.z*13.-uTime*1.61));
        if(uMode==4)c*=2.85;
        gl_Position=toClip(uLocalView*vec4(p,1.));
      }`,fragmentShader:"varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}"}),a=new Ze(o,s);a.frustumCulled=!1,a.renderOrder=2,i.scene.add(a)}function Ja(i,e){const t=new ce().copy(new O(1,1,512,1)),n=[],o=j(85221);for(let r=0;r<6;r++)for(let l=0;l<19;l++)n.push(r,l/18-.5,o(),o());t.setAttribute("seed",new ee(new Float32Array(n),4)),t.instanceCount=n.length/4;const s=new A({uniforms:e,transparent:!0,...$(),depthWrite:!1,side:Le,vertexShader:E+`
      attribute vec4 seed;
      varying vec3 tint;
      varying float v;
      void main(){
        float a=6.283185*uv.x;
        float orbit=seed.x;
        float d=seed.y;
        float m=mod(orbit,2.);
        float speed=(.41+seed.z*.032)*(2.*m-1.);
        float t=uTime*speed+uBiasTime*.085;
        float phase=a+t+3.14*seed.w;
        float twist=sin(3.*a+t*.31+d*2.);
        float r=16.61+orbit*5.89+d*1.54+twist*(.47+seed.w);
        float l=orbit*.967+.37+sin(a+d*.9)*.128;
        float tilt=.49+.082*m+.108*sin(orbit*2.74+.333*t);
        float y=tilt*sin(a)+.063*twist;
        vec2 xy=mat2(cos(l),sin(l),-sin(l),cos(l))*vec2(cos(a),y);
        vec3 pos=r*vec3(xy,sin(a)*sqrt(1.-tilt*tilt)+.048*d);
        vec4 p=uLocalView*vec4(pos,1.);
        vec2 slope=mat2(cos(l),sin(l),-sin(l),cos(l))*vec2(
            -sin(a),tilt*cos(a)+.189*cos(3.*a+t*.31+d*2.));
        slope+=vec2(-xy.y,xy.x)*(.128*cos(a+d*.9));
        vec3 dv=mat3(uLocalView)*vec3(slope,cos(a)*sqrt(1.-tilt*tilt));
        vec2 dir=normalize(dv.xy-p.xy*(dv.z/min(p.z,-.001))+.0000001);
        float width=.109+.136*seed.w;
        float support=max(width,.00168*(-p.z)*(720./uSize.y));
        p.xy+=vec2(-dir.y,dir.x)*position.y*support;
        float packet=pow(sat(.5+.5*cos(phase)),51.);
        float wave=pow(sat(.5+.5*cos(3.*a+t*.7+orbit)),3.);
        tint=mix(vec3(.027,.592,1.58),vec3(.641,.052,1.45),m);
        // The rear of a strand is seen through the cloud. It should not
        // compete with the field inside the barrier when seen edge-on.
        tint*=.214*(.27+.86*wave)*(1.+4.07*packet)*(.38+seed.z)*width/support;
        tint*=.094+.906*smoothstep(-.23,.26,sin(a));
        tint*=smoothstep(3.,11.,-p.z);
        v=position.y*2.;
        gl_Position=toClip(p);
      }`,fragmentShader:`
      varying vec3 tint;
      varying float v;
      void main(){ gl_FragColor=vec4(tint*exp2(-4.*v*v),1.); }`}),a=C(i.scene,t,s);a.frustumCulled=!1,a.layers.enable(1),a.renderOrder=2}const es=`// Local atomic illustration coordinates. Ray steps below are in this
// frame. The two oxide faces and the field amplitudes use one potential.
varying vec3 ray;
uniform sampler3D vapor;
uniform float kappaL;
uniform mat3 orbitalFrame;
uniform vec4 orbitalShape;
const float entrance=1.14, width=.69, exitX=entrance+width;
const vec3 violet=vec3(.467,.024,1.179);
const vec3 aqua=vec3(.011,.758,.973);
const vec3 amber=vec3(1.39,.409,.035);
const vec3 gold=vec3(1.19,.67,.184);
const vec3 indigo=vec3(.044,.039,.451);
const float tau=6.28318530718;
float square(float x){return x*x;}

float fieldNoise(vec3 p) {
  vec3 a=p+uTime*vec3(.021,-.071,.069);
  float n=texture(vapor,a*.082).r*.681;
  n+=texture(vapor,a.zxy*.226).r*.319;
  return n;
}
float packet(float x, float t){
  float dx=fract((x-t)/7.48+.5)-.5;
  return .24+.76*gauss(dx*5.25);
}
// Gaussian reconstruction of an isodensity contour. Broaden the cross
// section with its projected ray interval, conserving integrated energy.
float contour(float offset,float w,float dz){
  float f=sqrt(dz*dz+w*w);
  return gauss(offset/f)*w/f;
}

// A real hydrogenic 3d_xy illustration. Hue follows sign, while emissivity
// and extinction both use the square of the wave function. Project the
// analytic gradient onto the ray to resolve the glancing, nearly tangent
// light around each lobe without introducing a triangulated iso-surface.
vec4 orbital(vec3 q,vec3 eyeDir,float stepSize) {
  float r=length(q);
  float radial=exp(2.-2.*r);
  float psi=2.*q.x*q.y*radial;
  float density=psi*psi;
  vec3 grad=2.*(vec3(q.y,q.x,0.)*radial-psi*q/max(.0001,r));
  float approach=abs(dot(grad,eyeDir));
  float change=approach*abs(psi)*stepSize*.887;
  float tangent=gauss(approach*1.67);
  float n=fieldNoise(q);
  float phi=atan(q.y,q.x+.00001);
  float faraday=q.z*.916+sin(phi*4.+r*4.1+uTime*.171)*.186;
  float envelope=gauss((density-.337)*2.3);
  float folds=sin(1.398*faraday+phi*2.+uTime*.41+5.*n);
  float curl=cos(9.6*density+q.z*2.38+phi*2.+uTime*.72);
  float fiberPhase=76.*density+5.7*faraday+1.51*folds+.98*curl-uTime*1.016;
  float grain=.5+.5*cos(fiberPhase);
  float threads=pow(sat(grain),12.)*(.24+.736*tangent);
  float phaseRipple=cos(53.7*r+4.*sin(4.*phi+.704*q.z+uTime*.597)+5.*n-1.215*uTime);
  float sheen=square(.5+.5*phaseRipple);
  float iso=contour(density-.382,.011,change)+
            contour(density-.391,.0033,change)*.8;
  float fine=.316*contour(density-.124,.0061,change)+
             .448*contour(density-.714,.011,change)+
             .235*contour(density-.257,.004,change);
  float front=.42+.58*sat(.5-dot(eyeDir,q)*.36);
  float occlusion=(.16+.894*n*n+1.56*n*n*n);
  float spark=square(sat(.5+.5*folds));
  float glow=(.64+1.47*spark)*tangent;
  vec3 tint=psi<0.?violet:aqua;
  vec3 rim=psi<0.?vec3(1.315,.18,1.051):vec3(.171,1.05,1.12);
  vec3 middle=psi<0.?vec3(.189,.027,.834):vec3(.006,.216,.84);
  vec3 body=mix(middle,tint,sat(.373+.398*curl+.579*density));
  vec3 emission=body*density*(.096+.162*sheen+.148*density+.351*threads);
  emission+=middle*envelope*(.021+.236*threads)*smoothstep(.024,.141,density);
  emission+=tint*(fine+.289*iso)*(.465+.59*tangent);
  emission+=rim*(iso+.75*fine)*(.215+.814*glow);
  emission+=rim*density*density*spark*(.105+.647*threads);
  float phase=8.*phi-r*19.851+q.z*3.4+uTime*.89;
  float silk=pow(sat(.5+.5*cos(phase+3.71*n+.89*folds)),15.);
  emission+=tint*silk*(.138+.27*spark)*tangent*envelope*smoothstep(.044,.264,density);
  emission+=vec3(.764,.848,.954)*pow(sat(density),6.)*tangent*.377;
  emission*=occlusion*front;
  float nucleus=gauss(r*8.25);
  emission+=vec3(.422,.165,.541)*gauss(r*4.91);
  emission+=vec3(2.463,.908,.171)*nucleus*3.62;
  emission+=vec3(8.14,5.19,2.845)*gauss(r*19.)*13.;
  return vec4(emission*(1.+uBurst*.426),density*(.315+.256*n)+nucleus*.174);
}

// Incident and reflected amplitudes interfere on the left. Inside the
// dielectric, |psi| decays as exp(-kappa*x). The transmitted |psi|^2 is
// T=exp(-2*kappa*L). We apply a separate power-law gain to its display.
vec3 transport(vec3 p){
  float x=p.x-entrance;
  float r=length(p.yz);
  float u=sat(x/width);
  float t=uTime*.93+1.84*uBiasTime+uKick*1.65;
  float burst=burstAt(p.x*.074+.486);
  float k=6.9+uVoltage*.58;
  float angle=atan(p.y,p.z+.00001);
  float phi=k*x-t*3.;
  float inc=packet(x,t),ref=packet(-x,t);
  float transmission=exp(-2.*kappaL);
  float reflection=sqrt(1.-transmission)*ref;
  float probability=max(.0,inc*inc+reflection*reflection+2.*inc*reflection*cos(2.*k*x+.67));
  float amp=exp(-u*kappaL);
  float envelope=inc*(.52+.48*square(cos(.68*x-1.23*t)));
  float displayGain=pow(transmission,.186)*1.432;
  float strength=.063+.218*probability;
  float spread=(.42+.259*inc)*(.857+.143*cos(x*.883));
  float rings=pow(sat(.5+.5*cos(2.*k*x+.67)),7.);
  float remote=smoothstep(exitX,exitX+.71,p.x);
  float carrier=square(.5+.5*cos(8.*angle+2.*phi));
  if(x>=0. && x<width){
    float neck=.049+.472*amp;
    float evanescent=gauss(r/neck*2.397);
    float decay=gauss((r/neck-.758)*9.);
    vec3 c=amber*(2.16*evanescent+decay*(.416+.647*carrier));
    c+=vec3(1.51,.796,.298)*gauss(r*31.)*11.2;
    return c*amp*(.79+.527*inc+2.34*burst);
  } else if(x>=width){
    strength=displayGain*(.264+.857*envelope);
    spread=(.38+(.248+.196*uVoltage)*inc)*smoothstep(-.038,1.093,x-width)+.072;
    rings=pow(sat(.5+.5*cos(2.17*k*(x-width)-t*4.6)),5.);
  }
  float lateral=r/(spread+.0001);
  float beam=gauss(lateral*3.86);
  float shell=gauss((lateral-.883)*19.);
  float streak=gauss(r*31.);
  float fringe=gauss((lateral-.549)*15.)*.837+gauss((lateral-1.101)*18.)*.439;
  float threads=pow(sat(.5+.5*sin(16.*angle+phi*.77+1.7*sin(phi*.32))),5.);
  vec3 flow=mix(vec3(.124,.261,1.23),vec3(.053,.842,1.146),.5+.5*cos(phi));
  flow=mix(flow,vec3(.043,.929,1.047),remote*.755);
  flow=mix(flow,gold,smoothstep(-.166,.0,x)*(1.-remote));
  vec3 c=flow*(beam*.471+(shell+fringe)*(.306+threads*.847)+rings*(shell*1.28+fringe*1.8+gauss(lateral)*.389));
  c+=vec3(.682,1.282,1.775)*streak*2.213;
  if(x>=width){
    // The outgoing guide expands out of a narrow, much dimmer waist.
    // Keep a bright, thin line of phase maxima within the broad packet.
    float recover=(1.-gauss((x-width)*9.))*gauss((x-width)*.413);
    float group=pow(sat(.5+.5*cos(2.17*k*(x-width)-t*4.6)),11.);
    vec3 edge=mix(vec3(.987,.773,.321),vec3(.118,1.123,1.192),remote);
    c+=edge*recover*((shell+.63*fringe)*(.47+2.18*group)+streak*3.21);
    c+=vec3(.145,.647,.973)*gauss((lateral-.429)*8.)*(.153+1.31*group);
  }
  c*=strength*(.72+burst*1.283+uBurst*.174);
  c=mix(c,amber*luma(c)*2.22,burst*.44);
  c+=vec3(.21,.54,1.)*beam*burst*.45;
  return c;
}

// Each boundary is the analytic intersection of a viewing ray with a
// planar interface, independent of the volume sampling interval. Two nearly
// coincident membrane reflections surround the decaying field in the slab.
vec3 membrane(vec3 ro,vec3 rd,float side) {
  float slope=abs(rd.x);
  if(slope<.0001)return vec3(0.);
  float t=(entrance+width*side-ro.x)/rd.x;
  if(t<0.)return vec3(0.);
  vec3 p=ro+rd*t;
  float r=length(p.yz);
  if(r>5.2)return vec3(0.);
  float phase=uTime*(.531+.162*uVoltage)+uKick*2.37;
  float theta=atan(p.y,p.z+.00001);
  float front=(1.-smoothstep(2.37,4.012,abs(p.y)))*(1.-smoothstep(1.06,1.873,abs(p.z)));
  float pitches=r*3.481-phase+.027*sin(r*6.73-1.18*phase+theta*3.);
  float w=clamp(t/(uSize.y*slope),.0001,.33);
  float rings=contour(fract(pitches)-.5,.047,w*1.57);
  float ripple=contour(fract(pitches+.142)-.5,.013,w*1.452);
  float arc=(.396+.604*square(cos(2.*theta+5.432*r+phase*1.182)));
  float fading=gauss(r*.738);
  float edge=abs(p.z)-1.499+.024*sin(2.6*p.y-phase*2.74);
  float boundary=contour(edge,.029,w);
  float wire=contour(edge+.069,.008,w)+.39*contour(edge-.083,.01,w);
  float oil=fieldNoise(vec3(p.x*2.64,p.y*1.38,p.z*4.39));
  float fiber=p.z*11.83+oil*.56+sin(phase*2.12+p.y*4.381)*.293;
  float streak=contour(fract(fiber)-.5,.048,w*5.41);
  float hot=gauss(p.z*1.878);
  float link=exp(-kappaL*side);
  vec3 rim=mix(gold,vec3(1.327,.268,.03),side*.41);
  vec3 c=amber*(.018+oil*oil*.097+streak*.165*oil);
  float wave=sin(p.z*29.81+theta*4.+phase*2.08+.61*sin(17.74*r+phase*3.041));
  float lace=contour(fract(pitches*1.5+.19*wave)-.5,.046,w*2.141);
  float filament=gauss((p.z+.096*sin(p.y*2.+phase))*18.);
  c+=gold*(lace*oil*.153+filament*.146)*(.77+.61*arc)*(.32+.68*link);
  c+=gold*filament*streak*(.15+.721*fading);
  c+=rim*(boundary*.64+.167*wire)*(.53+1.917*oil*oil)*(.37+.53*fading);
  c+=mix(amber,gold,.26)*(rings*1.296+ripple*.85)*arc*(.16+.84*link)*(.38+.52*hot)*fading;
  c+=vec3(1.21,.814,.271)*rings*rings*arc*link*fading*(.891+uBurst);
  c+=vec3(1.05,.22,.021)*(.226+.874*link)*gauss(r*2.653)*(.38+.74*uBurst);
  return c*front*(.911+.62*uBurst);
}

vec3 barrier(vec3 p) {
  float u=(p.x-entrance)/width;
  float r=length(p.yz);
  float d=abs(u-.5)-.5;
  float glow=gauss(d*11.5);
  float fade=(1.-smoothstep(2.35,3.985,abs(p.y)))*(1.-smoothstep(1.215,1.867,abs(p.z)));
  float beam=gauss((abs(p.z)-1.476)*8.61);
  float decay=exp(-kappaL*sat(u));
  float inside=1.-smoothstep(-.016,.091,d);
  float cloud=gauss(r*1.653);
  vec3 c=vec3(1.36,.274,.021)*glow*(.036+.497*beam+.22*cloud);
  c+=amber*inside*decay*(.022+.184*cloud+.108*beam);
  return c*fade;
}

// A separate integral traverses the much larger valence region. The
// outer phase wraps and the 3d orbital are fixed in the same moving frame.
vec3 outerField(vec3 ro,vec3 rd,float seed){
  vec3 center=vec3(-.21,-.108,0.);
  float b=dot(ro-center,rd);
  float impact2=dot(cross(ro-center,rd),cross(ro-center,rd));
  float h=sqrt(max(0.,square(SHELL_RADIUS)-impact2));
  float start=max(0.,-b-h);
  float dz=max(0.,-b+h-start)/48.;
  vec3 sum=vec3(0.);
  for(int i=0;i<48;i++){
    vec3 p=ro+rd*(start+(float(i)+.289+.423*seed)*dz)-center;
    float r=length(p);
    vec3 q=orbitalFrame*p;
    float phase=atan(q.y+.00001,q.x)+r*.019;
    float radius=length((p+vec3(.238,-.071,0.)*p.z).xy);
    float layers=fieldNoise(p*.102);
    float polar=smoothstep(.012,.51,length(q.xy));
    float az=sin(2.*phase)*polar;
    float front=sin(.621*radius-.67*uTime+layers*1.134+.586*az);
    float f=exp(-.0047*q.z*q.z)*(1.-smoothstep(28.,55.,r));
    float w=.036+.192*gauss(front*4.21);
    w*=.682+1.04*az*az;
    vec3 tone=mix(vec3(.016,.297,.886),vec3(.431,.026,.933),.5+.5*az);
    float sheet=q.z+8.6*sin(phase*2.-.36+r*.159)*polar+2.73*layers;
    float crest=gauss(sheet*.243);
    float twist=sin(.928*radius+2.*phase-.472*uTime+layers*2.71);
    vec3 plume=tone*(w+crest*.18);
    plume+=mix(aqua,violet,.5+.5*az)*gauss(twist*4.93)*crest*.266*polar;
    float drift=sin(4.*phase+.213*r-.37*uTime+layers*3.84);
    float braid=sin(6.*phase-.481*r+.24*uTime+.48*drift);
    vec3 fringe=mix(vec3(.104,.735,1.103),vec3(.967,.152,1.221),.5+.5*az);
    float web=gauss(braid*4.971)+.523*gauss((braid-.36)*11.43);
    plume+=fringe*web*crest*(.107+.62*layers*layers)*polar*gauss((radius-23.)*.055);
    sum+=plume*layers*layers*f*dz*smoothstep(3.45,14.,radius);
  }
  return sum*.106;
}

void main(){
  vec3 rd=normalize(ray),ro=uEye;
  vec3 nucleus=orbitalShape.xyz;
  float span=dot(nucleus-ro,rd);
  float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uSamplePhase);
  float dt=10.24/float(STEPS);
  vec3 col=vec3(.00072,.00181,.0093);
  vec3 dir=orbitalFrame*rd;
  float throughput=1.;
  vec3 nearCore=ro+span*rd-nucleus;
  float impact=length(nearCore);
  col+=outerField(ro,rd,seed);
  col+=(vec3(.002,.003,.016)+.017*indigo)*gauss(impact*.29);
  float beamTime=-dot(rd.yz,ro.yz)/max(.001,dot(rd.yz,rd.yz));
  float wallTime=dot(vec3(1.48,0.,0.)-ro,rd);
  // Stratification remains fixed in sensor space during interactive motion.
  // Cloud, beam and slab each have their own bounded integration interval.
  for(int j=0;j<STEPS;j++){
    float dz=-5.12+(float(j)+seed)*dt;
    vec3 r=nearCore+rd*dz;
    if(dot(r,r)<25.){
      vec4 cloud=orbital(orbitalFrame*r/orbitalShape.w,dir,dt/orbitalShape.w);
      col+=cloud.rgb*throughput*dt;
      throughput*=exp(-cloud.a*dt);
    }
    vec3 beamPos=ro+rd*(dz+beamTime);
    if(abs(beamPos.z)<1.616&&abs(beamPos.y)<1.427&&abs(beamPos.x)<42.)
      col+=transport(beamPos)*dt*(1.-smoothstep(14.,42.,abs(beamPos.x)));
    vec3 wallPos=ro+rd*(dz+wallTime);
    if(wallPos.x>entrance-.17&&wallPos.x<exitX+.17)col+=barrier(wallPos)*dt;
  }
  col+=membrane(ro,rd,0.)+membrane(ro,rd,1.);
  // Analytic white-gold nucleus and the very narrow axial flare. Preserve a
  // subpixel core at the far side of the shell using the ray footprint.
  float px=max(.42*span/uSize.y,.0001);
  float star=contour(impact,.059,px);
  // The intense core has a weak extended halo scattered in the inner
  // cloud. It remains visible through the parent site at wide angles.
  float aura=gauss(impact*1.562)*.113+gauss(impact*.572)*.018;
  col+=mix(vec3(.052,.533,.893),gold,.31)*aura;
  // A narrow angle of forward scatter keeps the unresolved nucleus
  // luminous alongside the other silicon sites in the lattice.
  // Limit the scatter by the finite size of the inner electron cloud.
  // An unbounded angular kernel would fill an entire distant atom white.
  float sigma=max(.001,span*.00381);
  float blur=sigma*inversesqrt(1.+square(sigma/(.146*SHELL_RADIUS)));
  float flux=square(blur)/(square(blur)+1.79+square(px));
  col+=vec3(.341,.812,1.68)*flux*gauss(impact/blur)*.839;
  col+=vec3(1.,.813,.672)*flux*gauss(impact*2./blur)*1.791;
  col+=vec3(.141,.569,.867)*flux*gauss(impact*.425/blur)*.157;
  vec3 lens=mat3(uLocalView)*nearCore;
  float line=contour(lens.y,.007,px)*gauss(lens.x*.741);
  float crossLine=contour(lens.y+.627*lens.x,.006,px)+contour(lens.y-.627*lens.x,.006,px);
  col+=gold*(12.1*star+1.104*line+.272*crossLine*gauss(impact*2.46));
  col+=vec3(.642,.191,.034)*gauss(impact*4.018);
  if(uMode==2)col=vec3(sat(sqrt(luma(col))*.91));
  if(uMode==3)col*=vec3(.63,1.14,1.08);
  if(uMode==4)col*=vec3(.68,.81,.77);
  // Focus is integrated through the volume. The proxy's raster depth
  // belongs to the rear surface of the shell, far behind the field.
  gl_FragColor=vec4(col,0.);
}
`;function ts(i){const e=new Uint8Array(262144),t=j(871256);for(let d=0;d<e.length;d++)e[d]=Math.floor(t()*256);const n=new So(e,64,64,64);n.format=un,n.wrapS=n.wrapT=n.wrapR=ho,n.minFilter=n.magFilter=Dt,n.needsUpdate=!0;const o=new bt,s=[-1.863,.012,0,1.357],a={...i.u,...se({vapor:n,kappaL:0,orbitalFrame:o,orbitalShape:s})},r=Se*Ue[5],l=new A({uniforms:a,defines:{STEPS:148,SHELL_RADIUS:r.toFixed(6)},depthWrite:!0,depthTest:!0,side:wo,vertexShader:E+`
      varying vec3 ray;
      void main(){
        vec3 point=(partModel()*vec4(position,1.)).xyz;
        ray=point-uEye;
        gl_Position=toClip(uLocalView*vec4(point,1.));
      }`,fragmentShader:W+es}),c=C(i.scene,new ut(r,160,112),l,Fo);return c.name="wavefunction",c.renderOrder=-5,c.frustumCulled=!1,a}function os(i,e){const t=j(7460062),n=[];for(let r=0;r<462e3;r++){const l=t()*4.9-2.45,c=t()*4.9-2.45,d=t()*3.8-1.9,u=2*l*c*Math.exp(2-2*Math.hypot(l,c,d));t()<u*u&&n.push(l,c,d)}const o=new de;o.setAttribute("position",new Z(n,3));const s=new A({uniforms:e,depthWrite:!1,transparent:!0,...$(),vertexShader:E+`
    uniform mat3 orbitalFrame;
    uniform vec4 orbitalShape;
    varying vec3 color;
    void main(){
      float h=hash(position.xy);
      vec3 jitter=.051*sin(uTime*.77+position.zxy*23.7+h*5.31);
      vec3 p=transpose(orbitalFrame)*(position+jitter)*orbitalShape.w+orbitalShape.xyz;
      vec4 mv=uLocalView*vec4(p,1.);
      gl_Position=toClip(mv);
      float size=(.0067+.032*h*h*h)*uSize.y/max(.15,-mv.z);
      gl_PointSize=clamp(size,.68,5.);
      color=position.x*position.y<0.?vec3(.57,.126,1.):vec3(.05,.756,1.23);
      color*=min(1.,size*size)*.334*pow(h,3.)*(1.+.81*cos(uTime*2.+position.z*19.));
      if(uMode==2)color*=.23;
    }`,fragmentShader:`
    varying vec3 color;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      gl_FragColor=vec4(color*exp2(-6.*dot(p,p)),1.);
    }`}),a=new _t(o,s);a.frustumCulled=!1,i.scene.add(a)}function ns(i,e){const t=new ce().copy(new O),n=[];for(let s=0;s<3;s++)for(let a=0;a<7;a++)n.push(s,a/7);t.setAttribute("packet",new ee(new Float32Array(n),2)),t.instanceCount=n.length/2;const o=C(i.scene,t,new A({uniforms:e,transparent:!0,depthWrite:!1,...$(),side:Le,vertexShader:E+`
      attribute vec2 packet;
      uniform float kappaL;
      varying vec2 q;
      varying vec3 tint;
      void main(){
        float left=step(packet.x,1.1);
        float reflection=step(.5,packet.x)*left;
        float direction=1.-2.*reflection;
        float travel=fract(packet.y+direction*(uTime*.131+uBiasTime*.148+uKick*.217));
        float x=mix(1.921,-9.,left)+10.*travel;
        float y=mix(.0,1.-reflection*2.,left)*(.86+.112*cos(1.64*x));
        float z=(.96+.13*sin(x*1.47))*left+.89;
        vec4 point=uLocalView*vec4(x,y,z,1.);
        point.xyz+=mat3(uLocalView)*vec3(position.x*.381*direction,position.y*.163,0.);
        q=uv*2.-1.;
        tint=mix(vec3(.018,1.36,1.57),vec3(1.71,.462,.06),reflection);
        tint*=mix(.15+exp(-kappaL*.44)*3.2,1.,left)*smoothstep(0.,.048,travel)*(1.-smoothstep(.923,1.,travel));
        gl_Position=toClip(point);
      }`,fragmentShader:`
      varying vec2 q;
      varying vec3 tint;
      void main(){
        float body=(1.-smoothstep(.072,.19,abs(q.y)))*step(q.x,.728);
        float head=1.-smoothstep(.08,.21,abs(q.x-.711+abs(q.y)*.67));
        float stroke=max(head,body)*smoothstep(-1.,-.76,q.x)*(1.-smoothstep(.71,.976,abs(q.y)));
        gl_FragColor=vec4(stroke*tint*.73,1.);
      }`}));o.frustumCulled=!1,o.name="probabilityCurrent",o.layers.enable(1),o.renderOrder=4}function as(){const i=new Ae(6,{fog:132379}),e=ts(i);return os(i,e),Ja(i,e),qe(i,16400,34,41211,1.94),Xa(i,e),Za(i,e),ns(i,e),qe(i,4200,11,23435,.81),i.labels=[[[1.18,1.227,0],"Oxide barrier","E < V₀"],[[-2.807,1.383,0],"3dₓᵧ orbital","Probability  |ψ|²"]],i}function ss(i){const e=i.scene.getObjectByName("wavefunction").material.uniforms,t=i.scene.getObjectByName("probabilityCurrent"),n=e.orbitalFrame.value,o=new ge,s=new vo;i.tick.push((a,r)=>{t.visible=r.mode===3,s.set(.24+.18*Math.cos(r.time*.21),-.31+.37*Math.sin(r.time*.32),.13+.14*Math.sin(r.time*.47)),n.setFromMatrix4(o.makeRotationFromEuler(s)),e.kappaL.value=Gt(r.voltage)})}const rs=[null,ua,ha,wa,La,Qa,as],is=[null,da,null,ka,Ua,Ya,ss];function $o(i){return is[i.index]?.(i),i}const ls={ShaderMaterial:A,MeshBasicMaterial:yt,LineBasicMaterial:Vt,LineDashedMaterial:To},cs={Mesh:Rt,Points:_t,LineSegments:Ze,Line:dn};function fs(i){const e=new Ae(i.index,i.cfg),t=new Map;function n(c,d){return t.has(c)||t.set(c,d()),t.get(c)}function o(c){return new hn(new U().fromArray(c),c[3])}function s(c){return n(c,()=>{const d=c.instances===null?new de:new ce;c.instances!==null&&(d.instanceCount=c.instances);for(const[u,h]of Object.entries(c.attributes)){const p=h.instanced?ee:Xe;d.setAttribute(u,new p(h.data,h.size,h.normalized))}return c.index&&d.setIndex(new Xe(c.index.data,1)),d.boundingSphere=o(c.bound),d})}function a(c){return c?.type==="texture"?n(c,()=>{if(c.key&&Fe.has(c.key))return c.bitmap?.close(),Fe.get(c.key);const d=c.depth?So:gt,u=c.bitmap?new pn(c.bitmap):new d(c.pixels,c.width,c.height,...c.depth?[c.depth]:[]);return Object.assign(u,c.opts),c.bitmap&&(u.flipY=!1),u.needsUpdate=!0,c.key&&Fe.set(c.key,u),u}):c?.type==="matrix3"?new bt().fromArray(c.entries):c}function r(c){return typeof c=="string"?e[c]:n(c,()=>{const d=c.opts;return d.color&&(d.color=new be().fromArray(d.color)),c.map&&(d.map=a(c.map)),c.params&&(d.uniforms=n(c.params,()=>({...e.u,...se(Object.fromEntries(Object.entries(c.params).map(([u,h])=>[u,a(h)])))}))),new ls[c.type](d)})}function l(c,d){let u;d.type==="Group"?u=new Wt:d.transforms?(u=new xt(s(d.geo),r(d.mat),0),u.instanceMatrix=new ee(d.transforms,16),u.count=u.instanceMatrix.count,u.boundingSphere=o(d.bound)):u=new cs[d.type](s(d.geo),r(d.mat)),u.name=d.name,u.matrix.fromArray(d.matrix).decompose(u.position,u.quaternion,u.scale),u.layers.mask=d.layers,u.frustumCulled=d.frustumCulled,u.renderOrder=d.order,c.add(u),d.children.forEach(h=>l(u,h))}return i.children.forEach(c=>l(e.scene,c)),Object.assign(e,{labels:i.labels,atoms:i.atoms,bonds:i.bonds}),$o(e)}function us(i,e){if(typeof Worker>"u"||typeof OffscreenCanvas>"u")return;let t;try{t=new Worker(new URL("./prepare.worker-BkWKTbz6.js",import.meta.url),{type:"module"})}catch{return}let n=1;const o=()=>{for(;n<=6&&i.scenes[n];)n++;n<=6?t.postMessage({index:n++,artwork:[...Fe.keys()]}):t.terminate()};t.onerror=()=>t.terminate(),t.onmessage=async({data:s})=>{const a=s.index;if(!i.scenes[a]&&!s.failure){const r=performance.now();i.scenes[a]=i.world.attach(fs(s)),i.scenes[a].staged=!0,performance.measure("unpack-"+a,{start:r}),await i.prepare(a,e)}setTimeout(o,245)},o()}class ds{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const hs=new Ao(-1,1,1,-1,0,1);class ps extends de{constructor(){super(),this.setAttribute("position",new Z([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Z([0,2,0,0,2,0],2))}}const ms=new ps;class Kt{constructor(e){this._mesh=new Rt(ms,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,hs)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}const St={uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},vs={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new be(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class Ve extends ds{constructor(e,t=1,n,o){super(),this.strength=t,this.radius=n,this.threshold=o,this.resolution=e!==void 0?new Y(e.x,e.y):new Y(256,256),this.clearColor=new be(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new Pe(s,a,{type:Te}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let d=0;d<this.nMips;d++){const u=new Pe(s,a,{type:Te});u.texture.name="UnrealBloomPass.h"+d,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);const h=new Pe(s,a,{type:Te});h.texture.name="UnrealBloomPass.v"+d,h.texture.generateMipmaps=!1,this.renderTargetsVertical.push(h),s=Math.round(s/2),a=Math.round(a/2)}const r=vs;this.highPassUniforms=Xt.clone(r.uniforms),this.highPassUniforms.luminosityThreshold.value=o,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new A({uniforms:this.highPassUniforms,vertexShader:r.vertexShader,fragmentShader:r.fragmentShader}),this.separableBlurMaterials=[];const l=[3,5,7,9,11];s=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let d=0;d<this.nMips;d++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[d])),this.separableBlurMaterials[d].uniforms.invSize.value=new Y(1/s,1/a),s=Math.round(s/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;const c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new U(1,1,1),new U(1,1,1),new U(1,1,1),new U(1,1,1),new U(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=Xt.clone(St.uniforms),this.blendMaterial=new A({uniforms:this.copyUniforms,vertexShader:St.vertexShader,fragmentShader:St.fragmentShader,blending:Co,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new be,this._oldClearAlpha=1,this._basic=new yt,this._fsQuad=new Kt(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),o=Math.round(t/2);this.renderTargetBright.setSize(n,o);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(n,o),this.renderTargetsVertical[s].setSize(n,o),this.separableBlurMaterials[s].uniforms.invSize.value=new Y(1/n,1/o),n=Math.round(n/2),o=Math.round(o/2)}render(e,t,n,o,s){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();const a=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let r=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=r.texture,this.separableBlurMaterials[l].uniforms.direction.value=Ve.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=Ve.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this._fsQuad.render(e),r=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(n),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=a}_getSeparableBlurMaterial(e){const t=[];for(let n=0;n<e;n++)t.push(.39894*Math.exp(-.5*n*n/(e*e))/e);return new A({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new Y(.5,.5)},direction:{value:new Y(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}_getCompositeMaterial(e){return new A({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}}Ve.BlurDirectionX=new Y(1,0);Ve.BlurDirectionY=new Y(0,1);const gs=`
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`,bs=`
varying vec2 vUv;
uniform sampler2D beauty,depthMap,signals;
uniform float blurRadius,samplePhase,nearBlur,focusBand;
uniform bool recording;
uniform mat4 roomFromView;
uniform float roomUnit;
uniform vec2 dims;
uniform int mode;
const float nearP=${H.near};
const float farP=${H.far.toFixed(1)};
const float focus=${H.distance};
float distanceZ(float d){
  return nearP*farP / (farP-d*(farP-nearP));
}
float softNoise(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715)))+samplePhase);
}
// Bounded integration of suspended dust under the two rows of ceiling
// lights. End the ray at the nearest opaque surface in the common buffer.
vec3 aisleAir(float z) {
  vec3 direction=vec3((vUv-.5)*${2*Math.tan(H.fov*Math.PI/360)}*vec2(dims.x/dims.y,1.),-1.);
  vec3 start=roomFromView[3].xyz;
  vec3 ray=mat3(roomFromView)*direction;
  float dt=min(z/roomUnit,26.)/18.;
  float a=softNoise(gl_FragCoord.xy);
  vec3 p=start+ray*((.271+.459*a)*dt);
  vec3 radiance=vec3(0.);
  for(int j=0;j<18;j++){
    float h=max(0.,3.96-p.y);
    float w=.192+.206*h;
    float cone=(abs(p.x)-1.72-.277*h)/w;
    float axis=(p.z+.354*h+.85);
    float opening=abs(fract(axis/3.03)-.5);
    float pool=exp2(-cone*cone)*(.27+.73*smoothstep(.028,.32,opening));
    float light=pool*exp2(-h*.965);
    vec2 back=vec2((abs(p.x)-2.51+.174*h)/(.53+.181*h),(p.z+.231*h+1.449)*.62);
    float baffle=.521+.479*smoothstep(.054,.47,abs(fract(p.z/2.31-.092*p.y)-.5));
    float rim=exp2(-dot(back,back)-.405*h)*baffle;
    float cove=abs(p.x)-4.398;
    float wall=exp2(-cove*cove*7.75-(h-.718)*(h-.718)*1.49);
    radiance+=vec3(.018,.026,.036)*light+vec3(.005,.019,.034)*wall+
      mix(vec3(.013,.082,.159),vec3(.104,.053,.024),step(0.,p.x))*rim;
    p+=ray*dt;
  }
  return radiance*dt;
}
vec3 cameraImage(float blur) {
  float z=distanceZ(texture2D(depthMap,vUv).r);
  vec4 sample0=texture2D(beauty,vUv);
  float background=clamp(sample0.a,0.,1.);
  float band=mix(focusBand,.025,smoothstep(1.,1.15,z/focus));
  float r=abs(1.-focus/z)-band;
  float radius=min(10.,max(0.,r)*12.*blur)*dims.y/720.;
  vec3 col=sample0.rgb;
  if(blur>0.&&background>0.){
    float angle=softNoise(gl_FragCoord.xy)*6.2831853;
    vec2 ray=vec2(cos(angle),sin(angle));
    float occlusion=0.,total=1.;
    vec4 foreground=vec4(0.);
    int taps=radius>2.1?28:14;
    if(nearBlur>0.)taps=recording?55:34;
    else if(recording)taps=radius>2.1?44:22;
    for(int i=0;i<taps;i++){
      float amplitude=sqrt((float(i)+.5)/float(taps));
      vec2 delta=ray*amplitude/dims;
      float d0=distanceZ(texture2D(depthMap,vUv+delta*(.015*dims.y)).r);
      float d1=distanceZ(texture2D(depthMap,vUv-delta*(.015*dims.y)).r);
      float scale=max(.0001,z*.034);
      float v=(z-d0)/scale,w=(z-d1)/scale;
      // Opposing samples cancel the first-order slope of flat surfaces.
      occlusion+=clamp(min(v+w,max(v,w))*7.-.035,0.,1.)*
        (1.-smoothstep(.45,2.2,max(v,w)));
      // A point in front of the focal plane can spread onto a more
      // distant surface even if that surface is perfectly in focus.
      // Gather the two nearest circles of confusion at each aperture
      // sample, sharing depth reads with the contact-shadow integral.
      if(nearBlur>0.){
        float side=d0<d1?1.:-1.;
        float nearZ=min(d0,d1);
        float coc=min(10.,(focus/nearZ-1.-focusBand)*12.*blur);
        if(coc>1.21&&nearZ<z*.958&&amplitude*10.8<coc+.76){
          float w=(1.-smoothstep(-.71,.76,amplitude*10.8-coc))*smoothstep(1.21,3.86,coc);
          vec4 disk=texture2D(beauty,vUv+side*delta*(.015*dims.y));
          float fall=smoothstep(.042,.183,1.-nearZ/z);
          foreground+=vec4(disk.rgb,1.)*clamp(disk.a,0.,1.)*w*fall*min(4.4,116.64/(coc*coc));
        }
      }
      if(radius>.52){
        vec2 uv=vUv+delta*radius;
        vec4 tap=texture2D(beauty,uv);
        float dTap=distanceZ(texture2D(depthMap,uv).r);
        // Out-of-focus atoms behind the focal plane can illuminate
        // each other even when separated by many lattice constants.
        float edge=.08+.92*smoothstep(.55,.95,dTap/z);
        edge=mix(edge,1.,nearBlur*smoothstep(1.12,1.78,min(z,dTap)/focus));
        float weight=edge*smoothstep(.52,1.22,radius);
        weight*=clamp(tap.a,0.,1.);
        col+=tap.rgb*weight; total+=weight;
      }
      ray=mat2(-.7373689,.6754903,-.6754903,-.7373689)*ray;
    }
    // Ambient contact shadows apply to nearby solid surfaces. Without
    // this falloff a defocused, emissive cloud casts a hard outline.
    float contact=1.-nearBlur*smoothstep(.08,.47,r);
    col=mix(sample0.rgb,col/total*max(.4,1.-contact*occlusion*.63/float(taps)),background);
    if(foreground.a>.001){
      float coverage=clamp(.577*foreground.a/float(taps),0.,.874);
      col=mix(col,foreground.rgb/foreground.a,coverage*nearBlur*background);
    }
  }
  if(mode==3) col=col*.63 + texture2D(signals,vUv).rgb*.84;
  if(roomUnit>0.&&mode==1)col+=aisleAir(z)*(1.-smoothstep(2.72,5.82,roomUnit));
  return col;
}

void main(){
  vec3 color=cameraImage(blurRadius);
  // A single non-finite HDR sample can spread to every pixel of the
  // smallest bloom mip. Keep the whole pyramid in a finite linear range.
  if(any(isnan(color)) || any(isinf(color))) color=vec3(.005,.011,.024);
  gl_FragColor=vec4(clamp(color,0.,64.),1.);
}
`,xs=`
varying vec2 vUv;
uniform sampler2D film;
uniform int mode;
uniform float edgeStrength;
uniform vec2 dims;
// Search in the direction of a local edge in perceived brightness.
// Limit the blend to the neighborhood so that subpixel lights survive.
float intensity(vec3 c){
  float v=dot(c,vec3(.2126,.7152,.0722));
  return sqrt(v/(.27+v));
}
vec3 resolveEdges(vec3 center){
  vec2 stepXY=vec2(1.)/dims;
  vec2 h=stepXY*.76;
  float nw=intensity(texture2D(film,vUv+vec2(-h.x,h.y)).rgb);
  float ne=intensity(texture2D(film,vUv+h).rgb);
  float sw=intensity(texture2D(film,vUv-h).rgb);
  float se=intensity(texture2D(film,vUv+vec2(h.x,-h.y)).rgb);
  float l=intensity(center);
  float lo=min(l,min(min(nw,ne),min(sw,se)));
  float hi=max(l,max(max(nw,ne),max(sw,se)));
  float extent=hi-lo;
  if(extent<max(.028,hi*.082))return center;
  vec2 tangent=vec2(nw+ne-sw-se,nw+sw-ne-se);
  float stabilizer=.019+.036*(nw+ne+sw+se);
  tangent=stepXY*clamp(tangent/(min(abs(tangent.x),abs(tangent.y))+stabilizer),-5.,5.);
  vec3 nearPair=.5*(texture2D(film,vUv+tangent*.158).rgb+texture2D(film,vUv-tangent*.158).rgb);
  vec3 wide=.5*nearPair+.25*(texture2D(film,vUv+tangent*.456).rgb+texture2D(film,vUv-tangent*.456).rgb);
  float m=intensity(wide);
  vec3 filtered=(m<lo||m>hi)?nearPair:wide;
  return mix(center,filtered,edgeStrength*smoothstep(.028,.179,extent));
}
vec3 ironbow(float t){
  vec3 c=mix(vec3(.001,.0007,.005),vec3(.022,.004,.13),smoothstep(.00,.23,t));
  c=mix(c,vec3(.32,.007,.265),smoothstep(.18,.42,t));
  c=mix(c,vec3(.89,.048,.017),smoothstep(.39,.60,t));
  c=mix(c,vec3(1.,.37,.007),smoothstep(.56,.75,t));
  c=mix(c,vec3(1.,.84,.09),smoothstep(.72,.86,t));
  return mix(c,vec3(1.,.975,.84),smoothstep(.83,1.,t));
}
void main() {
  vec2 p=vUv-.5;
  float r=dot(p,p);
  vec3 raw=texture2D(film,vUv).rgb;
  vec3 color=resolveEdges(raw);
  float vignette=1.-.62*smoothstep(.065,.565,r);
  if(mode==2){
    color=ironbow(dot(color,vec3(.35,.44,.21)))*(.7+.3*vignette);
  }else{
    vec2 delta=p*r*3.8/dims;
    vec2 shifted=vec2(texture2D(film,vUv+delta).r,texture2D(film,vUv-delta).b);
    color.rb=max(vec2(0.),color.rb+(shifted-raw.rb)*.63);
    color*=vignette;
    gl_FragColor=vec4(color,1.);
    #include <tonemapping_fragment>
    color=gl_FragColor.rgb;
    float lum=dot(color,vec3(.2126,.7152,.0722));
    color=max(vec3(.0003,.0008,.0021),mix(vec3(lum),color,1.018));
    if (mode==4){
      vec2 cell=abs(fract(gl_FragCoord.xy/36.-.5)-.5);
      float grid=1.-smoothstep(.0,.024,min(cell.x,cell.y));
      color+=vec3(.005,.016,.023)*grid;
    }
  }
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  gl_FragColor.rgb+=(grain-.5)*.012;
}
`;function Ge(i,e,t,n,o=0){const s=new Pe(i,e,{type:t,depthBuffer:n,samples:o});return n&&(s.depthTexture=new bn(i,e,xn)),s}function At(i,e){return new Kt(new A({uniforms:i,vertexShader:gs,fragmentShader:e,depthWrite:!1,depthTest:!1}))}class ys{constructor(e,t){const n=this.renderer=new mn({canvas:e,powerPreference:"high-performance",antialias:!1,alpha:!1});n.toneMapping=vn,n.toneMappingExposure=1.028,n.info.autoReset=!1;const o=n.getContext(),s=o.getExtension("WEBGL_debug_renderer_info");this.gpu=s?o.getParameter(s.UNMASKED_RENDERER_WEBGL):o.getParameter(o.RENDERER),this.software=/swiftshader|llvmpipe|software/i.test(this.gpu);const a=n.extensions.has("EXT_color_buffer_float")?Te:ct,r=o.getInternalformatParameter(o.RENDERBUFFER,a===Te?o.RGBA16F:o.RGBA8,o.SAMPLES),l=this.software?0:Math.max(0,...Array.from(r??[]).filter(c=>c<=4));this.world=new Wa,this.beauty=Ge(2,2,a,!0,l),this.signal=Ge(2,2,a,!0,l),this.film=Ge(2,2,a,!1),this.uniforms=se({dims:new Y,mode:1,blurRadius:.35,samplePhase:0,nearBlur:0,focusBand:.035,recording:!1,film:this.film.texture,beauty:this.beauty.texture,depthMap:this.beauty.depthTexture,signals:this.signal.texture,roomUnit:0,roomFromView:new ge}),this.lens=At(this.uniforms,bs),this.print=At({film:this.uniforms.film,mode:this.uniforms.mode,edgeStrength:{value:l?.316:.82},dims:this.uniforms.dims},xs),this.bloom=new Ve(new Y(32,32),.31,.417,1.095);for(const c of[this.bloom.renderTargetBright,...this.bloom.renderTargetsHorizontal,...this.bloom.renderTargetsVertical])c.texture.type=a,c.depthBuffer=!1;this.factories=t,this.scenes=[],this.shadowMaps=[],this.depthMaterial=new gn({colorWrite:!1,side:Le}),this.depthMaterial.onBeforeCompile=c=>{c.vertexShader=`attribute vec4 aFinish;
`+c.vertexShader.replace("#include <begin_vertex>",`
        vec3 transformed=position;
        #ifdef USE_INSTANCING
          if(aFinish.w>0.){
            vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
            float f=min(aFinish.w,min(sc.x,min(sc.y,sc.z))*.49);
            transformed=(sign(position)*(sc*.5-f)+normal*f)/sc;
          }
        #endif`)},this.resize()}shadow(e,t){const n=e.index;if(n>4)return;const o=this.software?1024:this.recording?3072:1536,s=this.shadowMaps[n]??={map:Ge(o,o,ct,!0)};s.map.width!==o&&(s.map.setSize(o,o),s.rig=null);const a=n===1?I(t,-.288,.342):0,r=e.u;if(s.rig===e&&s.key===a&&r.uShadow.value===s.map.depthTexture)return;const l=[3.86,7.2,6.7,8.8,7.4][n],c=new Ao(-l,l,l,-l,.01,48),d=F(0,0,n===0?1.46:0);c.position.copy(e.key).multiplyScalar(22).add(d),c.lookAt(d),c.layers.set(2);const u=e.scene;u.matrixWorldAutoUpdate=!1,u.matrixWorld.identity(),u.updateMatrixWorld(!0),u.overrideMaterial=this.depthMaterial,this.renderer.setRenderTarget(s.map),this.renderer.render(u,c),u.overrideMaterial=null,u.matrixWorldAutoUpdate=!0,u.updateWorldMatrix(!0,!0),r.uLightMap.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),r.uShadow.value=s.map.depthTexture,r.uPenumbra.value=.94/o,Object.assign(s,{rig:e,key:a})}resize(){const e=Math.min(1.65,devicePixelRatio,Math.sqrt(3072e3/(innerWidth*innerHeight))),t=Math.max(2,Math.round(innerWidth*e)),n=Math.max(2,Math.round(innerHeight*e));this.renderer.setSize(t,n,!1),this.resizeTargets(t,n)}resizeTargets(e,t){this.w=e,this.h=t;for(const n of[this.beauty,this.signal,this.film])n.setSize(e,t);this.bloom.setSize(e,t),this.uniforms.dims.value.set(e,t)}rig(e){if(!this.scenes[e]){const t=performance.now();this.scenes[e]=this.world.attach(this.factories[e]()),performance.measure("create-"+e,{start:t})}return this.scenes[e]}async prepare(e,t){const n=this.rig(e),o=()=>new Promise(d=>requestAnimationFrame(d));await o(),this.world.sync(n),n.update(t,t.depth-e,this.w,this.h);const s=performance.now();this.testTarget||(this.testTarget=new Pe(8,8,{type:this.film.texture.type})),this.renderer.setRenderTarget(this.testTarget);const a=this.renderer.extensions.has("KHR_parallel_shader_compile")?this.renderer.compileAsync(n.scene,n.cam):this.renderer.compile(n.scene,n.cam);this.renderer.setRenderTarget(null),performance.measure("dispatch-"+e,{start:s}),await o();const r=new Set;n.scene.traverse(({material:d})=>{if(d){d.map&&r.add(d.map);for(const u of Object.values(d.uniforms??{}))u.value?.isTexture&&r.add(u.value)}});for(const d of r){if(d.isRenderTargetTexture||d.isDepthTexture)continue;const u=performance.now();this.renderer.initTexture(d),performance.measure("texture-"+e+"-"+d.image.width,{start:u}),d.image.width>=512&&await o()}await a,await o(),performance.measure("compile-"+e,{start:s});const l=performance.now();this.renderer.setRenderTarget(this.testTarget);const c=n.scene.visible;n.scene.visible=!0,this.world.sync(n),this.renderer.render(n.scene,n.cam),n.scene.visible=c,this.renderer.setRenderTarget(null),performance.measure("upload-"+e,{start:l})}async finite(e=this.beauty,t=this.film){const n=this.renderer,o=n.getContext();if(!this.probe){const d=At({source:{value:this.beauty.texture},film:{value:this.film.texture}},`
        uniform highp sampler2D source,film;
        void main(){
          ivec2 pixel=ivec2(gl_FragCoord.xy);
          vec4 raw=texelFetch(source,min(pixel,textureSize(source,0)-1),0);
          vec4 glow=texelFetch(film,min(pixel,textureSize(film,0)-1),0);
          if(!(any(isnan(raw))||any(isinf(raw))||any(isnan(glow))||any(isinf(glow))))discard;
          gl_FragColor=vec4(1.);
        }
      `);this.probe={quad:d,test:Ge(2,2,ct,!1)}}const{test:s,quad:a}=this.probe;a.material.uniforms.source.value=e.texture,a.material.uniforms.film.value=t.texture,s.setSize(Math.max(e.width,t.width),Math.max(e.height,t.height));const r=n.getRenderTarget(),l=o.createQuery(),c=o.ANY_SAMPLES_PASSED;n.setRenderTarget(s),o.beginQuery(c,l),a.render(n),o.endQuery(c),n.setRenderTarget(r);try{const d=performance.now()+1e4;for(;!o.getQueryParameter(l,o.QUERY_RESULT_AVAILABLE);){if(o.isContextLost()||performance.now()>d)throw Error("HDR query timed out");await new Promise(u=>setTimeout(u,4))}return!o.getQueryParameter(l,o.QUERY_RESULT)}finally{o.deleteQuery(l)}}draw(e,t=0){const n=this.renderer,o=this.uniforms,{camera:s,scene:a}=this.world;o.samplePhase.value=t,this.active=this.world.update(e,this.w,this.h),n.info.reset();for(const h of this.scenes)h&&(h.scene.visible=!1);for(const h of this.active){const p=this.rig(h);p.scene.visible=!0,p.u.uSamplePhase.value=t;const b=e.depth-h;this.world.sync(p),p.update(e,b,this.w,this.h),this.shadow(p,b),p.before&&p.before(n,this.w,this.h,e)}if(n.setRenderTarget(this.beauty),n.render(a,s),e.mode===3){s.layers.set(1);const h=a.background;a.background=null,n.setRenderTarget(this.signal),n.render(a,s),a.background=h,s.layers.set(0)}o.mode.value=e.mode;const r=this.scenes[0]?.u;o.roomUnit.value=r&&this.active[0]===0&&r.uUnit.value<5.82?r.uUnit.value:0,o.roomUnit.value&&o.roomFromView.value.copy(r.uLocalView.value).invert();const l=R(3.32,3.921,e.depth)*(1-R(4.156,4.539,e.depth)),c=R(1.08,1.863,e.depth)*(1-R(2.168,2.696,e.depth)),d=R(4.618,4.995,e.depth),u=1-R(5.528,5.613,e.depth);o.nearBlur.value=e.mode===1?d:0,o.recording.value=!!this.recording,o.focusBand.value=.035+l*.047+c*.026+d*.021,o.blurRadius.value=(e.mode===4?.14:.427+.197*R(3.21,3.98,e.depth)+.126*l-.026*c+d*.743)*u,n.setRenderTarget(this.film),this.lens.render(n),e.mode!==2&&(this.bloom.strength=[0,.245,0,.273,.193][e.mode],this.bloom.render(n,null,this.film,0,!1)),n.setRenderTarget(null),this.recording||this.print.render(n),this.current=this.rig(Math.round(e.depth)),this.calls=n.info.render.calls,this.triangles=n.info.render.triangles}}const $e=26.49,ro=.61;function ws(){return{depth:0,time:0,mode:1,voltage:_o,playing:!1,paused:!1,gliding:!0,hudVisible:!0,speed:1,sound:!1,orbitYaw:0,orbitPitch:0,tokenTime:-10,biasTime:0,priorKicks:Array(7).fill(0),tokenStrength:1}}function ks(i){if(typeof i=="string"&&!Number.isFinite(Number(i))){const e=Do.findIndex(t=>i.toLowerCase().includes(t.toLowerCase()));return e<0?1:e+1}return I(Math.round(Number(i)||1),1,4)}class Ms{constructor(){this.state=ws(),this.elapsed=0,this.manual(0),this.state.gliding=!0}get busy(){return!!this.transition||this.state.playing||this.state.gliding}manual(e=this.state.depth){const t=this.state;t.gliding=!1,t.playing=t.paused=!1,this.transition=null,this.pulseOnStill=!1,this.goal=t.depth=I(e,0,6),this.frozen=!1}zoom(e){const t=this.busy?this.state.depth:this.goal;this.manual(),this.goal=_e(I(ke(t)+e*Ft/6,0,Ft))}orbit(e,t){this.manual();const n=this.state;n.orbitYaw=I(n.orbitYaw+e,-1.09,1.09),n.orbitPitch=I(n.orbitPitch+t,-.713,.798)}fireToken(e=this.state.time,t=1){const n=this.state;if(this.pulseOnStill=n.paused,this.frozen=!1,n.tokenTime>=0)for(let o=0;o<7;o++)n.priorKicks[o]+=n.tokenStrength*R(0,1.64,e-n.tokenTime-o*.127);n.tokenTime=e,n.tokenStrength=t}jump(e){this.manual();const t=this.state;this.transition={start:t.depth,to:e,duration:.55+.38*Math.abs(t.depth-e),t:0,pan:t.orbitYaw,tilt:t.orbitPitch},this.goal=e}play(){const e=this.state;this.pulseOnStill=!1,this.frozen=!1,e.playing?(e.paused=!0,e.playing=!1):e.paused?(e.paused=!1,e.playing=!0):(this.elapsed=0,e.depth>1e-5||Math.abs(e.orbitYaw)+Math.abs(e.orbitPitch)>.001?(this.jump(0),this.transition.duration=.175+.31*e.depth):this.manual(0),e.playing=!0)}advance(e){const t=this.state;if(this.frozen||t.paused&&!this.flashWhilePaused)return;const n=Math.max(0,e*t.speed);if(t.time+=n,t.biasTime+=n*t.voltage,t.paused)return;if(t.gliding){t.depth=.148*(1-Math.exp(-t.time*.245))+.014*Math.sin(t.time*.254);return}let o=n;if(this.transition){const s=this.transition;s.t+=o;const a=R(0,s.duration,s.t);if(t.depth=a===1?s.to:_e(Bt(ke(s.start),ke(s.to),a)),t.orbitYaw=s.pan*(1-a),t.orbitPitch=s.tilt*(1-a),s.t<s.duration)return;o=s.t-s.duration,this.transition=null}if(t.playing){const s=this.elapsed;if(this.elapsed+=o,s<$e&&this.elapsed>=$e){const a=t.time-(this.elapsed-$e);a-t.tokenTime>2.6&&this.fireToken(a,ro)}this.elapsed>=30-1e-9&&(this.elapsed=30),this.goal=t.depth=Ht(this.elapsed),this.elapsed>=30&&(this.goal=t.depth=6,t.playing=!1)}else{const s=1-Math.exp(-12*o);t.depth!==this.goal&&(t.depth=_e(Bt(ke(t.depth),ke(this.goal),s))),Math.abs(this.goal-t.depth)<1e-5&&(t.depth=this.goal)}}get flashWhilePaused(){const e=this.state;return this.pulseOnStill&&e.paused&&e.time-e.tokenTime<2.59}set(e){const t=this.state,n=(o,s,a)=>Number.isFinite(e[o])?I(e[o],s,a):t[o];this.manual(n("depth",0,6)),Number.isFinite(e.time)&&e.time<t.time&&(t.tokenTime=-10),(e.tokenTime!==void 0||t.tokenTime<0)&&t.priorKicks.fill(0),t.time=n("time",0,1e6),t.speed=n("speed",.5,2),t.tokenTime=n("tokenTime",-1e6,1e6),(e.tokenTime!==void 0||t.tokenTime<0)&&(t.tokenStrength=1),Number.isFinite(e.filmTime)&&e.filmTime>=$e&&t.tokenTime<0&&(t.tokenTime=t.time-(e.filmTime-$e),t.tokenStrength=ro),t.mode=ks(e.mode??t.mode),t.voltage=n("voltage",0,1.2),t.biasTime=t.time*t.voltage,t.orbitYaw=n("orbitYaw",-1.09,1.09),t.orbitPitch=n("orbitPitch",-.713,.798),t.hudVisible=e.hudVisible??t.hudVisible,t.playing=!!e.playing,this.elapsed=Lo(t.depth),this.frozen=!t.playing}}const Qt={degrees:120,frequency:60,taps:5};function zs(i){if(!Number.isFinite(i)||i<0||i>30)throw RangeError("Time outside the shot");const{degrees:e,frequency:t,taps:n}=Qt,o=e/(360*t*n),s=(n-1)/2,a=Math.max(0,n-1-Math.floor((30-i)/o)),r=Math.max(a,Math.min(s,Math.floor(i/o)));return Array.from({length:n},(l,c)=>i+(c-r)*o)}const Ts=`
void main(){gl_Position=vec4(position.xy,0.,1.);}
`,Ss=`
uniform highp sampler2D src;
void main(){
  gl_FragColor=texelFetch(src,ivec2(gl_FragCoord.xy),0)/${Qt.taps}.;
}
`,As=`
uniform highp sampler2D src;
uniform vec2 dims;
uniform ivec2 axis;
float sinc(float x){
  float a=x*3.14159265359;
  return abs(a)<.00001?1.:sin(a)/a;
}
void main(){
  ivec2 size=textureSize(src,0);
  vec2 ratio=vec2(size)/dims;
  float filterSize=dot(vec2(axis),ratio);
  vec2 p=gl_FragCoord.xy*ratio-.5;
  ivec2 base=ivec2(floor(p));
  float t=dot(fract(p),vec2(axis));
  vec3 sum=vec3(0.),lo=vec3(65504.),hi=vec3(0.);
  float weights=0.;
  for(int k=-2;k<=3;k++){
    float a=(float(k)-t)/filterSize;
    float w=abs(a)>=2.?0.:sinc(a)*sinc(a*.5);
    ivec2 pixel=clamp(base+axis*k,ivec2(0),size-1);
    vec3 c=texelFetch(src,pixel,0).rgb;
    if(k>=-1&&k<=2){lo=min(lo,c);hi=max(hi,c);}
    sum+=w*c;
    weights+=w;
  }
  gl_FragColor=vec4(clamp(sum/weights,lo,hi),1.);
}
`;function io(i,e,t={}){return new Kt(new A({uniforms:{src:{value:i.texture},...t},vertexShader:Ts,fragmentShader:e,depthTest:!1,depthWrite:!1,toneMapped:!1}))}class Cs{constructor(e){const t=e.renderer;this.system=e;const[n,o]=[e.w,e.h];if(n*9!==o*16)throw RangeError("Expected a 16:9 output canvas");const s=Math.ceil(n/12),a=16*s,r=9*s,l=(b,v)=>new Pe(b,v,{type:Te,depthBuffer:!1});this.sum=l(a,r),this.horizontal=l(n,r),this.resolved=l(n,o),this.sumPass=io(e.film,Ss),Object.assign(this.sumPass.material,{transparent:!0,blending:Co,premultipliedAlpha:!0});const c=(b,v,g,x)=>io(b,As,{axis:{value:new Y(g,x)},dims:{value:new Y(v.width,v.height)}});this.row=c(this.sum,this.horizontal,1,0),this.column=c(this.horizontal,this.resolved,0,1),e.recording=!0,e.resizeTargets(a,r);const d=t.getContext();t.setRenderTarget(e.beauty);const u=d.getParameter(d.SAMPLES),h=d.checkFramebufferStatus(d.FRAMEBUFFER)===d.FRAMEBUFFER_COMPLETE,p=Array.from(d.getParameter(d.VIEWPORT)).slice(2);if(t.setRenderTarget(null),!h||a!==p[0]||r!==p[1]||u!==4||e.beauty.texture.type!==Te)throw this.close(),Error(`Capture requires a complete RGBA16F 4× MSAA sensor. Got ${u} samples at ${p}`);this.settings={sensor:p,output:[n,o],samples:u,shutter:Qt,format:"RGBA16F",reduction:"linear HDR, separable Lanczos 2",shadowSize:3072}}add(e){const t=this.system.renderer;t.setRenderTarget(this.sum);const n=t.getContext();e&&n.clearBufferfv(n.COLOR,0,[0,0,0,0]);const o=t.autoClear;t.autoClear=!1,this.sumPass.render(t),t.autoClear=o,t.setRenderTarget(null)}develop(){const e=this.system,t=e.renderer;t.setRenderTarget(this.horizontal),this.row.render(t),t.setRenderTarget(this.resolved),this.column.render(t),t.setRenderTarget(null);const n=e.print.material.uniforms,{width:o,height:s}=this.resolved,a=n.edgeStrength.value;return n.film.value=this.resolved.texture,n.dims.value.set(o,s),n.edgeStrength.value=.093,e.print.render(t),n.edgeStrength.value=a,n.film.value=e.film.texture,n.dims.value.set(e.w,e.h),e.finite(this.sum,this.resolved)}capture(e,t,n){const o=this.system,s=[],a=[],r=zs(e);let l;for(const[d,u]of r.entries()){t.set({time:u,filmTime:u,depth:Ht(u),mode:1,voltage:.7,hudVisible:!1,playing:!1,orbitYaw:0,orbitPitch:0,tokenTime:-10}),o.draw(t.state,2*d%r.length/r.length),this.add(d===0),s.push(o.finite());const{zoom:h,view:p,projection:b}=o.world.stats();if(this.pose||(this.pose=[...p,...b]),![...p,...b].every((v,g)=>v===this.pose[g]))throw Error("Changed camera");a.push([u,h,t.state.depth]),u===e&&(l=n())}s.push(this.develop());const c=o.renderer.getContext().getError();return{reference:l,exposures:a,glError:c,finite:Promise.all(s).then(d=>d.every(Boolean))}}close(){for(const e of[this.sum,this.horizontal,this.resolved])e.dispose();for(const e of[this.sumPass,this.row,this.column])e.material.dispose();this.system.recording=!1,this.system.resize()}}const Ps=new URL("./ace-flight--BGD3NuD.mp3",import.meta.url);let rt;function Ko(){return rt||(rt=fetch(Ps).then(i=>{if(!i.ok)throw Error("Unable to read the bundled score");return i.arrayBuffer()}).then(i=>new OfflineAudioContext(2,1,48e3).decodeAudioData(i)).catch(i=>{throw rt=null,i})),rt}class Fs{toggle(e,t){if(!e){this.stop();return}this.context??=new AudioContext({sampleRate:48e3,latencyHint:"interactive"}),this.context.resume(),this.finished=!1,this.failure=null,Ko().then(n=>{this.buffer=n,this.update(t)}).catch(n=>{this.failure=n.message,t.state.sound=!1,console.error(n)})}stop(){if(!this.voice)return;const{source:e,envelope:t}=this.voice,n=this.context.currentTime;t.gain.cancelScheduledValues(n),t.gain.setTargetAtTime(0,n,.007),e.stop(n+.055),this.voice=null}start(e,t,n){this.stop();const o=this.context,s=o.currentTime,a=o.createBufferSource();a.buffer=this.buffer,a.loop=!n,a.playbackRate.value=t;const r=o.createGain();r.gain.setValueAtTime(0,s),r.gain.linearRampToValueAtTime(.93,s+.021),a.connect(r).connect(o.destination),a.start(s,e),this.voice={source:a,envelope:r,offset:e,rate:t,t:s,guided:n}}cursor(){if(!this.voice)return 0;const{t:e,offset:t,rate:n,guided:o}=this.voice,s=t+n*(this.context.currentTime-e);return o?Math.min(30,s):s%30}update(e){const t=e.state;if(!t.sound||!this.buffer)return;const n=t.playing&&!e.transition;if(t.paused||document.hidden||t.playing&&!n){this.stop();return}if(n)this.finished=!1,(!this.voice?.guided||this.voice.rate!==t.speed||Math.abs(this.cursor()-e.elapsed)>.145)&&this.start(e.elapsed,t.speed,!0);else if((this.voice?.guided||this.finished)&&e.elapsed===30&&t.depth===6)this.stop(),this.finished=!0;else if(!this.voice||this.voice.guided){const o=this.cursor();this.start(o,1,!1)}}stats(){return{running:!!this.voice,seconds:this.cursor(),guided:this.voice?.guided??!1,duration:this.buffer?.duration??0,rate:this.buffer?.sampleRate??0,channels:this.buffer?.numberOfChannels??0,failure:this.failure??null}}}const Bs={play:'<path d="M6.3 4.8c0-1 1.1-1.6 2-1.1l12 7.1c.9.55.9 1.85 0 2.4l-12 7.1c-.9.5-2-.1-2-1.1Z" fill="currentColor" stroke="none"/>',pause:'<path fill="currentColor" stroke="none" d="M5 4h5v16H5zM14 4h5v16h-5z"/>',sound:'<path d="M3 9v6h4l5 4.4V4.6L7 9zM16 8a6 6 0 0 1 0 8m2.7-10.6a9.7 9.7 0 0 1 0 13.2"/>',mute:'<path d="M2.5 9v6h4l5.5 4.4V4.6L6.5 9zM16.2 9.25l5.3 5.5m0-5.5-5.3 5.5"/>',hide:'<path d="m3 3 18 18M9.7 5.3a11.4 11.4 0 0 1 12.4 6.6c-.68 1.55-1.68 2.85-3 4M6.2 6.9C4 8.3 2.8 10.2 1.9 12c1.85 3.95 5.43 6.8 10.1 6.8 1.73 0 3.22-.34 4.65-1.1M9.56 9.56A3.5 3.5 0 0 0 14.5 14.5"/>',fire:'<path fill="currentColor" stroke-width="1.2" d="m13.8 1.9-10 12.4h7.1L9.7 22l10.4-12.75h-7.3Z"/>',arrow:'<path d="m6 9 6 6 6-6"/>',orbit:'<ellipse cx="12" cy="12" rx="10" ry="4.9" transform="rotate(-25 12 12)"/><circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/><path d="m4 5 4 1-1 4"/>',wheel:'<rect x="5.4" y="2" width="13.2" height="20" rx="6.6"/><path d="M12 6v4"/>',bias:'<path d="M4 17V7m8 10V7m8 10V7"/><path d="M2 10h4m4 4h4m4-4h4"/>',m1:'<circle cx="12" cy="12" r="9.3"/><path d="m10 8 5-5M8 12l-2-7m4 11-7-2m11 2-5 5m7-9 2 7m-4-11 7 2M10 8h4l2 4-2 4h-4l-2-4Z"/>',m2:'<path d="M12 2c.3 5-5.8 6-7 11.2a7.18 7.18 0 0 0 14 3.38c1.1-4.7-1.6-7.38-3.4-9.18.5 2.8-.8 3.6-.8 3.6C15.2 6.1 12 2 12 2Z"/><path d="M14.8 18.7c.52-1.95-1.21-3.4-2.1-4.7-.24 1.98-2.87 2.53-3 4.84"/>',m3:'<path d="M1.5 12h5l3.5-9 4.1 18 3.4-9h5"/>',m4:'<ellipse cx="12" cy="12" rx="10.9" ry="4.35" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="10.9" ry="4.35" transform="rotate(-45 12 12)"/><circle cx="12" cy="12" r="1.75" fill="currentColor" stroke="none"/>',s0:'<rect x="3" y="3.6" width="18" height="7" rx="1.8"/><rect x="3" y="13.4" width="18" height="7" rx="1.8"/><path d="M6.5 7.1h.7m-.7 9.7h.7M15 7.1h2.5M15 16.8h2.5"/>',s1:'<path d="M3 8.7 12 4l9 4.7-9 4.9Z M3 12.2l9 4.9 9-4.9M3 15.7l9 4.9 9-4.9"/>',s2:'<rect x="5.6" y="5.6" width="12.8" height="12.8" rx="2"/><rect x="9" y="9" width="6" height="6" rx=".3"/><path d="M9 2v3m6-3v3m6.8 4h-3m3 6h-3M9 19v3m6-3v3M5 9H2m3 6H2"/>',s3:'<path d="M3 3h4v4H3zM10 3h4v4h-4zM17 3h4v4h-4zM3 10h4v4H3zm7 0h4v4h-4zm7 0h4v4h-4zM3 17h4v4H3zm7 0h4v4h-4zm7 0h4v4h-4z" stroke-width="1.4"/>',s4:'<path d="M3 5v14m18-14v14M7 5h10v14H7zM3 9h18M3 15h18M12 5V2M12 22v-3"/>',s5:'<circle cx="12" cy="12" r="3.25"/><circle cx="5" cy="5" r="2.3"/><circle cx="19" cy="5" r="2.3"/><circle cx="5" cy="19" r="2.3"/><circle cx="19" cy="19" r="2.3"/><path d="m6.8 6.8 2.8 2.8m7.6-2.8-2.8 2.8m0 4.8 2.8 2.8m-7.6-2.8-2.8 2.8"/>',s6:'<ellipse cx="12" cy="12" rx="10.3" ry="4.28"/><ellipse cx="12" cy="12" rx="10.3" ry="4.28" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10.3" ry="4.28" transform="rotate(-60 12 12)"/>'},ie=(i,e=18)=>`<svg aria-hidden="true" width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.72" stroke-linecap="round" stroke-linejoin="round">${Bs[i]}</svg>`,qs=`<svg aria-hidden="true" width="44" height="46" viewBox="0 0 44 46" fill="none">
  <defs><linearGradient id="ice" x2=".55" y2="1"><stop stop-color="#a4fff8"/><stop offset="1" stop-color="#24d7ed"/></linearGradient></defs>
  <g stroke="url(#ice)" stroke-width="2.15" stroke-linejoin="round">
    <path d="M22 2 41 12.5v21L22 44 3 33.5v-21Z"/><path d="m22 9 12.7 7v14L22 37 9.3 30V16Z"/>
    <path d="m22 16 6.3 3.5v7L22 30l-6.3-3.5v-7Z" fill="#56e5ef"/>
    <path d="m3 12.5 19 10.7 19-10.7M22 23.2V44" stroke-width="1.7"/>
  </g></svg>`,T=i=>document.getElementById(i),lo=["Cinematic photoreal","Thermal / Phonon","Signal / Electron flow","Quantum field / Scientific"],js=["10 m","1 m","10 cm","1 cm","1 mm","100 µm","10 µm","1 µm","100 nm","10 nm","1 nm","1 Å"],Ls=Array.from({length:56},(i,e)=>{const t=1-e/5;return e%5===0?`<span class="major" data-power="${t}" style="top:${e/55*100}%" title="${js[e/5]}">
    <i></i><b>10<sup>${t<0?"−"+-t:t}</sup></b></span>`:`<span class="minor" style="top:${e/55*100}%"></span>`}).join(""),Us=[.5,1,2],co=["Blue supply  ·  Amber return","Copper plate  ·  Microchannels","8 × HBM3e  ·  12 layers per stack","M1–M12  ·  12 × 12 MAC array","2 nm class  ·  3 channels  ·  HfO₂","a = 5.43 Å  ·  Eɡ = 1.12 eV"],Qo=i=>i.toString()+"×",fo=i=>`<div class="callout" id="annotation${i}"><strong></strong><span></span></div>`;function Es(){return`
    <header>
      <div class="brand">
        ${qs}
        <div><h1>Powers of Ten</h1><span>Inside an AI supercomputer</span></div>
      </div>
      <div class="tools">
        <div class="modes glass" role="group" aria-label="Render mode">
        ${Do.map((i,e)=>`<button type="button" data-mode="${e+1}" title="${lo[e]}  [${e+1}]" aria-label="${lo[e]}">${ie("m"+(e+1))}<span>${i}</span></button>`).join("")}
        </div>
        <button type="button" id="sound" class="glass round" title="Audio  [A]" aria-label="Enable audio">${ie("mute",19)}</button>
        <button type="button" id="hide" class="glass round" title="Hide HUD  [H] · Double-tap to restore" aria-label="Hide HUD">${ie("hide",19)}</button>
      </div>
    </header>
    <div id="ruler" role="slider" tabindex="0" aria-label="Zoom in powers of ten" aria-valuemin="0" aria-valuemax="6" aria-orientation="vertical">
      <div class="rule-line"></div>${Ls}<div id="pointer"></div>
    </div>
    <div id="heatKey" class="glass" aria-label="Relative thermal scale" hidden>Cool<i></i>Hot</div>
    <div id="mac" class="glass" hidden>
      <div class="formula">D = <b>A</b> × <em>B</em> + C<span>PE [5,5]</span></div>
      <div id="sample"></div>
    </div>
    <section id="instruments" hidden>
      <svg id="leaders" aria-hidden="true">${[0,1].map(i=>`<g id="leader${i}"><path/><circle r="4.5"/><circle r="1.7" fill="currentColor"/></g>`).join("")}</svg>
      ${fo(0)}${fo(1)}
      <div id="graph" class="glass" hidden>
        <div class="chart-head"><span>Oxide barrier</span><b>E &lt; V₀</b></div>
        <svg viewBox="0 0 200 76" aria-label="Barrier and electron probability amplitude">
          <path class="axis" d="M1 4V73H199"/>
          <path class="area" d="M74 73V8h49v65Z"/>
          <path class="wall" d="M1 72H74V8h49v64h76"/>
          <path id="energy" d="M1 45H199"/>
          <path id="psi"/>
        </svg>
        <div class="chart-value" id="tunnel"></div>
      </div>
    </section>
    <section id="status">
      <div id="kicker"><b id="counter"></b><i></i><span id="measure"></span></div>
      <h2 id="sceneTitle"></h2>
      <p id="caption"></p>
      <p id="compactScience"></p>
    </section>
    <div class="actions">
      <div id="hint">
        <span>${ie("orbit",16)} Drag to orbit</span>
        <span>${ie("wheel",15)} Scroll to zoom</span>
      </div>
      <div class="controls">
        <button type="button" id="play" class="glass" title="Play or pause dive  [P]"></button>
        <div class="speed">
          <button type="button" id="speed" class="glass" title="Playback speed" aria-expanded="false" aria-controls="rates"><span>1×</span> ${ie("arrow",14)}</button>
          <div id="rates" class="glass" hidden>${Us.map(i=>`<button type="button" data-speed="${i}">${Qo(i)}</button>`).join("")}</div>
        </div>
        <button type="button" id="fire" class="glass" title="Fire token  [Space]" aria-label="Fire token">${ie("fire",18)}<span>Fire token</span></button>
      </div>
    </div>
    <footer class="glass">
      <nav aria-label="Jump to a scale">
      ${dt.map(([i],e)=>`<button type="button" title="${i}  [Shift + ${e+1}]" aria-label="${i}" data-jump="${e}">${ie("s"+e,19)}<span>${i}</span></button>`).join("")}
      </nav>
      <div class="voltage">
        <label for="voltage">Gate bias <output id="voltageValue" for="voltage"></output></label>
        <input id="voltage" type="range" min="0" max="1.2" step=".01" value=".7"/>
      </div>
    </footer>
  `}function Ds(i){const e=T("hud");e.innerHTML=Es();const t=[...e.querySelectorAll("[data-mode]")],n=[...e.querySelectorAll("[data-jump]")],o=[...e.querySelectorAll("[data-power]")],s=[...e.querySelectorAll("[data-speed]")],a=T("ruler"),r=T("voltage");let l=null,c={};function d(){T("rates").hidden=!0,T("speed").setAttribute("aria-expanded","false")}document.addEventListener("pointerdown",v=>{v.target.closest(".speed")||d()}),document.addEventListener("keydown",v=>{v.key==="Escape"&&d()}),T("speed").onclick=()=>{T("rates").hidden?(T("rates").hidden=!1,T("speed").setAttribute("aria-expanded","true")):d()};for(const v of s)v.onclick=()=>{i.speed(+v.dataset.speed),d()};for(const v of n)v.onclick=()=>i.jump(+v.dataset.jump);for(const v of t)v.onclick=()=>i.mode(+v.dataset.mode);T("hide").onclick=i.hide,T("sound").onclick=i.sound,T("play").onclick=i.play,T("fire").onclick=i.fire,r.oninput=()=>i.voltage(Number(r.value));function u(v){const g=a.getBoundingClientRect(),y=I((v.clientY-g.top)/g.height)*11,w=1-(Math.abs(Math.round(y)-y)<.12?Math.round(y):y);return An(w)}a.onpointerdown=v=>{v.button!==0||l||(v.preventDefault(),a.setPointerCapture(v.pointerId),l={id:v.pointerId,y:v.clientY,dragged:!1},i.scrub())},a.onpointermove=v=>{v.pointerId===l?.id&&(Math.abs(v.clientY-l.y)>3&&(l.dragged=!0),l.dragged&&i.scrub(u(v)))},a.onpointerup=v=>{if(v.pointerId!==l?.id)return;const g=u(v);l.dragged?i.scrub(g):i.jump(g),l=null},a.onlostpointercapture=v=>{v.pointerId===l?.id&&(l=null)},a.onkeydown=v=>{["ArrowUp","ArrowDown","Home","End"].includes(v.key)&&(v.preventDefault(),v.stopPropagation(),i.scrub(v.key==="Home"?0:v.key==="End"?6:Number(a.getAttribute("aria-valuenow"))+(v.key==="ArrowDown"?.12:-.12)))};const h=[0,1].map(v=>T("leader"+v)),p=new U;function b(v,g,x){if(T("heatKey").hidden=g.mode!==2,T("mac").hidden=!(g.mode===3&&x===3),!T("mac").hidden&&v.pe){const{a:L,b:N,before:pe,result:te,step:me,hold:ye}=v.pe,re=we=>we<0?"("+we+")":we,oe=ye?"D[5,5] = "+te:`${re(L)} × ${re(N)} + ${re(pe)} = ${te}`;T("sample").textContent!==oe&&(T("sample").textContent=oe),T("mac").setAttribute("aria-label",`Cell 5,5. Step ${me} of 12. ${oe}`),T("mac").style.opacity=1-R(.21,.47,Math.abs(g.depth-3))}const y=g.mode===4;if(T("instruments").hidden=!y,!y)return;const w=T("compactScience"),M=1-R(.235,.475,Math.abs(g.depth-x));if(T("instruments").style.opacity=M,w.style.opacity=M,!M)return;x<6&&w.textContent!==co[x]&&(w.textContent=co[x],delete w.dataset.wave);const z=innerWidth,S=innerHeight,B=T("graph");B.hidden=x!==6;for(let L=0;L<2;L++){const N=T("annotation"+L),pe=h[L],te=v.labels[L];if(!te)continue;const me=x===6&&L===0;N.hidden=me,N.firstChild.textContent!==te[1]&&(N.firstChild.textContent=te[1],N.lastChild.textContent=te[2]),p.set(...te[0]).applyMatrix4(v.scene.matrixWorld).project(v.cam);const ye=(1+p.x)*z*.5,re=(1-p.y)*S*.5,oe=me?B.getBoundingClientRect():null,we=z<=760?210:z<996?237:274,K=oe?oe.left:L===0?Math.min(z*.833,z-182):Math.max(z*.213,we),ot=oe?oe.top+oe.height*.58:S*(L===0?.243:.315);N.style.left=K+"px",N.style.top=ot+"px",N.style.transform=L===0?"translateY(-50%)":"translate(-100%,-50%)";const kt=L===0?-1:1;pe.style.opacity=p.z>1||Math.abs(p.x)>1||Math.abs(p.y)>1?0:1,pe.firstChild.setAttribute("d",`M${ye} ${re} L${K+kt*32} ${ot} H${K}`);for(const nt of[pe.children[1],pe.children[2]])nt.setAttribute("cx",ye),nt.setAttribute("cy",re)}if(x===6){const L=Gt(g.voltage),N=Ro(g.voltage),pe=Math.floor(Math.log10(N)+1e-9),te=(N/10**pe).toFixed(2),me="T = "+(te==="1.00"?"":te+" × ")+"10<sup>"+String(pe).replace("-","−")+"</sup> · tunneling";T("tunnel").dataset.exponent!==me&&(T("tunnel").dataset.exponent=me,T("tunnel").innerHTML=me);const ye=innerHeight>525?"3dₓᵧ orbital  ·  Probability |ψ|²":"E &lt; V₀  ·  "+me.split(" ·")[0];w.dataset.wave!==ye&&(w.innerHTML=ye,w.dataset.wave=ye);const re=8+25*(L/(1.5*Math.LN10))**2,oe=Math.min(13,.82*(re-8));T("energy").setAttribute("d",`M1 ${re}H199`);let we="";for(let K=1;K<=199;K++){const ot=I((K-74)/49),kt=K<74?(K-74)*.421:K>123?(K-123)*.421:0,nt=re-Math.cos(kt)*Math.exp(-L*ot)*oe;we+=(K===1?"M":"L")+K+" "+nt.toFixed(2)}T("psi").setAttribute("d",we)}}return function(g,x){if(e.hidden=!g.hudVisible,!g.hudVisible){d();return}const y=Math.round(g.depth),w=Ot(g.depth);if(y!==c.index&&(T("counter").textContent="Scale 0"+(y+1)+" / 07",T("sceneTitle").textContent=dt[y][1],T("caption").textContent=dt[y][2],n.forEach((z,S)=>z.setAttribute("aria-current",String(S===y)))),g.depth!==c.depth){const z=100*(1-w)/11;a.style.setProperty("--pos",z+"%"),o.forEach((B,L)=>B.classList.toggle("nearest",Math.round(1-w)===L));const S=Eo(w);T("measure").textContent=S,a.setAttribute("aria-valuenow",g.depth.toFixed(4)),a.setAttribute("aria-valuetext",S)}g.mode!==c.mode&&(t.forEach((z,S)=>z.setAttribute("aria-pressed",String(g.mode===S+1))),e.dataset.renderMode=g.mode),g.voltage!==c.voltage&&(r.value=String(g.voltage),r.style.setProperty("--value",100*g.voltage/1.2+"%"),T("voltageValue").textContent=g.voltage.toFixed(2)+" V"),g.sound!==c.sound&&(T("sound").innerHTML=ie(g.sound?"sound":"mute",19),T("sound").setAttribute("aria-label",g.sound?"Mute audio":"Enable audio"),T("sound").setAttribute("aria-pressed",String(g.sound))),(g.playing!==c.playing||g.paused!==c.paused)&&(T("play").innerHTML=ie(g.playing?"pause":"play",18)+"<span>"+(g.playing?"Pause dive":g.paused?"Resume dive":"Play 30s dive")+"</span>",T("play").setAttribute("aria-pressed",String(g.playing))),g.speed!==c.speed&&(T("speed").firstChild.textContent=Qo(g.speed),s.forEach(z=>z.setAttribute("aria-pressed",String(g.speed===+z.dataset.speed))));const M=g.time-g.tokenTime>=0&&g.time-g.tokenTime<2.46;T("fire").classList.toggle("active",M),M&&T("fire").style.setProperty("--wave",100*(g.time-g.tokenTime)/2.46+"%"),b(x,g,y),c={...g,index:y}}}const je=document.getElementById("view"),q=new ys(je,[Xn,...rs.slice(1).map(i=>()=>$o(i()))]),et=new Fs,_=new Ms,P=_.state;let mt=0,Yo=0,Yt=!0,vt=!1;const Q=()=>{Yt=!0},ft=()=>{mt=performance.now(),Q()},G={play(){_.play(),ft()},fire(){const i=_.frozen||P.paused;_.fireToken(),i?ft():Q()},hide(){P.hudVisible=!P.hudVisible,Q()},sound(){P.sound=!P.sound,et.toggle(P.sound,_),Q()},speed(i){P.speed=i,Q()},jump(i){_.jump(i),ft()},voltage(i){P.voltage=i,Q()},mode(i){P.mode=i,Q()},scrub(i){_.manual(i),Q()}},_s=Ds(G);function Re(){q.draw(P),_s(P,q.current),et.update(_),Yo++,Yt=!1}function Xo(i){const e=vt?0:Math.max(0,(i-mt)/1e3);vt=!1,mt=i,!_.frozen&&(!P.paused||_.flashWhilePaused)?(_.advance(e),Re()):Yt&&Re(),requestAnimationFrame(Xo)}document.addEventListener("visibilitychange",()=>{vt=!0,et.update(_)});window.addEventListener("resize",()=>{q.resize(),Q()});je.addEventListener("webglcontextrestored",()=>{for(const i of q.shadowMaps)i&&(i.rig=null);q.resize(),vt=!0,Q()});const Be=new Map;function uo(){if(Be.size!==2)return 0;const[i,e]=Be.values();return Math.hypot(i.x-e.x,i.y-e.y)}je.addEventListener("pointerdown",i=>{i.button===0&&(je.setPointerCapture(i.pointerId),_.manual(),Be.set(i.pointerId,{x:i.clientX,y:i.clientY}),Q())});je.addEventListener("pointermove",i=>{const e=Be.get(i.pointerId);if(!e)return;const t=uo(),n=i.clientX-e.x,o=i.clientY-e.y;if(e.x=i.clientX,e.y=i.clientY,Be.size===2&&t>0){const s=uo();s>0&&_.zoom(Math.log(s/t)*1.7)}else Be.size===1&&_.orbit(-n*2.56/innerWidth,o*1.95/innerHeight);Q()});je.addEventListener("lostpointercapture",i=>Be.delete(i.pointerId));je.addEventListener("dblclick",()=>{P.hudVisible?G.jump(Math.min(6,Math.floor(P.depth)+1)):G.hide()});window.addEventListener("wheel",i=>{i.preventDefault();const e=i.deltaY*(i.deltaMode===1?16:i.deltaMode===2?innerHeight:1);_.zoom(I(e*(i.ctrlKey?.008:.0016),-.646,.646)),Q()},{passive:!1});window.addEventListener("keydown",i=>{if(i.ctrlKey||i.altKey||i.metaKey)return;const e=Number(i.code.match(/(?:Digit|Numpad)([1-7])/)?.[1]);if(e){i.shiftKey||e>=5?G.jump(e-1):G.mode(e),i.preventDefault();return}if(!(i.target.tagName==="INPUT"&&["ArrowLeft","ArrowRight","ArrowDown","ArrowUp","Home","End"].includes(i.code))&&!i.repeat)switch(i.code){case"KeyH":G.hide();break;case"KeyA":G.sound();break;case"KeyP":G.play();break;case"Space":i.preventDefault(),G.fire();break;case"Home":G.jump(0);break;case"End":G.jump(6);break;case"ArrowRight":G.jump(Math.min(6,Math.floor(P.depth+.01)+1));break;case"ArrowLeft":G.jump(Math.max(0,Math.ceil(P.depth-.01)-1));break}});function it(){const i=Ot(P.depth),e=q.current,t=q.renderer.getContext();return q.error=q.error||t.getError(),{...P,staged:q.scenes.map((n,o)=>n?.staged?o:null).filter(Boolean),tokenTime:Number.isFinite(P.tokenTime)?P.tokenTime:null,frame:Yo,scale:dt[Math.round(P.depth)][0],logMeters:i,meters:10**i,measurement:Eo(i),active:q.active,gate:e.u.uGate.value,tokenAge:P.time-P.tokenTime,transmission:Ro(P.voltage),accumulator:e.mac,clock:e.clock,atoms:e.atoms,bonds:e.bonds,timeline:_.elapsed,frozen:_.frozen,renderer:q.gpu,webgl2:t instanceof WebGL2RenderingContext,audio:et.context?.state??"uninitialized",score:et.stats(),packet:e.u.uBurst.value,...q.world.stats(),glError:q.error,calls:q.calls,triangles:q.triangles,size:[q.w,q.h]}}let Ke;window.__QUANTUM_DEBUG__={setState(i={}){return _.set(i),ft(),Re(),it()},fireToken(){return G.fire(),Re(),it()},diveDepth:Ht,timeAtDepth:Lo,boundaries:()=>q.world.boundaries(q.h),checkFinite:()=>q.finite(),beginCapture(){return Ke??=new Cs(q),Ke.settings},captureFrame(i){return Ke.capture(i,_,it)},endCapture(){Ke?.close(),Ke=null,Re()},renderDiveAudio:Ko,getStats:it};Re();mt=performance.now();requestAnimationFrame(Xo);requestAnimationFrame(()=>us(q,P));
