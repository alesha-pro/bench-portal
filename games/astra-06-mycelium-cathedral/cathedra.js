import {V,PI,TAU,lerp,STEP,ALTAR,generator} from './timeline.js';
import {BONE,GILT,HYPHA,NERVE,CARAPACE,BARK,ABALONE,PILEUS,WINDOW,OCULUS,AUREOLE} from './loom.js';

const signs=[-1,1], W=5.47, A=10.45;
const {cos,sin,sqrt,abs,pow}=Math;
// Each two-dimensional masonry pattern can be erected on any wall.
const panel=(x,y,z,dx=1,dz=0)=>(s,h,q=0)=>V(x+s*dx-q*dz,y+h,z+s*dz+q*dx);
const polar=(p,angle,r,h=0)=>p(r*cos(angle),r*sin(angle),h);
const pointed=(p,side,w,h,base,u,depth=0)=>p(side*w*(1-u*u),base+h*(1.14*u-.14*u*u),depth);
function ring(L,p,r,y,width,t,kind=GILT,detail=18,flute=.02) {
 L.tube(u=>V(p.x+r*(1+flute*sin(TAU*u*8))*cos(TAU*u),p.y+y+.02*sin(TAU*u*8),p.z+r*(1+flute*sin(TAU*u*8))*sin(TAU*u)),
    width,t,t+.12,kind,6,detail);
}
function disc(L,p,r,depth,width,t,kind=GILT,num=48,frill=0){
 for(const s of signs) L.tube(u=>polar(p,-PI*.5+PI*s*u,r+frill*Math.sin(TAU*u*8),depth),width,t,t+.79,kind,7,num>>1);
}
function arch(L,p,w,h,base,depth,rad,t0,t1,kind=BONE,rings=14){
 for(const s of signs)L.tube(u=>pointed(p,s,w,h,base,u,depth),u=>rad*(1+.35*(1-u)**4+.12*u**5),
   t0,t1,kind,rad>.16?10:6,rings,0,rad>.13?.057:0);
}

// A targeted, open L-system. S -> F [S(left)] [S(right)].
// Its terminal buds are the prescribed springers of the next Gothic order.
// Pipe area is conserved at bifurcations and the lower cambium accretes with age.
function fork(L,a,buds,time,duration,depth=0,material=BONE) {
 const c=V(0,0,0);let area=0;
 for(const bud of buds){c.add(bud.p);area+=bud.r*bud.r}
 c.multiplyScalar(1/buds.length);
 const split=buds.length>1,w=sqrt(area);
 const d=split?duration*.42:duration;
 const end=split?a.clone().lerp(c,.4):c;
 const neck=a.clone().lerp(end,.45);
 neck.x=lerp(a.x,neck.x,.47);neck.z=lerp(a.z,neck.z,.67);
 L.tube([a,neck,end],u=>w*(1.24-.22*u+.039*sin(6*u+depth)),time,time+d,material,w>.12?8:5,6,depth,.041);
 if(split){
  const cut=Math.floor(buds.length/2);
  fork(L,end,buds.slice(0,cut),time+d,duration-d,depth+1,material);
  fork(L,end,buds.slice(cut),time+d,duration-d,depth+1,material);
 }else if(w>.131)L.bead(end,w*1.17,time+d-.1,material,1.78,0,7);
}

