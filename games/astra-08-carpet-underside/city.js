import * as T from 'three';
import {PI,TAU,smooth,rng,v,group,mesh,clamp,mix} from './core.js';
import {weave,dyes,warpMap} from './drawing.js';
import * as wool from './wool-shaders.js';
const palette=dyes.map(c=>new T.Color(c).toArray());
const data=(a,n)=>new T.Float32BufferAttribute(a,n);
const attr=(g,k,a,n=3,instance=false)=>g.setAttribute(k,instance?new T.InstancedBufferAttribute(new Float32Array(a),n):data(a,n));
const ribbon=n=>{
 const g=new T.InstancedBufferGeometry(),strip=[],idx=[];
 for(let i=0;i<=n;i++){strip.push(-1,i/n,0,1,i/n,0);let j=i*2;if(i)idx.push(j-2,j-1,j,j,j-1,j+1)}
 attr(g,'position',strip);g.setIndex(idx);return g
};
function field(parent,u,n,m,segments,layers){
 const g=ribbon(segments),seed=[];
 for(let y=-m;y<m;y++)for(let x=-n;x<n;x++)for(let k=0;k<layers;k++)seed.push(x,y,k);
 attr(g,'seed',seed,3,true);g.instanceCount=seed.length/3;
 const opts={anchor:{value:new T.Vector2()},comb:{value:new T.Vector4()}};
 const mat=new T.ShaderMaterial({uniforms:{...u,...opts},vertexShader:wool.fibreVertex,fragmentShader:wool.fibreFragment,side:T.DoubleSide});
 const o=mesh(parent,g,mat);o.castShadow=false;o.frustumCulled=false;
 return (t,x,y,pitch,w,h)=>{
  o.visible=w>1e-7;
  opts.comb.value.set(pitch,w,h,pitch*n);opts.anchor.value.set(x,y);
 }
}
function builder(){
 const pts=[],dyes=[],recipe=[],strand=[],idx=[],rand=rng(1107),furs=[];
 let rcp=[0,0,4],loftId=0;
 function pt(p,c,u,v,alpha){
  let ind=pts.length/3;
  pts.push(...p);recipe.push(...rcp);dyes.push(...palette[c]);strand.push(u,v,alpha);
  return ind;
 }
 const face=(a,b,c,d)=>{idx.push(a,b,d,b,c,d)};
 function shape(m,profile,n,flutes=0){
  const {x,y,h,r,tw,kind}=m;
  rcp=[x,y,m.cat];
  let twist=(kind==='dome')?.18:0;
  for(let j=0;j<profile.length-1;j++){
   let [ra,za,c0,k=0]=profile[j],[rb,zb]=profile[j+1];
   let a0=pts.length/3;
   for(let i=0;i<=n;i++){
    let a=TAU*i/n+tw,pleat=flutes?1-.085*(i%2):1,u=i/n*r*TAU;
    for(let [rr,zz] of [[ra,za],[rb,zb]]){
     let radius=rr*r*pleat,angle=a+twist*zz;
     pt([x+radius*Math.cos(angle),y+radius*Math.sin(angle),zz*h],c0,u,zz*h,k)
    }
    if(i){let s=a0+(i-1)*2;face(s,s+2,s+3,s+1)}
   }
   if(Math.abs(za-zb)*h>.002||Math.abs(ra-rb)*r>.004){
    // Hair roots are attached to the exact quad their yarn grows from, not to the pattern's plane.
    let area=TAU*r*(ra+rb)*.5*Math.hypot((ra-rb)*r,(za-zb)*h);
    furs.push({a0,n,area,x,y,h,rcp,c0});
   }
  }
 }
 function cable(points,radius,c,recipeKey,steps=30,sides=5,k=.09){
  const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)));
  const path=curve.computeFrenetFrames(steps,false);
  let first=pts.length/3;
  rcp=recipeKey;
  const len=curve.getLength(),a=v();
  for(let i=0;i<=steps;i++){
   const p=curve.getPointAt(i/steps);
   for(let j=0;j<=sides;j++){
    const th=TAU*j/sides;
    a.copy(p).addScaledVector(path.normals[i],radius*Math.cos(th)).addScaledVector(path.binormals[i],radius*Math.sin(th));
    const h=pt(a.toArray(),c,th*radius,len*i/steps,k);
    if(i&&j)face(h-sides-2,h-sides-1,h,h-1)
   }
  }
 }
 function block(x,y,z,w,d,h,c,key,k=.12){
  rcp=key;
  for(let j=0;j<4;j++){
   const V=[[-w,-d],[w,-d],[w,d],[-w,d]],a=V[j],b=V[(j+1)%4];
   const u=j%2?d:w;
   face(pt([x+a[0],y+a[1],z],c,0,0,k),pt([x+b[0],y+b[1],z],c,2*u,0,k),
      pt([x+b[0],y+b[1],z+h],c,2*u,h,k),pt([x+a[0],y+a[1],z+h],c,0,h,k));
  }
  face(pt([x-w,y-d,z+h],c,0,0,k),pt([x+w,y-d,z+h],c,w,0,k),pt([x+w,y+d,z+h],c,w,d,k),pt([x-w,y+d,z+h],c,0,d,k))
 }
 function finish(){
  const g=new T.BufferGeometry();attr(g,'position',pts);attr(g,'recipe',recipe);attr(g,'tint',dyes);attr(g,'strand',strand);g.setIndex(idx);g.computeBoundingSphere();
  return {g,furs};
 }
 return {shape,cable,block,finish}
}
function architecture(motifs,detail){
 const B=builder(),fringeRand=rng(72442);
 for(const m of motifs){
  const {x,y,kind,r,h}=m;
  if(kind==='gate')continue;
  if(kind==='dome'){
   const alt=Math.abs(y)>.33;
   B.shape(m,[
    [1,0,2,.66],[.97,.11,5],[1,.133,4],[.97,.157,3],[.86,.18,3,.52],[.84,.29,1],[.90,.32,4],[.9,.34,1],[.73,.35,2,.24],
    [.65,.409,4],[.65,.424,6],[.71,.448,3],[.68,.461,2,.36],[.49,.48,5],[.57,.52,4],[.57,.54,alt?7:3,.11],[.7,.612,alt?1:6,.12],
    [.72,.682,alt?2:6,.16],[.648,.764,alt?2:3,.14],[.48,.832,alt?1:3,.09],[.272,.904,5],[.135,.947,4],[.078,.966,2],[.087,.994,4],[.0,1.057,4]
   ],detail?24:16,1);
  }else if(kind==='steps'){
   let a=[];
   for(let i=0;i<4;i++){
    let s=1-.18*i,q=.205*i;
    a.push([s,q,2,.42],[s,q+.061,1,.25],[s*.97,q+.124,i%2?3:1,.48],[s*1.015,q+.145,5],[s*1.015,q+.171,8],[s*.98,q+.188,3]);
   }
   a.push([.25,.81,3,.42],[.25,.91,7],[.31,.93,4],[.28,.95,1],[0,1.047,4]);
   B.shape(m,a,4);
   for(let sign of [-1,1]){
    const c=[x,y,m.cat];
    B.block(x+sign*.134*r,y,.913*h,.056*r,.056*r,.09*h,2,c);
    B.block(x,y+sign*.134*r,.913*h,.056*r,.056*r,.09*h,2,c);
   }
  }else if(kind==='needle'){
   B.shape(m,[[.91,0,3,.41],[.91,.16,5],[.98,.18,2],[.71,.2,1,.45],[.58,.38,3,.14],[.57,.55,4],[.69,.58,2],[.69,.59,1,.23],[.51,.63,3,.21],[.42,.75,5],[.89,.79,1],[.89,.805,4],[.81,.814,3],[.63,.828,2,.28],[.64,.869,4],[.72,.88,6,.21],[.55,.915,10],[.2,.956,5],[.13,.965,4],[.064,1,5],[0,1.022,4]],12);
  }else if(kind==='wall'){
   B.shape(m,[[1.4,.0,1,.26],[1.29,.23,3],[1.32,.277,4],[1.26,.30,2,.53],[1.2,.71,5],[1.32,.749,3],[1.3,.81,1,.3],[1.09,.92,4],[1.12,.96,3],[.0,1.0,3]],8);
  }
  if(kind==='needle'&&x>-.14){
   let f=[x,y,m.cat];
   for(let j=0;j<28;j++){
    let a=TAU*j/28,dx=r*Math.cos(a),dy=r*Math.sin(a),L=.025+.011*fringeRand();
    B.cable([[x+.83*dx,y+.83*dy,h*.8],[x+.97*dx,y+.97*dy,h*.79],[x+.942*dx+.004,y+.956*dy,h*.79-L]],j%3?.00071:.00088,j%3===2?5:2,f,4,4);
   }
  }
  if(kind==='dome'&&x>-.41&&Math.abs(y)<.52){
   let f=[x,y,m.cat];
   for(let j=0;j<8;j++){
    let a=TAU*j/8;
    let pts=[[.59,.526],[.743,.68],[.505,.819],[.145,.947]].map(([R,H])=>[x+R*r*Math.cos(a+.251*H),y+R*r*Math.sin(a+.251*H),h*H]);
    B.cable(pts,.00096,j%2?5:4,f,11,5);
   }
  }
 }
 for(let sx of [-1,1])for(let sy of [-1,1]){
  const C=[sx*1.35,sy*.398,7];
  B.block(sx*1.38,sy*.358,0,.032,.304,.066,3,C,.47);
  B.block(sx*.688,sy*.701,0,.69,.037,.075,2,[sx*.688,sy*.701,7],.51);
 }
 // Trabeculae, plied suspension cords and laced hanging knots.
 function span(x,height,width,style){
  const key=[x,0,5];
  let pos=(t,s,d,a=0)=>[x+d+.0018*Math.cos(a),width*t,height*(1.-.44*t*t)+s+.0018*Math.sin(a)];
  const arch=(s,d,r,c,tw=0,offset=0)=>{
   const pts=Array.from({length:35},(_,j)=>pos((j/17)-1,s,d,tw*j+offset));
   B.cable(pts,r,c,key,tw?66:35,6,.12);
  };
  for(let i=-3;i<=3;i++)arch(0,i*.0041,.00228,i%2?5:2);
  for(let d of [-.0145,.0145]){
   for(let i=0;i<3;i++)arch(.0007,d,.00195,[4,1,5][i],1.51,i*TAU/3);
   arch(.016,d,.0017,3);
   for(let i=0;i<21;i++){
    let x1=i/10-1,x2=(i+1)/10-1;
    B.cable([pos(x1,0,d),pos(x2,.016,d)],.00073,4,key,2,4);
    B.cable([pos(x1,.016,d),pos(x2,0,d)],.00067,7,key,2,4);
   }
  }
  for(let i=-4;i<=4;i++){
   let t=i/5,root=pos(t,0,.0145),h=.012+.01*Math.abs(t);
   for(let j=0;j<8;j++)B.cable([root,[root[0]+Math.cos(j)*.0013,root[1]+Math.sin(j)*.0014,root[2]-.006],
     [root[0]+Math.cos(j)*.0024+.0012,root[1]+Math.sin(j)*.0025,root[2]-h-.003*Math.sin(j*5)]],.00051,j%3?2:5,key,4,4);
  }
 }
 span(1.342,.155,.139,0);span(1.002,.116,.133,1);span(.753,.14,.14,0);span(.523,.107,.124,1);
 for(let sy of [-1,1])for(let j=0;j<3;j++){
  const points=[];
  for(let k=0;k<=243;k++){
   const x=.335+k*.0041,a=x*275+TAU*j/3;
   const y=sy*(.022+.0042*Math.sin(32.*x)+.0014*Math.cos(a));
   points.push([x,y,.0091+.00153*Math.sin(a)+.0011*Math.cos(x*43)]);
  }
  B.cable(points,.00128,[5,3,4][j],[.724,0,3],570,5,.104);
 }
 // Thin loops between the districts. Their sag is visible against the sunset.
 for(let s of [-1,1])for(let n=0;n<3;n++){
  let y=(.208+.173*n)*s;
  for(let i=0;i<3;i++){
   let x=.527+.169*i,z=.124+.022*Math.cos(i*5+n);
   for(let j=0;j<3;j++)
    B.cable([[x,y,z],[x+.081,y+.01*s,z-.026-.009*j],[x+.172,y,z-.013]],j===0?.0017:.0012,[4,3,1][j],[x,y,5],20,5);
  }
 }
 return B.finish()
}

