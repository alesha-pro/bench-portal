import * as T from './vendor/three.module.js';
import {base,seed} from './timeline.js';
import {rgb as c,neons} from './matter.js';
import {shade} from './shadows.js';
export function market(M){
 const rnd=seed(555);
 const {box,put,line,board}=M;
 function pedestrian(x,z,scale,umbrella,red=false){
   const id=peeps(),s=scale,step=peeps(.04,.21);
   const y=Math.abs(x)>4?.148:0;
   const body=[.008+id*.016,.011,.02];
   M.attach([x,z,-s,id]);
   const obj=(shape,offset,height,depth,w,h,d,k=7,col=body,rot=null)=>
    put(shape,x+s*offset,y+s*height,z+s*depth,w*s,h*s,d*s,k,col,0,rot);
   for(let a of [-1,1]){
     obj('taper',.108*a,.43,.36*step*a,.159,.77,.158,7,c.black,[a*step,0,0]);
     obj('round',.11*a,.062,step*.69*a,.171,.129,.293);
     obj('taper',.228*a,1.078,-.01,.135,.56,.175,7,body,[-.15,0,a*.135]);
     obj('round',.228*a,.83,-.072,.108,.175,.118);
   }
   let length=.49+.38*id;
   obj('taper',0,1.27-.5*length,.02,.465+.075*id,length,.31);
   obj('round',0,1.235,0,.49,.396,.312);
   obj('round',0,1.48,0,.216,.302,.23,7,body);
   obj('drum',0,1.353,-.01,.32,.11,.31,7,body);
   if(id>.62){
     obj('box',-.053,1.10,.18,.31,.36,.182);
     obj('box',-.053,1.16,.277,.26,.016,.012,7,[.057,.21,.315]);
   }
   if(umbrella){
     let w=peeps(1.12,1.44),h=peeps(1.69,1.86);
     const canopy=red?[.44,.017,.014]:id>.67?[.042,.029,.056]:[.009,.014,.023];
     obj('drum',.17,h-.35,-.025,.019,1.15,.019,7,c.wall);
     obj('dome',.072,h-.041,-.03,w,.676,w,8,canopy);
     obj('drum',.072,h+.034,-.03,w*.95,.033,w*.95,7,canopy);
     obj('tube',.072,h+.306,-.03,.039,.12,.039);
   }
   M.attach(null);
 }
 const peeps=seed(1769);
 for(let s of [-1,1]){
   for(let i=0;i<44;i++)pedestrian(peeps(3.48,5.8)*s,41-i*2.38+peeps(-.58,.58),peeps(.91,1.23),peeps()>.2,peeps()>.92);
 }
 pedestrian(1.57,35.73,1.13,true,true);
 pedestrian(-2.27,25,1.055,true);
 pedestrian(1.75,13.73,1.066,true);
 pedestrian(-1.7,4.71,1.10,true,true);
 pedestrian(1.56,-11.23,.98,true);
 for(let side of [-1,1]){
  const s=side,ry=-side*Math.PI/2,paint=side<0?c.pink:c.cyan;
  box(5.87*s,.073,-14,3.72,.146,140,0,c.iron);
  for(let i=0;i<95;i++){
    const z=43-i*1.38;
    box(4.035*s,.10,z,.187,.2,1.366,0,i%5===0?c.wall:c.black);
    if(i%7===1)box(4.04*s,.202,z,.115,.014,.256,2,c.amber,.49);
  }
  for(let i=0;i<19;i++){
   const z=47-i*7.4, h=rnd(21,49), cold=s>0;
   let a=rnd()<.54?paint:neons[Math.floor(rnd(0,7))];
   let body=s*(10.85+rnd(.0,.58));
   M.attach([body,z,h,rnd()]);
   put('block',body,h*.5,z,6.55,h,7.26,1,a);
   M.attach(null);
   box(8.17*s,1.91,z,1.44,3.82,7.4,0,c.wall);
   box(7.36*s,1.83,z,.12,2.72,6.44,6,c.iron);
   box(6.81*s,3.58,z,2.26,.18,7.1,0,c.wall);
   box(5.73*s,3.45,z,.08,.072,6.95,2,a,1.85);
   for(let post of [-3.38,3.38])box(6.75*s,1.86,z+post,.27,3.58,.28,0,c.iron);
   for(let post of [-3.21,3.21]){
     box(6.71*s,1.6,z+post,.076,3.012,.056,2,a,1.12);
     line([5.86*s,3.49,z+post],[7.12*s,4.33,z+post],.034,0,c.iron);
   }
   for(let k=0;k<4;k++){
     box(6.34*s,3.17,z-2.58+k*1.73,1.72,.076,.088,0,c.iron);
   }
   for(let j=0;j<5;j++){
     const z0=z+j*1.275-2.55;
     let glow=i%3===0?c.amber:i%3===1?c.warm:c.cyan;
     box(7.27*s,1.57,z0,.099,1.1,1.21,2,glow,.12+.15*Math.sin(j*4.+i));
     box(6.88*s,1.,z0,1.1,1.10,1.22,0,c.iron);
     box(6.88*s,1.23,z0,1.17,.071,1.29,0,c.wall);
     box(6.72*s,1.82,z0,.078,1.27,.05,0,c.iron);
     if(i%2===1)put('drum',5.673*s,.52,z0,.334,.68,.335,0,c.black);
   }
   for(let j of [1,2,3,4])box(7.17*s,3.65+j*2.88,z,.65,.13,7.45,0,c.iron);
   let ad=i%6===1?1:Math.floor(rnd(0,32));
   board(7.13*s,2.68,z,6.44,1.08,ry,false,ad,a,2.86);
   let colour=i%3===0?paint:i%3===2?c.amber:neons[Math.floor(rnd(0,7))];
   let ht=rnd(4.1,7.1);
   board((5.99+rnd(-.41,.34))*s,rnd(5.51,7.98),z+.6,1.39,ht,ry*.08,true,(i*5+(s<0?1:2))%32,colour,2.9);
   if(i%2)board(7.04*s,10.4,z,6.26,2.44,ry,false,(i*7+2)%32,paint,1.44);
   if(i%3!==1)board(6.91*s,16.7,z-2.1,2.08,8.33,ry*.24,true,(i*7+4)%32,paint,2.26);
   for(let j=0;j<3;j++){
     let y=5.8+3*j;
     box(7.08*s,y,z+2.3,.8,.77,1.39,0,c.wall);
     put('panel',6.66*s,y,z+2.3,.74,.74,1,5,c.wall,0,[0,ry,0]);
   }
   if(i%2===1)for(let j=0;j<4;j++){
      let z0=z+j*1.14-1.81;
      put('round',5.82*s,2.78,z0,.48,.74,.48,11,c.red,.97);
      put('drum',5.82*s,3.093,z0,.22,.117,.22,0,c.black);
      box(5.82*s,3.22,z0,.028,.55,.028,0,c.iron);
      put('drum',5.82*s,2.48,z0,.26,.09,.26,0,c.iron);
   }
   if(i%3!==2){
     let z0=z+2.8;
     line([4.5*s,0,z0],[4.5*s,6.6,z0],.105,0,c.iron,0,true);
     line([4.5*s,6.6,z0],[3.1*s,6.9,z0],.079,0,c.iron);
     box(3.1*s,6.84,z0,.53,.08,.29,2,paint,3);
   }
  }
 }
 // Hanging cable bundles.
 for(let g=0;g<16;g++){
   let z=41-g*6.8;
   const left=rnd(7.,17.),right=rnd(6.,14.),slant=rnd(-5.,8.);
   for(let i=0;i<2;i++){
    let droop=rnd(1.7,3.65);
    const p=f=>[-8+f*16,left+(right-left)*f-4*f*(1.-f)*droop,z+f*slant+.1*i];
    for(let j=0;j<11;j++)line(p(j/11),p((j+1)/11),.027+.019*i,0,c.black);
   }
 }
 // Trussed viaducts.
 for(let [z,y] of [[.3,8.2],[-48,18.2],[-98,25.6],[-164,42.1]]){
   box(0,y,z,90,1.25,4.3,0,c.wall);
   box(0,y-.67,z,92,.14,2.84,0,c.black);
   box(0,y-.14,z+2.24,90,.089,.14,2,c.amber,2);
   box(0,y+1.44,z+2,90,.088,.11,0,c.iron);
   for(let j=-11;j<=11;j++){
      box(3*j,y+1.05,z+2,.072,.92,.072,0,c.iron);
      box(3*j,y-.72,z+1.2,1.76,.059,.48,2,c.cyan,1.22);
      for(let i of [-.8,.8])line([3*j,y-.59,z+i],[3*j+1.94,y+.68,z+i],.19,0,c.iron);
   }
 }
}
export function wet(scene,u){
 const fragmentShader=base+shade+`
 uniform sampler2D mirror;
 varying vec3 wp;
 float ripple(vec2 q,float freq){
    vec2 id=floor(q);
    vec2 p=fract(q)-.5;
    float n=hash(id);
    float age=fract(n+t*freq);
    float r=length(p)-(age*.35+.025);
    return sin(85.*r)*exp(-abs(r)*18.)*(1.-age);
 }
 void main(){
    vec2 uv=gl_FragCoord.xy*pix;
    vec2 p=wp.xz;
    vec3 vn0=noise4(p*6.13).rgb;
    vec3 vn1=noise4(p*96.).rgb;
    vec3 vn2=noise4(p*34.).rgb;
    float cracks=fb(p*.89);
    float puddle=smoothstep(.42,.59,cracks);
    float rings=ripple(2.8*p,1.33)+ripple(p*1.63+.7,1.14);
    vec2 off=(vn0.xy-.5)*.013+(vn1.xy-.5)*.023+(vn2.xy-.5)*.019;
    off*=vec2(.48,1.19)*mix(1.,.16,puddle)+.02;
    off+=vec2(.023,.025)*rings;
    vec2 view=vec2(uv.x,1.-uv.y)+off;
    vec3 refl=texture(mirror,view).rgb;
    float light=.24+puddle*.47;
    vec3 colour=vec3(.015,.018,.025)*(.085+vn1.z*1.12);
    colour+=refl*light*(.53+vn2.y*.67);
    float marking=step(3.51,abs(p.x))*step(abs(p.x),3.66)+step(abs(p.x),.056)*step(3.,mod(p.y,7.));
    float zebra=step(.48,fract(p.x*.95))*step(abs(p.x),3.4)*step(mod(p.y+5.,21.),1.8);
    colour+=vec3(.095,.12,.134)*(marking+.41*zebra)*step(.28,vn1.r);
    float vis=softShade(wp);
    float edge=smoothstep(3.61,4.,abs(p.x));
    colour*=mix(.67+.33*vis,.38,edge);
    colour+=vec3(.014,.032,.062)*vis*(.25+.65*puddle);
    gl_FragColor=vec4(colour,1.);
 }`;
 const vertexShader=`varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`;
 const mat=new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader});
 const ground=new T.Mesh(new T.PlaneGeometry(2000,1800),mat);
 ground.position.set(0,0,-825);ground.rotation.x=-Math.PI/2;
 scene.add(ground);return ground;
}
