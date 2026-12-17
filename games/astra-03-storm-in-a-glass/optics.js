import * as T from "./vendor/three.js";
import {V,common,canvasTex,rand,tau} from "./core.js";

export function printedVinyl(){
  // Faded rotary print, imperfectly registered ink and exposed warp threads.
  return canvasTex(2048,2048,(c,w)=>{
    const r=rand(7154);
    c.fillStyle='#bca579';c.fillRect(0,0,w,w);
    function leaf(x,y,k,rot){
      c.save();c.translate(x,y);c.scale(k,k);c.rotate(rot);
      c.fillStyle=r()<.55?'#516245':'#6a6844';
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-8,-25,26,-60,19,-75);c.bezierCurveTo(71,-44,35,-11,0,0);c.fill();
      c.strokeStyle='#af9764';c.lineWidth=2;c.beginPath();c.moveTo(1,0);c.quadraticCurveTo(23,-36,21,-69);c.stroke();
      for(let n=0;n<5;n++){c.beginPath();c.moveTo(n*3+7,-8-10*n);c.lineTo(32+n,-19-10*n);c.stroke()}
      c.restore()
    }
    function flower(x,y,k,light){
      c.save();c.translate(x,y);c.scale(k,k);c.rotate(r()*3);
      const n=light?10:7;
      for(let i=0;i<n;i++){
        c.rotate(tau/n);
        c.fillStyle=light?'#d3c399':i%2?'#903b29':'#9d4433';
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-29,-32,-19,-56,-4,-47);c.bezierCurveTo(19,-57,21,-26,0,0);c.fill();
        c.fillStyle=light?'#e3dec3':'#c06341';c.beginPath();c.ellipse(-7,-32,3.5,11,-.12,0,tau);c.fill();
        c.fillStyle=light?'#977844':'#74271d';c.beginPath();c.ellipse(1,-16,1.42,9,.22,0,tau);c.fill()
      }
      c.fillStyle='#ca8d35';c.beginPath();c.arc(0,0,13,0,tau);c.fill();
      for(let i=0;i<19;i++){c.fillStyle='#6d4420';c.beginPath();c.arc((r()-.5)*17,(r()-.5)*17,1.58,0,tau);c.fill()}
      c.restore()
    }
    for(let row=-1;row<6;row++)for(let col=-1;col<6;col++){
      const a=w/5,x=(col+.5*(row%2)+.19)*a,y=(row+.46)*a;
      c.save();c.translate(x,y);c.rotate((row+col)*1.29);
      c.strokeStyle='#7e764f';c.lineWidth=3;
      c.beginPath();c.moveTo(-147,39);c.bezierCurveTo(-104,78,6,12,65,-57);c.bezierCurveTo(110,-95,160,-83,132,-135);c.stroke();
      for(let k=0;k<7;k++){
        let tx=k*32-104,ty=34-k*19;
        leaf(tx,ty,.63+r()*.36,k%2?-1.25:2.03)
      }
      flower(-19,6,1.35,false);flower(50,-43,.89,true);flower(68,11,.66,false);flower(-86,48,.67,true);
      flower(-127,-101,.61,true);flower(163,109,.4,false);
      c.restore()
    }
    for(let i=0;i<w;i+=3){
      c.fillStyle="#53281521";c.fillRect(0,i,w,1);c.fillRect(i,0,1,w);
      c.fillStyle="#f6e8d422";c.fillRect(0,i+1,w,1)
    }
    for(let i=0;i<70000;i++){c.fillStyle=i%2?"#5945372e":"#f0dbb834";c.fillRect(r()*w,r()*w,1+r()*4,1.4)}
  },true)
}