function trunk(L,x,z,H,width,birth,top,principal=true) {
 const base=V(x,0,z),phase=abs(x*11+z*.82),loops=principal?9:6;
 const stem=(u,a=0,r=0)=>V(x+sin(u*9+phase)*width*.138*sin(u*PI)+cos(a)*width*r,H*u,z+cos(u*8+phase)*width*.124*sin(PI*u)+sin(a)*width*r);
 const swell=u=>.69+.57*(1-u)**10+.24*(u**7)+.098*sin(u*11.7+1);
 const time=u=>lerp(birth,top,.77*u+.23*u*u);
 L.tube(u=>stem(u),u=>width*swell(u),time,0,BARK,principal?16:11,principal?32:22,phase,.086);
 L.bead(V(x,width*.221,z),width*.897,birth-.27,BARK,.81,phase,principal?14:9,.442);
 for(let i=0;i<loops;i++){
  const a=TAU*i/loops+.2*cos(phase);
  const warp=u=>a+.47*sin(5.2*u+.36*phase)+.32*u;
  const flow=u=>stem(u,warp(u),swell(u)+.065);
  L.tube(flow,u=>width*(.107+.057*(i%3===1?1:0)+.163*(u**5+(1-u)**8)+.04*sin(u*13+a)**2),
    u=>time(u)+.249*sin(a)+.084*cos(21*u+a),0,i%3===1?GILT:BONE,7,17,phase+i,.042);
  if(principal&&i%2===0)L.tube(u=>stem(u,warp(u)+.26,swell(u)+.032),u=>width*.034*(1+.23*sin(26*u+phase)),birth+.48,top+.6,NERVE,4,15,phase+i);
  const len=width*(2.88+L.rand()*2.95);
  const end=V(x+len*cos(a+.28),.017,z+len*sin(a+.28));
  const root=[end,
   V(x+len*cos(a)*.63,.064+width*.058,z+len*sin(a)*.63),
   V(x+width*1.35*cos(a-.119),width*.465,z+width*1.35*sin(a-.119)),
   stem(.12,warp(.12),swell(.12)+.05),stem(.265,warp(.265),swell(.265)*.83)];
  L.tube(root,u=>width*(.01+.29*Math.sin(PI*u*.87)**1.95),birth-.64,time(.265),i%3===1?GILT:BONE,7,14,i,.061);
  if(principal&&i%2){
   const loc=flow(.12),tail=V(x+len*.596*cos(a+.63),.024,z+len*.597*sin(a+.63));
   const rootlet=[end,tail,V(x+width*1.46*cos(a+.227),.31+width*.161,z+width*1.46*sin(a+.227)),loc];
   L.tube(rootlet,u=>width*(.002+.103*pow(u,.78)),birth-.53,time(.116),BONE,5,14,1,.123);
  }
 }
 for(const h of [.035,.078,.94]){
   ring(L,base,width*(swell(h)+.12),H*h,.069*width,time(h)+.863,GILT,20);
 }
 if(!principal)return;
 for(let j=0;j<8;j++){
  const a=j*PI/4;
  const root=stem(.44,a,.57);
  const buds=[-1,1].map(i=>({p:stem(.72+i*.032,a+i*.33,1.15),r:.077*width}));
  fork(L,root,buds,time(.44),time(.72)-time(.44),0,j%2===0?BONE:GILT);
  if(j%2===0){
   const start=stem(.032,a,1.041);
   const limb=stem(.193,a+.267,1.354);
   const tip=stem(.29+.021*sin(j),a+.422,1.05);
   L.tube([start,stem(.137,a,1.049),limb,tip],u=>width*.224*(.25+.813*sin(PI*u))*(1-u),time(.032),time(.276),BONE,7,10,j,.12);
   for(const side of signs) {
    L.tube([stem(.06,a,.83),stem(.109,a+side*.439,1.113),limb,tip],
      u=>width*.064*(1-u),time(.091),time(.293),GILT,5,9,j);
   }
   const launch=V(x+1.28*width*cos(a-.31),.013,z+1.28*width*sin(a-.31));
   const spur=V(x+1.67*width*cos(a-.16),.871*width,z+1.67*width*sin(a-.16));
   const head=V(x+1.592*width*cos(a-.02),1.483*width,z+1.592*width*sin(a-.02));
   L.tube([launch,spur,head],u=>width*(.031+.051*(1-u)**3),birth+.094,birth+1.56,BONE,6,12);
   L.bead(head,.071*width,birth+1.47,ABALONE,1.8,j,8);
  }
 }
}
function finial(L,x,y,z,h,r,t,full=false){
 const p=V(x,y,z),center=(u,rad=0,a=0)=>V(x+r*rad*cos(a),y+h*u,z+r*rad*sin(a));
 const cone=u=>r*(.97*(1-u)**1.28+.09*Math.sin(PI*u*2)**2*(1-u)+.002);
 L.tube(u=>center(u),cone,t,t+2.58,CARAPACE,full?15:9,17,0,.119);
 const count=full?8:5;
 for(let i=0;i<count;i++){
  const a=TAU*i/count;
  L.tube(u=>center(u,cone(u)/r*1.029,a+.55*Math.sin(u*2.21)),u=>r*(.127*(1-u)**1.19+.002),t,t+2.47,i%2===0?BONE:GILT,6,11);
 }
 for(const u of full?[.02,.11,.27,.43,.6,.79]:[.05,.38]) {
  const capR=cone(u)*1.13;
  ring(L,p,capR,u*h,.069*capR,t+2.3*u,GILT,full?20:12,.092);
  if(full)for(let j=0;j<6;j++){
   const a=j*TAU/6+u;
   L.tube([center(u,capR/r*.6,a),center(u+.043,capR/r*1.25,a),center(u+.112,capR/r*1.35,a+.33)],
    v=>capR*.143*(1-v*v),t+u*2.4,t+u*2.4+.66,BONE,5,5);
  }
 }
 const cap=(a,v)=>V(x+1.28*r*cos(a)*(1-v*v),y+h*.049*v+sin(a*8)*.046*r,z+1.28*r*sin(a)*(1-v*v));
 L.sheet((u,v)=>cap(u*TAU,v),full?32:16,4,t,t+.91,PILEUS,0,(u,v)=>center(v*.04));
 L.bead(center(.979),Math.max(.064,r*.077),t+2.35,ABALONE,1.8,0,8);
}

