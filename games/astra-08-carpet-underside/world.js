import * as T from 'three';
import {smooth} from './core.js';
import {room} from './room.js';
import {city} from './city.js';
import {makeLens} from './camera.js';
import {crystalMaterial,portal} from './iris.js';
import {air,crystalStars} from './air.js';
import {looseEnd} from './thread.js';

export function world(renderer,cam,q){
 const s=new T.Scene();s.background=new T.Color(.012,.003,.015);
 renderer.info.autoReset=false;
 const uniform=value=>({value});
 const u={clockTime:uniform(0),flight:uniform(0),iris:uniform(0),dusk:uniform(0),hole:uniform(0),
   viewport:uniform(new T.Vector2()),back:uniform(null),inverted:uniform(null),constellation:uniform(crystalStars())};
 const camera=makeLens(renderer,cam,u,q);
 const loom=city(renderer,s,cam,u,q);
 const house=room(renderer,s,cam,u,q,crystalMaterial(u));
 const dust=air(s,u,q),rose=portal(s,loom.u,q),thread=looseEnd(s,u);
 // A second, inverted projection of the actual room in the high atmosphere.
 const away=new T.PerspectiveCamera(49,16/9,.015,12);
 away.position.set(.35,-.58,4.65);away.lookAt(0,.12,.15);
 const sky=new T.WebGLRenderTarget(640,360,{type:T.HalfFloatType});
 u.clockTime.value=10.5;house.update(10.5);loom.update(10.5,{focus:4});dust(10.5);rose(10.5);thread(10.5);
 renderer.setRenderTarget(sky);renderer.render(s,away);renderer.setRenderTarget(null);
 u.inverted.value=sky.texture;
 return {
  ready:camera.ready,
  resize:camera.resize,
  render(t,lens){
   u.clockTime.value=t;
   u.flight.value=smooth(16.95,22.7,t);
   u.dusk.value=smooth(20,24,t)*(1-smooth(37,41,t));
   u.iris.value=smooth(38.1,42.24,t);
   u.hole.value=.291*u.iris.value;
   house.update(t);loom.update(t,lens);dust(t);rose(t);thread(t);
   camera.render(s,house.crystalScene,t,lens);
  }
 }
}
