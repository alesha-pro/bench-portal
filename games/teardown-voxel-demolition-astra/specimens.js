import { VoxelGrid, noise } from './engine.js';

export const specimens = [
  { name: 'Northpoint Light', short: 'Lighthouse', detail: 'Coastal brick lighthouse & wooden pier', code: 'NP', water: true, focus: 14.8, angle: 0.52 },
  { name: 'Cinder Arch', short: 'Bridge', detail: 'Steel truss arch bridge & supply convoy', code: 'CA', water: true, focus: 9.4, angle: 0.54 },
  { name: 'Vermilion Shrine', short: 'Pagoda', detail: 'Timber pagoda watchtower & bell shrine', code: 'VS', water: false, focus: 14.5, angle: 0.52 }
];

function workshop(grid) {
  const put = (x, y, z, kind) => grid.put(x, y, z, kind);
  function box(x1, y1, z1, x2, y2, z2, kind) {
    for (let y = y1; y <= y2; y += 1)
      for (let x = x1; x <= x2; x += 1)
        for (let z = z1; z <= z2; z += 1) put(x, y, z, kind);
  }
  function ring(cx, y, cz, radius, thickness, kind, skip = () => false) {
    for (let x = -Math.ceil(radius); x <= radius; x += 1)
      for (let z = -Math.ceil(radius); z <= radius; z += 1) {
        const d = Math.hypot(x, z);
        if (d <= radius && d >= radius - thickness && !skip(x, z)) put(cx + x, y, cz + z, kind);
      }
  }
  function terrain(x, z, top, cap) {
    for (let y = 0; y <= top; y += 1) {
      const band = y + Math.round(Math.sin(x * 0.32 + z * 0.17) * 0.9);
      const kind = band % 5 === 1 ? 'limestone' : band % 5 === 0 ? 'shale' : 'rock';
      put(x, y, z, y === top && cap ? cap : kind);
    }
  }
  function crate(x, y, z, size = 3) {
    box(x, y, z, x + size - 1, y + size - 1, z + size - 1, 'crate');
    for (let i = 0; i < size; i += 1) {
      for (const j of [0, size - 1]) {
        put(x + i, y + size - 1, z + j, 'plank');
        put(x + j, y + i, z + size - 1, 'wood');
      }
      put(x + i, y + i, z + size - 1, 'plank');
    }
  }
  function pine(x, ground, z, h) {
    box(x, ground, z, x, ground + h - 1, z, 'darkWood');
    for (let i = 2; i <= h; i += 1) {
      const r = Math.max(0, Math.floor((h - i) * 0.41) - (i % 3 === 0 ? 1 : 0));
      for (let a = -r; a <= r; a += 1)
        for (let b = -r; b <= r; b += 1)
          if (Math.abs(a) + Math.abs(b) <= r + 1) put(x + a, ground + i, z + b, i % 3 === 0 ? 'darkGrass' : 'leaf');
    }
  }
  return { put, box, ring, terrain, crate, pine };
}

