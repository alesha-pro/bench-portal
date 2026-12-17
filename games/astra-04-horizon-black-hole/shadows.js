import * as T from './vendor/three.module.js';
import {base,U} from './timeline.js';
// A baked blocker map for the street canyon. The moving upper city
// transitions to screen-space contacts as the camera exits the canyon.
export const shade=`
 uniform sampler2D occluders;
 uniform mat4 lightM;
 float visibility(vec3 p){
   vec3 q=(lightM*vec4(p,1.)).xyz*.5+.5;
   if(any(greaterThan(abs(q.xy-.5),vec2(.49))))return 1.;
   return float(texture(occluders,q.xy).r+.00039>=q.z);
 }
 float softShade(vec3 p){
   vec3 q=(lightM*vec4(p,1.)).xyz*.5+.5;
   if(any(greaterThan(abs(q.xy-.5),vec2(.49)))||p.y>23.)return 1.;
   vec2 circle=vec2(1.,0.);
   float count=0.,depth=0.;
   const mat2 spin=mat2(-.737,.676,-.676,-.737);
   vec2 scale=vec2(1./30.,1./141.);
   for(int j=0;j<6;j++){
     float hit=texture(occluders,q.xy+scale*circle*.14).r;
     float test=step(hit+.00058,q.z);
     count+=test;depth+=test*hit;
     circle=spin*circle;
   }
   if(count==0.)return 1.;
   float pen=clamp((q.z-depth/max(1.,count))*5.6,.024,.31);
   float s=0.;
   for(int j=0;j<9;j++){
      vec2 pos=q.xy+scale*circle*pen*(.23+.095*float(j));
      s+=smoothstep(q.z-.0015,q.z-.00008,texture(occluders,pos).r);
      circle=spin*circle;
   }
   return s/9.;
 }
`;
export function sun(renderer,parts,u){
 const view=new T.OrthographicCamera(-15,15,70.5,-70.5,.5,176);
 view.position.set(-6.3,74,-46);view.lookAt(0,0,-10);view.updateMatrixWorld();
 u.lightM.value.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse);
 const s=new T.Scene(),mat=new T.ShaderMaterial({
    uniforms:u,vertexShader:parts.box.material.vertexShader,fragmentShader:'void main(){gl_FragColor=vec4(0.);}',side:T.DoubleSide
 });
 for(let [name,node] of Object.entries(parts)){
   if(name==='far')continue;
   let m=new T.Mesh(node.geometry,mat);m.frustumCulled=false;s.add(m);
 }
 const depth=new T.WebGLRenderTarget(768,3072,{depthBuffer:true});
 depth.depthTexture=new T.DepthTexture(768,3072,T.UnsignedIntType);
 renderer.setRenderTarget(depth);renderer.render(s,view);
 u.occluders.value=depth.depthTexture;
 mat.dispose();return depth;
}
