import * as T from "./vendor/three.js";
import {V,rand,group,pbr,lit,mesh,box,orb,wire,ring,pole,batch,canvasTex} from "./core.js";
import {height} from "./waves.js";

function weathering(mat,u){
  mat.onBeforeCompile=s=>{
    s.uniforms.rustMap=u.noiseMap;s.uniforms.submerged=u.sub;
    s.vertexShader="varying vec3 steel;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nsteel=position;");
    s.fragmentShader="varying vec3 steel;uniform sampler2D rustMap;uniform float submerged;\n"+s.fragmentShader;
    s.fragmentShader=s.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec2 hullUV=vec2(steel.x+.41*steel.z,steel.y+.09*steel.z);
      vec4 worn=texture2D(rustMap,hullUV*vec2(.067,.079));
      vec4 streak=texture2D(rustMap,hullUV*vec2(.286,.027));
      vec4 sand=texture2D(rustMap,hullUV*vec2(.431,.246));
      float corrosion=smoothstep(.554,.711,streak.g*.46+worn.g*.31+worn.b*.23);
      float salt=smoothstep(.67,.93,sand.b)*smoothstep(.36,.83,worn.r);
      vec3 rust=vec3(.217,.055,.016)*(.35+.87*sand.g);
      diffuseColor.rgb=mix(diffuseColor.rgb,rust,corrosion*.84);
      diffuseColor.rgb*=.41+.53*worn.g+.26*streak.r+.11*sand.a;
      diffuseColor.rgb+=salt*vec3(.18,.16,.125);
      float damp=1.-smoothstep(-.66,.92,steel.y);
      diffuseColor.rgb*=1.-damp*.42;
    `).replace("#include <normal_fragment_maps>",`
      #include <normal_fragment_maps>
      normal=normalize(normal+vec3((sand.gb-.5)*.23,(worn.b-.5)*.1));
      roughnessFactor=clamp(roughnessFactor*.56+corrosion*.51+.08*streak.g,.114,.72);
    `).replace("#include <opaque_fragment>",`
      outgoingLight+=submerged*vec3(.002,.012,.023)*(.26+.7*streak.r+.4*sand.b);
      #include <opaque_fragment>
    `);
  }
  mat.customProgramCacheKey=()=>"salt-on-steel";
}

function deckGear(frame,m,u){
  const {black,rail,red,rope,orange,ivory,light}=m,r=rand(3196);
  const safety=pbr(0xb7aa81,.44,.41),net=pbr(0x655447,.78,.23);
  const stamp=canvasTex(512,128,(c,w,h)=>{
    c.fillStyle="#ece4c8";
    c.font='bold 108px monospace';c.textAlign='center';c.fillText("MP-047",256,104);
    c.globalCompositeOperation="destination-out";
    for(let i=0;i<940;i++){c.globalAlpha=r()*.82;c.fillRect(r()*w,r()*h,1+r()*6,1+r()*7)}
  },true,false);
  const nameplate=pbr(0xfff9ec,.42,.34,{map:stamp,alphaTest:.38,side:T.DoubleSide});
  const no=mesh(new T.PlaneGeometry(2.06,.599),nameplate,frame,4.333,.85,2.308);no.rotation.order="YXZ";no.rotation.set(-.102,.187,.161);
  const flag=mesh(new T.PlaneGeometry(1.57,.39),nameplate,frame,1.13,4.27,2.068);
  for(let s of [-1,1]){
    // Rub rail and rope fenders, side access ladder, roof pipes and coamings.
    for(let x of [-6.5,-4.5,-2.5,.14]){
      wire(frame,rope,[x-.17,1.68,s*2.61],[x,.89,s*2.74],.026);
      wire(frame,rope,[x+.17,1.64,s*2.61],[x+.26,1.1,s*2.79],.021);
    }
    for(let x of [-1.78,-1.17])wire(frame,rail,[x,1.4,s*2.24],[x,4.29,s*2.24],.047);
    for(let j=0;j<10;j++)wire(frame,rail,[-1.78,1.55+j*.276,s*2.24],[-1.17,1.55+j*.276,s*2.24],.036);
    for(let x of [.22,.46,4.21])wire(frame,rail,[x,1.37,s*2.112],[x,3.66,s*2.112],.041);
    for(let i=0;i<9;i++){
      const x=-.34+i*.622;
      wire(frame,rail,[x,6.04,s*2.163],[x,6.44,s*2.163],.024);
    }
    for(let y of [6.28,6.433])wire(frame,rail,[-.375,y,s*2.163],[4.61,y,s*2.163],.023);
    for(let a=0;a<6.28;a+=Math.PI/2){
      const stripe=box(frame,ivory,3.8+.445*Math.cos(a),2.75+.445*Math.sin(a),s*2.15,.235,.153,.228,.047);
      stripe.rotation.z=a
    }
    for(let j=0;j<6;j++){
      wire(frame,rope,[-6.87,5.61+j*.019,s*(1.66-j*.12)],[-4.42,2.86,s*(1.82-j*.092)],.011);
      wire(frame,safety,[-7.1,6.26,s*(1.58-j*.083)],[-8.87,1.79,s*(1.27-j*.094)],.013)
    }
    for(let i=0;i<9;i++){
      const z=s*(1.08+i*.061);
      ring(frame,rope,-6.93,2.27,z,.391,.043,22).rotation.x=0;
    }
    for(let j=0;j<8;j++){
      const x=-7.36+j*.64;
      orb(frame,j%3===0?red:orange,x,1.63+Math.sin(j)*.104,s*2.35,.204,.193,.19,9)
    }
    // A pair of trawl booms, tension lines sagging towards their midpoints.
    wire(frame,rail,[-2.39,1.6,s*1.38],[-4.04,6.65,s*2.52],.087,.054);
    wire(frame,black,[-4.04,6.65,s*2.52],[.82,9.12,0],.018);
    for(let j=0;j<8;j++){
      const at=v=>[-4.04-3.06*v,6.66-v*.49-.49*Math.sin(Math.PI*v),s*(2.52-.71*v)];
      wire(frame,rope,at(j/8),at((j+1)/8),.022)
    }
    for(let i=0;i<3;i++){
      const x=1.31+i*.789;
      box(frame,safety,x,2.97,s*2.129,.16,.05,.088)
    }
    for(let i=0;i<5;i++){
      const x=.4+i*.89;
      box(frame,black,x,5.424,s*2.15,.73,.026,.038);
      if(i%2===0)box(frame,black,x+.13,5.21,s*2.14,.027,.81,.03);
      box(frame,black,x,4.769,s*2.15,.771,.083,.1)
    }
    wire(frame,safety,[-1.01,6.12,s*.31],[-.88,7.31,s*.64],.057);
    wire(frame,rope,[-.88,7.31,s*.64],[.84,8.54,0],.019);
    box(frame,black,3.29,6.18,s*2.027,1.2,.086,.37);
    for(let x of [1.51,1.865,2.22,2.58,2.94,3.32,3.71]){
      for(let y of [1.64,3.32])orb(frame,rail,x,y,s*2.067,.037,.037,.041,7)
    }
  }
  for(let j=0;j<3;j++){
    let z=-1.24+j*1.24;
    for(let i=0;i<9;i++)wire(frame,i%3===0?rope:net,[-4.49,2.55,z-.41+i*.096],[-4.49,2.55,z-.361+i*.096],.791,.791,16);
    wire(frame,rail,[-4.5,2.55,z-.557],[-4.5,2.55,z+.558],.237,.237,16);
  }
  for(let x of [-6.68,-5.89]){
    pole(frame,red,x,1.9,-.72,.33,1.1,.33);
    for(let y of [1.58,2.21])ring(frame,black,x,y,-.72,.336,.038);
  }
  for(let i=0;i<17;i++)wire(frame,rail,[.874,6.46+i*.245,-.31],[.874,6.46+i*.245,.31],.021);
  wire(frame,rail,[.87,6.07,.318],[.87,10.4,.318],.03);
  wire(frame,rail,[.87,6.07,-.318],[.87,10.4,-.318],.03);
  for(let i=0;i<4;i++)wire(frame,black,[2.35,6.1,-.41+i*.27],[2.54,7.91+r()*1.17,-.41+i*.27],.019,.012);
  pole(frame,black,2.65,6.68,-1.017,.11,1.18,.081);
  box(frame,ivory,2.65,7.26,-1.017,1.93,.21,.22,.056);
  orb(frame,ivory,1.78,6.31,.24,.442,.381,.441);
  for(let i=0;i<5;i++){
    const x=-8.85+i*.77;
    box(frame,black,x,1.64,0,.28,.52,2.1)
  }
  for(let i=0;i<5;i++){
    const x=-6+i*2.24;
    wire(frame,rail,[x,-1.81,-.98],[x,-2.63,-.35],.089);
    wire(frame,rail,[x,-1.81,.98],[x,-2.63,.35],.089);
  }
  wire(frame,black,[-8.72,-1.99,0],[-6.31,-1.92,0],.23);
  box(frame,black,-8.65,-1.77,0,.72,2.17,.164);
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2;
    orb(frame,rail,-7.88,-1.96+.48*Math.sin(a),.48*Math.cos(a),.118,.226,.54).rotation.x=a;
  }
}

export function trawler(scene,u){
  const boat=group(scene),frame=group(boat);
  const paint=pbr(0x354958,.34,.43),black=pbr(0x121c21,.47,.39),red=pbr(0x81322a,.4,.4),ivory=pbr(0xa9b1a8,.36,.32);
  const orange=pbr(0xe3691c,.38,.23),rail=pbr(0x9aa3a0,.29,.7),rope=pbr(0x2b2621,.7,.25);
  const light=lit(0xffa748,1.94),white=lit(0xffdfa9,8),ruby=lit(0xff2708,5),green=lit(0x2aff9b,3);
  for(let m of [paint,black,red,ivory,orange,rail])weathering(m,u);
  const cabin=canvasTex(256,256,(c,w,h)=>{
    const r=rand(220);
    const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#804320');g.addColorStop(.43,'#ffb557');g.addColorStop(.81,'#b9773e');g.addColorStop(1,'#342118');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let j=0;j<22;j++){c.fillStyle='rgba(37,28,19,.37)';c.fillRect(r()*w,h*.69+r()*58,r()*54,95)}
    for(let i=0;i<700;i++){c.fillStyle=r()>.5?'#32251627':'#faeea639';c.fillRect(r()*w,r()*h,.6+r()*3.4,3+r()*9)}
  },true,false);
  const warm=lit(0xffd9a0,2.9);warm.map=cabin;
  // Parallel chines from transom to flared bow.
  const stations=[[-9,-8.6,1.65,1.45],[-8.65,-8.42,2.1,1.44],[-7.2,-7.2,2.48,1.35],[-4.8,-4.85,2.68,1.24],[0,-.08,2.68,1.27],[3.2,3,2.53,1.52],[5.7,5.1,2.06,1.94],[7.8,6.55,1.14,2.52],[9.4,7.22,.07,2.96]];
  const layer=([xt,xb,bw,h],a,sgn)=>[xt+(xb-xt)*a[0],h*(1-a[0])-2.35*a[0],bw*sgn*a[1]];
  const planks=[[0,1],[.08,.996],[.13,.991],[.48,.93],[.64,.84],[.81,.67],[.935,.41],[1,.13],[1.01,0]];
  function strip(mat,sts){
    const v=[],w=[];
    for(let i=1;i<sts.length;i++){
      const [a,b]=sts[i-1],[c,d]=sts[i];v.push(...a,...b,...d,...a,...d,...c);w.push(0,1,0,0,1,0,0,1,1,0,1,1);
    }
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(w,2));g.computeVertexNormals();mat.side=T.DoubleSide;mesh(g,mat,frame)
  }
  for(const s of [-1,1]){
    for(let j=1;j<planks.length;j++){
      strip(j===1?black:j===2?ivory:j<=4?paint:red,stations.map(st=>[layer(st,planks[j-1],s),layer(st,planks[j],s)]));
    }
    for(let i=1;i<stations.length;i++){
      const p=layer(stations[i],planks[0],s),q=layer(stations[i-1],planks[0],s);
      const up=(a,b)=>[a[0],a[1]+b,a[2]];
      wire(frame,black,p,q,.107);
      for(let h of [.44,.88])wire(frame,rail,up(p,h),up(q,h),.032);
      for(let j=0;j<2;j++){
        const k=q.map((v,axis)=>(v*(2-j)+p[axis]*j)/2);
        wire(frame,rail,k,up(k,.91),.042)
      }
    }
  }
  strip(black,stations.map(st=>[layer(st,[0,1],-1),layer(st,[0,1],1)]));
  strip(red,planks.map(pl=>[layer(stations[0],pl,-1),layer(stations[0],pl,1)]));
  box(frame,black,-.7,-2.28,0,15,.4,.46);
  box(frame,ivory,1.3,2.4,0,6.4,2.47,4.1,.12);
  box(frame,red,1.5,3.63,0,6.42,.18,4.45);
  box(frame,orange,1.57,3.82,0,6.47,.24,4.5);
  box(frame,ivory,2.13,4.37,0,4.66,1.16,4.08,.06);
  box(frame,black,2.15,5.24,0,4.69,1.16,4.13);
  for(let s of [-1,1]){
    for(let i=0;i<5;i++){
      box(frame,warm,.4+i*.89,5.21,s*2.09,.72,.84,.042);
      box(frame,rail,-.02+i*.89,5.21,s*2.14,.075,1.11,.056)
    }
    for(let i=0;i<3;i++){
      const x=1.46+i*.89;
      const rim=ring(frame,rail,x,2.7,s*2.06,.254,.05,18);rim.rotation.x=0;
      orb(frame,i===2?light:black,x,2.7,s*2.07,.219,.219,.031)
    }
    box(frame,black,-.67,2.5,s*2.06,.93,1.85,.08);
    box(frame,ivory,-.69,2.5,s*2.11,.82,1.7,.055);
    box(frame,light,-.69,2.88,s*2.15,.53,.52,.065);
    for(let i=0;i<4;i++)box(frame,warm,4.5,5.2,-1.51+i*1.01,.04,.81,.8);
    const life=ring(frame,orange,3.8,2.75,s*2.15,.45,.103,24);life.rotation.x=0;
    for(let i of [-6.5,-4.5,-2.5,.14]){
      const tire=ring(frame,black,i,.69,s*2.65,.48,.149,22);tire.rotation.x=.1;
    }
    wire(frame,orange,[-5.85,1.33,s*2.17],[-7.15,6.03,s*1.87],.176,.12);
    wire(frame,orange,[-8.12,1.47,s*1.48],[-7.15,6.03,s*1.87],.157,.122);
    wire(frame,rope,[-7.15,6.03,s*1.87],[1.06,10.65,0],.028);
    wire(frame,rope,[8.61,3.46,s*.45],[1.06,10.65,0],.023);
    wire(frame,rope,[4.12,5.92,s*1.85],[.82,8.78,0],.021)
  }
  box(frame,black,2.13,5.89,0,5.08,.205,4.53);
  box(frame,ivory,2.13,6.03,0,5.11,.138,4.6);
  box(frame,orange,-7.15,6.13,0,.3,.34,4.11);
  for(const s of [-1,0,1]){
    wire(frame,red,[-4.49,2.55,s*1.25-.46],[-4.49,2.55,s*1.25+.46],.77,.77,24);
    for(let z=-.47;z<.55;z+=.94)wire(frame,black,[-4.49,2.55,s*1.25+z-.05],[-4.49,2.55,s*1.25+z+.06],.96,.96,24)
  }
  pole(frame,black,-.99,5,0,.55,2.62,.51);pole(frame,orange,-.99,5.93,0,.553,.34);
  pole(frame,ivory,.87,8.44,0,.16,4.94,.087);pole(frame,black,.86,11.22,0,.059,2.11);
  for(let i=0;i<3;i++){
    const y=7.47+i*1.5,w=2-i*.6;
    wire(frame,rail,[.84,y,-w],[.84,y,w],.059);
    wire(frame,rail,[.84,y-.67,0],[.84,y,w],.04);
    wire(frame,rail,[.84,y-.67,0],[.84,y,-w],.04);
    pole(frame,rail,.84,y+.39,w,.027,.87)
  }
  for(let s of [-1,1])orb(frame,s===1?green:ruby,3.61,6.23,s*2.13,.137,.152,.14);
  orb(frame,ruby,.87,11.88,0,.11);orb(frame,white,.87,9.82,0,.135);
  wire(frame,black,[3.6,6.49,.9],[4.15,6.49,.9],.31,.36,20);
  orb(frame,white,4.18,6.49,.9,.1,.3,.3);
  deckGear(frame,{black,rail,red,rope,orange,ivory,light},u);
  batch(frame);
  const point=new T.PointLight(0xff8a29,12,9,1.58);boat.add(point);point.position.set(1.4,5.54,2.68);
  const deck=new T.PointLight(0xff9e37,12,7,1.4);boat.add(deck);deck.position.set(-2.72,4.4,1.54);
  orb(boat,light,-2.91,4.59,1.54,.097,.12,.12);
  return {boat,update(t){
    const front=height(6,0,t),back=height(-6,0,t),c=height(0,0,t);
    boat.position.y=.36*c+.32*(front+back)-.41;
    boat.rotation.order='YXZ';boat.rotation.set((height(0,-2.2,t)-height(0,2.2,t))*.133,-.21+Math.sin(t*.3)*.096,Math.atan((front-back)/14.7));
    boat.updateMatrixWorld(true);
    u.beamPos.value.set(4.18,6.49,.9).applyMatrix4(boat.matrixWorld);
    u.beamDir.value.set(1,-.16-.16*Math.cos(t*1.14),.49+.44*Math.sin(t*.93)).normalize().applyQuaternion(boat.quaternion);
    return boat.position.y
  }}
}
