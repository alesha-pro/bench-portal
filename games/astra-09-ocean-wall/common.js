import * as T from './vendor/three-r187.js'
export const common=`
  uniform float tm, rise, bend, arc, finish, outside, ql, exposure;
  uniform vec2 size;
  uniform vec3 sun;
  uniform sampler2D dawn, swell, lightmap, density, grains, stars;
  uniform mat4 rayMatrix, vp;
  const float PI=3.14159265359;
  const float R=16.;
  const vec3 UP=vec3(0.,1.,0.);
  float sat(float x){return clamp(x,0.,1.);}
  float sq(float x){return x*x;}
  float p5(float x){return x*x*x*x*x;}
  float power(float a,float b){return pow(max(0.,a),b);}
  float h1(vec2 x){
    vec3 p=fract(x.xyx*vec3(.1031,.103,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  vec2 screen(vec3 x){vec4 v=vp*vec4(x,1.);return .5+.5*v.xy/v.w;}
  vec3 ray(vec2 q){return normalize((rayMatrix*vec4(q*2.-1.,1.,1.)).xyz);}
  vec3 noise3(vec2 x){return texture2D(density,x).rgb;}
  float field(vec2 x){return texture2D(density,x).r;}
  vec3 normalTex(vec2 x){return texture2D(swell,x).rgb*2.-1.;}
  float caustics(vec2 p,float t){
    vec2 w=normalTex(p*.12+t*vec2(.005,.002)).rg*.028;
    float a=texture2D(lightmap,p*.155+w+vec2(.006,-.009)*t).r;
    float b=texture2D(lightmap,vec2(p.y,-p.x)*.163-w-vec2(.008,.004)*t).r;
    return max(a,b)*.24+a*b*2.4;
  }
  float depthToEye(float z){return .035*5000./(5000.-z*(5000.-.035));}
`
export const skyFunctions=`
  // Exponential height atmosphere over linear HDR cloud radiance.
  vec3 skyAt(vec3 d,float lod){
    float a=atan(sun.x*d.z-d.x*sun.z,d.x*sun.x+d.z*sun.z);
    float e=abs(d.y);
    float portal=smoothstep(37.9,39.55,tm);
    float cloudAngle=mix(a,sin(a*.5)*1.25,portal);
    vec2 q=vec2(.648+cloudAngle*.15915494+tm*.00012,.015+asin(min(e,1.))*.605);
    vec3 cloud=.5*(exp2(5.*textureLod(dawn,q,lod).rgb)-1.);
    vec3 albedo=vec3(.128,.148,.218)*pow(cloud,vec3(1.42,1.45,1.5));
    float dist=length(sun-d);
    vec3 haze=vec3(1.,.456,.222)*exp(-dist*1.26)+vec3(.135,.109,.17);
    vec3 tr=exp(-vec3(.14,.19,.28)/(e*8.+.6));
    vec3 L=albedo*tr+haze*(1.-tr);
    L+=vec3(2.13,.79,.24)*exp(-dist*11.)+vec3(.93,.46,.27)*exp(-dist*36.);
    L+=vec3(9.,6.1,2.4)*(1.-smoothstep(.021,.024+lod*.004,dist))/(1.+lod*lod*.31);
    if(portal>.0&&d.y<.0){
      vec2 reflection=d.xz/max(.002,-d.y);
      vec3 n=normalTex(reflection*.045-tm*.002);
      float col=exp(-abs(d.x-sun.x)*6.-e*3.2);
      vec3 distant=mix(vec3(.089,.061,.091),vec3(.49,.226,.11),col)+n.g*.037+n.b*.032;
      L=mix(L,distant,smoothstep(0.,.21,-d.y)*portal);
    }
    return L;
  }
  vec3 spaceSun(){return normalize(vec3(-.35,.121,1.));}
  vec3 spaceAt(vec3 d){
    vec2 st=vec2(.507+atan(d.x,d.z)*.15915494,.53+asin(clamp(d.y,-1.,1.))*.31830989);
    vec3 sky=textureLod(stars,st,.18).rgb;
    vec3 light=(d-spaceSun());
    float x=length(light);
    vec3 glow=vec3(1.,.543,.208)*(.023/(.01+125.*x*x)+.081*exp(-5.*x));
    glow+=vec3(12.,7.,3.)*exp(-x*183.)+vec3(11.,10.,8.)*(1.-smoothstep(.007,.009,x));
    glow+=vec3(.7,.4,.15)*exp(-abs(light.y)*530.-abs(light.x)*5.)*step(.5,d.z);
    return pow(sky,vec3(3.5))*2.33+vec3(.0004,.0013,.003)+glow;
  }
`
export const quadVertex=`
  varying vec2 st;
  void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
`
export const background=`
  varying vec2 st;
  void main(){
    vec3 dir=ray(st),l;
    if(outside>=1.)l=spaceAt(dir);
    else{
      l=skyAt(dir,0.);
      if(outside>0.)l=mix(l,spaceAt(dir),outside);
    }
    gl_FragColor=vec4(l,1.);
  }
`
export const skyVertex=quadVertex.replace('position.xy,0.,1.','position.xy,1.,1.')
export function material(u,v,f,o={}){return new T.ShaderMaterial({uniforms:u,vertexShader:common+v,fragmentShader:common+f,...o})}
export function screenPass(mat){
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),mat)
  mesh.frustumCulled=false
  return mesh
}
export function uniformSet(obj){
  return Object.fromEntries(Object.entries(obj).map(([k,value])=>[k,{value}]))
}
export async function textures(){
  const load=new T.TextureLoader().setCrossOrigin('anonymous')
  const data=await Promise.all(['dawn.jpg','swell.png','light.png','density.png','sand.jpg','galaxy.png'].map(async (url)=>{
    const tex=await load.loadAsync('./assets/'+url)
    tex.wrapS=T.RepeatWrapping;tex.wrapT=url==='dawn.jpg'?T.ClampToEdgeWrapping:T.RepeatWrapping
    tex.anisotropy=url==='sand.jpg'?2:1
    return tex
  }))
  return Object.fromEntries(['dawn','swell','lightmap','density','grains','stars'].map((name,i)=>[name,data[i]]))
}
