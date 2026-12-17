import {T, TAU, PI, V, filmTime, mesh, mtl, box, plane, group, lathe, path, tex, seed, newCanvas, ease, mix, pageY, AX, AY, AZ, AS, Atilt, glyph, U} from './common.js';
import {PW,PH,paperArt,dropCapShape} from './artwork.js';

const hinge=.432;
// Freeze furniture in material batches. Keep moving leaves, wax and glass separate.
function batchFurniture(root){
 const byMaterial=new Map();
 root.updateWorldMatrix(true,true);
 root.traverse(o=>{
   if(!o.isMesh||o.material.transparent||!o.material.isMeshStandardMaterial||o.scale.x>=10)return;
   const list=byMaterial.get(o.material)||[];list.push(o);byMaterial.set(o.material,list);
 });
 for(const [material,objects] of byMaterial){
   if(objects.length<4)continue;
   const points=[],normal=[],uv=[],index=[],v=V(),n=V();
   for(const obj of objects){
     const g=obj.geometry,base=points.length/3;
     const m=new T.Matrix3().getNormalMatrix(obj.matrixWorld);
     for(let j=0;j<g.attributes.position.count;j++){
       v.fromBufferAttribute(g.attributes.position,j).applyMatrix4(obj.matrixWorld);
       n.fromBufferAttribute(g.attributes.normal,j).applyNormalMatrix(m);
       points.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z);
       uv.push(g.attributes.uv.getX(j),g.attributes.uv.getY(j));
     }
     if(g.index)for(let k=0;k<g.index.count;k++)index.push(base+g.index.getX(k));
     else for(let k=0;k<g.attributes.position.count;k++)index.push(base+k);
     obj.removeFromParent();
   }
   const joined=new T.BufferGeometry();
   joined.setAttribute('position',new T.Float32BufferAttribute(points,3));joined.setAttribute('normal',new T.Float32BufferAttribute(normal,3));joined.setAttribute('uv',new T.Float32BufferAttribute(uv,2));joined.setIndex(index);
   const piece=mesh(root,joined,material);piece.receiveShadow=piece.castShadow=true;
 }
}
function contact(g,x,z,w,d,s=.86,round=.15){
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
   uniforms:{strength:U(s),rounding:U(round)},vertexShader:'varying vec2 pos;void main(){pos=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 pos;uniform float strength,rounding;void main(){vec2 q=abs(pos);float x=mix(max(q.x,q.y),length(q),rounding);gl_FragColor=vec4(.003,.001,.0005,strength*(1.-smoothstep(.37,1.,x)));}`});
 return plane(g,mat,x,.006,z,w,d);
}
function pageSheet(g,side,mat,ybias,detail){
 const geo=new T.PlaneGeometry(PW,PH,detail,Math.round(detail*.54)),ps=geo.attributes.position;
 const org=new Float32Array(ps.count*3);
 for(let j=0;j<ps.count;j++){
   const x=side*PW*.5+ps.getX(j),z=-ps.getY(j);
   const y=pageY(x,z)-hinge+ybias;
   ps.setXYZ(j,x,y,z);org.set([x,y,z],3*j);
 }
 geo.computeVertexNormals();
 const page=mesh(g,geo,mat);
 page.receiveShadow=true;
 return t=>{
   const sweep=(ease(2.2,7.45,t)*(1-ease(14,16.51,t))+.44*ease(50.1,51.66,t))*(1-ease(51.68,52.1,t));
   const wave=Math.sin(2.815*t+side*1.1);
   for(let j=0;j<ps.count;j++){
     const x=org[3*j],z=org[3*j+2],f=(Math.abs(x)/PW)**3;
     const k=(.065+.065*Math.sin(4.25*t+side+.87*z)+.029*wave)*(1+.52*Math.sin(2.8*z+side+t));
     const flex=f*sweep*(k+.018*Math.cos(5.92*t+2.8*x+.71*z));
     const close=ease(50.44,51.87,t);
     ps.setXYZ(j,x-side*flex*.15,mix(org[3*j+1]+flex,.411-hinge+ybias,close),z);
   }
   ps.needsUpdate=true;geo.computeVertexNormals();
 };
}
function bookHalf(parent,side,mat,quality){
 const g=group(parent,0,hinge,0),x=PW*.5*side;
 const cover=box(g,mat.leather,x,.076-hinge,0,PW+.142,.139,PH+.18,.034);
 cover.receiveShadow=cover.castShadow=true;
 const block=new T.PlaneGeometry(PW,.192,38,1);
 const sides=mesh(g,block,mat.sheets);sides.position.set(x,.235-hinge,0);
 for(let i=0;i<block.attributes.position.count;i++){
   const p=block.attributes.position,x0=x+p.getX(i),z=PH/2;
   p.setXYZ(i,p.getX(i),(p.getY(i)>0?pageY(x0,z)-.004:.137)-.235,z);
 }
 block.computeVertexNormals();
 mesh(g,block,mat.sheets,x,.235-hinge,0).scale.z=-1;
 const buried=box(g,mat.sheets,x,.176-hinge,0,PW-.006,.094,PH-.016);
 const edge=box(g,mat.sheets,side*(PW-.01),.222-hinge,0,.018,.161,PH-.025);
 const at=block.attributes.position,frontY=at.array.slice();
 const foil=box(g,mat.brass,x,.153-hinge,side*PH*.502,PW+.021,.011,.026);
 const frame=box(g,mat.gilt,x,.113-hinge,0,PW+.123,.012,PH+.161,.005);frame.castShadow=true;
 if(side<0){
   const deco=plane(g,mat.foil,x,.0051-hinge,0,PW+.08,PH+.115,PI*.5);
   deco.rotation.z=PI;deco.receiveShadow=true;
 }
 const pg=mtl('#fff5dc',.795,0,{map:paperArt(side,quality==='low'?1536:2128),bumpMap:mat.micro,bumpScale:.00192,side:T.DoubleSide});
 pg.onBeforeCompile=s=>{
   s.uniforms.filmtime=filmTime;
   s.uniforms.shadowStamp=U(mat.mask);s.uniforms.capPage=U(Math.max(0,side));
   s.fragmentShader='uniform float filmtime;uniform sampler2D shadowStamp;uniform float capPage;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      vec2 gxy=vMapUv;
      vec2 edge=smoothstep(vec2(0.),vec2(.031),min(gxy,1.-gxy));
      float fibers=texture2D(bumpMap, vBumpMapUv).r-.5;
      float fiber2=texture2D(bumpMap,vBumpMapUv*.322+vec2(.28,.17)).r-.52;
      diffuseColor.rgb*=1.+.89*fibers+.784*fiber2;
      float ink=1.-smoothstep(.015,.095,diffuseColor.r);
      diffuseColor.rgb*=vec3(1.)-ink*vec3(.29,.13,.02);
      vec2 lines=floor(gxy*vec2(64.,30.));
      float m=fract(59.2*fract(dot(lines,vec2(.121273,.298662))));
      float dissolving=smoothstep(2.02+m*7.6,4.5+m*7.6,filmtime)*(1.-smoothstep(40.,41.,filmtime));
      float imprint=(1.-smoothstep(.004,.117,diffuseColor.r))*dissolving;
      diffuseColor.rgb+=vec3(.351,.22,.107)*imprint*(1.+fibers*.9);
      if(capPage>.5){
        float levitation=smoothstep(.48,1.76,filmtime)*(1.-smoothstep(37.,41.,filmtime));
        float softness=.0024+levitation*.021;
        float shadowStrength=(1.-smoothstep(1.96,3.53,filmtime))+smoothstep(41.,42.,filmtime);
        vec2 page=vec2(gxy.x*2.37-.626,(gxy.y-.5)*3.35-.63);
        vec2 projected=page-vec2(.013,-.005)-levitation*vec2(.141+.009*sin(7.1*filmtime),-.112);
        vec2 uvShadow=vec2(.5)+projected/(.315*1.2427);
        if(shadowStrength>.01&&abs(uvShadow.x-.5)<.722&&abs(uvShadow.y-.5)<.722) {
          float mip=2.4+3.38*levitation;
          float penumbra=textureLod(shadowStamp,uvShadow,mip).a;
          penumbra+=textureLod(shadowStamp,uvShadow+vec2(softness,0.),mip).a;
          penumbra+=textureLod(shadowStamp,uvShadow+vec2(-softness,0.),mip).a;
          penumbra+=textureLod(shadowStamp,uvShadow+vec2(0.,softness),mip).a;
          penumbra+=textureLod(shadowStamp,uvShadow+vec2(0.,-softness),mip).a;
          diffuseColor.rgb*=1.-.126*penumbra*shadowStrength;
        }
      }
      float lightEdge=1.-min(edge.x,edge.y);
      float flicker=.86+.05*sin(filmtime*12.7)+.05*sin(filmtime*5.27);
      totalEmissiveRadiance += (.003+.072*lightEdge)*vec3(1.,.48,.143)*flicker;
   `);
 };
 const flex=pageSheet(g,side,pg,0,54);
 const under=mtl('#ccb386',.79,0,{side:T.DoubleSide,map:mat.micro});
 const underLeaf=pageSheet(g,side,under,-.009,32);
 const update=t=>{
   const flat=ease(50.44,51.87,t);
   for(let i=0;i<at.count;i++){
     const y=frontY[i*3+1];at.setY(i,y>-.071?mix(y,.411-.235,flat):y);
   }
   at.needsUpdate=true;
   buried.scale.y=.094+.169*flat;buried.position.y=.176-hinge+.0845*flat;
   edge.scale.y=.161+.092*flat;edge.position.y=.222-hinge+.046*flat;
   flex(t);underLeaf(t);
 };
 for(let a=0;a<2;a++){
   const z=(a?1:-1)*1.064;
   const cl=group(g,side*(PW-.106),.115-hinge,z);
   box(cl,mat.gilt,0,.026,0,.427,.081,.222,.023);
   box(cl,mat.gilt,side*.185,.094,0,.073,.174,.214,.024);
   const clasp=mesh(cl,new T.CylinderGeometry(.038,.038,.245,12),mat.brass,side*.184,.178,0);clasp.rotation.x=PI/2;
   for(let n=-1;n<=1;n++)mesh(cl,new T.SphereGeometry(.024,8,6),mat.gilt,n*.097,.07,0);
 }
 return {g,update};
}

function makeCap(parent,mat,portal){
 const groupA=group(parent,AX,AY,AZ);
 const geo=glyph('А',.042,true);
 const ink=mtl('#2c170f',.42,.81,{bumpMap:mat.hide,bumpScale:.016,roughnessMap:mat.worn});
 const power=U(0);
 ink.onBeforeCompile=s=>{
   s.uniforms.windowImage=portal.color;s.uniforms.windowPower=power;s.uniforms.viewSize=portal.size;s.uniforms.uClock=filmTime;
   s.vertexShader='varying vec2 inkLocal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ninkLocal=position.xy;');
   s.fragmentShader='varying vec2 inkLocal;uniform float uClock;uniform sampler2D windowImage;uniform vec2 viewSize;uniform float windowPower;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 apertureUV=gl_FragCoord.xy/viewSize;
      vec2 viewOnLetter=inkLocal*vec2(.722,.93)+vec2(.397,.527);
      float registerGlyph=smoothstep(43.73,45.73,uClock);
      vec3 library=texture2D(windowImage,mix(apertureUV,viewOnLetter,registerGlyph)).rgb;
      library*=1.-registerGlyph*.335;
      float dullness=texture2D(bumpMap,vBumpMapUv*1.6).r;
      outgoingLight*=.813+.58*dullness;
      outgoingLight=mix(outgoingLight,library,windowPower);
      #include <opaque_fragment>`);
 };
 const head=mesh(groupA,geo,[ink,mat.gilt]);head.rotation.x=-PI/2;head.scale.setScalar(AS);
 head.castShadow=true;
 return t=>{
   groupA.visible=t<13.8||t>41;
   const tw=ease(.03,.33,t)*(1-ease(.51,.85,t)),wake=ease(.48,1.76,t)*(1-ease(12.36,13.25,t)),spin=ease(1.3,3.34,t)*(1-ease(12.36,13.25,t));
   const ascent=ease(2.24,6.62,t)*(1-ease(12.36,13.25,t)),widen=ease(3.1,6.16,t),drift=widen*(1-ease(11.2,13.16,t));
   const phase=(t-4.1)*1.59;
   groupA.position.set(AX+.003*tw*Math.sin(36*t)-.72*ascent+.949*drift*Math.sin(phase),AY+tw*.006*Math.abs(Math.sin(24*t))+wake*.143+.075*spin+1.36*ascent+.35*drift*Math.sin(phase*.79+.63),AZ+.094*spin+ascent*.618+drift*.857*Math.cos(phase));
   groupA.rotation.set(.025*tw*Math.cos(43*t)+wake*.278+spin*1.084,.095*wake+ascent*1.8*Math.sin(phase*.71),Atilt*(1-spin)+tw*.024*Math.sin(63*t)+.134*wake+drift*.21*Math.sin(phase+.71),'ZXY');
   groupA.scale.setScalar(t<39?1-ease(11.38,13.2,t):1);
   power.value=ease(40,42,t)*(1-ease(45.83,47.27,t));
 };
}
export function haloTexture(){
 const c=newCanvas(128),gr=c.createRadialGradient(64,64,0,64,64,64);
 gr.addColorStop(0,'#ffffffff');gr.addColorStop(.12,'#ffffff98');gr.addColorStop(.39,'#ffffff32');gr.addColorStop(1,'#ffffff00');
 c.fillStyle=gr;c.fillRect(0,0,128,128);return tex(c,false);
}
function glow(g,map,x,y,z,color,size,strength){
 const m=new T.SpriteMaterial({map,blending:T.AdditiveBlending,color,transparent:true,depthWrite:false,opacity:strength});
 const s=new T.Sprite(m);s.position.set(x,y,z);s.scale.setScalar(size);g.add(s);return s;
}
function candle(parent,mat){
 const body=group(parent,-2.478,0,-1.255),r=seed(42);
 contact(body,0,0,1.13,1.03,.857,.98);
 const base=lathe(body,mat.brass,0,0,0,[[0,.009],[.344,.01],[.386,.029],[.384,.057],[.328,.079],[.28,.131],[.188,.162],[.094,.195],[.085,.226],[.08,.32],[.124,.344],[.096,.373],[.098,.406],[.149,.429],[.283,.465],[.295,.496],[.287,.536],[.259,.529],[.197,.47],[.06,.46],[0,.459]],48);
 base.castShadow=base.receiveShadow=true;
 for(const [radius,y] of [[.349,.083],[.228,.16],[.117,.353],[.283,.533]]){
   const o=mesh(body,new T.TorusGeometry(radius,.012,6,44),mat.gilt,0,y,0);o.rotation.x=PI*.5;
 }
 const wax=mtl('#e5c68e',.84,.005,{bumpMap:mat.hide,bumpScale:.0038,emissive:'#9c4b18',emissiveIntensity:.13});
 wax.onBeforeCompile=s=>{
   s.vertexShader='varying float wy;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwy=(modelMatrix*vec4(position,1.)).y;');
   s.fragmentShader='varying float wy;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    float under=smoothstep(1.32,1.728,wy);
    outgoingLight=mix(outgoingLight,vec3(1.64,.59,.118),under*.671);
    #include <opaque_fragment>`);
 };
 const shape=lathe(body,wax,0,0,0,[[0,.471],[.185,.48],[.191,.546],[.184,.578],[.18,1.665],[.168,1.712],[.131,1.73],[.099,1.686],[.044,1.641],[0,1.638]],48);
 const pos=shape.geometry.attributes.position;
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),q=Math.atan2(z,x);
   if(pos.getY(i)>1.6)pos.setY(i,pos.getY(i)+.022*Math.sin(q*3)+.023*Math.cos(q*7));
 }
 shape.geometry.computeVertexNormals();
 for(let j=0;j<23;j++){
   const a=j*.526+1.83,radius=.181+r()*.009,l=.039+r()**2*.64;
   const o=mesh(body,new T.SphereGeometry(.011+.018*r(),9,9),wax,Math.sin(a)*radius,1.694-l*.5,Math.cos(a)*radius);o.scale.y=l*24;
   mesh(body,new T.SphereGeometry(.016+.011*r(),9,7),wax,Math.sin(a)*radius,1.695-l*.872,Math.cos(a)*radius);
 }
 path(body,mtl('#150a08'),[[0,1.64,0],[0,1.737,0],[-.023,1.804,.01]],.012,7);
 const flameMat=new T.ShaderMaterial({
   uniforms:{uT:filmTime},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 uv0;void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float uT;varying vec2 uv0;
   void main(){
    vec2 xy=vec2((uv0.x-.5)*1.48,uv0.y);
    float breeze=smoothstep(51.72,52.13,uT)*(1.-smoothstep(52.15,52.84,uT));
    xy.x-=(.023*sin(uT*7.6)+.021*cos(uT*12.7)+breeze*.44+.016*sin(xy.y*8.2+uT*15.))*xy.y*xy.y;
    xy.y*=1.+.041*sin(uT*11.)+.046*sin(uT*7.21)+.52*breeze;
    float v=clamp(xy.y,0.,1.);
    float rad=pow(max(sin(v*3.14159),0.),.65)*(.205-.182*v);
    vec3 accum=vec3(0.);
    for(int i=0;i<12;i++){
     float z=(float(i)-5.5)*.025;
     float d=length(vec2(xy.x,z))/max(.001,rad);
     float density=(1.-smoothstep(.58,1.16,d))*smoothstep(0.,.11,v);
     vec3 tint=mix(vec3(.126,.25,.77),mix(vec3(1.,.75,.216),vec3(1.,.28,.016),min(1.,d*.68+v*.5)),smoothstep(.055,.23,v));
     accum+=tint*density*(1.-v*.63);
    }
    gl_FragColor=vec4(accum*1.84,1.);
   }`});
 const flame=plane(body,flameMat,0,1.974,0,.739,.488,0);
 const halo=glow(body,mat.glow,0,1.885,0,'#ff7e26',1.34,.376);
 glow(body,mat.glow,0,1.716,.117,'#ff8a18',.67,.426);
 const point=new T.PointLight(0xffa84f,11,10,1.86);
 point.position.set(0,1.92,.052);body.add(point);
 return (t,cam)=>{
   const val=.948+.036*Math.sin(t*6.415)+.04*Math.sin(14.621*t)+.019*Math.sin(28.016*t)+.016*Math.cos(31.07*t)-.34*ease(51.96,52.21,t)*(1-ease(52.21,52.78,t));
   halo.material.opacity=val*.424;point.intensity=val*11.3;point.position.x=.026*Math.cos(11.35*t);
   flame.rotation.y=Math.atan2(cam.position.x-body.position.x,cam.position.z-body.position.z);
 };
}
function stack(g,m,x,z,n,r){
 const t=group(g,x,0,z);let h=0;
 contact(t,0,.082,2.543,2.683,.911,.08);
 for(let i=0;i<n;i++){
   let a=.18+.18*r(),w=1.297+r()*.471,b=1.7+r()*.357;
   const p=group(t,(r()-.5)*.28,h, (r()-.5)*.14);p.rotation.y=(r()-.5)*.62;
   const cover=[m.leather,m.chestnut,m.green][Math.floor(r()*3)];
   box(p,m.sheets,0,.054+a*.5,0,w-.078,a,b-.175);
   for(let j=0;j<2;j++)box(p,cover,0,.032+j*(a+.05),0,w,.064,b,.017);
   box(p,cover,0,.054+a*.5,b*.5-.049,w+.026,a+.074,.169,.038);
   for(const k of [-.437,-.345,.345,.437]){
     box(p,m.gilt,w*k,.054+a*.5,b*.5+.03,.028,a+.042,.034,.01);
   }
   for(let sign of [-1,1]){
     box(p,m.brass,0,.054+a*.5*(1+.619*sign),b*.5+.038,w*.598,.006,.017);
     box(p,m.brass,sign*w*.311,.054+a*.5,b*.5+.04,.008,.669*a,.015);
   }
   const coat=plane(p,m.foil,0,a+.116,0,w*.987,b*.978);
   coat.rotation.z=PI*.5*4;
   h+=a+.11;
 }
 return h;
}
function props(g,m){
 const r=seed(899);
 stack(g,m,-3.216,-3.1,4,r);stack(g,m,2.732,-2.75,3,r);stack(g,m,4.494,-1.793,5,r);
 stack(g,m,-4.188,.924,3,r);
 const ink=group(g,2.894,0,-.436);
 contact(ink,0,0,1.113,.953,.92,.96);
 const glass=mtl('#182120',.16,.69,{envMapIntensity:2});
 lathe(ink,glass,0,0,0,[[0,.014],[.235,.017],[.282,.064],[.279,.308],[.23,.394],[.171,.424],[.151,.51],[.164,.532],[.149,.545],[.111,.527],[.115,.405],[0,.371]],8);
 lathe(ink,m.brass,0,0,0,[[.113,.44],[.164,.452],[.164,.49],[.172,.523],[.182,.52],[.18,.548],[.111,.55]],32);
 path(ink,m.gilt,[[0,.398,0],[.19,.85,.02],[.419,1.342,.026],[.629,1.841,.023]],.011);
 const c=newCanvas(256,1024);c.scale(256,1024);c.strokeStyle='#ecd8aa';
 for(let j=0;j<322;j++)for(let f of [-1,1]){
   const h=j/322,y=1-h;
   c.lineWidth=.0055+.004*r();c.strokeStyle=r()>.36?'#f2e7bf':'#ded0a8';
   c.beginPath();c.moveTo(.5,y);c.lineTo(.5+f*(.326+.12*r())*(Math.sin(h*PI)**.67),y-.107-.034*r());c.stroke();
 }
 const quill=plane(ink,new T.MeshStandardMaterial({map:tex(c),transparent:true,alphaTest:.18,side:T.DoubleSide}),.468,1.459,0,.39,1.375,0);
 quill.rotation.z=-.426;quill.material.emissive.set('#32251a');
 const glasses=group(g,2.91,.064,1.031);glasses.rotation.y=.791;
 for(const s of [-1,1]){
   contact(g,glasses.position.x+s*.199,glasses.position.z-s*.199,.592,.576,.419,.98);
   const o=mesh(glasses,new T.TorusGeometry(.213,.012,7,38),m.brass,s*.279,0,0);o.rotation.x=PI/2;
   const l=mesh(glasses,new T.SphereGeometry(.206,22,10),mtl('#c7ebff',.057,.61,{transparent:true,opacity:.254}),s*.279,0,0);l.scale.y=.106;
   path(glasses,m.brass,[[s*.489,0,0],[s*.522,.009,-.043],[s*.514,0,-.677],[s*.48,-.038,-.748]],.01);
 }
 path(glasses,m.gilt,[[-.084,0,-.045],[0,.043,-.071],[.084,0,-.045]],.012);
}
function makeRoom(g,m){
 const wood=box(g,mtl('#d3b089',.894,.034,{map:m.oak,bumpMap:m.oak,bumpScale:.036,roughnessMap:m.hide}),0,-.13,0,17,.26,10.5);
 wood.receiveShadow=true;
 const r=seed(268);
 for(let n=-3;n<=3;n++){
  const c=group(g,n*2.438,0,-6.535);
  box(c,m.leather,0,1.944,-.301,2.44,8,.29);
  for(let shelf=0;shelf<5;shelf++){
   const low=shelf*1.231-.13;
   box(c,m.chestnut,0,low,0,2.419,.146,.931);box(c,m.gilt,0,low+.036,.471,2.354,.014,.026);
   let x=-1.115;
   while(x<1){
     const w=.123+r()*.155,height=.716+r()*.452;
     const cover=[m.chestnut,m.leather,m.green,m.leather][Math.floor(r()*4)];
     const z=.013+.072*Math.sin(x*3.617);
     const book=box(c,cover,x+.5*w,low+.083+.5*height,z,w-.009,height,.481);
     x+=w;
   }
  }
  box(c,m.chestnut,-1.174,2.22,.14,.179,7,.885);
  if(n%2===0){
   const f=group(c,.114,1.092+r()*1.136,.933);
   glow(f,m.glow,0,0,0,'#ff9e40',1.178,.35);
   const lamp=mesh(f,new T.SphereGeometry(.045,10,8),new T.MeshBasicMaterial({color:new T.Color(8,3.41,.61)}));lamp.scale.y=2;
  }
 }
}
export function desk(parent,quality,art,portal){
 const m={...art,glow:haloTexture(),micro:art.fiber,hide:art.leather,mask:dropCapShape(),
    leather:mtl('#4e1d14',.72,.12,{bumpMap:art.leather,bumpScale:.019,roughnessMap:art.leather}),
    sheets:mtl('#d7a96e',.71,.08,{map:art.sheets,bumpMap:art.sheets,bumpScale:.012,side:T.DoubleSide,emissive:'#2c1709'}),
    chestnut:mtl('#804329',.59,.037,{bumpMap:art.worn,bumpScale:.011}),
    green:mtl('#2c4739',.56,.017,{bumpMap:art.worn,bumpScale:.008}),
    foil:mtl('#fbe1a4',.4,.73,{map:art.cover,alphaTest:.22,side:T.DoubleSide}),
    brass:mtl('#b77a32',.263,.851,{bumpMap:art.worn,bumpScale:.004}),
    gilt:mtl('#efb34f',.287,.89,{bumpMap:art.worn,bumpScale:.003})};
 const furniture=group(parent);
 makeRoom(furniture,m);props(furniture,m);batchFurniture(furniture);
 const parts=[bookHalf(parent,-1,m,quality),bookHalf(parent,1,m,quality)];
 const ribbon=mtl('#9f1d10',.59,.028,{side:T.DoubleSide,bumpMap:art.worn,bumpScale:.002});
 const ribbonShape=new T.PlaneGeometry(.141,2.875,5,72),pos=ribbonShape.attributes.position;
 for(let i=0;i<pos.count;i++){
   const a=pos.getX(i),t=ribbonShape.attributes.uv.getY(i),z=2.312-t*2.875+a*.479,x=.08+Math.sin(t*3.868+1.8)*.073+.284*ease(1.56,2.299,z)+a;
   const y=(pageY(x,z)+.019)*(1-ease(1.702,1.854,z))+.009;
   pos.setXYZ(i,x,y,z);
 }
 ribbonShape.computeVertexNormals();mesh(parent,ribbonShape,ribbon);
 const lamp=candle(parent,m),cap=makeCap(parent,m,portal);
 const shadeL=contact(parent,-1.18,-.032,3.388,4.82,.944,.107);
 const shadeR=contact(parent,1.17,-.032,3.388,4.82,.944,.107);
 const spine=group(parent,.046,.425,0);
 const axis=mesh(spine,new T.CylinderGeometry(.402,.402,3.502,38,1,false,PI,PI),m.leather);axis.rotation.x=PI*.5;
 for(const z of [-1.57,-1.388,-.87,.89,1.388,1.57]){
   const lip=mesh(spine,new T.TorusGeometry(.403,.019,6,36,PI),m.brass,0,0,z);lip.rotation.z=PI*.5;
 }
 parent.traverse(o=>{
   if(o.isMesh&&o.material?.isMeshStandardMaterial&&!o.material.transparent&&o.material!==m.foil&&o.material!==ribbon){
     if(o.geometry.type!=='PlaneGeometry'&&o.scale.x<10)o.castShadow=true;
     if(o.geometry.type==='BoxGeometry'||o.geometry.type==='RoundedBoxGeometry')o.receiveShadow=true;
   }
 });
 const shadow=new T.DirectionalLight(0xffcc90,1.88);
 shadow.position.set(-3.41,3.484,-1.07);shadow.target.position.set(.17,0,.073);
 shadow.castShadow=true;
 const width=quality==='ultra'?3072:quality==='high'?1536:768;
 shadow.shadow.mapSize.set(width,width);Object.assign(shadow.shadow.camera,{left:-4.19,right:4.19,top:3.1,bottom:-3.1,near:.016,far:11});
 shadow.shadow.normalBias=.0023;shadow.shadow.bias=-.00024;shadow.shadow.radius=3.18;
 parent.add(shadow,shadow.target);
 const rim=new T.DirectionalLight(0x76bae6,.643);rim.position.set(1.736,2.63,-4.76);parent.add(rim);
 const bounce=new T.PointLight(0xffc48f,3.25,7.6,2);bounce.position.set(2.52,3.42,2.19);parent.add(bounce);
 return (t,cam)=>{
   parent.visible=t<18.42||t>=42.75;
   if(!parent.visible)return;
   parts.forEach(p=>p.update(t));
   const move=ease(50.46,51.698,t)*.493+.507*Math.pow(ease(51.65,52.195,t),1.46);
   parts[0].g.rotation.z=-PI*move+.021*Math.sin((t-52.194)*36)*ease(52.19,52.28,t)*(1-ease(52.27,52.52,t));
   spine.visible=t>50.74;spine.scale.x=.061+.939*ease(50.75,52.18,t);
   spine.scale.y=ease(50.75,51.916,t);
   shadeL.material.uniforms.strength.value=.947*(1-ease(50.587,51.683,t));
   shadeR.material.uniforms.strength.value=.916+.08*move;
   lamp(t,cam);cap(t);
   shadow.intensity=1.127+.095*Math.sin(6.18*t)+.048*Math.cos(t*11.57);
   shadow.position.x=-3.42+.053*Math.sin(8.32*t);
 };
}
