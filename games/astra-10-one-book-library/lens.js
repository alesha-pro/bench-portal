import {T, U, V, TAU,PI, filmTime, screenVS, mesh,ease} from './common.js';

// r187 uses a shadow-comparison texture, not a raw sampler. Ultra finds
// blocker depth with a small binary search in the hardware depth comparisons,
// then integrates a disk whose radius depends on the receiver / blocker gap.
function contactShadows(){
 const code=T.ShaderChunk.shadowmap_pars_fragment;
 if(code.includes('float penumbra=clamp(.939+52.'))return;
 const entry=code.indexOf('float getShadow( sampler2DShadow');
 const from=code.indexOf('vec2 texelSize = vec2( 1.0 ) / shadowMapSize;',entry);
 const endToken=') * 0.2;',to=code.indexOf(endToken,from);
 if(entry<0||from<0||to<0)throw new Error('Ultra: incompatible shadow shader. Use the bundled three.js r187.');
 const pcss=`
    vec2 texel=1./shadowMapSize;
    float phi=interleavedGradientNoise(gl_FragCoord.xy)*PI2;
    vec3 dx=dFdx(shadowCoord.xyz);
    vec3 dy=dFdy(shadowCoord.xyz);
    float det=dx.x*dy.y-dx.y*dy.x;
    vec2 slope=vec2(0.);
    if(abs(det)>.00000000001){
      slope=vec2(dx.z*dy.y-dx.y*dy.z,dx.x*dy.z-dx.z*dy.x)/det;
    }
    float blocked=0., spread=0.;
    for(int k=0;k<7;k++){
      vec2 delta=vogelDiskSample(k,7,phi)*texel*(shadowRadius*2.517);
      vec2 tc=shadowCoord.xy+delta;
      float receiver=shadowCoord.z+clamp(dot(delta,slope),-.006,.006);
      float coverage=1.-texture(shadowMap,vec3(tc,receiver));
      if(coverage>.0625){
        float lo=max(0.,receiver-.193),hi=receiver;
        for(int j=0;j<5;j++){
          float mid=(lo+hi)*.5;
          if(texture(shadowMap,vec3(tc,mid))>.5)lo=mid;
          else hi=mid;
        }
        spread+=coverage*max(0.,receiver-.5*(lo+hi));
        blocked+=coverage;
      }
    }
    float gap=spread/max(.0001,blocked);
    float penumbra=clamp(.939+52.*gap/max(.165,shadowCoord.z-gap),1.07,13.2);
    shadow=0.;
    for(int k=0;k<14;k++){
      vec2 delta=vogelDiskSample(k,14,phi+.323)*texel*penumbra;
      float depth=shadowCoord.z+clamp(dot(delta,slope),-.006,.006);
      shadow+=texture(shadowMap,vec3(shadowCoord.xy+delta,depth));
    }
    shadow/=14.;
 `;
 T.ShaderChunk.shadowmap_pars_fragment=code.slice(0,from)+pcss+code.slice(to+endToken.length);
}

