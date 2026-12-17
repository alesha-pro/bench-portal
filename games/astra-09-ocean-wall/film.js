import * as T from './vendor/three-r187.js'
import {SMAAPass} from './vendor/SMAA-r187.js'
import {createSea,satellites} from './water.js'
import {atmosphere} from './mist.js'
import {beach,walker} from './shore.js'
import {buildPod} from './pod.js'
import {life} from './shoal.js'
import {ships} from './vessels.js'
import {lightStage,beachDebris,skyLife} from './strand.js'
import {cameraAt,oceanAt,solar,sm,END} from './track.js'
import {textures,material,uniformSet,screenPass,skyVertex,skyFunctions,background} from './common.js'
import {grade} from './grade.js'

const makeTarget=(w,h,depth=false,mips=false,ldr=false)=>{
  const r=new T.WebGLRenderTarget(w,h,{
    depthBuffer:depth,generateMipmaps:mips,magFilter:T.LinearFilter,
    minFilter:mips?T.LinearMipMapLinearFilter:T.LinearFilter,
    type:ldr?T.UnsignedByteType:T.HalfFloatType
  })
  if(depth)r.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
  return r
}
export async function makeFilm(canvas,quality) {
  const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false,preserveDrawingBuffer:true})
  renderer.autoClear=true
  renderer.setClearColor(0x000000,0)
  if(!renderer.extensions.has('EXT_color_buffer_float'))throw Error('Требуется WebGL2 и поддержка HDR (EXT_color_buffer_float).')
  const camera=new T.PerspectiveCamera(44,16/9,.035,5000)
  const prevCam=camera.clone()
  const lightCam=new T.OrthographicCamera(-1.8,1.8,1.8,-1.8,.025,60)
  const scene=new T.Scene(),oceanLife=new T.Scene(),person=new T.Scene()
  const shadow=makeTarget(384,384,true)
  const lookingGlass=makeTarget(640,360,true)
  const world=makeTarget(640,360,true)
  const submerged=makeTarget(640,360,true)
  const glow=makeTarget(160,90,false,true)
  const aa=quality?new SMAAPass():null
  const resolved=quality?makeTarget(640,360):world
  if(aa){
    await Promise.all([aa._areaTexture,aa._searchTexture].map(async texture=>{
      await texture.image.decode()
      texture.needsUpdate=true
    }))
  }
  const u=uniformSet({
    tm:0,ql:quality,focus:3,exposure:1,rise:0,bend:0,arc:1,finish:0,outside:0,shadowOnly:0,
    size:new T.Vector2(640,360),sun:new T.Vector3(),vp:new T.Matrix4(),
    rayMatrix:new T.Matrix4(),sunVP:new T.Matrix4(),prevClip:new T.Matrix4(),
    ...await textures(),mirror:lookingGlass.texture,shadeMap:shadow.texture,deepImage:submerged.texture,
    deepDepth:submerged.depthTexture,hdr:resolved.texture,zmap:world.depthTexture,bloom:glow.texture
  })
  const sky=screenPass(material(u,skyVertex,skyFunctions+background,{depthWrite:false,depthTest:true}))
  sky.renderOrder=32; scene.add(sky)
  const land=beach(u);scene.add(land)
  const sea=createSea(u,quality);scene.add(sea)
  const figure=walker(u);person.add(figure)
  const illuminate=lightStage(renderer,scene,u), strand=beachDebris(u,scene), skyMover=skyLife(u,scene)
  const updatePod=buildPod(u,oceanLife)
  const updateLife=life(u,oceanLife)
  const navigate=ships(u,oceanLife,scene.environment)
  const orbit=satellites(u,scene),air=atmosphere(u,scene)
  const fx=grade(u)
  const camRot=new T.Matrix4()
  const width=()=>u.size.value.x
  function resize(w,h){
    w=Math.round(w);h=Math.round(h);renderer.setSize(w,h,false)
    u.size.value.set(w,h)
    const s=quality===0?.68:1.
    submerged.setSize(Math.round(w*s),Math.round(h*s))
    lookingGlass.setSize(Math.round(w*.62),Math.round(h*.62))
    world.setSize(w,h)
    if(aa){resolved.setSize(w,h);aa.setSize(w,h)}
    glow.setSize(Math.floor(w/4),Math.floor(h/4))
  }
  function pass(rt,body,cam=camera){
    renderer.setRenderTarget(rt)
    renderer.render(body,cam)
  }
  function draw(time){
    const t=Math.max(0,Math.min(END,time))
    const {rise,bend,arc,close,ext}=oceanAt(t)
    u.tm.value=t;u.rise.value=rise;u.bend.value=bend;u.arc.value=arc;u.finish.value=close;u.outside.value=ext
    const sun=u.sun.value.copy(solar(t))
    illuminate(t);strand(t);skyMover(t);orbit(t);air(t)
    const aim=cameraAt(camera,t)
    u.focus.value=1.42+(aim-1.42)*sm(1.47,3.25,t)
    u.exposure.value=.96+.18*sm(11,19,t)-.11*sm(37,46,t)
    u.vp.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    cameraAt(prevCam,Math.max(0,t-1/68))
    u.prevClip.value.multiplyMatrices(prevCam.projectionMatrix,prevCam.matrixWorldInverse)
      .multiply(camera.matrixWorld).multiply(camera.projectionMatrixInverse)
    camRot.copy(camera.matrixWorld).setPosition(0,0,0)
    u.rayMatrix.value.multiplyMatrices(camRot,camera.projectionMatrixInverse)
    if(t<48.28){
      lightCam.position.set(0,.9,0).addScaledVector(sun,18)
      lightCam.lookAt(0,.9,0);lightCam.updateMatrixWorld()
      u.sunVP.value.multiplyMatrices(lightCam.projectionMatrix,lightCam.matrixWorldInverse)
      u.shadowOnly.value=1;pass(shadow,person,lightCam);u.shadowOnly.value=0
      figure.scale.y=-1;pass(lookingGlass,person);figure.scale.y=1
    }
    if(t>=13.9&&t<41){
      updatePod(t)
      updateLife(t);navigate(t)
      pass(submerged,oceanLife)
    }
    land.visible=t<48.28
    pass(world,scene)
    if(t<48.28){
      renderer.autoClear=false;renderer.render(person,camera);renderer.autoClear=true
    }
    if(aa)aa.render(renderer,resolved,world)
    pass(glow,fx.bloom)
    pass(null,fx.finish)
  }
  return {draw,resize,width,renderer}
}
