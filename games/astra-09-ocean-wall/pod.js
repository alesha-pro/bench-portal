import * as T from './vendor/three-r187.js'
import {material} from './common.js'
import {sm,seed} from './track.js'

// Cross sections of a humpback, from the end of the rostrum to the caudal slot.
const ribs=[
  [0,-.006,.001,.002],[.013,-.003,.021,.034],[.044,-.003,.035,.056],[.096,.0,.051,.068],
  [.17,.0,.068,.075],[.232,-.002,.079,.079],[.321,-.003,.084,.078],[.408,-.004,.082,.076],
  [.51,.0,.074,.066],[.633,.004,.061,.048],[.72,.006,.047,.031],[.81,.009,.033,.017],
  [.894,.012,.021,.015],[.943,.014,.013,.018],[.976,.016,.007,.013],[.996,.015,.002,.003]
]
function section(u){
  let j=0;while(j<ribs.length-2&&u>ribs[j+1][0])j++
  const a=ribs[Math.max(j-1,0)],b=ribs[j],c=ribs[j+1],d=ribs[Math.min(j+2,ribs.length-1)]
  const r=Math.min(1,(u-b[0])/(c[0]-b[0]))
  return [1,2,3].map(i=>.5*(2*b[i]+(c[i]-a[i])*r+(2*a[i]-5*b[i]+4*c[i]-d[i])*r*r+(-a[i]+3*b[i]-3*c[i]+d[i])*r*r*r))
}
export function structured(){
  const xyz=[],uv=[],index=[],labels=[]
  return {
    surf(n,m,fn,kind,flip=false){
      let base=xyz.length/3
      for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
        const u=i/n,v=j/m
        xyz.push(...fn(u,v)); uv.push(u,v); labels.push(kind)
        if(i&&j){
          const a=base+i*(m+1)+j,b=a-1,c=b-m-1,d=a-m-1
          if(flip)index.push(c,a,b,c,d,a)
          else index.push(c,b,a,c,a,d)
        }
      }
    },
    geom(){
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setAttribute('part',new T.Float32BufferAttribute(labels,1));g.setIndex(index);g.computeVertexNormals()
      return g
    }
  }
}
function humpback(d=1){
  const g=structured(),{sin,cos,PI,pow,abs}=Math
  g.surf(128/d,64/d,(u,v)=>{
    const [cy,h,w]=section(u)
    const a=2*PI*v,s=sin(a),c=cos(a)
    const pleat=sm(-.05,-.63,c)*sm(.48,.26,u)*.0007*(1+sin(v*PI*92))
    const mouth=Math.exp(-((c+.26)**2)*750)*sm(.225,.129,u)
    const bulge=sm(.32,.14,u)*Math.max(0,c)*.00145*pow(.5+.5*Math.sin(209*u),4)*(.5+.5*Math.cos(a*14.))
    return [.5-u,cy+(h+pleat+bulge)*c,w*s*(1.-.032*mouth)+pleat*s]
  },0)
  for(const sign of [-1,1]){
    // Tapering, scalloped pectoral fins with raised leading edges.
    g.surf(65,20,(q,v)=>{
      const a=2*PI*v
      const width=(.038+.013*sin(q*PI)-.035*q)*pow(1.-q*q,.45)
      const x=.203-.181*q-.068*q*q+width*cos(a)*(1.+.052*Math.sin(q*58))
      const y=-.028-.066*q-.039*q*q+width*.23*sin(a)
      const z=sign*(.052+.181*q-.021*q*q+width*cos(a)*.42)
      return [x,y,z]
    },1,sign<0)
    g.surf(48,14,(q,v)=>{
      const a=2*PI*v
      const leading=.026*Math.sin(Math.PI*(q+.1))-.096*q*q
      const width=(.034+.018*sin(PI*q)-.022*q)*pow(1.-q*q,.72)
      const x=-.456+leading+width*cos(a)+.0011*Math.sin(32*q)
      const y=.014+.006*pow(1-q,2)-.016*q+.015*q*q+width*.14*sin(a)
      return [x,y,sign*(.001+q*.147)]
    },2,sign<0)
  }
  g.surf(12,14,(q,v)=>{
    const a=v*2*PI
    return [-.128-.092*q+(.069*(1.-q)**2+.006)*cos(a),.051+.044*q,.014*sin(a)*(1.-.88*q)]
  },3)
  return g.geom()
}
const skinV=`
attribute float part;
uniform float animalTime;
varying vec3 W,nrm,local;
varying vec2 st;
varying float tag;
void main(){
  vec3 p=position;
  float u=.5-position.x;
  float q=animalTime-u*4.66;
  float swing=.15*u*u*sin(q);
  float ds=.15*(2.*u*sin(q)-u*u*4.66*cos(q));
  p.y+=swing;
  p.z+=.037*u*u*cos(.77*q);
  p.y+=p.z*smoothstep(.79,.94,u)*(.36+.19*cos(animalTime*.81+.5));
  vec3 n=normal;
  n.x+=n.y*ds;
  if(part>.5&&part<1.5)p.y+=uv.x*.068*sin(animalTime*.78-uv.x);
  if(part>1.5&&part<2.5)p.y-=.021*uv.x*cos(animalTime-1.);
  W=(modelMatrix*vec4(p,1.)).xyz;
  local=position;nrm=normalize(mat3(modelMatrix)*n);
  st=uv;tag=part;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
}`
const skinF=`
varying vec3 W,nrm,local;
varying vec2 st;
varying float tag;
void main(){
  vec3 v=normalize(cameraPosition-W);
  vec3 n=normalize(nrm);
  if(dot(n,v)<0.)n=-n;
  vec3 m=texture2D(grains,st*vec2(2.,.91)).rgb;
  vec3 worn=noise3(st*vec2(3.,1.7));
  vec3 scabs=noise3(st*vec2(15.,6.));
  n=normalize(n+vec3(m.rg-.5,.0)*.38);
  vec3 l=normalize(vec3(.3,1.,-.51));
  float sunlit=sat(dot(n,l));
  float back=sat(dot(n,normalize(vec3(1.,1.,-.6))));
  float rim=power(1.-abs(dot(n,v)),3.75);
  float cc=caustics(vec2(W.x-W.y*.35,W.z-W.y*.88),tm*.87);
  vec3 skin=vec3(.026,.065,.087)*(.37+.65*worn.g+.57*scabs.r+1.23*max(0.,worn.b-.56));
  float throat=smoothstep(.45,.173,st.x)*smoothstep(.02,.079,-local.y-.015*(worn.g-.4));
  if(tag>.5)throat=.0;
  skin=mix(skin,vec3(.24,.336,.352)*(.67+.28*sin(st.y*289.)),throat);
  if(tag>.5&&tag<1.5)skin=mix(skin,vec3(.36,.42,.39),smoothstep(.48,.71,st.x+.25*worn.b)*.8);
  float pocks=smoothstep(.71,.83,scabs.b+.27*(worn.g-.43));
  skin+=vec3(.093,.133,.12)*pocks;
  float mouth=abs(local.y+.006+.018*smoothstep(.0,.191,st.x)+.0019*cos(st.x*37.));
  skin*=1.-.79*(1.-smoothstep(.0007,.0027,mouth))*(1.-smoothstep(.151,.226,st.x));
  vec2 toEye=(local.xy-vec2(.282,-.011))*vec2(.89,1.15);
  float shade=1.-smoothstep(.0041,.0081,length(toEye));
  skin*=1.-.87*shade;
  skin+=vec3(.32,.55,.64)*(1.-smoothstep(.0012,.0025,length(toEye-vec2(.0014,.0024))));
  skin*=.18+.5*sunlit+.27*back+.13*worn.r;
  vec3 L=skin*(.61+cc*1.6);
  L+=vec3(.025,.112,.148)*rim*(.37+sunlit*1.76);
  L+=vec3(.59,.76,.77)*power(dot(reflect(-v,n),l),37.)*(.21+.61*cc);
  gl_FragColor=vec4(max(L,.0),1.);
}`

