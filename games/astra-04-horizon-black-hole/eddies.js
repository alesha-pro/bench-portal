import * as T from './vendor/three.module.js';
import {base,seed} from './timeline.js';
const scraps=`
 attribute vec4 init,params;
 varying vec4 ink;
 varying vec2 st;
 void main(){
   float id=init.w;
   float q=smoothstep(6.4+id*4.8,18.5+id*1.6,t);
   vec3 p=init.xyz;
   p.z+=q*(params.z-9.);
   p.x+=sin(t*2.+id*29.)*q*2.8;
   p.y+=(29.+id*24.)*q*q+.36*q*sin(t*3.+params.w);
   vec3 offset=position*vec3(params.xy,1.);
   offset.z+=pow(position.x,2.)*.066*sin(4.*t+params.w);
   offset.xy=rot(q*13.2+id*39.)*offset.xy;
   offset.yz=rot(PI*.5+q*17.+params.w*.01)*offset.yz;
   gl_Position=projectionMatrix*viewMatrix*vec4(p+offset,1.);
   st=uv;
   ink=vec4(mix(vec3(.118,.023,.076),vec3(.057,.13,.21),step(0.,p.x)),id);
 }`;
const paper=`
 varying vec4 ink;
 varying vec2 st;
 void main(){
    float lines=step(.36,fract(13.*st.y))*step(st.x,.8);
    vec3 c=ink.rgb*(.31+ink.a*.86)*(.31+lines*.69);
    gl_FragColor=vec4(c,1.);
 }`;
const sparks=`
 varying vec4 tint;
 void main(){
    float anchor=floor(position.y*7.);
    float born=10.84+anchor*.61+position.z*.51;
    float age=t-born;
    float life=clamp(age,0.,.88);
    vec3 start=vec3((mod(anchor,2.)-.5)*10.,5.79+1.47*anchor,-4.-5.67*anchor);
    float a=TAU*position.x;
    vec3 p=start+life*(vec3(6.*cos(a),6.2*sin(a),5.7*position.z-2.9));
    p.y+=4.5*life*life;
    vec4 eye=viewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*eye;
    gl_PointSize=clamp(.038/pix.y/max(.1,-eye.z),.8,5.);
    tint=vec4(mix(vec3(4.,1.14,.19),vec3(2.,3.,4.),position.z),step(.0,age)*(1.-smoothstep(.19,.81,age)));
 }`;
const sparkLight=`
 varying vec4 tint;
 void main(){vec2 q=gl_PointCoord*2.-1.;gl_FragColor=vec4(tint.rgb,tint.a*(1.-dot(q,q)));}`;
export function eddies(scene,u){
 const rand=seed(3285),pos=[],params=[];
 const g=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1,4,2));
 for(let j=0;j<224;j++){
   pos.push(rand(-3.83,3.83),.017,rand(-53.,27.),rand());
   params.push(rand(.043,.174),rand(.05,.205),rand(-4.,8.),rand(0.,63.));
 }
 g.setAttribute('init',new T.InstancedBufferAttribute(new Float32Array(pos),4));
 g.setAttribute('params',new T.InstancedBufferAttribute(new Float32Array(params),4));
 g.instanceCount=pos.length/4;
 const tickets=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,vertexShader:base+scraps,fragmentShader:base+paper,side:T.DoubleSide}));
 tickets.frustumCulled=false;
 const data=new Float32Array(2740*3);for(let i=0;i<data.length;i++)data[i]=rand();
 const h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(data,3));
 const flash=new T.Points(h,new T.ShaderMaterial({uniforms:u,vertexShader:base+sparks,fragmentShader:base+sparkLight,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
 flash.frustumCulled=false;scene.add(tickets,flash);
 return t=>{tickets.visible=t<18.7;flash.visible=t>10.8&&t<16.9;};
}
