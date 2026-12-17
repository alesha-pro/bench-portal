import * as T from './vendor/three-r187.js'
export const END=54, R=16
export const sat=x=>Math.max(0,Math.min(x,1))
export function sm(a,b,x){const f=sat((x-a)/(b-a));return f*f*(3-2*f)}
export function seed(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
// Camera rail: time, viewpoint, aim point, vertical angle, bank in degrees.
const path=[
  [0, 1.27,.146,3.56, .33,.51,.38, 45, -1.1],
  [1, 1.36,.176,3.70, .33,.58,.27, 44, -.9],
  [2.5, 1.55,.49,4.18, .24,.76,.08, 42, -.8],
  [5.2, 1.33,1.06,5.6, .25,.91,0, 37, -.28],
  [8, .18,1.27,6.5, .3,1.04,0, 36, .25],
  [11, -1.25,1.10,7.5, .09,1.08,-1, 37, .55],
  [14, -2.8,.79,8.9, -.42,1.25,-2.7, 39, .2],
  [18.2, -4.2,.64,10.2, -.24,1.95,-3.5, 41, -.38],
  [21.5, -4.3,.73,10.55, -.04,2.77,-5, 43, -.8],
  [24.8, -3,1.24,9.2, .2,3.5,-7.4, 44, -1],
  [27, -2,2.35,5.1, .6,5.4,-13.5, 44, -1.7],
  [29.8, -1.4,4.68,-2.5, 1,8.03,-18, 48, -2.1],
  [32, -1,7.3,-7.8, .04,9.83,-18, 51, -1.9],
  [34.4, .3,11.2,-10.4, -.43,15.8,-18, 53, -.65],
  [36.8, 1.4,14.12,-10.1, 2,22.3,-18, 57, 1.2],
  [38.2, 4.6,14.8,-6.3, 11.2,20.4,-14.6, 63, 1.5],
  [39.4, 8.8,12.2,-2.4, 13.4,7.64,3.24, 71, 1.8],
  [40.3, 11.34,9,-2, 3.7,2.05,3.86, 72, 1.5],
  [41.8, 10,5.7,-4.2, .58,1.5,.76, 70, 1],
  [43.6, 4.6,3.4,-8, -.23,1.15,.12, 66, .25],
  [45.25, .46,2.4,-8.27, .04,1.27,0, 60, -.7],
  [46.9, .22,2.22,-9.85, .12,1.04,0, 56, -.4],
  [47.7, .08,2.26,-12.6, .13,.85,.1, 55, -.1],
  [48.15, -.09,2.7,-15.8, .09,.07,0, 54, .08],
  [49, -.75,3.66,-29.5, -.15,-.23,0, 51, .25],
  [50.6, -2.6,5.1,-51.5, -.67,-.11,0, 46, .18],
  [52.7, -5.7,7,-67, -1,.03,0, 42, .04],
  [54, -8,8.1,-74, -1.2,.21,0, 41, 0]
]
export function hermite(pts,t) {
  let j=0;while(j<pts.length-2&&t>pts[j+1][0])j++
  const a=pts[Math.max(j-1,0)], b=pts[j], c=pts[j+1], d=pts[Math.min(pts.length-1,j+2)]
  const dt=c[0]-b[0],u=sat((t-b[0])/dt),w=u*u*(3-2*u)
  return b.slice(1).map((v,k)=>{
    const i=k+1,m0=(c[i]-a[i])/(c[0]-a[0]),m1=(d[i]-b[i])/(d[0]-b[0])
    return v+(c[i]-v)*w+dt*u*(1-u)*((1-u)*m0-u*m1)
  })
}
export function cameraAt(cam,t) {
  const [x,y,z,a,b,c,f,bank]=hermite(path,t)
  const swing=.003+.008*sm(9,21,t)+.022*sm(23,35,t)
  const tremor=swing*(1+.2*Math.cos(t*3.9))
  cam.position.set(x+Math.sin(t*2.7)*swing,y+Math.sin(t*3.1)*tremor,z+Math.cos(t*2.4)*swing)
  cam.lookAt(a+Math.sin(t*1.3)*swing,b+Math.sin(t*.87)*swing,c+Math.cos(t*1.35)*swing)
  cam.rotateZ((bank+.048*Math.sin(t*2.2))*Math.PI/180)
  cam.fov=f; cam.updateProjectionMatrix(); cam.updateMatrixWorld()
  return Math.hypot(x-a,y-b,z-c)
}
export function oceanAt(t) {
  const rise=Math.PI*.5*(.17*sm(9.5,22,t)+.83*sm(17.7,26.2,t))
  const bend=sm(37.35,42.9,t), arc=1.36+(Math.PI-1.36)*sm(38.32,47.51,t)
  const close=sm(37.9,42.55,t)
  const ext=sm(47.86,48.48,t)
  return {rise,bend,arc,close,ext}
}
export function solar(t) {
  const theta=.145+.145*sm(21.5,29,t)+2.733*sm(37.55,43.6,t)
  const elev=.087+.246*sm(15,26.7,t)+.505*sm(27,37.5,t)-.748*sm(38.1,43.7,t)
  return new T.Vector3(Math.sin(theta)*Math.cos(elev),Math.sin(elev),-Math.cos(theta)*Math.cos(elev))
}
