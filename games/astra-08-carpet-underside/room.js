import * as T from 'three';
import {mergeGeometries} from './lib/BufferGeometryUtils.js';
import {rng,PI,TAU,smooth,clamp,mix,box,group,cyl,tube,mesh,pbr,flat,ball,lathe,v,hoop} from './core.js';
import {roomMaps,probe} from './interior-maps.js';

function bake(parent){
 parent.updateWorldMatrix(true,true);
 const root=new T.Matrix4().copy(parent.matrixWorld).invert(),classes=new Map(),temp=new T.Matrix4();
 parent.traverse(o=>{
  if(!o.isMesh||o.userData.moving)return;
  const cls=o.material.uuid+':'+Number(o.castShadow);
  if(!classes.has(cls))classes.set(cls,[]);
  classes.get(cls).push(o)
 });
 for(const list of classes.values()){
  if(list.length<2)continue;
  const geometries=list.map(o=>{
   let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(temp.multiplyMatrices(root,o.matrixWorld));
   o.removeFromParent();return g
  });
  let geo=mergeGeometries(geometries,false);if(!geo)continue;
  const newMesh=mesh(parent,geo,list[0].material);newMesh.castShadow=list[0].castShadow
 }
}
const pLight=(a,color,intensity,dist,x,y,z)=>{let b=new T.PointLight(color,intensity,dist);a.add(b);b.position.set(x,y,z);return b};
const ring=(p,m,x,y,z,r,w,n=24)=>{let o=hoop(p,m,x,y,z,r,w,n);o.rotation.x=PI/2;return o};
function clothSurface(cols,rows,fn){
 let g=new T.PlaneGeometry(1,1,cols,rows),p=g.getAttribute('position'),u=g.getAttribute('uv');
 for(let i=0;i<p.count;i++)p.setXYZ(i,...fn(u.getX(i),u.getY(i)));
 p.needsUpdate=true;g.computeVertexNormals();return g
}

