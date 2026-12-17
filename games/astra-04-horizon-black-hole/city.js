import * as T from './vendor/three.module.js';
import {seed,base} from './timeline.js';
import {matter,rgb as c,neons} from './matter.js';
import {market} from './street.js';
export function build(scene,u){
 const M=matter(scene,u);
 market(M);
 const {put,box,line,attach}=M;
 let rnd=seed(2026097);
 let towers=[];
 function tower(x,z,w,h,d,rank,kind=Math.floor(rnd(0,6))){
   let sid=rnd(),palette=neons[Math.floor(rnd(0,neons.length))],key=[x,z,h,sid];
   const lod=rank===0?3:rank===1?2:1;
   const shape=kind===3&&rank<2?'drum':rank===2?'far':'block';
   attach(key);
   let total=0;
   const steps=rank===2?1:kind===1?4:kind===2||kind===3?3:2;
   for(let j=0;j<steps;j++){
     const bh=j===steps-1?h-total:j===0?h*rnd(.47,.72):(h-total)*.52;
     const rwidth=w*(1.-.15*j),rdepth=d*(1.-.13*j);
     const fx=x+(kind===1?j*w*.067:0);
     const floors=rank===0?Math.ceil(bh/7):rank===1?Math.ceil(bh/21):1;
     const splitX=rank===0&&kind!==3?2:1;
     for(let k=0;k<floors;k++){
       for(let m=0;m<splitX;m++){
         const x0=fx+rwidth*((m+.5)/splitX-.5);
         put(shape,x0,total+bh*(k+.5)/floors,z,rwidth/splitX,bh/floors,rdepth,1,palette);
       }
     }
     total+=bh;
     if(rank<2){
       put(shape,fx,total+.18,z,rwidth+1,.38,rdepth+1,0,c.wall);
       put(shape,fx,total-.38,z,rwidth+.26,.22,rdepth+.26,2,palette,1.3);
     }
     if(rank===0){
       if(shape!=='drum'){
         for(let side of [-1,1]){
           put('block',fx+side*(rwidth*.5-.38),total-bh*.5,z+rdepth*.5,.56,bh,.56,0,c.wall);
           put('block',fx+side*(rwidth*.5-.38),total-bh*.5,z+rdepth*.5+.31,.17,bh,.17,2,palette,1.16);
         }
       }
       if(j===0&&kind===4){
         const m=fx+Math.sign(x)*rwidth*.48;
         put('block',m,h*.45,z,w*.34,h*.9,d*.65,1,palette);
         put('block',m,h*.9,z,w*.35,.5,d*.66,2,palette,1.84);
       }
     }
   }
   if(rank<2){
     let spire=h*rnd(.045,.24);
     if(kind!==5)put('block',x,h+1.1,z,w*.25,2.2,d*.31,0,c.iron);
     if(kind<4){
       put('block',x,h+.5*spire,z,.28,spire,.28,0,c.wall);
       put('block',x,h+spire,z,.59,.51,.59,2,c.red,3.4);
       if(rank===0){
        put('taper',x,h+.19*spire,z,2.4,spire*.4,2.4,0,c.wall);
        for(let j of [.47,.57,.72])put('drum',x,h+spire*j,z,1.73,.25,1.73,2,j===.47?c.red:c.white,.66);
       }
     }
     if(rank===0){
       for(let k=0;k<3;k++)put('block',x+rnd(-w*.18,w*.18),h+1.37,z+rnd(-d*.18,d*.18),w*rnd(.08,.16),rnd(1,4),d*rnd(.12,.26),0,c.iron);
       if(kind!==3){
         let y=h*.39;
         M.board(x,y,z+d*.5+.15,w*.42,h*.24,0,true,Math.floor(rnd(0,32)),palette,1.62);
       }
     }
   }
   if(rank<2)towers.push([x,z,h,sid,w,d,neons.indexOf(palette)]);
 }
 // Foreground canyon with a reserved aperture along the rail trench.
 for(let s of [-1,1]){
   for(let i=0;i<16;i++){
     let z=-18-i*22.5+rnd(-1,2), w=rnd(10.3,16.2);
     let x=s*(15+w*.53+i*.83);
     let h=i<2?rnd(25,53):rnd(40,96);
     tower(x,z,w,h,rnd(13,19.5),0);
   }
   for(let i=0;i<15;i++){
     const z=-29-i*26+rnd(-3,3),x=s*(54+i*.99);
     tower(x,z,rnd(14,21),i===4?(s<0?145:125):rnd(61,145),rnd(16,24),0);
   }
 }
 for(let i=-26;i<27;i++)for(let j=-3;j<49;j++){
   let x=i*32+rnd(-5,5),z=-j*33+rnd(-4,4);
   if(Math.abs(x)<78 && j<=12)continue;
   let d=Math.hypot(x,z+183);
   let h=rnd(28,118)+rnd(0,49);
   if(Math.abs(x)<60&&j>11)h*=.68;
   if(d>320&&rnd()>.95)h*=1.4;
   tower(x,z,rnd(11,24),h,rnd(13,25),d<315?1:2);
 }
 attach(null);
 const parts=M.finish();
 return {towers,parts};
}

export function sky(scene,u,renderer){
 const vertexShader=`varying vec3 ray;
 void main(){ray=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`;
 const fragmentShader=base+`
 varying vec3 ray;
 void main(){
   vec3 d=normalize(ray);
   float light=smoothstep(-.11,.52,d.y);
   float lens=smoothstep(11.,34.,t);
   vec2 q=vec2(atan(d.x,-d.z),asin(d.y));
   vec2 cloud=q*5.2+vec2(.019*t,.08*t);
   float turb=fb(cloud);
   vec3 c=mix(vec3(.057,.15,.26),vec3(.006,.018,.063),light);
   c*=.26+1.2*turb;
   c+=vec3(.064,.022,.042)*pow(turb,3.)*6.;
   c+=vec3(.027,.148,.24)*pow(sat(dot(d,normalize(well-cameraPosition))),49.)*(1.-lens)*turb;
   c=mix(c,vec3(.009,.011,.022)*turb,lens);
   vec2 field=q*315.;
   vec2 star=fract(field)-.5;
   float lightCone=hash(floor(field));
   c+=vec3(.5,.74,1.)*step(.971,lightCone)*exp(-dot(star,star)*32.)*(.1+lens*1.5);
   gl_FragColor=vec4(c,1.);
 }`;
 const mat=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:u,side:T.BackSide,depthWrite:false});
 const sphere=new T.Mesh(new T.BoxGeometry(2,2,2),mat);
 sphere.frustumCulled=false;sphere.renderOrder=100;
 const environment=new T.Scene();
 environment.add(sphere);
 const prefilter=new T.PMREMGenerator(renderer);
 const ibl=prefilter.fromScene(environment,0,.1,200,{size:256});
 prefilter.dispose();
 scene.add(sphere);
 u.envLight.value=ibl.texture;
 return ibl;
}
