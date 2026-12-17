import * as T from './vendor/three-r187.js'
import {structured} from './pod.js'
import {material} from './common.js'
import {seed,sm} from './track.js'

function schools(u){
  // Instanced fork-tails. Neighbours follow the same shearing vortex, with
  // a second, faster phase for the sidestep and the glint of their flanks.
  const count=u.ql.value===0?11200:24576
  const base=new T.InstancedBufferGeometry()
  base.setAttribute('position',new T.Float32BufferAttribute([
    .54,.01,0,.09,.14,0,-.32,.016,0,.13,-.157,0,.01,0,.068,
    -.27,.017,0,-.51,.136,0,-.462,.012,0,-.515,-.119,0
  ],3))
  base.setIndex([0,1,4,1,2,4,2,3,4,3,0,4,5,6,7,5,7,8])
  const rng=seed(10233),params=[]
  for(let i=0;i<count;i++)params.push(rng(),rng(),rng(),i%4+rng()*.89)
  base.setAttribute('variation',new T.InstancedBufferAttribute(new Float32Array(params),4))
  base.instanceCount=count
  const m=material(u,`
    attribute vec4 variation;
    varying float flash,shade;
    void main(){
      float k=floor(variation.w);
      float u=variation.x,j=variation.y,l=variation.z,r=fract(variation.w);
      float ph=(k+u)*6.283185+sin(u*3.72)*.41;
      float h=(u-.5)*2.;
      float theta=tm*(.49+.004*k)+u*14.81+(j-.5)*2.26;
      float radius=1.62+cos(h*2.7)*1.15+(l-.5)*1.52;
      float x=cos(theta)*radius+h*.61;
      float y=sin(theta)*radius*.56+h*7.+(r-.5)*1.22;
      float z=sin(theta)*radius*1.16+sin(ph)*.45;
      vec3 center=vec3(8.74+1.84*sin(u*7.91+.19*tm),10.48,-21.72);
      if(k==1.)center=vec3(-12.46+1.3*cos(.2*tm+u*5.5),12.3,-27.);
      if(k==2.)center=vec3(.85+3.43*sin(.34*tm+u*9.5),22.09,-31.9);
      if(k==3.)center=vec3(-14.5+4.1*sin(.27*tm+u*7.73),6.4,-39.);
      vec3 anchor=vec3(x,y,z);
      vec3 forward=normalize(vec3(-sin(theta)*radius,cos(theta)*radius*.52+.38,.89*cos(theta)*radius));
      if(k>1.5){
        anchor=anchor.yxz;
        forward=forward.yxz;
      }
      anchor+=center;
      anchor+=vec3(.09*sin(ph+tm*1.2),.13*sin(21.*j+tm*1.33),.15*cos(ph*.44+tm));
      vec3 wing=normalize(cross(forward,UP)), riseVec=cross(wing,forward);
      float wave=sin(tm*16.3+87.*r+9.*position.x);
      vec3 d=position.x*forward+position.y*riseVec+wing*(position.z+.057*wave);
      float a=.071+.19*r*r;
      vec3 point=anchor+d*a;
      flash=pow(.5+.5*sin(theta*3.+tm*2.14+30.*r+.8*wave),10.);
      shade=.34+.29*position.y+.31*l;
      gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
    }
  `,`
    varying float flash,shade;
    void main(){
      vec3 dark=vec3(.013,.069,.077)*shade;
      vec3 color=dark+vec3(.54,.94,1.08)*flash*(.43+shade);
      gl_FragColor=vec4(color,1.);
    }
  `,{side:T.DoubleSide})
  const shoal=new T.Mesh(base,m)
  shoal.frustumCulled=false
  return shoal
}