function cutFur(parent,u,g,sets,quality){
 const rand=rng(12005),batches=new Map(),P=g.getAttribute('position'),tmp=v(),a=v(),b=v(),c=v(),d=v(),N=v(),Y=v(),X=v();
 const mat=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:wool.globals+`
 attribute vec3 root, axis, recipe, dye;
 varying vec3 pigment;
 varying vec2 fiber;
 void main(){
  vec3 center=loft(root,recipe);
  vec3 v=normalize(cameraPosition-center);
  float t=position.y;
  float f=1.-smoothstep(.22,.43,distance(cameraPosition,center));
  vec3 dir=normalize(axis);
  vec3 lat=normalize(cross(dir,v));
  vec3 p=center+axis*(t*f)+lat*(.00028*position.x*(1.-.85*t)*f);
  float rim=pow(1.-abs(dot(dir,v)),2.);
  float sunlit=smoothstep(-.14,.76,dot(dir,sun));
  float back=pow(max(0.,dot(-sun,v)),3.);
  vec3 key=vec3(2.21,1.19,.48)*(sunlit+.25);
  pigment=dye*(.28+.72*t)*(.44+key)+key*sqrt(dye+.03)*(.36+back)*rim*t;
  fiber=position.xy;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }
 `,fragmentShader:wool.fibreFragment});
 let count=0;
 for(const {n,a0,x,y,area,c0,rcp} of sets){
  if(x<.19||x>1.425||Math.abs(y)>.365)continue;
  const key=Math.round(x*7)+'_'+Math.round(y*7);
  if(!batches.has(key))batches.set(key,{root:[],axis:[],recipe:[],dye:[],x,y});
  const set=batches.get(key),total=Math.floor(area*[66000,215000,385000][quality]);
  for(let i=0;i<total;i++){
    let k=a0+Math.floor(rand()*n)*2;
    a.fromBufferAttribute(P,k);b.fromBufferAttribute(P,k+2);c.fromBufferAttribute(P,k+1);d.fromBufferAttribute(P,k+3);
    let t=rand(),s=rand();
    X.subVectors(b,a);Y.subVectors(c,a);N.crossVectors(X,Y).normalize();
    tmp.copy(a).lerp(b,t).lerp(c.lerp(d,t),s);
    if(Math.abs(tmp.y)>.38)continue;
    let size=.00084+.00278*rand()**3;
    const [R,G,B]=palette[c0],w=rand()*.88+.61;
    set.root.push(tmp.x,tmp.y,tmp.z);set.axis.push(size*(N.x+rand()-.43),size*(N.y+rand()-.52),size*(N.z+.78*rand()-.3));
    set.dye.push(R*w,G*w,B*w);set.recipe.push(...rcp);count++;
  }
 }
 const objects=[];
 for(const set of batches.values()){
  const geom=ribbon(1);for(let a of ['root','axis','recipe','dye'])attr(geom,a,set[a],3,true);
  geom.instanceCount=set.axis.length/3;let o=mesh(parent,geom,mat);
  o.frustumCulled=false;o.castShadow=false;objects.push({o,x:set.x,y:set.y})
 }
 return (cam,t)=>{
  for(const a of objects)a.o.visible=t>21.5&&t<39&&Math.hypot(cam.position.x-a.x,cam.position.y-a.y,Math.max(0,cam.position.z-.17))<.555
 }
}