function lighthouse({ put, box, ring, terrain, crate, pine }) {
  const cx = -10, cz = -4;
  function height(x, z) {
    const dx = x - cx, dz = z - cz;
    const r = Math.hypot(dx / 17, dz / 13.5);
    const edge = r + Math.sin(x * 0.54 + z * 0.23) * 0.065 + Math.cos(z * 0.71) * 0.053;
    return edge > 1.08 ? -1 : Math.max(0, Math.min(7, Math.floor((1.13 - edge) * 18)));
  }
  for (let x = -31; x <= 9; x += 1)
    for (let z = -21; z <= 14; z += 1) {
      const h = height(x, z);
      if (h >= 0) terrain(x, z, h, h >= 3 ? (noise(x, 0, z) > 0.74 ? 'grass' : 'moss') : null);
    }
  for (let y = 7; y <= 34; y += 1) {
    const radius = 6.55 - (y - 7) * 0.075;
    const color = y === 7 || y === 8 ? 'limestone' : (y >= 15 && y <= 19) || (y >= 26 && y <= 30) ? 'brick' : 'chalk';
    ring(cx, y, cz, radius, y <= 8 ? radius + 1 : 1.55, color, (x, z) =>
      (z > 0 && Math.abs(x) <= 1 && y >= 9 && y <= 13) ||
      (z > 0 && x === 1 && (y === 22 || y === 23 || y === 31 || y === 32)) ||
      (x > 0 && z === 0 && (y === 13 || y === 14 || y === 25 || y === 26)));
    if (y > 8) {
      const a = (y - 9) * Math.PI / 5;
      box(cx, y, cz, cx, y, cz, 'metal');
      for (let j = 0; j < radius - 1.65; j += 0.45) {
        const x = cx + Math.round(Math.cos(a) * j), z = cz + Math.round(Math.sin(a) * j);
        for (const sx of [x,x+1]) if(Math.hypot(sx-cx,z-cz)<radius-1.55) put(sx,y,z,'wood');
      }
    }
  }
  box(cx - 2, 8, cz + 5, cx + 2, 8, cz + 7, 'limestone');
  for (let y = 9; y <= 13; y += 1) {
    for (const k of [-2, 2]) put(cx + k, y, cz + 5, 'trim');
  }
  box(cx - 2, 14, cz + 5, cx + 2, 14, cz + 5, 'trim');
  for (let y = 35; y <= 36; y += 1) ring(cx, y, cz, y === 35 ? 5.65 : 6.4, 8, y === 35 ? 'zinc' : 'metal');
  ring(cx, 38, cz, 6.3, 1.65, 'metal');
  for (const [x,z] of [[-6,0],[6,0],[0,6],[0,-6],[-4,-4],[4,4],[-4,4],[4,-4]]) put(cx+x,37,cz+z,'metal');
  for (let y = 37; y <= 41; y += 1) {
    ring(cx, y, cz, 3.85, 1.15, 'glass');
    for (const [x,z] of [[-3,-2],[-3,2],[3,-2],[3,2],[0,3],[0,-3]]) put(cx+x,y,cz+z,'metal');
    ring(cx, y, cz, y === 39 ? 1.8 : 1.1, 3, 'lamp');
  }
  ring(cx,42,cz,4.3,5,'metal');
  ring(cx,43,cz,4.8,6,'brickDark');
  ring(cx,44,cz,3.6,5,'brick');
  ring(cx,45,cz,2.4,4,'brick');
  ring(cx,46,cz,1.5,3,'brass');
  box(cx,47,cz,cx,49,cz,'metal');

  // A dogleg pier, piled into the water and joined to the keeper's landing.
  for (let x = 0; x <= 25; x += 1) {
    for (let z = 0; z <= 5; z += 1) put(x, 5, z, x % 4 === 1 ? 'wood' : 'plank');
    if (x % 6 === 0) for (const z of [0,5]) {
      box(x,0,z,x,7,z,'darkWood');
      put(x,8,z,'trim');
    }
    if (x % 6 !== 0) put(x,7,0,'wood');
  }
  for (let z = 4; z <= 15; z += 1) {
    box(20,5,z,26,5,z,z % 3 === 0 ? 'wood' : 'plank');
    if (z % 5 === 0) for (const x of [20,26]) box(x,0,z,x,6,z,'darkWood');
  }
  for (let x = 4; x <= 13; x += 1) {
    box(x,5,-6,x,5,0,'plank');
    for (let z = -6; z <= -1; z += 1) {
      if (x === 4 || x === 13 || z === -6 || (z === -1 && x !== 8 && x !== 9))
        box(x,6,z,x,10,z,(x + z) % 4 === 0 ? 'chalk' : 'trim');
    }
  }
  for (let z = -7; z <= 0; z += 1) {
    const y = 11 + Math.min(z + 7, -z);
    box(3,y,z,14,y,z,z % 2 === 0 ? 'brickDark' : 'roof');
    if (y > 11) for (const x of [4,13]) box(x,11,z,x,y-1,z,'wood');
  }
  for (const [x,z] of [[4,-6],[12,-6],[4,-1],[12,-1]]) box(x,0,z,x,5,z,'darkWood');
  for(const x of [5,11]){
    box(x,8,-1,x+1,9,-1,'glass');
    box(x,7,0,x+1,7,0,'brickDark');
  }
  box(12,12,-4,12,16,-4,'brickDark');put(12,17,-4,'shale');
  crate(16,6,2); crate(21,6,8); crate(24,6,13,2); crate(23,6,3,2);
  // A shallow fishing skiff beside the loading pier.
  for(let x=6;x<=14;x+=1){
    const w=x===6||x===14?0:x===7||x===13?1:2;
    box(x,0,10-w,x,0,10+w,'metal');
    for(const z of [10-w,10+w])put(x,1,z,'chalk');
    if(x===9||x===12)box(x,1,9,x,1,11,'plank');
  }
  for(const [x,z] of [[-20,0],[-19,3],[-15,5],[-3,2],[-6,6],[-14,-11]]){
    const h=height(x,z);
    put(x,h+1,z,'darkGrass');put(x,h+2,z,'ocher');
  }
  for (const [x,z,h] of [[-22,-7,9],[-20,-11,7],[-23,-3,6]]) pine(x,height(x,z),z,h);
  for (const [x,z] of [[-21,13],[-23,12],[8,12],[7,13],[27,-9],[-27,-13]]) {
    const r = x === -21 ? 2.8 : 1.7;
    for (let y = 0; y < 3; y += 1) ring(x,y,z,Math.max(0.3,r - y * 0.8),4,y === 2 ? 'limestone' : 'shale');
  }
  // Port marker with a painted float, daymark and amber lens.
  ring(8,0,15,2.1,3,'brickDark'); ring(8,1,15,1.6,2,'brick');
  put(8,2,15,'chalk'); put(8,3,15,'brick'); put(8,4,15,'lamp');
}