function mantaShape(){
  const g=structured()
  for(const side of [-1,1]){
    g.surf(42,24,(u,v)=>{
      const w=1-Math.pow(u,1.11)
      const nose=.5-.69*u+.125*Math.sin(Math.PI*u)
      const stern=-.2-.39*Math.pow(1.-u,4.)
      const z=nose*(1-v)+stern*v
      const y=.092*w*Math.sin(Math.PI*v)-.04*u
      return [side*u,y,z]
    },0,side<0)
    g.surf(20,8,(u,v)=>{
      const a=v*Math.PI*2
      const r=(1-u*.75)*.046
      return [side*(.12+.07*Math.sin(u*2.8))+Math.cos(a)*r,-.013-u*u*.095+Math.sin(a)*r,.32+.36*u]
    },1,side>0)
  }
  g.surf(22,6,(u,v)=>{
    const w=.023*(1-u*.94),a=2*Math.PI*v
    return [w*Math.cos(a),.03+Math.sin(a)*w+.022*Math.sin(u*3.1),-.45-u*1.12]
  },2)
  return g.geom()
}
function rays(u,scene){
  const shape=mantaShape()
  const poses=[
    [6.26,5.75,-18.85,2.21,.84,.28,-.4],
    [-6.68,10.7,-20.3,1.78,.61,-.38,.24],
    [3.8,19.2,-24.7,2.24,.97,-.39,-.27],
    [7.35,17.64,-22.08,1.26,.71,.13,.18]
  ]
  const meshes=poses.map((p,i)=>{
    const m=material({...u,lag:{value:i*3.87}},`
      attribute float part;
      varying vec3 world;
      varying vec2 uvM;
      varying float type;
      uniform float lag;
      void main(){
        vec3 p=position;
        float a=abs(p.x);
        p.y+=a*a*.44*sin(1.24*tm-1.79*a+lag);
        if(part>1.5){p.x+=uv.x*uv.x*.18*cos(tm*1.33+uv.x*4.+lag);}
        world=(modelMatrix*vec4(p,1.)).xyz;
        uvM=uv;type=part;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }
    `,`
      varying vec3 world;
      varying vec2 uvM;
      varying float type;
      void main(){
        vec3 n=normalize(cross(dFdx(world),dFdy(world)));
        vec3 eye=normalize(cameraPosition-world);
        float edge=1.-sat(dot(n,eye));
        float v=texture2D(density,uvM*.69).g;
        float stripe=1.-smoothstep(.038,.083,abs(uvM.y-.22-uvM.x*.34));
        float cc=caustics(world.xy,tm);
        vec3 albedo=mix(vec3(.005,.02,.029),vec3(.18,.29,.27),stripe*(1.-smoothstep(.25,.51,uvM.x+.14*v))*.66);
        albedo+=vec3(.04,.072,.088)*cc*.5+vec3(.04,.14,.15)*edge*edge;
        albedo+=vec3(.12,.17,.19)*smoothstep(.76,.91,v)*.61;
        gl_FragColor=vec4(albedo,1.);
      }
    `,{side:T.DoubleSide})
    const mesh=new T.Mesh(shape,m)
    scene.add(mesh);return mesh
  })
  return t=>meshes.forEach((m,i)=>{
    const [x,y,z,s,rx,ry,rz]=poses[i]
    m.position.set(x-(t-29)*.31,y+.39*Math.sin(.48*t+i)+.31*(t-29),z+.44*Math.sin(t*.33+i))
    m.rotation.set(rx+.15*Math.cos(t*.33+i),ry+.21*Math.sin(t*.49+i),rz+.29*Math.sin(t*.44+3*i))
    m.scale.setScalar(s)
  })
}
function medusa(){
  const obj=structured(),{sin,cos,PI}=Math
  obj.surf(19,36,(u,v)=>{
    const a=v*2.*PI,t=u*1.75,w=sin(t)*(1+.04*cos(a*12)*u*u)
    return [w*cos(a),.79*cos(t)+.086*cos(a*12)*u*u,w*sin(a)]
  },0)
  for(let j=0;j<18;j++){
    const ang=j/18*Math.PI*2,rad=j%3?.78:.31
    obj.surf(20,2,(u,v)=>{
      const w=(1-u*.82)*(j%3?.028:.12)
      return [rad*cos(ang)*(1.-u*.52)+(v-.5)*w+(j%3?.05:.09)*sin(u*7.+j),-.03-u*(1.4+(j%5)*.57),rad*sin(ang)*(1.-u*.41)+.1*Math.cos(u*9.+j)]
    },1)
  }
  return obj.geom()
}
function jellies(u,scene){
  const g=medusa(),rng=seed(347552)
  const medusas=[]
  const m=material(u,`
    attribute float part;
    varying vec3 W;
    varying vec2 q;
    varying float kind;
    void main(){
      vec3 p=position;
      float a=tm*2.51+modelMatrix[3].x;
      float pulse=.91+.093*sin(a);
      p.xz*=pulse;
      if(part<.5)p.y*=1.15-.24*sin(a);
      else{
        p.x+=uv.x*(.18*sin(uv.x*9.+a*.7)+.13*sin(a*.44+uv.x*17.));
        p.z+=uv.x*.31*cos(uv.x*7.+a*.55);
      }
      W=(modelMatrix*vec4(p,1.)).xyz;q=uv;kind=part;
      gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
    }
  `,`
    varying vec3 W;
    varying vec2 q;
    varying float kind;
    void main(){
      vec3 N=normalize(cross(dFdx(W),dFdy(W)));
      float rim=1.-abs(dot(normalize(cameraPosition-W),N));
      float rays=power(abs(cos(q.y*18.8496)),13.);
      vec3 c=vec3(.26,.77,.89)*(.37+rim*1.5+rays*.55);
      c+=vec3(.82,.28,.148)*exp(-q.x*3.6);
      float a=.119+.55*rim*rim+.13*rays+.37*smoothstep(.92,.994,q.x);
      if(kind>.5){a=(1.-q.x)*.31;c=vec3(.45,.74,.78);}
      gl_FragColor=vec4(c,a);
    }
  `,{side:T.DoubleSide,transparent:true,depthWrite:false})
  for(let i=0;i<24;i++){
    const mesh=new T.Mesh(g,m)
    const x=i%3===0?4.1+rng()*6:-4.-rng()*8
    const y=1.2+19*rng(),z=-17.93-rng()*5.7,s=.176+rng()**2*.55
    mesh.scale.setScalar(s);scene.add(mesh)
    medusas.push([mesh,x,y,z])
  }
  return t=>medusas.forEach(([mesh,x,y,z],i)=>{
    mesh.position.set(x+.6*Math.sin(t*.31+i),y+(t-26)*.32+.11*Math.sin(t*2.51+x),z+.35*Math.cos(t*.54+i))
    mesh.rotation.z=.12+.16*Math.sin(i*.31+t*.72)
  })
}
function kelp(u){
  const n=500,rng=seed(92214),g=new T.InstancedBufferGeometry(),pts=[],idx=[],params=[]
  for(let i=0;i<=17;i++){
    const q=i/17
    pts.push(-1,q,0,1,q,0)
    if(!i)continue
    const k=i*2
    idx.push(k-2,k-1,k,k,k-1,k+1)
  }
  for(let i=0;i<n;i++){
    const s=i%2?1:-1
    params.push(s*(12.8+rng()*13.2),-1.3-rng()*1.4,-21.-rng()*15,3.8+rng()*10.6)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  g.setIndex(idx)
  g.setAttribute('where',new T.InstancedBufferAttribute(new Float32Array(params),4));g.instanceCount=n
  const m=material(u,`
    attribute vec4 where;
    varying vec2 q;
    varying float blade;
    void main(){
      float k=position.y,phase=where.x*6.71+tm*1.04;
      vec3 p=where.xyz;
      float thick=sin(k*PI+.11)*(.08+.069*sin(phase*.25+k*7.2));
      p.x+=.51*k*sin(phase*.37+k*7.)-.32*sign(p.x)*k*where.w+thick*position.x;
      p.y+=k*where.w*.71+sin(phase+k*9.)*.3*k;
      p.z+=where.w*k*.47+.27*cos(phase+3.1*k);
      blade=.38+.33*sin(phase*.65+k*9.);
      q=position.xy;
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }
  `,`
    varying vec2 q;
    varying float blade;
    void main(){
      vec3 c=vec3(.007,.052,.035)*(.46+.66*q.y+.6*blade);
      c+=vec3(.026,.144,.081)*pow(abs(q.x),4.)*blade;
      gl_FragColor=vec4(c,1.);
    }
  `,{side:T.DoubleSide})
  const leaves=new T.Mesh(g,m)
  leaves.frustumCulled=false
  return leaves
}
export function life(u,scene){
  const fish=schools(u)
  scene.add(fish,kelp(u))
  const manta=rays(u,scene),bloom=jellies(u,scene)
  return t=>{manta(t);bloom(t)}
}