// Layered lancets open from a central hinge. Glass has an independent sheet and
// interpolated birth time, not an opacity wipe over the stone.
function lancet(L,p,w,H,t,style=0,rich=false) {
 const top=Math.min(H*.43,w*1.71),base=H-top;
 const span=v=>{
  const f=Math.max(0,(v*H-base)/top);
  const a=(1.14-sqrt(Math.max(0,1.14**2-.56*f)))/.28;
  return w*(1-a*a);
 };
 const blade=(s,u,v)=>p(span(v)*u*s,v*H,.068*sin(PI*u)*sin(PI*v));
 for(const s of signs){
  L.sheet((u,v)=>blade(s,u,v),5,12,(u,v)=>t+.39*v+.54*u,0,WINDOW,style,
    (u,v)=>p(0,v*H,-.035),w);
  L.tube([p(s*w,0,.06),p(s*w,base*.66,.04),p(s*w,base,.07)],[.117*w,.075*w],t-1.42,t-.83,BONE,7,6);
 }
 arch(L,p,w,top,base,.083,.098*w,t-.83,t-.12,BONE,12);
 arch(L,p,w*.92,top*.893,base,.12,.033*w,t-.37,t+.37,GILT,9);
 L.tube([p(0,-.12,.11),p(0,base*.83,.14),p(0,H,.098)],[.047*w,.02*w],t-.5,t+.4,GILT,6,9);
 L.tube([p(-w,0),p(0,-.03,.154),p(w,0)],w*.069,t-1.22,t-.4,BONE,7,6);
 for(const s of signs) {
  for(const f of rich?[.43,.69,1]:[.63,1]) {
   L.tube([p(s*w,.51*base*f,.064),p(.69*w*s,base*f,.096),p(.25*s*w,base*f+top*.287,.082),p(0,base*f+top*.51,.093)],
     [w*.037,w*.012],t+.025,t+.831,GILT,5,9);
  }
 }
 if(rich){
  disc(L,(a,b,d)=>p(a,b+H-.44*top,d),w*.291,.134,w*.035,t,GILT,18);
  for(let j=0;j<6;j++){
   const angle=TAU*j/6;
   L.tube(u=>p(cos(angle+u)*u*.273*w,H-.44*top+sin(angle+u)*u*.273*w,.145),w*.018,t+.1,t+.61,GILT,4,6);
  }
  // Fine secondary tracery, a wing's cross veins inside a pair of pointed leaves.
  for(const s of signs) for(const e of signs) {
   const wing=u=>p(s*w*(.47+e*.358*pow(sin(PI*u),.716)),H*(.029+.623*u),.177+.081*sin(PI*u));
   L.tube(wing,u=>w*(.014+.009*sin(PI*u)),t-.89,t+.09,GILT,5,17);
   for(let a=1;a<8;a++){
    const h=a/8,pt=wing(h);
    L.tube([p(.47*s*w,H*(.027+.51*h),.14),pt],[.018*w,.002],t-.13+h*.5,t+.18+h*.63,GILT,4,3,a);
   }
  }
 }
}
function rose(L,p,R,t,petals=16,style=0){
 const D=R*.048;
 // A radiolarian skeleton, made of closed loops on two nested logarithmic whorls.
 for(const [r,d,w,k] of [[1.13,-.03,.083,BONE],[1.055,.014,.029,GILT],[1,.037,.051,BONE],[.956,.064,.016,GILT],[.735,.036,.023,GILT],[.29,.075,.026,GILT],[.223,.09,.017,BONE]]){
  disc(L,p,r*R,d*R,w*R,t-(r>.84?2.34:.23),k,104,r>1?.026:0);
 }
 for(let j=0;j<petals;j++) {
  const a=j*TAU/petals,step=TAU/petals;
  const onset=t+sin(2*a)*.13;
  const leaf=(angle,r,d=0)=>polar(p,a+angle,r*R,d*R);
  function petal(u,v){
   const r=.017+v*.982;
   return leaf(step*(u-.5)+.086*(1-v),r,.023*sin(PI*v)*sin(PI*u));
  }
  L.sheet(petal,5,14,(u,v)=>onset+.82*v+u*.23,0,OCULUS,j%2+style,
   (u,v)=>leaf(-.62*step,.066+.13*v,-.14),R);
  for(const s of signs){
   L.tube(u=>leaf(s*.427*step*pow(sin(PI*u),.82)+.22*step*(1-u)**2,.238+.505*u,.075+.039*sin(u*PI)),
    u=>R*(.015+.011*sin(u*PI)**2),onset,onset+.76,BONE,7,12);
   L.tube(u=>leaf(s*.441*step*sin(PI*u)+step*.5,.698+.287*u,.055+.032*sin(u*PI)),
    R*.014,onset+.23,onset+1,GILT,6,10);
  }
  L.tube(u=>leaf(.5*step+.097*(1-u)**2,.04+.94*u,.064),R*.013,onset-.2,onset+.64,GILT,6,12);
  L.tube(u=>leaf(.29*step*sin(PI*u),.103+.53*u,.099),u=>R*.012*(1-u),onset,onset+.83,GILT,5,8);
  const pivot=leaf(0,1.023,.104);
  L.bead(pivot,D*.86,onset-.24,ABALONE,1.06,0,8);
  L.tube([leaf(0,1,.069),leaf(.12*step,1.14,.136),leaf(.274*step,1.29,.155)],[.045*R,.002],t-1,t+.4,BONE,8,10);
  L.bead(leaf(0,.742,.1),R*.034,onset+.69,ABALONE,1,0,7);
 }
 L.bead(p(0,0,.074*R),.12*R,t+.34,ABALONE,1,0,24);
}

