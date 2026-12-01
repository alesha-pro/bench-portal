import { T, cube, block, tint } from './render.js';

const transform=new T.Object3D(), vec=new T.Vector3(), hue=new T.Color();
const rand=(lo,hi)=>lo+Math.random()*(hi-lo);
function contactHeight(grid,x,bottom,z) {
  const y=Math.floor(bottom);
  if(grid.cells[grid.index(Math.floor(x),y,Math.floor(z))])return y+1;
  return Math.abs(x)<=32.8&&Math.abs(z)<=20.5 ? -.16 : -6.48;
}

export class Effects {
  constructor(view,audio) {
    this.view=view;this.audio=audio;this.bodies=[];this.rubble=[];this.particles=[];this.flash=0;this.fireTime=0;
    this.bits=this.batch(block,650);
    this.flames=this.batch(new T.MeshBasicMaterial(),960);
    this.smoke=this.batch(new T.MeshLambertMaterial({transparent:true,opacity:.46,depthWrite:false}),420);
    this.flare=new T.Sprite(new T.SpriteMaterial({map:view.glow,transparent:true,depthWrite:false}));
    this.flare.visible=false;view.scene.add(this.flare);
    this.beam=new T.Mesh(new T.CylinderGeometry(.12,.20,1,6),new T.MeshBasicMaterial({color:'#b9ffff',transparent:true,depthWrite:false}));
    this.beam.visible=false;view.scene.add(this.beam);
  }
  batch(mat,capacity) {
    const mesh=new T.InstancedMesh(cube,mat,capacity);
    mesh.count=0;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    this.view.scene.add(mesh);return mesh;
  }
  clear() {
    this.rubble.length=0;this.particles.length=0;
    for(const b of this.bodies){this.view.scene.remove(b.mesh);b.mesh.dispose();}
    this.bodies.length=0;this.flare.visible=false;this.beam.visible=false;this.flash=0;
    this.view.light.intensity=0;this.lightPosition=null;this.fireTime=0;
    for(const m of [this.bits,this.flames,this.smoke])m.count=0;
  }
  particle(type,x,y,z,vx,vy,vz,size,life,color) {
    if(this.particles.length>=1250)return;
    this.particles.push({type,x,y,z,vx,vy,vz,size,life,total:life,color,angle:rand(0,6.28)});
  }
  scatter(records,center,blast) {
    const g=this.view.grid, step=Math.max(1,Math.ceil(records.length/(blast?160:65)));
    for(let i=0;i<records.length;i+=step) {
      if(this.rubble.length>=650)this.rubble.shift();
      const {id,kind}=records[i], [x,y,z]=g.pos(id);
      const dx=x-center[0]+rand(-.65,.65),dy=y-center[1],dz=z-center[2]+rand(-.65,.65);
      const impulse=blast?rand(14,36)/Math.max(1,Math.hypot(dx,dy,dz)):rand(.3,1.2);
      this.rubble.push({x:x+.5,y:y+.5,z:z+.5,vx:dx*impulse,vy:blast?rand(8,21)+dy*impulse:rand(2,8),
        vz:dz*impulse,angle:rand(0,3),spin:rand(-8,8),size:rand(.47,.96),life:rand(5,8),rest:false,color:tint(g,id,kind,false).getHex()});
    }
  }
  cluster(records,impact,impulse=0) {
    const g=this.view.grid,c=new T.Vector3(),coords=records.map(({id})=>g.pos(id));
    for(const [x,y,z] of coords)c.add(vec.set(x+.5,y+.5,z+.5));c.multiplyScalar(1/coords.length);
    const mesh=new T.InstancedMesh(cube,block,records.length),samples=[];
    const stride=Math.max(1,Math.floor(coords.length/150));
    let low=Infinity,bottom;
    coords.forEach(([x,y,z],i)=>{
      const v=new T.Vector3(x+.5-c.x,y+.5-c.y,z+.5-c.z);
      mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(v.x,v.y,v.z));mesh.setColorAt(i,tint(g,records[i].id,records[i].kind,false));
      if(i%stride===0)samples.push(v);
      if(v.y<low){low=v.y;bottom=v;}
    });
    samples.push(bottom);mesh.position.copy(c);mesh.castShadow=true;mesh.receiveShadow=true;
    this.view.scene.add(mesh);
    const velocity=new T.Vector3(rand(-1.8,1.8),0,rand(-1.8,1.8));
    if(impact){
      const away=new T.Vector3(c.x-impact[0]-.5,0,c.z-impact[2]-.5);
      velocity.addScaledVector(away.normalize(),impulse);
    }
    const spin=new T.Vector3(velocity.z*.14+rand(.2,.52),rand(-.22,.22),-velocity.x*.14+rand(-.36,.32));
    this.bodies.push({mesh,samples,velocity,spin,life:11,rest:false});
  }
  burst(point,mode,dir) {
    const [x,y,z]=point.map(v=>v+.5),blast=mode===0;
    this.flash=blast?.42:.2;this.flashTotal=this.flash;
    this.flare.position.set(x,y,z).addScaledVector(this.view.direction,1.5);
    this.flare.visible=true;this.flare.material.color.set(blast?'#ffffff':mode===1?'#71f5fc':'#ffaf65');
    this.lightPosition=new T.Vector3(x,y+2,z);
    if(mode===1){
      const axis=new T.Vector3(dir.x,0,dir.z).normalize(),start=new T.Vector3(x,y,z);
      this.beam.position.copy(start).addScaledVector(axis,5);this.beam.scale.set(1,25,1);
      this.beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis);this.beam.visible=true;
    }
    for(let i=0;i<(blast?96:18);i+=1) {
      const speed=blast?rand(4,34):rand(2,12),a=rand(0,Math.PI*2);
      this.particle('spark',x+rand(-1,1),y+rand(-1,1),z+rand(-1,1),Math.cos(a)*speed,rand(3,blast?35:14),Math.sin(a)*speed,rand(.11,.41),rand(.22,.86),mode===1?0x9ff9ff:Math.random()<.5?0xffd171:0xff8138);
    }
    if(blast)for(let i=0;i<42;i+=1){
      const a=rand(0,6.28),r=rand(1,8);
      this.particle(i%3===0?'smoke':'flame',x+Math.cos(a)*r*.38,y+rand(0,3),z+Math.sin(a)*r*.38,Math.cos(a)*r,rand(3,15),Math.sin(a)*r,rand(1,3.2),rand(.35,1.35),i%3===0?0x5c6059:i%2?0xff7133:0xffc45f);
    }
  }
  emitFire(dt) {
    const grid=this.view.grid, count=grid.burning.size;
    this.fireTime+=dt;
    if(!count||this.fireTime<.07)return;
    this.fireTime=0;
    const stride=Math.max(1,Math.ceil(count/39)), offset=Math.floor(Math.random()*stride);
    let i=0;
    for(const id of grid.burning.keys()) {
      if(i++%stride!==offset)continue;
      const [x,y,z]=grid.pos(id),a=x+rand(0,1),b=y+1,c=z+rand(0,1);
      this.particle('flame',a,b,c,rand(-.7,.7),rand(2.9,5.5),rand(-.65,.65),rand(.48,1.15),rand(.32,.82),Math.random()<.42?0xffdf73:0xff732c);
      if(Math.random()<.42)this.particle('smoke',a,b+1,c,.75+Math.random(),rand(4,8),rand(-.3,.8),rand(.55,1.3),rand(1.3,2.5),Math.random()<.5?0x555b54:0x8c8a7a);
      if(Math.random()<.2)this.particle('spark',a,b,c,rand(-1,1),rand(5,10),rand(-1,1),.16,rand(.6,1.2),0xffbd65);
      this.firePosition=vec.set(a,b+1,c).clone();
    }
    if(Math.random()<.28)this.audio.crackle();
  }
  updateBodies(dt) {
    const grid=this.view.grid;
    let dirty=false;
    for(let i=this.bodies.length-1;i>=0;i-=1) {
      const b=this.bodies[i],m=b.mesh;
      b.life-=dt;
      if(b.life<=0){this.view.scene.remove(m);m.dispose();this.bodies.splice(i,1);dirty=true;continue;}
      if(b.rest)continue;
      dirty=true;
      b.velocity.y-=25*dt;m.position.addScaledVector(b.velocity,dt);
      m.rotation.x+=b.spin.x*dt;m.rotation.y+=b.spin.y*dt;m.rotation.z+=b.spin.z*dt;
      let correction=0;
      for(const sample of b.samples){
        vec.copy(sample).applyQuaternion(m.quaternion).add(m.position);
        const surface=contactHeight(grid,vec.x,vec.y-.43,vec.z);
        correction=Math.max(correction,surface-(vec.y-.43));
      }
      if(correction>0 && b.velocity.y<0){
        m.position.y+=correction;
        if(b.velocity.y < -4)this.audio.clink();
        b.velocity.y*=-.17;b.velocity.x*=.73;b.velocity.z*=.73;b.spin.multiplyScalar(.79);
        if(b.spin.length()<.075&&b.velocity.length()<.55)b.rest=true;
      }
    }
    if(dirty)this.view.renderer.shadowMap.needsUpdate=true;
  }
  update(dt,time) {
    this.emitFire(dt);this.updateBodies(dt);
    const g=this.view.grid, bits=this.bits;
    bits.count=0;this.smoke.count=0;this.flames.count=0;
    for(let i=this.rubble.length-1;i>=0;i-=1){
      const p=this.rubble[i];p.life-=dt;
      if(p.life<=0){this.rubble.splice(i,1);continue;}
      if(!p.rest){
        p.vy-=28*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.angle+=p.spin*dt;
        const surface=contactHeight(g,p.x,p.y-p.size*.45,p.z);
        if(p.y-p.size*.45<=surface && p.vy<0){
          if(p.vy<-6)this.audio.clink();
          p.y=surface+p.size*.45;p.vy*=-.28;p.vx*=.58;p.vz*=.58;p.spin*=.65;
          p.rest=p.vy<1.2&&Math.hypot(p.vx,p.vz)<1;
        }
      }
      transform.position.set(p.x,p.y,p.z);transform.rotation.set(p.angle,p.angle*.7,p.angle*.58);
      transform.scale.setScalar(p.size*Math.min(1,p.life*3));transform.updateMatrix();
      bits.setMatrixAt(bits.count,transform.matrix);bits.setColorAt(bits.count++,hue.setHex(p.color));
    }
    for(let i=this.particles.length-1;i>=0;i-=1){
      const p=this.particles[i];p.life-=dt;
      if(p.life<=0){this.particles.splice(i,1);continue;}
      const mesh=p.type==='smoke'?this.smoke:this.flames;
      if(mesh.count>=mesh.instanceMatrix.count)continue;
      const age=1-p.life/p.total;
      if(p.type==='spark')p.vy-=11*dt;
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
      const size=p.size*(p.type==='smoke'?(0.5+age*1.8)*Math.min(1,p.life*3):(.4+.6*(1-age)));
      transform.position.set(p.x,p.y,p.z);transform.rotation.set(p.angle,p.angle+age*.5,p.type==='spark'?p.angle:0);
      transform.scale.set(size,size*(p.type==='spark'?2.9:p.type==='flame'?1.7:1),size);transform.updateMatrix();
      mesh.setMatrixAt(mesh.count,transform.matrix);mesh.setColorAt(mesh.count++,hue.setHex(p.color));
    }
    for(const mesh of [bits,this.flames,this.smoke])if(mesh.count){
      mesh.instanceMatrix.clearUpdateRanges();mesh.instanceColor.clearUpdateRanges();
      mesh.instanceMatrix.addUpdateRange(0,mesh.count*16);mesh.instanceColor.addUpdateRange(0,mesh.count*3);
      mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
    }
    this.flash=Math.max(0,this.flash-dt);
    const light=this.view.light;
    if(this.flash>0){
      const f=this.flash/this.flashTotal;
      light.position.copy(this.lightPosition);light.intensity=320*f;
      this.flare.material.opacity=f;this.flare.scale.setScalar((this.flashTotal>.3?18:6)*(1.4-f*.55));
      this.beam.material.opacity=f;
    }else{
      this.flare.visible=false;this.beam.visible=false;
      if(g.burning.size && this.firePosition){light.position.copy(this.firePosition);light.intensity=(30+Math.min(105,g.burning.size*3))*(.85+.15*Math.sin(time*16));}
      else light.intensity=0;
    }
  }
  get debris(){return this.rubble.length+this.bodies.reduce((n,b)=>n+b.mesh.count,0);}
}
