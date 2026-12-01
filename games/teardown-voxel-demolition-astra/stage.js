import * as T from './vendor/three/three.module.js';
import { WIDTH, DEPTH } from './engine.js';

function slab(width, depth, bottom, top, bevel, material) {
  const a = width/2, b = depth/2, path = new T.Shape();
  const corners = [[-a+bevel,-b],[a-bevel,-b],[a,-b+bevel],[a,b-bevel],[a-bevel,b],[-a+bevel,b],[-a,b-bevel],[-a,-b+bevel]];
  corners.forEach(([x,z],i) => i ? path.lineTo(x,-z) : path.moveTo(x,-z));
  path.closePath();
  const geo = new T.ExtrudeGeometry(path,{depth:top-bottom,bevelEnabled:false});
  geo.rotateX(-Math.PI/2);
  const mesh = new T.Mesh(geo,material);
  mesh.position.y = bottom;
  mesh.receiveShadow = true;
  mesh.castShadow = true;
  return mesh;
}
const solid = color => new T.MeshStandardMaterial({color,roughness:0.84});
export function addStudio(scene) {
  const ground = new T.Mesh(new T.PlaneGeometry(1500,1500),new T.ShaderMaterial({
    vertexShader:`varying vec3 p; void main(){p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec3 p;
    void main(){
      vec2 uv=p.xz/4.; vec2 edge=abs(fract(uv-.5)-.5)/max(fwidth(uv),vec2(.0001));
      float grid=1.-smoothstep(0.,1.,min(edge.x,edge.y));
      float dist=length(p.xz*vec2(.012,.017));
      vec3 col=mix(vec3(.83,.865,.80),vec3(.66,.73,.68),smoothstep(0.,2.8,dist));
      col-=grid*.029*exp(-dist*.36);
      col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)*.006;
      gl_FragColor=vec4(col,1.);}`
  }));
  ground.rotation.x=-Math.PI/2;
  ground.position.y=-6.51;
  scene.add(ground);
  const shadow = new T.Mesh(new T.PlaneGeometry(240,200),new T.ShadowMaterial({opacity:0.22,color:0x35483e,depthWrite:false}));
  shadow.position.y=-6.49; shadow.rotation.x=-Math.PI/2; shadow.receiveShadow=true;
  scene.add(shadow);

  const pad = document.createElement('canvas'); pad.width=pad.height=128;
  const ctx=pad.getContext('2d'), gradient=ctx.createRadialGradient(64,64,5,64,64,63);
  gradient.addColorStop(0,'rgba(25,38,32,.55)');gradient.addColorStop(0.65,'rgba(25,38,32,.35)');gradient.addColorStop(1,'rgba(25,38,32,0)');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const contact=new T.Mesh(new T.PlaneGeometry(105,76),new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),transparent:true,depthWrite:false}));
  contact.rotation.x=-Math.PI/2;contact.position.y=-6.47;scene.add(contact);
}