function bridge({ put, box, terrain, crate, pine }) {
  for (let x = -31; x <= 31; x += 1)
    for (let z = -18; z <= 18; z += 1) {
      const d = Math.abs(x) - 20 + Math.sin(z * 0.24) * 2.1 - Math.abs(z) * 0.17;
      if (d >= 0) terrain(x,z,Math.min(7,Math.floor(d * 1.3)), d > 3 ? 'moss' : null);
    }
  for (const x of [-24, 21]) {
    box(x,0,-7,x+3,8,7,'limestone');
    box(x-1,8,-8,x+4,9,8,'shale');
  }
  for (let x = -31; x <= 31; x += 1) {
    box(x,10,-6,x,10,6,'metal');
    box(x,11,-5,x,11,5,'zinc');
    if (Math.abs(x) % 8 < 4) put(x,11,0,'chalk');
    for (const s of [-1,1]) {
      const z = 7*s;
      const top = Math.round(14 + 12 * Math.max(0,1 - (x / 24) ** 2));
      if (Math.abs(x) <= 24) {
        box(x,top-1,z,x,top,z,'red');
        box(x,10,z,x,11,z,'brickDark');
        if (x % 6 === 0) {
          box(x,11,z,x,top,z,'red');
          box(x,top,-7,x,top,7,'red');
          put(x,top,z+s,'ocher');
        }
        const t = (x + 24) % 12, h = Math.round(11 + (t <= 6 ? t : 12 - t) / 6 * (top - 11));
        const prev=(t===0?1:t<=6?t-1:13-t)/6;
        const last=Math.round(11+prev*(top-11));
        box(x,Math.min(h,last),z,x,Math.max(h,last),z,'brick');
      } else box(x,11,z-s,x,12,z-s,'ocher');
    }
  }
  function truck(x, z, tanker) {
    for (const ax of [x+1,x+6]) for (const az of [z,z+3]) box(ax,12,az,ax+1,13,az,'rubber');
    box(x,13,z,x+8,13,z+3,'metal');
    box(x+6,14,z,x+8,15,z+3,'ocher');
    box(x+6,16,z,x+7,16,z+3,'glass');
    box(x+6,17,z,x+7,17,z+3,'ocher');
    put(x+8,14,z,'lamp'); put(x+8,14,z+3,'lamp');
    if (tanker) {
      for (let i=0; i<6; i+=1) for (let a=0; a<4; a+=1) for (let b=0; b<4; b+=1)
        if (Math.hypot(a-1.5,b-1.5)<2.0) put(x+i,14+a,z+b,i===1||i===4?'chalk':'fuel');
      put(x+3,18,z+2,'metal');
    } else { crate(x,14,z,3); crate(x+3,14,z+1,2); }
  }
  truck(13,1,true); truck(-12,-4,false);
  for (const [x,z,h] of [[-29,-12,8],[28,-13,11],[30,12,7],[-30,13,10]]) pine(x,7,z,h);
  for (const x of [-28,26]) {
    box(x,8,10,x+2,10,12,'fuel');
    box(x,9,10,x+2,9,12,'chalk');
  }
}

