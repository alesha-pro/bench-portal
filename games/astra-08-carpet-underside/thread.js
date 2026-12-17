import * as T from 'three';
import {rng,TAU,group,mesh,smooth} from './core.js';

// One unwinding strand holds together the pull-out and the subsequent plunge.
// All plies share a swept spline but each has a different torsion and fuzz length.
export function looseEnd(parent,u){
 const root=group(parent),seed=rng(87123);
 const position=[],tint=[],triangles=[];
 const n=230,ring=5;
 for(let k=0;k<83;k++){
  let phase=k*TAU/7,blend=seed(),width=k<7?(.93+.36*seed()):.068+.071*seed(),orbit=k<7?.68:1.12+2.2*seed();
  const c=new T.Color(k<7?['#922717','#f3ac45','#fff4bc','#731523','#dd8537','#ca7018','#ffedae'][k]:k%3?'#c07935':'#ffcf75');
  for(let i=0;i<=n;i++)for(let j=0;j<=ring;j++){
   let s=i/n;
   let q=TAU*j/ring,p=phase+s*TAU*(16.+blend*4);
   let rad=orbit*(1+Math.sin(18.*s+phase)*(k>7?.33:.03));
   let x=.00024*(rad*Math.cos(p)+width*.662*Math.cos(q));
   let z=.00024*(rad*Math.sin(p)+width*.662*Math.sin(q));
   let a=position.length/3;
   position.push(s,x,z);
   let lit=.57+.41*Math.cos(q-.5);
   tint.push(c.r*lit,c.g*lit,c.b*lit);
   if(i&&j)triangles.push(a-ring-2,a-ring-1,a,a-ring-2,a,a-1);
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('tint',new T.Float32BufferAttribute(tint,3));g.setIndex(triangles);
 const m=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:`
  attribute vec3 tint;uniform float clockTime;
  varying vec3 col;
  void main(){
   float t=clockTime;
   float s=position.x-.5,u=s*.087;
   float d=u-.008*sin(t*2.22-.83);
   float w=exp(-.82*pow(abs(d)/.008,2.));
   float ripple=sin(s*23.+t*3.97)*.00132;
   float z=.0031+w*(.0093+.0011*sin(t*4.03))+.00108*sin(s*16.-t*3.02)+position.z;
   z*=1.-smoothstep(2.7,4.,t);
   float x=.689-.013*min(t,3.)-.0038*cos(s*11.-t*2.)+position.y;
   float y=.013+u+ripple;
   vec3 wp=vec3(x,y,z);
   col=tint*(.36+2.21*w)+vec3(.092,.039,.009)*w;
   gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
  }`,fragmentShader:`
  varying vec3 col;
  void main(){gl_FragColor=vec4(col,1.);}
  `});
 const o=mesh(root,g,m);o.frustumCulled=false;o.castShadow=false;
 return t=>{root.visible=t<4.1}
}
