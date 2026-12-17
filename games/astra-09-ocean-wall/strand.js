import * as T from './vendor/three-r187.js'
import {material,skyFunctions} from './common.js'
import {seed,sm} from './track.js'
import {structured} from './pod.js'

export function lightStage(renderer,scene,u){
  // The physical details sample a prefiltered cubemap of the very same sky
  // that is traced into the strand. No flat ambient term in the lighting rig.
  const environment=new T.Scene()
  const shell=new T.Mesh(new T.SphereGeometry(8,36,18),material(u,`
    varying vec3 D;
    void main(){D=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,skyFunctions+`
    varying vec3 D;
    void main(){
      vec3 d=normalize(D);
      vec3 hdrLight=skyAt(d,1.4);
      if(d.y<.0)hdrLight=vec3(.097,.061,.03)+hdrLight*.19;
      gl_FragColor=vec4(hdrLight,1.);
    }
  `,{side:T.BackSide}))
  environment.add(shell)
  u.sun.value.set(.145,.092,-.985).normalize()
  const gen=new T.PMREMGenerator(renderer)
  const probes=gen.fromScene(environment,0,.1,55,{size:128})
  scene.environment=probes.texture;scene.environmentIntensity=.87
  shell.geometry.dispose();shell.material.dispose();gen.dispose()
  const key=new T.DirectionalLight(0xffca8d,3.15)
  const rim=new T.DirectionalLight(0xff9f68,1.32)
  const fill=new T.DirectionalLight(0x81b8dc,.54)
  fill.position.set(-.6,1.,.5); rim.position.set(-.8,.42,-1.)
  scene.add(key,fill,rim)
  const dawn=new T.Color(0xffca8d),ocean=new T.Color(0x9eeefa)
  return (t)=>{
    key.position.copy(u.sun.value).multiplyScalar(15)
    key.color.copy(dawn).lerp(ocean,sm(12,19,t))
    rim.intensity=1.1+.47*Math.sin(t*.277)
    fill.intensity=.51+.64*sm(18,23,t)
  }
}

export function beachDebris(u,scene) {
  const random=seed(232522), sh=new T.Group()
  const stones=new T.DodecahedronGeometry(1,1)
  const verts=stones.getAttribute('position')
  for(let i=0;i<verts.count;i++){
    const d=.92+Math.sin(verts.getX(i)*7+verts.getZ(i)*6)*.15
    verts.setXYZ(i,verts.getX(i)*d,verts.getY(i)*d,verts.getZ(i)*d)
  }
  stones.computeVertexNormals()
  const shell=structured()
  shell.surf(13,28,(u,v)=>{
    const angle=(v-.5)*2.37
    const outer=.31+.97*u
    const ribs=Math.cos(v*Math.PI*19.)
    return [Math.sin(angle)*outer,.13+Math.sin(u*Math.PI)*.47-.14*angle*angle+.061*ribs*outer,(.72-Math.cos(angle)*outer)*1.49]
  },0,true)
  const dark=new T.MeshStandardMaterial({roughness:.43,metalness:.05,side:T.DoubleSide})
  const pearl=new T.MeshStandardMaterial({roughness:.23,metalness:.19,side:T.DoubleSide})
  const stoneN=610,shellN=72
  const chunks=new T.InstancedMesh(stones,dark,stoneN)
  const shells=new T.InstancedMesh(shell.geom(),pearl,shellN)
  const shadowMat=material(u,`
    varying vec2 q;
    void main(){
      q=position.xy;
      vec4 w=instanceMatrix*vec4(position.x,.0,position.y,1.);
      w.y=.0025;
      gl_Position=projectionMatrix*viewMatrix*w;
    }
  `,`
    varying vec2 q;
    void main(){gl_FragColor=vec4(.011,.006,.003,.69*exp(-dot(q,q)*1.7));}
  `,{transparent:true,side:T.DoubleSide,depthWrite:false})
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(3.6,3.6),shadowMat,stoneN+shellN)
  const tmp=new T.Object3D()
  const positions=[]
  for(let i=0;i<stoneN+shellN;i++){
    const beached=i>=stoneN,idx=beached?i-stoneN:i
    const ins=beached?shells:chunks
    const rad=(beached?.012:.003)+(random()**4)*(beached?.036:.045)
    let x=random()*14-7,z=random()*10-2.62
    if(beached&&idx<=4){x=[.56,1.68,.99,-.87,1.98][idx];z=[2.62,2.4,1.92,2.71,3.71][idx]}
    if(i<25){x=.2+random()*1.7;z=2.45+random()*.77}
    if(Math.abs(x)<.24)x+=.57
    const angle=random()*Math.PI*2
    tmp.rotation.set(0,angle,0);tmp.position.set(x,0,z)
    tmp.scale.set(rad*(.85+random()*.38),rad*(beached?.79:.27+random()*.5),rad*(.66+random()*.49))
    tmp.updateMatrix()
    ins.setMatrixAt(idx,tmp.matrix);shadows.setMatrixAt(i,tmp.matrix)
    const c=new T.Color().setHSL(.053+.076*random(),beached?.29:.14,beached?.49+.42*random():.027+.14*random())
    ins.setColorAt(idx,c)
    positions.push([tmp.matrix.clone(),Math.hypot(x,z),ins,idx])
  }
  sh.add(chunks,shells,shadows);scene.add(sh)
  let eroded=null
  return t=>{
    const f=u.finish.value
    sh.visible=t<48.25
    if(f===eroded||!sh.visible)return
    eroded=f
    const m=new T.Matrix4()
    const radius=2.59+35*(1.-f)**2
    positions.forEach(([start,r,ins,idx],i)=>{
      const scale=1-sm(radius-.61,radius+.1,r)
      m.copy(start)
      if(scale<1)m.scale(new T.Vector3(scale,scale,scale))
      ins.setMatrixAt(idx,m);shadows.setMatrixAt(i,m)
    })
    for(const group of [chunks,shells,shadows])group.instanceMatrix.needsUpdate=true
  }
}

function beads(u,scene){
  const random=seed(712873)
  const N=1220,geom=new T.BufferGeometry(),points=[],flow=[]
  for(let i=0;i<N;i++){
    const x=(i%2?1.38:.31)+(random()+random()+random()-1.5)*.53
    points.push(x,random(),2.24+(random()-.5)*.22)
    flow.push(random(),random(),random())
  }
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geom.setAttribute('flow',new T.Float32BufferAttribute(flow,3))
  const mat=material(u,`
    attribute vec3 flow;
    varying vec4 shine;
    void main(){
      float s=fract(position.y+tm*(.43+flow.x*.31));
      float b=exp(-sq((position.x-1.365)*3.8))+.59*exp(-sq((position.x-.33)*4.3));
      float height=(.275+smoothstep(-.37,1.94,tm)*.5)*(.26+.65*b);
      vec3 p=position;
      p.y=height+.42*s*s+.14*(flow.x-.5);
      p.x+=s*(flow.y-.58)*.27;
      p.z+=.2*s*flow.x-tm*.061;
      vec4 mv=viewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*mv;
      float diameter=.0012+.021*power(flow.z,10.);
      gl_PointSize=clamp(diameter*size.y/(-mv.z),1.,28.);
      shine=vec4(flow.x,flow.y,diameter,smoothstep(.0,.16,s)*(1.-smoothstep(.68,1.,s))*(1.-smoothstep(1.64,3.42,tm)));
    }
  `,`
    varying vec4 shine;
    void main(){
      vec2 p=gl_PointCoord-.5;
      p.x*=1.16;
      float r=length(p)*2.;
      if(r>1.)discard;
      float h=exp(-sq(length(p-vec2(.137,-.23))*8.));
      float stroke=smoothstep(.48,.92,r);
      vec3 top=vec3(1.,.67,.27);
      vec3 c=vec3(.041,.095,.122)+top*(h*9.5+.94*stroke+.04+shine.x*.21);
      c+=vec3(.79,.56,.34)*(1.-smoothstep(.001,.006,shine.z));
      gl_FragColor=vec4(c,shine.w*(.52+shine.y*.45)*(1.-smoothstep(.78,1.,r)));
    }
  `,{depthWrite:false,transparent:true})
  const cloud=new T.Points(geom,mat);cloud.frustumCulled=false;cloud.renderOrder=24
  scene.add(cloud)
  return cloud
}

export function skyLife(u,scene){
  const random=seed(30492)
  const drops=beads(u,scene)
  const g=structured()
  for(let flock=0;flock<16;flock++){
    const x=random()*28-12,y=3.5+random()*6.8,z=-38-random()*23
    for(const s of [-1,1]){
      g.surf(9,3,(a,b)=>{
        const chord=.05+.188*(1-a)**1.5
        return [x+(.5*a)*s,y+Math.sin(Math.PI*a)*.16-.028*b,z+(b-.5)*chord+.27*a*a]
      },flock)
    }
  }
  const m=material(u,`
    attribute float part;
    varying float f;
    void main(){
      vec3 p=position;
      p.x+=(tm-8.)*(.43+.13*sin(part));
      p.y+=.27*sin(tm*.74+part)+uv.x*(.21*sin(tm*(3.4+.33*sin(part))+part*4.2));
      f=1.-smoothstep(10.,16.,tm);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }
  `,`varying float f;void main(){gl_FragColor=vec4(.07,.051,.053,.72*f);}`,{side:T.DoubleSide,transparent:true,depthWrite:false})
  const birds=new T.Mesh(g.geom(),m);birds.frustumCulled=false;scene.add(birds)
  return t=>{drops.visible=t<3.45;birds.visible=t<16.}
}