function vault(L,z,j,t0) {
 const spring=15.15,apex=23.12;
 // Transverse arches, folded vault membranes, diagonal ribs and a segmented spine.
 arch(L,panel(0,0,z),W,apex-spring,spring,0,.442,t0,t0+2,BONE,18);
 arch(L,panel(0,0,z),W-.32,apex-spring-.42,spring,.16,.089,t0+.09,t0+2.11,GILT,16);
 const spine=23.28;
 if(j===6||j===7)return;
 for(const s of signs){
  const f=(u,v)=>V(s*W*(1-u*u),spring+(apex-spring)*(1.14*u-.14*u*u)+.26+.77*sin(v*PI)*(1-u*.6),z-v*STEP);
  L.sheet(f,11,8,(u,v)=>t0+1.91*u+.33*sin(v*PI),0,CARAPACE,0,(u,v)=>f(u,.5));
  for(const k of [0,1]) {
   const rib=u=>f(u,lerp(k,.5,u)).add(V(0,-.32,0));
   L.tube(rib,u=>.25+.066*u+.06*cos(PI*u),t0,t0+2.38,BONE,9,16,0,.046);
   L.tube(u=>rib(u).add(V(.12*s,-.145,0)),.084,t0+.29,t0+2.51,GILT,6,14);
  }
  L.tube(u=>f(u,.5).add(V(0,-.14,0)),.135,t0+.23,t0+2.36,BONE,8,12);
 }
 L.tube(u=>V(0,spine-.34*sin(u*PI)**2,z-u*STEP),u=>.571+.153*cos(u*PI*6),t0+1.73,t0+2.64,BARK,11,22,0,.046);
 for(let i=0;i<4;i++){
  const v=(i+.5)*.25,bp=V(0,spine-.35,z-v*STEP);
  L.bead(bp,.79,t0+1.96+v*.7,BONE,.88,1,9);
  L.bead(bp.clone().add(V(0,-.62,0)),.21,t0+2.11+v*.68,ABALONE,1.48,2,7);
 }
}

