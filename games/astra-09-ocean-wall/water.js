import * as T from './vendor/three-r187.js'
import {material,skyFunctions} from './common.js'

// A polar patch parameterised by arc length. Flat polar coordinates extend
// past the shoreline once the beach erodes and the rolling water encloses it.
function oceanPatch(nx,nr) {
  const pos=[],idx=[]
  for(let j=0;j<=nr;j++){
    for(let i=0;i<nx;i++){
      const a=2*Math.PI*i/nx
      pos.push(Math.cos(a),Math.sin(a),j/nr)
      if(j>0){
        const l=i+j*nx,r=(i+1)%nx+j*nx
        idx.push(l-nx,l,r,r,r-nx,l-nx)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setIndex(idx)
  return g
}
const attributes=`
varying vec3 P,A,B,N;
varying vec2 uvw,flow;
varying float crest,lip;
`
const vertex=attributes+`
void swellBand(in vec2 where,vec2 dir,float amp,float f,float phase,inout vec3 off,inout vec2 slope){
  float p=dot(dir,where)*f-phase*tm;
  float h=sin(p)*amp,s=cos(p)*amp;
  off+=vec3(dir*.56*s,h);
  slope+=dir*f*s;
}
void main(){
  vec2 d=position.xy;
  float k=bend/R;
  float radius=arc/(k+.00086*(1.-bend));
  float s=position.z*radius;
  // Logarithmic LOD when the patch spans kilometres.
  float dense=1.+radius*.36;
  float radial=(pow(dense,position.z)-1.)/.36;
  s=mix(radial,s,smoothstep(.08,.9,bend));
  float w=1.-smoothstep(3.,3.14159,arc);
  float ragged=(.003*sin(21.*atan(d.x,d.y)+1.6*tm)+.0025*sin(47.*atan(d.x,d.y)-tm))*w;
  s*=1.+ragged*smoothstep(.87,1.,position.z)*bend;
  float a=k*s;
  vec3 F=vec3(0.,cos(rise),sin(rise));
  vec3 T=vec3(0.,sin(rise),-cos(rise));
  vec3 X=vec3(1.,0.,0.);
  vec3 D=X*d.x+T*d.y;
  vec3 ortho=-X*d.y+T*d.x;
  float across=k<.0000001?s:sin(a)/k;
  float inward=k<.0000001?0.:2.*sq(sin(a*.5))/k;
  P=D*across+F*inward-vec3(0.,0.,R);
  N=cos(a)*F-sin(a)*D;
  vec3 radialDir=sin(a)*F+cos(a)*D;
  A=d.x*radialDir-d.y*ortho;
  B=d.y*radialDir+d.x*ortho;
  uvw=s*d;
  flow=uvw;
  lip=(arc-a)*R;
  vec3 off=vec3(0.); vec2 slope=vec2(0.);
  vec2 st=uvw;
  st.y+=tm*.58;
  swellBand(st,vec2(.185,.982),.228,.828,-1.63,off,slope);
  swellBand(st,vec2(-.481,.877),.126,1.34,-1.29,off,slope);
  swellBand(st,vec2(.663,.748),.047,2.89,-2.42,off,slope);
  swellBand(st,vec2(-.101,.995),.029,4.84,-2.77,off,slope);
  float depth=smoothstep(-.05,6.,uvw.y+finish*120.);
  float factor=(1.-.48*bend)*(1.-.75*outside)*depth*(1.-smoothstep(2.32,3.09,a));
  // Low-order free-drop modes survive the polar singularity.
  float shell=bend*(.177+.32*outside);
  float mode=(N.x*N.y*2.5*sin(2.*tm)+.35*(3.*N.z*N.z-1.)*cos(tm*1.86)+
   .88*N.x*(N.x*N.x-3.*N.z*N.z)*cos(tm*1.18)+.28*sin(5.*N.z+tm)*sin(N.y*7.-tm));
  P+=factor*(A*off.x+B*off.y+N*off.z)+N*shell*mode;
  crest=off.z*factor;
  N=normalize(N-A*(slope.x*.74*factor)-B*(slope.y*.74*factor));
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}
`
const lens=`
vec3 drop(vec3 p,vec3 eye,vec3 normal,float rad,float sizeFactor) {
  vec3 deep=vec3(.0009,.0104,.024);
  vec3 sc=spaceSun();
  vec3 rd=-eye;
  float mu=sat(dot(normal,eye));
  vec3 enter=refract(rd,normal,1./1.333);
  vec3 exitN=normalize(normal-2.*dot(normal,enter)*enter);
  vec3 through=refract(enter,-exitN,1.333);
  vec3 refl=reflect(rd,normal);
  float thickness=-dot(normal,enter)*2.*rad;
  float f=.021+.979*p5(1.-mu);
  vec3 beer=exp(-vec3(.139,.046,.036)*thickness);
  vec3 back=spaceAt(through);
  vec3 reflection=spaceAt(refl);
  vec3 inverted=spaceAt(normalize(vec3(-normal.xy*1.22,1.)+through*.25));
  vec3 col=deep+beer*(back*1.1+inverted*1.8);
  float focus=length(through-sc);
  float key=length(refl-sc);
  float caustic=exp(-focus*14.)+exp(-key*28.);
  vec3 glow=vec3(1.,.57,.24);
  float phase=dot(normal,normalize(vec3(-.68,.77,-.33)));
  float rim=pow(1.-mu,2.4);
  float b=field(normal.xy*.27+normal.z*.098+tm*.0009);
  float l=caustics(normal.xy*2.55+normal.z*.65,tm*.48);
  float edge=1.-smoothstep(.04,.16,mu);
  col+=vec3(.004,.065,.127)*(.26+.55*b+l*.26)*(.33+phase*.66);
  col+=vec3(.035,.51,.64)*(rim*(.24+b)*(.95+phase*.48)+(.075+l)*power(1.-mu,1.085));
  col+=vec3(.12,.92,1.15)*edge*(.42+l*1.9);
  col=mix(col,reflection*.9+col*.45,f);
  col+=glow*(caustic*3.4+12.*exp(-key*99.)+.46*exp(-sq((focus-.11)*23.)));
  col+=glow*power(phase,32.)*(.23+rim)*(1.+l);
  vec3 beamDir=normalize(cameraPosition);
  vec3 normP=normalize(p);
  vec3 off=normP-beamDir;
  float hot=length(off*vec3(1.,1.85,1.))+abs(b-.49)*.043;
  col+=sizeFactor*glow*(1.4*exp(-hot*22.)+8.*exp(-hot*94.)+.058*exp(-hot*3.));
  col+=sizeFactor*glow*.87*exp(-length(off*vec3(.35,6.,.27))*32.);
  return max(col,0.);
}
`
const fragment=attributes+skyFunctions+lens+`
uniform sampler2D deepImage,deepDepth;
float scatter(vec3 pos,vec3 dir,float radius,float phase){
  // Integrate a cone of in-scattered light through a stratified medium.
  float shade=0., dist=2.4+radius*2.4;
  float jitter=h1(gl_FragCoord.xy)*.23+.37;
  const int NSTEP=7;
  for(int j=0;j<NSTEP;j++){
    float k=(float(j)+jitter)/float(NSTEP);
    float a=k*dist;
    vec3 p=pos+dir*a;
    vec2 plane=vec2((p.x-10.+.13*p.y)/(1.+.054*abs(35.-p.y)),p.z-.13*p.y);
    float s=noise3(plane*vec2(.12,.016)+vec2(tm*.002,-tm*.004)).b;
    shade+=s*s*(1.-k*.68);
  }
  return shade*(.9+phase)*.68;
}
void main(){
  if(uvw.y<-.04-finish*200.) discard;
  vec3 eye=normalize(cameraPosition-P);
  float c=dot(normalize(N),eye);
  float distanceEye=length(cameraPosition-P);
  vec2 x=mix(flow,P.xy+P.z*vec2(.3,.15),smoothstep(.45,1.,bend));
  vec3 oceanTex=normalTex(x*vec2(.009,.015)+vec2(.003,.007)*tm);
  vec3 waves=normalTex(x*vec2(.059,.085)+vec2(-.012,.032)*tm);
  vec3 caps=normalTex(x*vec2(.17,.258)+vec2(.008,.049)*tm+oceanTex.xy*.007);
  vec3 micro=normalTex(x*.56+vec2(.0,.06)*tm);
  vec2 normalDelta=oceanTex.rg*.155+waves.rg*.11+caps.rg*.052+micro.rg*.034;
  vec3 n=normalize(N+A*normalDelta.x+B*normalDelta.y);
  if(outside>.45&&c<0.){
    vec3 distorted=normalize(cross(dFdx(P),dFdy(P)));
    vec3 smoothN=normalize(normalize(P)-.21*N);
    vec2 n2=normalTex(P.xy*.027+P.z*.011+tm*.003).rg;
    vec3 nn=normalize(mix(smoothN,distorted,.15)+vec3(n2*.058+normalDelta*.107,.0));
    gl_FragColor=vec4(drop(P,eye,nn,R,smoothstep(48.11,48.59,tm)),1.);return;
  }
  float mu=abs(dot(n,eye));
  float fresnel=.021+.979*p5(1.-mu);
  float up=smoothstep(.02,.66,rise);
  float facing=sat(dot(normalize(N),eye));
  vec3 reflectDir=reflect(-eye,n);
  float glint=length(reflectDir-sun);
  float f2=1.-smoothstep(70.,480.,distanceEye);
  float medium=(.021+.979*p5(1.-abs(dot(normalize(N),eye))));
  vec3 L=vec3(0.);
  float foam=smoothstep(.225,.49,crest+.059*oceanTex.b+.073*waves.b+micro.b*.049);
  if(up<1.){
    vec3 env=skyAt(vec3(reflectDir.x,max(.0,reflectDir.y),reflectDir.z),1.7);
    L=mix(vec3(.019,.07,.102),env,.22+.53*fresnel);
    L+=vec3(2.7,1.37,.57)*exp(-glint*29.);
    L+=vec3(.12,.115,.091)*power(abs(crest+.2),2.);
    L=mix(L,skyAt(-eye,2.),.48*(1.-f2));
  }
  if(up>0.){
    float exitAngle=length(-eye-sun);
    vec2 current=x*vec2(.017,.012)+vec2(0.,tm*.0028);
    vec3 density0=noise3(current+.017*oceanTex.xy);
    vec3 field1=noise3(current*2.25+vec2(tm*.0026,.006));
  float path=clamp(2.4+(.62-density0.r)*2.97+waves.z*.21+oceanTex.z*.55,1.,3.6);
    float radial=length(P.xy-vec2(1.6,8.))*0.036;
    float top=.8+.36*sin(P.y*.11+.28);
    float trans=exp(-exitAngle*4.77);
    float fog=exp(-exitAngle*2.25);
    float psi=.075+.925*exp(-exitAngle*2.9);
    vec3 absorb=exp(-vec3(2.6,.55,.326)*path*(1.08-.5*trans));
    vec3 body=mix(vec3(.0007,.009,.024),vec3(.012,.19,.188),fog);
    body+=vec3(.002,.025,.032)*top*density0.b;
    float striation=scatter(P,-eye,path,psi);
    vec3 volume=body*((.035+1.59*density0.r*density0.r+.15*field1.g)+.82*striation);
    vec3 sunDisk=vec3(10.,4.3,1.05)*exp(-exitAngle*13.4)+vec3(23.,14.,4.)*exp(-exitAngle*56.);
    volume+=sunDisk*sqrt(absorb)+vec3(1.5,.79,.151)*(trans*trans)*(.65+.8*striation);
    volume+=absorb*vec3(.62,.62,.25)*fog*striation;
    float landward=1.-smoothstep(.0,3.6,max(0.,P.y));
    float rays=pow(noise3(vec2((x.x-.47*x.y-7.)/(30.+abs(34.-x.y))*.34+tm*.002,.22+tm*.0015)).g,2.);
    volume+=vec3(.016,.148,.132)*rays*(.43+fog*1.52)*(.6+density0.b)*(.2+.74*top);
    volume+=vec3(.006,.073,.07)*(oceanTex.z*.39+waves.z*.1+caps.z*.055)*(.32+density0.g);
    float warpLight=length(normalDelta)*.55;
    volume+=vec3(.016,.118,.122)*warpLight*(.57+field1.b);
    vec2 shadowUV=(x.xy+vec2(-.09*tm,tm*.17)+.19*oceanTex.xy)*.013;
    float curl=texture2D(lightmap,shadowUV).r*texture2D(lightmap,-shadowUV.yx*.75).r;
    volume+=vec3(.029,.149,.112)*curl*(.17+fog+.23*bend);
    float shine=pow(sat(.48+.52*dot(n,normalize(vec3(-.8,.4,.5)))),9.);
    volume+=vec3(.012,.067,.076)*shine*.4;
    float window=1.-smoothstep(0.,5.,lip);
    float froth=1.-smoothstep(.03,.68+.51*micro.g,lip);
    if(bend>.02){
      float seal=1.-smoothstep(2.97,3.1415,arc);
      volume+=vec3(.1,.51,.69)*window*window*(.59+waves.g*.34)*seal;
      volume+=vec3(.64,1.35,1.05)*froth*seal;
      float cc=caustics(P.xy+P.z*.29,tm*.54);
      volume+=vec3(.04,.158,.141)*bend*cc;
    }
    vec2 q=gl_FragCoord.xy/size;
    vec2 delta=(normalDelta*.38+oceanTex.xy*.04+vec2(crest*.098,caps.z*.009))*vec2(.022,.031);
    vec2 uv0=clamp(q+delta,.001,.999);
    float dep=depthToEye(texture2D(deepDepth,uv0).r);
    float through=max(dep-1./gl_FragCoord.w,.0);
    vec4 sea=texture2D(deepImage,uv0);
    float activeSea=(1.-smoothstep(37.5,40.9,tm))*smoothstep(15.6,21.79,tm);
    float haze=(.09+.91*exp(-.053*through));
    vec3 creature=volume*(1.-haze*.99)+sea.rgb*exp(-vec3(.076,.023,.012)*through);
    volume=mix(volume,creature,sat(sea.a)*activeSea);
    volume+=vec3(.011,.106,.135)*fresnel*(.11+.52*density0.r);
    float freshet=smoothstep(.48,.9,density0.r+oceanTex.g*.17+caps.b*.043);
    volume+=vec3(.051,.211,.176)*freshet*(.04+.076*noise3(x*.12).r);
    volume+=vec3(.017,.047,.057)*(.094+waves.b*.072)*power(1.-delta.y,7.);
    if(landward>.0&&bend<1.){
      float mist=exp(-abs(P.y)*.86);
      vec3 streak=noise3(flow*vec2(.042,.086)+vec2(tm*.013,tm*.038)+normalDelta*.06);
      float froth=.11+pow(streak.g,2.5);
      volume+=(1.-bend)*mist*(vec3(.116,.34,.29)*froth+vec3(.64,.47,.2)*trans);
      volume+=vec3(.43,.65,.56)*pow(sat(1.-P.y*.99),4.)*froth*(1.-bend)*(1.-finish);
      float d=length(P.xy-vec2(5.6,-10.4))-12.8;
      vec3 bow=exp(-pow(abs((d-vec3(-.26,.02,.31))*2.92),vec3(2.)));
      volume+=bow*vec3(.21,.116,.196)*mist*sat(.47+streak.b)*(1.-finish);
    }
    L=mix(L,volume,smoothstep(.0,1.,up));
  }
  vec3 bubbles=texture2D(lightmap,flow*.25+oceanTex.xy*.012+tm*vec2(.003,.023)).rgb;
  L+=vec3(.35,.57,.65)*foam*(.15+bubbles.g+.47*bubbles.b)*f2*(1.-up*.72);
  gl_FragColor=vec4(max(L,.0),1.);
}
`
export function createSea(u,quality){
  const mesh=new T.Mesh(oceanPatch(quality===0?180:296,quality===0?106:194),material(u,vertex,fragment,{side:T.DoubleSide}))
  mesh.frustumCulled=false
  mesh.renderOrder=-10
  return mesh
}

export function satellites(u,scene){
  const g=new T.SphereGeometry(1.,32,20)
  let st=1236961
  const rng=()=>((st=Math.imul(st,1664525)+1013904223>>>0)/4294967296)
  const mat=material(u,`
    varying vec3 world,N;
    varying float radius;
    void main(){
      float r=length(instanceMatrix[0].xyz);
      vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
      p+=normal*.04*r*sin(p.y*6.+tm*1.45);
      world=p;N=normal;radius=r;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }
  `,skyFunctions+lens+`
    varying vec3 world,N;
    varying float radius;
    void main(){
      vec3 eye=normalize(cameraPosition-world);
      vec3 n=normalize(N);
      vec3 c=drop(world,eye,n,radius,0.);
      vec3 refracted=refract(-eye,n,.75);
      vec3 rd=normalize(refracted+.63*vec3(-n.xy,0.));
      float center=sat(dot(rd,normalize(-world)));
      c+=vec3(.009,.24,.35)*power(center,4.);
      c+=vec3(.96,.61,.32)*power(center,36.);
      c+=vec3(.91,.51,.21)*power(dot(n,normalize(vec3(-.51,.61,-.77))),58.);
      gl_FragColor=vec4(c,1.);
    }
  `)
  const samples=[]
  const n=62,mesh=new T.InstancedMesh(g,mat,n)
  const object=new T.Object3D()
  mesh.frustumCulled=false
  for(let i=0;i<n;i++){
    const az=rng()*Math.PI*2, z=rng()*1.29-.84
    const dir=new T.Vector3(Math.cos(az),Math.sin(az),z).normalize()
    const r=.055+(rng()**4)*.89
    samples.push([dir,r,.94+rng()*4.,rng()*.98])
  }
  scene.add(mesh)
  return t=>{
    mesh.visible=t>48.18
    if(!mesh.visible)return
    samples.forEach(([dir,r,speed,lag],i)=>{
      const dt=Math.max(0,t-48.23-lag)
      object.position.copy(dir).multiplyScalar(14.7+speed*dt)
      object.position.x+=.29*Math.sin(dt*1.4+i)
      const q=Math.sin(dt*4.7+5*i)*.08
      object.scale.set((1.+q)*r,(1.-q)*r,r)
      object.updateMatrix();mesh.setMatrixAt(i,object.matrix)
    })
    mesh.instanceMatrix.needsUpdate=true
  }
}