function shadowAtlas(renderer,g,u,quality){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1.22,1.22,1.04,-1.04,.01,6.2);
 cam.position.set(-2.7,.482,1.19);cam.up.set(0,0,1);cam.lookAt(0,0,.1);cam.updateMatrixWorld();
 const n=[768,1536,2560][quality],rt=new T.WebGLRenderTarget(n,n);
 rt.depthTexture=new T.DepthTexture(n,n,T.UnsignedIntType);rt.depthTexture.minFilter=rt.depthTexture.magFilter=T.NearestFilter;
 mesh(scene,g,new T.ShaderMaterial({uniforms:u,vertexShader:wool.castVertex,fragmentShader:'void main(){gl_FragColor=vec4(1.);}',colorWrite:false,side:T.DoubleSide}));
 let stored=-9;
 return {uniforms:{shadowTex:{value:rt.depthTexture},texel:{value:1/n},toSun:{value:new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)}},
 update(t){
  let k=t<12?-1:(t>22&&t<38)?24:t>42.5?45:t;
  if(k===stored||k<0)return;
  let save=u.clockTime.value;u.clockTime.value=k;
  stored=k;renderer.setRenderTarget(rt);renderer.render(scene,cam);renderer.setRenderTarget(null);
  u.clockTime.value=save;
 }};
}