function bay(L,j) {
 const z=-j*STEP, t=5.42+Math.pow(j, .81)*1.24,hi=13.86+j*.357;
 L.bay('bay'+j);
 for(const s of signs) {
  const x=s*W;
  trunk(L,x,z,15.8,1.06,t,hi,true);
  const spring=(pos,h,forward,w)=>({p:V(s*pos,h,z+forward),r:w});
  const buds=[spring(W-.34,15.69,0,.43),spring(W-.19,16.44,-1.04,.33),spring(W-.19,16.44,1.04,.33),
    spring(W+.61,17.21,.05,.26)];
  fork(L,V(x,10.55,z),buds,hi-2.79,3.35);
  const atTransept=j===7;
  if(!atTransept){
   const wallX=s*A,th=t+.78;
   trunk(L,wallX,z,11.9,.905,th,hi+.25,false);
   trunk(L,s*(A+2.28),z,9.5,.61,th+.33,hi+.46,false);
   for(let i=0;i<2;i++){
    const y=15.3+i*4;
    L.tube([V(s*(A+2.33),6.15+i*.84,z),V(s*(A+1.8),y-4.33,z),V(s*(W+2.8),y-1.68,z),V(x,y,z)],
     u=>.3+.29*(1-u)**2+.17*u,hi-2.16+i*.77,hi+1.8+i*.92,BONE,9,14,1,.051);
    L.tube([V(s*(A+2.17),6.71+i*1.27,z),V(s*(A+1.01),y-3,z),V(s*(W+3.2),y-.84,z),V(x,y+.43,z)],
     [.16,.111],hi-1.53+i*.75,hi+2+i*.92,GILT,6,13);
    for(let k=0;k<4;k++){
     const px=A+1.68-k*1.25,py=y-4.37+1.41*k-.175*k*k;
     L.tube([V(s*px,py,z),V(s*(px+.28),py+1.11,z),V(s*(px+.18),py+1.83,z)],
        [.191,.003],hi+.45+.4*k,hi+1.87+.35*k,BONE,6,6);
    }
   }
   finial(L,s*(A+2.19),9.3,z,6.05,.85,hi+.08);
   finial(L,wallX,11.61,z,6.39,.902,hi+.54);
  }
  if(j<8){
   const forward=panel(x,0,z-STEP/2,0,-s);
   // Apse-facing arcade, triforium gallery and clerestory.
   arch(L,forward,STEP/2,5.15,8.13,0,.454,hi-2.8,hi+.6,BONE,15);
   arch(L,forward,STEP/2-.44,4.91,8.04,-.29,.144,hi-2.28,hi+.49,GILT,15);
   arch(L,forward,STEP/2-.713,4.5,8.111,-.245,.095,hi-1.7,hi+.77,BONE,12);
   for(let k=0;k<3;k++) {
    const y=13.2+.457*k;
    L.tube(u=>forward(lerp(-STEP/2,STEP/2,u),y+.068*sin(u*PI*4),-.107),[.225,.207],
      hi+.19,hi+1.41,k===1?GILT:BONE,7,9);
   }
   for(let k=-1;k<2;k++){
    const q=(u,v,d=0)=>forward(u+k*1.74,v+13.98,d);
    lancet(L,q,.779,3.32,18.53-j*.081,k+1, false);
   }
   if(j!==6&&j!==7){
    const side=panel(s*A,1.16,z-STEP/2,0,-s);
    lancet(L,side,2.637,10.82,18.72+sin(j)*.37,j%3,true);
    const high=panel(x,17.02,z-STEP/2,0,-s);
    lancet(L,high,2.55,6.09,19.83+cos(j),1+j%2);
    for(const a of signs){
     const elbow=panel(s*(W+A)/2,0,z);
     L.tube(u=>pointed(elbow,a,(A-W)/2,4.31,8.8,u),[.314,.17],hi-2.3,hi+.16,BONE,9,12);
    }
    const canopy=(u,v)=>forward(u*STEP-STEP/2,12.54+.428*sin(PI*u)-.671*Math.pow(2*v-1,2),v*(A-W));
    L.sheet(canopy,10,8,(u,v)=>hi+.781*v+.3*sin(PI*u),0,CARAPACE,0,(u,v)=>canopy(u,0));
    for(const d of signs)L.tube(u=>canopy(.5+d*(u-.5),u).add(V(0,-.206,0)),[.154,.081],hi-.14,hi+1.52,BONE,6,11,0,.031);
    L.sheet((u,v)=>forward(u*STEP-STEP/2,13.82+3.1*v,0.26),5,3,hi,hi+2.1,BARK);
   }
  }
 }
 if(j<8)vault(L,z,j,hi+.08);
 L.flush();
}

