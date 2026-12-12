import{S as Wt,O as Gt,R as Kt,m as Xt,a as Zt,E as Qt,U as Yt,b as Jt}from"./addons-x2YtEJto.js";import{a6 as Q,M as Ct,f as fe,V as Ne,cn as en,a7 as ve,a9 as ae,a8 as _e,co as dt,cp as ne,cq as Ft,cr as Ie,cs as tn,a_ as he,ct as nn,ak as de,cu as At,cj as Tt,cv as on,cw as an,cx as sn,cy as jt,cz as rn,cA as nt,D as pt,a5 as le,d as ot,aw as Pe,G as at,J as it,L as Dt,cB as ln,cC as Lt,cm as ye,cD as ht,cE as st,C as me,cF as cn,a as qt,H as Et,b0 as un,as as Qe,ag as Ye,c2 as fn,cG as dn,cH as Be,aV as He,B as mt,cI as pn,cJ as hn,ca as mn,bf as vn,cK as Je,cL as gn,cM as xn,ap as bn,ck as wn,U as yn,af as Mn,bZ as kn,R as zn}from"./three-core-Bs7mi3yM.js";import{P as Sn,W as Pn}from"./webgl-Ct6LGqGL.js";(function(){const n=document.createElement("link").relList;if(n&&n.supports&&n.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))t(l);new MutationObserver(l=>{for(const o of l)if(o.type==="childList")for(const r of o.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&t(r)}).observe(document,{childList:!0,subtree:!0});function e(l){const o={};return l.integrity&&(o.integrity=l.integrity),l.referrerPolicy&&(o.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?o.credentials="include":l.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function t(l){if(l.ep)return;l.ep=!0;const o=e(l);fetch(l.href,o)}})();class Cn extends Wt{constructor(n,e){super({name:"Contact shading",uniforms:{tDiffuse:{value:null},tDepth:{value:null},inverseProjection:{value:new Ct},gain:{value:1},size:{value:new Q}},vertexShader:`
        varying vec2 vUv;
        void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
      `,fragmentShader:`
        varying vec2 vUv;
        uniform sampler2D tDiffuse;
        uniform highp sampler2D tDepth;
        uniform mat4 inverseProjection;
        uniform vec2 size;
        uniform float gain;
        vec3 unproject(vec2 p) {
          float z=texture2D(tDepth,p).r;
          vec4 h=inverseProjection*vec4(vec3(p,z)*2.-1.,1.);
          return h.xyz/h.w;
        }
        vec3 slope(vec3 p,vec2 delta){
          vec3 a=p-unproject(vUv-delta),b=unproject(vUv+delta)-p;
          return abs(a.z)<abs(b.z)?a:b;
        }
        void main(){
          vec4 color=texture2D(tDiffuse,vUv);
          float depth=texture2D(tDepth,vUv).r;
          if(gain>0.&&depth<.9999999){
            vec2 pixel=1./size;
            vec3 p=unproject(vUv);
            vec3 dx=slope(p,vec2(pixel.x,0.));
            vec3 dy=slope(p,vec2(0.,pixel.y));
            vec3 N=normalize(cross(dx,dy));
            float px=max(1.e-5,abs(p.z)*inverseProjection[1][1]*2.*pixel.y);
            float radius=min(51.,.28/px);
            float spin=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
            vec2 rot=vec2(cos(spin),sin(spin));
            float obscurance=0.;
            for(int j=0;j<24;j++){
              float f=(float(j)+.5)/24.;
              float dist=1.24+radius*f*f;
              vec2 stepUV=floor(rot*dist+.5)*pixel;
              vec3 d=unproject(vUv+stepUV)-p;
              float len=length(d);
              float falloff=1.-smoothstep(.028,.331,len);
              float hemi=max(0.,dot(N,d)/(len+.0011)-.128);
              obscurance+=hemi*falloff;
              rot=mat2(-.737369,.67549,-.67549,-.737369)*rot;
            }
            float v=exp2(-obscurance*(gain/24.));
            color.rgb*=.159+.841*v;
          }
          gl_FragColor=color;
        }`}),this.camera=n,this.renderExhaust=e,this.material.depthTest=!1,this.material.depthWrite=!1}render(n,e,t,l,o){this.uniforms.inverseProjection.value.copy(this.camera.projectionMatrixInverse),this.uniforms.size.value.set(t.width,t.height),this.uniforms.tDepth.value=t.depthTexture,super.render(n,e,t,l,o),this.renderExhaust(n,this.camera,t.depthTexture)}}const Fn=`precision highp float;
uniform sampler2D tDiffuse;
uniform highp sampler2D tDepth;
uniform vec2 uResolution;
uniform vec4 uOptics;    // time, display mode, exhaust, igniter
uniform vec4 uPlumeAxis; // projected lip and downstream centre
uniform vec2 uPlumeScale;
uniform vec4 uFocus;     // clips, focus distance, circle of confusion
uniform vec3 uGrade;
#include <tonemapping_pars_fragment>
#include <colorspace_pars_fragment>
varying vec2 vUv;

float hash(vec2 p) {
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
float airNoise(vec2 p) {
  vec2 f=fract(p);
  p=floor(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);
}
// Distort in the projected exhaust frame. Both the sign and width follow
// camera roll, expansion, gimbal and the moving skirt in an exploded view.
vec2 shimmer(vec2 uv, vec2 scale) {
  vec2 d=(uPlumeAxis.zw-uPlumeAxis.xy)*scale;
  vec2 p=(uv-uPlumeAxis.xy)*scale;
  float len=max(.001,length(d));
  d/=len;
  float t=dot(p,d);
  float width=max(.001,mix(uPlumeScale.x,uPlumeScale.y,clamp(t/len,0.,1.)));
  vec2 q=vec2(dot(p,vec2(d.y,-d.x)),t)/width;
  float w=smoothstep(-.07,.42,q.y)*(1.-smoothstep(1.08,1.83,abs(q.x)));
  w*=smoothstep(.26,.91,abs(q.x))*(1.-smoothstep(10.,16.,q.y));
  if(w<.01)return uv;
  q.y-=uOptics.x*3.36;
  vec2 drift=vec2(airNoise(q*vec2(16.,8.)),airNoise(q.yx*vec2(10.,21.)))-.5;
  drift+=.38*(vec2(airNoise(q*37.),airNoise(q.yx*34.))-.5);
  return uv+w*uOptics.z*drift*.0037/scale;
}
float coc(vec2 uv) {
  float d=texture2D(tDepth,uv).x;
  float invZ=(uFocus.y-d*(uFocus.y-uFocus.x))/(uFocus.x*uFocus.y);
  return clamp((1.-uFocus.z*invZ)*uFocus.w,-11.,11.);
}
vec3 focus(vec2 uv,vec2 px) {
  vec3 base=texture2D(tDiffuse,uv).rgb;
  float blur=coc(uv);
  float radius=abs(blur);
  if(radius<.39)return base;
  // Depth-tested disk gather keeps the near edge of a bolt or pipe sharp
  // when the bay behind it falls out of focus.
  vec2 spoke=vec2(.92388,.38268);
  vec3 total=base;
  float count=1.;
  for(int i=0;i<37;i++){
    float r=sqrt((float(i)+.6)/37.)*radius;
    vec2 offset=uv+spoke*r*px;
    float other=coc(offset);
    float weight=blur<0.?1.:1.-smoothstep(1.1,3.5,blur-other);
    total+=texture2D(tDiffuse,offset).rgb*weight;
    count+=weight;
    spoke=mat2(-.737369,.67549,-.67549,-.737369)*spoke;
  }
  return mix(base,total/count,smoothstep(.39,1.14,radius));
}
void main() {
  vec2 uv=vUv;
  vec2 center=uv-.5;
  vec2 scale=vec2(uResolution.x/uResolution.y,1.);
  vec2 px=1./uResolution;
  bool studio=uOptics.y==1.;
  if(studio&&uOptics.z>.01)uv=shimmer(uv,scale);
  vec3 color=uFocus.w>0.?focus(uv,px):texture2D(tDiffuse,uv).rgb;
  if(studio) {
    // Less than a pixel of lateral separation at the extreme corners.
    float r2=dot(center,center);
    if(uOptics.z>.31&&uFocus.w<.01){
      vec2 shift=1.9*r2*center*uOptics.z*px;
      color.r=texture2D(tDiffuse,uv+shift).r;
      color.b=texture2D(tDiffuse,uv-shift).b;
    }
    if(uGrade.y>.001){
      vec3 flare=vec3(0.);
      for(int i=1;i<=10;i++){
        float j=float(i)*.1;
        vec2 dx=vec2(.119*j*j,0.);
        vec3 c=texture2D(tDiffuse,uv+dx).rgb+texture2D(tDiffuse,uv-dx).rgb;
        flare+=min(max(c-vec3(2.86),vec3(0.)),vec3(6.))*(1.-j);
      }
      color+=uGrade.y*flare*vec3(.0035,.008,.015);
    }
    color*=uGrade.x*(1.-.35*smoothstep(.048,.49,r2));
    // Keep the blacks neutral. Ease the clipped blue channel of hot gas
    // towards cyan while retaining warm highlights on copper.
    vec3 grey=vec3(dot(color,vec3(.2126,.7152,.0722)));
    color=mix(grey,color,1.041)+vec3(.00045,.00085,.0015);
    color+=vec3(.018,.026,0.)*min(1.,max(0.,color.b-color.r-.3));
  }
  color=ACESFilmicToneMapping(max(color,vec3(0.)));
  if(studio) {
    color=mix(color,color*color*(3.-2.*color),.132);
    color=pow(max(color,vec3(0.)),vec3(1.024,1.012,1.005));
  }
  color=sRGBTransferOETF(vec4(color,1.)).rgb;
  if(studio) {
    float grain=hash(gl_FragCoord.xy+fract(uOptics.x*vec2(1.73,2.41))*149.)-.5;
    color+=grain*uGrade.z*.0082;
  }
  gl_FragColor=vec4(clamp(color,vec3(.006,.009,.014),vec3(1.)),1.);
}
`;class An extends Gt{constructor(n,e){super(),this.camera=n,this.contact=e,this.p=new fe,this.q=new fe,this.material.fragmentShader=Fn,Object.assign(this.uniforms,{uResolution:{value:new Q},uOptics:{value:new Ne},uPlumeAxis:{value:new Ne},uPlumeScale:{value:new Q},uFocus:{value:new Ne},uGrade:{value:new fe},tDepth:{value:null}})}update(n,e,t,l){const o=this.uniforms,r=this.camera,s=n.lens,c=this.p.set(0,0,0).applyMatrix4(e.skirt.matrixWorld).applyMatrix4(r.matrixWorldInverse),a=this.q.set(0,-1,0).applyMatrix4(e.skirt.matrixWorld).applyMatrix4(r.matrixWorldInverse),u=c.z>=-.05,d=r.projectionMatrix.elements[5]*.5/Math.max(.05,-c.z),f=Math.min(12,Math.max(.04,-c.z*.7/Math.max(.001,a.z-c.z)));a.lerpVectors(c,a,f);const p=r.projectionMatrix.elements[5]*.5/Math.max(.05,-a.z);c.applyMatrix4(r.projectionMatrix),a.applyMatrix4(r.projectionMatrix),o.uPlumeAxis.value.set(c.x,c.y,a.x,a.y).multiplyScalar(.5).addScalar(.5),o.uPlumeScale.value.set(d*1.23,p*(1.38+.337*f*n.expansion)),o.uResolution.value.set(t,l),o.uOptics.value.set(n.clock,n.mode,u?0:n.power+n.flash*.85,n.flash),o.uGrade.value.set(s?.exposure??1,s?.glare??0,s?.grain??.64),o.uFocus.value.set(r.near,r.far,s?.focus??1,s?.aperture??0)}render(n,e,t,l,o){const r=this.uniforms.uFocus.value;this.uniforms.tDepth.value=r.w>0&&this.contact.enabled?this.contact.uniforms.tDepth.value:null,this.uniforms.tDepth.value||(r.w=0),super.render(n,e,t,l,o)}}const ge=["Studio PBR","Thermal IR","CFD Flow","Blueprint"],xe=["Hero 3/4","Cutaway Core","Mach Plume","Turbopumps","Nozzle Throat","Cinema Orbit"],rt={throttle:[0,110],altitude:[0,80],cutaway:[0,100],explode:[0,100],gimbalX:[-12,12],gimbalY:[-12,12]},Tn={throttle:85,altitude:0,cutaway:0,explode:0,gimbalX:0,gimbalY:0,tvcSweep:!1,slowRotors:!1,mode:1,env:"stand",preset:xe[0],hudVisible:!0,collapsed:!1,paused:!1,time:0,sequence:"running"},Ce=i=>String(i).toLowerCase().replace(/[^a-z0-9]/g,"");function jn(i){if(ge[Number(i)-1])return Number(i);const n=Ce(i);return 1+Math.max(0,ge.findIndex((e,t)=>Ce(e)===n||[["studio","pbr"],["thermal","ir"],["cfd","flow"],["cad","cadblueprint"]][t].includes(n)))}function Dn(i){const n=Ce(i);return xe.find((e,t)=>Ce(e)===n||[["hero","34"],["core","cutaway"],["mach","plume"],["pump","pumps"],["throat","nozzle"],["orbit","cinema"]][t].includes(n))??xe[0]}const pe=(i,n=0,e=1)=>Math.min(e,Math.max(n,i));function U(i,n,e){const t=pe((e-i)/(n-i));return t*t*(3-2*t)}function Ln(i,n){for(const[e,[t,l]]of Object.entries(rt))Number.isFinite(n[e])&&(i[e]=pe(n[e],t,l));"mode"in n&&(i.mode=jn(n.mode)),"preset"in n&&(i.preset=Dn(n.preset)),"env"in n&&(i.env=Ce(n.env).includes("studio")?"studio":"stand"),Number.isFinite(n.time)&&(i.time=Math.max(0,n.time));for(const e of["hudVisible","collapsed","paused","tvcSweep","slowRotors"])e in n&&(i[e]=!!n[e]);return["running","ignition","shutdown","idle"].includes(n.sequence)&&(i.sequence=n.sequence),"running"in n&&(i.sequence=n.running?"running":"idle"),i}function ze(i,n,e){const t=pe((e-i)/(n-i));return(n-i)*t*t*t*(1-.5*t)+Math.max(0,e-n)}function et(i){return i.throttle>0&&(i.sequence==="running"||i.sequence==="ignition")}function Se(i){const n=i.time,e=i.throttle/100,t=e>0&&i.sequence==="ignition",l=e>0&&i.sequence==="shutdown",o=e>0&&i.sequence==="running"?1:0,r=i.coast,s=t?U(2.38,2.89,n):l?(r?.fire??1)*(1-U(0,.72,n)):o,c=t?.56*U(.65,2.3,n)+.44*U(2.3,3.5,n):l?(r?.spin??1)*(1-U(.1,2.6,n)):o,a=t?U(2.1,3.42,n):l?(r?.heat??1)*(1-U(.07,4.25,n)):o,u=t?U(1.31,2.5,n):l?(r?.preburn??1)*(1-U(0,.85,n)):o,d=t?U(1.88,2.17,n)*(1-U(2.38,2.67,n)):l?(r?.flash??0)*(1-U(0,.23,n)):0,f=t&&n>=2.45&&n<3.43?(n-2.45)/.98:-1,p=t?U(0,.62,n)*(1-U(1.7,3.5,n)):0,v=t?.56*ze(.65,2.3,n)+.44*ze(2.3,3.5,n):l?(r?.spin??1)*(n-ze(.1,2.6,n)):o*n,w=t?ze(2.38,2.89,n):l?(r?.fire??1)*(n-ze(0,.72,n)):o*n,h=Math.min(35e3,32400*Math.sqrt(e)),b=Math.min(35e3,34800*Math.sqrt(e)),m=Math.sqrt(e)*c,x=e*s,y=n+(i.clockOrigin||0),M=i.tvcSweep,k=i.altitude,z=Math.exp(-k/7.65),S=.45*(1-z)+.55*U(0,78,k),j=M?i.sweepStart==null?1:U(0,.8,y-i.sweepStart):0,F=i.gimbalX*(1-j)+j*10.5*Math.sin(.81*y),D=i.gimbalY*(1-j)+j*10.5*Math.sin(.57*y+.79);let O=x>0?"Mainstage":"Standby";return t&&n<3.5&&(O=n<.82?"Chill-down":n<1.92?"Spin-up":n<2.47?"Ignition":"Ramp-up"),l&&n<2.6&&(O="Shutdown"),{...i,clock:y,power:x,rpm:m,fire:s,spin:c,flash:d,chill:p,wave:f,heat:a*Math.pow(e,.5),preburn:u*Math.sqrt(e),vent:pe(.3*(1-s)+.87*p+.035),gimbalX:F,gimbalY:D,ambient:z,expansion:S,phase:O,loxRPM:Math.round(h*c),ch4RPM:Math.round(b*c),loxTurns:h*v/60,ch4Turns:b*v/60,flowClock:.11*Math.sqrt(e)*v+.89*e*w,rotorScale:i.slowRotors?1/900:1,peakK:Math.round(266+3234*pe(.87*Math.sqrt(e)*a+.13*s+.32*d)),thrust:+(280*x*(1+.073*(1-z))).toFixed(1),chamber:+(350*x).toFixed(1),isp:x>0?Math.round((330+50*(1-z))*(.95+.05*pe(e))):0,mach:x>0?(3.64+.68*S)*Math.pow(x,.18):0}}const vt=Object.freeze({1:1.671,2:2.786,5:1.217,7:1.767});function lt(i){return .86-.559*U(0,.564,i)-.604*Math.pow(pe((i-.683)/.317),1.6)}const Rt=i=>1.42-1.587*U(0,.701,i)-.237*i,Vt=i=>1.32-.874*U(0,.609,i)-.43*U(.72,1,i),qn=[{letter:"R",x:0,path:"M0 11 V0 H7.5 Q10 0 10 2.6 V3.2 Q10 5.8 7.5 5.8 H.3 M5.8 5.8 L10.5 11.4"},{letter:"A",x:16,path:"M0 11.3 L5.5 0 H7 L12.5 11.3 M2.1 7.6 H10.4"},{letter:"P",x:35,path:"M0 11 V0 H7.7 Q10 0 10 2.6 V3.6 Q10 6 7.7 6 H.5"},{letter:"T",x:50,path:"M0 0 H12 M6 0 V11"},{letter:"O",x:67,path:"M3 0 H8 Q11 0 11 3 V8 Q11 11 8 11 H3 Q0 11 0 8 V3 Q0 0 3 0 Z"},{letter:"R",x:85,path:"M0 11 V0 H7.5 Q10 0 10 2.6 V3.2 Q10 5.8 7.5 5.8 H.3 M5.8 5.8 L10.5 11.4"},{letter:"3",x:106,path:"M0 .4 H10 L5.2 5.2 H7.6 Q10.3 5.2 10.3 8 Q10.3 11 7.6 11 H0"}];function En(){const i=document.createElement("canvas");i.width=1024,i.height=128;const n=i.getContext("2d");n.fillStyle="black",n.fillRect(0,0,1024,128),n.scale(8,8),n.lineWidth=1.97,n.lineJoin="round",n.strokeStyle="white",n.translate(6,2.5);for(const{path:t,x:l}of qn)n.save(),n.translate(l,0),n.stroke(new Path2D(t)),n.restore();const e=new en(i);return e.anisotropy=4,e}function Rn(i,n,e,t){const l=new ve,o=new ae(l,null);o.name="Duct cross sections",o.frustumCulled=!1,o.renderOrder=1,i.add(o),n.register(o,"ductFace",0);const r=t===3,s=r?1:2,c=[];for(const p of e){const{radialSegments:v,tubularSegments:w}=p.parameters,h=p.attributes.position.array,b=[];for(let y=0;y<(w+1)*v;y++){const M=y%v,k=(y+Math.floor(y/v))*3;b.push([h[k],h[k+1],h[k+2],Math.cos(M*2*Math.PI/v),Math.sin(M*2*Math.PI/v)])}let m=1/0,x=-1/0;for(let y=0;y<=w;y++){const M=y*v;let k=1/0,z=-1/0;for(let S=0;S<v;S++)k=Math.min(k,b[M+S][s]),z=Math.max(z,b[M+S][s]);y&&c.push([Math.min(k,m),Math.max(z,x),b,v,M-v]),m=k,x=z}}let a=-1;const u=[];function d(p,v,w){if(p[s]<w==v[s]<w)return;const h=(w-p[s])/(v[s]-p[s]);u.push(p.map((b,m)=>b+(v[m]-b)*h))}function f(p){const v=Math.max(384,2**Math.ceil(Math.log2(p)));l.dispose(),l.setAttribute("position",new _e(new Float32Array(3*v),3).setUsage(dt)),l.setAttribute("normal",new _e(new Float32Array(3*v),3)),l.setAttribute("uv",new _e(new Float32Array(2*v),2).setUsage(dt));for(let w=0;w<v;w++)l.attributes.normal.array[w*3+s]=1}return f(384),p=>{if(a===p)return;if(a=p,p<=0){o.visible=!1;return}const v=r?lt(p):t===6?Vt(p):Rt(p),w=[],h=r?2:1;for(const[x,y,M,k,z]of c){if(v<x||v>=y)continue;u.length=0;for(let D=0;D<k;D++){const O=z+D,H=z+(D+1)%k;d(M[O],M[H],v),d(M[O+k],M[H+k],v),d(M[O],M[O+k],v)}if(u.length<3)continue;let S=0,j=0;for(const D of u)S+=D[0],j+=D[h];S/=u.length,j/=u.length;const F=D=>Math.atan2(D[h]-j,D[0]-S);u.sort((D,O)=>F(D)-F(O));for(let D=2;D<u.length;D++)w.push(u[0],u[D-1],u[D])}o.visible=w.length>0,w.length>l.attributes.position.count&&f(w.length);const{position:b,uv:m}=l.attributes;for(let x=0;x<w.length;x++){const[y,M,k,z,S]=w[x];b.setXYZ(x,y,M+(r?.0016:0),k+(r?0:.0016)),m.setXY(x,z,S)}b.needsUpdate=m.needsUpdate=!0,l.setDrawRange(0,w.length)}}const V=Math.PI*2,Nt=new fe(0,1,0),g=(i=0,n=0,e=0)=>new fe(i,n,e),J=i=>Array.isArray(i)?g(...i):i.clone(),C=(i,n,e=0)=>g(i*Math.sin(n),e,i*Math.cos(n)),ee=i=>new Tt().setFromUnitVectors(Nt,J(i).normalize()),se=(i,n,e=g(1,1,1))=>new Ct().compose(J(i),n,e),E=(i=0,n=0,e=0)=>new Tt().setFromEuler(new on(i,n,e));function be(i=1){return()=>(i=Math.imul(i,1664525)+1013904223>>>0)/4294967296}function $e(i,n,e,t){const l=new ve;return l.setAttribute("position",new de(i,3)),l.setAttribute("uv",new de(n,2)),l.setIndex(e),t?l.setAttribute("normal",new de(t,3)):l.computeVertexNormals(),l}function gt(i,n=64){const e=[],t=[],l=[],o=[];let r=0;const s=i.map(([a,u],d)=>{const[f,p]=i[(d+1)%i.length],v=Math.hypot(p-u,f-a),w=r;return r+=v,{r:a,y:u,v:w,n:new Q(p-u,a-f).normalize(),l:v}});function c(a,u){const d=s[(a+s.length-1)%s.length].n,f=s[a%s.length].n;return d.dot(f)<.64?u?d:f:d.clone().add(f).normalize()}for(let a=0;a<s.length;a++){const u=s[a],d=s[(a+1)%s.length];if(u.l<1e-7)continue;const f=c(a,0),p=c(a+1,1),v=e.length/3;for(let w=0;w<=n;w++){const h=w/n,b=Math.sin(V*h),m=Math.cos(V*h);e.push(b*u.r,u.y,m*u.r,b*d.r,d.y,m*d.r),o.push(b*f.x,f.y,m*f.x,b*p.x,p.y,m*p.x),t.push(h,u.v/r,h,(u.v+u.l)/r);const x=v+w*2;w<n&&l.push(x,x+2,x+1,x+1,x+2,x+3)}}return $e(e,t,l,o)}function Vn(i){const n=i.map(o=>new Q(...o)),e=sn.triangulateShape(n,[]),t=[],l=[];for(const[o,r]of i)t.push(0,r,o),l.push(o*2,r*2);return $e(t,l,e.flat())}function xt(i){if(i.length===1)return i[0];for(const e of i)if(!e.index){const t=e.attributes.position.count,l=t>65535?new Uint32Array(t):new Uint16Array(t);for(let o=0;o<t;o++)l[o]=o;e.setIndex(new _e(l,1))}const n=Xt(i,!1);for(const e of i)e.dispose();return n}function Nn(i,n){for(let e=1;e<i.length;e++)n.push(...J(i[e-1]).toArray(),...J(i[e]).toArray())}function Fe(i,n,e=72,t=0,l=0){return Array.from({length:e+1},(o,r)=>C(i,r/e*V,n).add(g(t,0,l)))}function _n(i,n,e,t=.01,l=0){const o=i,r=n,s=e/2,c=Math.min(t,s*.74,(o-r)*.42);return[[o-c,l-s],[o,l-s+c],[o,l+s-c],[o-c,l+s],[r+c,l+s],[r,l+s-c],[r,l-s+c],[r+c,l-s]]}function Ae(i,n="centripetal"){return new an(i.map(J),!1,n)}function Bn(i,n,e=14,t){const l=Array.isArray(i)?Ae(i):i;return new jt(l,t||Math.max(12,l.points.length*5),n,e,!1)}class I{constructor(n,e,t,l=0){this.group=new ne,this.group.name=t,n.add(this.group),this.surface=e,this.cut=l,this.bags=new Map,this.caps=new Map,this.lines=new Map,this.repeats=new Map}add(n,e,t=this.cut){const l=n+"|"+t;return this.bags.has(l)||this.bags.set(l,[]),this.bags.get(l).push(e),e}line(n,e=this.cut){this.lines.has(e)||this.lines.set(e,[]),Nn(n,this.lines.get(e))}lathe(n,e,{n:t=72,cut:l=this.cut,cap:o=!0,trace:r=!1,face:s="section"}={}){const c=this.add(n,gt(e,t),l);if(o&&[1,2,5,7].includes(l)){const a=s+"|"+l;this.caps.has(a)||this.caps.set(a,[]),this.caps.get(a).push(Vn(e))}if(r)for(let a=0;a<8;a++){const u=a*V/8;this.line(e.map(([d,f])=>C(d+.0015,u,f)),l)}return c}band(n,e,t,l,o,r=.008,s=64,c=this.cut,a=!0){const u=this.lathe(n,_n(t,l,o,r,e),{n:s,cut:c});return a&&(this.line(Fe(t+8e-4,e+o*.36,s),c),o>.06&&this.line(Fe(t+8e-4,e-o*.36,s),c)),u}torus(n,e,t,l,o=Nt,r=this.cut,s=56,c=8){const a=new Ft(e,t,c,s).rotateX(-Math.PI/2);return a.applyMatrix4(se(l,ee(o))),this.add(n,a,r)}cyl(n,e,t,l,o=l,r=16,s=this.cut){const c=J(e),a=J(t),u=a.clone().sub(c),d=new Ie(o,l,u.length(),r);return d.applyMatrix4(se(c.lerp(a,.5),ee(u))),this.add(n,d,s)}ball(n,e,t,l=[1,1,1],o=this.cut,r=18){return this.add(n,new tn(t,r,Math.ceil(r*.66)).scale(...l).translate(...J(e).toArray()),o)}box(n,e,t,l=E(),o=0,r=this.cut){const s=o?new Kt(...t,1,o):new he(...t);return this.add(n,s.applyMatrix4(se(e,l)),r)}pipe(n,e,t,l={}){const o=Array.isArray(e)?Ae(e):e,r=l.cut??this.cut,s=Bn(o,t,l.sides??(t>.08?24:t>.025?12:8),l.steps);if(this.add(n,s,r),l.trace??t>.038){const c=s.getAttribute("position"),a=s.parameters.radialSegments+1;for(let u=0;u<4;u++){const d=[];for(let f=Math.floor(u*(a-1)/4);f<c.count;f+=a)d.push(g().fromBufferAttribute(c,f));this.line(d,r)}}if(l.clamps)for(const c of l.clamps){const a=o.getPointAt(c),u=o.getTangentAt(c);this.fit(l.metal||"silver",a,u,t*1.15,t*.45,r),this.fit("joint",a,u,t*1.17,t*.115,r)}if(l.bellows)for(const[c,a,u=10]of l.bellows){const d=o.getLength()*(a-c)/u;for(let f=0;f<=u;f++){const p=c+(a-c)*f/u,v=o.getPointAt(p),w=o.getTangentAt(p);f===0||f===u?this.fit("steel",v,w,t*1.29,d*1.22,r):this.torus("silver",t*1.04,Math.min(d*.38,t*.13),v,w,r,32,8)}}return o}instances(n,e,t,l,o=this.cut){const r=n+"|"+o+"|"+e;this.repeats.has(r)||this.repeats.set(r,{style:n,cut:o,geom:t(),matrices:[]}),this.repeats.get(r).matrices.push(l)}fit(n,e,t,l,o,r=this.cut,s=20){const c=se(e,ee(t),g(l,o,l));this.instances(n,"fitting"+s,()=>new Ie(1,1,1,s),c,r)}bolt(n,e,t=.028,l=this.cut,o="silver",r=!0){const s=J(n),c=J(e).normalize();this.fit("joint",s.clone().addScaledVector(c,t*.11),c,t*1.28,t*.24,l,12),this.instances(o,"chamfered hex",()=>{const a=gt([[.91,-.42],[1,-.31],[1,.297],[.873,.42],[.415,.42],[.31,.336],[.31,.241],[.004,.241],[.004,-.42]],6).toNonIndexed();return a.computeVertexNormals(),a},se(s.clone().addScaledVector(c,t*.6),ee(c),g(t,t,t)),l),r&&this.fit("titanium",s.clone().addScaledVector(c,t*1.125),c,t*.52,t*.265,l,10)}bolts(n,e,t,l=.024,o=this.cut,r=1,s=0){for(let c=0;c<t;c++)this.bolt(C(e,V*c/t+s,n),[0,r,0],l,o)}flange(n,e,t,l=.075,o=24,r=this.cut,s=.024){const c=t-e;this.band("titanium",n,t-.01,e,l,.008,64,r);for(const a of[-1,1])this.band("steel",n+a*l*.266,t,e+.012,l*.398,.007,72,r),this.bolts(n+a*l*.468,t-c*.36,o,s,r,a)}finish(){const n=(e,t,l)=>{e.name=this.group.name+" · "+t,this.group.add(e),this.surface.register(e,t,l)};if(this.surface.sections)for(const e of[3,4,6]){const t=[];for(const[l,o]of this.bags)if(l.endsWith("|"+e))for(const r of o)r.type==="TubeGeometry"&&t.push(r);t.length&&this.surface.sections.push(Rn(this.group,this.surface,t,e))}for(const[e,t]of this.bags){const[l,o]=e.split("|");n(new ae(xt(t),null),l,+o)}for(const{style:e,cut:t,geom:l,matrices:o}of this.repeats.values()){const r=new nn(l,null,o.length);o.forEach((s,c)=>r.setMatrixAt(c,s)),n(r,e,t)}for(const[e,t]of this.caps){const[l,o]=e.split("|"),r=xt(t);for(const s of[-1,1]){const c=new ae(r,null);n(c,l,0),this.surface.flaps.push({mesh:c,cut:+o,sign:s})}}for(const[e,t]of this.lines){const l=new ve;l.setAttribute("position",new de(t,3));const o=new At(l,this.surface.lineMaterial(e));o.renderOrder=3,o.visible=!1,this.group.add(o),this.surface.lines.push(o)}return this.repeats.clear(),this.bags.clear(),this.caps.clear(),this.lines.clear(),this.group}}const ct=`// The two half-planes are attached to each rotating and translating assembly.
uniform float uCut;
uniform float uSection;
uniform float uExplode;
uniform vec3 uPlanes;
uniform vec4 uAngles;
float sectionDistance(vec3 p) {
  // Looking down from the roof, open a sightline through the stationary
  // header to the moving gimbal. This never clips the engine itself.
  if(uSection == 8.) {
    vec3 sight=cameraPosition-vec3(0.,1.8,0.);
    float overhead=smoothstep(.34,.72,sight.y/max(.0001,length(sight)));
    return length(p.xz)+.01-3.98*overhead;
  }
  if(uSection < .5 || uCut <= 0.) return 100.;
  if(uSection == 3.) return uPlanes.x - p.y;
  if(uSection == 4.) return uPlanes.y - p.z;
  if(uSection == 6.) return uPlanes.z - p.z;
  float a = uAngles.x;
  if(uSection == 2.) a = uAngles.y;
  if(uSection == 5.) a = uAngles.z;
  if(uSection == 7.) a = uAngles.w;
  return abs(p.x)*cos(a) - p.z*sin(a);
}
`,_t=`// Log-biased ramp resolves the cryogenic and hot sides on one scale.
vec3 iron(float k) {
  float t = clamp(log2(max(1.,k/90.))/5.276,0.,1.);
  vec3 a=mix(vec3(.006,.004,.052),vec3(.065,.016,.37),smoothstep(.0,.29,t));
  a=mix(a,vec3(.55,.007,.25),smoothstep(.27,.5,t));
  a=mix(a,vec3(1.14,.066,.026),smoothstep(.49,.69,t));
  a=mix(a,vec3(1.82,.45,.025),smoothstep(.67,.81,t));
  a=mix(a,vec3(2.4,1.47,.22),smoothstep(.8,.93,t));
  return mix(a,vec3(3.4,3.1,2.35),smoothstep(.92,1.,t));
}
`,In=`float hash31(vec3 p) {
  p=fract(p*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float frostNoise(vec3 p) {
  vec3 f=fract(p),i=floor(p);
  f=f*f*(3.-2.*f);
  return mix(mix(mix(hash31(i),hash31(i+vec3(1,0,0)),f.x),
    mix(hash31(i+vec3(0,1,0)),hash31(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(hash31(i+vec3(0,0,1)),hash31(i+vec3(1,0,1)),f.x),
    mix(hash31(i+vec3(0,1,1)),hash31(i+vec3(1,1,1)),f.x),f.y),f.z);
}
uniform sampler2D uBrand;
float engraving(vec3 p) {
  float s=atan(p.x,p.z)-.0872665;
  vec2 uv=vec2(s/.136,(p.y-.27)/.0208)+.5;
  return texture2D(uBrand,uv).r;
}
uniform float uTime;
uniform float uFrost;
uniform float uHeat;
uniform float uSpin;
uniform float uIgn;
uniform vec2 uZone;
uniform float uKind;
uniform float uMode;
varying vec3 vPart;
varying vec2 vTex;

// Weld lands coincide with the swept seams on the outer shell.
float weldDistance(float y){
  vec4 a=abs(y-vec4(.13,.385,.786,1.05));
  vec4 b=abs(y-vec4(1.29,1.465,1.596,1.695));
  vec4 w=min(a,b);
  return min(min(w.x,w.y),min(w.z,w.w));
}
vec3 tint(vec3 c, vec3 p) {
  float t = p.y + .023*sin(17.*p.x+12.*p.z)+.008*sin(51.*p.z+19.*p.x);
  t+=.033*(frostNoise(p*11.)-.5);
  float burn=max(exp(-abs(t-.107)*6.12), exp(-abs(t-1.58)*4.92));
  vec3 oxide=mix(vec3(1.38,.74,.27),vec3(.85,.318,.548),smoothstep(.19,.6,burn));
  oxide=mix(oxide,vec3(.195,.519,1.32),smoothstep(.45,.8,burn));
  oxide=mix(oxide,vec3(.62,.65,.71),smoothstep(.77,.99,burn));
  return c*mix(vec3(1.),oxide,smoothstep(.037,.239,burn)*.907);
}
float rime(vec3 p) {
  // Two skewed grain scales for the crystal crust. Average the finer
  // grain as it falls below one sample to keep travelling shots stable.
  vec3 v=mat3(.36,.48,-.8,-.8,.60,0.,.48,.64,.60)*p;
  vec3 q=v*693.;
  float footprint=length(fwidth(q));
  float coarse=frostNoise(q*.37);
  float fine=frostNoise(q.zyx*2.09+3.1*coarse);
  float specks=frostNoise(q*1.127+vec3(fine,.78*coarse,.2));
  float crystals=.35*coarse+.47*specks+.18*fine;
  return mix(crystals,.5,smoothstep(.37,2.9,footprint));
}
float frost(vec3 p) {
  vec3 w=p*5.2;
  float n=.57*frostNoise(w+vec3(0.,.03*uTime,0.))+.27*frostNoise(w*5.)+.16*frostNoise(w*22.);
  return smoothstep(.4,.855,n-.035+.271*uFrost);
}
`,On={steel:[9015708,.898,.318,241,256],silver:[13685715,.909,.247,251,219],titanium:[4870494,.865,.308,257,342],forged:[3160130,.71,.46,254,315],joint:[1646119,.59,.53,283,350],gold:[13866577,.82,.32,273,490],bronze:[11758656,.8,.29,271,660],copper:[14124115,.89,.31,260,790],cobalt:[1332351,.73,.28,128,190],orange:[12272155,.56,.29,155,224],bell:[8422281,.918,.333,235,1260,1],liner:[10316105,.73,.38,254,2650,2],cryo:[10993362,.86,.33,105,91,3],section:[14923386,.73,.35,275,665,4],hot:[9735302,.9,.341,285,860,5],oxygen:[3299930,.64,.28,94,3090,6],fuel:[7820361,.67,.32,125,3170,7],injector:[12103592,.87,.31,190,1260,8],blade:[14148324,.86,.24,234,960,9],eye:[3490127,.82,.29,240,510,9],channel:[14062161,.86,.28,127,362,10],methane:[9865335,.87,.345,142,118],shoulder:[7366750,.85,.34,232,1010,5],ductFace:[6637107,.79,.35,196,607,11],engraving:[5396837,.89,.315,234,482,12],industrial:[3160390,.64,.53,291,300],black:[1514789,.5,.56,291,300],yellow:[9855004,.55,.46,291,300]};function Un(){const i=be(481),n=512,e=new Uint8Array(n*n*4),t=new Uint8Array(n*n*4);let l=0;for(let o=0;o<n;o++){const r=i()-.5;for(let s=0;s<n;s++){const c=(s+n*o)*4,a=i()-.5;i()<.004&&(l=i()-.5),l*=.926;const u=r*.72+a*.54+l*.83,d=Math.min(255,210+u*66);t.set([d,d,d,255],c),e.set([128+a*8,128+u*33,251,255],c)}}return[e,t].map(o=>{const r=new Pe(o,n,n);return r.wrapS=r.wrapT=at,r.magFilter=it,r.minFilter=Dt,r.repeat.set(3,2),r.generateMipmaps=!0,r.anisotropy=4,r.needsUpdate=!0,r})}const Bt=`
  vec4 pv = vec4(position,1.);
  #ifdef USE_INSTANCING
    pv = instanceMatrix*pv;
  #endif
  vPart = pv.xyz;
`;function Hn(i,n){Object.assign(i.uniforms,n),i.vertexShader=`varying vec3 vPart; varying vec2 vTex;
`+i.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
`+Bt+" vTex = uv;"),i.fragmentShader=ct+_t+In+i.fragmentShader.replace("#include <clipping_planes_fragment>",`
      float cutDistance = sectionDistance(vPart);
      if (cutDistance < 0.) discard;
    `).replace("#include <roughnessmap_fragment>",`
      #include <roughnessmap_fragment>
      #include <metalnessmap_fragment>
      if(uKind==1.) {
        diffuseColor.rgb=tint(diffuseColor.rgb,vPart);
        float spacing=vTex.x*192.;
        float filterWidth=smoothstep(.32,.837,fwidth(spacing));
        float ribs=mix(pow(abs(cos(spacing*3.14159265)),12.),.213,filterWidth);
        diffuseColor.rgb *= 1.-.52*ribs;
        roughnessFactor+=.075*ribs;
      }
      if(uKind==1.||uKind==5.||uKind==0.){
        float grain=frostNoise(vPart*9.33);
        float grind=frostNoise(vPart*vec3(22.,148.,22.));
        float patina=grain*.142+grind*.171;
        // A filtered lathe finish. Fade tiny parallel marks before they
        // alias to stripes when the camera pulls out.
        float turn=vPart.y*2080.+grain*4.;
        float marks=sin(turn)*(1.-smoothstep(1.4,3.9,fwidth(turn)));
        roughnessFactor+=marks*.022;
        if(uKind==1.){
          float weld=weldDistance(vPart.y);
          float crown=exp2(-weld*weld*6300.);
          float bead=.5+.5*sin(vTex.x*1395.+weld*149.);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.59,.717,.983),crown*.64);
          roughnessFactor+=crown*(.032-.084*bead);
          diffuseColor.rgb*=1.+marks*.073;
        }
        roughnessFactor+=patina-.164;
        diffuseColor.rgb*=.826+patina;
      }
      if(uKind==12.){
        float mark=engraving(vPart);
        float tick=sin(vPart.y*4060.)*(1.-smoothstep(1.,3.,fwidth(vPart.y)*4060.));
        float finish= .04*tick+.13*(frostNoise(vPart*vec3(30.,431.,30.))-.5);
        roughnessFactor=mix(roughnessFactor+finish+.07,.61,mark);
        metalnessFactor=mix(metalnessFactor,.27,mark);
        diffuseColor.rgb=mix(diffuseColor.rgb*(1.+finish),vec3(.86,.874,.879),mark);
      }
      if(uKind==1.&&uFrost>.065){
        float ice=frost(vPart);
        float crystal=rime(vPart);
        ice*=smoothstep(.09,.86,uFrost)*(.121+.332*crystal)*(.5+.47*smoothstep(.07,.48,vPart.y));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.84,.95)*(.67+.45*crystal),ice);
        roughnessFactor=mix(roughnessFactor,.67,ice);
        metalnessFactor*=1.-ice*.74;
      }
      if(uKind==3.) {
        float ice=frost(vPart);
        float flakes=rime(vPart);
        ice=clamp(ice*(.75+.42*flakes)+.13*smoothstep(.64,.94,flakes)*uFrost,0.,1.);
        diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.65,.8,.89),ice*.87);
        roughnessFactor=mix(roughnessFactor,.62+.23*flakes,ice);
        metalnessFactor*=1.-ice*.86;
      }
    `.replace("#include <metalnessmap_fragment>","__METALNESS__")).replace("#include <metalnessmap_fragment>","").replace("__METALNESS__","#include <metalnessmap_fragment>").replace("#include <lights_physical_fragment>",`
      // Smoothly worn arrises catch more specular light than brushed flats.
      // Estimate the change in normal per unit length to avoid a screen-space outline.
      float scale=max(.0001,length(fwidth(vPart)));
      float arris=smoothstep(6.,36.,length(fwidth(nonPerturbedNormal))/scale);
      roughnessFactor=mix(clamp(roughnessFactor,.156,.96),.21,arris*.39*metalnessFactor);
      diffuseColor.rgb*=1.+.114*arris;
      #ifdef USE_ANISOTROPY
        // UV lengths are unequal on turned and swept metal. GGX requires an
        // orthonormal shading frame even on the annular faces and weld caps.
        vec3 T=tbn[0]-normal*dot(normal,tbn[0]);
        if(dot(T,T)<.000001)T=cross(normal,abs(normal.y)<.92?vec3(0,1,0):vec3(1,0,0));
        tbn[0]=normalize(T);
        tbn[1]=cross(normal,tbn[0]);
      #endif
      #include <lights_physical_fragment>
    `).replace("#include <opaque_fragment>",`
      // Roll off very small direct-light glints before they reach bloom.
      float hottest=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      if(hottest>3.)outgoingLight*=(3.+5.*(1.-exp((3.-hottest)*.2)))/hottest;
      float y = vPart.y;
      float hot = uHeat;
      float radial = vTex.x*6.2831853;
      float shimmer = .93+.095*sin(35.*y+uTime*14.+sin(radial*9.))+.051*cos(97.*y-uTime*9.);
      float throat = exp(-abs(y-1.6)*1.8);
      if (uKind==12.) {
        float mask=engraving(vPart);
        outgoingLight+=mask*(vec3(.186,.212,.251)+.075*outgoingLight);
        outgoingLight*=1.-.37*max(0.,engraving(vPart+vec3(0.,.00046,0.))-mask);
      }
      if (uKind==2.) {
        hot *= min(1.,.11+.78*smoothstep(.02,1.69,y)+.64*throat);
        vec3 heated = mix(vec3(.75,.023,.001),vec3(2.24,.29,.026),smoothstep(.38,1.15,hot));
        heated+=vec3(1.45,1.13,.657)*throat*hot;
        float burn= .39+.43*frostNoise(vPart*vec3(7.4,13.,7.4)+vec3(0.,uTime*.78,0.));
        outgoingLight*=.63;
        float waviness=frostNoise(vPart*vec3(16.,4.2,16.)+vec3(0.,uTime*.45,0.));
        heated*=.56+.72*waviness;
        heated.gb*=.49+.57*throat+.42*waviness;
        outgoingLight += heated*hot*burn*shimmer*(.76+.24*cos(192.*radial));
        outgoingLight += vec3(.009,1.18,.187)*uIgn;
      }
      if(uKind==1.) {
        hot*=.41+.47*throat+.29*(1.-smoothstep(0.,.32,y));
        float oxideGlow=exp(-max(0.,y)*7.3);
        outgoingLight+=oxideGlow*(vec3(.091,.067,.354)*uHeat+vec3(.004,.484,.107)*uIgn);
      }
      if(uKind==4.) {
        float phase=(vTex.x+vTex.y)*517.;
        float mills=sin(phase)*(1.-smoothstep(1.1,3.,fwidth(phase)));
        float glint=.72+.28*dot(normal,normalize(vec3(-.25,.48,.73)));
        float polish=frostNoise(vPart*vec3(32.,94.,32.));
        float scratch=frostNoise(vPart*vec3(227.,141.,227.));
        float anneal=.51+.33*sin(y*41.+polish*.63)+.16*cos(y*109.);
        vec3 alloy=mix(vec3(.896,.357,.087),vec3(.984,.711,.32),anneal);
        float edge=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.);
        outgoingLight=outgoingLight*.66+alloy*(.34+.045*mills+.13*polish+.075*scratch+.58*edge)*glint;
      }
      if (uKind==6.||uKind==7.) {
        hot=uSpin;
        float swirl=radial*7.+12.*y+uTime*5.;
        float vortex=frostNoise(vPart*vec3(28.,12.,28.)+vec3(.63*sin(swirl),uTime*.86,.43*cos(swirl)));
        float nozzle=abs(sin(37.*radial+2.9*y+.61*vortex));
        vec3 flame=mix(uKind==6.?vec3(.001,.332,.372):vec3(.115,.014,.346),
                       uKind==6.?vec3(.11,1.921,.92):vec3(2.36,.461,.084),
                       smoothstep(.18,.92,vortex+.22*y+.061*nozzle));
        outgoingLight+=uSpin*shimmer*flame*(.61+.71*vortex+.319*nozzle);
      }
      if (uKind==8.) outgoingLight+=uHeat*vec3(.45,.093,.04);
      if (uKind==10.) outgoingLight += vec3(.233,.067,.008)*(.57+.396*cos(vTex.x*6.283));
      if(uKind==11.){
        float ring=smoothstep(.789,.84,length(vTex));
        float radius=length(vTex);
        float angle=atan(vTex.x,vTex.y);
        float roll=.62+.33*cos(angle-.7);
        vec3 recess=vec3(.068,.099,.156)*(.082+pow(radius,6.)*6.3*roll);
        recess+=vec3(.20,.32,.44)*smoothstep(.67,.694,radius)*roll;
        float lathe=.86+.12*sin(215.*length(vTex));
        float wear=1.-.29*smoothstep(.922,.948,radius)*(1.-smoothstep(.967,.985,radius));
        outgoingLight=mix(recess,(vec3(.95,.442,.124)*roll+.56*outgoingLight)*lathe*wear,ring);
      }
      if (cutDistance<.005 && uSection>0. && uSection<8.) {
        outgoingLight += vec3(.89,.41,.139)*(1.-smoothstep(.0007,.004,cutDistance));
      }
      if (uMode == 2.) {
        float nDotV=abs(dot(normal,normalize(vViewPosition)));
        float irK=mix(uZone.x,uZone.y,clamp(hot,0.,1.));
        if (uKind==2.){
          float eddy=frostNoise(vPart*vec3(8.2,4.4,8.2)+vec3(0.,uTime*.6,0.));
          irK+=throat*uHeat*911.;
          irK*=.831+.229*eddy+.094*sin(radial*192.);
        }
        if (uKind==3.) irK+=47.*frost(vPart);
        if (uKind==5.) irK+=uHeat*123.*sin(y*6.3);
        float shading=.53+.26*nDotV+.24*normal.y-.18*normal.x;
        outgoingLight=iron(irK*(.83+.23*shading))*shading + .014*outgoingLight;
        outgoingLight+=.12*pow(max(0.,1.-nDotV),2.)*vec3(.63,.49,1.);
      }
      if(uMode==2.&&uKind==11.) {
        outgoingLight=mix(iron(143.),iron(mix(uZone.x,uZone.y,hot)),smoothstep(.74,.83,length(vTex)));
      }
      #include <opaque_fragment>
    `)}const $n=`
  varying vec3 vPart;
  varying vec3 vNormalView;
  varying vec3 vRay;
  void main(){
    ${Bt}
    vec3 n=normal;
    #ifdef USE_INSTANCING
      mat3 inst = mat3(instanceMatrix);
      n=inst*(n/vec3(dot(inst[0],inst[0]),dot(inst[1],inst[1]),dot(inst[2],inst[2])));
    #endif
    vNormalView=normalMatrix*n;
    vec4 mv=modelViewMatrix*pv;
    vRay=-mv.xyz;
    gl_Position=projectionMatrix*mv;
  }