export function buildPod(u,scene){
  const whales=[]
  const shapes=[humpback(),humpback(2)]
  // x, y, depth behind the lie of the water, length, yaw, pitch, speed
  const paths=[
    [-2.27,6.87,-19.72,15.43,-.33,.13,.61],
    [13.32,14.91,-32.48,14.54,3.21,.28,-.56],
    [-17.25,17.26,-30.2,18.61,.28,-.24,.46],
    [-8.31,3.11,-24.91,7.29,.14,.10,.61],
    [-1.07,22.2,-39.5,10.83,.29,.135,.46],
    [-32.,8.,-42.,16.35,.45,.22,.9]
  ]
  paths.forEach((p,i)=>{
    const mat=material({...u,animalTime:{value:0}},skinV,skinF,{side:T.DoubleSide})
    const mesh=new T.Mesh(shapes[i==0?0:1],mat)
    scene.add(mesh);whales.push(mesh)
  })
  return t=>{
    whales.forEach((m,i)=>{
      const [x,y,z,s,yaw,pitch,vel]=paths[i]
      const dt=t-25
      m.position.set(x+dt*vel,y+dt*(i===0?.222:.12)+.41*Math.sin(.42*t+i*3.3),z+.4*Math.cos(t*.3+i))
      m.scale.setScalar(s)
      m.rotation.set(.12*Math.cos(t*.53+i),yaw+.116*Math.sin(i*.87+t*.39),pitch+.062*Math.sin(t*.78+i),'YXZ')
      m.material.uniforms.animalTime.value=t*.91+i*5.45
    })
  }
}
