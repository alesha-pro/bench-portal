import * as T from '../vendor/three.js';
import {seed,ASPECT,TAU,screenW,screenZ} from './path.js';
import {uni,vec,glsl} from './gl.js';

const WOOD=1,FELT=2,CERAMIC=3,LEAF=4,CLOTH=5,PAGES=6,BRASS=7,SHADE=8,CURTAIN=9,
      PRINT=10,WRITING=11,PAPER=12,IVORY=13,FLOOR=14,CLOCK=15,TOP=-.537;
const paper=0xd6b790,copper=0xb67639,gilt=0xf5b963,ink=0x101319,walnut=0x6f3520;

// One static mesh for the furniture. Material channel selection stays in GLSL.
class Workshop {
  pack=[];
  add(g,color,kind=0,rough=.5,metal=0,light=0){
    const mesh=g.index?g.toNonIndexed():g;
    const n=mesh.attributes.position.count;
    const c=new Float32Array(n*3),v=new Float32Array(n*4),rgb=new T.Color(color);
    for(let i=0;i<n;i++){c[i*3]=rgb.r;c[i*3+1]=rgb.g;c[i*3+2]=rgb.b;
      v[i*4]=kind;v[i*4+1]=rough;v[i*4+2]=metal;v[i*4+3]=light}
    mesh.setAttribute('color',new T.BufferAttribute(c,3));
    mesh.setAttribute('materialID',new T.BufferAttribute(v,4));
    this.pack.push(mesh);
  }
  box(x,y,z,w,h,d,color,kind=0,rough=.54,metal=0,round=0,yaw=0,light=0){
    const g=round?new T.RoundedBoxGeometry(w,h,d,1,round):new T.BoxGeometry(w,h,d);
    g.rotateY(yaw).translate(x,y,z);this.add(g,color,kind,rough,metal,light);
  }
  lathe(x,y,z,points,color,kind,rough=.49,metal=0,light=0,segments=48){
    const g=new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),segments);
    g.translate(x,y,z);this.add(g,color,kind,rough,metal,light);
  }
  cylinder(x,y,z,r,h,color,kind=0,rough=.41,metal=0,light=0,rt=r){
    let g=new T.CylinderGeometry(rt,r,h,36);
    g.translate(x,y,z);this.add(g,color,kind,rough,metal,light);
  }
  line(a,b,r,color,kind=0,rough=.43,metal=0,light=0){
    const axis=b.clone().sub(a),g=new T.CylinderGeometry(r,r,axis.length(),10);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),axis.normalize()));
    g.translate(...a.clone().lerp(b,.5).toArray());this.add(g,color,kind,rough,metal,light);
  }
  cord(points,r,color,kind=0,rough=.51,metal=0,light=0){
    const g=new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.max(24,points.length*4),r,7,false);
    this.add(g,color,kind,rough,metal,light);
  }
  oval(x,y,z,r,h,d,color,kind=0,rough=.38,metal=0,light=0){
    const g=new T.SphereGeometry(1,28,16);g.scale(r,h,d).translate(x,y,z);
    this.add(g,color,kind,rough,metal,light);
  }
  ring(x,y,z,r,thick,color=copper,kind=BRASS,rough=.23,metal=.81,vertical=false){
    const g=new T.TorusGeometry(r,thick,7,52);if(!vertical)g.rotateX(Math.PI/2);
    g.translate(x,y,z);this.add(g,color,kind,rough,metal);
  }
  mesh(s,cast=true){
    let geom=T.mergeGeometries(this.pack);
    const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.62,metalness:.12});
    material.onBeforeCompile=shader=>{
      shader.uniforms.walnutMap=s.U.walnut;
      shader.uniforms.noiseMap=s.U.noiseTex;
      shader.uniforms.weatherMap=s.U.weather;
      shader.vertexShader=`
        attribute vec4 materialID;
        flat varying vec4 properties;
        varying vec3 xyz;
        varying vec2 st;
      `+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        properties=materialID;xyz=position;st=uv;`);
      shader.fragmentShader=surface+shader.fragmentShader
       .replace('#include <color_fragment>','#include <color_fragment>\n'+paint)
       .replace('#include <roughnessmap_fragment>','float roughnessFactor=materialRoughness;')
       .replace('#include <metalnessmap_fragment>','float metalnessFactor=properties.z;')
       .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+vec3(detail.xy*detail.z,0.));')
       .replace('#include <opaque_fragment>',ambient+'\n#include <opaque_fragment>');
    };
    const obj=new T.Mesh(geom,material);obj.castShadow=cast;obj.receiveShadow=true;
    this.pack.length=0;
    return obj;
  }
}
const surface=`
flat varying vec4 properties;
varying vec3 xyz;
varying vec2 st;
uniform sampler2D walnutMap,noiseMap,weatherMap;
float blemish(vec2 x){return texture2D(noiseMap,x).r;}
float gBell(float x){return exp(-x*x);}
float oblong(vec2 p,vec2 size){return length(max(abs(p)-size,vec2(0.)));}
`;
const paint=`
 float kind=properties.x;
 vec3 p=xyz;
 float materialRoughness=properties.y;
 vec2 woodUV=vec2(p.x+.515*p.y,p.z-.83*p.y)*vec2(.573,1.346);
 vec3 fibers=texture2D(walnutMap,woodUV).rgb;
 vec3 detail=vec3(fibers.gb-.5,.026);
 float abrasion=texture2D(weatherMap,woodUV*.6).g;
 float speck=blemish(woodUV*1.18);
 diffuseColor.rgb*=.89+.18*speck;
 if(kind==1.||kind==11.||kind==14.){
   float groove=pow(abs(fibers.r),1.61);
   diffuseColor.rgb*=mix(vec3(.285,.19,.103),vec3(2.14,2.29,2.38),groove);
   materialRoughness+=.24*(fibers.b-.44);
   detail.z=.119;
   if(kind==14.){
     vec2 planks=fract(vec2(p.x*.78+floor(p.z*6.)*.61,p.z*6.));
     diffuseColor.rgb*=.42+.55*smoothstep(.002,.041,min(planks.x,planks.y));
   }
 }else if(kind==2.){
   diffuseColor.rgb*=.52+.57*fibers.g+.32*abrasion;
   detail.z=.16;
 }else if(kind==3.){
   diffuseColor.rgb*=.867+.22*abrasion+.05*speck;
   materialRoughness+=.046*(fibers.b-.48);
 }else if(kind==4.){
   float blade=abs(st.x-.5)*2.;
   float veins=pow(.5+.5*cos(st.y*82.+blade*7.+abrasion*3.),7.);
   diffuseColor.rgb*=.411+.735*st.y+.33*veins+.47*gBell(blade*21.)+.16*fibers.g;
   diffuseColor.rgb*=.63+.48*smoothstep(.094,.821,st.x);
   diffuseColor.rgb+=vec3(.07,.06,.015)*gBell(blade*71.);
   detail.x+=.38*sin(st.y*82.+blade*7.+abrasion*3.);
   detail.z=.29;
 }else if(kind==5.){
   diffuseColor.rgb*=.67+.51*abrasion+.18*speck;
   materialRoughness+=.085*(speck-.56);
   detail.z=.124;
 }else if(kind==6.){
   float pages=.54+.49*blemish(vec2(.04*p.x,p.y*5.2));
   diffuseColor.rgb*=pages;
 }else if(kind==7.){
   materialRoughness+=.26*(abrasion-.36);
   diffuseColor.rgb*=.81+.35*fibers.g;
 }else if(kind==8.){
   float bell=sin(st.y*3.14159265359);
   float fold=.839+.159*sin(st.x*226.19467);
   float threads=sin(st.x*1421.)*sin(st.y*1023.);
   totalEmissiveRadiance+=vec3(1.67,.692,.138)*(.28+1.2*bell)*fold*(.81+.24*fibers.g+.18*speck+.041*threads);
   diffuseColor.rgb*=fold;
 }else if(kind==9.){
   diffuseColor.rgb*=.53+.45*fibers.g+.19*sin(61.*st.x);
   detail.z=.126;
 }else if(kind==10.){
   vec2 ink=(st-.5)*vec2(1.,.74);
   vec3 pigment=mix(vec3(.34,.158,.049),vec3(.021,.046,.064),smoothstep(.13,.993,st.y));
   float rad=length(ink-vec2(.16,.133));
   pigment=mix(pigment,vec3(.907,.419,.14),1.-smoothstep(.108,.115,rad));
   pigment+=vec3(.524,.197,.06)*gBell((rad-.17)*341.);
   for(int i=0;i<4;i++){
     vec2 ridge=vec2(ink.x*.26+.021*float(i),.24*float(i)+.231);
     float mount=texture2D(weatherMap,ridge).r;
     float height=.564-.127*float(i)+.211*(mount-.42)+.069*sin(st.x*7.+float(i)*1.65);
     vec3 tone=mix(vec3(.128,.176,.159),vec3(.009,.032,.038),.33*float(i));
     pigment=mix(pigment,tone,1.-smoothstep(height-.006,height+.006,st.y));
   }
   diffuseColor.rgb=pigment*(.81+.32*fibers.g);
 }else if(kind==12.){
   float mark=step(.71,fract(st.y*23.))*step(.12,st.x)*step(st.x,.81+fibers.b*.1)*step(.08,st.y)*step(st.y,.81);
   diffuseColor.rgb*=1.-mark*speck;
 }else if(kind==13.){
   diffuseColor.rgb+=vec3(.27,.36,.35)*step(.4,st.x)*step(st.x,.59)*step(.31,st.y)*step(st.y,.62);
 }else if(kind==15.){
   float a=atan(st.x-.5,st.y-.5);
   float tick=step(.85,fract(a*9.549296))*step(.367,length(st-.5));
   float hour=step(.92,fract(a*1.90986+.04))*step(.315,length(st-.5));
   diffuseColor.rgb*=.99-.84*max(tick,hour);
 }
 totalEmissiveRadiance+=diffuseColor.rgb*properties.w;
`;
const ambient=`
 float ao=1.;
 if(kind==11.){
    ao-=.79*gBell(22.*oblong(p.xz-vec2(.713,-4.291),vec2(.049,.049)));
    ao-=.61*gBell(19.*oblong(p.xz-vec2(0.,-4.764),vec2(.18,.061)));
    ao-=.87*gBell(31.*oblong(p.xz-vec2(-.87,-4.265),vec2(.189,.115)));
    ao-=.69*gBell(22.*oblong(p.xz-vec2(-1.032,-4.743),vec2(.11,.1)));
    ao-=.68*gBell(19.*oblong(p.xz-vec2(1.098,-4.722),vec2(.129,.11)));
    ao-=.65*gBell(34.*oblong(p.xz-vec2(.023,-4.237),vec2(.34,.087)));
    float pool=gBell((p.x+1.03)*4.4)*gBell((p.z+4.42)*3.17);
    outgoingLight+=vec3(.12,.041,.007)*pool*(.41+.74*fibers.b);
 }
 if(kind==2.){
    ao*=.43+.57*smoothstep(.01,.47,min(abs(abs(p.x)-2.82),abs(abs(p.y-.166)-1.52)));
    ao*=1.-.36*gBell((p.z+6.13)*9.7);
    outgoingLight+=diffuseColor.rgb*vec3(.29,.136,.053)*gBell((p.x+1.2)*.95)*gBell((p.y-.23)*1.13);
 }
 if(kind==4.)outgoingLight+=diffuseColor.rgb*vec3(.08,.239,.114)*(.47+.62*st.y);
 if(kind==8.)outgoingLight*=.66;
 if(p.z< -5.29){
   float shelf=gBell((abs(p.x)-1.97)*1.411)*gBell((p.z+5.66)*1.72);
   float strip=fract((p.y+1.322)/.434);
   outgoingLight+=diffuseColor.rgb*vec3(.813,.321,.066)*shelf*gBell((strip-.83)*2.46);
   outgoingLight*=1.-.46*gBell((strip-.097)*8.)*shelf;
 }
 if(kind==14.){
    ao*=1.-.73*gBell(1.9*oblong(p.xz-vec2(0.,-4.77),vec2(1.39,.46)));
 }
 outgoingLight*=max(.057,ao);
`;

function lamp(b,shade){
 const x=-1.032,y=TOP,z=-4.743;
 b.lathe(x,y,z,[[0,0],[.146,0],[.154,.017],[.154,.026],[.143,.038],[.116,.044],[.108,.055],[.062,.06]],copper,BRASS,.26,.83);
 b.lathe(x,y,z,[[.075,.053],[.092,.082],[.115,.132],[.11,.21],[.095,.258],[.071,.303],[.044,.335],[.034,.384],[.039,.41],[0,.41]],0x174236,CERAMIC,.21,.15);
 b.cylinder(x,y+.501,z,.012,.194,gilt,BRASS,.18,.91);
 for(const [r,h]of[[.151,.019],[.132,.04],[.108,.114],[.039,.38],[.038,.403],[.026,.423]])b.ring(x,y+h,z,r,.0054,gilt);
 b.oval(x,y+.462,z,.033,.047,.033,copper,BRASS,.26,.75);
 const curve=[[.272,.484],[.268,.491],[.247,.545],[.225,.616],[.193,.742],[.171,.815],[.17,.822]];
 const g=new T.LatheGeometry(curve.map(p=>new T.Vector2(...p)),216);
 const a=g.attributes.position;
 for(let i=0;i<a.count;i++){
   let x0=a.getX(i),z0=a.getZ(i),f=1+.012*Math.cos(36*Math.atan2(x0,z0));
   a.setXYZ(i,x0*f,a.getY(i),z0*f);
 }
 g.computeVertexNormals();g.translate(x,y,z);shade.add(g,0x9d6135,SHADE,.64);
 shade.ring(x,y+.486,z,.273,.0052,copper);shade.ring(x,y+.821,z,.171,.0051,copper);
 shade.cylinder(x,y+.617,z,.053,.16,0xffe0a6,0,.3,.02,3.2);
 shade.cylinder(x,y+.87,z,.011,.087,copper,BRASS,.23,.87);
 shade.oval(x,y+.926,z,.024,.039,.024,copper,BRASS,.24,.86);
 for(let i=0;i<3;i++){
   const t=i*TAU/3;
   shade.line(vec(x,y+.846,z),vec(x+.169*Math.cos(t),y+.815,z+.169*Math.sin(t)),.003,copper,BRASS,.3,.8);
 }
 b.line(vec(x+.13,y+.6,z),vec(x+.13,y+.268,z),.0021,gilt,BRASS,.27,.72);
 b.oval(x+.13,y+.264,z,.012,.021,.012,gilt,BRASS,.26,.67);
}
function book(b,x,y,z,w,h,d,color,yaw=0){
 const cover=.005;
 b.box(x,y+h*.5,z,w-.013,h-.008,d-.012,paper,PAGES,.84,0,0,yaw);
 for(const k of [y+cover*.5,y+h-cover*.5])b.box(x,k,z,w,cover,d,color,CLOTH,.62,0,0,yaw);
 let front=d*.5;
 b.box(x+Math.sin(yaw)*front,y+h*.5,z+Math.cos(yaw)*front,w,h,.017,color,CLOTH,.49,0,.004,yaw);
 for(let side of [-1,1]){
   let dx=side*(w*.5-.032);
   b.box(x+Math.sin(yaw)*(front+.009)+Math.cos(yaw)*dx,y+h*.5,z+Math.cos(yaw)*(front+.009)-Math.sin(yaw)*dx,.005,h*.81,.001,gilt,BRASS,.36,.68,0,yaw);
 }
 b.box(x+Math.sin(yaw)*(front+.009),y+h*.5,z+Math.cos(yaw)*(front+.009),w*.23,.007,.001,gilt,BRASS,.42,.57,0,yaw);
}
function leaves(b,x,z,r){
 b.lathe(x,TOP,z,[[.107,0],[.12,.011],[.132,.04],[.147,.129],[.152,.212],[.16,.216],[.16,.235],[.144,.239],[.135,.211]],0x9f4224,CERAMIC,.52,.03);
 b.ring(x,TOP+.196,z,.153,.004,copper,BRASS,.32,.61);
 b.cylinder(x,TOP+.218,z,.146,.008,0x251309,CLOTH);
 for(let i=0;i<32;i++){
   let a=i*2.3999,dist=.15+.35*r(),end=vec(Math.cos(a),0,Math.sin(a)),side=vec(-end.z,0,end.x),f=(i+1)/32;
   let base=vec(x+.08*(r()-.5),TOP+.216,z+.08*(r()-.5)),apex=base.clone().addScaledVector(end,.031+dist*.31);
   apex.y+=.058+.44*f;
   b.line(base,apex,.0028,0x454e22,5);
   let g=new T.PlaneGeometry(1,1,8,19),p=g.attributes.position;
   let w=(.03+.052*r()),fall=(.16+.26*r()),rise=.08+.31*f;
   for(let j=0;j<p.count;j++){
    let q=p.getX(j)*2,t=p.getY(j)+.5;
    let bowl=Math.pow(Math.max(0,Math.sin(Math.PI*(t*.995+.002))),.71);
    let pt=apex.clone().addScaledVector(end,t*dist).addScaledVector(side,w*bowl*q);
    pt.y+=rise*t-fall*t*t+.023*Math.abs(q)*bowl+.019*Math.sin(7.*t)*q+.004*q*q*Math.sin(t*29.+a);
    p.setXYZ(j,pt.x,pt.y,pt.z);
   }
   g.computeVertexNormals();b.add(g,[0x425827,0x355b31,0x416822,0x1e572c,0x526c2c][i%5],LEAF,.41,.03);
 }
}
function desk(b,shade,r){
 b.box(0,TOP-.049,-4.65,3.06,.098,1.22,0x825034,WRITING,.34,.09,.018);
 b.box(0,TOP-.096,-4.65,3.04,.018,1.21,copper,BRASS,.35,.76,.007);
 for(let x of [-1.225,1.225]){
   b.box(x,-.997,-4.7,.54,.712,.994,walnut,WOOD,.53);
   for(let i=0;i<3;i++){
     const y=-.777-i*.222;
     b.box(x,y,-4.143,.515,.2,.061,0x67301c,WOOD,.41,0,.009);
     b.box(x,y,-4.086,.116,.019,.031,copper,BRASS,.22,.69,.006);
   }
   for(let k of [-1,1])b.box(x+k*.259,-1.003,-4.126,.023,.704,.04,copper,BRASS,.3,.67);
 }
 b.box(0,-.729,-4.72,1.86,.16,1.,walnut,WOOD);
 lamp(b,shade);
 book(b,-.889,TOP,-4.297,.449,.063,.303,0x1d3435,-.14);
 book(b,-.902,TOP+.065,-4.286,.404,.069,.274,0x7a2413,.06);
 book(b,-.87,TOP+.136,-4.24,.354,.046,.241,0x3a271a,.158);
 book(b,1.102,TOP,-4.378,.378,.033,.271,0x1c1d18,.26);
 for(let i=0;i<5;i++)b.box(1.119,TOP+.037+.001*i,-4.368,.212,.0012,.296,paper,PAPER,.89,0,0,.19+.13*r());
 leaves(b,1.107,-4.79,r);
 // Ceramic cup, coffee surface and handle on a thrown saucer.
 const x=.708,z=-4.296;
 b.lathe(x,TOP,z,[[.02,.003],[.103,.003],[.117,.009],[.13,.013],[.131,.019],[.09,.014],[.01,.01]],0xc6a375,CERAMIC,.28);
 b.lathe(x,TOP+.016,z,[[.022,.003],[.056,.003],[.069,.013],[.073,.054],[.078,.137],[.074,.149],[.069,.147],[.066,.05],[.034,.012]],0xd9be95,CERAMIC,.19);
 b.cylinder(x,TOP+.151,z,.069,.002,0x251007,CERAMIC,.092,.18);
 b.ring(x,TOP+.155,z,.076,.0021,copper);
 b.ring(x,TOP+.04,z,.072,.0017,0x275c69,CERAMIC,.2,.02);
 b.ring(x,TOP+.13,z,.078,.00127,0x275c69,CERAMIC,.2,.02);
 b.ring(x,TOP+.124,z,.078,.0008,0x275c69,CERAMIC,.2,.02);
 b.cord([[.07,.143],[.126,.131],[.134,.098],[.104,.066],[.073,.057]].map(([dx,y])=>vec(x+dx,TOP+y,z+.012)),.011,0xcba675,CERAMIC,.24);
 // Monitor frame, machined foot and cable loop.
 b.box(0,0,screenZ-.024,screenW+.047,screenW/ASPECT+.062,.045,0x24262b,0,.28,.69,.016);
 b.box(0,-.333,screenZ+.002,screenW+.038,.031,.007,0x414440,0,.32,.68,.003);
 b.box(0,-.414,screenZ-.101,.094,.211,.062,0x39393b,0,.27,.66,.011);
 b.box(0,TOP+.011,-4.813,.378,.024,.227,0x464649,0,.29,.79,.009);
 b.box(.536,-.334,screenZ+.007,.011,.004,.002,0x88d9e8,0,.27,.12,0,0,2.16);
 b.cord([vec(.18,-.213,-4.96),vec(.32,-.498,-4.902),vec(.46,-.53,-4.886),vec(.78,-.528,-5.13),vec(.897,-.548,-5.4),vec(.997,-1.26,-5.397)],.006,0x100c0c);
 b.box(.026,TOP+.003,-4.281,1.141,.006,.39,0x2a1c18,CLOTH,.51,0,.002);
 b.box(.019,TOP+.018,-4.273,.689,.028,.226,0x222223,0,.31,.74,.009);
 for(let j=0;j<5;j++)for(let i=0;i<16;i++){
   if(!j&&i>=4&&i<10)continue;
   let key=i===10&&!j;
   b.box(.042+(i-8)*.0412-(key?.1236:0),TOP+.04,-4.194-.04*j,key?.283:.035,.018,.034,(i===0&&j===4)?0x96381a:0x363438,IVORY,.39,.09);
 }
 b.oval(.444,TOP+.029,-4.264,.068,.037,.091,0x343433,0,.29,.22);
 b.line(vec(-.474,TOP+.012,-4.201),vec(-.406,TOP+.012,-4.463),.011,copper,BRASS,.32,.62);
}
function furnishings(b,r){
 const base=-1.344,rear=-6.147;
 b.box(0,base-.047,-3.1,6.12,.09,6.5,0x6e3926,FLOOR,.54);
 b.box(0,1.784,-3.1,6.12,.09,6.5,0x86705a,FELT,.81);
 b.box(0,.173,rear,5.72,3.32,.13,0x315053,FELT,.82);
 for(let side of [-1,1])b.box(side*2.889,.164,-3.1,.133,3.29,6.4,0x273e43,FELT,.82);
 for(let i=0;i<=14;i++){
   const x=-2.8+i*.4;
   b.box(x,-.998,-6.053,.382,.643,.06,0x432517,WOOD);
   b.box(x-.2,-.98,-6.004,.028,.67,.1,0x3b1c11,WOOD);
 }
 for(let y of [-.645,1.618,1.701,-1.29]){
   b.box(0,y,-6,5.712,.067,.112,0x482317,WOOD);
   for(let k of [-1,1])b.box(k*2.794,y,-3.14,.11,.064,6.27,walnut,WOOD);
 }
 // A framed screen-print with a linen mat, brass fillet and its own light.
 function art(x,y,w,h){
   let z=-6.003;
   b.box(x,y,z,w+.092,h+.092,.061,0x301808,WOOD,.4);
   b.box(x,y,z+.035,w+.063,h+.063,.011,copper,BRASS,.35,.69);
   b.box(x,y,z+.046,w+.045,h+.044,.02,0xdec9ab,CLOTH,.79);
   let g=new T.PlaneGeometry(w,h);g.translate(x,y,z+.057);b.add(g,0x16272d,PRINT,.7);
 }
 art(-.103,.772,1.589,.935);
 b.box(-.096,1.319,-5.854,.583,.043,.074,copper,BRASS,.26,.82,.009);
 b.box(-.096,1.299,-5.854,.558,.015,.043,0xfac37a,0,.25,.16,1.87);
 // Hand-set bookcases with bands and a random number of missing volumes.
 const library=[0x233d36,0x462b1d,0x83442c,0x201d19,0x9e6b42,0x48221a,0x6b4a21,0x223a3e,0x211f1c,0x513431,0xa07138];
 for(let side of [-1,1]){
  const x=side*1.991,width=1.419;
  b.box(x,.015,-6.01,width,2.78,.116,0x271108,WOOD);
  for(let k of [-1,0,1])b.box(x+k*width*.5,.015,-5.817,.055,2.78,.453,0x65371b,WOOD);
  for(let row=0;row<7;row++){
   let bottom=base+.046+row*.434;
   b.box(x,bottom,-5.768,width+.088,.051,.493,0x54311d,WOOD,.56);
   if(row>1)b.box(x,bottom-.021,-5.568,width-.109,.012,.074,0xf79736,0,.45,.27,.74);
   if(row===6)continue;
   for(const col of [-1,1]){
    let x0=x+(col===-1?-.5*width:0)+.036;
    const end=x0+width*.5-.067;
    if(side===1&&row===4&&col===-1){
      let dx=(x0+end)*.5;
      let base=bottom+.196;
      b.box(dx,bottom+.055,-5.708,.271,.044,.17,walnut,WOOD,.4);
      b.oval(dx,base,-5.731,.149,.148,.078,0x402313,WOOD,.39);
      b.ring(dx,base,-5.666,.131,.012,copper,BRASS,.3,.79,true);
      const face=new T.CircleGeometry(.123,48);
      face.translate(dx,base,-5.647);
      b.add(face,0xd7b584,CLOCK,.43);
      b.line(vec(dx,base,-5.638),vec(dx-.055,base+.031,-5.638),.005,ink);
      b.line(vec(dx,base,-5.638),vec(dx+.032,base+.071,-5.638),.003,ink);
      b.oval(dx,base,-5.631,.008,.008,.004,copper,BRASS,.31,.68);
      continue;
    }
    if(side===-1&&row===3&&col===1){
      let dx=(x0+end)*.5;
      b.oval(dx,bottom+.15,-5.743,.143,.139,.14,0x273e3f,CERAMIC,.26,.17);
      b.cylinder(dx,bottom+.294,-5.74,.053,.064,copper,BRASS,.25,.61);
      continue;
    }
    while(x0<end-.03){
      const w=.021+Math.pow(r(),1.3)*.063,h=.21+.148*r(),z=-5.721+.042*r(),c=library[Math.floor(r()*library.length)];
      if(x0+w>end)break;
      b.box(x0+w*.5,bottom+.024+h*.5,z,w-.003,h,.227,c,CLOTH,.68);
      let n=1+Math.floor(r()*3);
      for(let m=0;m<n;m++){
        b.box(x0+w*.5,bottom+.024+h*(m===0?.805:m===1?.744:.188),z+.114,w*.81,.006,.003,copper,BRASS,.38,.43);
      }
      b.box(x0+w*.5,bottom+.022+h*.496,z+.114,w*.3,.051,.002,copper,BRASS,.53,.22);
      x0+=w;
    }
   }
  }
  b.box(x,1.369,-5.772,width+.142,.097,.53,walnut,WOOD);
  // Heavy curtains at the near opening.
  let g=new T.PlaneGeometry(1.06,3.32,64,8),v=g.attributes.position;
  for(let i=0;i<v.count;i++){
    let u=v.getX(i),y=v.getY(i);
    v.setXYZ(i,side*(2.216+u+.147*Math.cos(y*1.86)),y+.203,-.39+.119*Math.sin(31*u+.41*y)+.041*Math.cos(17*u));
  }
  g.computeVertexNormals();b.add(g,0x5d3021,CURTAIN,.82);
  for(let j=0;j<5;j++)b.box(side*2.703,.122,-1.021-j*.883,.089,3,.051,0x4e2618,WOOD);
 }
 b.box(0,base+.003,-3.091,3.44,.012,2.264,0x592b21,CLOTH);
 for(let j of [-1,1]){
  b.box(j*1.61,base+.012,-3.091,.033,.006,2.177,0x956339,CLOTH);
  b.box(0,base+.012,-3.091+j*1.054,3.23,.006,.024,0x956339,CLOTH);
 }
}
function environment(s){
 const w=256,h=128,map=new Uint8Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=x/w*TAU,b=y/h;
  const warm=Math.pow(Math.max(0,Math.cos(a-.75)),11)*Math.exp(-((b-.55)**2)*75);
  const cool=Math.pow(Math.max(.001,Math.cos(a-4.15)),7)*Math.exp(-((b-.61)**2)*42);
  const spread=Math.exp(-((b-.58)**2)*8);
  let i=(y*w+x)*4;
  map[i]=Math.min(255,14+26*spread+221*warm+51*cool);map[i+1]=9+17*spread+116*warm+112*cool;map[i+2]=8+17*spread+34*warm+181*cool;map[i+3]=255;
 }
 const e=new T.DataTexture(map,w,h,T.RGBAFormat);e.mapping=T.EquirectangularReflectionMapping;e.needsUpdate=true;
 const pm=new T.PMREMGenerator(s.renderer);
 const rt=pm.fromEquirectangular(e);pm.dispose();e.dispose();
 return rt.texture;
}
function atmosphere(s,sc,r){
 const vertex=`varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
 const steam=new T.Mesh(new T.PlaneGeometry(.26,.52),new T.ShaderMaterial({
  uniforms:s.U,vertexShader:vertex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  fragmentShader:glsl+`void main(){
   vec2 v=vec2(u.x-.5,u.y);
   float n=fb(vec2(v.x*4.+.81*v.y,4.*v.y-.533*time));
   float d=sin(v.y*11.84-1.37*time)*.31*v.y;
   float f=ga((v.x-d-(n-.5)*.62)*mix(8.,3.,v.y))*(.14+n);
   float g=ga((v.x+d*.72-(n-.5)*.26)*18.);
   float split=fb(vec2(v.x*11.,v.y*7.2-.521*time));
   g+=.59*ga((v.x-.13+d-(split-.5)*.39)*12.)*split;
   float a=smoothstep(.001,.18,v.y)*ramp(.986,.14,v.y);
   gl_FragColor=vec4(vec3(.72,.65,.52),(f+.48*g)*a*.149);
  }`
 }));
 steam.position.set(.708,-.12,-4.296);sc.add(steam);
 const count=1872,xyz=[],size=[];
 for(let i=0;i<count;i++){xyz.push(r()*5.8-2.9,r()*3.2-1.4,r()*4.69-5.37);size.push(r(),r())}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('motif',new T.Float32BufferAttribute(size,2));
 const matter=new T.Points(geo,new T.ShaderMaterial({uniforms:s.U,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
   vertexShader:`attribute vec2 motif;uniform float time;uniform vec2 res; varying vec3 tint;
   void main(){
     vec3 p=position+.074*vec3(sin(.71*time+motif.x*72.),sin(time*.38+motif.y*19.),cos(time*.26+motif.x*63.));
     vec4 view=modelViewMatrix*vec4(p,1.);
     float focus=distance(cameraPosition,vec3(0.,0.,-4.78));
     float blur=min(16.,1.94*abs(view.z+focus)/max(.27,-view.z));
     gl_Position=projectionMatrix*view;
     gl_PointSize=clamp(2.93*motif.y+blur,1.,19.)*res.y/700.;
     float warm=exp(-length(p-vec3(-1.02,.08,-4.73))*2.7);
     tint=(vec3(.074,.088,.127)+warm*vec3(2.1,1.48,.56))*pow(motif.y,2.)*.57/(1.+.46*blur);
   }`,
   fragmentShader:`varying vec3 tint;void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(tint*exp(-15.*dot(p,p)),1.);}`}));
 sc.add(matter);
}
export function interior(s){
 const sc=new T.Scene(),b=new Workshop(),shade=new Workshop(),r=seed(971);
 desk(b,shade,r);furnishings(b,r);
 const solid=b.mesh(s);
 sc.add(solid,shade.mesh(s,false));
 const depthMaterial=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});
 const preZ=new T.Mesh(solid.geometry,depthMaterial);
 preZ.renderOrder=-1e5;sc.add(preZ);
 sc.environment=environment(s);sc.environmentIntensity=.22;
 s.renderer.shadowMap.enabled=true;
 s.renderer.shadowMap.type=T.PCFShadowMap;
 const key=new T.SpotLight(0xffbe72,1.55,5.8,1.42,.61,1.82);
 key.position.set(-1.032,.028,-4.742);key.target.position.set(-1.005,-.947,-4.867);
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=3.91;
 key.shadow.bias=-.00035;key.shadow.normalBias=.004;key.shadow.camera.near=.086;key.shadow.camera.far=5.8;
 key.shadow.autoUpdate=false;key.shadow.needsUpdate=true;
 const fill=new T.PointLight(0xff9239,.967,5.6,1.54);fill.position.set(-1.094,.28,-4.995);
 const eyeKey=new T.PointLight(0x55cdff,.376,3.71,1.456);eyeKey.position.set(.143,-.127,-4.503);
 const rim=new T.DirectionalLight(0x80bde4,.53);rim.position.set(3.4,2.1,5);
 rim.target.position.set(-1.1,-.4,-4.236);
 const art=new T.SpotLight(0xffc47d,.77,2.4,1.02,.82,1.36);art.position.set(-.12,1.245,-5.63);
 art.target.position.set(-.1,.613,-6.01);
 const edgeLight=new T.PointLight(0x73c3ec,.64,3.81,1.43);edgeLight.position.set(1.578,.59,-4.926);
 sc.add(key,key.target,fill,eyeKey,rim,rim.target,art,art.target,edgeLight);
 const disp=new T.ShaderMaterial({uniforms:{...s.U,live:uni(null)},vertexShader:`
    varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:glsl+`
    uniform sampler2D live;
    void main(){
      float f=ramp(44.39,45.146,time);
      vec2 v=mix(u,gl_FragCoord.xy/res,f);
      vec3 c=texture2D(live,v).rgb;
      vec2 q=(u-.5)*ratio;
      float shine=ga(length((q-vec2(-.94,.156))*vec2(3.1,3.73)));
      c*=mix(.79,1.,f);
      c+=vec3(.067,.028,.008)*shine*(1.-f);
      // Specular window and lampshade on the display's front glass.
      vec2 pane=rot(-.029)*(q-vec2(.643,.212)-cameraPosition.xy*.33);
      float glass=ramp(.24,.196,abs(pane.x))*ramp(.176,.151,abs(pane.y));
      glass*=1.-.83*ga((pane.x+.064)*63.);
      glass*=1.-.77*ga((pane.y-.054)*51.);
      glass*=.14+.86*ramp(-.12,.17,pane.y);
      c+=vec3(.026,.048,.079)*glass*(1.-f);
      float shade=ramp(.293,.26,abs(q.x+.981)-.29*(.194-q.y))*ramp(.28,.241,abs(q.y-.025));
      c+=vec3(.015,.008,.003)*shade*shine*(1.-f);
      c+=vec3(.003,.005,.009)*(1.-f);
      gl_FragColor=vec4(c,1.);
    }`});
 const monitor=new T.Mesh(new T.PlaneGeometry(screenW,screenW/ASPECT),disp);
 monitor.position.z=screenZ+.003;monitor.renderOrder=-1e6;sc.add(monitor);
 atmosphere(s,sc,r);
 return function(p,cam,out,eye){
   disp.uniforms.live.value=eye.texture;
   fill.intensity=.98+.028*Math.sin(p.t*3.4)+.012*Math.sin(p.t*11.8);
   eyeKey.intensity=.34+.062*Math.sin(p.t*.95);
   s.renderer.render(sc,cam);
 };
}