function waterMaterial(grid,clock) {
  // Distance bands around the original shoreline are updated when a ground cell changes.
  const data=new Uint8Array(WIDTH*DEPTH);
  const texture=new T.DataTexture(data,WIDTH,DEPTH,T.RedFormat);
  texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearFilter;
  function updateShore() {
    const distance = new Uint8Array(data.length).fill(12);
    for(let i=0;i<distance.length;i+=1) if(grid.cells[i]) distance[i]=0;
    for(let i=0;i<distance.length;i+=1) {
      if(i%WIDTH) distance[i]=Math.min(distance[i],distance[i-1]+1);
      if(i>=WIDTH) distance[i]=Math.min(distance[i],distance[i-WIDTH]+1);
    }
    for(let i=distance.length-1;i>=0;i-=1) {
      if(i%WIDTH!==WIDTH-1) distance[i]=Math.min(distance[i],distance[i+1]+1);
      if(i+WIDTH<distance.length) distance[i]=Math.min(distance[i],distance[i+WIDTH]+1);
      data[i]=distance[i]*20;
    }
    texture.needsUpdate=true;
  }
  updateShore();
  const mat=solid(0xffffff);
  mat.onBeforeCompile=shader=>{
    shader.uniforms.shore={value:texture}; shader.uniforms.waterTime=clock;
    shader.vertexShader='varying vec3 seaPos;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n seaPos=(modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader='varying vec3 seaPos;uniform sampler2D shore;uniform float waterTime;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=floor(seaPos.xz*2.)*.5;
      float d=texture2D(shore,(seaPos.xz+vec2(40.,32.))/vec2(80.,64.)).r*12.75;
      float wave=sin(p.y*1.4 + sin(p.x*.34+waterTime*.4)*1.6+waterTime*.9)+sin(p.x*.24-p.y*.68+waterTime*.6)*.64;
      float roll=.5+.5*sin(p.y*.48+sin(p.x*.32+waterTime*.2));
      vec3 sea=mix(vec3(.047,.25,.27),vec3(.077,.385,.365),roll);
      sea=mix(sea,vec3(.20,.51,.45),(1.-smoothstep(.1,5.,d))*.58);
      sea+=vec3(.033,.07,.064)*step(.87,wave);
      sea=mix(sea,vec3(.58,.76,.65),step(1.51,wave)*.80);
      float foam=(1.-smoothstep(.35,1.30,abs(d-1.3-.45*sin(p.x+p.y+waterTime))))*.80;
      sea=mix(sea,vec3(.72,.83,.68),foam);
      if(seaPos.y < -.23) sea=mix(vec3(.035,.15,.18),vec3(.07,.33,.32),clamp((seaPos.y+2.8)/2.8,0.,1.));
      diffuseColor.rgb=sea;`);
  };
  return {mat, updateShore, texture};
}
function plateText(specimen,index) {
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=88;
  const g=canvas.getContext('2d');
  g.fillStyle='#303b38';g.fillRect(0,0,768,88);
  g.fillStyle='#dd9158';g.fillRect(10,12,69,64);
  g.fillStyle='#26312d';g.font='bold 39px monospace';g.fillText(String(index+1).padStart(2,'0'),20,58);
  g.fillStyle='#e0dcbe';g.font='bold 38px monospace';g.fillText(specimen.name.toUpperCase(),104,58);
  g.fillStyle='#879486';
  for(let i=0;i<12;i+=1)g.fillRect(595+i*12,24,4,i%3===0?39:20);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(18.6,2.1),new T.MeshBasicMaterial({map:texture}));
  mesh.position.set(-16,-3.8,21.32);return mesh;
}
export function makeStage(scene, grid, specimen, index, clock) {
  const group=new T.Group();scene.add(group);
  group.add(slab(65.6,40.6,-6.4,-5.1,1.4,solid('#343d39')));
  group.add(slab(67,42.6,-5.25,-2.35,1.4,solid('#535e52')));
  group.add(slab(66.7,42.1,-2.54,-2.23,1.1,solid('#a4ad91')));
  const water=specimen.water? waterMaterial(grid,clock) : null;
  const surface=slab(65.6,41,-2.26,-0.16,0.9,water?water.mat:solid('#818258'));
  group.add(surface,plateText(specimen,index));
  const markers=[];
  function box(x,y,z,w,h,d,color) {markers.push({x,y,z,w,h,d,color});}
  for(const s of [-1,1]) {
    for(let x=-29; x<=29; x+=2) box(x,-3.0,s*21.32,0.10,x%6===0?0.74:0.37,.09,'#b7bda2');
    for(let z=-17;z<=17;z+=2) box(s*33.52,-3,z,.08,z%6===1?.72:.37,.1,'#b7bda2');
    for(const x of [-30,29]) {
      box(x,-4.45,s*21.36,2.5,.28,.16,'#e09b59');
      box(x,-3.7,s*21.36,.34,.34,.2,'#222c27');
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),solid('white'),markers.length);
  const obj=new T.Object3D();
  markers.forEach((m,i)=>{obj.position.set(m.x,m.y,m.z);obj.scale.set(m.w,m.h,m.d);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new T.Color(m.color));});
  group.add(mesh);
  return {updateShore:()=>water?.updateShore(),dispose(){
    scene.remove(group); const materials=new Set();
    group.traverse(n=>{n.geometry?.dispose();if(n.material)materials.add(n.material);if(n.isInstancedMesh)n.dispose();});
    for(const m of materials){m.map?.dispose();m.dispose();} water?.texture.dispose();
  }};
}