export function environment(renderer,q) {
 if(q==='ultra')contactShadows();
 const width=q==='low'?256:512,h=width/2;
 const data=new Float32Array(width*h*4);
 for(let j=0;j<h;j++)for(let i=0;i<width;i++){
   const v=(j/h-.5)*PI,u=(i/width-.5)*TAU;
   const x=Math.cos(u)*Math.cos(v),y=Math.sin(v),z=Math.sin(u)*Math.cos(v);
   const key=Math.pow(Math.max(0,-.758*x+.626*y-.186*z),107)*9;
   const lamp=Math.pow(Math.max(0,-.963*x+.221*y+.153*z),490)*27;
   const rim=Math.pow(Math.max(0,.482*x+.59*y-.652*z),68)*4.1;
   const bounce=.037+.083*Math.max(0,y)+.038*Math.cos(u*7)**8;
   const bars=(Math.cos(37*u)>.64&&y>.07&&y<.63&&x>.6&&z<.3)?.327:0;
   data.set([bounce+key+lamp+.31*rim+.72*bars,bounce*.67+.531*key+.412*lamp+.74*rim+.94*bars,bounce*.46+.224*key+.107*lamp+rim+bars,1],4*(j*width+i));
 }
 const t=new T.DataTexture(data,width,h,T.RGBAFormat,T.FloatType);t.mapping=T.EquirectangularReflectionMapping;t.needsUpdate=true;
 const gen=new T.PMREMGenerator(renderer),env=gen.fromEquirectangular(t);
 gen.dispose();t.dispose();return env;
}
const bloomFS=`
 varying vec2 vUv;
 uniform sampler2D hdr;
 uniform vec2 pixel;
 void main(){
   vec3 s=texture2D(hdr,vUv).rgb;
   s+=texture2D(hdr,vUv+pixel*vec2(1.,1.)).rgb+texture2D(hdr,vUv+pixel*vec2(-1.,1.)).rgb;
   s+=texture2D(hdr,vUv+pixel*vec2(1.,-1.)).rgb+texture2D(hdr,vUv-pixel).rgb;
   s*=.2;
   float l=dot(s,vec3(.29,.59,.12));
   vec3 bloom=s*max(0.,l-.78)/(.028+l);
   gl_FragColor=vec4(min(bloom,vec3(5.)),1.);
 }
`;
// Half-height frustum reconstruction. Integrate independent shafts along each eye ray,
// stopping at the same depth used for the lens and contact term.
const volumeFS=`
 varying vec2 vUv;
 uniform sampler2D depthTexture;
 uniform vec2 nearFar;
 uniform mat3 cameraBasis;
 uniform vec3 archiveEye;
 uniform float halfTan,uT;
 float beam(vec3 p){
    float level=clamp(floor((10.392-p.z)/20.784),0.,2.);
    vec3 local=vec3(p.x,p.y,p.z+20.784*level);
    if(level>1.5)local.xy=vec2(-p.y,p.x);
    else if(level>.5)local.xy=vec2(p.y,-p.x);
    float h=local.y;
    vec2 d=local.xz+vec2(.421*h,-.175*h)-vec2(-2.317,1.612);
    float fall=max(0.,1.-dot(d,d)*.059);
    float strips=abs(sin(2.443*d.x+.121*d.y+.013*uT));
    float mask=.72+.281*smoothstep(.1,.59,strips);
    float secondary=max(0.,1.-dot(d-vec2(6.38,-4.756),d-vec2(6.38,-4.756))*.097);
    float atrium=(fall*fall*mask+secondary*secondary*.68)*(.591+.891*smoothstep(-5.,7.36,h));
    float shaft=1.-smoothstep(.43,6.732,length(p.xy));
    shaft*=.535+.465*pow(max(0.,sin(p.x*3.11+p.y*1.752)),3.);
    return mix(atrium,shaft,1.-smoothstep(-67.,-56.,p.z));
 }
 void main(){
    float z=texture2D(depthTexture,vUv).x;
    float reach=min(26.,nearFar.x*nearFar.y/((nearFar.y-z*(nearFar.y-nearFar.x))*.135));
    vec3 direction=cameraBasis*vec3((vUv-.5)*vec2(3.555556,2.)*halfTan,-1.);
    float weight=0.;
    float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.0671,.005837))));
    for(int i=0;i<13;i++){
       float u=(float(i)+dither)/13.;
       vec3 pt=archiveEye+direction*reach*u;
       weight+=beam(pt)*(.969-.4*u);
    }
    vec3 c=vec3(.013,.056,.081)*weight*reach*(1./92.);
    float spine=smoothstep(34.,40.,uT);
    vec3 toWell=normalize(vec3(0.,0.,-140.)-archiveEye);
    float axis=max(0.,dot(normalize(direction),toWell));
    c+=vec3(.019,.053,.067)*spine*smoothstep(13.,24.,reach)*(pow(axis,36.)+.66*pow(axis,216.));
    gl_FragColor=vec4(c,1.);
 }
`;
const finalFS=`
 varying vec2 vUv;
 uniform sampler2D hdr,depthTexture,glow,airlight;
 uniform vec2 nearFar,res,candle;
 uniform mat4 toShutterOpen;
 uniform float focalPlane,fstop,shutter,uT,fade,inside;
 float zDist(vec2 uv){
    float d=texture2D(depthTexture,uv).x;
    return nearFar.x*nearFar.y/(nearFar.y-d*(nearFar.y-nearFar.x));
 }
 float grain(vec2 p){
   vec3 p3=fract(vec3(p.xyx)*.1031);
   p3+=dot(p3,p3.yzx+33.33);
   return fract((p3.x+p3.y)*p3.z);
 }
 vec3 aces(vec3 x){
   return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);
 }
 vec3 srgb(vec3 v){
   return max(vec3(0.),mix(12.92*v,1.055*pow(max(vec3(.0001),v),vec3(1./2.4))-.055,step(vec3(.0031308),v)));
 }
 void main(){
   vec2 v=vUv,px=1./res;
   vec2 off=v-.5;
   float radius=dot(off,off);
   v+=off*radius*.009;
   vec2 rel=(v-candle)*vec2(1.7778,1.);
   float hot=(1.-smoothstep(.003,.079,abs(rel.x)))*smoothstep(-.02,.02,rel.y)*(1.-smoothstep(.025,.231,rel.y));
   v.x+=hot*.00253*sin(rel.y*141.+uT*11.42)*cos(rel.y*72.-uT*7.693);
   float raw=zDist(v),d=max(.0001,raw);
   float coc=clamp(abs(1.-focalPlane/d)*fstop,0.,1.);
   vec2 ab=off*radius*.0025;
   float stepPx=.014*coc;
   vec4 earlier=toShutterOpen*vec4(v*2.-1.,2.*texture2D(depthTexture,v).r-1.,1.);
   vec2 motion=clamp((earlier.xy/max(earlier.w,.001)-v*2.+1.)*.455,vec2(-.014),vec2(.014));
   motion+=shutter*off*.23;
   vec3 c=texture2D(hdr,v).rgb;
   c.r=texture2D(hdr,v+ab).r;c.b=texture2D(hdr,v-ab).b;
   float g=grain(gl_FragCoord.xy+floor(uT*30.)*.437);
   float ao=0.;
   mat2 rot=mat2(-.737369,.67549,-.67549,-.737369);
   vec2 radial=vec2(cos(g*6.283),sin(g*6.283));
   float n=1.;
   #ifdef FAST
    const int taps=7;
   #else
    const int taps=17;
   #endif
   for(int i=0;i<taps;i++){
     float m=(float(i)+.5)/float(taps);
     float r=sqrt(m);
     vec2 dd=radial*r*vec2(.5625,1.);
     vec2 sampleP=v+stepPx*dd+motion*(m-.5);
     vec3 sampleColor=texture2D(hdr,sampleP).rgb;
     float wb=clamp(1.+max(max(sampleColor.r,sampleColor.g),sampleColor.b)*.193,1.,2.1);
     c+=sampleColor*wb;
     n+=wb;
     #ifdef FAST
       float sd=zDist(v+dd*.015);
     #else
       float sd=zDist(v+dd*.021);
     #endif
     float contact=(d-sd)/d;
     ao+=smoothstep(.0021,.014,contact)*(1.-smoothstep(.027,.121,contact));
     radial=rot*radial;
   }
   c/=n;
   c*=1.-.746*ao/float(taps);
   c+=inside*texture2D(airlight,v).rgb;
   vec3 b=textureLod(glow,v,.84).rgb*.39+textureLod(glow,v,2.38).rgb*.42+textureLod(glow,v,4.02).rgb*.51;
   vec3 anam=vec3(0.);
   for(int i=-3;i<=3;i++)anam+=textureLod(glow,v+vec2(float(i)*.026,0.),1.34).rgb*(.026-.005*abs(float(i)));
   c=c+b*.327+anam*vec3(.65,.726,.865);
   c*=mix(1.013,1.08,inside);
   c*=1.-smoothstep(.022,.569,radius)*.818;
   c=max(vec3(0.),c);
   c=aces(c);
   c=c*vec3(1.018,.997,.974)+vec3(.001,.0038,.0052)*(1.-clamp(3.*c.r,0.,1.));
   float l=dot(c,vec3(.25,.664,.086));c=mix(vec3(l),c,.917);
   c=srgb(c);
   c+=.024*(g-.5)+vec3(.0016,.0027,.0032);
   gl_FragColor=vec4(c*fade,1.);
 }
`;
export function lens(renderer,quality){
 const viewport=new T.Vector2(),pixel=new T.Vector2();
 const hdrT=()=>new T.WebGLRenderTarget(16,9,{type:T.HalfFloatType,depthBuffer:true});
 const sceneBuffer=hdrT(),portal=hdrT(),smooth=hdrT();
 sceneBuffer.depthTexture=new T.DepthTexture(16,9,T.UnsignedIntType);
 const halation=new T.WebGLRenderTarget(4,3,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
 const smaa=quality==='low'?null:new T.SMAAPass();
 const nearFar=new T.Vector2();
 const rays=new T.WebGLRenderTarget(16,9,{type:T.HalfFloatType,depthBuffer:false});
 const volumeUniforms={depthTexture:U(sceneBuffer.depthTexture),nearFar:U(nearFar),cameraBasis:U(new T.Matrix3()),archiveEye:U(V()),halfTan:U(1),uT:filmTime};
 const volumetric=new T.ShaderMaterial({vertexShader:screenVS,fragmentShader:volumeFS,uniforms:volumeUniforms,depthTest:false,depthWrite:false});
 const pre=new T.ShaderMaterial({vertexShader:screenVS,fragmentShader:bloomFS,uniforms:{hdr:U(sceneBuffer.texture),pixel:U(pixel)},depthTest:false,depthWrite:false});
 const uniforms={hdr:U(sceneBuffer.texture),depthTexture:U(sceneBuffer.depthTexture),glow:U(halation.texture),uT:filmTime,
    res:U(viewport),nearFar:U(nearFar),focalPlane:U(.56),fstop:U(1),fade:U(1),shutter:U(0),inside:U(0),airlight:U(rays.texture),candle:U(new T.Vector2(-5,-5)),toShutterOpen:U(new T.Matrix4())};
 const post=new T.ShaderMaterial({vertexShader:screenVS,fragmentShader:finalFS,defines:quality==='low'?{FAST:1}:{},uniforms,depthTest:false,depthWrite:false});
 const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const panel=mesh(screen,new T.PlaneGeometry(2,2),post);panel.frustumCulled=false;
 function resize(w,h){
   const factor=quality==='ultra'?1.41421:1;
   w=Math.round(w*factor);h=Math.round(h*factor);viewport.set(w,h);pixel.set(1/w,1/h);
   sceneBuffer.setSize(w,h);smooth.setSize(w,h);portal.setSize(w,h);
   halation.setSize(Math.round(w*.25),Math.round(h*.25));
   rays.setSize(Math.round(w*.293),Math.round(h*.293));
   smaa?.setSize(w,h);
 }
 function render(scene,cam,state,t,fast,earlier){
   const aa=smaa&&!fast;
   nearFar.set(cam.near,cam.far);
   uniforms.toShutterOpen.value.copy(earlier.projectionMatrix).multiply(earlier.matrixWorldInverse).multiply(cam.matrixWorld).multiply(cam.projectionMatrixInverse);
   uniforms.focalPlane.value=state.focus;
   uniforms.fstop.value=state.aperture*(1-ease(40.5,42.73,t)+ease(43.1,44.58,t));
   uniforms.fade.value=state.fade;
   uniforms.inside.value=ease(15.4,18.6,t)*(1-ease(41.47,42.748,t));
   const projected=V(-2.478,1.984,-1.255).project(cam);
   uniforms.candle.value.set(.5+.5*projected.x,.5+.5*projected.y);
   if(t>15.3&&t<48.1)uniforms.candle.value.set(-10,-10);
   uniforms.shutter.value=.0011+.0045*ease(2.13,3.6,t)*(1-ease(3.82,5.35,t))+.0023*ease(14.44,18.6,t)*(1-ease(42.41,43.26,t))+.0071*ease(43,44.13,t)*(1-ease(46,50,t));
   renderer.setRenderTarget(sceneBuffer);renderer.render(scene,cam);
   if(uniforms.inside.value>.00001){
     volumeUniforms.cameraBasis.value.setFromMatrix4(cam.matrixWorld);
     volumeUniforms.halfTan.value=Math.tan(cam.fov*PI/360);
     volumeUniforms.archiveEye.value.copy(cam.position).sub(V(0,1.64,-10.392305*.135)).multiplyScalar(1/.135);
     renderer.setRenderTarget(rays);panel.material=volumetric;renderer.render(screen,ortho);
   }
   if(aa)smaa.render(renderer,smooth,sceneBuffer);
   uniforms.hdr.value=aa?smooth.texture:sceneBuffer.texture;
   renderer.setRenderTarget(halation);panel.material=pre;renderer.render(screen,ortho);
   renderer.setRenderTarget(null);panel.material=post;renderer.render(screen,ortho);
 }
 const ready=smaa?Promise.all([smaa._areaTexture.image.decode(),smaa._searchTexture.image.decode()]):Promise.resolve();
 return {render,resize,ready,viewport,portal,inputs:{color:U(portal.texture),size:U(viewport)}};
}
