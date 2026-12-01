import * as T from './vendor/three/three.module.js';
import { addStudio, makeStage } from './stage.js';
import { WIDTH, DEPTH, HEIGHT, material, names, palette, noise } from './engine.js';

const cube = new T.BoxGeometry(1,1,1), matrix=new T.Matrix4(), color=new T.Color();
const block = new T.MeshStandardMaterial({roughness:.85,metalness:.035});
block.onBeforeCompile = shader => {
  shader.vertexShader='varying vec2 brickUV;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n brickUV=uv;');
  shader.fragmentShader='varying vec2 brickUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 edge=min(brickUV,1.-brickUV);
    float width=max(.01,min(.15,length(fwidth(brickUV))*.6));
    diffuseColor.rgb*=.90+.1*smoothstep(0.,width,min(edge.x,edge.y));`);
};
const glass=new T.MeshStandardMaterial({color:'#8bcac7',transparent:true,opacity:.35,roughness:.24,depthWrite:false});
const lamp=new T.MeshBasicMaterial({color:'#ffe093'});
const baseColors=names.map(n=>n?new T.Color(palette[n][0]):null);
const bucket=k=>k===material.glass?1:k===material.lamp?2:0;
export function tint(grid,id,kind,shade=true) {
  const [x,y,z]=grid.pos(id), variance=palette[names[kind]][1];
  let factor=1+(noise(x,y,z)-.5)*2*variance;
  if (shade && grid.cells[grid.index(x,y+1,z)]) factor*=.88;
  if (shade && grid.cells[grid.index(x+1,y+1,z)] && grid.cells[grid.index(x,y+1,z+1)]) factor*=.84;
  color.copy(baseColors[kind]).multiplyScalar(factor);
  const heat=grid.burning.get(id);
  if(shade && heat!==undefined)color.lerp(ember,Math.min(.86,.12+heat*.065));
  return color;
}
const ember = new T.Color('#f36e28');
function dirty(attr,offset,count) {
  attr.addUpdateRange(offset,count); attr.needsUpdate=true;
}
class FixedBlocks {
  constructor(scene,grid) {
    this.scene=scene;this.grid=grid;
    this.slot=new Int32Array(grid.cells.length).fill(-1);
    this.groupOf=new Uint8Array(grid.cells.length);
    const counts=[0,0,0];
    for(const id of grid.live) counts[bucket(grid.cells[id])] += 1;
    this.pools=[block,glass,lamp].map((mat,i)=>{
      const mesh=new T.InstancedMesh(cube,mat,Math.max(1,counts[i]));
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;mesh.frustumCulled=false;
      mesh.castShadow=i===0;mesh.receiveShadow=i===0;
      this.scene.add(mesh);
      return {mesh,ids:new Int32Array(Math.max(1,counts[i]))};
    });
    for(const id of grid.live) this.refresh(id,true);
  }
  refresh(id,initial=false) {
    const g=this.grid, kind=g.cells[id];
    let exposed=false;
    if(kind) {
      g.around(id,n=>{if(!g.cells[n]||g.cells[n]===material.glass) exposed=true;});
      if(id < WIDTH*DEPTH) exposed=true;
    }
    let slot=this.slot[id];
    if(!exposed) {
      if(slot<0) return;
      const pool=this.pools[this.groupOf[id]], mesh=pool.mesh;
      const last=mesh.count-1;
      if(slot!==last) {
        mesh.getMatrixAt(last,matrix);mesh.setMatrixAt(slot,matrix);
        mesh.getColorAt(last,color);mesh.setColorAt(slot,color);
        this.slot[pool.ids[last]]=slot;pool.ids[slot]=pool.ids[last];
        dirty(mesh.instanceMatrix,slot*16,16);dirty(mesh.instanceColor,slot*3,3);
      }
      mesh.count=last;this.slot[id]=-1;return;
    }
    const b=bucket(kind),pool=this.pools[b],mesh=pool.mesh;
    if(slot<0) {
      slot=mesh.count++;this.slot[id]=slot;this.groupOf[id]=b;pool.ids[slot]=id;
      const [x,y,z]=g.pos(id);
      matrix.makeTranslation(x+.5,y+.5,z+.5);mesh.setMatrixAt(slot,matrix);
      if(!initial)dirty(mesh.instanceMatrix,slot*16,16);
    }
    mesh.setColorAt(slot,tint(g,id,kind));
    if(!initial)dirty(mesh.instanceColor,slot*3,3);
  }
  update(records) {
    const ids=new Set();
    for(const {id} of records) {ids.add(id);this.grid.around(id,n=>ids.add(n));}
    for(const id of ids)this.refresh(id);
  }
  dispose(){for(const {mesh} of this.pools){this.scene.remove(mesh);mesh.dispose();}}
}

function glowMap() {
  const c=document.createElement('canvas');c.width=c.height=128;
  const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,62);
  grad.addColorStop(0,'rgba(255,250,196,1)');grad.addColorStop(.16,'rgba(255,202,95,.95)');
  grad.addColorStop(.42,'rgba(255,129,40,.45)');grad.addColorStop(1,'rgba(255,116,21,0)');
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;
}
export class LabView {
  constructor(canvas) {
    this.canvas=canvas;this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
    this.renderer.shadowMap.enabled=true;this.renderer.shadowMap.type=T.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate=false;
    this.scene=new T.Scene();this.scene.background=new T.Color('#bccac0');
    this.scene.add(new T.HemisphereLight(0xfff2cc,0xb4ccc1,1.78));
    const sun=new T.DirectionalLight(0xffe2bc,2.24);
    sun.position.set(-39,78,44);sun.target.position.y=5;sun.castShadow=true;
    Object.assign(sun.shadow.camera,{left:-49,right:49,top:56,bottom:-48,near:3,far:165});
    sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.085;sun.shadow.bias=-.00016;sun.shadow.radius=2;
    this.scene.add(sun,sun.target);
    const rim=new T.DirectionalLight(0xc4e3ff,.70);rim.position.set(13,20,-40);this.scene.add(rim);
    this.light=new T.PointLight(0xff6621,0,32,1.4);this.scene.add(this.light);
    this.clock={value:0};this.glow=glowMap();
    this.beacon=new T.Sprite(new T.SpriteMaterial({map:this.glow,transparent:true,depthWrite:false,opacity:.84}));
    this.scene.add(this.beacon);
    this.beamPivot=new T.Group();this.beamPivot.position.set(-9.5,39.6,-3.5);
    const beamGeo=new T.CylinderGeometry(3.1,.56,25,20,1,true);
    beamGeo.rotateZ(-Math.PI/2);beamGeo.translate(12.5,0,0);
    const beam=new T.Mesh(beamGeo,new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:'varying float along;void main(){along=position.x/25.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying float along;void main(){gl_FragColor=vec4(1.,.86,.57,.095*pow(1.-clamp(along,0.,1.),1.4));}'
    }));
    this.beamPivot.add(beam);this.scene.add(this.beamPivot);
    this.camera=new T.OrthographicCamera(-1,1,1,-1,.1,620);
    this.ray=new T.Raycaster(); this.target=new T.Vector3(); this.direction=new T.Vector3();
    addStudio(this.scene);
    new ResizeObserver(()=>this.resize()).observe(canvas);
  }
  setGrid(grid,specimen,index,keepCamera=false) {
    this.fixed?.dispose();this.stage?.dispose();this.grid=grid;this.specimen=specimen;this.index=index;
    this.fixed=new FixedBlocks(this.scene,grid);this.stage=makeStage(this.scene,grid,specimen,index,this.clock);
    this.refreshBeacon();if(!keepCamera)this.resetCamera();
    this.renderer.shadowMap.needsUpdate=true;
  }
  refreshBeacon() {
    this.beacon.visible=this.index===0 && this.grid.cells[this.grid.index(-10,39,-4)]===material.lamp;
    this.beamPivot.visible=this.beacon.visible;
  }
  change(records) {
    if(!records.length)return;
    this.fixed.update(records);this.refreshBeacon();
    if(records.some(r=>r.id<WIDTH*DEPTH))this.stage.updateShore();
    this.renderer.shadowMap.needsUpdate=true;
  }
  resize() {
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    if(!w||!h)return;
    this.renderer.setSize(w,h,false);this.aspect=w/h;
    if(this.specimen)this.fit();
  }
  resetCamera() {
    this.angle=this.specimen.angle;this.elevation=.46;this.zoom=1;this.resize();
  }
  fit() {
    const g=this.grid;
    this.target.set(0,this.specimen.focus,0);this.orient();
    const right=new T.Vector3(1,0,0).applyQuaternion(this.camera.quaternion), up=new T.Vector3(0,1,0).applyQuaternion(this.camera.quaternion);
    const bounds=[Infinity,-Infinity,Infinity,-Infinity],v=new T.Vector3();
    const measure=(x,y,z)=>{
      v.set(x,y,z).sub(this.target);const h=v.dot(right),a=v.dot(up);
      bounds[0]=Math.min(bounds[0],h);bounds[1]=Math.max(bounds[1],h);bounds[2]=Math.min(bounds[2],a);bounds[3]=Math.max(bounds[3],a);
    };
    for(const x of [-34,34])for(const z of [-22,22])for(const y of [-6.4,0])measure(x,y,z);
    for(const id of g.live){ const [x,y,z]=g.pos(id);if(y>8)measure(x+.5,y+1,z+.5); }
    const mobile=this.canvas.clientWidth<550;
    this.height=Math.max((bounds[1]-bounds[0])/(this.aspect*(mobile?.92:.89)),(bounds[3]-bounds[2])/(mobile?.71:.76));
    this.target.addScaledVector(right,(bounds[0]+bounds[1])*.5);
    this.target.addScaledVector(up,(bounds[2]+bounds[3])*.5+this.height*(mobile?.048:.036));
    this.orient();
  }
  orient() {
    this.direction.set(Math.sin(this.angle)*Math.cos(this.elevation),Math.sin(this.elevation),Math.cos(this.angle)*Math.cos(this.elevation));
    this.camera.position.copy(this.target).addScaledVector(this.direction,150);
    this.camera.lookAt(this.target);this.camera.updateMatrixWorld();
    const h=(this.height||75)/(this.zoom||1)*.5,w=h*(this.aspect||1);
    Object.assign(this.camera,{left:-w,right:w,top:h,bottom:-h});this.camera.updateProjectionMatrix();
  }
  orbit(dx,dy) {this.angle-=dx*.009;this.elevation=T.MathUtils.clamp(this.elevation+dy*.006,.14,1.28);this.orient();}
  zoomBy(n){this.zoom=T.MathUtils.clamp(this.zoom*n,.68,2.9);this.orient();}
  hit(x,y) {
    const rect=this.canvas.getBoundingClientRect();
    const p=new T.Vector2((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2);this.ray.setFromCamera(p,this.camera);
    return this.grid.pick(this.ray.ray.origin.toArray(),this.ray.ray.direction.toArray());
  }
  render(t) {
    this.clock.value=t;
    if(this.beacon.visible){
      const s=6.8+1.4*Math.sin(t*2.4);
      this.beacon.position.copy(this.beamPivot.position).addScaledVector(this.direction,3.6);
      this.beacon.scale.set(s,s,1);this.beamPivot.rotation.y=t*.55-.5;
    }
    this.renderer.render(this.scene,this.camera);
  }
}
export { T, cube, block };
