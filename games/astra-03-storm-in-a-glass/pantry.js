import * as T from "./vendor/three.js";
import {V,mesh,box,orb,ring,pole,lathe,wire,rand,tau,group,pbr,lit,canvasTex} from "./core.js";

export function pantry(room,p,metal,white,crème,wood,black){
  const r=rand(4257),rust=pbr(0x8b4a2a,.43,.13),leaf=pbr(0x243722,.45,.08);
  const blue=pbr(0x1e4355,.39,.24),bottle=pbr(0x253321,.17,.54),ochre=pbr(0xad6b23,.38,.24);
  const bluePilot=lit(0x72bfea,2.8),ember=lit(0xff6717,4.4),litWall=lit(0xf8bb73,1.28);
  for(const [x,y,s]of [[-4.19,1.81,1.1],[-8.09,1.78,.76],[-11.22,1.79,1.53]]){
    const plant=group(room,x,y,-11.84);plant.scale.setScalar(s);
    pole(plant,rust,0,.51,0,.443,1.035,.765,26);ring(plant,rust,0,1.01,0,.757,.082);
    pole(plant,black,0,.996,0,.662,.133,.706);
    for(let j=0;j<15;j++){
      const xx=(r()-.5)*2.68,zz=(r()-.5)*2.42,yy=1.1+r()*2.03;
      wire(plant,leaf,[0,1,0],[xx,yy,zz],.035,.021,6);
      const a=orb(plant,leaf,xx,yy,zz,.217,.49,.093,8);a.rotation.set(r()*3,r()*3,r()*3)
    }
  }
  for(let i=0;i<15;i++){
    const x=-15.2+i*2.1;
    for(let j=0;j<3;j++){
      if(x>-12&&x<-2&&j>=1)continue;
      box(room,crème,x,1.19+j*2.1,-13.535,2.067,2.068,.23)
    }
  }
  const rack=group(room,.1,1.01,-11.5);
  box(rack,wood,0,1.85,0,4.35,.18,1.07);
  for(let j=0;j<6;j++){
    const x=-1.77+j*.715,h=.66+r()*.74;
    pole(rack,[blue,ochre,bottle,rust][j%4],x,1.945+.5*h,0,.282,h,.278,14);
    pole(rack,metal,x,1.968+h,0,.281,.14);
    if(j%3===0)pole(rack,crème,x,1.944+.53*h,0,.29,.34)
  }
  for(let j=0;j<9;j++){
    const x=-1.99+j*.462,h=.23+r()*.76;
    pole(rack,[bottle,white,rust][j%3],x,h*.5,0,.214,h,.196);
    pole(rack,metal,x,h+.12,0,.194,.24,.1);
    pole(rack,wood,x,h+.311,0,.104,.2);
  }
  for(let x of [3.1,7.09]){
    pole(room,black,x,1.146,-8.66,.74,.17);
    ring(room,metal,x,1.18,-8.66,.72,.063);
    box(room,black,x,1.21,-8.66,1.85,.13,.18);
    box(room,black,x,1.21,-8.66,.18,.13,1.81)
  }
  for(let i=0;i<22;i++){
    const a=i/22*tau;
    orb(room,i%4===0?bluePilot:ember,5.15+.997*Math.cos(a),1.22,-9.1+Math.sin(a),.074,.163,.073,8)
  }
  for(let s of [-1,1])box(room,black,5.15+1.492*s,2.7,-9.1,.543,.23,.41);
  orb(room,ember,7.46,.51,-7.38,.087);
  const bell=group(room,-1.87,.79,-9.46);
  orb(bell,blue,0,.734,0,.842,.734,.841);
  pole(bell,crème,0,.173,0,.7,.21);
  pole(bell,metal,0,1.388,0,.48,.163,.34);
  orb(bell,black,0,1.56,0,.16,.123,.16);
  ring(bell,black,0,1.29,0,.76,.063).rotation.x=0;
  wire(bell,blue,[.61,.78,0],[1.09,1.29,0],.194,.103);
  const spout=ring(bell,metal,1.097,1.308,0,.133,.038);spout.rotation.z=-.71;
  const lamp=group(room,4.48,.86,-5.48);
  lathe(lamp,metal,0,0,0,[[.031,0],[.48,.02],[.512,.071],[.462,.161],[.286,.199],[.071,.268],[.066,1.48]]);
  pole(lamp,litWall,0,1.776,0,.933,.947,.454,42);
  ring(lamp,rust,0,1.303,0,.923,.025);
  ring(lamp,rust,0,2.25,0,.45,.028);
  orb(lamp,lit(0xffc373,7),0,1.284,0,.204,.222,.207);
  for(let i=0;i<17;i++){
    const a=i/17*tau;
    wire(lamp,rust,[.927*Math.cos(a),1.301,.927*Math.sin(a)],[.454*Math.cos(a),2.25,.454*Math.sin(a)],.014,.011,5)
  }
  // A few crumbs and a forgotten crust keep the foreground from reading as a prop library.
  const crust=pbr(0x74401d,.85,.02),crumb=pbr(0xc08a42,.89,.01);
  for(let i=0;i<65;i++){
    let x=-2.69+r()*.9,z=.49-r()*.84;
    const s=.037*r()**2+.006;
    const d=Math.hypot(x+2.7,z-.12),y=.093+.027*Math.min(1,Math.max(0,(d-.53)/.19));
    const o=mesh(new T.IcosahedronGeometry(s,0),i%4===0?crust:crumb,p,x,y+s*.61,z);
    o.scale.set(1.29,.58+r()*.35,.79);o.rotation.set(.46*r(),r()*6.2,.39*r())
  }
  const mug=group(p,-3.41,.023,-1.98);
  lathe(mug,white,0,0,0,[[.001,.001],[.41,.001],[.51,.07],[.56,.43],[.602,1.18],[.579,1.22],[.548,1.19],[.52,.31],[.21,.14]]);
  ring(mug,blue,0,1.202,0,.582,.023);
  ring(mug,blue,0,.19,0,.548,.017);
  ring(mug,white,-.67,.668,0,.334,.079).rotation.x=0;
  pole(mug,wood,0,.99,0,.539,.031);
}

export function spoonShape(root,chrome){
  const bowl=lathe(root,chrome,0,-.069,0,[[.005,.003],[.252,.009],[.45,.024],[.68,.052],[.91,.101],[1,.135],[.984,.152],[.87,.118],[.65,.082],[.48,.059],[.33,.042],[.01,.036]],52);
  bowl.scale.set(.533,1,.35);
  const handle=new T.PlaneGeometry(1,1,29,7),a=handle.attributes.position;
  for(let j=0;j<a.count;j++){
    const u=a.getX(j)+.5,v=a.getY(j)*2;
    const x=.382+2.023*u,w=(.071+.067*Math.cos((u-.965)*2.69)**4+.064*Math.cos((u+.01)*3.57)**10)*Math.min(1,Math.sqrt((1.-u)*15.));
    a.setXYZ(j,x,.065+.067*Math.sin(3.51*u)-.041*u+.026*(1-v*v),w*v)
  }
  handle.computeVertexNormals();chrome.side=T.DoubleSide;mesh(handle,chrome,root)
}