`,Wn=ct+`
  uniform float uMode;
  uniform float uKind;
  varying vec3 vPart;
  varying vec3 vNormalView;
  varying vec3 vRay;
  void main(){
    float d = sectionDistance(vPart);
    if(d<0.)discard;
    vec3 N=normalize(vNormalView);
    float V=abs(dot(normalize(vRay),N));
    // Rounding can put an almost front-facing dot product just above one.
    // A negative base here produces a NaN that contaminates the bloom chain.
    float edge=pow(max(0.,1.-V),2.7);
    float light=dot(N,normalize(vec3(-.45,.75,.52)))*.5+.5;
    if(uMode==4.){
      vec3 c=mix(vec3(.007,.037,.093),vec3(.058,.176,.29),light);
      c+=vec3(.21,.57,.77)*edge;
      if(uKind==4.||d<.005)c=vec3(.54,.91,1.34);
      gl_FragColor=vec4(c,1.);
    }else{
      vec3 c=mix(vec3(.022,.11,.2),vec3(.15,.41,.63),light);
      float opac=.034+.176*edge+.013*light;
      if(uKind==8.||uKind==4.){
        c*=1.34; opac=.249+.21*edge;
      }
      if(uKind==9.){
        c*=.796;
        opac=.081+.174*edge;
      }
      gl_FragColor=vec4(c+edge*vec3(.33,.71,.95),opac);
    }
  }`;class Gn{constructor(){this.meshes=[],this.flaps=[],this.lines=[],this.sections=[],this.materials=new Map,this.maps=Un(),this.uniforms={uBrand:{value:En()},uAngles:{value:new Ne},uPlanes:{value:new fe}};for(const n of["uTime","uCut","uExplode","uMode","uHeat","uFrost","uSpin","uIgn"])this.uniforms[n]={value:0};this.last=1}get(n,e,t){const l=t<=2?1:t,o=[n,e,l].join("/");if(this.materials.has(o))return this.materials.get(o);const[r,s,c,a,u,d=0]=On[n],f={...this.uniforms,uKind:{value:d},uZone:{value:new Q(a,u)},uSection:{value:e}};let p;if(l===1){const v={bell:.336,engraving:.215,titanium:.283,silver:.195,steel:.21,hot:.264,blade:.31,copper:.199}[n],w=v?rn:nt;p=new w({...v?{anisotropy:v}:{},color:r,metalness:s,roughness:c*1.18,normalMap:this.maps[0],roughnessMap:this.maps[1],normalScale:new Q(.32,.381),side:pt}),p.onBeforeCompile=h=>Hn(h,f),p.customProgramCacheKey=()=>"machining"}else p=new le({uniforms:f,vertexShader:$n,fragmentShader:Wn,transparent:t===3,depthWrite:t!==3,side:t===3?ot:pt,polygonOffset:t===4,polygonOffsetFactor:1,polygonOffsetUnits:1});return p.name=o,this.materials.set(o,p),p}register(n,e,t){n.material=this.get(e,t,1),this.meshes.push({mesh:n,style:e,cut:t})}lineMaterial(n){const e="edge/"+n;return this.materials.has(e)||this.materials.set(e,new le({transparent:!0,depthWrite:!1,uniforms:{...this.uniforms,uSection:{value:n}},vertexShader:`varying vec3 vPart;
        void main(){ vPart=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          gl_Position.z-=.000017*gl_Position.w; }`,fragmentShader:ct+`
        uniform float uMode;
        varying vec3 vPart;
        void main(){
          if(sectionDistance(vPart)<0.)discard;
          gl_FragColor=uMode==4.?vec4(.34,.818,1.22,.693):vec4(.13,.58,1.,.083);
        }`})),this.materials.get(e)}update(n){const e=this.uniforms;if(e.uTime.value=n.clock,e.uCut.value=n.cutaway/100,e.uAngles.value.set(...Object.values(vt)).multiplyScalar(e.uCut.value),e.uPlanes.value.set(lt(e.uCut.value),Rt(e.uCut.value),Vt(e.uCut.value)),e.uExplode.value=n.explode/100,e.uMode.value=n.mode,e.uFrost.value=n.vent,e.uHeat.value=n.heat,e.uSpin.value=n.preburn,e.uIgn.value=n.flash,n.mode!==this.last){for(const{mesh:t,style:l,cut:o}of this.meshes)t.material=this.get(l,o,n.mode);for(const t of this.lines)t.visible=n.mode>=3;this.last=n.mode}for(const t of this.sections)t(e.uCut.value);for(const{mesh:t,cut:l,sign:o}of this.flaps)t.visible=n.cutaway>.01,t.rotation.y=o*e.uCut.value*vt[l]}}function Oe(i,n,e,t,l="steel"){const o=e.clone().normalize(),r=s=>n.clone().addScaledVector(o,t*s);return i.fit("forged",r(0),o,t*1.32,t*.83),i.fit("silver",r(.59),o,t*1.13,t*.388),i.fit(l,r(1.23),o,t,t*.895,i.cut,6),i.fit("joint",r(1.877),o,t*.776,t*.45),i.fit("steel",r(2.288),o,t*.712,t*.4),r(2.34)}function Kn(i){const n=g(-1.287,2.575,.515);i.box("forged",n,[.194,.318,.157],E(0,-.203),.029),i.box("steel",n.clone().add(g(-.019,0,.082)),[.185,.293,.029],E(0,-.203),.009);for(const o of[-1,1]){const r=n.clone().add(g(-.023,o*.072,.116)),s=Oe(i,r,g(-.23,0,.87),.044,"cobalt");i.pipe(o===1?"titanium":"bronze",[s,[-1.297,2.574+o*.105,.842],[-1.119,2.63+o*.119,.907],[-.891,2.567+o*.078,.843],[-.661,2.379+o*.09,.791]],.015,{clamps:[.087,.484,.867]});for(const c of[-1,1])i.bolt(n.clone().add(g(c*.063-.02,o*.125,.105+c*.012)),[-.2,0,.98],.012)}const e=g(-1.073,2.547,.318);i.cyl("industrial",n,e,.064),i.fit("silver",e,[1,0,-1],.091,.067);const t=g(-1.414,3.234,.701),l=Oe(i,t,g(-.865,.3,.218),.041,"cobalt");i.torus("silver",.035,.006,l,[-.865,.3,.218],4,20),i.pipe("steel",[n,[-1.431,2.648,.473],[-1.545,2.797,.47],[-1.581,3.011,.515],t],.032,{clamps:[.101,.328,.897],bellows:[[.42,.742,8]]});for(let o=0;o<2;o++){const r=o*.034;i.pipe(o?"joint":"silver",[[-.742,3.84,.018],[-.787,3.758,.329],[-.814+r,3.651,.491],[-.839+r,3.597,.554],[-1.033,3.516+r,.564],[-1.166,3.51+r,.491],[-1.255,3.392,.286]],.013,{clamps:[.083,.476,.819]})}}function Xn(i){const n=g(.45,3.457,.548),e=g(.466,3.017,.628),t=n.clone().sub(e).normalize();i.cyl("steel",n,e,.062,.068,28);for(let u=0;u<6;u++){const d=n.clone().lerp(e,u*.2);i.fit(u%5?"titanium":"silver",d,t,u%5?.073:.079,u%5?.018:.052)}const l=Oe(i,n,t,.039,"gold"),o=Oe(i,e,t.clone().negate(),.037,"gold");i.pipe("bronze",[l,[.461,3.65,.514],[.565,3.717,.375],[.669,3.725,.087]],.017,{clamps:[.193,.812]}),i.pipe("steel",[o,[.504,2.809,.7],[.653,2.699,.704],[.672,2.456,.677]],.023,{clamps:[.12,.52,.863]});for(let u=0;u<2;u++){const d=1.44+u*.046;i.pipe(u?"bronze":"titanium",[[1.23,2.991,.069],[d,2.784,.108],[d+.109,2.407,.164],[d+.047,2.17,.203],[1.283,1.988-.053*u,.267],[1.084,1.948-.053*u,.39],[.952,2.089,.535]],.019,{clamps:[.14,.35,.6,.833]})}const r=g(1.225,2.12,.347),s=g(.659,-.109,.71).normalize();i.fit("steel",r,s,.113,.163);const c=r.clone().addScaledVector(s,.086);i.torus("silver",.1,.011,c,s),i.fit("titanium",c,s,.092,.017),i.fit("orange",c.clone().addScaledVector(s,.021),s,.047,.018,i.cut,6);const a=ee(s);for(let u=0;u<10;u++)i.bolt(C(.077,V*u/10,.014).applyQuaternion(a).add(c),s,.011,i.cut,"silver",!1)}function Zn({node:i,root:n,surface:e}){const t=i("Harness",g(),g(.253,.413,1.178),n,g(.446,3.3,.58)),l=new I(t,e,"Instrumentation and auxiliary hard lines",4);Kn(l),Xn(l);for(let o=0;o<4;o++){const r=o*.022,s=[[-.378,2.789,.516],[-.315+r,2.743,.615],[-.26+r,2.589,.687],[-.218+r,2.186,.634],[-.192+r,1.997,.571],[-.114+r,1.857,.469],[.114,1.796,.464+r],[.293,1.741,.302]];l.pipe(["titanium","gold","silver","steel"][o],s,.0094,{clamps:[.086,.231,.389,.555,.786,.933]})}for(const o of[2.264,2.449]){const r=-.195-.087*(o-2.26),s=.649+.132*(o-2.26);l.box("titanium",[r,o,s],[.111,.046,.047],E(.084,0,.12),.009),l.bolt([r,o,s+.021],[0,0,1],.013)}l.finish()}const K=4.535,We=[-1,1].map(i=>({fixed:g(i*2.078,4.54,-2.078),moving:g(i*1.06,2.289,-1.06),travel:g(i*1.935,-.05,-.91)}));function bt(i,n,e){i.ball("steel",n,e,[1,1,1],0,24),i.cyl("titanium",n.clone().add(g(-e*1.48,0,0)),n.clone().add(g(e*1.48,0,0)),e*.615,e*.615,20);for(const t of[-1,1]){const l=n.clone().add(g(t*e*1.062,0,0));i.box("forged",l,[e*.373,e*2.33,e*1.824],E(),.026),i.bolt(n.clone().add(g(t*e*1.438,0,0)),[t,0,0],e*.505)}}function Qn(i,n,e){const{fixed:t,moving:l,travel:o}=We[i],r=o.clone().multiplyScalar(e),s=t.clone().add(r),c=l.clone().sub(g(0,K,0)).applyQuaternion(n);c.y+=K,c.add(r);const a=c.clone().sub(s);return{a:s,b:c,length:a.length(),quaternion:ee(a)}}function wt(i,n,e){const t=new ne;t.name="TVC ram "+(i+1),n.add(t);const l=new I(t,e,"Hydraulic cylinder, upper clevis and lines");bt(l,g(),.121),l.band("titanium",.209,.079,.001,.299),l.band("steel",.858,.112,.001,1.237,.026,48),l.band("forged",.296,.148,.092,.164,.019,48),l.band("forged",1.439,.138,.089,.137,.014,48),l.bolts(1.509,.111,10,.014);for(const a of[.436,.886,1.303])l.band("titanium",a,.122,.1,.054),l.band("gold",a,.124,.112,.016,.003);l.band("joint",1.516,.092,.038,.053,.009,48),l.band("bronze",1.543,.079,.038,.021,.005,48);for(const a of[-1,1])l.pipe(a>0?"titanium":"steel",[[a*.09,.307,.07],[a*.12,.346,.133],[a*.113,.59,.163],[a*.077,1.18,.169],[a*.09,1.371,.122],[a*.063,1.414,.066]],.015,{clamps:[.044,.44,.888]});l.finish();const o=new I(t,e,"Piston rod");o.cyl("silver",[0,0,0],[0,1,0],.049,.049,32);const r=o.finish(),s=new I(t,e,"Spherical eye");bt(s,g(),.105),s.band("steel",-.126,.068,.032,.128),s.band("joint",-.182,.081,.042,.031);const c=s.finish();return{update(a,u){const d=Qn(i,a,u);return t.position.copy(d.a),t.quaternion.copy(d.quaternion),c.position.y=d.length,r.position.y=1.472,r.scale.y=d.length-r.position.y-.093,d.length}}}function Yn({surface:i,node:n,bay:e,root:t}){const l=n("Gimbal crown",g(),g(0,1.294,0),e,g(0,K,0)),o=new I(l,i,"Thrust socket and upper trunnion");o.band("forged",4.746,.788,.281,.118,.017),o.band("steel",4.654,.638,.331,.092,.019),o.bolts(4.687,.715,28,.036,0,-1),o.bolts(4.597,.571,20,.031,0,-1),o.ball("titanium",[0,K,0],.307,[1,.849,1],0,36),o.cyl("silver",[-.447,K,0],[.447,K,0],.125,.125,32);for(const a of[-1,1])o.box("steel",[a*.351,K+.039,0],[.126,.296,.338],E(),.031),o.bolt([a*.457,K,0],[a,0,0],.084);o.finish();const r=n("Thrust spider",g(),g(0,.882,0),t,g(0,3.42,0)),s=new I(r,i,"Forged thrust frame",0);s.cyl("titanium",[0,K,-.417],[0,K,.417],.129,.129,28);for(const a of[-1,1])s.box("forged",[0,K-.087,a*.323],[.332,.391,.115],E(),.037),s.bolt([0,K,a*.423],[0,0,a],.091);s.band("forged",4.313,.383,.176,.154,.018),s.band("steel",4.216,.429,.151,.081,.011),s.bolts(4.173,.361,16,.024,4,-1),s.lathe("titanium",[[.263,3.005],[.317,3.021],[.199,3.844],[.287,4.22],[.067,4.22],[.07,2.994]],{cut:0,trace:!0});for(let a=0;a<6;a++){const u=(.5+a)*V/6,d=C(.272,u,4.187),f=C(.494,u,2.805),p=f.clone().sub(d),v=d.clone().lerp(f,.5);s.box("forged",v,[.118,p.length(),.135],ee(p),.024),s.cyl("steel",d.clone().add(C(.068,u)),f.clone().add(C(.068,u)),.022);for(const[w,h]of[[d,.067],[f,-.067]])s.fit("steel",w.clone().addScaledVector(p,h),p,.101,.116);s.cyl("titanium",C(.283,u,3.714),C(.405,u+V/6,3.07),.041)}s.band("steel",2.917,.497,.117,.126,.02),s.bolts(2.988,.442,18,.023,0);for(const[a,u]of[3.108,3.183,3.261,3.829,3.978,4.109].entries()){const d=[.313,.305,.29,.224,.259,.278][a];s.band(a%2?"steel":"titanium",u,d,.134,.037,.008)}for(const a of[-1,1]){const u=a*.074;s.pipe("bronze",[[u,2.875,.277],[u*1.455,3.15,.347],[u*1.07,3.627,.322],[u,3.973,.33],[u,4.196,.281]],.016,{clamps:[.087,.39,.72,.949]}),s.cyl("steel",[u*2.6,3.204,.239],[u*2.45,3.829,.247],.017)}s.finish();const c=new I(t,i,"Actuator anchors",4);for(const{moving:a}of We){const u=Math.sign(a.x);for(const d of[1.978,2.66]){const f=g(u*.329,d,-.366),p=a.clone().sub(f);c.box("titanium",f.clone().lerp(a,.5),[.125,p.length(),.119],ee(p),.018),c.cyl("steel",f,a,.047,.057)}c.cyl("titanium",[u*.843,2.271,-.684],a,.078,.097),c.bolt(a.clone().add(g(0,0,-.067)),[0,0,-1],.043)}return c.finish(),[wt(0,e,i),wt(1,e,i)]}const qe=[[0,1.155,-.22],[.3,1.074,-.33],[.74,.879,-.56],[1.14,.603,-.855],[1.41,.338,-1.01],[1.51,.256,-.57],[1.615,.229,0],[1.723,.259,.55],[1.94,.411,.32],[2.06,.433,0],[2.68,.433,0]];function oe(i){let n=1;for(;n<qe.length-1&&i>qe[n][0];)n++;const[e,t,l]=qe[n-1],[o,r,s]=qe[n],c=o-e,a=Math.max(0,Math.min(1,(i-e)/c));return t+(r-t)*a*a*(3-2*a)+c*a*(1-a)*(l*(1-a)-s*a)}const Xe=1.398;function Ze(i,n,e){return i.map(([t,l])=>[t+e,l]).concat(i.slice().reverse().map(([t,l])=>[t+n,l]))}function Jn(i,n,e,t){const l=[],o=[],r=[],s=Math.PI/n,c=[[-.83,0],[-.92,.46],[-.81,.87],[-.52,1],[.52,1],[.81,.87],[.92,.46],[.83,0]],a=c.length;for(let u=0;u<i.length;u++){const[d,f]=i[u];for(let p=0;p<a;p++){const[v,w]=c[p];l.push(...C(d+e+w*t,v*s,f).toArray()),o.push(p/(a-1),f);const h=u*a+p;u>0&&p>0&&r.push(h-a-1,h-a,h,h-a-1,h,h-1)}}return $e(l,o,r)}function yt(i,n,e,t){const o=t?34:52,r=Array.from({length:o+1},(c,a)=>{const u=n+(e-n)*a/o;return[oe(u),u]});i.lathe("liner",Ze(r,0,.028),{n:128,cut:1}),i.lathe("joint",Ze(r,.028,.039),{n:128,cut:1,face:"copper"});for(let c=0;c<192;c++){const a=E(0,c/192*V,0);i.instances(c%6?"channel":"bronze","conduit",()=>Jn(r,192,.039,.037),se(g(),a),7)}i.lathe("bell",Ze(r,.077,.103),{n:192,cut:2,trace:!0});for(let c=0;c<32;c++){const a=c/32*V;i.line(r.map(([u,d])=>C(u+.104,a,d)),2)}for(const c of[0,Math.floor(o/2),o]){const[a,u]=r[c];i.line(Fe(a+.104,u,128),2)}const s=t?[.13,.385,.786,1.05,1.29]:[1.465,1.596,1.695,1.916,2.036,2.228,2.36,2.48];for(const c of s){const a=oe(c)+.104;i.torus("steel",a,.009,[0,c,0],void 0,2,112);for(const u of[-1,1])i.torus("titanium",oe(c+u*.015)+.103,.004,[0,c+u*.015,0],void 0,2,112,5)}}function eo(i,n,e,t,l){const o=oe(n)+.104,r=n+e/2,s=n-e/2,c=oe(s)+.102,a=oe(r)+.102;i.lathe(n===.27?"engraving":"titanium",[[c+.005,s],[c+t,s+.009],[a+t,r-.009],[a+.006,r],[a-.004,r],[c-.004,s]],{n:112,cut:2});for(const u of[-1,1]){const d=n+u*e*.32,f=oe(d)+.102+t;i.band("silver",d,f+.006,f-.013,.011,.002,112,2,!1)}if(i.line(Fe(o+t+.003,n,128),2),l)for(let u=0;u<36;u++){const d=u*V/36,f=C(o+t,d,n);i.bolt(f,C(1,d),.014,2,"silver",!1),n===.27&&(i.fit("forged",C(o+t+.0155,d,n),C(1,d),.0048,.0018,2,6),i.torus("bronze",.0169,.00186,f,C(1,d),2,22,6))}}function to(i){i.band("steel",2.656,.505,.397,.088,.015,96,5);for(const e of[.097,.235,.369])i.band("titanium",2.655,e,e-.018,.089,.003,72,5),i.torus("bronze",e,.006,[0,2.68,0],void 0,5);i.band("bronze",2.602,.454,.002,.031,.006,96,5),i.band("joint",2.581,.427,.001,.012,.002,96,5),i.band("injector",2.555,.451,.415,.07,.009,96,5);const n=[1,6,12,18,25,31,37,43,50];for(const[e,t]of n.entries()){const l=e*.049;e>0&&i.torus("copper",l-.024,.0035,[0,2.573,0],void 0,5,84,6);for(let o=0;o<t;o++){const r=(o+e%2*.45)*V/t,s=c=>C(l,r,c);i.instances("injector","coax",()=>new Ie(.022,.018,.043,12),se(s(2.556),E()),5),i.instances("copper","swirl",()=>new Ft(.014,.0042,5,12).rotateX(-Math.PI/2),se(s(2.534),E()),5),i.fit("joint",s(2.532),[0,1,0],.01,.006,5,10),i.fit("silver",s(2.529),[0,1,0],.0043,.012,5,8)}}i.flange(2.701,.455,.613,.104,36,5,.021);for(const[e,t]of[.435,.36,.27,.19,.105].entries())i.band(e%2?"titanium":"steel",2.79+e*.039,t,t-.096,.085,.013,64,5)}function no(i){const{root:n,surface:e,node:t}=i,l=t("Bell skirt",g(),g(0,-2,0),n,g(0,Xe,0)),o=new I(l,e,"Nickel shell and cooled copper liner",2);yt(o,0,Xe,!0),o.band("forged",.025,1.29,1.156,.052,.012,128,2),o.band("silver",.043,1.306,1.246,.032,.008,128,2),o.band("titanium",.075,1.29,1.229,.033,.006,128,2),o.band("bronze",.005,1.247,1.154,.018,.004,128,1);for(let u=0;u<3;u++)o.torus(u===0?"bronze":"titanium",1.288-u*.002,.0038,[0,.095+.013*u,0],void 0,2,156);o.torus("hot",1.243,.047,[0,.119,0],void 0,2,128,14),o.torus("silver",1.275,.009,[0,.104,0],void 0,2,128);for(let u=0;u<72;u++){const d=u/72*V;o.bolt(C(1.228,d,-.006),[0,-1,0],.015,2,"steel",!1),u%6===0&&(o.box("titanium",C(1.279,d,.09),[.061,.126,.066],E(0,d,0),.011,2),o.bolt(C(1.313,d,.091),C(1,d),.016,2))}o.finish();for(const[u,d]of[.27,.545,.85,1.12,1.303].entries()){const f=t("Stiffener "+(u+1),g(),g(0,-.289+.012*u,0),n,g(oe(d)+.104,d,0)),p=new I(f,e,"Reinforcement hoop",2);eo(p,d,[.071,.054,.077,.053,.046][u],u%2?.021:.032,u%2===0),p.finish()}const r=t("Main chamber",g(),g(0,-.13,0),n,g(0,2.68,0)),s=new I(r,e,"Chamber and throat",2);yt(s,Xe,2.654,!1),s.flange(1.431,.414,.564,.088,28,2,.021),s.band("shoulder",1.612,.364,.318,.135,.018,80,2);for(let u=0;u<5;u++)s.torus("silver",.365,.008,[0,1.567+u*.023,0],void 0,2,80);s.torus("hot",.53,.072,[0,1.966,0],void 0,2,84,16),s.band("bronze",2.031,.574,.518,.061,.011,80,2),s.band("titanium",2.254,.541,.522,.345,.014,84,2);for(let u=0;u<13;u++)s.torus(u%4?"steel":"gold",.543,.009,[0,2.113+u*.024,0],void 0,2,80);for(const u of[2.08,2.45,2.535])s.band("steel",u,.572,.507,.055,.008,88,2);s.flange(2.588,.487,.607,.086,36,2,.017);for(let u=0;u<24;u++){const d=u*V/24;s.cyl("silver",C(.566,d,2.081),C(.566,d,2.471),.012,.012,8,2);for(const f of[2.099,2.438])s.fit("gold",C(.566,d,f),[0,1,0],.023,.052,2,6)}s.finish();const c=t("Injector deck",g(),g(0,.72,0),n,g(0,2.58,0)),a=new I(c,e,"Coaxial swirl injector array",5);return to(a),a.finish(),{skirt:l,chamber:r,plate:c}}const oo=["Oxygen","Methane"],ao=i=>i<0?0:1;function ut(i){const n=i<0,e=g(i*(n?1.035:1.005),n?3.073:2.812,n?.046:.173),t=E(0,i*(n?.095:.247),0).multiply(E(n?1.412:1.316)),l=n?.478:.425,o=(s,c,a)=>g(s,c,a).applyQuaternion(t).add(e),r=g(i*(n?.726:.755),n?3.817:3.614,n?-.191:-.202);return{lox:n,center:e,aim:t,r:l,point:o,pre:r}}function Mt(i,n,e,t){const l=[],o=[],r=[],s=e?8:14,c=5;function a(f,p,v){const w=f/s,h=p/c,b=n?.39+.61*w:w,m=e?(.52+.46*b)*i:i*(.212+.762*b+.055*h*(1-b)),x=e?.08*b+.183*h*(.83+.24*b):.215*b+.56*b*b+.192*h*(1-b),y=t*x+v*(e?.016:.013)/(m/i),M=e?.067*(h-.54):.013+(.034+.089*(1-b)*(1-b))*h;l.push(...C(m,y,M).toArray()),o.push(b,h)}const u=(s+1)*(c+1);for(const f of[-1,1])for(let p=0;p<=s;p++)for(let v=0;v<=c;v++){a(p,v,f);const w=l.length/3-1;if(p&&v){const h=[w-c-2,w-1,w,w,w-c-1,w-c-2];r.push(...f<0?h:h.reverse())}}const d=(f,p)=>r.push(f,p,p+u,f,p+u,f+u);for(let f=0;f<s;f++)d(f*(c+1),(f+1)*(c+1)),d((f+1)*(c+1)+c,f*(c+1)+c);for(let f=0;f<c;f++)d(f+1,f),d(s*(c+1)+f,s*(c+1)+f+1);return $e(l,o,r)}function io(i,n,e,t,l){const o=l===0,r=new I(n,i,o?"Centrifugal impeller":"Turbine disk "+l),s=o?15:32,c=t*(l===2?-1:1);for(let a=0;a<s;a++)r.instances("blade","sweep",()=>Mt(e,!1,!o,c),se(g(),E(0,V*a/s,0))),o&&r.instances("silver","splitter",()=>Mt(e,!0,!1,c),se(g(),E(0,V*(a+.5)/s,0)));return o?(r.lathe("eye",[[e,-.017],[e,.007],[e-.015,.017],[e*.27,.017],[e*.209,.087],[.04,.12],[.04,-.017]],{n:80}),r.band("silver",-.007,e*1.025,e*.94,.026,.004,88),r.band("eye",.09,.076,.038,.073,.009),r.bolts(.031,e*.73,15,.009,0,1,.33)):(r.band("eye",0,e*.58,.041,.076,.009),r.band("silver",.03,e*.49,.042,.027,.005),r.band("blade",.002,e,e*.973,.064,.004),r.bolts(.046,e*.39,12,.011)),r.finish()}function so(i,n,e,t){const l=t<0?"cobalt":"orange";i.lathe("steel",[[e*.67,-.51],[e*.84,-.449],[e*.91,-.38],[e*.91,-.048],[e*.96,.036],[e,.1],[e,.237],[e-.03,.255],[e-.043,.18],[e*.78,-.04],[e*.78,-.425],[e*.61,-.456]],{n:80,trace:!0});for(const a of[-.396,-.301,-.168,-.048])i.band("titanium",a,e*.965,e*.86,.047,.008),i.torus("silver",e*.958,.012,[0,a+.019,0]);i.flange(-.369,e*.86,e*1.046,.074,22,3,.019),i.flange(-.028,e*.84,e*1.077,.083,26,3,.02),i.band("forged",.08,e*1.008,e*.89,.13,.024),i.band("titanium",-.493,e*.733,e*.268,.086,.019),i.band("bronze",-.472,e*.47,e*.22,.131,.016),i.torus("joint",e*.86,.029,[0,.203,0]);const o=[];for(let a=0;a<=48;a++){const u=a/48;o.push(C(e*(.934+.112*u),t*(u*V-.91),.149+.036*u))}for(let a=1;a<=6;a++){const u=o[48].clone().add(g(t*.058*a,.008*a,.04*a));o.push(u)}const r=Ae(o),s=i.add("hot",new jt(r,104,e*.202,20,!1)),c=s.getAttribute("position");for(let a=0;a<=104;a++){const u=r.getPointAt(a/104);for(let d=0;d<=20;d++){const f=a*21+d,p=g().fromBufferAttribute(c,f);p.sub(u).multiplyScalar(.72+.56*a/104).add(u),c.setXYZ(f,p.x,p.y,p.z)}}s.computeVertexNormals();for(let a=0;a<10;a++){const u=.04+a*.09,d=r.getPointAt(u),f=r.getTangentAt(u);i.torus(a%3?"steel":l,e*.202*(.72+.56*u),.009,d,f,3,28)}for(const a of[.177,.241,.33])i.line(Fe(e*1.045,a));n.flange(.239,e*.809,e*1.086,.07,30,3,.0175),n.torus("silver",e*1.054,.006,[0,.275,0],void 0,3,104),n.band("titanium",.289,e*.906,e*.853,.034,.004,88,3),n.torus("bronze",e*.904,.004,[0,.291,0],void 0,3,100),n.torus("silver",e*.857,.004,[0,.299,0],void 0,3,96),n.band("joint",.319,e*.98,e*.79,.027,.006),n.lathe("steel",[[e*.964,.311],[e*.96,.345],[e*.904,.371],[e*.712,.412],[e*.57,.466],[e*.54,.51],[e*.37,.51],[e*.36,.443],[e*.674,.38],[e*.902,.309]],{n:88,trace:!0});for(let a=0;a<30;a++){const u=(a+.5)*V/30;i.fit("titanium",C(e*.914,u,.25),[0,1,0],.023,.042,3,6),i.bolt(C(e*.914,u,.272),[0,1,0],.014,3,"gold",!1),i.fit("joint",C(e*.914,u,.2865),[0,1,0],.0052,.002,3,6)}for(let a=0;a<14;a++){const u=a/14*V,d=C(e*.714,u,.414);n.box("titanium",d,[.037,.048,e*.448],E(0,u,0).multiply(E(.34)),.009),n.bolt(C(e*.867,u,.399),[0,1,0],.015)}n.band("forged",.483,e*.603,e*.32,.058,.008),n.band(l,.513,e*.559,e*.318,.024,.005),n.band("steel",.548,e*.572,e*.31,.048,.008),n.bolts(.573,e*.473,16,.017),n.band("joint",.579,e*.422,e*.276,.037,.007),n.torus("silver",e*.373,.018,[0,.591,0])}function ro(i,n,e,t){const l=e<0,o=new I(i,n,t+"-rich preburner",1),r=l?"cobalt":"orange",s=l?.264:.245;o.band(l?"oxygen":"fuel",-.005,s*.817,s*.74,.52,.023,64),o.lathe("hot",[[s*.67,-.471],[s*.735,-.455],[s,-.206],[s,.263],[s*.876,.303],[s*.736,.307],[s*.802,.252],[s*.805,-.198],[s*.58,-.437]],{n:64,cut:2,trace:!0}),o.band("titanium",-.416,s*.87,s*.59,.068);for(let c=0;c<5;c++)o.torus(c%2?"gold":"titanium",s*.727,.008,[0,.167+c*.017,0],void 0,1,64),o.torus("copper",s*.727,.006,[0,-.229+c*.014,0],void 0,1,64);for(let c=0;c<28;c++){const a=(c+.5)*V/28,u=C(s*.404,a,.238);o.fit("injector",u,[0,1,0],.0086,.038,5,12),o.fit("bronze",u.add(g(0,-.017,0)),[0,1,0],.0104,.014,5,12)}for(let c=0;c<10;c++)o.torus(c%3?"steel":"bronze",s,.012,[0,-.179+c*.041,0],void 0,2);o.flange(-.25,s*.737,s*1.082,.074,18,2,.015),o.flange(.225,s*.81,s*1.2,.077,20,2,.016),o.band("forged",.315,s*.91,.014,.112,.021,64,5),o.band("gold",.274,s*.783,.009,.028,.005,56,5),o.band(r,.354,s*.952,s*.817,.032,.006),o.band("steel",.396,s*.72,s*.324,.071,.016),o.bolts(.431,s*.554,10,.015);for(let c=0;c<12;c++){const a=V*(c+.4)/12;o.cyl("silver",C(s+.018,a,-.24),C(s+.018,a,.198),.009,.009,8,2),o.fit("joint",C(s+.018,a,.122),[0,1,0],.019,.034,2)}o.finish()}function lo(i){const{surface:n,node:e,root:t}=i,l=[];for(const o of[-1,1]){const{center:r,aim:s,r:c,pre:a}=ut(o),u=oo[ao(o)],d=e(u+" turbopump",r,g(o*2.12,.19,-.24),t);d.quaternion.copy(s);const f=new I(d,n,u+" discharge volute",3),p=e(u+" suction cover",g(),g(0,1.53,0),d,g(0,.326,0)),v=new I(p,n,u+" ribbed shroud",3);so(f,v,c,o),f.finish(),v.finish();const w=new I(d,n,u+" pump cut face");w.band("section",0,c*.912,c*.782,.008,.002,80);const h=w.finish(),b=new ne;b.name=u+" shaft",d.add(b);const m=new I(b,n,"Axle and journals");m.cyl("blade",[0,-.568,0],[0,.369,0],.043,.043,32);for(const M of[-.44,-.257,-.072,.034,.197,.34])m.band("gold",M,.079,.037,.043,.007,32),m.band("blade",M+.023,.067,.037,.023,.006,32);m.fit("silver",[0,.379,0],[0,1,0],.048,.048,0,6),m.band("bronze",.402,.047,.018,.009,.002,40),m.band("titanium",.408,.038,.009,.012,.002,32),m.torus("silver",.034,.003,[0,.413,0],void 0,0,40,6),m.bolt([0,.414,0],[0,1,0],.022,0,"steel",!1),m.fit("joint",[0,.437,0],[0,1,0],.009,.002,0,6),m.finish();const x=[0,1,2].map(M=>{const k=io(n,b,c*(M===0?.863:.746),o,M);return k.position.y=[.23,-.133,-.307][M],k}),y=e(u+" preburner",a,g(o*.58,1.368,-.06),t);ro(y,n,o,u),l.push({side:o,shaft:b,stages:x,trim:h,pump:d,burner:y})}return l}function Ee(i,n,e,t,l="gold"){const o=J(n),r=J(e).normalize(),s=c=>o.clone().addScaledVector(r,c*t);i.fit("steel",s(.335),r,t*1.3,t*.69),i.fit(l,s(1),r,t,t*.86,i.cut,6),i.fit("joint",s(1.62),r,t*.837,t*.48),i.fit("silver",s(2.32),r,t*.844,t*1.05),i.fit("forged",s(2.94),r,t*.54,t*.29)}function Ge(i){const{lox:n,pre:e,center:t,point:l}=ut(i),o=(u,d,f)=>g(i*u,d,f),r=[o(1.18,4.654,-.32),o(1.183,4.516,-.32),o(1.48,4.18,-.23),o(1.568,3.87,.073),o(1.55,t.y+.51,.5),o(1.375,t.y+.253,.81),l(0,.847,0),l(0,.537,0)],s=[l(0,-.422,0),o(1.24,t.y+.14,-.527),o(1.178,e.y+.041,-.581),o(.91,e.y+.294,-.58),e.clone().add(g(0,.517,-.081)),e.clone().add(g(0,.36,0))],c=[e.clone().add(g(0,-.371,0)),o(.699,e.y-.508,-.193),o(.771,3.064,-.38),o(.712,2.82,-.593),o(.516,2.777,-.563),o(.291,2.773,-.322),o(.031,2.74,-.164)],a=[l(-i*.26,.154,.294),o(.902,t.y-.46,.291),o(.916,2.26,.382),o(.76,2.075,.54),o(.593,2.041,.477),o(.424,2.051,.362)];return{inlet:r,transfer:s,hot:c,supply:a,lox:n}}function co(i){const{surface:n,node:e,root:t}=i;for(const r of[-1,1]){const{inlet:s,transfer:c,hot:a,supply:u,lox:d}=Ge(r),f=(R,L,$)=>g(r*R,L,$),p=d?"cobalt":"orange",v=d?"Oxygen":"Methane",w=e(v+" induction",g(),g(r*1.89,1.58,.853),t,s[6]),h=new I(w,n,v+" feed line",6),b=d?.145:.125,m=h.pipe(d?"cryo":"methane",s,b,{clamps:[.059,.219,.63,.903,.99],bellows:[[.32,.511,11]],metal:"silver"});for(const R of[.09,.602,.933]){const L=m.getPointAt(R),$=m.getTangentAt(R);h.fit(p,L,$,b*1.061,.056);for(const Y of[-1,1])h.torus("silver",b*1.069,.009,L.clone().addScaledVector($,.029*Y),$)}Ee(h,m.getPointAt(.717).add(f(b,0,0)),f(.86,.23,.344),.034,p);const x=m.getPointAt(0);h.fit("steel",x,[0,1,0],b*1.32,.086),h.fit("joint",x.clone().add(g(0,.044,0)),[0,1,0],b*.91,.01);for(let R=0;R<12;R++)h.bolt(x.clone().add(C(b*1.129,V*R/12,.047)),[0,1,0],.013);h.finish();const y=e(v+" hot manifold",g(),g(r*1.38,-.48,-1.24),t,a[3]),M=new I(y,n,v+" return and hot-gas trunk",4);M.pipe("titanium",c,.103,{clamps:[.036,.279,.679,.94],bellows:[[.33,.53,10]]}),M.pipe("hot",a,.126,{clamps:[.036,.26,.68,.812],bellows:[[.361,.581,9]]}),M.pipe("steel",u,d?.073:.09,{clamps:[.056,.42,.751,.962],bellows:[[.105,.313,7]]});const k=[f(.378,2.624,.295),f(.568,2.484,.586),f(.753,2.28,.698),f(1.027,2.243,.573),f(1.239,2.354,.262),f(1.291,2.459,-.062),f(1.21,2.611,-.26),f(1.013,2.782,-.309)],z=M.pipe(d?"steel":"hot",k,.095,{clamps:[.054,.237,.479,.84],bellows:[[.538,.738,9]]});Ee(M,z.getPointAt(.429).add(g(0,0,.074)),[r*.36,-.36,.79],.041);const S=Ae([f(1.26,3.016,-.39),f(1.46,2.736,-.368),f(1.464,2.299,-.259),f(1.195,1.996,-.097),f(.849,1.837,.051),f(.512,1.858,.116),f(.46,1.926,.111)]);M.pipe("steel",S,.063,{cut:0,clamps:[.15,.31,.587,.922],bellows:[[.646,.802,9]],metal:"titanium"}),M.finish();const j=e(v+" instrument rack",g(),g(r*1.55,-.392,1.174),t,f(.64,2.378,.612)),F=new I(j,n,v+" regulators, instruments and cable looms",4),D=[f(.23,2.76,.442),f(.36,2.96,.655),f(.58,3.296,.507),f(.498,3.695,.261),f(.59,3.836,.063)];F.pipe("steel",D,.063,{clamps:[.126,.36,.627,.884],bellows:[[.687,.827,7]]}),F.pipe("forged",[f(.079,2.825,.122),f(.183,3.166,.077),f(.48,3.476,.155),f(.599,3.525,.058)],.111,{clamps:[.08,.59,.87]});for(let R=0;R<3;R++){const L=.035*R,$=[f(.595+L*.08,1.34,.27),f(.431+L,1.396,.333),f(.34+L,1.46,.373),f(.32+L,1.648,.391),f(.553+L,1.832,.415),f(.787+L,1.977,.397),f(1.187+L,2.118,.324),f(1.39+L,2.411,.24),f(1.314+L,2.664,.163),f(1.241,2.725,.103)],Y=F.pipe(["bronze","silver","titanium"][R],$,.0145,{cut:4,clamps:[.04,.276,.435,.681,.875,.981]}),N=Y.getPointAt(.016);F.fit("gold",N,Y.getTangentAt(.016),.025,.066,4,6);const Me=[f(.164+L,2.37,.547),f(.19+L,2.513,.773),f(.394+L,2.69,.825),f(.742+L,2.789,.68),f(.841+L,3.018,.52)];F.pipe(R%2?"gold":"steel",Me,.012,{clamps:[.059,.328,.694,.92]})}const O=f(.572,2.332,.638),H=E(0,r*.42);F.box("forged",O,[.228,.314,.208],H,.033),F.box("titanium",O.clone().add(f(.045,0,.101)),[.202,.274,.033],H,.012);const ie=f(.406,0,.914);for(const R of[-.074,.069])Ee(F,O.clone().add(f(.051,R,.112)),ie,.044,R<0?p:"silver");for(const R of[-1,1])for(const L of[-1,1])F.bolt(O.clone().add(f(.049+R*.077,L*.113,.113-R*.033)),ie,.011);const G=f(.954,2.193,.579);F.fit("steel",G,[0,1,0],.071,.196),F.fit(p,G.clone().add(g(0,-.038,0)),[0,1,0],.075,.028),Ee(F,G.clone().add(g(0,-.092,0)),[0,-1,0],.049),F.pipe("gold",[G,f(.968,2.358,.659),f(.755,2.539,.87),f(.61,2.526,.764),f(.572,2.467,.637)],.017,{clamps:[.084,.672]});for(let R=0;R<2;R++){const L=R*.039,$=[f(1.526+L,3.955,.239),f(1.668+L,3.702,.296),f(1.696+L,3.151,.398),f(1.631+L,2.789,.296),f(1.43+L,2.62,.303),f(1.29,2.63,.256)];F.pipe(R?"steel":"joint",$,.017,{cut:0,clamps:[.04,.278,.509,.761,.968]})}F.finish()}const l=e("Regen headers",g(),g(0,-1.071,.087),t,g(0,1.57,.39)),o=new I(l,n,"Long fuel risers and lower collector",0);for(const r of[-2.04,-1.04,1.171,2.16]){const s=Math.sign(r),c=[C(1.241,r,.116),C(1.296,r,.211),C(1.202,r+.017,.545),C(1.034,r+.043,.935),C(.826,r+.043,1.299),C(.756,r+.026,1.706),C(.688,r,1.925),C(.521,r,1.98)],a=o.pipe("steel",c,.044,{clamps:[.027,.293,.475,.697,.829,.968],bellows:[[.536,.659,8]]});for(const u of[.179,.387,.531]){const d=a.getPointAt(u);o.cyl("titanium",d,C(oe(d.y)+.114,r,d.y),.021)}o.pipe("bronze",c.map(u=>u.clone().add(g(.032*s,0,-.057))),.0125,{clamps:[.05,.292,.47,.741,.937]})}o.finish()}function uo({bay:i,root:n,surface:e}){const t=new ne;t.name="Static load beam",i.add(t);const l=new I(t,e,"Load plate, clevis pillars and overhead header",8);l.band("forged",4.855,.839,.293,.109,.018,84),l.band("titanium",4.964,.704,.267,.143,.016,84),l.bolts(4.803,.782,28,.023,8,-1);for(const r of[0,-2.078]){l.box("industrial",[0,5.134,r],[9.653,.328,.333],E(),.022),l.box("forged",[0,4.967,r],[9.659,.057,.694],E(),.016),l.box("titanium",[0,5.298,r],[9.659,.078,.654],E(),.016);for(let s=-13;s<=13;s++)if(l.box("industrial",[s*.35,5.136,r],[.026,.295,.589]),s%2===0)for(const c of[-1,1])l.bolt([s*.35,4.942,r+c*.241],[0,-1,0],.028)}for(const r of[-1,1]){const s=4.528*r;l.box("industrial",[s,5.042,-1.072],[.644,.43,2.774],E(),.032),l.box("black",[s,4.788,-2.078],[.875,.156,.942],E(),.017);for(let d=0;d<5;d++)l.box("yellow",[s+(d-2)*.139,4.799,-1.602],[.071,.147,.022],E(0,0,.43));const c=g(s,3.41,-2.078),a=g(3.119*r,4.97,-2.078),u=a.clone().sub(c);l.box("industrial",c.clone().lerp(a,.5),[.261,u.length(),.348],ee(u),.018);for(const d of[3.388,3.585,4.52])l.box("forged",[s,d,-2.078],[.69,.077,.98]);l.box("industrial",[s,4.092,-2.078],[.57,1.398,.844]);for(const d of[-1,1]){l.box("titanium",[s+d*.242,4.077,-1.643],[.077,1.318,.056]);for(const f of[3.485,3.724,4.394,4.615])l.bolt([s+d*.242,f,-1.614],[0,0,1],.023)}l.box("black",[s,3.461,-1.622],[.362,.099,.083],E(),.011),l.box("yellow",[s,3.461,-1.573],[.272,.045,.02])}for(const{fixed:r}of We){const s=r.x;l.box("industrial",[s,5.025,-1.039],[.294,.177,2.36]),l.box("titanium",[s,4.833,r.z],[.436,.242,.418],E(),.02),l.box("forged",[s,4.715,r.z],[.537,.071,.491],E(),.016);for(const c of[-1,1]){l.box("industrial",[s+c*.178,4.614,r.z],[.091,.262,.283],E(),.019);for(const a of[-1,1])l.bolt([s+c*.23,4.696,r.z+.182*a],[0,-1,0],.024)}}l.finish();const o=[];for(const r of[-1,1]){const s=Ge(r).inlet[0],c=new I(t,e,"Flexible service joint"),a=r<0?.145:.128;c.cyl("joint",[0,0,0],[0,1,0],a*.97,a*.97,36);for(let p=0;p<11;p++)c.torus("titanium",a,.015,[0,(p+.5)/11,0],void 0,0,40,8);const u=c.finish(),d=g(r*1.32,5.197,-.327);o.push({inlet:s,endpoint:d,link:u});const f=new I(t,e,"Bay socket");f.cyl("forged",d.clone().add(g(0,-.165,0)),d.clone().add(g(0,.095,0)),a*1.32),f.torus("silver",a*1.24,.018,d.clone().add(g(0,-.153,0))),f.finish()}return r=>{if(t.visible=r.mode===1&&r.env==="stand"&&r.explode===0,!!t.visible)for(const{inlet:s,endpoint:c,link:a}of o){a.position.copy(s).applyMatrix4(n.matrixWorld);const u=c.clone().sub(a.position);a.scale.y=u.length(),a.quaternion.copy(ee(u))}}}function fo(i,n){const e=new ne,t=new ne,l=new ne,o=[],r=new Map,s=[];t.position.y=K,l.position.y=-K,i.add(e),e.add(t),t.add(l);const c=new ln({color:8973055,dashSize:.043,gapSize:.042,transparent:!0,opacity:.75,depthWrite:!1});function a(m,x,y){const M=new ve().setFromPoints([x,y]),k=new Lt(M,c);k.computeLineDistances(),m.add(k),s.push({mesh:k,from:x,to:y})}function u(m,x,y,M,k=g()){const z=new ne;z.name=m,z.position.copy(x),M.add(z),o.push({group:z,from:x,offset:y}),r.set(m,y);const S=x.clone().add(k);return a(M,S,S.clone().add(y)),z}const d={root:l,surface:n,node:u,bay:e},f=no(d),p=lo(d);co(d),Zn(d);const v=Yn(d),w=uo(d);for(const{fixed:m,travel:x}of We)a(e,m,m.clone().add(x));const h={};function b(m,x){const y=m.explode/100;t.rotation.set(ye.degToRad(m.gimbalX),0,ye.degToRad(m.gimbalY),"ZXY");for(const{group:M,from:k,offset:z}of o)M.position.copy(k).addScaledVector(z,y);for(const{mesh:M,from:k,to:z}of s){if(M.visible=y>.01,!M.visible)continue;const S=k.clone().lerp(z,y);M.geometry.attributes.position.setXYZ(1,S.x,S.y,S.z),M.geometry.attributes.position.needsUpdate=!0,M.computeLineDistances()}for(const{side:M,shaft:k,trim:z,stages:S}of p){const j=M<0?"loxTurns":"ch4Turns",F=(m[j]*m.rotorScale+(x?.[j]||0))%1;k.rotation.y=M*V*F,S[0].position.y=.23+y*.171,S[1].position.y=-.133-y*.047,S[2].position.y=-.307-y*.286,z.position.y=lt(m.cutaway/100),z.visible=z.position.y>-.359&&z.position.y<.163}h.actuatorLengths=v.map(M=>M.update(t.quaternion,y)),e.updateMatrixWorld(!0),w(m)}return{...d,...f,pivot:t,pumps:p,update:b,stats:h,offsets:r}}function po(i){const t=new Float32Array(2097152),l=[[-1.17,.53,.154,.755,14.1,[.89,.955,1]],[-1.42,.42,.023,.635,14.8,[.62,.85,1]],[-.15,-.08,.017,.44,3.4,[1,.62,.31]],[-.65,.94,.529,.124,4.76,[.86,.94,1]],[.425,.035,.049,.844,5.37,[1,.826,.628]],[1.25,.326,.166,.68,4.4,[.39,.68,1]],[1.912,.12,.088,.947,20.3,[.42,.74,1]],[2.12,.12,.032,.947,10,[.72,.83,1]],[-2.239,-.25,.134,.647,11.3,[1,.442,.182]],[-2.448,-.223,.027,.74,15.4,[1,.693,.364]],[2.693,-.59,.54,.072,4.2,[.48,.586,1]],[2.84,1.08,.89,.131,7.3,[.72,.82,.94]],[-.38,-.969,.61,.064,3.71,[.67,.73,1]],[.13,1.48,3,.158,1.21,[1,.937,.88]]];for(let c=0;c<512;c++){const a=((c+.5)/512-.5)*Math.PI;for(let u=0;u<1024;u++){const d=((u+.5)/1024-.5)*V,f=.013+.018*(1+Math.sin(a)),p=(c*1024+u)*4;t[p]=f*.67,t[p+1]=f*.83,t[p+2]=f,t[p+3]=1;for(const[v,w,h,b,m,x]of l){const y=Math.abs(d-v),M=Math.abs(a-w),k=Math.max(Math.min(y,V-y)/h,M/b),z=m*Math.min(1,Math.exp((.94-k)*13));for(let S=0;S<3;S++)t[p+S]+=x[S]*z}}}const o=new Pe(t,1024,512,Qe,Ye);o.mapping=fn,o.needsUpdate=!0;const r=new Sn(i),s=r.fromEquirectangular(o);return r.dispose(),o.dispose(),s.texture}class It{constructor(){this.lines=[],this.flaps=[],this.mats={};for(const[n,e,t,l]of[["web",2306113,.44,.61],["rail",6386569,.62,.39],["flange",4412260,.67,.51],["steel",3688018,.69,.46],["black",1317924,.56,.65],["grey",2108212,.83,.42],["safety",11167522,.4,.57],["lamp",12905471,.15,.25],["amber",16750124,.3,.25],["silver",5267820,.76,.31],["joint",660256,.59,.55],["titanium",2568510,.76,.5]]){const o=new nt({color:e,metalness:t,roughness:l});["web","rail","flange"].includes(n)&&(o.fog=!1,o.envMapIntensity=.71),(n==="lamp"||n==="amber")&&(o.emissive.copy(o.color),o.emissiveIntensity=n==="lamp"?4.3:2.1),this.mats[n]=o}}lineMaterial(){return this.mats.black}register(n,e){if(n.material=this.mats[e],!n.material)throw Error("Unknown support finish "+e)}}function Re(i,n,e,t,l="steel",o=t){const r=e.clone().sub(n);i.box(l,n.clone().lerp(e,.5),[t,r.length(),o],ee(r))}function ho(i,n,e,t,l,o,r){const s=g(...n),c=g(...e).sub(s),a=new Ie(l,t,c.length(),36,1,!0),u=new le({uniforms:{color:{value:new me(o)},gain:{value:r}},transparent:!0,side:ot,blending:He,depthWrite:!1,vertexShader:`
      varying float vFade;
      varying float vT;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        vFade=max(0.,dot(normalMatrix*normal,normalize(-mv.xyz)));
        vT=uv.y;
        gl_Position=projectionMatrix*mv;
      }
    `,fragmentShader:`
      varying float vFade;
      varying float vT;
      uniform vec3 color;
      uniform float gain;
      void main(){
        float edge=max(0.,vFade);
        float radiance=pow(edge,1.8)*pow(max(0.,vT),1.83);
        radiance*=.78+.22*pow(edge,17.);
        gl_FragColor=vec4(color,radiance*gain);
      }
    `}),d=new ae(a,u);d.position.copy(s).addScaledVector(c,.5),d.quaternion.copy(ee(c.negate())),i.add(d)}function mo(i){const n=new ne;i.add(n);const e=new It,t=new I(n,e,"Static-fire tower"),l=be(41568);for(const o of[-2.078,0]){t.box("grey",[0,5.146,o],[10.6,.707,.362]);for(const r of[-1,1])t.box("steel",[0,5.146+r*.343,o],[10.66,.089,.663]);for(let r=-8;r<=8;r++){t.box("black",[r*.592,5.14,o],[.08,.6,.494]);for(const s of[-1,1])t.bolt([r*.592,4.765,o+s*.219],[0,-1,0],.053)}}for(const o of[-1,1]){t.box("steel",[o*1.178,4.931,0],[.477,.212,4.706]),t.cyl("silver",[o*1.18,4.514,-.32],[o*1.18,4.892,-.32],.162),t.box("grey",[o*2.078,4.691,-2.078],[.546,.389,.562],E(),.028),t.box("black",[o*3.314,4.962,0],[.517,.658,4.744]);for(const r of[-2.079,-6.84]){const s=r>-3,c=o*4.528;for(const a of[-.264,.264])t.box(s?"flange":"grey",[o*(4.528+a),-5.94,r],[.145,25.1,.911]),s&&t.box("rail",[o*(4.528+a),-5.906,r+.452],[.051,25.07,.031]);if(t.box(s?"web":"steel",[c,-5.94,r],[.637,25.05,.247]),s){for(let a=-1;a<=1;a++){const u=c+.099*a;t.cyl(a===0?"black":"flange",[u,-14.912,r+.205],[u,3.424,r+.205],.039,.039,12)}for(let a=0;a<14;a++){const u=2.972-a*1.316;t.box("flange",[c,u,r+.204],[.398,.049,.121]);for(const d of[-1,1])t.fit("rail",[c+.238*d,u,r+.481],[0,0,1],.035,.026,0,6)}}for(let a=0;a<9;a++){const u=5.191-a*2.817;if(t.box("black",[c,u,r],[.8,.3,.958]),s){t.box("flange",[c,u,r+.486],[.741,.176,.025]);for(const d of[-1,1])t.fit("rail",[c+d*.277,u,r+.511],[0,0,1],.035,.027,0,6),t.box("rail",[c,u+d*.124,r],[.817,.042,.977]);t.box("black",[c,u-.574,r+.35],[.247,.108,.089]),t.box("amber",[c,u-.588,r+.409],[.129,.037,.031])}t.box("grey",[o*5.515,5.12-a*2.817,r],[1.79,.149,.385])}}Re(t,g(o*2.318,4.861,-1.986),g(o*4.56,2.805,-1.986),.329,"grey",.548);for(let r=0;r<9;r++){const s=5.113-2.817*r;Re(t,g(o*4.55,s,-2.14),g(o*4.55,s-2.79,-6.78),.213,"steel"),Re(t,g(o*4.55,s,-6.78),g(o*4.55,s-2.79,-2.14),.161,"grey"),t.box("steel",[o*4.53,s,-4.51],[.319,.174,4.415]);const c=o*(4.075+l()*.426);t.box("amber",[c,s-.178,-2.073],[.105,.055,.134]),r%2===0&&t.box("lamp",[o*4.93,s-.095,-3.51],[.058,.073,1.673])}for(let r=0;r<7;r++){const s=o*(5.558+r*.261);t.cyl(r%3?"grey":"silver",[s,-17.28,-5.735],[s,5.5,-5.735],.055+l()*.072);for(let c=0;c<10;c++)t.fit("steel",[s,4.35-c*2.16,-5.735],[0,1,0],.148,.162)}for(const r of[3.23,-1.437,-6.28,-11.413,-15.44]){t.box("grey",[o*7.736,r,-4.83],[6.3,.241,4.23]);for(let s=0;s<=12;s++){const c=o*(4.652+s*.484);t.box("grey",[c,r+.4,-2.72],[.046,.882,.046]),s%4===0&&t.box("amber",[c,r-.18,-2.683],[.154,.059,.091])}for(const s of[.442,.85])t.box("silver",[o*7.736,r+s,-2.719],[6.32,.045,.055])}for(const r of[3.28,5.38,8.09]){const s=o*r;t.box("black",[s,-6.1,-10.175],[.546,24,.418]),t.box("steel",[s+.31,-6.1,-10.12],[.128,24,.662]);for(let c=0;c<6;c++){const a=4.6-c*4.08;(r>5.4||c%3===0)&&t.box("lamp",[s,a-1.612,-9.796],[.084,1.232,.057]),t.box("amber",[s-.289,a-.39,-9.864],[.106,.11,.09])}}for(const r of[-2.37,-7.96]){const s=o*(r<-3?3.1:3.92),c=r<-3?4.736:4.17;t.box("black",[s,c,r],[1.343,.338,.471]);for(let a=-2;a<=2;a++)t.box("lamp",[s+a*.22,c-.052,r+.244],[.173,.098,.055]);ho(n,[s,c,r+.34],[s*.21,-3.21,r+.04],2.026,.575,8833023,r<-3?.235:.12)}}for(let o=0;o<11;o++){const r=5.6-o*2.29;t.box("grey",[0,r,-10.191],[24,.13,.241]);for(const s of[-1,1])Re(t,g(s*3.4,r,-10.212),g(s*5.342,r-2.364,-10.212),.14,"grey")}t.box("black",[0,-5.36,-10.746],[24,24,.52]);for(let o=0;o<37;o++)t.box("grey",[.39*o-7,-5.36,-10.43],[.08,24,.096]);for(let o=0;o<4;o++){const r=(o>1?1:-1)*(2.95+o%2*.238);t.pipe("black",[[r,4.855,-4.2],[r*.84,3.32,-4.36],[r*.86,1.53,-4.532],[r*1.07,.55,-4.39],[r*1.56,-.38,-4.644]],.029,{trace:!1})}return t.finish(),n}function vo(i){const n=be(365),e=256,t=new Uint8Array(e*e*4);for(let v=0;v<e*e;v++){const w=n()*.36+.51;t.set([w*255,w*255,w*255,255],v*4)}const l=new Pe(t,e,e);l.wrapS=l.wrapT=at,l.minFilter=Dt,l.magFilter=it,l.generateMipmaps=!0,l.repeat.set(11,11),l.needsUpdate=!0;const o=new nt({color:6647936,map:l,roughness:.36,metalness:.39,bumpMap:l,bumpScale:.026}),r=new fe,s=new me;o.onBeforeCompile=v=>{v.uniforms.hit={value:r},v.uniforms.bounce={value:s},v.vertexShader=`varying vec3 slab;