export function city(renderer,parent,camera,uniforms,quality){
 const {motifs,pattern,relief}=weave(quality),weaveTex=warpMap(),root=group(parent),build=architecture(motifs,quality>0);
 const u={...uniforms,ornament:{value:pattern},relieved:{value:relief},warp:{value:weaveTex}};
 const atlas=shadowAtlas(renderer,build.g,u,quality);
 Object.assign(u,atlas.uniforms);
 const rugMat=new T.ShaderMaterial({uniforms:u,vertexShader:wool.groundVertex,fragmentShader:wool.groundFragment});
 const blocks=mesh(root,build.g,new T.ShaderMaterial({uniforms:u,vertexShader:wool.buildingVertex,fragmentShader:wool.buildingFragment,side:T.DoubleSide}));
 const fur=cutFur(root,u,build.g,build.furs,quality);
 const plane=[new T.PlaneGeometry(3,1.68,84,48),new T.PlaneGeometry(3,1.68,[310,575,840][quality],[174,322,470][quality])];
 const ground=mesh(root,plane[0],rugMat);ground.castShadow=ground.receiveShadow=blocks.castShadow=blocks.receiveShadow=false;
 const coarse=field(root,u,quality===0?53:86,quality===0?36:57,2,1);
 const close=field(root,u,[68,102,144][quality],[47,71,100][quality],quality===0?3:5,quality===0?2:3);
 const mid=field(root,u,[58,92,130][quality],[40,65,90][quality],3,2);
 return {u,pattern,root,update(t,lens){
   let cp=camera.position;
   root.visible=t<52.86;
   ground.geometry=plane[+(t>12.7)];
   blocks.visible=t>12.6;fur(camera,t);atlas.update(t);
   let a=cp.x-lens.focus*.83,b=cp.y-.003;
   let x=cp.x-.119,y=cp.y;
   close(t,a,b,.00036,.000113*(1.-smooth(2.59,3.35,t)),.0047);
   mid(t,a,b,.00094,.00023*(1.-smooth(3.28,4.57,t)),.004);
   let flight=smooth(20.6,24,t)*(1.-smooth(34.58,37,t));
   coarse(t,t<10?a:x,t<10?b:y,.00224,.000319*(t<10?1.-smooth(4,5.55,t):flight),.0044);
 }}
}