function pagoda({ put, box, ring, terrain, pine }) {
  for (let x=-29;x<=29;x+=1) for (let z=-17;z<=17;z+=1) {
    const r = Math.max(Math.abs(x)/30,Math.abs(z)/18) + 0.03*Math.sin(x*0.6+z);
    if (r<1.04) terrain(x,z,Math.min(4,Math.floor((1.04-r)*20)),r<0.95?'moss':null);
  }
  const cx=-6, cz=-2;
  for (let y=5;y<=7;y+=1) box(cx-11+y-5,y,cz-10+y-5,cx+11-y+5,y,cz+10-y+5,'limestone');
  for (let i=0;i<3;i+=1) box(cx-3,5+i,cz+12-i,cx+3,5+i,cz+13-i,'limestone');
  function roof(base, radius) {
    for (let r=radius; r>=2; r-=1) {
      for (let x=-r;x<=r;x+=1) for (let z=-r;z<=r;z+=1) {
        if (Math.max(Math.abs(x),Math.abs(z))!==r) continue;
        const corner = Math.min(Math.abs(x),Math.abs(z)) / radius;
        const y=base + Math.floor((radius-r)*0.63) + (corner>0.88 ? 2 : corner>0.67 ? 1 : 0);
        const rib=Math.abs(x)===Math.abs(z)||((Math.abs(x)===r?z:x)%3===0);
        box(cx+x,y-1,cz+z,cx+x,y,cz+z, rib ? 'zinc' : 'tile');
        if (r===radius) put(cx+x,y-2,cz+z,'trim');
        if (r===radius&&Math.abs(x)===r&&Math.abs(z)===r) {
          put(cx+x,y+1,cz+z,'brass');put(cx+x,y-3,cz+z,'brass');
        }
      }
    }
    box(cx-2,base+Math.floor((radius-2)*0.58)-1,cz-2,cx+2,base+Math.floor((radius-2)*0.58),cz+2,'tile');
  }
  for (const [y,h,r] of [[8,9,7],[22,6,5],[32,4,3]]) {
    box(cx-r-1,y,cz-r-1,cx+r+1,y,cz+r+1,'darkWood');
    for (const x of [-r,0,r]) for (const z of [-r,0,r]) {
      if (x===0 && z===0) continue;
      box(cx+x,y+1,cz+z,cx+x,y+h,cz+z,'redWood');
      put(cx+x,y+1,cz+z,'brass');
      box(cx+x-1,y+h-1,cz+z,cx+x+1,y+h-1,cz+z,'redWood');
    }
    for (const z of [-r,r]) box(cx-r,y+h,cz+z,cx+r,y+h,cz+z,'redWood');
    for (const x of [-r,r]) box(cx+x,y+h,cz-r,cx+x,y+h,cz+r,'redWood');
    if (y===8) {
      box(cx-r,y+3,cz-r,cx+r,y+3,cz-r,'redWood');
      for (const x of [-r,r]) box(cx+x,y+3,cz-r,cx+x,y+3,cz+r,'redWood');
      box(cx-2,y+h-1,cz-1,cx+2,y+h,cz+1,'darkWood');
      put(cx,y+h-2,cz,'metal');
      for(let j=0;j<4;j+=1) ring(cx,y+h-3-j,cz,1.2+j*0.55,3,'brass');
    }
    box(cx-r,y+h+1,cz-r,cx+r,y+h+1,cz+r,'wood');
    roof(y+h+1,r+4);
  }
  box(cx,39,cz,cx,44,cz,'brass'); ring(cx,41,cz,1.5,2,'brass');
  for(const x of [11,19]) {
    box(x,4,6,x+1,14,7,'redWood'); box(x,5,6,x+1,6,7,'metal');
  }
  box(9,12,6,22,12,7,'redWood'); box(8,15,6,23,15,7,'redWood'); box(7,16,5,24,16,8,'tile');
  for(const [x,z] of [[10,12],[21,12],[-20,10]]) {
    box(x,4,z,x,8,z,'limestone'); ring(x,8,z,1.5,2,'shale'); put(x,9,z,'lamp'); ring(x,10,z,1.6,2,'tile'); put(x,11,z,'brass');
  }
  pine(-22,4,-8,12); pine(-20,4,-12,9);
  box(16,4,-9,17,12,-8,'darkWood');
  box(12,11,-9,21,12,-8,'darkWood');
  for (const [x,y,z,r] of [[12,13,-9,3.5],[19,14,-9,4],[16,16,-8,3.1],[20,13,-6,2.5]]) {
    for (let a=-4;a<=4;a+=1) for(let b=-3;b<=3;b+=1) for(let c=-4;c<=4;c+=1)
      if (a*a+b*b*1.8+c*c<r*r) put(x+a,y+b,z+c,noise(a+x,b,c)>0.72?'petal':'blossom');
  }
  for(let x=2;x<=18;x+=1)for(let z=8;z<=10;z+=1)
    if((x+Math.floor(z/2))%4!==0)put(x,5,z,'limestone');
}

export function makeSpecimen(index) {
  const grid = new VoxelGrid();
  [lighthouse, bridge, pagoda][index](workshop(grid));
  return grid;
}
