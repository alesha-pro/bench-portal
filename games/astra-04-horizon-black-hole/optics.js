import * as T from './vendor/three.module.js';
import {base,U} from './timeline.js';
import {atmosphere,geodesics} from './gravity.js';
import {SMAAPass} from './vendor/SMAAPass.js';
import {falling} from './falling.js';
const vf=`varying vec2 v;void main(){v=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.);}`;
export function screen(fragmentShader,uniforms){
 const material=new T.ShaderMaterial({uniforms,vertexShader:vf,fragmentShader:'varying vec2 v;\n'+fragmentShader,depthTest:false,depthWrite:false});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
 const mesh=new T.Mesh(g,material);mesh.frustumCulled=false;return mesh;
}
export function target(w=1,h=1,depth=false){
 const r=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:depth,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false});
 if(depth)r.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);
 return r;
}
const down=`
uniform sampler2D image;
uniform vec2 inv;
uniform float cutoff;
void main(){
 vec2 p=inv*.63;
 vec3 c=.25*(texture(image,v+p).rgb+texture(image,v-p).rgb+texture(image,v+vec2(p.x,-p.y)).rgb+texture(image,v+vec2(-p.x,p.y)).rgb);
 float m=max(max(c.r,c.g),c.b);
 float soft=clamp(m-.17,0.,.9);
 c*=mix(1.,max(soft*soft*.56,m-.62)/max(.001,m),cutoff);
 gl_FragColor=vec4(min(c,vec3(9.)),1.);
}`;
const finish=`
uniform sampler2D lens,b0,b1,b2,b3,b4;
uniform float budget;
vec3 aces(vec3 c){
  return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
}
void main(){
 vec2 p=v-.5;
 float vig=1.-.73*dot(p,p);
 float red=smoothstep(34.,44.,t)*(1.-smoothstep(46.,47.,t));
 vec2 ab=p*(.0015+red*.009)*dot(p,p)*2.8;
 vec3 c=texture(lens,v).rgb;
 c.r=texture(lens,v+ab).r;c.b=texture(lens,v-ab).b;
 vec3 glow=.24*texture(b0,v).rgb+.31*texture(b1,v).rgb+.39*texture(b2,v).rgb+.43*texture(b3,v).rgb+.55*texture(b4,v).rgb;
 vec3 flare=vec3(0.);
 for(int j=0;j<5;j++){
    vec2 offset=vec2(float(j)*.024+.008,0.);
    flare+=(texture(b2,v-offset).rgb+texture(b2,v+offset).rgb)/(2.+float(j));
 }
 c+=glow*mix(.43,.19,smoothstep(34.,48.,t))+flare*vec3(.009,.013,.018)*(1.-smoothstep(39.,47.,t));
 c=aces(max(c*(vig*.95)-.0013,0.));
 c=1.055*pow(c,vec3(1./2.4))-.055;
 c=max(c,0.);
 float grain=hash(gl_FragCoord.xy+fract(t*14.379)*887.)-.5;
 c+=grain*(.007+.035*smoothstep(.0,.45,c.g));
 gl_FragColor=vec4(c*(1.-smoothstep(50.9,53.,t)),1.);
}`;
export function optics(renderer,u,frame,cam){
 const orbits=target(4096,216),lens=target(1,1,true),antialiased=target(),camera=new T.Camera();
 const foreground=falling(u);
 const aa=new SMAAPass();
 const ready=Promise.all([aa._areaTexture.image.decode(),aa._searchTexture.image.decode()]);
 function draw(mesh,rt){renderer.setRenderTarget(rt);renderer.render(mesh,camera);}
 const geo=screen(geodesics,{});
 draw(geo,orbits);geo.geometry.dispose();geo.material.dispose();
 const lensing=screen(base+atmosphere,{...u,...U({frame:frame.texture,sceneDepth:frame.depthTexture,cameraClip:new T.Vector2(cam.near,cam.far),orbits:orbits.texture})});
 const un={...u,...U({lens:antialiased.texture})};
 let input=antialiased;
 const chain=Array.from({length:5},(_,i)=>{
   const r=target(), px=new T.Vector2();
   const pass=screen(down,U({image:input.texture,inv:px,cutoff:+(i===0)}));
   input=r;un['b'+i]={value:r.texture};
   return {pass,r,px};
 });
 const end=screen(base+finish,un);
 return {
   ready,
   resize(w,h){
     lens.setSize(w,h);
     aa.setSize(w,h);antialiased.setSize(w,h);
     for(const b of chain){b.px.set(1/w,1/h); w=Math.max(1,Math.ceil(w/2));h=Math.max(1,Math.ceil(h/2));b.r.setSize(w,h);}
   },
   render(){
     draw(lensing,lens);
     if(u.t.value>34&&u.t.value<46){
        renderer.autoClear=false; renderer.render(foreground,cam); renderer.autoClear=true;
     }
     aa.render(renderer,antialiased,lens);
     for(const b of chain)draw(b.pass,b.r);draw(end,null);
   }
 };
}