export function vinylMaterial(u){
  const tex=printedVinyl();tex.repeat.set(5.06,4.05);tex.anisotropy=4;
  const m=new T.MeshStandardMaterial({map:tex,color:0xcbb58e,roughness:.358,metalness:.06,envMapIntensity:.34});
  m.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,u);
    shader.vertexShader='varying vec3 worldP;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nworldP=(modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader='varying vec3 worldP;\n'+common+'\nuniform float lift;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec4 grain=texture2D(noiseMap,worldP.xz*.39);
      vec4 grit=texture2D(noiseMap,worldP.zx*1.73);
      normal=normalize(normal+vec3((grain.gb-.5)*.09+(grit.gb-.5)*.12,0.));
      roughnessFactor=clamp(.19+.14*grain.g+.23*grit.a,.21,.7);
    `).replace('#include <opaque_fragment>',`
      vec2 p=worldP.xz;
      float off=length(p);
      float d=length(p-vec2(0.,.035)),angle=atan(p.y,p.x);
      float shadow=1.-.88*(1.-smoothstep(.708,.83+1.15*lift,d))*(1.-smoothstep(.0,.143,lift));
      shadow*=1.-.52*(1.-smoothstep(.49,1.24,length((p-vec2(-.86,.55))*vec2(.67,.83))))*(1.-lift);
      shadow*=.27+.73*smoothstep(.65,1.55,length(p+vec2(2.7,-.12)));
      vec2 spo=p-vec2(1.62,.35);
      vec2 rot=vec2(.704*spo.x+.71*spo.y,-.71*spo.x+.704*spo.y);
      shadow*=.28+.72*smoothstep(.16,.53,length(rot*vec2(.68,1.)));
      shadow*=.37+.63*smoothstep(.018,.177,length(vec2(max(0.,abs(rot.x-1.09)-.93),rot.y)));
      float rip=texture2D(noiseMap,p*.085+vec2(.034*t,0.)).r;
      float beam=cos((angle+.09*rip)*16.+.31*sin(angle*8.0)+.17*sin(3.42*t+angle*3.));
      float ray=pow(.5+.5*beam,6.);
      float hoop=exp(-abs(d-.833-.033*(rip-.5))*42.);
      float refracted=sin(angle*33.+3.*rip+sin(angle*16.+t*2.)+5.*d)*.5+.5;
      float focus=exp(-abs(d-1.10-.128*cos(angle*16.+rip)-.157*rip)*33.);
      float glints=(.11+.81*ray+.45*pow(refracted,6.))*exp(-max(0.,off-.74)*2.28);
      vec3 caustic=vec3(.065,.59,.94)*(.37+1.2*flash)*(glints+hoop*.62+focus*.28)*smoothstep(.684,.78,d)*(.67+.55*grain.g);
      outgoingLight=outgoingLight*shadow+caustic*(1.-smoothstep(.0,.28,lift));
      outgoingLight*=.51+.45*exp(-off*.55);
      #include <opaque_fragment>
    `);
  };
  return m;
}

export const glassFS=common+`
varying vec3 wp,n,p;
varying vec2 st;
uniform sampler2D room,storm;
uniform vec2 res,center;
uniform float extent;
vec3 bead(vec2 q,float factor){
  vec2 cell=floor(q),h=fract(q)-.5;
  float seed=hash(cell+7.12);
  h+=(vec2(seed,hash(cell))-.5)*.53;
  float r=.023+.144*pow(hash(cell-2.57),3.);
  h.y*=.95-.31*smoothstep(.11,.17,r);
  float a=length(h)/r;
  float inside=1.-smoothstep(.82,1.18,a);
  return vec3(h/max(r,.006)*inside,inside)*step(factor,seed);
}
vec3 glimmer(vec3 R){
  float phase=atan(R.x,R.z);
  vec3 spec=vec3(.18,.31,.45)*pow(max(0.,R.y),4.);
  spec+=vec3(5.25,2.64,1.03)*pow(sat(dot(R,normalize(vec3(.83,.23,-.52)))),24.);
  spec+=vec3(1.01,2.47,3.4)*pow(sat(dot(R,normalize(vec3(-.86,.22,-.54)))),18.);
  float h=1.-smoothstep(.16,.46,abs(R.y-.224));
  spec+=vec3(3.2,3.62,3.78)*exp(-abs(phase+1.876)*51.)*h;
  spec+=vec3(6.21,3.89,1.48)*exp(-abs(phase-1.376)*98.)*h;
  spec+=vec3(.55,.91,1.13)*exp(-abs(phase+.71)*18.)*h;
  spec+=vec3(1.22,1.71,2.14)*exp(-abs(R.y-.133)*45.)*smoothstep(1.56,2.2,abs(phase));
  return spec;
}
void main(){
  vec2 screen=gl_FragCoord.xy/res;
  vec3 N=normalize(n),I=normalize(wp-cameraPosition);
  vec2 coords=vec2(st.x*5.46,p.y);
  vec3 big=bead(coords*10.,.62),mid=bead(coords*22.,.44),mist=bead(coords*43.,.73);
  vec3 drops=(big+.82*mid+.49*mist)*smoothstep(.18,.56,p.y)*(1.-smoothstep(2.32,2.53,p.y));
  // Rounding can push two normalized, parallel vectors just past unit length.
  // Saturate before pow so a single NaN cannot spread into the bloom pyramid.
  float edge=pow(1.-sat(abs(dot(I,N))),1.72);
  vec2 riv=vec2(coords.x*11.,p.y*.58+.076*t);
  float stripe=hash(floor(riv.xx)),a=riv.x+.44*stripe+.046*sin(p.y*21.+stripe*45.);
  float trail=exp(-abs(fract(a)-.5)*52.)*step(.78,stripe)*smoothstep(.51,.78,fract(riv.y+stripe));
  vec2 warp=.0038*(texture2D(noiseMap,coords*vec2(.81,.3)).gb-.5)+vec2(.014*trail,.0);
  N=normalize(N+vec3(drops.xy*.54+warp,drops.x*.11));
  float mu=sat(abs(dot(N,I)));
  float fr=.039+.961*pow(1.-mu,5.);
  vec3 L=refract(I,N,1./1.52);
  // Intersect a coaxial tapered inner surface; refract glass to cavity at the far interface.
  float b=dot(p.xz,L.xz),a2=dot(L.xz,L.xz),r=.656+.085*p.y;
  float delta=b*b-a2*(dot(p.xz,p.xz)-r*r);
  float distanceIn=max(.0,(-b-sqrt(max(delta,.0)))/max(a2,.0001));
  vec3 Pt=p+L*distanceIn;
  vec3 through=refract(L,normalize(vec3(Pt.x,-.08,Pt.z)),1.52);
  vec2 off=(mat3(viewMatrix)*(through-I)).xy*.137+warp;
  vec2 ref=clamp(screen+off+vec2(L.x,-L.y)*.066,vec2(.002),vec2(.998));
  vec3 bg=texture2D(room,ref).rgb;
  vec2 w=(screen-center)/extent+.5;
  vec2 portal=mix(w+.55*off+vec2(drops.xy)*.026,screen,inner);
  portal.x+=sin(p.y*18.+t*6.)*prism*.026;
  float shift=(.0008+abs(off.x)*.037)*(1.-inner)+.032*prism;
  vec3 sea=texture2D(storm,portal).rgb;
  sea.r=texture2D(storm,portal+vec2(shift,0.)).r;
  sea.b=texture2D(storm,portal-vec2(shift,0.)).b;
  vec3 R=reflect(I,N);
  vec3 spec=glimmer(R);
  float lip=smoothstep(2.48,2.55,p.y),facetMask=1.-smoothstep(2.18,2.268,p.y);
  float band=1.-smoothstep(.19,.245,p.y)+smoothstep(2.27,2.53,p.y);
  float facet=pow(1.-abs(sin(3.1415926*st.x*16.)),4.)*facetMask;
  float stripeHi=exp(-abs(p.y-2.253)*183.)+exp(-abs(p.y-2.53)*90.)+exp(-abs(p.y-.14)*126.);
  float under=1.-smoothstep(.21,1.24,p.y);
  vec3 liquid=sea*mix(vec3(1.),vec3(.19,.45,.48),under);
  float deep=1.-smoothstep(.012,.22,portal.y);
  vec4 streak=texture2D(noiseMap,coords*vec2(.83,.179)+vec2(-.015*t,.023*t));
  vec3 bath=vec3(.002,.013,.028)*(.49+.81*streak.g)+vec3(.002,.051,.071)*pow(streak.r,2.)*(flash+.23);
  liquid=mix(liquid,bath,deep);
  float bubbles=smoothstep(.89,.992,texture2D(noiseMap,coords*.43-vec2(.009,.067)*t).a);
  liquid+=vec3(.076,.28,.33)*bubbles*under*.31;
  liquid+=vec3(.001,.012,.024)*under;
  liquid*=.55+.43*smoothstep(.09,.79,mu);
  float bottom=1.-smoothstep(.145,.226,p.y);
  float density=exp(-max(0.,distanceIn-.065)*2.2);
  vec3 c=mix(liquid,bg*vec3(.73,.91,.95),sat(.019+band*.62+edge*edge*.67+.065*facet));
  c*=mix(vec3(.42,.62,.73),vec3(1.),density);
  c+=spec*(fr+.062+bottom*.21+facet*.064+lip*.081)+vec3(.085,.14,.17)*edge;
  c+=vec3(.24,.42,.52)*(abs(N.y)*.27+stripeHi*.64+facet*(.069+flash*.12)+trail*.16);
  float etchedEdge=exp(-abs(fract(st.x*16.+.045)-.089)*52.)*facetMask;
  c+=vec3(.107,.164,.181)*etchedEdge*(.52+.39*flash);
  c+=vec3(.11,.31,.54)*bottom*(.39+.47*flash)*(.47+facet);
  c*=1.-.39*drops.z;
  c+=vec3(.59,.84,.99)*smoothstep(.29,.78,dot(drops.xy,vec2(-.75,-1.)))*(.68+flash*.49);
  c+=vec3(.92,.49,.25)*smoothstep(.45,.81,dot(drops.xy,vec2(1.,.19)))*.85;
  c+=vec3(.47,.66,.72)*max(0.,(-N.y)*.41)*lip;
  gl_FragColor=vec4(mix(c,sea,inner),1.);
}`;
