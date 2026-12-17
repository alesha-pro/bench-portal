import * as T from 'three';
import {V,ss,track,mix,TAU,eyePos,faceWorld,tilt,skull,breathOffset,sin,cos,clamp} from './shapes.js';
export const DURATION=54;
const lens=faceWorld(eyePos);
const approach=(distance,side=0,high=0)=>faceWorld(eyePos.clone().add(V(-.287+side,.016+high,1).normalize().multiplyScalar(distance))).toArray();
const path=[
 // Seconds, camera XYZ. The plateau is about three percent of the planet's diameter deep.
 [-2,-2.46,1.32,1.586],[0,-2.059,1.572,1.525],[1.9,-1.752,1.778,1.57],
 [4.2,-1.453,1.866,1.548],[6.25,-1.18,1.914,1.471],[8.5,-.845,2.019,1.493],
 [10.7,-.493,2.077,1.536],[12.7,-.192,2.035,1.508],[14.4,.041,2.00,1.568],
 [16,.158,2.102,1.773],[18,-.068,2.338,2.218],[20,-.681,2.58,2.981],
 [22,-1.85,2.72,4.49],[25,-3.97,3.2,7.42],[28.5,-4.24,2.6,10.95],
 [32,-2.55,1.51,12.32],[36,.06,.43,12.68],[38.7,1.31,-.28,11.07],
 [40,1.577,-.45,9.35],[42,1.273,-.388,6.32],[43.7,.854,.035,4.31],
 [45.1,...approach(1.523,.035,.039)],[46.8,...approach(1.109,.045,.023)],[48.8,...approach(.931,.036,.024)],
 [50.5,...approach(.861,.01,.032)],[52.3,...approach(.821,-.014,.042)],[54,...approach(.815,-.022,.054)]];
const target=[
 [15,1.4,1.96,1.264],[16,1.361,1.962,1.351],[18,1.273,2.116,1.385],[20,1.046,1.725,1.306],
 [22,.52,1.135,.904],[25,.047,.437,.576],[28,-.12,.192,.469],[32,-.088,.136,.478],
 [36,-.017,.18,.486],[38.7,.139,.161,.631],[40,.405,.08,.88],[42,1.03,.024,1.46],
 [43.7,1.297,.078,1.779],[45.1,lens.x+.04,lens.y-.032,lens.z-.024],[46.8,...lens.toArray()],
 [48.8,...lens.toArray()],[52,...lens.toArray()],[54,...lens.toArray()]];
const angles=[[0,.297,-.176,-.052,51,.41],[2,.208,-.203,-.023,51,.49],[5,.178,-.178,-.009,47,.55],[8,.126,-.145,-.028,50,.51],[11,-.05,-.226,-.04,46,.71],[14,-.137,-.215,-.014,45,.7],[16,-.178,-.28,.03,43,.86],[18,-.185,-.31,.051,44,1.37],[21,0,0,.028,42.6,1.25],[25,0,0,.006,40.1,1],[29,0,0,.01,37.8,0],[34,0,0,-.013,35.8,0],[38.4,0,0,-.039,36.3,0],[42,0,0,-.06,35.1,0],[44,0,0,-.016,36,0],[47,0,0,.01,38,0],[49.9,0,0,.01,37.5,0],[54,0,0,.001,38,0]];
export function cameraAt(camera,t){
 const p=V(...track(path,t)),[turn,pitch,roll,fov,focal]=track(angles,t);
 const start=1-ss(14.55,18.26,t),w=1-ss(16,20,t);
 p.z+=w*breathOffset(p.x,p.y,p.z,t);
 const micro=mix(.0028,.00061,ss(8,24,t));
 const far=V(...track(target,t)),near=p.clone().add(V(1,turn,pitch));
 const aim=far.lerp(near,start);
 const range=aim.distanceTo(p);
 aim.x+=micro*range*sin(4.73*t+.3);aim.z+=micro*range*sin(3.049*t+1.2);aim.y+=micro*range*.68*sin(6.04*t);
 const localUp=V(0,1,0).applyQuaternion(tilt);
 const q=ss(12.2,22.,t)*Math.PI*.5;
 camera.up.copy(V(0,sin(q),cos(q)).lerp(localUp,ss(41,49.5,t)));
 camera.position.copy(p);camera.fov=fov;camera.near=mix(.004,.095,ss(15,23,t))*(1-.72*ss(42,48,t));camera.far=90;
 camera.lookAt(aim);camera.rotateZ(roll+micro*sin(t*2.19));
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 return {focus:mix(focal,range-mix(.83,0,ss(41,45,t)),ss(17.6,21.6,t)),distance:range,air:1-ss(14,24.7,t)};
}
