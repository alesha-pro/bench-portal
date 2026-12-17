import * as T from 'three';
import {rng,TAU,canvas,map} from './core.js';

export function crystalStars(){
 const g=canvas(512,320);
 function bead(x,y,r){
   g.save();g.shadowBlur=r*4;g.shadowColor='#ff9146';
   g.fillStyle='#ffe5b7';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.restore()
 }
 g.strokeStyle='#ffd69586';g.lineWidth=1.5;
 for(let s of [-1,1])for(let n=0;n<3;n++){
  const x=256+s*(210-66*n),y=98+35*n;
  g.beginPath();g.moveTo(256,203);g.bezierCurveTo(256+s*43,86,x+s*8,y-44,x,y);g.stroke();
  g.beginPath();g.moveTo(x-19,y+55);g.lineTo(x-9,y);g.lineTo(x+9,y);g.lineTo(x+19,y+55);g.closePath();g.stroke();
  bead(x,y+48,6);
  for(let i=0;i<13;i++){
   let t=i/12;
   bead(x+(256-x)*t,y+36+(189-y)*t+38*Math.sin(t*Math.PI),i%2?2:3);
  }
  for(let i=0;i<8;i++)bead(x-s*34,y-8-i*8,i===7?4:2);
 }
 for(let i=0;i<20;i++)bead(256,78+i*10,i%5===0?6:2.4);
 let m=map(g);m.wrapS=m.wrapT=T.ClampToEdgeWrapping;return m
}
export function air(scene,u,q){
 const seed=rng(52929);
 const auto=[];
 function motes(count,program,start,end,grit=0){
  const g=new T.BufferGeometry(),d=new Float32Array(count*3);
  for(let i=0;i<d.length;i++)d[i]=seed();
  g.setAttribute('position',new T.BufferAttribute(d,3));
  const m=new T.ShaderMaterial({
   uniforms:u,blending:T.AdditiveBlending,transparent:true,depthWrite:false,
   vertexShader:`
    uniform float clockTime,flight,iris;
    uniform vec2 viewport;
    varying vec4 pigment;
    void main(){
     vec3 a=position,p;
     float s;
     float t=clockTime;
     float b=.5+.5*sin(a.x*199.+t*3.);
     `+program+`
     vec4 vp=viewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*vp;
     gl_PointSize=clamp(s*viewport.y/max(.0001,-vp.z),.8,viewport.y*.123);
    }
   `,
   fragmentShader:`varying vec4 pigment;
    void main(){
     vec2 q=gl_PointCoord*2.-1.;
     float r=length(q);
     float a=(1.-smoothstep(.65,.993,r));
     gl_FragColor=vec4(pigment.rgb,pigment.a*a*(.155+.845*exp(-r*r*6.)));
    }
   `});
  const obj=new T.Points(g,m);obj.frustumCulled=false;scene.add(obj);auto.push({obj,start,end})
 }
 motes(q?5650:2500,`
  p=vec3(a.x*5.8-2.9,a.y*2.8-1.72,a.z*a.z*3.8+.06);
  p+=vec3(.031*sin(t*.61+28.*a.y),-.007*t+.062*cos(t*.34+28.*a.x),.039*sin(t*.31+a.z*17.));
  float r=.32+.58*b;
  s=.0024+.0056*b;
  pigment=vec4(1.37,.76,.31,(.03+.386*b*b)*(1.-flight));
 `,0,22);
 motes(q?190:64,`
  p=vec3(.491+.234*a.x,-.053+.115*a.y,.006+.031*a.z);
  p+=vec3(-.0031*t,.0023*t,.0019*sin(t*1.84+28.*a.x));
  s=.000094+.00079*a.z*a.z;
  pigment=vec4(4.9,2.3,.84,(.24+.58*b)*(1.-smoothstep(2.7,3.8,t)));
 `,0,3.8);
 motes(q?71:39,`
  p=vec3(.562+.13*a.x,-.033+.086*a.y,.012+.038*a.z);
  p+=vec3(-.0024*t,.004*t,.0025*sin(t*1.84+18.*a.x));
  s=.00030+.00158*pow(a.y,3.);
  pigment=vec4(5.9,2.7,.69,(.34+b)*(1.-smoothstep(2.6,3.44,t)));
 `,0,3.5);
 motes(q?5250:1880,`
  p=vec3(a.x*2.-.513,a.y*1.18-.59,.019+a.z*a.z*.341);
  p+=vec3(.012*sin(32.*a.y+t*.82),.018*cos(28.*a.z+t*.58),.016*sin(a.x*68.+t*.35));
  s=.000632+.00202*b*a.y;
  pigment=vec4(1.77,.91,.42,(.23+.86*b*b)*flight*(1.-iris));
 `,14,44);
 motes(q?740:368,`
  float j=float(gl_VertexID%12),id=floor(float(gl_VertexID)/12.);
  float e=fract(id*.073+t*.087-j*.00073);
  float x=1.31-1.04*e,y=.016*cos(id*134.)+.0062*sin(24.*x+id*.9);
  if(id>23.)y+=sign(y)*(.187+.164*mod(id,2.));
  p=vec3(x,y,.0168+.0025*sin(id*15.+x*52.));
  s=(j==0.?.0052:.00264);
  pigment=vec4(7.78,2.02,.32,flight*exp(-j*.24)*sin(3.14159*e)*(1.-iris));
 `,16.4,42.8);
 motes(q?2900:1050,`
  float e=fract(a.x+t*(.11+.33*a.y));
  float r=(.34+.29*a.z)*(1.-e);
  float w=6.283*a.y+e*4.28+t*.16;
  p=vec3(r*cos(w),r*sin(w),(.029+.26*a.z)*(1.-e)-.51*pow(e,4.));
  s=.001+.0031*b;
  pigment=vec4(mix(vec3(2.86,.16,.35),vec3(.23,2.5,2.89),a.y),iris*(.43+.45*b)*sin(3.14159*e));
 `,38,52.9);
 return t=>{for(let a of auto)a.obj.visible=t>a.start-.01&&t<a.end}
}
