import * as T from 'three'
import {R,W,PI,TAU,V,dice,material,mesh,cloud,inst,buf,one,canvasTexture,glsl,lampGL,Batch,batchVS} from './core.js'
export const buildings=[
// Four planes of the starting courtyard, followed by the two sides of the avenue
 [-23.2, -4, 15.7, 80,9,0,107],
 [-22, -43.1,57.6,15.8,9,1,76],
 [ 39, -15,16,99.2,12,2,57],
 [ -1.5, -80,15.2,48,9,0,176],
 [ -29,-130,73.6,15.5,9,4,155],
 [ 42.8,-85,22.8,26,16,3,55],
 [ 38,-144,14.4,73.6,9,1,205],
 [ 1.6,-179,15.6,57.6,14,2,127],
 [ -7,-229,32,19,12,5,125],
 [ 41,-236,16,73.6,9,0,117],
 [-51,-10,17,102,13,1,271],
 [-33,-87,17,52,16,2,411],
 [ -8,45,73,15.6,9,2,391]
]
export const houseVS=`
attribute vec3 location;
attribute vec4 scaleID;
varying vec3 facade,wp,vN;
flat varying vec4 seed;
varying vec3 streetP;
void main(){
  vec3 local=position*scaleID.xyz;
  vec3 p=local+vec3(location.x,scaleID.y*.5-.32,location.y);
  float side=abs(normal.x);
  facade=vec3(local.x*normal.z-local.z*normal.x,p.y,mix(scaleID.x,scaleID.z,side));
  facade.x+=facade.z*.5;
  wp=bend(p);vN=normal;streetP=p;
  seed=vec4(location.z,scaleID.w,scaleID.y,side);
  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
`
const windowFS=lampGL+`
uniform sampler2D cityLight;
varying vec3 facade,wp,vN;
varying vec3 streetP;
flat varying vec4 seed;
float pane(vec2 q,vec2 size,vec2 fw){
 vec2 r=1.-smoothstep(size-fw*.55,size+fw*.55,abs(q));
 return r.x*r.y;
}
float line(float q,float h,float a){return 1.-smoothstep(h-a*.6,h+a*.6,abs(q));}
// Ray-box intersection in window-local metres, from the glass to an interior
// wall. Curtain folds, furniture and reflections sit at distinct depths.
vec3 inside(vec2 uv,vec3 eye,float sc,float seed1,float seed2,vec2 fw){
 vec3 V=normalize(vec3(dot(eye,vec3(vN.z,0.,-vN.x)),eye.y,dot(vN,eye)));
 vec3 ray=-V;
 vec3 origin=vec3((uv-.5)*vec2(3.2,2.95),-.18);
 vec3 box=vec3(1.72,1.45,3.8);
 vec3 td=(box*sign(ray)-origin)/(ray+vec3(.0001));
 float travel=min(td.x,min(td.y,td.z));
 vec3 hit=origin+travel*ray;
 float back=step(td.z,min(td.x,td.y));
 float ceil=step(1.43,hit.y);
 float side=1.-back;
 float other=hash(sc*237.14);
 vec3 warm=mix(vec3(1.,.296,.069),vec3(.97,.676,.363),other);
 warm=mix(warm,vec3(.75,.81,.65),step(.931,other));
 float tv=step(.896,seed2);
 vec3 tone=mix(warm,vec3(.246,.615,.978),tv);
 float light=step(.589,seed1)*(.36+1.62*hash(sc+2.25));
 float flicker=1.-tv*(.26+.13*sin(time*7.27+sc*2.31)+.146*cos(time*11.87+sc));
 float edges=smoothstep(.0,.42,1.6-abs(hit.y));
 float shade=(.69+.23*back+.17*hit.y+ceil*.47)*(.75+edges*.27);
 float roomX=hit.x*back+hit.z*side;
 shade*=1.-.46*pane(vec2(roomX+1.,hit.y+.17),vec2(.42,.55),fw);
 shade*=1.-.6*step(hit.y,-.34)*step(.37,fract(roomX*.42+sc));
 float bulb=1.-smoothstep(.09,.33,length(vec2(hit.x,hit.y-.93)));
 vec2 silhouette=origin.xy+ray.xy*(1.21+other*.86);
 silhouette.x-=(seed2-.45)*1.52;
 float person=1.-smoothstep(.105,.175,length(silhouette-vec2(0.,.14)));
 person=max(person,(1.-smoothstep(.168,.257,abs(silhouette.x)))*(1.-smoothstep(-.061,.144,silhouette.y)));
 shade*=1.-.88*person*step(.76,other);
 vec3 room=tone*(shade+bulb*.64)*light*flicker;
 float u=(origin.x+.19*ray.x)+.063*sin(uv.y*5.+seed1*3.);
 float curtain=smoothstep(.22+.73*seed2,.25+.73*seed2,abs(u));
 room*=1.-curtain*(.53+sin(79.*u+sc)*.17);
 room*=1.-step(.83,hash(sc+.137))*.66*line(fract(uv.y*32.)-.5,.15,fw.y*13.);
 float seam=max(line(uv.x-.437,.012,fw.x),step(uv.x,.443)*line(uv.y-.62,.012,fw.y));
 float inner=pane(uv-.5,vec2(.242,.249),fw);
 float vglow=pow(1.-abs(V.z),2.);
 vec3 glass=reflection(vN,eye,.16)*(.055+.22*vglow)+vec3(.005,.009,.019);
 vec3 trim=vec3(.075,.095,.102)*(.36+.46*other)+tone*.081*light;
 return mix(trim,room+glass,(1.-.91*seam)*inner);
}
void main(){
 float d=length(wp-cameraPosition);
 vec3 p=facade;
 vec2 coord=vec2(p.x/3.2,(p.y-.7)/2.95);
 vec2 ix=floor(coord),uv=fract(coord);
 float A=seed.x;
 vec2 fw=max(vec2(.00024),fwidth(coord));
 float id=hash(A+.24),district=texture2D(nv,streetP.xz*.000124).a;
 float borough=texture2D(nv,streetP.xz*.00004+.527).a;
 float street=smoothstep(.0,1.3,p.y);
 vec4 sampleRoof=texture2D(nv,streetP.xz*.0023);
 vec3 col=vec3(0.);
 if(vN.y>.5){
   vec2 seam=abs(fract(streetP.xz/vec2(5.3,4.8))-.5);
   float gap=1.-smoothstep(.46,.5,max(seam.x,seam.y));
   col=vec3(.073,.11,.145)*(.35+.65*sampleRoof.b+.07*gap)*(.4+.74*id);
   col*=1.-.63*rise;
   col+=vec3(.034,.011,.002)*farUp*district;
 }else{
   float top=smoothstep(seed.z-1.35,seed.z-.72,p.y);
   vec2 tile=(coord+floor(vec2(id,hash(A+.118))*127.))/128.;
   vec3 city=texture2D(cityLight,tile).rgb;
   city*=mix(vec3(1.),vec3(1.59,1.07,.72),farUp);
   city*=mix(.51,1.81,id)*(.32+1.23*district)*(.91+.18*vN.x-.15*vN.z);
   float blind=step(p.z,17.1)*step(.68,hash(A+.326));
   city=mix(city,vec3(.015,.024,.041)*(.69+.74*id),blind);
   city*=mix(1.,.31+1.32*borough,farUp);
   col=mix(city,vec3(.026,.041,.062),max(top,1.-street));
   #ifdef PANEL
   if(d<320.){
     float rnd=rand2(ix+vec2(A,A*.26));
     float rp=rand2(ix+vec2(17.83,A+1.7));
     float n=hash(22.+A);
     float win=pane(uv-.5,vec2(.271,.28),fw)*street*(1.-top)*(1.-blind);
     vec3 eye=normalize(cameraPosition-wp);
     vec2 panel=abs(fract(coord)-.5);
     float notch=max(line(panel.x-.498,.007,fw.x),line(panel.y-.498,.0088,fw.y));
     float lip=max(line(panel.x-.486,.0048,fw.x),line(panel.y-.48,.005,fw.y));
     vec4 rough=texture2D(nv,p.xy*.029);
     float grain=texture2D(nv,p.xy*.143).r;
     float dirt=texture2D(nv,p.xy*vec2(.052,.0015)).a;
     float leak=texture2D(nv,p.xy*vec2(.271,.003)).b;
     float rust=step(.61,dirt)*smoothstep(.44,.97,leak);
     rust*=smoothstep(.12,.32,abs(uv.x-.5))*(1.-smoothstep(.61,.86,uv.y));
     vec3 slab=mix(vec3(.288,.365,.412),vec3(.445,.384,.314),n);
     if(seed.y==1.||seed.y==4.)slab*=mix(vec3(.76,.91,1.),vec3(1.19,.98,.73),step(.61,fract(ix.x*.19)));
     slab*=.53+.29*rough.b+.25*grain+.2*rp+.12*dirt;
     slab*=1.-.78*notch+.34*lip;
     slab=mix(slab,vec3(.217,.094,.041),rust);
     slab*=1.-.24*pow(1.-abs(dirt-.32),5.);
     float stain=smoothstep(.5,.78,leak+dirt*.16)*(1.-smoothstep(.16,.73,uv.y));
     slab*=1.-.28*stain;
     slab*=mix(1.,.47,1.-street);
     vec3 room=inside(uv,eye,rnd*121.+rp,rnd,rp,fw);
     vec3 lit=overhead(streetP,vN)+localLight(streetP,vN);
     lit+=vec3(.004,.018,.026)*smoothstep(.0,15.,p.y);
     vec3 wall=slab*lit;
     wall+=.104*room*exp(-8.*max(abs(uv.x-.5),abs(uv.y-.5)));
     float sill=line(uv.y-.213,.017,fw.y)*step(abs(uv.x-.5),.294);
     wall+=vec3(.079,.101,.121)*sill*(1.-blind);
     wall=mix(wall,room,win);
     wall*=1.-.46*line(uv.y-.815,.016,fw.y)*step(abs(uv.x-.5),.28)*(1.-blind);
     col=mix(wall,col,smoothstep(113.,310.,d));
   }
   #endif
   col*=.48+.52*smoothstep(0.,8.,p.y);
 }
 float haze=(.2+.8*district)*(1.-space)*rise;
 col+=vec3(.078,.036,.013)*haze*(1.-smoothstep(5.,31.,p.y));
 col+=vec3(.062,.026,.007)*farUp*borough*borough;
 gl_FragColor=vec4(air(col,d),1.);
}
`
function cityAtlas(){
 let rnd=dice(3432)
 const texture=canvasTexture(1536,1536,c=>{
   for(let x=0;x<128;x++)for(let y=0;y<128;y++){
     let u=x*12,v=y*12
     c.fillStyle=rnd()>.65?'#2a3850':'#222e3b';c.fillRect(u,v,12,12)
     c.fillStyle='#111d28';c.fillRect(u,v,12,1);c.fillRect(u+2,v+2,8,8)
     if(rnd()<.37){
       c.fillStyle=['#ff9b36','#ffd289','#ffe4ae','#f6bb68','#f9b86a','#ffad53','#93cbfe'][Math.floor(rnd(0,7))]
       c.globalAlpha=rnd(.57,1)
       c.fillRect(u+3,v+3,6,6)
       c.globalAlpha=rnd(.27,.62);c.fillStyle='#271808';c.fillRect(u+5,v+3,1,6)
       if(rnd()>.49)c.fillRect(u+3,v+3,rnd(1,3),6)
       c.globalAlpha=1
     }
   }
 })
 return texture
}
function houseBuffer(rows){
  let g=new T.InstancedBufferGeometry().copy(new T.BoxGeometry(1,1,1))
  let loc=[],scale=[]
  for(let [x,z,w,d,f,type,id] of rows){
    loc.push(x,z,id);scale.push(w,f*2.95+1.79,d,type)
  }
  g.setAttribute('location',inst(loc));g.setAttribute('scaleID',inst(scale,4));g.instanceCount=rows.length
  return g
}
const zSteps=184,DX=156,DZ=TAU*R/zSteps
function blocks(){
  let rnd=dice(1752),tower=dice(441),local=[],far=[],distant=[],lamps=[]
  function add(x,z,w,d,style=null){
    if(Math.abs(x)+w/2>W-14)return
    const type=style??Math.floor(rnd(0,6))
    let floors=([9,9,12,17,5,14])[type]+(rnd()>.81?3:0)
    if(type===3&&tower()>.913&&Math.abs(z)>435)floors+=Math.floor(tower(9,25))
    let dist=Math.hypot(x,z),out=dist<460?local:dist<2080?far:distant
    if(x>-67&&x<65&&z>-290&&z<68)return
    out.push([x,z,w,d,floors,type,Math.floor(rnd(1,16931))])
  }
  for(let j=-zSteps/2;j<zSteps/2;j++){
    let z0=j*DZ
    for(let i=-10;i<10;i++){
      let x0=i*DX+19
      if(x0<-W-DX||x0>W)continue
      let z=z0+DZ*.5,x=x0+DX*.5
      if(rnd()>.044){
        for(let sign of [-1,1]){
          let xx=x+sign*55+rnd(-2,2)
          if(rnd()<.71){
            add(xx,z-34,15.6,rnd(41,62))
            add(xx,z+34,15.6,rnd(40,61))
          }else{
            add(xx,z,15.8,rnd(75,125),rnd()<.5?0:1)
          }
          if(rnd()>.15)add(x+rnd(-6,6),z+sign*51,rnd(55,75),15.6)
        }
        if(rnd()>.155){
          if(rnd()>.81)add(x,z,rnd(40,69),16)
          else for(let k of [-1,1])add(x+20*k,z,rnd(13,25),rnd(16,26),rnd()>.44?3:5)
        }
      }
      if(Math.abs(x0)<W-15)for(let k=0;k<4;k++){
        let zz=z0+k*DZ*.25
        if(Math.abs(x0-19)>1||Math.abs(zz)>1350)lamps.push(x0+(k%2?6:-6),6,zz)
      }
      if(Math.abs(x)<W-40)for(let k=1;k<4;k++)lamps.push(x0+DX*k*.25,5.5,z0+3)
    }
  }
  return {local,far,distant,lamps}
}
function groundBuffer(){
 let p=[],ind=[]
 let n=zSteps*7
 for(let i=0;i<=n;i++){
   let z=(i/n-.5)*TAU*R
   p.push(-W,-.18,z,W,-.18,z)
   if(i){let k=i*2;ind.push(k-2,k,k-1,k,k+1,k-1)}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',buf(p));g.setIndex(ind);return g
}
const groundVS=`
varying vec3 wp,pos;
void main(){
 pos=position;wp=bend(pos);
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}
`
const groundFS=`
varying vec3 wp,pos;
void main(){
 vec2 q=(pos.xz-vec2(19.,0.))/vec2(156.,${DZ.toFixed(6)});
 vec2 road=abs(fract(q+.5)-.5)*vec2(156.,${DZ.toFixed(6)});
 float r=min(road.x,road.y);
 float d=length(wp-cameraPosition);
 float tex=texture2D(nv,pos.xz*.001041).b;
 float snow=smoothstep(6.,9.,r);
 vec3 c=mix(vec3(.018,.035,.059),vec3(.096,.149,.228),snow);
 c*=.65+tex*.63;
 float light=exp(-sq(r-7.)*.019);
 float glow=texture2D(nv,pos.xz*.000124).a;
 float borough=texture2D(nv,pos.xz*.00004+.527).a;
 float inner=texture2D(nv,pos.xz*.0017).a;
 float arterial=1.-smoothstep(4.,7.,abs(pos.x-19.));
 vec2 block=floor(q+.5);
 float avenue=1.-step(.4,min(mod(block.x,4.),mod(block.y,5.)));
 float intensity=(.12+.88*inner)*(.18+glow*1.71)*mix(.25,1.37,avenue);
 intensity*=mix(1.,.08+1.41*borough*borough,farUp);
 float corridor=step(.6,texture2D(nv,pos.xz*.000041).a);
 vec3 bulb=mix(vec3(.87,.405,.117),vec3(.62,.712,1.),corridor*.69);
 float subdivisions=1.-smoothstep(.04,.155,min(abs(fract(q.x*4.)-.5),abs(fract(q.y*3.)-.5)));
 c=c*(1.-.77*rise)*(.35+.69*inner)+bulb*.207*light*intensity*rise;
 c+=bulb*(.32*intensity+.15*arterial)*(1.-smoothstep(0.,1.3,abs(road.x-6.8)))*rise;
 c+=bulb*.071*intensity*subdivisions;
 c+=vec3(.085,.033,.009)*farUp*borough*borough;
 c+=sodium*.19*rise*arterial;
 gl_FragColor=vec4(air(c,d),1.);
}
`
const streetVS=`
varying float power;
void main(){
 vec3 p=bend(position);
 vec4 mv=viewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 float d=length(mv.xyz),size=.0013*resolution.y*(.31+1940./(14.+d));
 float val=rand2(position.xz*.094);
 float district=texture2D(nv,position.xz*.000124).a;
 float borough=texture2D(nv,position.xz*.00004+.527).a;
 power=fogAmount(d)*(.34+.45*rise+farUp*.76)*min(1.,size*size*1.14)*(.038+val*val*1.46)*(.14+district*1.51);
 power*=mix(1.,.32+1.07*borough,farUp);
 gl_PointSize=clamp(size,2.35,10.);
}
`
const streetFS=`
varying float power;
void main(){
 float r=dot(gl_PointCoord-.5,gl_PointCoord-.5);
 gl_FragColor=vec4(vec3(3.4,1.16,.26)*power*(exp(-r*31.)+.18*exp(-r*13.)),1.);
}
`
function technicalRoofs(scene,rows){
 const rnd=dice(290),b=new Batch(),group=new T.Group()
 scene.add(group)
 for(let [x,z,w,d,f,type,id] of rows){
    let range=Math.hypot(x,z)
    if(range>1300||range>690&&rnd()>.34)continue
    let h=f*2.95+1.47,attic=rnd(1.8,5.1)
    b.box(x,h+attic*.5,z,Math.min(9,w*.54),attic,Math.min(7,d*.57),0x555d65)
    b.box(x,h+attic,z,Math.min(9,w*.54)+.37,.31,Math.min(7,d*.57)+.36,0xb1bfc7)
    if(range<773){
      let px=x+w*.27,pz=z+d*.31
      b.box(px,h+.71,pz,2.83,1.52,3.08,0x505b64)
      b.box(px,h+1.63,pz,3.02,.197,3.12,0xc0c3c1)
      b.box(x,h+.44,z+d*.39,w,.935,.291,0x555d65)
      for(let s of [-1,1])b.box(x+s*w*.41,h+.61,z,.48,1.3,d*.89,0x596470)
    }
    if((f>14||rnd()>.847)&&range>120){
       b.box(x,h+attic+4.2,z,.38,8.45,.38,0x283847)
       b.box(x,h+attic+8.51,z,.94,.81,.96,[1,.039,.009],5.48)
    }
 }
 b.finish(group,material(batchVS,`
 flat varying vec4 vPaint;varying vec3 vN,vP,vPos;
 void main(){
  float d=distance(vP,cameraPosition);
  vec3 n=normalize(vN);
  vec3 c=vPaint.rgb*vec3(.037,.068,.121)*(.39+.66*n.y+.31*max(0.,-n.z));
  if(vPaint.w>0.)c=vPaint.rgb*vPaint.w*(.3+.7*pow(.5+.5*sin(time*2.45+vPos.x),3.));
  gl_FragColor=vec4(air(c,d),1.);
 }
 `),3)
 return group
}
function trafficLights(scene){
 const g=new T.BufferGeometry(),rnd=dice(2391),a=[]
 for(let i=0;i<7200;i++){
   const road=Math.floor(rnd(-9,9))*DX+19
   const z=rnd(-TAU*R/2,TAU*R/2)
   if(Math.abs(road-19)<5&&Math.abs(z)<500)continue
   a.push(road+(i%2?4.5:-4.5),rnd(1.4,2.17),z)
 }
 g.setAttribute('position',buf(a))
 const vs=`
 varying vec3 light;
 void main(){
   vec3 p=position;
   float s=position.x-156.*floor((position.x+59.)/156.)-19.;
   p.z+=sign(s)*mod(time*(7.+1.6*position.y),6000.);
   vec4 mv=viewMatrix*vec4(bend(p),1.);
   float d=length(mv.xyz);
   gl_Position=projectionMatrix*mv;
   gl_PointSize=clamp((.66+1665./d)*resolution.y/887.,1.46,6.);
   light=mix(vec3(1.87,.11,.036),vec3(.71,1.31,1.97),step(0.,s))*fogAmount(d)*smoothstep(13.,22.,time);
 }
 `
 return cloud(scene,g,material(vs,`
 varying vec3 light;
 void main(){vec2 d=gl_PointCoord-.5;gl_FragColor=vec4(light*exp(-16.*dot(d,d)),1.);}
 `,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),9)
}
// Two elevated ring highways. The spans and their lamps follow the same
// cylinder as the street far below the camera, but break the grid of districts.
function viaducts(scene){
 const rnd=dice(31112),group=new T.Group(),slices=1120
 scene.add(group)
 let p=[],e=[],uv=[],lights=[],build=new Batch()
 for(let [offset,amp,h,phase] of [[-735,88,83,.67],[843,84,74,2.51]]){
   const start=p.length/3
   for(let i=0;i<=slices;i++){
     let a=i/slices*TAU-PI,z=a*R
     let x=offset+amp*(Math.sin(a*6+phase)+.34*Math.sin(a*14+2.08*phase))
     let height=h+12*Math.cos(a*6+phase)
     for(let k of [-1,1]){
       p.push(x+k*13.6,height,z);uv.push(k,z)
       if(rnd()>.17)lights.push(x+k*12.5,height+6.8,z)
     }
     if(i){
       let j=start+i*2;e.push(j-2,j,j-1,j,j+1,j-1)
     }
     if(i%5===0)build.box(x,height*.5,z,8,height,6,0x8a9493)
   }
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',buf(p));g.setAttribute('uv',buf(uv,2));g.setIndex(e)
 mesh(group,g,material(`
 varying vec2 st;varying float z;
 void main(){
   vec4 p=viewMatrix*vec4(bend(position),1.);
   z=length(p.xyz);st=uv;gl_Position=projectionMatrix*p;
 }
 `,`
 varying vec2 st;varying float z;
 void main(){
   float x=abs(st.x),lane=smoothstep(.84,.97,x);
   float flow=step(.78,fract(.0155*st.y+sign(st.x)*time*.31));
   vec3 lights=mix(vec3(1.,.21,.014),vec3(.33,.59,1.),step(0.,st.x));
   vec3 c=vec3(.071,.042,.027)+vec3(.49,.182,.046)*lane+flow*lights*.138;
   gl_FragColor=vec4(air(c,z),1.);
 }
 `,{side:T.DoubleSide}),5)
 let beams=material(batchVS,`flat varying vec4 vPaint;varying vec3 vP,vN,vPos;
 void main(){gl_FragColor=vec4(air(vPaint.rgb*.069,distance(vP,cameraPosition)),1.);}`)
 build.finish(group,beams,4)
 const lg=new T.BufferGeometry();lg.setAttribute('position',buf(lights))
 cloud(group,lg,material(streetVS,streetFS,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),6)
 return group
}
export function city(scene){
 let data=blocks()
 const atlas={cityLight:one(cityAtlas())}
 let win=material(houseVS,windowFS,{},atlas)
 let panel=material(houseVS,windowFS,{defines:{PANEL:1}},atlas)
 let hero=mesh(scene,houseBuffer(buildings),panel,1)
 let local=mesh(scene,houseBuffer(data.local),panel,2)
 let medium=mesh(scene,houseBuffer(data.far),win,3)
 let all=mesh(scene,houseBuffer(data.distant),win,4)
 let roof=technicalRoofs(scene,[...data.local,...data.far]),cars=trafficLights(scene),bridges=viaducts(scene)
 let road=mesh(scene,groundBuffer(),material(groundVS,groundFS),5)
 let g=new T.BufferGeometry();g.setAttribute('position',buf(data.lamps))
 let points=cloud(scene,g,material(streetVS,streetFS,{transparent:true,depthWrite:false,blending:T.AdditiveBlending}),6)
 window.townSize=buildings.length+data.local.length+data.far.length+data.distant.length
 return t=>{
   medium.visible=t>11;all.visible=t>15.7;points.visible=t>12
   roof.visible=t>11;cars.visible=t>13;bridges.visible=t>13.9
 }
}