function tower(L,s) {
 const X=8.993*s,r=3.08,h=24.11;
 const t=6.92,top=17.5;
 L.bay('belfry'+s);
 const front=panel(X,0,2.15);
 const out=X+s*4.24;
 trunk(L,out,.26,9.617,.807,t+.96,15.112,false);
 finial(L,out,9.39,.26,7.264,1.146,15.024,true);
 for(const step of [0,1]) {
  L.tube([V(out,.71,.262),V(out+s*.716,4.638,.351),V(out+s*.438,8.96,1.274),V(X+s*r,13.26+5.35*step,2.143)],
    u=>.269+.382*(1-u)**3,8.147+step,15.48+2.28*step,step?GILT:BONE,8,18,1,.069);
 }
 for(const dx of signs){
  const x=X+dx*r;
  trunk(L,x,2.143,h,.932,t+.24*dx,top,true);
  trunk(L,x+dx*.62,3.3,12.7,.61,t+.3,top-2.91,false);
  finial(L,x,h-.43,2.07,6.182,.976,top+.15,true);
  finial(L,x+dx*.62,12.5,3.3,6.08,.717,top-.88);
  const side=panel(x,0,-.57,0,-dx);
  lancet(L,(u,v,d)=>side(u,v+2.04,d),2.719,10.82,18.77,1,true);
  lancet(L,(u,v,d)=>side(u,v+14.13,d),2.72,9.13,19.47,0,true);
  trunk(L,x,-3.03,h-.92,.735,t+.082,top+.23,false);
  finial(L,x,h-1.03,-3.03,5.831,.91,top);
 }
 for(const [y,span,k] of [[.71,.265,BONE],[1.43,.155,GILT],[12.13,.281,BONE],[12.61,.103,GILT],
  [13.21,.238,BONE],[22.67,.158,GILT],[23.07,.291,BONE],[23.78,.174,GILT]]){
  L.tube(u=>front((2*u-1)*r,y+.176*cos(PI*2*u),.19+.405*sin(PI*u)),
    span,t+y*.45,t+y*.45+1,k,8,12);
 }
 lancet(L,(u,v,d)=>front(u,v+1.32,d),2.841,10.74,18.863,2,true);
 for(const dx of signs){
  const q=(u,v,d)=>front(u+dx*1.224,v+13.28,d);
  lancet(L,q,1.061,8.72,19.6,dx>0?0:1,true);
  L.tube([q(1.166*dx,0,.14),q(1.053*dx,6,.276),q(0,9,.31),q(-1.12*dx,10.03,.488)], [.236,.026],15.8,20.15,BONE,9,13);
  for(let k=0;k<4;k++){
   const z=3.13+k*.066;
   const near=V(X+dx*(2.57+.177*k),.12,z);
   const knuckle=V(near.x+dx*.52,1.21+.51*k,z+.637);
   const end=V(near.x+.163*dx,4.13+1.93*k,z-.12);
   L.tube([near,knuckle,end],u=>.231*pow(1-u,.73),t+.14*k,13.22+.27*k,k%2===0?BONE:GILT,7,11,0,.081);
  }
 }
 arch(L,front,2.896,5.16,7.66,.41,.262,14.5,17.33,BONE);
 arch(L,front,2.63,4.463,7.67,.56,.107,14.6,17.57,GILT);
 for(let k=-3;k<=3;k++){
  const x=X+k*.83,y=23.32+.44*abs(k);
  finial(L,x,y,2.07,k===0?4.5:2.3,.424,top+.099*abs(k));
 }
 finial(L,X,h-1.46,-.33,13.93,3.305,17.84,true);
 for(const i of signs)for(const j of signs) {
  finial(L,X+2.07*i,h-.628,-.51+1.97*j,7.82,1.211,18.11);
 }
 L.flush();
}
function facade(L) {
 L.bay('portico');
 const front=panel(0,0,1.362);
 const center=panel(0,17.463,1.532);
 // The portal is genuinely empty. Spandrels are swept up from the archivolts.
 for(const s of signs) {
  L.sheet((u,v)=>{
   const a=s*6.12*u,h=5.02+6.461*sqrt(Math.max(0,1-abs(a)/6.12));
   return front(a,lerp(h,12.42,v),-.24);
  },20,6,13.3,17.13,BARK,1,(u,v,p)=>V(p.x,p.y-1,p.z));
  for(let i=0;i<6;i++) {
   const x=3.68+.416*i,d=.81+i*.175,w=i%2===0?.298:.163,begin=6.48+.233*i;
   const column=u=>front(x*s+.205*(1-u)**4,5.134*u,d+.25*(1-u)**4);
   L.tube(column,u=>w*(1+.556*(1-u)**5+.26*u**5),begin,12.33+i*.12,i%2?GILT:BONE,10,13,0,.046);
   const arc=u=>pointed(front,s,x,4.711+i*.51,5.134,u,d+.276*u);
   L.tube(arc,u=>w*(1+.142*cos(46*u)),12.33+i*.12,15.95+i*.19,i%2?GILT:BONE,10,31,i,.052);
   if(i===2||i===4)for(let k=0;k<=18;k++) {
    const h=k/18,at=arc(h),time=12.33+h*4.18+i*.12;
    at.z+=.227;L.bead(at,.123,time,ABALONE,1.16,k,7);
   }
   if(i===0||i===3){
    L.tube(u=>arc(u).add(V(0,0,w)),.044,12.4,16.73,NERVE,5,27);
   }
  }
  // Flexible chevrons of the main gable.
  for(let i=0;i<4;i++) {
   L.tube([front(s*(5.482+i*.26),18.1,.71),front(s*(4.7+i*.18),22.12,.78+i*.174),
      front(s*2.429,24.77+.44*i,.731),front(0,27.35+.61*i,.783)],
    [.302-.032*i,.183],16.2+i*.27,19.894+i*.38,i%2?GILT:BONE,9,19,i,.056);
  }
  for(let j=0;j<4;j++)finial(L,s*(4.66-j*.978),21.56+j*1.27,2.168,3.706-j*.203,.477,18.854+.16*j);
 }
 L.sheet((u,v)=>{
  const a=TAU*u,lim=Math.min(6.174/(abs(cos(a))+.0001),5.333/(abs(sin(a))+.0001));
  return polar(center,a,lerp(4.736,lim,v),-.309-.08*sin(54*a));
 },88,6,(u,v)=>16.145+1.412*sin(TAU*u)+v*.36,0,CARAPACE);
 L.sheet((u,v)=>front(lerp(-5.3,5.3,u)*(1-v),22.42+5.786*v,-.071),19,6,17,19.42,BARK);
 for(const [r,y,d,k] of [[.168,12.31,.65,GILT],[.193,12.05,.675,BONE],[.093,22.64,.312,GILT]]){
  L.tube(u=>front(lerp(-5.93,5.93,u),y+.224*abs(sin(PI*u*4)),d),r,15.86,17.4,k,7,28);
 }
 rose(L,center,4.866,21.425,16);
 for(let j=0;j<9;j++){
  const dx=(j-4)*.94,base=22.31-.038*dx*dx,span=5.23-abs(dx)*.992;
  const peak=front(dx*.913,base+span,.492);
  for(const s of signs){
   L.tube([front(dx+s*.397,base,.355),front(dx+s*.37,base+span*.527,.521),peak],
    [.086,.048],16.974+.083*j,20.28,GILT,6,9);
  }
  L.tube([front(dx,base,.371),front(dx,base+span*.384,.644),peak],[.102,.026],17.51,20.617,BONE,6,9);
  L.bead(peak,.098,20.292,ABALONE,1.411,0,7);
 }
 finial(L,0,27.08,2.02,5.573,.846,18.83,true);
 L.flush();
 for(const s of signs)tower(L,s);
}
function crossing(L){
 L.bay('apse');
 const n=7,R=10.6,Z=ALTAR-STEP;
 for(let i=0;i<=n;i++){
  const a=i*PI/n,px=R*cos(a),pz=Z-R*sin(a);
  if(i!==0&&i!==n)trunk(L,px,pz,20,.936,13.1,18.715,false);
  L.tube([V(px,17.34,pz),V(px*.82,21.28,lerp(Z,pz,.852)),V(px*.45,23.41,lerp(Z,pz,.5)),V(0,25.62,Z)],
    [.497,.172],18.3,21.84,BONE,9,16);
  if(i<n){
   const ang=(i+.5)*PI/n;
   const q=panel((R-.33)*cos(ang),1.04,Z-(R-.33)*sin(ang),sin(ang),cos(ang));
   lancet(L,q,2.03,18.945,19.43,(i+1)%3,true);
  }
 }
 for(const s of signs){
  for(let k=-1;k<=1;k++){
   const p=panel(s*17.87,1.14,ALTAR+4.23*k,0,-s);
   lancet(L,p,2.01,19.34,20.13,(k+1)%3,true);
  }
  for(const dz of signs){
   for(const x of [10.84,17.66])trunk(L,x*s,ALTAR+STEP*dz,19.24,1.06,13.6,18.5,false);
   arch(L,panel(11.76*s,0,ALTAR+STEP*dz),6.34,6.55,13.03,0,.49,16.72,19.98,BONE,19);
   arch(L,panel(11.76*s,0,ALTAR+STEP*dz),5.95,6.1,12.85,.09,.163,16.85,20.23,GILT,16);
  }
 }
 const c=panel(0,11.5,Z-9.05);
 rose(L,c,5.672,20.2,12,1);
 // Cupola, drum and the neural guide ropes of the crossing.
 const axis=V(0,0,ALTAR);
 for(let i=0;i<3;i++)ring(L,axis,7.97+.32*i,19.5+i*.66,.347,17.7+i*.4,i===1?GILT:BONE,62,.056);
 for(let i=0;i<16;i++){
  const a=i*TAU/16;
  const dome=(u,da=0)=>V(8.46*cos(a+da)*cos(PI*u*.5),20.73+9.214*sin(PI*u*.5),ALTAR+8.46*sin(a+da)*cos(PI*u*.5));
  L.tube(u=>dome(u),u=>.391*(1-.29*u),17.86,20.5,BONE,9,16);
  L.sheet((u,v)=>dome(v,(u-.5)*TAU/16),5,11,18.89,20.85,WINDOW,i%3,(u,v)=>dome(v),2.1);
 }
 finial(L,0,28.4,ALTAR,17.483,3.573,19.711,true);
 L.flush();
}
export function cathedral(L) {
 for(let i=0;i<=8;i++)bay(L,i);
 crossing(L);
 facade(L);
}
