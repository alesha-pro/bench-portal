import * as T from "./vendor/three.js";

export function penumbra(renderer){
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.BasicShadowMap;
  // The basic path has a depth texture rather than a comparison sampler. Estimate
  // the blocker/receiver separation before integrating the 12-tap Vogel filter.
  T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replace(
    'shadow = step( shadowCoord.z, depth );',`
    float sumDepth=0.0,occluders=0.0;
    vec2 tap=vec2(.924,.382);
    mat2 spin=mat2(-.73737,.67549,-.67549,-.73737);
    vec2 pixel=vec2(1.)/shadowMapSize;
    for(int k=0;k<6;k++){
      tap=spin*tap;
      float z=texture2D(shadowMap,shadowCoord.xy+tap*pixel*float(k)*.94).r;
      float mask=step(z+.000012,shadowCoord.z);
      sumDepth+=mask*z;occluders+=mask;
    }
    float mean=sumDepth/max(1.,occluders);
    float radius=clamp(shadowRadius*(shadowCoord.z-mean)/max(.06,mean)*13.,1.08,shadowRadius*1.5);
    float visibility=0.;
    for(int k=0;k<12;k++){
      tap=spin*tap;
      vec2 uv=shadowCoord.xy+tap*pixel*radius*sqrt((float(k)+.22)/12.);
      visibility+=step(shadowCoord.z,texture2D(shadowMap,uv).r);
    }
    shadow=visibility/12.;
    `);
}
export function keyShadow(light,extent,size=1024,radius=4.3){
  light.castShadow=true;const s=light.shadow;
  s.mapSize.set(size,size);
  Object.assign(s.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:.2,far:light.position.length()+extent*2});
  s.camera.updateProjectionMatrix();s.radius=radius;s.normalBias=.006*extent;
  s.bias=-.00031;s.intensity=.93;
}
