import * as T from './vendor/three-r187.js'
import {seed} from './track.js'
import {structured} from './pod.js'
import {material} from './common.js'

function craft(u,carrier){
  const g=new T.Group(),tau=2*Math.PI, rng=seed(carrier?8891:7852)
  const materials={
    coal:new T.MeshStandardMaterial({color:0x16272f,roughness:.57,metalness:.41,side:T.DoubleSide}),
    steel:new T.MeshStandardMaterial({color:0x304349,roughness:.53,metalness:.4,side:T.DoubleSide}),
    white:new T.MeshStandardMaterial({color:0xc5cfbc,roughness:.75,metalness:.03,side:T.DoubleSide}),
    oxide:new T.MeshStandardMaterial({color:0x8d4431,roughness:.66,metalness:.23,side:T.DoubleSide}),
    blue:new T.MeshStandardMaterial({color:0x29505d,roughness:.57,metalness:.35,side:T.DoubleSide}),
    tan:new T.MeshStandardMaterial({color:0xb88e50,roughness:.6,metalness:.08,side:T.DoubleSide}),
    sail:new T.MeshStandardMaterial({color:0xe8dab9,roughness:.85,metalness:.019,side:T.DoubleSide,emissive:0x73593b,emissiveIntensity:.56})
  }
  function part(geom,t,x=0,y=0,z=0){
    const p=new T.Mesh(geom,materials[t]);g.add(p);p.position.set(x,y,z);return p
  }
  function box(t,x,y,z,a,b,c){return part(new T.BoxGeometry(a,b,c),t,x,y,z)}
  function pole(t,a,b,r=.002){
    const end=new T.Vector3(...b),start=new T.Vector3(...a),center=start.clone().lerp(end,.5)
    const rod=part(new T.CylinderGeometry(r*.72,r,end.distanceTo(start),7),t,...center.toArray())
    rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize())
  }
  const hull=structured()
  const width=carrier?.081:.14
  hull.surf(46,28,(x,v)=>{
    const a=v*tau
    const w=width*Math.pow(Math.sin(x*Math.PI),carrier?.25:.64)*(1+.24*Math.cos(Math.PI*x))
    const depth=(carrier?.061:.093)*(.54+.46*Math.pow(Math.sin(Math.PI*x),.7))
    const sign=Math.sign(Math.cos(a))
    const y=-depth*Math.pow(Math.abs(Math.cos(a)),.73)*sign+.022*x*x
    return [x-.5,y,Math.sin(a)*w*(1+.23*Math.cos(a))]
  },0)
  part(hull.geom(),'coal')
  if(carrier){
    box('steel',-.026,.032,0,.833,.039,.14)
    box('oxide',-.025,-.008,0,.775,.021,.163)
    for(let i=0;i<7;i++)for(let j=0;j<3;j++){
      const layers=1+Math.floor(rng()*3)
      box(['oxide','blue','tan','coal'][Math.floor(4*rng())],-.214+.086*i,.049+.015*layers,(j-1)*.043,.082,.03*layers,.04)
    }
    box('white',-.331,.098,0,.102,.098,.12)
    box('coal',-.331,.145,0,.115,.01,.146)
    box('white',-.33,.155,0,.118,.015,.149)
    box('oxide',-.38,.179,0,.032,.043,.051)
    box('coal',-.38,.205,0,.034,.014,.052)
    pole('white',[-.309,.17,0],[-.312,.239,0],.0047)
    pole('coal',[-.343,.213,0],[-.288,.213,0])
    pole('white',[.395,.051,0],[.397,.172,0],.0036)
    for(const x of [-.157,.136]){
      pole('tan',[x,.06,0],[x,.179,0],.0066)
      pole('tan',[x,.175,0],[x+.11,.198,0],.0047)
      pole('coal',[x+.109,.199,0],[x+.117,.13,0],.0012)
    }
  }else{
    box('white',-.031,.039,0,.68,.049,.189)
    box('steel',-.071,.078,0,.28,.049,.131)
    box('white',-.064,.115,0,.298,.026,.132)
    pole('steel',[.073,.065,0],[.071,1.027,0],.0081)
    pole('steel',[-.467,.046,0],[.071,1.016,0],.0024)
    pole('steel',[.475,.071,0],[.072,.937,0],.0027)
    pole('tan',[.07,.163,0],[-.413,.156,0],.008)
    const keel=structured()
    keel.surf(8,10,(a,b)=>{
      const w=.092-.05*a,angle=2*Math.PI*b
      return [-.064+.083*a+w*Math.sin(angle),-.043-.132*a,.018*Math.cos(angle)]
    },0)
    part(keel.geom(),'steel')
    for(const side of [-1,1]){
      const fabric=structured()
      fabric.surf(17,12,(a,b)=>{
        const h=a*(side<0?.826:.692)
        const x=.073+side*(.021*(1.-a)+b*(1.-a)*.432)
        const y=(side<0?.176:.159)+h-.042*b*(1.-a)
        return [x,y,(.101*Math.sin(b*Math.PI)+.115*b)*(1.-a)]
      },0)
      part(fabric.geom(),'sail')
    }
  }
  const wake=[],traces=carrier?7800:3400
  for(let i=0;i<traces;i++)wake.push(rng(),rng(),rng())
  const wakeGeo=new T.BufferGeometry()
  wakeGeo.setAttribute('position',new T.Float32BufferAttribute(wake,3))
  const spray=new T.Points(wakeGeo,material(u,`
    varying float a;
    void main(){
      float s=fract(position.x+tm*.117);
      float d=mix(.072,.44,s);
      float r=(position.z-.5)*(.039+s*.35);
      float signSide=position.y>.5?1.:-1.;
      vec3 p=vec3(.39-1.82*s,-.026+.018*cos(position.x*3.+tm),
        signSide*(d+r)+.032*sin(position.x*5.73+tm*1.69));
      p.y+=.073*position.z*s;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      gl_PointSize=clamp((.041+.128*position.z)*size.y/gl_Position.w,1.,9.);
      a=(1.-smoothstep(.22,1.,s))*.49;
    }
  `,`
    varying float a;
    void main(){gl_FragColor=vec4(.4,.69,.78,a*(1.-smoothstep(.19,.51,length(gl_PointCoord-.5))));}
  `,{transparent:true,depthWrite:false}))
  spray.frustumCulled=false;g.add(spray)
  return g
}
export function ships(u,scene,env){
  scene.environment=env
  scene.environmentIntensity=.64
  const l=new T.DirectionalLight(0xffd293,2.24);l.position.set(-1,2,1);scene.add(l)
  const rim=new T.DirectionalLight(0x84caff,2.3);rim.position.set(-.4,1,-1.2);scene.add(rim)
  const cargo=craft(u,true),sail=craft(u,false)
  scene.add(cargo,sail)
  return t=>{
    cargo.position.set(6.48-(t-35)*.985,28.85+.31*(t-35),-25.5)
    cargo.scale.setScalar(10.94)
    cargo.rotation.set(.29+.048*Math.sin(t*1.2),Math.PI+.24,-.25,'ZXY')
    sail.position.set(-4.45+(t-35)*.88,22.14+.12*(t-35),-22.9)
    sail.scale.setScalar(3.74)
    sail.rotation.set(.04+.073*Math.sin(t*1.8),-.22,.17+.065*Math.sin(t*1.38),'ZXY')
  }
}