`+v.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
slab=(modelMatrix*vec4(position,1.)).xyz;`),v.fragmentShader=`varying vec3 slab; uniform vec3 bounce; uniform vec3 hit;
`+v.fragmentShader.replace("#include <opaque_fragment>",`
      vec2 p=slab.xz-hit.xz;
      vec3 v=normalize(cameraPosition-slab);
      vec3 beam=normalize(hit-slab);
      float grit=texture2D(map,vMapUv*1.9).r;
      float speckle=texture2D(map,vMapUv*7.7).r;
      float puddle=smoothstep(.58,.74,grit);
      float reflection=pow(max(0.,dot(reflect(-beam,vec3(.0,1.,.0)),v)),17.+speckle*21.);
      float spread=exp(-length(p)*.31);
      outgoingLight+=bounce*(.73*spread*(grit+.2)+reflection*(.57+puddle*2.6));
      #include <opaque_fragment>
    `)};const c=new ne;i.add(c);const a=new I(c,new It,"Trench lips, drain gratings and warning lamps");for(const v of[-1,1]){const w=new ae(new he(22,.8,36),o);w.position.set(v*14,-15.425,0),c.add(w);const h=new ae(new he(5.1,.24,8.6),o);h.rotation.z=v*-.5,h.position.set(v*2.218,-16.21,0),c.add(h),a.box("flange",[v*3.17,-14.988,0],[.34,.19,35.52]),a.box("black",[v*3.76,-15.014,0],[.615,.089,34.66]);for(let b=-14;b<=14;b++){a.box("safety",[v*3.168,-14.881,b*1.16],[.325,.032,.468],E(0,.22));for(let m=0;m<6;m++)a.box("flange",[v*3.76,-14.961,b*1.16+m*.19],[.625,.045,.082]);b%3===0&&a.box("amber",[v*3.183,-14.847,b*1.16+.47],[.133,.044,.224])}for(let b=-4;b<=4;b++)a.box("flange",[v*7.62,-15.021,4.29*b],[7.72,.03,.054]),a.box("flange",[v*2.218,-16.091,b*1.025],[5.1,.038,.074],E(0,0,-v*.5))}const u=new ae(new he(28,.42,36),o);u.position.y=-17.621,c.add(u),a.finish();const d=new Be(9467391,0,12);d.position.y=-13.86,c.add(d);const f=new me(7362044),p=new me(2554744);return(v,w)=>{const h=v.power*(1+.072*Math.sin(76*v.clock))+.167*v.flash;r.set(w.x,-13.66,w.z),d.position.copy(r),d.intensity=86*h,d.color.copy(f).lerp(p,v.flash),s.copy(d.color).multiplyScalar(h)}}const go=`
  uniform sampler2D uFrame;
  uniform vec2 uPixel;
  uniform vec2 uSize;
  uniform vec2 uPlume;
  uniform float uMode;
  uniform float uStand;
  uniform float uGlow;
  uniform float uFlash;
  varying vec2 vUv;
  float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  void main(){
    vec2 uv=vUv;
    vec2 scale=vec2(uSize.x/uSize.y,1.);
    vec2 p=(uv-.5)*scale;
    float r=length(p);
    vec3 c;
    if(uMode==4.){
      vec2 cell=(uv-.5)*uSize/28.;
      vec2 a=abs(fract(cell+.5)-.5)/fwidth(cell);
      vec2 b=abs(fract(cell*.2+.5)-.5)/fwidth(cell*.2);
      float small=1.-smoothstep(.01,1.03,min(a.x,a.y));
      float large=1.-smoothstep(.07,1.2,min(b.x,b.y));
      c=(vec3(.012,.051,.116)+vec3(.007,.041,.071)*(small*.57+large))*(1.-.55*r);
    }else if(uMode==2.){
      c=vec3(.006,.002,.023)+vec3(.011,.002,.032)*exp(-r*3.);
    }else if(uMode==3.){
      c=vec3(.0016,.0041,.011)+vec3(.006,.023,.037)*exp(-r*4.);
    }else{
      vec3 middle=vec3(.036,.063,.089)*exp(-r*r*5.6);
      c=vec3(.005,.009,.016)+middle;
      if(uStand>.5){
        vec3 bay=texture2D(uFrame,uv).rgb*.32;
        vec2 k=uPixel*1.13;
        bay+=(texture2D(uFrame,uv+vec2(1.,1.)*k).rgb+texture2D(uFrame,uv+vec2(-1.,1.)*k).rgb+
          texture2D(uFrame,uv+vec2(1.,-1.)*k).rgb+texture2D(uFrame,uv-k).rgb)*.17;
        c=c*.268+bay*.325;
        c+=vec3(.014,.036,.061)*exp(-dot(p-vec2(.144,.121),p-vec2(.144,.121))*4.93);
        c+=vec3(.039,.022,.014)*exp(-dot(p+vec2(.348,-.039),p+vec2(.348,-.039))*10.2);
      }
      vec2 w=(uv-uPlume)*scale;
      c+=mix(vec3(.024,.036,.187),vec3(.012,.216,.116),uFlash)*exp(-dot(w,w)*14.)*uGlow;
      c*=1.-.623*smoothstep(.316,1.094,r);
    }
    c=max(c,vec3(.0028,.0053,.0091))*(.973+.054*hash(gl_FragCoord.xy));
    gl_FragColor=vec4(c,1.);
  }
`;function Ve(i,n,e,t,l,o){const r=new dn(n,e);return r.position.set(t,l,o),i.add(r),r}function xo(i,n){const e=po(i);n.environment=e,n.environmentIntensity=.79,n.add(new ht(13756415,2827840,.167)),Ve(n,16770509,1.38,-4.9,5,3.4),Ve(n,8504831,3.91,2.83,3.41,-3.1),Ve(n,16752722,2.65,-4.07,.11,-3.8);const t=new st;t.background=new me(593947),t.fog=new cn(1318960,.048),t.environment=e,t.environmentIntensity=.23,t.add(new ht(12442110,2964054,.37)),Ve(t,12376575,1.93,-2.31,3.6,3.111);const l=mo(t),o=vo(t),r=new qt(64,64,{type:Et}),s=new Q,c=new Q,a=new Q,u={uFrame:{value:r.texture},uPixel:{value:c},uSize:{value:s},uPlume:{value:a},uMode:{value:1},uStand:{value:1},uGlow:{value:0},uFlash:{value:0}},d=new ae(new un(2,2),new le({uniforms:u,depthTest:!1,depthWrite:!1,vertexShader:`
      varying vec2 vUv;
      void main(){vUv=uv;gl_Position=vec4(position.xy,.999,1.);}`,fragmentShader:go}));d.renderOrder=-900,d.frustumCulled=!1,n.add(d);const f=g();return{resize(p,v){const w=Math.max(2,Math.round(p*.58)),h=Math.max(2,Math.round(v*.58));r.setSize(w,h),s.set(p,v),c.set(1/w,1/h)},render(p,v,w){const h=p.env==="stand"&&p.mode===1;u.uStand.value=h?1:0,u.uMode.value=p.mode,u.uGlow.value=p.power+p.flash,u.uFlash.value=p.flash,f.set(0,-1.51,0).applyMatrix4(w.skirt.matrixWorld).project(v),a.set(f.x*.5+.5,f.y*.5+.5),n.environmentIntensity=h?.362:.452,n.environmentRotation.y=p.lens?.lightAngle??0,h&&(l.visible=!0,f.set(0,-14.2,0).applyMatrix4(w.skirt.matrixWorld),o(p,f),i.setRenderTarget(r),i.render(t,v),i.setRenderTarget(null))}}}const bo=`varying vec3 vLocal;
varying vec3 vEye;
varying float vViewDepth;
uniform vec2 uBounds;
void main() {
  vLocal = vec3(position.x*uBounds.x*2.,(position.y-.5)*uBounds.y,position.z*uBounds.x*2.);
  vEye = (inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
  vec4 mv=modelViewMatrix*vec4(vLocal,1.);
  vViewDepth=-mv.z;
  gl_Position=projectionMatrix*mv;
}
`,wo=`precision highp sampler3D;
varying vec3 vLocal;
varying vec3 vEye;
varying float vViewDepth;
uniform sampler3D uNoise;
uniform highp sampler2D uDepth;
uniform vec2 uClips;
uniform float uTime;
uniform float uPower;
uniform float uAltitude;
uniform float uMode;
uniform float uFlash;
uniform vec2 uBounds;
uniform float uWave;
uniform int uStepCount;
float waveBand(float d, float k) {
  float v=d/k;
  return exp2(-1.42*v*v);
}
float jitter(vec2 p) {
  return fract(52.982 * fract(dot(p,vec2(.06711056,.00583715))));
}
float turbulence(vec3 p) {
  return texture(uNoise,p).r-.5;
}
void main(){
  vec3 direction=normalize(vLocal-vEye);
  vec3 halfSize=vec3(uBounds.x,uBounds.y*.5,uBounds.x);
  vec3 origin=vEye+vec3(0.,halfSize.y,0.);
  vec3 inv=(step(vec3(0.),direction)*2.-1.)/max(abs(direction),vec3(.000001));
  vec3 a=(-halfSize-origin)*inv,b=(halfSize-origin)*inv;
  vec3 lower=min(a,b),upper=max(a,b);
  float start=max(0.,max(lower.x,max(lower.y,lower.z)));
  float stop=min(upper.x,min(upper.y,upper.z));
  // Clip the integration interval against the nearest opaque surface. Testing the
  // proxy's far face against the depth buffer alone leaves a dark rim when
  // looking upward into the exhaust, even when the hot gas is in the foreground.
  float opaque=texelFetch(uDepth,ivec2(gl_FragCoord.xy),0).r;
  float viewDepth=uClips.x*uClips.y/(uClips.y-(uClips.y-uClips.x)*opaque);
  float occluder=viewDepth*length(vLocal-vEye)/max(vViewDepth,.00001);
  stop=min(stop,occluder);
  if(stop<=start)discard;
  float alt=uAltitude;
  float q=clamp(uPower,0.,1.1);
  float strength=sqrt(q);
  float sea=jetStrength(alt);
  float spacing=jetSpacing(q,alt);
  float extent=(6.7+9.7*strength);
  // The vacuum fan is wide downstream, but the gas at the exit is narrow.
  // Intersect a conservative local cylinder twice so the available samples
  // concentrate near the lip and do not form bands even on software WebGL.
  float planar=dot(direction.xz,direction.xz);
  if(planar>1.e-6) {
    float axisProjection=dot(vEye.xz,direction.xz);
    for(int j=0;j<2;j++) {
      float farZ=max(0.,-vEye.y-min(start*direction.y,stop*direction.y));
      float bound=1.552*(1.084+jetExpansion(farZ,alt)+.014*farZ);
      if(uWave>=0.)bound=max(bound,2.22+4.08*uWave);
      float discriminant=axisProjection*axisProjection-planar*(dot(vEye.xz,vEye.xz)-bound*bound);
      if(discriminant<=0.)discard;
      float halfLength=sqrt(discriminant);
      start=max(start,(-axisProjection-halfLength)/planar);
      stop=min(stop,(-axisProjection+halfLength)/planar);
      if(stop<=start)discard;
    }
  }
  float dt=(stop-start)/float(uStepCount);
  vec3 pos=vEye+direction*(start+dt*(.12+.76*jitter(gl_FragCoord.xy)));
  vec3 beam=vec3(0.);
  float opacity=0.;
  for(int i=0;i<152;i++){
    if(i>=uStepCount)break;
    vec3 p=pos;
    pos+=direction*dt;
    float z=max(0.,-p.y);
    float fraction=z/extent;
    float radius=length(p.xz);
    float expansion=jetExpansion(z,alt);
    float size=1.084+expansion+.014*z;
    if(radius>size*1.55 && uWave<0.)continue;
    float r=radius/size;
    // Different axial and radial scales advect the mixing layer into long wisps.
    float azimuth=atan(p.x,p.z);
    vec3 advect=vec3(p.x,z*.29-uTime*1.19,p.z);
    float n=turbulence(advect*.092)+.47*turbulence(advect*.211+vec3(.005,-.2,.034)*uTime);
    float m=turbulence(advect*.029+vec3(.04,.24,.63));
    vec3 striation=vec3(p.xz/size*1.6,z*.099-uTime*.53);
    float grain=turbulence(striation*.136+vec3(.0,.0,.143));
    float whorl=turbulence(vec3(cos(azimuth),sin(azimuth),z*.101-uTime*.627)*.088);
    // Curl small structures around long accelerating ribbons at the edge.
    vec3 thread=vec3(p.xz/size,z*.063-uTime*.349);
    float filaments=turbulence(thread*.461+vec3(m*.062,n*.029,.02*whorl));
    float roll=turbulence(vec3(p.xz/size,z*.45-uTime*2.212)*.119+grain*.026);
    float large=sin(azimuth*14.+.81*z+m*4.)*.022;
    float distortion=(n*.17+m*.32+large+.124*whorl+.084*roll+.034*filaments)*min(1.,.12+z*.58)*(.52+fraction*1.58);
    float rho=max(0.,r+distortion*(.19+r*.81));
    float phase=jetPhase(z,spacing)+.022*sin(azimuth*3.+.76*z)*smoothstep(.25,1.12,z)/spacing;
    float cell=fract(phase+.133+.038*m*smoothstep(.46,3.,z));
    float diamond=abs(cell-.5)*2.;
    // The train dissipates into the mixing layer after the seventh node.
    // Leave the low-frequency vacuum envelope and downstream flow intact.
    float coherence=1.-smoothstep(6.58,7.17,phase);
    float spread=.018+fraction*.04+.21*alt;
    float locus=(.698-.105*fraction+.027*whorl+.044*cos(.87*z))*pow(diamond,.764);
    float ray=coherence*waveBand(rho-locus,spread*1.27)*(1.-smoothstep(.53,1.06,diamond)*.84);
    float reflection=coherence*waveBand(rho-(1.-diamond)*.464,spread*2.23);
    float node=coherence*waveBand(diamond,.146+alt*.113)*waveBand(rho,.161+.19*alt);
    float compression=coherence*waveBand(diamond,.053)*waveBand(rho,.149+.041*sin(z*1.05));
    float envelope=.947+.052*cos(phase*6.283)*sea+.059*whorl;
    float barrel=1.-smoothstep(.58,1.03+.083*fraction+alt*.14,rho/envelope);
    float ring=waveBand(rho-envelope*.947,.043+.143*fraction+.046*alt);
    float shear=waveBand(rho-.933,.169+fraction*.19);
    float veil=waveBand(rho,.56+.141*alt);
    float core=waveBand(rho,.248+alt*.279);
    float fade=(1.-smoothstep(.57,1.,fraction)) * (1.-.37*smoothstep(.04,.81,fraction));
    fade*=1.-smoothstep(1.161,1.525,r);
    float entrance=exp(-z*1.71);
    float mixNoise=max(.01,.894+1.14*n+.94*m+.69*grain);
    float shock=(2.07*ray+.196*reflection+3.38*node+3.74*compression)*sea;
    float stokes=waveBand(rho-locus-.085,spread*.95)*ray*sea;
    float strands=pow(max(.021,.69+.95*grain+.53*whorl+.38*filaments),3.);
    float flame=clamp(.49+1.24*roll+.87*filaments+n*.94,.023,1.68);
    float afterBurn=.083*barrel+.44*core*(.16+entrance)+.116*veil;
    float outer=(.152*shear+.391*ring)*mixNoise*(.74+.61*flame);
    float tendril=pow(max(.01,.7+whorl+.58*grain),3.);
    float slip=waveBand(rho-1.038-.117*whorl,.068+fraction*.137);
    float mixing=slip*tendril*(.134+smoothstep(.017,.527,fraction));
    vec3 color;
    if(uMode==2.) {
      float t=barrel*(.41+.22*veil+.13*entrance)+.17*outer+.123*shock;
      color=iron(90.+min(t,1.)*3400.)*(barrel*.34+outer*.32+shock*.39+afterBurn*.2);
    } else if(uMode==4.) {
      color=vec3(.083,.351,.56)*(.39*ring+shock*.147+.025*barrel);
    } else {
      vec3 halo=mix(vec3(.125,.018,.49),vec3(.151,.045,.474),alt);
      color=vec3(.041,.083,.968)*afterBurn*(.74+.33*flame);
      color+=vec3(.063,.095,.453)*veil*(.19+.87*entrance);
      color+=vec3(.032,.57,.925)*(.71*node*sea+alt*core*.74);
      color+=vec3(.187,1.036,2.25)*shock*(.91+.218*flame);
      color+=vec3(1.37,1.14,1.23)*(node+.91*compression)*sea;
      color+=vec3(.173,.252,.746)*entrance*barrel;
      color+=halo*outer;
      color+=vec3(.128,.008,.204)*shear*max(.01,mixNoise-.61);
      color+=vec3(.044,.073,.397)*(ring+.37*barrel)*(.57+.84*grain+.73*whorl);
      float wisp=coherence*waveBand(rho-locus-.087,spread*.91)*sea*(1.-diamond)*flame;
      color+=vec3(.051,.32,.63)*(wisp+stokes*2.);
      color+=vec3(.038,.422,.761)*strands*core*(.23+.45*flame);
      color+=vec3(.181,.025,.36)*slip*pow(flame,3.)*(.51+strands);
      color+=vec3(.011,.201,.305)*ray*strands*sea;
      float rim=waveBand(rho-.772,.137)*(.21+strands);
      color+=vec3(.012,.057,.293)*rim;
      color+=vec3(.034,.002,.191)*strands*shear;
      color+=vec3(.258,.023,.39)*mixing;
      color+=vec3(.016,.108,.237)*veil*strands*strands*.67;
      color*=max(.1,1.+.298*n+.283*m+.289*grain);
      color*=1.-.316*alt*smoothstep(.58,6.2,z);
      color+=alt*core*strands*vec3(.007,.24,.56);
      color*=vec3(.944,.941,1.08);
      if(uMode==3.) color*=.093;
    }
    float norm=1./(1.+expansion*1.1);
    vec3 radiance=color*fade*norm*strength;
    float air=fade*norm*(.513*barrel+.132*outer)*strength;
    if(uFlash>0.){
      float f=waveBand(rho+distortion*1.754,.481+.081*z);
      f*=max(.11,.81+1.29*n+1.267*m+.726*whorl);
      float flashFalloff=(1.-smoothstep(1.25,5.34+1.91*m,z))*(1.-smoothstep(1.1,1.5,r));
      vec3 green=vec3(.001,1.21,.228)*(f+outer*.58)+vec3(.273,1.24,.421)*f*f*(entrance+.08);
      green+=vec3(.003,.797,.463)*strands*flame*(f*.62+slip*.44);
      if(uMode==2.)green=iron(740.+f*1751.)*f;
      if(uMode==3.||uMode==4.)green*=.16;
      radiance+=uFlash*flashFalloff*green*max(.06,mixNoise+.08);
      air+=uFlash*flashFalloff*f*.56;
    }
    if(uWave>=0.){
      float wet=uWave;
      float offset=z-.29-wet*5.83;
      float outward=radius-1.24-3.49*wet;
      float fume=clamp(.67+1.14*n+.8*roll+.31*filaments,0.,1.6);
      float front=waveBand(offset+.112*roll,.061+.249*wet)*waveBand(outward+.15*m,.074+.311*wet);
      float blast=waveBand(offset-.26*m,.13+.65*wet)*waveBand(outward-.29*roll,.133+.51*wet);
      float wake=waveBand(offset+wet*.51,.25+wet*.81)*waveBand(outward+.177,.118+.32*wet);
      air+=wake*fume*.43*(1.-wet);
      radiance+=vec3(.154,.183,.299)*wake*(1.-wet)*fume;
      radiance+=(front*vec3(.94,1.24,1.91)+blast*vec3(.37,.51,.64)*flame)*max(0.,1.-wet)*mixNoise*fume;
    }
    if(uMode>=3.)air*=.15;
    beam+=radiance*dt*(1.-opacity*.63);
    opacity+=dt*air*(1.-opacity);
  }
  gl_FragColor=vec4(beam,min(.83,opacity));
}
`,Ot=`// Shared geometric field for the radiance integral and particle transport.
// The envelope opens with decreasing pressure. Each successive cell contracts
// as the shear layer grows. Turbulence is added only in the volume integrator.
float jetStrength(float altitude) {
  return 1.-smoothstep(.04,.93,altitude);
}
float jetExpansion(float z,float altitude) {
  return altitude*(.27*z+1.2*(1.-exp(-z*.65)));
}
float jetSpacing(float power,float altitude) {
  return (1.45+.79*sqrt(power))*(1.+2.35*altitude);
}
float jetPhase(float z,float spacing) {
  return (z+.006*z*z+.019*sin(1.3*z))/spacing;
}
`,yo=`precision highp sampler3D;
varying vec3 vLocal;
varying vec3 vEye;
varying float vViewDepth;
uniform sampler3D uNoise;
uniform highp sampler2D uDepth;
uniform vec2 uClips;
uniform float uTime;
uniform float uVent;
uniform float uSeed;
uniform float uFlash;
uniform int uStepCount;
float noise(vec3 p){return texture(uNoise,p).r-.5;}

void main(){
  vec3 dir=normalize(vLocal-vEye);
  vec3 origin=vEye+vec3(1.52,.66,-.08);
  vec3 halfSize=vec3(1.71,1.53,1.14);
  vec3 inv=(step(vec3(0.),dir)*2.-1.)/max(abs(dir),vec3(.000001));
  vec3 a=(-halfSize-origin)*inv,b=(halfSize-origin)*inv;
  vec3 lo=min(a,b),hi=max(a,b);
  float start=max(0.,max(lo.x,max(lo.y,lo.z)));
  float stop=min(hi.x,min(hi.y,hi.z));
  float opaque=texelFetch(uDepth,ivec2(gl_FragCoord.xy),0).r;
  float depth=uClips.x*uClips.y/(uClips.y-(uClips.y-uClips.x)*opaque);
  stop=min(stop,depth*length(vLocal-vEye)/max(.00001,vViewDepth));
  if(stop<=start)discard;
  int steps=uStepCount>70?46:23;
  float dt=(stop-start)/float(steps);
  float j=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 p=vEye+(start+j*dt)*dir;
  vec3 integral=vec3(0.);
  float transmittance=1.;
  float clock=uTime+uSeed*13.41;
  float travel=1.04+uVent*1.98;
  float speed=.48+uVent*.69;
  for(int i=0;i<46;i++){
    if(i>=steps||transmittance<.025)break;
    vec3 q=p;
    p+=dir*dt;
    float x=-q.x;
    if(x<-.08||x>travel)continue;
    float age=max(0.,x/travel);
    // The centre line droops as the cold cloud slows. Advect detail
    // along it, curling the cross section around two offset vortices.
    vec2 axis=vec2(-.071*x-.137*x*x,.085+.072*x);
    axis+=min(1.,1.16*x)*vec2(.11*sin(3.81*x-2.*clock),.127*cos(3.22*x-clock));
    float radius=.079+.119*x+.094*sqrt(age);
    vec2 delta=q.yz-axis;
    if(length(delta)>radius*2.34)continue;
    vec3 flow=vec3(x-clock*speed,delta);
    float broad=noise(flow*.057+uSeed);
    float roll=sin(5.1*x-clock*4.113+3.2*broad);
    delta+=radius*.59*vec2(broad,roll);
    vec3 w=flow*.127;
    w.x+=.037*roll;
    w.yz+=.041*vec2(broad,-broad);
    float curl=noise(w+vec3(0.,.046*clock,.26));
    w.yz+=.032*vec2(-curl,curl);
    float fine=noise(w*2.5+vec3(.016*clock,.1,0.));
    float lace=noise(w*6.93+uSeed);
    float fbm=1.23*broad+.99*curl+.484*fine+.256*lace;
    float radial=length(delta)/radius;
    float billow=exp2(-radial*radial*1.16);
    float veil=smoothstep(0.,.52,billow*.81+.69*fbm-.093)*(1.-smoothstep(.9,1.95,radial));
    float fade=smoothstep(-.06,.058,x)*(1.-smoothstep(.22,.99,age));
    float density=(.26*billow+1.13*veil)*fade*uVent;
    float attenuation=1.-exp2(-dt*density*5.17/(.58+.87*age));
    float light=clamp(.54+delta.x/radius*.31+.37*fbm,0.,1.);
    vec3 ice=mix(vec3(.088,.157,.251),vec3(.94,1.22,1.55),light);
    ice+=vec3(.19,.117,.075)*veil+uFlash*vec3(.011,.156,.089)*(.57-.34*light);
    integral+=transmittance*attenuation*ice;
    transmittance*=1.-attenuation;
  }
  gl_FragColor=vec4(integral,1.-transmittance);
}
`,Mo=`precision highp sampler3D;
varying vec3 vLocal;
varying vec3 vEye;
uniform sampler3D uNoise;
uniform float uTime;
uniform float uPower;
uniform float uFlash;
uniform float uMode;

// Local emissivity is integrated only inside the converging bore.
void main(){
  vec3 direction=normalize(vLocal-vEye);
  vec3 halfSize=vec3(.409,.548,.409);
  vec3 origin=vEye-vec3(0.,1.971,0.);
  vec3 inv=(step(vec3(0.),direction)*2.-1.)/max(abs(direction),vec3(.000001));
  vec3 a=(-halfSize-origin)*inv,b=(halfSize-origin)*inv;
  vec3 lower=min(a,b),upper=max(a,b);
  float start=max(0.,max(lower.x,max(lower.y,lower.z)));
  float stop=min(upper.x,min(upper.y,upper.z));
  float dt=(stop-start)/32.;
  if(dt<=0.)discard;
  vec3 p=vEye+direction*(start+dt*.5);
  vec3 light=vec3(0.);
  for(int i=0;i<32;i++){
    float h=2.518-p.y;
    float radius=.178+.229*smoothstep(1.681,2.033,p.y);
    float r=length(p.xz)/radius;
    float t=uTime*.397;
    float az=atan(p.x,p.z)+h*2.1;
    vec3 adv=vec3(p.x+.043*sin(az),p.y+.94*t,p.z+.044*cos(az));
    vec3 swirl=vec3(p.x,p.y*.41+.346*t,p.z);
    float gross=texture(uNoise,adv*.092).r;
    float detail=texture(uNoise,swirl*.377).r;
    float thread=texture(uNoise,vec3(p.xz*1.86,p.y*.367+t*.73)*.233+.04*detail).r;
    float turbulence=.52*gross+.32*detail+.16*thread;
    float hot=smoothstep(.013,.14+gross*.23,h)*(1.-smoothstep(.75,1.12,h));
    float focus=1.-smoothstep(.055,.19+.88*turbulence,r);
    float tendrils=pow(max(0.,sin(az*7.+3.71*turbulence+4.*h)),3.);
    float edges=pow(max(0.,1.-abs(.58-r)),5.)*tendrils;
    float veil=(1.-smoothstep(.63,.967,r))*(1.-smoothstep(.31,.72,h));
    float jets=pow(max(0.,sin(atan(p.x,p.z)*19.+5.*p.y+.64*gross)),4.);
    vec3 gas=vec3(4.61,.923,.061)*hot*focus*(.114+2.17*turbulence);
    gas+=hot*vec3(2.89,1.932,.849)*focus*focus*(.44+thread);
    gas+=vec3(3.9,.324,.015)*edges*hot;
    gas+=vec3(.26,.71,2.9)*(jets+.19)*veil*turbulence;
    gas+=vec3(3.44,.54,.037)*pow(max(0.,turbulence-.34)*2.1,3.)*veil;
    float filament=smoothstep(.47,.86,thread*.81+detail*.21);
    gas*=.42+.69*detail+.46*filament;
    float filamentAngle=az*36.+turbulence*1.15+detail*.74;
    float tracer=pow(max(0.,cos(filamentAngle)),8.);
    gas+=vec3(.038,.247,1.92)*tracer*veil*max(.001,1.-h*3.);
    gas*=.83+.23*smoothstep(.23,.7,thread);
    gas+=vec3(3.74,.275,.038)*filament*(edges+.27*veil);
    gas+=vec3(.15,.742,3.86)*veil*jets*filament;
    light+=dt*(gas*uPower+uFlash*vec3(.037,2.,.43)*focus);
    p+=dt*direction;
  }
  if(uMode==2.)light=light.r*vec3(.353,.311,.242);
  gl_FragColor=vec4(light,1.);
}
`;function ko(){const n=new Uint8Array(262144),e=be(1937);for(let l=0;l<n.length;l++)n[l]=e()*256;const t=new mn(n,64,64,64);return t.format=vn,t.wrapR=t.wrapS=t.wrapT=at,t.minFilter=t.magFilter=it,t.needsUpdate=!0,t}function kt(i,n,e,t,l,o,r=He){const s=[],c=be(e);for(let f=0;f<n;f++)s.push(c(),c(),c());const a=new ve;a.setAttribute("position",new de(s,3));const u=new le({vertexShader:l,fragmentShader:o,uniforms:t,transparent:!0,depthWrite:!1,blending:r}),d=new Je(a,u);return d.frustumCulled=!1,d.renderOrder=6,i.add(d),d}const zt=`
  uniform float uTime;
  uniform float uPower;
  uniform float uFlash;
  uniform float uVent;
  uniform float uPre;
  uniform float uRes;
  varying vec4 vLight;
  float tau=6.283185;
  void pt(vec3 pos,float size) {
    vec4 mv=modelViewMatrix*vec4(pos,1.);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(uRes*size*projectionMatrix[1][1]*.5/max(.03,-mv.z),1.,380.);
  }
`,St=`
  varying vec4 vLight;
  void main(){
    vec2 d=gl_PointCoord*2.-1.;
    float a=max(0.,1.-dot(d,d));
    gl_FragColor=vec4(vLight.rgb,a*a*vLight.a);
  }
`;function zo(i,n){const e=ko(),t={uDepth:{value:null},uClips:{value:new Q},uNoise:{value:e},uTime:{value:0},uPower:{value:.85},uAltitude:{value:0},uMode:{value:1},uFlash:{value:0},uBounds:{value:new Q(2,17)},uWave:{value:-1},uVent:{value:0},uPre:{value:0},uRes:{value:720},uStepCount:{value:60}},l=new st,o=new ae(new he(1,1,1),new le({uniforms:t,vertexShader:bo,fragmentShader:_t+`
`+Ot+`
`+wo,side:mt,transparent:!0,premultipliedAlpha:!0,depthTest:!1,depthWrite:!1}));o.name="Ray-integrated shock train",o.frustumCulled=!1,o.renderOrder=4,l.add(o),o.matrixAutoUpdate=!1;const r=new ae(new he(.818,1.096,.818).translate(0,1.971,0),new le({uniforms:t,vertexShader:`
      varying vec3 vLocal;
      varying vec3 vEye;
      void main(){
        vLocal=position;
        vEye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,fragmentShader:Mo,side:ot,transparent:!0,blending:He,depthWrite:!1}));r.name="Chamber emission",r.renderOrder=5,n.chamber.add(r);const s=kt(n.plate,1850,180,t,zt+`
    void main(){
      float t=fract(position.z+uTime*(1.37+position.y*.87));
      float a=position.x*tau+.8*t;
      float r=.411*sqrt(position.y)*(1.-.58*t*t);
      vec3 pos=vec3(sin(a)*r,2.528-.912*t,r*cos(a));
      pt(pos,.009+.046*t);
      vec3 color=mix(vec3(.27,.78,2.9),vec3(2.59,.73,.09),smoothstep(.0,.42,t));
      vLight=vec4(color,.85*(uPower+uFlash)*(1.-t)*.61);
    }`,St),c=[];for(const{burner:m,side:x}of n.pumps){const y=kt(m,462,x+88,t,zt+`
      void main(){
        float t=fract(position.y+uTime*(.86+position.x*.55));
        float a=position.x*tau-t*3.6;
        float r=(.03+.148*position.z)*(.97-.46*t);
        pt(vec3(cos(a)*r,.254-.528*t,sin(a)*r),.028+t*.057);
        vec3 col=${x<0?"mix(vec3(.04,2.4,1.2),vec3(.07,1.23,2.2),t)":"mix(vec3(2.76,.75,.07),vec3(.47,.06,2.39),t)"};
        vLight=vec4(col,.287*uPre*(1.-t));
      }`,St);c.push(y)}const a=[],u=Ge(-1).inlet;for(const[m,x]of[u[2],u[4],g(-1.12,3.21,.7)].entries()){const y=m<2?"Oxygen induction":"Oxygen instrument rack",M=new pn;n.root.getObjectByName(y).add(M),M.position.copy(x).add(g(-.119,.021,.061));const k=new ae(new he(3.42,3.06,2.28).translate(-1.52,-.66,.08),new le({uniforms:{...t,uSeed:{value:.331+m*.293}},vertexShader:`
          varying vec3 vLocal;
          varying vec3 vEye;
          varying float vViewDepth;
          void main(){
            vLocal=position;
            vEye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
            vec4 mv=modelViewMatrix*vec4(position,1.);
            vViewDepth=-mv.z;
            gl_Position=projectionMatrix*mv;
          }`,fragmentShader:yo,side:mt,transparent:!0,depthWrite:!1,depthTest:!1,premultipliedAlpha:!0}));k.name="LOX condensation "+m,k.matrixAutoUpdate=!1,l.add(k),a.push({anchor:M,field:k})}const d=new Be(6640127,0,5.1,1.8),f=new Be(16737566,0,1.79,2),p=new Be(6977023,0,6.5,2),v=[d,p];for(const m of v)n.skirt.add(m);n.chamber.add(f),d.position.set(.213,-.49,.513),p.position.set(-1.232,-1.31,1.23),f.position.set(0,2.13,.021);const w=new hn(6843135,0,27,.36,.63,1.24);n.skirt.add(w,w.target),w.position.set(0,-.4,0),w.target.position.set(0,-17,0);const h=new me(6647295),b=new me(1507184);return{get visible(){return o.visible||a[0].field.visible},renderExhaust(m,x,y){for(const{field:k,anchor:z}of a)k.visible&&(k.matrix.copy(z.matrixWorld),k.matrixWorldNeedsUpdate=!0);o.matrix.copy(n.skirt.matrixWorld),o.matrixWorldNeedsUpdate=!0,t.uDepth.value=y,t.uClips.value.set(x.near,x.far);const M=m.autoClear;m.autoClear=!1;try{m.render(l,x)}finally{m.autoClear=M}},update(m,x,y){t.uTime.value=m.clock,t.uPower.value=m.power,t.uAltitude.value=m.expansion,t.uMode.value=m.mode,t.uFlash.value=m.flash,t.uWave.value=m.wave,t.uPre.value=m.preburn,t.uVent.value=m.vent,t.uRes.value=x,t.uStepCount.value=y;const M=m.power>0?6.76+9.75*Math.sqrt(m.power):10,k=m.wave>=0?2.12+4.05*m.wave:0;t.uBounds.value.set(Math.max(2.17+m.expansion*(.39*M+1.756),k),M),o.visible=m.power+m.flash>0,r.visible=m.mode<3&&m.cutaway>0&&m.power+m.flash>.002;const z=m.mode===1;for(const{field:F}of a)F.visible=z&&m.vent>.04;for(const F of c)F.visible=z&&m.preburn>.002;s.visible=z&&m.power+m.flash>.002;const S=1+.043*Math.sin(m.clock*77.19)+.031*Math.sin(m.clock*123.6),j=z?(m.power+m.flash)*S:0;d.intensity=j*4.7,p.intensity=j*4.9,f.intensity=z?.64*m.heat*S:0,w.intensity=j*682;for(const F of[d,p,w])F.color.copy(h).lerp(b,m.flash)}}}const ce=320,Pt=Ot+`
  uniform float uClock;
  uniform float uPower;
  uniform float uFeed;
  uniform float uRotorClock;
  uniform float uViewport;
  uniform float uAltitude;
  uniform float uExplode;
  uniform highp sampler2D uOffsets;
  uniform highp sampler2D uRoute;
  varying vec4 vTint;
  vec4 lookup(highp sampler2D field, float t, float row){
    float u=clamp(t,0.,1.)*319.;
    ivec2 pos=ivec2(int(u),int(row));
    return mix(texelFetch(field,pos,0),texelFetch(field,ivec2(min(319,pos.x+1),pos.y),0),fract(u));
  }
  float shockPhase(float d){
    float phase=jetPhase(d,jetSpacing(uPower,uAltitude));
    return abs(fract(phase+.133)-.5)*2.;
  }
  vec4 route(float t,float row){
    vec4 p=lookup(uRoute,t,row);
    vec3 offset=lookup(uOffsets,t,row).xyz;
    if(p.y<0.&&p.w>1.9){
      float d=-p.y;
      float envelope=1.084+jetExpansion(d,uAltitude)+.014*d;
      float lumen=.57+.602*pow(shockPhase(d),.75);
      float train=mix(1.,lumen,jetStrength(uAltitude)*smoothstep(0.,.28,d));
      p.xz*=train*envelope/1.084;
    }
    p.xyz+=uExplode*offset;
    return p;
  }
  vec3 shade(vec4 p,float t) {
    vec3 oxygen=vec3(.003,.438,1.96);
    vec3 methane=vec3(1.49,.34,.033);
    if(p.w<.5) return mix(oxygen,vec3(.07,1.45,.89),smoothstep(.61,.91,t));
    if(p.w<1.5) return mix(methane,vec3(1.31,.047,.59),smoothstep(.59,.9,t));
    if(p.w>2.5)return vec3(.07,.47,1.04);
    float d=max(0.,-p.y);
    float shock=shockPhase(d);
    vec3 c=mix(vec3(1.75,.47,.07),vec3(1.22,.036,.48),1.-smoothstep(1.4,2.5,p.y));
    c=mix(c,vec3(.36,.082,1.53),1.-smoothstep(-1.56,1.44,p.y));
    return mix(c,vec3(.1,1.4,1.8),jetStrength(uAltitude)*(1.-smoothstep(0.,.38,shock))*step(.01,d));
  }
`;function So(i,n,e){const{inlet:t,transfer:l,hot:o}=Ge(i),{point:r,pre:s,r:c}=ut(i),a=t.slice(),u=h=>e.get((i<0?"Oxygen":"Methane")+" "+h),d=a.map(()=>u("induction")),f=V*n/9;for(let h=0;h<21;h++){const b=h/20,m=f+i*V*b*1.65,x=c*(.176+.517*Math.sin(b*Math.PI));a.push(r(x*Math.sin(m),.44-.84*b,x*Math.cos(m))),d.push(u("turbopump"))}a.push(...l),d.push(...l.map(()=>u("hot manifold")));for(let h=0;h<16;h++){const b=h/15,m=f+i*b*7.9;a.push(s.clone().add(C(.108,m,.221-.507*b))),d.push(u("preburner"))}a.push(...o),d.push(...o.map(()=>u("hot manifold")),e.get("Injector deck")),a.push(C(.329,f,2.58));const p=Ae(a);return{f:h=>{const b=p.getPointAt(h),m=.087*Math.sin(f*7+.6),x=p.getTangentAt(h),y=g(0,0,1).cross(x).normalize();return b.addScaledVector(y,m).addScaledVector(x.cross(y),.061*Math.cos(f))},offset:h=>{const b=p.getUtoTmapping(h)*(a.length-1),m=Math.min(a.length-2,Math.max(0,Math.floor(b)));return d[m].clone().lerp(d[m+1],b-m)}}}function Po(i){const n=V*i/34,e=.21+.71*(i*5%17/17);return t=>{const l=2.53-6.16*t-11.36*t*t,o=n+.28*t+.467*Math.sin(t*5);return C(oe(Math.max(0,l))*e,o,l)}}function Co(i){const n=i*V/24;return e=>C(oe(e*2.455)+.056,n,2.455*e)}function Fo(i,n){const e=[];for(const x of[-1,1])for(let y=0;y<9;y++)e.push({type:x<0?0:1,...So(x,y,n)});for(let x=0;x<34;x++)e.push({type:2,f:Po(x)});for(let x=0;x<24;x++)e.push({type:3,f:Co(x)});const t=new Float32Array(e.length*ce*4),l=new Float32Array(t.length);function o(x){const y=ye.smoothstep(x,1.32,1.46),M=ye.smoothstep(x,2.32,2.534);return n.get("Bell skirt").clone().lerp(n.get("Main chamber"),y).lerp(n.get("Injector deck"),M)}const r=[],s=[],c=be(2541);e.forEach(({f:x,type:y,offset:M},k)=>{for(let z=0;z<ce;z++){const S=z/(ce-1),j=x(S);t.set([j.x,j.y,j.z,y],(z+ce*k)*4);const F=M?M(S):o(j.y);l.set([F.x,F.y,F.z,0],(z+ce*k)*4),z>0&&r.push((z-1)/(ce-1),k,0,S,k,0)}for(let z=0;z<(y===2?157:y===3?36:131);z++)s.push(c(),k,c())});const a=new Pe(t,ce,e.length,Qe,Ye),u=new Pe(l,ce,e.length,Qe,Ye);u.needsUpdate=!0,a.needsUpdate=!0;const d={uRotorClock:{value:0},uFeed:{value:0},uClock:{value:0},uPower:{value:1},uViewport:{value:720},uAltitude:{value:0},uRoute:{value:a},uOffsets:{value:u},uExplode:{value:0}},f=new ne;f.name="Propellant and high-speed gas traces",i.add(f);const p=Pt+`
    void advect(vec3 particle,float age){
      float speed=.191+.18*particle.z;
      bool feed=particle.y<18.||particle.y>=52.;
      float clock=feed?uRotorClock:uClock;
      float start=fract(particle.x+speed*clock);
      float t=max(0.,start-speed*age*(feed?.052:.037));
      vec4 p=route(t,particle.y);
      float r=particle.z*5.19+t*6.;
      float s=.021+(1.-smoothstep(-.8,1.6,p.y))*.073;
      p.xz+=vec2(sin(r),cos(r))*(particle.z-.4)*s;
      vec4 mv=modelViewMatrix*vec4(p.xyz,1.);
      gl_Position=projectionMatrix*mv;
      gl_PointSize=clamp((.017+.026*particle.z)*uViewport*projectionMatrix[1][1]*.5/max(.1,-mv.z),1.23,9.);
      float fade=(1.-smoothstep(9.,15.,-p.y))*smoothstep(.0,.024,t);
      vTint=vec4(shade(p,t),fade*(.19+.69*particle.z)*smoothstep(.0,.12,feed?uFeed:uPower));
    }
  `,v=new gn,w=[0,.25,.5,.75,1].flatMap(x=>[x,0,0]);v.setAttribute("position",new de(w,3)),v.setAttribute("particle",new xn(new Float32Array(s),3)),v.instanceCount=s.length/3;const h=new ve;h.setAttribute("position",new de(s,3));const b=new ve;b.setAttribute("position",new de(r,3));function m(x,y,M,k){const z=new le({uniforms:d,transparent:!0,blending:He,depthWrite:!1,vertexShader:M,fragmentShader:`varying vec4 vTint; void main(){
        gl_FragColor=vTint;
        ${x===Je?"vec2 v=2.*gl_PointCoord-1.; gl_FragColor.a*=pow(max(0.,1.-dot(v,v)),2.);":""}
      }`}),S=new x(y,z);S.frustumCulled=!1,S.renderOrder=k,f.add(S)}return m(At,b,Pt+`
    void main(){
      float t=position.x;
      vec4 p=route(t,position.y);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p.xyz,1.);
      bool feed=position.y<18.||position.y>=52.;
      float clock=feed?uRotorClock:uClock;
      float streak=pow(.5+.5*cos(t*60.-clock*13.+position.y*1.44),5.);
      float fade=1.-smoothstep(8.,15.,-p.y);
      vTint=vec4(shade(p,t),fade*((p.w>2.5?.039:.112)+.168*streak)*(.17+.83*smoothstep(.0,.12,feed?uFeed:uPower)));
    }`,8),m(Lt,v,p+`
    attribute vec3 particle;
    void main(){
      advect(particle,position.x);
      vTint.a*=(1.-position.x)*.62;
    }`,9),m(Je,h,p+"void main(){advect(position,0.);}",10),{count:s.length/3,streamlines:v.instanceCount,update(x,y){f.visible=x.mode===3,d.uClock.value=x.flowClock,d.uPower.value=x.power,d.uFeed.value=x.rpm,d.uRotorClock.value=x.loxTurns/540,d.uExplode.value=x.explode/100,d.uViewport.value=y,d.uAltitude.value=x.expansion}}}function Ao(i){const n=i.explode/100;switch(i.preset){case"Cutaway Core":return[2.258,3.76,.291,-.264,0,31,3.97];case"Mach Plume":return[-5.09,12.344+i.expansion*1.924,.274,-.102,-1.142,32,16.74];case"Turbopumps":return[3.063,2.85,-.185,.219,0,28,4.61];case"Nozzle Throat":return[1.042,3.544,.305,-.62,0,33,3.52];case"Cinema Orbit":return[1.902,7.63,.365+i.clock*.168,-.098+.175*Math.sin(i.clock*.36),0,31,4.87];default:return i.mode===4?[2.041,6.643+n*4.11,.099,-.066,0,8.2,6.862+n*4.7]:[1.555+.211*n,7.103+3.95*n,.508+.066*n,-.224-.024*n,0,33.7,4.923+4.38*n]}}function To(i,n){const e=new bn(33,1,.037,190),t=e.clone();e.position.set(3,0,10);const l=new Zt(e,i);i.addEventListener("touchstart",h=>{h.cancelable&&h.preventDefault()},{passive:!1}),l.enableDamping=!0,l.dampingFactor=.127,l.minDistance=.151,l.maxDistance=384,l.zoomSpeed=.876,l.rotateSpeed=.61,l.panSpeed=.738,l.screenSpacePanning=!0;let o=!1,r=0,s=1,c=1,a=0;const u=new wn,d=g(),f=g(),p=g();l.addEventListener("start",()=>{o||n(),o=!0});function v(h){const b=h.lens,{target:m,height:x,azimuth:y,pitch:M,fov:k=35,roll:z=0,offsetX:S=0,offsetY:j=0}=b,F=.5*x/Math.tan(k*Math.PI/360);if(f.fromArray(m),t.aspect=s/c,t.fov=k,t.near=Math.max(.014,.005*(F-13)),t.far=Math.max(140,F+76),t.position.setFromSphericalCoords(F,Math.PI*.5-M,y).add(f),t.lookAt(f),t.rotateZ(z),t.setViewOffset(s,c,S*s,j*c,s,c),h.wave>=0){const D=.038*Math.exp(-h.wave*6.21);t.translateX(D*Math.cos(h.clock*96.13)),t.translateY(D*Math.sin(h.clock*114.1))}t.updateMatrixWorld(),b.focus=Math.max(.01,F+(b.focalShift??0))}function w(h,b,m){if(h.lens)return v(h);const x=h.hudVisible&&!h.collapsed,y=x&&s<744&&c>=s,M=x&&s<944&&!y,k=s/c<.98,z=h.preset==="Mach Plume",S=z&&h.hudVisible&&!k&&(s<944||c<=442),j=x&&s<744?14:c<=442?192:143,F=x?280:12,D=Math.min(344,c*.47)+10,O=y?79:0,H=Math.max(136,c-O-D);if(o)l.update();else{let[Y,N,Me,Ke,Te,je,te]=Ao(h);const De=h.preset==="Hero 3/4"||h.preset==="Cinema Orbit",X=h.explode/100;if(h.preset==="Cinema Orbit"&&(N+=4.68*X,te+=4.23*X),!De&&X>0&&(N+=X*(z?2.1:3.8),te+=X*3.7),k&&z&&(Te=-.168,te=6.8+h.expansion*6,N=21),y)N=Math.max(N*c/H,te*c/(s-11));else if(S)N=Math.max(N,(19.7+3.7*X)*c/Math.max(160,s-j-F));else if(M){const W=Math.max(190,s-(s>c?429:281));N=Math.max(N,(z&&!k?19.7:te)*c/W)}else if(x&&s>=944){const W=Math.max(380,s-462);N=Math.max(N,(z?20.14:te)*c/W)}else h.hudVisible&&z&&!k?N=Math.max(N,19.61*c/Math.max(361,s-(s>=944?387:248))):N=Math.max(N,te*c/s);k&&h.hudVisible&&!y&&(N*=1.12),k&&z&&h.hudVisible&&s<744&&!y&&(N=Math.max(N,(21+2.1*X)*c/Math.max(210,c-225)));const Le=N*.5/Math.tan(je*Math.PI/360),P=m?1:1-Math.exp(-b*5.7),q=Math.PI/2-Ke;f.set(0,Y,0),z&&(f.y-=1.21*X);const B=e.position.clone().sub(l.target);u.setFromVector3(B);let A=Me-u.theta;A=Math.atan2(Math.sin(A),Math.cos(A)),u.theta+=A*P,u.phi+=(q-u.phi)*P,e.fov+=(je-e.fov)*P;const _=B.length()*2*Math.tan(t.fov*Math.PI/360);u.radius=m?Le:ye.lerp(_,N,P)*.5/Math.tan(e.fov*Math.PI/360),l.target.lerp(f,P),e.position.copy(l.target).add(d.setFromSpherical(u)),e.lookAt(l.target),r+=(Te-r)*P}t.position.copy(e.position),t.quaternion.copy(e.quaternion),t.fov=e.fov,t.aspect=e.aspect;const ie=e.position.distanceTo(l.target);t.near=Math.max(.037,.0045*(ie-12)),t.far=Math.max(190,ie+82),t.rotateZ(r);const G=h.wave>=0?.027*Math.exp(-h.wave*7.1):0;G>0&&t.position.add(p.set(Math.sin(h.time*137),Math.cos(h.time*99),.4*Math.sin(h.time*67)).multiplyScalar(G));const R=h.hudVisible&&!h.collapsed&&s>=944,L=S?(F-j)*.5:R?pe(s<1190?55:38,0,s*.08):M?s>c?56:134:0;a=m?L:ye.lerp(a,L,1-Math.exp(-b*5.7));const $=y?(D-O)*.5:h.hudVisible&&s<744&&s/c<.93?-c*(c<739?.084:.044):0;t.setViewOffset(s,c,a,$,s,c),t.updateMatrixWorld()}return{camera:t,orbit:l,resize(h,b){s=h,c=b,e.aspect=s/c,e.updateProjectionMatrix()},resume(){o&&(l.enableDamping=!1,l.update(),l.enableDamping=!0),o=!1},isManual:()=>o,update:w}}const jo={speaker:'<path d="M11 4 5.6 8.5H2v7h3.6L11 20zM15 8q4 4 0 8m3-11q7 7 0 14"/>',mute:'<path d="M11 4 5.6 8.5H2v7h3.6L11 20zM16 9l6 6m0-6-6 6"/>',hide:'<path d="M3 8V4h5m8 0h5v4m0 8v4h-5M3 16v4h5M7 12q5-7 10 0-5 7-10 0Z"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',chevron:'<path d="m6 6 6 6-6 6m7-12 6 6-6 6"/>',power:'<path d="M12 2v10M6.4 5.4a9 9 0 1 0 11.2 0"/>',studio:'<circle cx="12" cy="12" r="9.2"/><ellipse cx="12" cy="12" rx="5.3" ry="9.2" transform="rotate(35 12 12)"/><path d="M5 6q2 9 14 12"/>',thermal:'<path d="M8.8 13.1V5a3.2 3.2 0 1 1 6.4 0v8.1a5 5 0 1 1-6.4 0Z"/><circle cx="12" cy="17" r="1.7" fill="currentColor"/><path d="M12 17V8m6-3h2m-2 4h1.7"/>',flow:'<path d="M2 7c7.5 0 6.2-4 12.4-4A4.5 4.5 0 0 1 19 7.4c0 3.4-4.3 3.8-4.3 1.2M2 12c5 0 7-2 10 0s5 2 10 0M2 17c5.7-1 7.4 4 12 4s4-4 2-4"/>',blueprint:'<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10M7.5 4.5l9 5v5"/>',camera:'<path d="M4 7h3l1.9-3h6.2L17 7h3q2 0 2 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 2-2Z"/><circle cx="12" cy="13" r="4"/>',core:'<path d="m7 3 10 0v5l-2 3 4 9H5l4-9-2-3zM12 1v22M7 7h10M8 14h8"/>',flame:'<path d="M11.8 2C12 7 5 9 5 14.3a7 7 0 0 0 14 0c0-4.2-2.3-5.9-2.3-5.9s-.3 2.4-2 2.8C16 6 11.8 2 11.8 2Z"/><path d="M12 21q-4-2 0-7 4 5 0 7Z"/>',turbine:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="2.1"/><path d="M12 10Q17 7 13 3m1 9q5 2 7-3m-8 5q1 5 6 4m-8-4q-5 3-2 7m1-9q-5-3-7 2m8-4Q10 5 5 6"/>',bell:'<path d="M8 3h8v4q0 6 5 13H3Q8 13 8 7ZM7 7h10M6 14h12M3 20h18"/>',orbit:'<circle cx="12" cy="12" r="4.6"/><ellipse rx="11.4" ry="5.9" cx="12" cy="12" transform="rotate(-34 12 12)"/><circle cx="5.1" cy="19" r="1.55" fill="currentColor"/>',stand:'<path d="M3 21V3h18v18M3 7h18M3 13l4-6v14m10 0V7l4 6m-9-6v6m-2-2v3h4v-3M2 21h6m8 0h6"/>',box:'<path d="m4 7 8-4 8 4v10l-8 4-8-4zM4 17l8-4 8 4M12 3v10"/>',controls:'<path d="M3 7h5m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="7" r="2"/><circle cx="15" cy="17" r="2"/>',drag:'<path d="M3 12h18m-3-3 3 3-3 3M6 9l-3 3 3 3m6-12v18M9 6l3-3 3 3M9 18l3 3 3-3"/>',mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',zoom:'<circle cx="10" cy="10" r="7.2"/><path d="m16 16 5.3 5.3M7 10h6M10 7v6"/>',x:'<path d="m5 5 14 14M5 19 19 5"/>'},Z=i=>`<svg aria-hidden="true" class="icon icon-${i}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">${jo[i]}</svg>`,Do=""+new URL("mark-Cr2DBQpx.svg",import.meta.url).href,T=i=>document.getElementById(i),Ut=[["thrust","Thrust","tf"],["chamber","Chamber","bar"],["loxRPM","LOX pump","RPM"],["ch4RPM","CH₄ pump","RPM"],["isp","Specific impulse","s"],["mach","Exit Mach",""]],Ue={throttle:["Throttle","%"],altitude:["Altitude"," km"],cutaway:["Cutaway","%"],explode:["Explode","%"],gimbalX:["Gimbal X","°"],gimbalY:["Gimbal Y","°"]},Lo=["camera","core","flame","turbine","bell","orbit"],qo=["studio","thermal","flow","blueprint"];function we(i){const[n,e]=rt[i];return`<label class="control"><span>${Ue[i][0]}</span><output id="read-${i}" for="${i}"></output>
  <input id="${i}" aria-label="${Ue[i][0]}" type="range" min="${n}" max="${e}" step="${n<0?.1:1}"></label>`}function Eo([i,n,e],t){return`<div class="metric">
    <div class="metric-title">${n}</div>
    <div class="metric-row"><div><strong id="m-${i}"></strong><small>${e}</small></div>
    <svg class="trend" viewBox="0 0 62 24" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="spark${t}" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="currentColor" stop-opacity=".31"/><stop offset=".95" stop-color="currentColor" stop-opacity="0"/>
      </linearGradient></defs>
      <path fill="url(#spark${t})" id="fill-${i}"/>
      <path stroke="currentColor" stroke-width="1.25" fill="none" id="trace-${i}"/>
    </svg></div>
  </div>`}function Ro(){return`
    <div class="edge-shading"></div>
    <header class="identity">
      <img src="${Do}" width="40" alt=""/>
      <h1>RAPTOR <em>3</em></h1><b>//</b><span>FFSC METHALOX</span>
    </header>
    <div class="utilities">
      <button id="audio" aria-label="Toggle audio" aria-pressed="false" title="Audio on / off">${Z("mute")}<span>Audio off</span></button>
      <button id="hide" aria-label="Hide HUD" aria-keyshortcuts="H" title="Hide HUD (H)">${Z("hide")}<span>Hide HUD</span><kbd>H</kbd></button>
      <button id="open" aria-controls="panel" aria-label="Show control panel">${Z("controls")}</button>
    </div>
    <aside class="telemetry" aria-label="Live telemetry">
      <div id="status"><i></i><span id="phase"></span></div>
      <div class="metrics">${Ut.map(Eo).join("")}</div>
    </aside>
    <aside id="panel" class="glass" aria-label="Engine controls">
      <section id="rendermode">
        <div class="heading"><h2>Render mode</h2>
        <button id="collapse" title="Collapse controls" aria-label="Collapse controls">${Z("chevron")}</button></div>
        <div class="mode-grid">${ge.map((i,n)=>`<button class="mode" id="mode-${n+1}" title="${i} (${n+1})" aria-keyshortcuts="${n+1}">${Z(qo[n])}${i}</button>`).join("")}</div>
      </section>
      <section class="power">
        <div class="heading"><h2>Engine</h2></div>
        ${we("throttle")}${we("altitude")}
        <button id="ignition"></button>
      </section>
      <section>
        <div class="heading"><h2>Inspection</h2>
        <button id="rotors" hidden role="switch" aria-checked="false" aria-keyshortcuts="R"
          title="View rotors at 1/900 speed (R). RPM and audio stay at simulated speed."><span>Slow rotors</span><i></i></button></div>
        ${we("cutaway")}${we("explode")}
      </section>
      <section>
        <div class="heading"><h2>Gimbal</h2>
        <button id="sweep" role="switch" aria-checked="false"><span>TVC Sweep</span><i></i></button></div>
        ${we("gimbalX")}${we("gimbalY")}
      </section>
      <section class="environment">
        <div role="group" aria-label="Environment" class="toggles">
          <button id="stand">${Z("stand")} Test Stand</button><button id="studio">${Z("box")} Studio</button>
        </div>
      </section>
    </aside>
    <nav id="cameras" class="glass" aria-label="Camera presets">
      ${xe.map((i,n)=>`<button class="view" id="cam-${n}" aria-label="${i}" title="${i}">${Z(Lo[n])}<span>${i}</span></button>`).join("")}
    </nav>
    <div class="hints"><span>${Z("mouse")} Drag to orbit</span><span>${Z("zoom")} Scroll to zoom</span></div>
    <div id="thermal" class="legend" hidden>
      <strong>Temperature <b id="peak"></b></strong><i><b id="marker"></b></i>
      <div><span>90</span><span>300</span><span>1,000</span><span>3,500</span></div>
    </div>
    <div id="flow" class="legend" hidden><strong>Flow state</strong><div>
      <span style="--key:#36cfff">LOX</span><span style="--key:#ff962d">CH₄</span>
      <span style="--key:#fa5a8d">Hot gas</span><span style="--key:#af77ff">Exhaust</span>
    </div></div>
    <div id="design" hidden>Nominal ratings<span>ISP in vacuum</span></div>
    <svg id="leaders" aria-hidden="true"></svg>
  `}const Vo="http://www.w3.org/2000/svg";function No(i){const{pumps:n,chamber:e,skirt:t,plate:l}=i,o=[[n[0].pump,g(0,.313,0),-1,.236,"LOX PUMP","32,400 RPM"],[e,g(-.438,2.144,.311),-1,.471,"CHAMBER","350 BAR"],[t,g(-.823,.505,.529),-1,.707,"REGEN CHANNELS",""],[n[1].pump,g(0,.313,0),1,.271,"CH4 PUMP","34,800 RPM"],[l,g(.41,2.56,.221),1,.464,"THRUST","280 tf"],[t,g(.823,.062,.816),1,.707,"ISP","380 s"]],r=T("leaders"),s=o.map(([c,a,u,d,f,p])=>{const v=document.createElementNS(Vo,"g");return v.innerHTML=`<polyline/><circle r="3.5"/><text>${f}</text><text class="nominal">${p}</text>`,r.appendChild(v),{group:c,p:a,side:u,y:d,els:v.children}});return(c,a,u,d)=>{const f=c<744,p=d&&f&&a>=c,v=p?a-Math.min(344,.47*a)-86:a,w=f?15:c>=1200?Math.max(241,c*.19):Math.max(21,c*.067),h=d&&!p?c-Math.max(283,c*.247):c-w;for(const{group:b,p:m,side:x,y,els:M}of s){const k=m.clone().applyMatrix4(b.matrixWorld).project(u),z=(k.x+1)*c*.5,S=(1-k.y)*a*.5,j=(f&&y===.707?.754:y)*v+(p?76:0),F=x<0?w:h,D=f?66:c>1150?111:91,O=F-D*x;M[0].setAttribute("points",`${z},${S} ${O},${j} ${F},${j}`),M[1].setAttribute("cx",z),M[1].setAttribute("cy",S);for(let H=2;H<4;H++)M[H].setAttribute("x",F),M[H].setAttribute("y",j+(H===2?-8:20)),M[H].setAttribute("text-anchor",x<0?"start":"end")}}}function _o(i,n,e){const l=Math.floor(n*11);let o="";for(let r=0;r<36;r++){const s=(r+l)*(i+1)*.528,c=2.1*Math.sin(s)+1.7*Math.sin(s*.521+12*i)+2.14*Math.cos(11*s)+1.2*Math.cos(s*6.37);o+=(r===0?"M":"L")+(r*62/35).toFixed(1)+" "+(20-e*(8.9+c*.84)).toFixed(1)}return o}function Bo(i,n){return i==="mach"?n.toFixed(2):i==="thrust"?n.toFixed(1):i==="chamber"?String(Math.round(n)):n.toLocaleString("en-US")}function Io(i,n,e){const t=T("hud");t.innerHTML=Ro(),T("restore").innerHTML=Z("hide");const l=No(n),o=()=>e.set({hudVisible:!i.hudVisible});T("hide").onclick=T("restore").onclick=o,T("audio").onclick=async()=>{const a=await e.audio();T("audio").innerHTML=Z(a?"speaker":"mute")+"<span>Audio "+(a?"on":"off")+"</span>",T("audio").setAttribute("aria-pressed",a)},T("collapse").onclick=()=>e.set({collapsed:!0}),T("open").onclick=()=>e.set({collapsed:!1}),T("ignition").onclick=e.power,T("rotors").onclick=()=>e.set({slowRotors:!i.slowRotors}),T("sweep").onclick=()=>e.set({tvcSweep:!i.tvcSweep});for(const a of["stand","studio"])T(a).onclick=()=>e.set({env:a});ge.forEach((a,u)=>T("mode-"+(u+1)).onclick=()=>e.set({mode:u+1})),xe.forEach((a,u)=>T("cam-"+u).onclick=()=>e.preset(a));for(const a of Object.keys(Ue))T(a).oninput=u=>{const d={[a]:Number(u.target.value)};a.startsWith("gimbal")&&(d.tvcSweep=!1),e.set(d)},T(a).ondblclick=()=>e.set({[a]:a==="throttle"?85:0,...a.startsWith("gimbal")?{tvcSweep:!1}:{}});window.addEventListener("keydown",a=>{a.altKey||a.metaKey||a.ctrlKey||a.repeat||(/^[1-4]$/.test(a.key)&&e.set({mode:Number(a.key)}),a.key.toLowerCase()==="h"&&o(),a.key.toLowerCase()==="r"&&e.set({slowRotors:!i.slowRotors}),a.key==="Escape"&&(i.hudVisible?innerWidth<944&&e.set({collapsed:!0}):o()))});let r="",s="";function c(a,u,d){if(t.hidden=!a.hudVisible,t.classList.toggle("paused",a.paused),T("restore").hidden=a.hudVisible,!a.hudVisible)return;const f=a.cutaway>0||a.explode>0||a.mode===3||a.slowRotors,p=[f,a.slowRotors,a.mode,a.preset,a.collapsed,a.env,a.sequence,a.phase,et(a),a.tvcSweep,a.time<3.5,d].join();if(r!==p){r=p,t.dataset.mode=a.mode,t.classList.toggle("collapsed",a.collapsed),T("phase").textContent=a.phase,T("status").dataset.idle=String(a.phase==="Standby"||a.phase==="Shutdown"),T("rotors").hidden=!f,T("rotors").setAttribute("aria-checked",a.slowRotors),T("sweep").setAttribute("aria-checked",a.tvcSweep),T("thermal").hidden=a.mode!==2,T("design").hidden=a.mode!==4,T("flow").hidden=a.mode!==3;const w=et(a);T("ignition").classList.toggle("on",w),T("ignition").innerHTML=Z(w?"power":"flame")+(w?"Shutdown":"Ignite");for(const h of["stand","studio"])T(h).setAttribute("aria-pressed",a.env===h);xe.forEach((h,b)=>T("cam-"+b).setAttribute("aria-pressed",a.preset===h&&!d)),ge.forEach((h,b)=>T("mode-"+(b+1)).setAttribute("aria-pressed",a.mode===b+1))}for(const[w,[,h]]of Object.entries(Ue)){const[b,m]=rt[w],x=b<0?a[w].toFixed(1):Number(a[w].toFixed(1)),y=(b<0&&x>0?"+":"")+x+h;T("read-"+w).textContent!==y&&(T(w).value=x,T("read-"+w).textContent=y,T(w).style.setProperty("--pct",(x-b)/(m-b)*100+"%"))}const v=[Math.floor(a.time*11),a.power,a.rpm,a.altitude].join();s!==v&&(s=v,Ut.forEach(([w],h)=>{T("m-"+w).textContent=Bo(w,a[w]);const b=_o(h,a.time,h===2||h===3?a.rpm:a.power);T("trace-"+w).setAttribute("d",b),T("fill-"+w).setAttribute("d",b+"L62 24H0Z")})),a.mode===2&&(T("peak").textContent=a.peakK.toLocaleString("en-US")+" K",T("marker").style.left=Math.min(99.8,Math.log(a.peakK/90)/Math.log(3500/90)*100)+"%"),a.mode===4&&l(innerWidth,innerHeight,u,!a.collapsed)}return{update:c}}class Oo{active=!1;create(){const n=this.ctx=new AudioContext,e=n.createDynamicsCompressor();e.threshold.value=-16,e.ratio.value=9,e.connect(n.destination);const t=this.master=n.createGain();t.gain.value=0,t.connect(e);const l=be(1186),o=n.createBuffer(1,n.sampleRate*5,n.sampleRate),r=o.getChannelData(0);for(let a=0;a<r.length;a++){const u=l()<.0024?1.76:.89;r[a]=(l()*2-1)*u}const s=n.createBufferSource();s.buffer=o,s.loop=!0,s.start();const c=(a,u,d,f)=>{const p=n.createBiquadFilter();p.type=u,p.frequency.value=d,p.Q.value=f;const v=n.createGain();return v.gain.value=0,a.connect(p).connect(v).connect(t),{filter:p,amp:v.gain}};this.rumble=c(s,"lowpass",128,3.7),this.crackle=c(s,"bandpass",790,1.4),this.hiss=c(s,"highpass",3760,1.9),this.whines=[0,1].map(a=>{const u=n.createOscillator();u.type=a?"triangle":"sine";const d=c(u,"lowpass",2400,1);return u.start(),{...d,hz:u.frequency}})}async toggle(){return this.ctx||this.create(),this.active=!this.active,this.active&&await this.ctx.resume(),this.master.gain.setTargetAtTime(this.active?.34:0,this.ctx.currentTime,.045),this.active}update(n){if(!this.active)return;const e=this.ctx.currentTime,t=(r,s)=>r.setTargetAtTime(s,e,.058),l=n.paused?0:1,o=n.wave>=0?Math.exp(-n.wave*10):0;t(this.rumble.filter.frequency,53+96*n.power+124*o),t(this.rumble.amp,l*(2.19*n.power+1.22*o+.36*n.flash)),t(this.crackle.amp,l*(.384*n.power*(1+.22*Math.sin(n.clock*62))+.3*n.flash)),t(this.hiss.amp,l*(.102*n.vent+.056*n.power)),this.whines.forEach(({hz:r,amp:s},c)=>{t(r,92+(c?n.loxRPM:n.ch4RPM)/60*(c?1:1.58)),t(s,l*.037*n.rpm)})}}const re=document.getElementById("world"),ue=re.getContext("webgl2",{antialias:!1,powerPreference:"high-performance",alpha:!1}),tt=document.getElementById("loading");ue?Uo():(tt.dataset.loadError="webgl2",tt.textContent="This exhibit requires WebGL 2. Enable graphics acceleration and reload.");function Uo(){const i=new Pn({canvas:re,context:ue}),n=ue.getExtension("WEBGL_debug_renderer_info"),e=n?ue.getParameter(n.UNMASKED_RENDERER_WEBGL):"WebGL2",t=/swiftshader|llvmpipe/i.test(e),l=!!ue.getExtension("EXT_color_buffer_float"),o={...Tn,collapsed:innerWidth<944},r=new st,s=To(re,()=>{z=!0}),c=s.camera,a=new Oo,u=xo(i,r),d=new Gn,f=fo(r,d),p=zo(r,f),v=Fo(f.root,f.offsets),w=t?0:Math.min(4,ue.getParameter(ue.MAX_SAMPLES)),h=new qt(1,1,{samples:w,depthTexture:new Mn(1,1),type:l?Et:yn}),b=new Qt(i,h),m=new Yt(new Q(1,1),.05,.11,1.2);b.addPass(new Jt(r,c));const x=new Cn(c,p.renderExhaust);b.addPass(x),b.addPass(m);const y=new An(c,x);b.addPass(y),i.info.autoReset=!1,i.toneMapping=kn,i.toneMappingExposure=.88;let M=1,k=1,z=!0,S=0,j=0,F,D=performance.now(),O=0,H=performance.now(),ie=!1,G=null,R;function L(){const P=innerWidth,q=innerHeight;F&&P>=944!=F>=944&&(o.collapsed=P<944),F=P;const B=Math.min(1.75,devicePixelRatio,Math.sqrt(42e5/(P*q)));i.setPixelRatio(B),i.setSize(P,q,!1);const A=re.width,_=re.height,W=t||devicePixelRatio>1.3?1:Math.max(1,Math.min(1.6,Math.sqrt(245e4/(A*_))));M=Math.round(A*W),k=Math.round(_*W),b.setSize(M,k),u.resize(M,k),s.resize(P,q),z=!0}L(),window.addEventListener("resize",L),s.orbit.addEventListener("change",()=>{z=!0});const $={loxTurns:0,ch4Turns:0,flowClock:0},Y={loxTurns:0,ch4Turns:0};function N(P,q=!0){if(q&&"slowRotors"in P&&o.slowRotors!==P.slowRotors){const _=Se(o),W=P.slowRotors?1/900:1;for(const ke in Y)Y[ke]+=(_[ke]+$[ke])*(_.rotorScale-W)}if(q&&"tvcSweep"in P&&P.tvcSweep!==o.tvcSweep){const _=Se(o);P.tvcSweep?o.sweepStart=_.clock:(o.gimbalX=+_.gimbalX.toFixed(1),o.gimbalY=+_.gimbalY.toFixed(1),o.sweepStart=null)}!q&&("time"in P||"tvcSweep"in P)&&(o.sweepStart=null);const B=q&&("throttle"in P||"sequence"in P),A=B?Se(o):null;if(!q&&("time"in P||"sequence"in P||"running"in P)){o.clockOrigin=0,o.coast=null;for(const _ in $)$[_]=0;for(const _ in Y)Y[_]=0}if(B&&"sequence"in P&&(o.clockOrigin=A.clock,o.coast=null,P.sequence==="shutdown")){const _=Math.sqrt(A.throttle*.01)||1;o.coast={spin:A.spin,fire:A.fire,heat:A.heat/_,preburn:A.preburn/_,flash:A.flash}}if(Ln(o,P),B){const _=Se(o);for(const W in $)$[W]+=A[W]-_[W]}"cutaway"in P&&(ie=!1),("cutaway"in P||!q)&&(G=null),"preset"in P&&s.resume(),z=!0}function Me(){N({sequence:"ignition",throttle:o.throttle||85,time:0})}function Ke(){N({sequence:"shutdown",time:0})}function Te(P){const q={"Cutaway Core":65,Turbopumps:62,"Nozzle Throat":56}[P];if(ie||o.cutaway===0){const B=q||0;o.paused?o.cutaway=B:G={start:o.cutaway,target:B,elapsed:0},ie=!!q||!!G}N({preset:P})}const je=Io(o,f,{set:N,preset:Te,audio:()=>a.toggle(),power:()=>et(o)?Ke():Me()});function te(P=0,q=!1,B=null){z=!1;const A=Se(o);B&&(A.lens={...B},Number.isFinite(B.clock)&&(A.clock=B.clock),Number.isFinite(B.wave)&&(A.wave=B.wave),Number.isFinite(B.vent)&&(A.vent=B.vent));for(const ft in $)A[ft]+=$[ft];s.update(A,P,q),f.update(A,Y),d.update(A),p.update(A,k,t?64:B?.steps??88),v.update(A,k),je.update(A,c,s.isManual()),a.update(A);const _=A.mode<=2&&!t;x.enabled=_||p.visible,x.uniforms.gain.value=_?A.mode===1?7.7:2.8:0,m.enabled=A.mode!==4,m.strength=[0,.067+.051*A.flash,.022,.062,0][A.mode],m.threshold=A.mode===3?.73:1.08,y.update(A,f,re.width,re.height),i.info.reset(),u.render(A,c,f),b.render(P);const{calls:W,triangles:ke,lines:Ht,points:$t}=i.info.render;R={...A,modeName:ge[A.mode-1],frames:++S,calls:W,triangles:ke,lines:Ht,points:$t}}function De(){return{...R,...f.stats,fps:Math.round(j*10)/10,gpu:e,webgl2:i.capabilities.isWebGL2,three:zn,renderWidth:M,renderHeight:k,width:re.width,height:re.height,flowParticles:v.count,flowStreamlines:v.streamlines,samples:w,audio:a.active,manualCamera:s.isManual(),camera:c.position.toArray(),programs:i.info.programs.length,geometries:i.info.memory.geometries,textures:i.info.memory.textures,glError:ue.getError()}}function X(P,q=null){return N(P,!1),te(0,!0,q),H=performance.now(),De()}function Le(P){requestAnimationFrame(Le);const q=Math.max(0,Math.min(.12,(P-H)/1e3));if(H=P,!o.paused&&(o.time+=q,G)){G.elapsed+=q;const{start:B,target:A,elapsed:_}=G;o.cutaway=B+(A-B)*U(0,.77,_),_>=.77&&(o.cutaway=A,ie=A>0,G=null)}(!o.paused||z)&&(te(q,o.paused&&!s.isManual()),O++,P-D>=1e3&&(j=O*1e3/(P-D),O=0,D=P))}te(0,!0),tt.remove(),window.__RAPTOR_DEBUG__={setState:P=>X(P),captureFrame({state:P,lens:q,markers:B=[]}){if(q?.target?.length!==3||![...q.target,q.height,q.azimuth,q.pitch].every(Number.isFinite)||q.height<=0)throw new TypeError("A camera pose needs a target, positive view height, azimuth and pitch");const A=X({...P,hudVisible:!1,paused:!0},q);return A.screen=B.map(_=>{const W=new fe().fromArray(_).applyMatrix4(f.root.matrixWorld).project(c);return[.5+.5*W.x,.5-.5*W.y]}),A},triggerIgnition(){return X({sequence:"ignition",throttle:o.throttle||85,time:0})},triggerShutdown(){return X({sequence:"shutdown",time:0})},getStats:De,modes:ge,presets:xe},H=performance.now(),requestAnimationFrame(Le)}
