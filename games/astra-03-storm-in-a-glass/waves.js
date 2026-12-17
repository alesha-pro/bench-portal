import * as T from "./vendor/three.js";
import {rand,V,sat,tau,common,mesh} from "./core.js";

// Dispersive four-band spectrum. Cache the same coefficients used for hull motion.
const rng=rand(319);
export const spectrum=[],phase=[];
for(let i=0;i<64;i++){
  const band=i<6?0:i<17?1:i<36?2:3;
  const wavelength=i===0?64:i===1?46:[38,19,6.2,2.2][band]*(1+rng()*.88);
  const angle=i===0?.47:i===1?-.34:(rng()-.5)*[1.85,2.2,3.7,5][band];
  const k=tau/wavelength,amp=(i===0?3.9:i===1?1.75:[.96,.34,.088,.024][band]*(.38+.72*rng()));
  spectrum.push(new T.Vector4(k*Math.cos(angle),k*Math.sin(angle),amp,[.86,.74,.64,.49][band]));
  phase.push(new T.Vector2(Math.sqrt(9.81*k)*.93, i===0?(.5*Math.PI+Math.sqrt(9.81*k)*.93*25):rng()*tau));
}
export function height(x,z,t,iter=22){
  let h=0,xx=x,zz=z;
  // Backtrack the horizontal orbital displacement to recover Eulerian height.
  for(let j=0;j<4;j++){
    let dx=0,dz=0;h=0;
    for(let i=0;i<iter;i++){
      const {x:k,y:l,z:a,w:s}=spectrum[i], theta=xx*k+zz*l-phase[i].x*t+phase[i].y;
      h+=a*Math.sin(theta);
      const q=a*Math.cos(theta)*s/Math.sqrt(k*k+l*l);dx+=q*k;dz+=q*l;
    }
    xx=x-dx;zz=z-dz;
  }
  return h;
}
export function oceanGrid(n,r=760){
  // Vertices cluster on the hull and camera corridor, then run to the horizon.
  const g=new T.PlaneGeometry(2,2,n,n),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=-p.getY(i),d=Math.max(Math.abs(x),Math.abs(z));
    const scale=43+46*d*d+(r-89)*Math.pow(d,8);
    p.setXYZ(i,x*scale,0,z*scale);
  }
  return g;
}
export function ocean(scene,u,quality){
  const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...u,waves:{value:spectrum},speeds:{value:phase}},vertexShader:`
    uniform vec4 waves[64];
    uniform vec2 speeds[64];
    uniform float t,inner;
    varying vec3 norm,world;
    varying float convergence;
    void main(){
      vec3 p=position;vec2 xz=p.xz;
      vec2 grad=vec2(0.); vec3 J=vec3(1.,1.,0.);
      float rho=length(xz);
      for(int i=0;i<64;i++){
        vec4 w=waves[i]; vec2 s=speeds[i],d=normalize(w.xy);
        float a=dot(w.xy,xz)-t*s.x+s.y;
        float amp=w.z;
        float f=sin(a)*amp,h=cos(a)*amp;
        p.y+=f;p.xz+=d*w.w*h; grad+=h*w.xy;
        J-=w.w*f*vec3(d.x*w.x,d.y*w.y,d.x*w.y);
      }
      float radius=mix(159.,680.,inner), nearWall=smoothstep(radius-12.,radius,rho);
      p.y+=nearWall*(3.1+sin(1.5*t+atan(p.x,p.z)*11.)*3.2+sin(rho*1.2+t*2.)*2.);
      norm=normalize(vec3(-grad.x,max(.33,J.x*J.y-J.z*J.z),-grad.y));
      convergence=1.-(J.x*J.y-J.z*J.z)+nearWall*.56;
      world=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,fragmentShader:common+`
    varying vec3 norm,world;
    varying float convergence;
    uniform vec3 beamPos,beamDir;
    uniform sampler2D skymap;
    uniform vec2 res;
    void main(){
      vec3 V=normalize(cameraPosition-world); float d=distance(world,cameraPosition);
      vec2 p=world.xz;
      if(length(p)>mix(160.,700.,inner))discard;
      vec4 n0=texture2D(noiseMap,p*vec2(.038,.034)-vec2(.029,.003)*t);
      vec4 n1=texture2D(noiseMap,p.yx*vec2(.012,.014)-vec2(.003,.014)*t);
      vec4 n2=texture2D(noiseMap,p*vec2(.092,.12)-vec2(.073,.005)*t);
      vec2 perturb=(n0.rg+n1.gb-1.)*.47+(n2.gb-.5)*.36;
      // Short-lived concentric impact rings in the rain layer.
      vec2 droplet=p*1.39;
      vec2 cell=floor(droplet);
      float age=fract(t*1.71+hash(cell)*13.46);
      vec2 offset=fract(droplet)-.5+.23*(vec2(hash(cell+8.1),hash(cell+3.37))-.5);
      float diameter=length(offset);
      float ringlet=exp(-abs(diameter-age*.37)*54.)*(1.-age);
      perturb+=offset/max(.01,diameter)*ringlet*.24*(1.-smoothstep(11.,54.,d));
      vec3 N=normalize(normalize(norm)+vec3(perturb.x,0.,perturb.y));
      vec3 R=reflect(-V,N);
      vec3 L=normalize(vec3(-.52,.3,-.78));
      float ndv=sat(dot(N,V)),nl=sat(dot(L,N));
      float F=.025+.975*pow(1.-ndv,4.);
      vec4 foamFine=texture2D(noiseMap,p*vec2(.137,.206)+vec2(-.12,.02)*t+n1.r*.04);
      float crack=n2.b*.31+n0.g*.34+n1.g*.24+foamFine.b*.11;
      float froth=smoothstep(.49,.95,convergence+crack*.62-.17);
      froth+=smoothstep(.63,.79,crack)*sat(convergence*1.2+.28)*.65;
      float crest=smoothstep(-1.,5.,world.y)*smoothstep(-.1,.58,convergence);
      vec2 skyUV=gl_FragCoord.xy/res;
      skyUV.y=clamp(.6+.42*R.y+.05*N.x,.48,.995);
      skyUV.x+=.26*N.x;
      vec3 sky=texture2D(skymap,skyUV).rgb;
      vec3 through=vec3(.001,.017,.032)*(.46+nl*.5)+vec3(.004,.164,.143)*crest*(.13+pow(1.-ndv,1.4)*.61+.2*nl);
      vec3 c=mix(through,sky,F*.85+.04);
      c+=vec3(.42,.65,.73)*pow(sat(dot(L,R)),44.)*(.4+flash*1.6);
      vec3 diff=world-beamPos;
      float wet=sat((dot(normalize(diff),beamDir)-.95)*25.);
      c+=vec3(.62,.38,.12)*wet*(.07+pow(sat(dot(-normalize(diff),R)),15.))*(.8+2.*n0.b)*sat(1.-length(diff)/48.);
      vec3 wheelhouse=beamPos+vec3(-2.41,-1.16,1.31)-world;
      float lampSpec=pow(sat(dot(normalize(wheelhouse),R)),12.)*exp(-.096*length(wheelhouse));
      c+=vec3(.44,.166,.037)*lampSpec*(.084+.78*crack);
      vec2 wake=vec2(p.x*.105,(p.y-.21*p.x)*.39);
      float around=1.-smoothstep(.04,.44,abs(length(wake)-1.11));
      froth+=around*smoothstep(.22,.67,crack)*.71;
      c*=.36+.64*smoothstep(.8,1.37,length(wake));
      c=mix(c,vec3(.38,.53,.56)*(.4+nl*.57+flash*.36)*(crack+.31+foamFine.a*.47),sat(froth));
      c+=vec3(.003,.012,.019)*flash;
      c=mix(c,vec3(.074,.127,.153)*(1.+flash*.51),1.-exp(-.0045*d));
      vec3 deep=vec3(.0005,.021,.071)+vec3(.003,.046,.09)*(1.-sat(-dot(N,V)));
      deep+=vec3(.006,.091,.159)*smoothstep(.46,.74,crack+.18*convergence);
      deep=mix(deep,vec3(.001,.023,.066),smoothstep(36.,122.,d));
      c=mix(c,deep*(1.+.7*flash),sub);
      gl_FragColor=vec4(c,1.);
    }`});
  const surface=mesh(oceanGrid(quality===2?384:quality===1?262:146),m,scene);surface.frustumCulled=false;
  return surface
}