export function room(renderer,scene,cam,u,quality,refractionMaterial){
 const rand=rng(1808),maps=roomMaps(),room=group(scene),fixed=group(room),props=group(scene),items=[];
 const crystalScene=new T.Scene();
 scene.environment=probe(renderer);scene.environmentIntensity=.43;
 // Real lights illuminate the wood, brass and cloth. The sunlight also goes through an analytic stained gobo.
 const sun=new T.DirectionalLight(0xffbd7f,4.15);
 sun.position.set(-4.4,1.05,2.1);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-3.21,right:3.21,top:2.09,bottom:-2.09,near:.6,far:11});
 sun.shadow.mapSize.setScalar(quality===2?3072:quality?2048:1024);sun.shadow.bias=-.00017;sun.shadow.normalBias=.004;sun.shadow.radius=3.4;
 scene.add(sun);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 scene.add(new T.HemisphereLight(0x95b9fa,0xd6885b,.52));
 const bounce=new T.DirectionalLight(0x6f9bff,.57);bounce.position.set(2.7,.75,3.4);scene.add(bounce);
 const flame=pLight(scene,0xffa33a,.93,2.25,-1.525,-.093,.848),blue=pLight(scene,0x6bbdff,.252,1.78,-2.29,-.93,1.112);
 const upper=pLight(scene,0xffc894,.68,3.58,.26,.47,2.68);
 const portLight=pLight(scene,0x26dfff,0,1.35,.015,.04,.09),plumLight=pLight(scene,0xfa2567,0,1.55,-.25,-.14,.18);
 const walnut=new T.MeshPhysicalMaterial({map:maps.wood,color:0xbe8e76,roughness:.34,clearcoat:.62,clearcoatRoughness:.24});
 const stripe=walnut.clone();stripe.map=maps.oak;stripe.color.set(0x936950);
 const edge=pbr(0x4b251d,.31,.04,maps.wood),black=pbr(0x271e1c,.4),wire=pbr(0x181519,.7),antique=pbr(0xae6c37,.33,.61),gold=pbr(0xe0b375,.26,.78);
 const cream=pbr(0xe9cf9e,.7,.04),porcelain=pbr(0xe5dcc8,.22,.13),teal=pbr(0x285467,.31,.15);
 const shelf=pbr(0x79452e,.45,.05,maps.oak);
 const shadowed=pbr(0x331f1b,.64);
 const crystal=new T.MeshPhysicalMaterial({color:0xc8f1ff,metalness:.76,roughness:.076,transparent:true,opacity:.49,envMapIntensity:2.88,clearcoat:1});
 const pane=new T.MeshPhysicalMaterial({color:0xabbaba,metalness:.37,roughness:.20,transparent:true,opacity:.145,envMapIntensity:2.9,depthWrite:false,roughnessMap:maps.velvet,clearcoat:.45});
 const bulb=flat(new T.Color(4.8,2.4,.83)),lace=new T.MeshStandardMaterial({color:0xffe9c4,map:maps.crochet,alphaTest:.39,side:T.DoubleSide,roughness:.91});
 const floor=new T.MeshPhysicalMaterial({map:maps.floor,color:0xe6c4a9,roughness:.33,metalness:.068,clearcoat:.58,clearcoatRoughness:.168,envMapIntensity:1.24});floor.bumpMap=maps.floor;floor.bumpScale=.0028;
 const paper=pbr(0xffffff,.84,.02,maps.wallpaper);paper.bumpMap=maps.wallpaper;paper.bumpScale=.00055;
 const curtain=pbr(0x964527,.81,.04,maps.velvet);curtain.side=T.DoubleSide;
 const tulle=new T.MeshStandardMaterial({color:0xffd295,map:maps.crochet,emissive:0xffce95,emissiveIntensity:.94,side:T.DoubleSide,transparent:true,opacity:.46,depthWrite:false});
 const sofaMat=new T.MeshPhysicalMaterial({map:maps.velvet,color:0x747045,roughness:.89,sheen:.9,sheenRoughness:.89,sheenColor:0xa99365,bumpMap:maps.velvet,bumpScale:.0036});
 const seam=pbr(0xafa370,.84,.04,maps.velvet),cushion=pbr(0xbd8142,.84,0,maps.velvet),bluePillow=pbr(0x40545a,.84,0,maps.velvet);
 const covers=[0x703d2a,0x8e3121,0x273e46,0x565335,0xc6a163,0x201c20,0x831e18,0x25474c].map(c=>pbr(c,.62,.02,maps.velvet));
 const pages=pbr(0xd2bc9b,.87),news=pbr(0xf1d2a1,.79,.02,maps.paper);news.side=T.DoubleSide;

 function item(x,y,z,start,life,scale,angle,type='book',tilt=0){
  const object=group(props,x,y,z);
  items.push({object,start,life,scale,angle,tilt,type,home:object.position.clone()});return object
 }
 // Side-lit damask and Hungarian point floor.
 box(fixed,paper,0,-.263,-.093,6.23,2.91,.052).castShadow=false;
 for(let side of [-1,1]){
  box(fixed,paper,side*3.11,-.26,2.46,.07,2.92,5.17).castShadow=false;
  for(const [y,h,z,d,m] of [[-1.631,.099,.002,.063,edge],[-1.57,.021,.002,.077,walnut],[1.075,.096,-.014,.064,cream],[1.006,.024,-.018,.052,gold]]){
   box(fixed,m,0,y,z-.012,6.18,h,d).castShadow=false;
   box(fixed,m,side*3.009,y,2.33,d,h,4.67).castShadow=false;
  }
 }
 box(fixed,floor,0,-1.723,2.18,6.32,.086,5.36).castShadow=false;
 box(fixed,cream,0,1.169,2.25,6.4,.09,5.15).castShadow=false;
 // The sill projects into frame at the left; the sun's disk later becomes a low sky.
 box(fixed,flat(new T.Color(4.1,2.46,1.24)),-3.023,.052,1.557,.034,1.998,2.57).castShadow=false;
 for(let z of [.28,1.48,2.83])box(fixed,cream,-2.956,.045,z,.087,2.13,.091).castShadow=false;
 for(let y of [-.965,.424,1.032])box(fixed,cream,-2.956,y,1.55,.088,.078,2.61).castShadow=false;
 box(fixed,cream,-2.922,-1.016,1.52,.347,.069,2.75,.009).castShadow=false;
 for(let i=0;i<18;i++)box(fixed,cream,-2.898,-1.305,.63+i*.089,.144,.442,.069,.024,1).castShadow=false;
 const sheer=mesh(room,clothSurface(160,12,(a,b)=>[-2.82+.061*Math.cos(a*28*PI)+.056*Math.sin(b*5+a*26),-.98+2.023*b+.014*Math.cos(a*28*PI),a*2.64+.22]),tulle);
 sheer.castShadow=false;
 for(const j of [0,1]){
  const drape=mesh(fixed,clothSurface(72,22,(a,b)=>{
   let v=Math.pow(Math.abs(b-.52)*1.84,1.4);
   return [-2.704+.083*Math.sin(a*14*PI)*(.54+.76*v)+.121*Math.sin(b*4+7*a),-1.61+2.692*b+.043*Math.sin(a*24),j===0?.01+a*(.32+.39*v):2.94-a*(.39+.43*v)]
  }),curtain);drape.castShadow=false;
 }

 // Sofa. Individual piped seat panels and button indentations catch grazing light.
 const sofa=group(fixed,0,-1.68,.515);
 for(let i of [-1,1])for(let j of [-1,1]){
  cyl(sofa,edge,i*1.09,.094,j*.287,.061,.031,.189,12).rotation.z=i*-.112;
  cyl(sofa,antique,i*1.09,.027,j*.287,.034,.034,.028,12);
 }
 box(sofa,walnut,0,.211,0,2.432,.148,.801,.028);
 box(sofa,edge,0,.292,.01,2.46,.052,.85,.014);
 box(sofa,sofaMat,0,.564,-.262,2.34,.757,.305,.127,4).rotation.x=-.092;
 for(const s of [-1,0,1]){
  let x=s*.721;
  const g=group(sofa,x,0,0);
  box(g,sofaMat,0,.395,.095,.723,.206,.718,.086,4);
  tube(g,seam,[[-.345,.398,.369],[-.341,.398,.429],[0,.397,.455],[.339,.397,.429],[.343,.398,.369]],.0052,24);
  const back=group(g,0,.667,-.128);back.rotation.x=-.13;
  const cushionSurf=new T.PlaneGeometry(.729,.533,35,24);
  const p=cushionSurf.getAttribute('position');
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i);
   let z=.016+.101*Math.pow(Math.max(.00001,(1-(2*x/.729)**4)*(1-(2*y/.533)**4)),.36);
   for(let a of [-1,1])for(let b of [-1,1]){
    let xx=x-a*.163,yy=y-b*.105;
    z-=.059*Math.exp(-530*(xx*xx+yy*yy))+.018*Math.exp(-95*(xx*xx+yy*yy))*Math.cos(xx*72)*Math.cos(yy*69)
   }
   p.setZ(i,z)
  }
  cushionSurf.computeVertexNormals();mesh(back,cushionSurf,sofaMat);
  for(let a of [-1,1])for(let b of [-1,1])ball(back,seam,a*.163,b*.105,.066,.019,.019,.015,10);
  tube(back,seam,[[-.346,-.169,.046],[-.346,.143,.064],[-.334,.234,.058],[0,.256,.062],[.334,.234,.058],[.346,.143,.064],[.346,-.169,.046]],.0053,35);
 }
 for(let s of [-1,1]){
  const x=s*1.153;
  box(sofa,sofaMat,x,.459,0,.153,.429,.805,.062,3);
  box(sofa,walnut,x,.653,0,.209,.066,.928,.028,3).rotation.x=.027;
  box(sofa,edge,x,.417,.401,.178,.326,.038,.013);
  box(sofa,walnut,x,.426,.416,.137,.28,.024,.011);
  const pillow=group(sofa,s*.84,.668,.129);pillow.rotation.set(-.19,.28*s,.21*s);
  box(pillow,s>0?cushion:bluePillow,0,0,0,.416,.392,.174,.084,4);
  tube(pillow,s>0?seam:cream,[[-.231,0,0],[-.221,.196,0],[0,.212,.003],[.222,.196,0],[.231,0,0],[.222,-.19,0],[0,-.215,0],[-.22,-.19,0]],.0054,44,6,true);
  ball(pillow,antique,0,.01,.087,.019,.019,.007);
  for(let t of [-1,1])for(let j=0;j<8;j++){
    tube(pillow,s>0?seam:cream,[[t*.212,-.19,.0],[t*.214,-.209,.0],[t*(.221+.011*Math.cos(j)),rand()*.034-.26,.01*Math.sin(j)]],.0018,4,4)
  }
 }
 const throwCloth=clothSurface(35,27,(s,y)=>{
  let a=s*.493;return [.907+Math.min(a,.345)+.028*Math.sin(Math.min(1,a/.24)*PI),.696-.05*Math.sin(y*9.42)**2-.019*Math.sin(y*30)-Math.max(0,a-.29)*1.55,.009+.436*y]
 });
 mesh(sofa,throwCloth,lace);
 // Back wall pendulum clock with brass dial and hand-painted indices.
 const clock=group(fixed,-2.19,.266,.043);
 box(clock,walnut,0,0,0,.394,.736,.197,.027);
 box(clock,edge,0,.38,0,.435,.052,.23,.01);
 box(clock,walnut,0,.405,0,.39,.028,.203,.009);
 box(clock,edge,0,-.371,0,.399,.029,.203,.009);
 box(clock,shadowed,0,-.173,.1,.322,.298,.021);
 const pendulum=group(room,-2.19,.27,.169);
 box(pendulum,gold,0,-.127,0,.014,.28,.012);
 ball(pendulum,gold,0,-.213,.012,.071,.071,.021,20);
 hoop(pendulum,antique,0,-.213,.03,.046,.004);
 box(clock,pane,0,-.17,.166,.312,.277,.005).castShadow=false;
 mesh(clock,new T.CircleGeometry(.166,48),pbr(0xfff3c9,.6,0,maps.clock),0,.155,.125);
 hoop(clock,gold,0,.155,.128,.171,.012,40);
 const second=group(room,-2.19,.421,.191);
 box(second,black,0,.059,0,.006,.157,.007);
 for(let i of [1,2]){
  const h=group(clock,0,.155,.141);h.rotation.z=i===1?.995:-1.07;
  box(h,wire,0,.048,0,.013,.092+.027*i,.007,.003,1)
 }
 // Working television, separate tuner, channel knobs and perforated grille.
 const tv=item(-2.274,-.883,.642,47.11,2.57,.292,-2.329,'tv',.19);tv.rotation.y=.272;
 const stand=group(fixed,-2.274,-1.171,.622);stand.rotation.y=.272;
 box(stand,walnut,0,-.076,0,.994,.049,.697,.021);box(stand,shelf,0,-.301,0,.865,.043,.527,.014);
 for(let s of [-1,1])for(let j of [-1,1]){let leg=cyl(stand,edge,s*.409,-.282,j*.236,.034,.014,.447,12);leg.rotation.z=s*.109}
 const doily=clothSurface(36,24,(x,y)=>[(x-.5)*1.161,-.042-.012*Math.cos(y*41)-Math.max(Math.abs(x-.5)-.417,0)*1.78,(y-.5)*.665]);
 mesh(stand,doily,lace);
 box(tv,walnut,0,0,0,.889,.63,.496,.049,4);
 box(tv,black,0,0,.239,.866,.595,.089,.044,3);
 box(tv,antique,-.079,.009,.275,.654,.514,.029,.052);
 box(tv,wire,-.079,.009,.292,.622,.478,.032,.042);
 const crt=new T.ShaderMaterial({uniforms:u,vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float clockTime;varying vec2 p;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,71.23)))*4125.989);}
 void main(){vec2 q=2.*p-1.;float noise=h(floor(p*vec2(286.,218.))+floor(clockTime*23.));float l=.26+.63*noise+.12*sin(p.y*760.)+.19*sin(p.y*19.-clockTime*5.6);
 l*=1.-.49*dot(q,q);l+=.36*exp(-2.6*length(q-vec2(-.55,.72)));
 gl_FragColor=vec4(vec3(.54,.84,1.12)*l+.039,1.);}`});
 mesh(tv,clothSurface(38,22,(a,b)=>{let x=a*2-1,y=b*2-1;return [-.078+.296*x*(1-.095*y**6),.009+.229*y*(1-.117*x**6),.318+.061*(1.-.66*x*x-.66*y*y)]}),crt);
 box(tv,stripe,.324,0,.294,.157,.555,.047,.011);
 for(let i=0;i<2;i++){
  let y=.183-.12*i;
  for(const [m,r,z]of [[gold,.054,.318],[wire,.043,.333]])cyl(tv,m,.325,y,z,r,r,.029,22).rotation.x=PI/2;
  box(tv,cream,.325,y,.353,.005,.058,.004).rotation.z=i-.43
 }
 for(let i=0;i<17;i++)box(tv,black,.324,-.022-i*.013,.318,.124,.0065,.011);
 for(let i=0;i<4;i++)box(tv,antique,-.28+i*.086,-.259,.293,.047,.011,.026);
 for(let s of [-1,1])tube(tv,antique,[[0,.309,0],[s*.148,.493,.062],[s*.28,.69,.122]],.0049,5,5);
 tube(stand,wire,[[.24,-.08,-.21],[.18,-.32,-.36],[.26,-.489,-.4],[.48,-.497,-.403]],.0061,12);
 // Pleated silk standard lamp with a scalloped fringe.
 const lamp=item(-1.514,-.796,.751,47.45,3.12,.137,2.54,'lamp',-.41);
 lathe(lamp,antique,0,-.884,0,[[.01,0],[.207,.013],[.217,.039],[.198,.056],[.117,.067],[.067,.101],[.043,.143],[.019,.16],[.016,1.376],[.045,1.385],[.042,1.421],[.008,1.45]]);
 const shadeM=new T.MeshStandardMaterial({map:maps.velvet,color:0xd78432,emissive:0xff6518,emissiveIntensity:1.03,roughness:.8,side:T.DoubleSide});
 const shade=clothSurface(128,14,(a,b)=>{let th=TAU*a,r=.302-.141*b+.013*Math.sin(48*th)+.008*Math.sin(b*PI);return [r*Math.cos(th),.531+.424*b+.017*Math.sin(8*th)*(1-b),r*Math.sin(th)]});
 mesh(lamp,shade,shadeM).castShadow=false;ring(lamp,gold,0,.954,0,.16,.009);
 const tassel=pbr(0xec9d38,.83);
 for(let i=0;i<114;i++){
  let a=TAU*i/114,x=.3*Math.cos(a),z=.3*Math.sin(a),y=.53+.016*Math.sin(a*8);
  cyl(lamp,i%3?tassel:antique,x,y-.041,z,.0021,.0038,.084+.018*Math.cos(a*8),4).castShadow=false
 }
 ball(lamp,bulb,0,.723,0,.061,.093,.061).castShadow=false;
 // Separate hardcover books, also used as flying props.
 function book(p,m,w,h,dep){
  box(p,pages,0,0,0,w*.83,h*.952,dep*.95);
  for(let s of [-1,1])box(p,m,s*w*.445,0,0,w*.095,h,dep);
  box(p,m,0,0,dep*.485,w,h,.021,.008,1);
  for(let t of [-.394,-.326,.221,.265,.403])box(p,gold,0,h*t,dep*.542,w*.87,.004,.003);
  for(let i=0;i<3;i++)box(p,gold,0,h*.044+.013*i,dep*.542,w*(.72-rand()*.29),.004,.004);
  for(const s of [-1,1]){
   box(p,gold,w*.499*s,h*.384,0,.003,.0027,dep*.83);
   box(p,gold,w*.499*s,-h*.384,0,.003,.0027,dep*.83);
   for(let j of [-1,1])box(p,gold,w*.499*s,0,dep*.414*j,.003,h*.771,.0025);
   for(let k=0;k<2;k++){let r=hoop(p,gold,w*.499*s,h*.154,0,.039,.0019,8);r.rotation.y=PI/2;r.rotateZ(k*PI/8)}
  }
 }
 // Veneered wall unit and china. The shelf, stemware and books transform independently.
 const cabinet=item(2.315,-.506,.235,46.97,3.07,.124,1.04,'cabinet',.29);
 box(cabinet,shelf,0,0,-.218,1.457,2.209,.04);
 for(let s of [-1,1]){
  box(cabinet,walnut,s*.707,0,0,.051,2.228,.455,.006,1);
  box(cabinet,edge,s*.704,0,.23,.051,2.224,.021);
  box(cabinet,walnut,s*.345,-.778,.131,.678,.592,.311,.018);
  box(cabinet,stripe,s*.343,-.778,.29,.612,.52,.019,.006,1);
  box(cabinet,walnut,s*.343,-.778,.303,.558,.472,.016);
  box(cabinet,gold,s*.077,-.638,.331,.078,.011,.031);
  box(cabinet,edge,s*.58,-1.13,.122,.081,.099,.079);
 }
 for(let y of [-1.093,-.463,.008,.419,.756,1.11]){
  let d=y<-.4?.635:.473;
  box(cabinet,walnut,0,y,(d-.48)*.5,1.479,.044,d,.008,1);
  box(cabinet,antique,0,y,d-.235,1.46,.009,.013)
 }
 for(let i=0;i<2;i++){
  const cx=(i-.5)*.674;
  box(cabinet,walnut,cx,.935,.119,.656,.29,.232,.011);
  box(cabinet,antique,cx,.81,.25,.097,.017,.031);
  box(cabinet,pane,cx,.386,.226,.645,.725,.021).castShadow=false;
  for(let s of [-1,1])box(cabinet,stripe,cx+s*.328,.38,.23,.029,.736,.028);
  box(cabinet,gold,cx-(i-.52)*.539,.214,.259,.017,.118,.024)
 }
 let column=-.651;
 for(let i=0;i<22;i++){
  let z=.06+rand()*.045,h=.243+rand()*.13,w=.041+rand()*.04;
  const x=column+.5*w;if(x>.651)break;
  const home=[2.315+x,-.943+h*.5,.235+z];
  const obj=i%3===0?item(...home,46.94+rand()*3.52,1.64+rand()*.85,.28+rand()*.23,i*1.63,'book',rand()*1.5):group(cabinet,x,-.437+h*.5,z);
  book(obj,covers[Math.floor(rand()*covers.length)],w,h,.224);column+=w+.003;
 }
 function goblet(p,material,scale=1){
  let g=group(p);g.scale.setScalar(scale);
  const cup=lathe(g,material,0,0,0,[[.008,0],[.048,.004],[.045,.008],[.016,.012],[.009,.028],[.005,.066],[.008,.076],[.016,.081],[.012,.088],[.03,.099],[.052,.117],[.059,.149],[.055,.183],[.049,.207],[.046,.208],[.052,.177],[.054,.146],[.049,.12],[.028,.107],[0,.1]],18);
  cup.castShadow=false;
  const P=cup.geometry.getAttribute('position');
  for(let j=0;j<P.count;j++){
   let f=Math.floor(j/20);
   if(P.getY(j)>.11&&P.getY(j)<.18&&f%2){P.setX(j,P.getX(j)*.88);P.setZ(j,P.getZ(j)*.88)}
  }
  cup.geometry.computeVertexNormals();
  ring(g,material,0,.207,0,.048,.00185,20).castShadow=false;
  for(let k=0;k<8;k++){
   let a=TAU*k/8;
   const vec=(a,y,r)=>[Math.cos(a)*r,y,Math.sin(a)*r];
   tube(g,material,[vec(a,.118,.05),vec(a+.38,.16,.056),vec(a+.785,.118,.05)],.0016,5,4).castShadow=false
  }
 }
 for(let k=0;k<9;k++){
  let x=-.58+k*.145;
  const glass=item(2.315+x,.042,.338,47.48+k*.327,2.63,.772+rand()*.42,k*2.316+.541,'glass',rand()*.7-.25);
  goblet(group(glass,0,-.103,0),crystal,.89+rand()*.347);
  const gp=group(cabinet,x,.444,-.058);goblet(gp,crystal,1.239)
 }
 for(let j=0;j<4;j++){
  let x=-.474+j*.31;
  const dish=group(cabinet,x,.202,-.123);dish.rotation.x=1.431;
  lathe(dish,porcelain,0,0,0,[[0,0],[.075,0],[.149,.048],[.153,.051],[.151,.055],[.071,.013],[0,.013]],36);
  ring(dish,teal,0,.047,0,.138,.007,32);ring(dish,gold,0,.022,0,.092,.005,32);
  for(let k=0;k<9;k++)ball(dish,teal,.112*Math.cos(k*TAU/9),.039,.112*Math.sin(k*TAU/9),.012,.006,.012,6);
 }
 for(let i=0;i<6;i++){
  let x=-.516+i*.198;
  lathe(cabinet,porcelain,x,.034,.125,[[0,.001],[.043,.001],[.064,.054],[.071,.113],[.067,.113],[.059,.056],[.04,.01],[0,.01]],18);
  ring(cabinet,gold,x,.146,.125,.069,.0034);
  hoop(cabinet,porcelain,x+.072,.106,.125,.027,.006,14)
 }
 // Paperbacks, teacup and a folded newspaper on a polished coffee table.
 const desk=group(fixed,.61,-1.227,1.695);desk.rotation.y=-.204;
 box(desk,walnut,0,0,0,1.132,.065,.61,.026);
 box(desk,stripe,0,-.251,0,.976,.026,.484,.011);
 for(let s of [-1,1])for(let j of [-1,1]){
  const leg=cyl(desk,edge,s*.46,-.239,j*.207,.035,.016,.405,12);leg.rotation.z=s*.135
 }
 const paperbook=group(desk,-.183,.064,.01);book(paperbook,covers[2],.064,.33,.246);paperbook.rotation.z=PI/2;paperbook.rotation.x=.17;
 lathe(desk,porcelain,.347,.033,-.054,[[0,0],[.052,0],[.113,.018],[.115,.023],[.061,.012],[0,.012]]);
 lathe(desk,porcelain,.347,.044,-.054,[[.007,0],[.034,0],[.065,.079],[.072,.119],[.069,.121],[.061,.08],[.03,.006],[0,.006]]);
 ring(desk,teal,.347,.159,-.054,.071,.004);
 ring(desk,gold,.347,.149,-.054,.069,.0021);
 hoop(desk,porcelain,.424,.11,-.054,.028,.006,14);
 cyl(desk,edge,.347,.138,-.054,.064,.06,.007);
 // A trailing plant softens the hard lines of the upper case.
 const ivy=group(cabinet,.263,1.128,.086);
 lathe(ivy,teal,0,0,0,[[0,0],[.089,0],[.119,.126],[.136,.141],[.138,.161],[.112,.161],[.107,.106],[0,.105]]);
 ring(ivy,gold,0,.141,0,.134,.004);
 const shrub=rng(567),foliage=[pbr(0x37492c),pbr(0x727033),pbr(0x586942)];
 for(let i=0;i<7;i++){
  let a=i*TAU/7,k=Math.cos(a),j=Math.sin(a);
  let f=t=>[k*.272*t,.145+.25*Math.sin(t*3.14)-.164*t*t,j*.239*t];
  tube(ivy,foliage[i%3],[f(0),f(.31),f(.65),f(1)],.003,10,4);
  for(let m=0;m<9;m++){
   let a=m/9+.11,p=f(a);
   let leaf=ball(ivy,foliage[Math.floor(shrub()*3)],p[0],p[1],p[2],.011,.055,.031,8);
   leaf.rotation.set(shrub()*.85,shrub()*PI*.85,shrub()+.9)
  }
 }
 for(let i=0;i<27;i++){
  const sheet=item(.604+rand()*.244,-1.186+i*.00066,1.719+rand()*.04,47+rand()*3.89,1.06+rand()*1.16,.132+rand()*.24,i*2.229,'leaf',rand()*2);
  sheet.rotation.set(-PI/2,0,-.25+rand()*.07);mesh(sheet,clothSurface(6,7,(x,y)=>[(x-.5)*.201,(y-.5)*.294,.022*y*y-.007*Math.sin(x*5)]),news)
 }
 // A handful of parquet staves leave the floor before the lens reaches the central fold.
 for(let i=0;i<16;i++){
  let p=item(.09+rand()*.83,-1.73,1+rand(),47.14+rand()*3.64,1.64+rand()*.36,.165+rand()*.17,i*3.913,'plank',rand()*1.75);
  box(p,walnut,0,0,0,.062,.384,.016,.006,1);p.rotation.x=PI/2
 }
 // Crystal chandelier. Its silhouette returns in the upper atmosphere of the rug.
 const lightFitting=group(fixed,.17,1.107,2.54);
 cyl(lightFitting,antique,0,-.128,0,.018,.013,.27,10);
 ball(lightFitting,antique,0,-.295,0,.096,.073,.096,16);
 for(let i=0;i<6;i++){
  const arm=group(lightFitting);arm.rotation.y=TAU*i/6;
  tube(arm,gold,[[0,-.283,0],[.163,-.413,0],[.289,-.401,0],[.41,-.314,0]],.012,16);
  lathe(arm,cream,.411,-.309,0,[[.024,0],[.069,.034],[.098,.108],[.115,.169],[.122,.183]],18);
  ball(arm,bulb,.411,-.151,0,.054,.076,.054,12);
  for(let k=0;k<4;k++)ball(arm,crystal,.178+.034*k,-.482+.022*k,.0,.017,.054,.017,8).castShadow=false
 }
 // Fringe at both selvages, individually knotted.
 for(let s of [-1,1])for(let i=0;i<222;i++){
  const y=-.828+1.651*i/222,x=s*1.495,randx=.014+rand()*.022;
  tube(fixed,i%5?cream:antique,[[x,y,0],[x+s*.012,y-.001,.002],[x+s*randx,y-rand()*.013,-rand()*.009]],.00186,3,4).castShadow=false
 }
 bake(fixed);for(let it of items){
  bake(it.object);it.rest=it.object.quaternion.clone();
  if(it.type==='glass')it.object.traverse(o=>{if(o.isMesh)o.userData.glass=true})
 }
 // The light is clipped by a broad sash and a second opening. Ambient bounce remains in the darks.
 const seen=new Set();
 const apply=o=>{
  if(!o.isMesh||seen.has(o.material)||!(o.material.isMeshStandardMaterial||o.material.isMeshPhysicalMaterial))return;
  seen.add(o.material);
  o.material.onBeforeCompile=shader=>{
   shader.uniforms.sceneTime=u.clockTime;
   shader.uniforms.cabinetProbe=u.inverted;
   shader.vertexShader='varying vec3 posRoom;\n'+shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n posRoom=(modelMatrix*vec4(transformed,1.)).xyz;');
   shader.fragmentShader=`varying vec3 posRoom;
   uniform float sceneTime;
   uniform sampler2D cabinetProbe;
   float gate(float x,float a,float b,float soft){return smoothstep(a-soft,a+soft,x)*(1.-smoothstep(b-soft,b+soft,x));}
   float lampBeam(vec3 p){
    vec2 q=p.yz+vec2(.235,.464)*(p.x+3.12);
    float x=q.y+.06*q.x-.36;
    float f=gate(x,0.,1.21,.06)+gate(x,1.31,2.37,.085);
    return f*gate(q.x,-1.05,.96,.13)*(1.-.67*gate(q.x,.376,.475,.065))*(.86+.14*sin(q.y*16.64+sin(q.x*1.4)));
   }
   `+shader.fragmentShader.replace('#include <opaque_fragment>',`
    float mask=lampBeam(posRoom);
    float darken=mix(.63,1.,smoothstep(.015,.26,min(3.12-abs(posRoom.x),posRoom.y+1.68)));
    vec3 light=vec3(.292,.378,.565)+mask*vec3(1.08,.943,.729);
    outgoingLight*=mix(light*darken,vec3(.94),smoothstep(40.,46.,sceneTime));
    if(posRoom.y< -1.671 && sceneTime<20.){
     vec3 R=reflect(normalize(posRoom-cameraPosition),vec3(0.,1.,0.));
     vec3 q=posRoom+R*min(8.,posRoom.z/max(.1,-R.z));
     vec2 st=vec2(.5+q.x*.147,.52+.287*q.y);
     vec3 virtualRoom=(texture2D(cabinetProbe,st+vec2(-.007,0.)).rgb+texture2D(cabinetProbe,st+vec2(.007,0.)).rgb+texture2D(cabinetProbe,st+vec2(0.,.022)).rgb)*.333;
     outgoingLight+=.097*min(virtualRoom,vec3(1.75))*(1.-smoothstep(-.19,.12,q.y));
    }
    #include <opaque_fragment>`)
  }
 };
 room.traverse(apply);props.traverse(apply);
 const right=v(),up=v(),ax=v(),temp=v(),rot=new T.Quaternion(),quat=new T.Quaternion(),angles=new T.Euler();
 const animate=t=>{
  const interior=t<23;
  room.visible=interior;
  props.visible=interior||(t>46.8&&t<53);
  pendulum.rotation.z=.196*Math.sin(t*PI);second.rotation.z=-Math.floor(t)*PI/30;
  blue.intensity=.252+.026*Math.cos(132*t)+.021*Math.cos(37*t);
  flame.intensity=.974+.023*Math.cos(t*5.24);
  sheer.position.x=.028*Math.sin(t*1.017);
  portLight.intensity=.214*smooth(45,48,t);plumLight.intensity=.072*smooth(45,48,t);
  const basis=cam.matrixWorld;
  right.setFromMatrixColumn(basis,0);up.setFromMatrixColumn(basis,1);ax.copy(cam.position).normalize();
  for(const it of items){
   const {object,start,life,scale,angle,type,tilt}=it;
   if(interior){
    if(object.parent!==props){props.add(object);object.traverse(o=>{if(o.userData.glass)o.material=crystal})}
    object.visible=true;object.position.copy(it.home);object.scale.setScalar(1);object.quaternion.copy(it.rest);continue
   }
   let x=clamp((t-start)/life);
   object.visible=x>0&&x<1;if(!object.visible)continue;
   if(type==='glass'&&object.parent!==crystalScene){crystalScene.add(object);object.traverse(o=>{if(o.userData.glass)o.material=refractionMaterial})}
   let rad=.577*Math.pow(1.-x,1.36),a=angle+3.45*x*x+1.31*x;
   const z=cam.position.length()*1.25*(1-x)**1.74-.421*x**5;
   object.position.copy(ax).multiplyScalar(z).addScaledVector(right,1.275*Math.cos(a)*rad).addScaledVector(up,Math.sin(a)*rad);
   const deform=smooth(.612,.93,x),s=scale*(1.197-.736*x)*(1.-smooth(.694,1.,x)*.996);
   object.scale.set(s*(1-.53*deform),s*(1+1.55*deform),s*(1-.57*deform));
   angles.set(.15+.67*Math.sin(tilt+x*TAU),tilt+.38*x,.23+tilt+a-PI*.5+(type==='leaf'?4.2*x:0),'ZXY');
   if(type==='tv'||type==='cabinet'||type==='lamp')angles.set(.15-.33*x,tilt+.25*Math.sin(5*x),tilt+1.78*(x-.6),'ZXY');
   if(type==='glass')angles.set(.36*Math.sin(tilt+x*6.28),-.23+.42*x,.04+tilt+Math.sin(angle)*.8+(x-.6)*3.2,'ZXY');
   object.quaternion.copy(cam.quaternion).multiply(quat.setFromEuler(angles));
  }
 };
 return {room,props,crystalScene,update:animate}
}
