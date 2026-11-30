import * as T from "./assets/three.js";
import { WIDTH, HEIGHT, DEG, expansionMach } from "./physics.js";

const vertex = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const plate = `
precision highp float;
varying vec2 vUv;
uniform sampler2D field;
uniform vec2 pixel;
uniform float clock, model, mach, angle, betaUp, betaDown, mode, knife, guides, mono, standoff;
uniform vec2 fanUp, fanDown;
float smoothLine(float x, float w){return exp(-abs(x)/w);}
float hash(vec2 p){return fract(sin(dot(p,vec2(42.7,17.1)))*15314.173);}
void main(){
 vec2 uv=vUv, coord=(uv-.5)*vec2(7.2,2.8);
 float ca=cos(angle),sa=sin(angle);
 vec2 q=mat2(ca,-sa,sa,ca)*coord;
 vec4 f=texture2D(field,uv);
 vec2 ex=vec2(pixel.x,0.),ey=vec2(0.,pixel.y);
 float l=exp(texture2D(field,uv-ex).r*4.-2.),r=exp(texture2D(field,uv+ex).r*4.-2.);
 float b=exp(texture2D(field,uv-ey).r*4.-2.),t=exp(texture2D(field,uv+ey).r*4.-2.);
 float rho=exp(f.r*4.-2.);
 vec2 spacing=pixel*vec2(7.2,2.8);
 vec2 grad=vec2(r-l,t-b)/(2.*spacing);
 float lap=(r+l-2.*rho)/(spacing.x*spacing.x)+(t+b-2.*rho)/(spacing.y*spacing.y);
 vec2 orient=knife<.5?vec2(0.,1.):knife<1.5?vec2(1.,0.):normalize(coord+vec2(.0001));
 float contrast=mode>.5&&mode<1.5?lap*.0155:dot(grad,orient)*.264;
 float wall=max(max(texture2D(field,uv+ex).a,texture2D(field,uv-ex).a),max(texture2D(field,uv+ey).a,texture2D(field,uv-ey).a));
 contrast*=1.-smoothstep(.0,.18,max(wall,f.a));
 float y=abs(q.y), s=sign(q.y);
 vec3 amber=vec3(1.,.52,.16), frost=vec3(.36,.74,1.);
 vec3 col=mix(vec3(.020,.040,.056),vec3(.055,.10,.145),.4+.4*cos(q.y*2.));
 float light=0.,veil=0.,blue=0.;
 float jitter=.004*sin(q.x*20.+q.y*18.-clock*.9);
 if(model<.5){
   float beta=q.y>0.?betaUp:betaDown;
   if(beta>0.){
     float slope=tan(beta);
     float h=(y-(q.x+1.56)*slope)*cos(beta)+jitter;
     float start=smoothstep(-.03,.04,q.x+1.56);
     light+=start*(1.32*smoothLine(h,.014)+.47*smoothLine(h+.029,.048));
     blue+=start*.74*smoothLine(h-.036,.017);
     veil+=start*.28*exp(-abs(h+.09)/.14)*(1.-smoothstep(-.02,.02,h));
     vec2 fan=q.y>0.?fanUp:fanDown;
     for(int i=0;i<7;i++){
       float ray=mix(fan.x,fan.y,float(i)/6.);
       float d=(y-.31-(q.x+.4)*tan(ray))*cos(ray);
       blue+=step(.0,fan.x)*.20*smoothLine(d,.014)*smoothstep(-.4,-.26,q.x);
     }
     float wake=(y-(q.x-.76)*tan(max(.15,beta-.18)))*cos(beta);
     light+=.37*smoothLine(wake,.021)*smoothstep(.76,.95,q.x);
   }
 }else if(model<1.5){
   float x=q.x+.57;
   float span=max(.34,1.47*sqrt(max(.08,mach*mach-1.))*.61);
   float cell=fract(x/span);
   float radius=(.05+.28*abs(2.*cell-1.))*(1.+max(x,0.)*.045);
   float d=y-radius;
   float gate=smoothstep(-.02,.05,x)*exp(-max(0.,x)*.20)*smoothstep(.88,1.08,mach);
   light+=gate*(1.1*smoothLine(d,.021)+.57*smoothLine(d,.069)+.95*smoothLine(cell-.5,.023)*exp(-y*10.));
   blue+=gate*(.66*smoothLine(y-.32-.018*x,.037)+.61*smoothLine(d+.04,.031));
   veil+=gate*.39*exp(-y*y/.11)*(.55+.45*cos(cell*6.283));
 }else if(model<2.5){
   float d=q.x+1.03+standoff-y*y*(.62+1./max(1.,mach));
   float gate=smoothstep(.98,1.12,mach);
   light+=gate*(1.4*smoothLine(d,.018)+.51*smoothLine(d,.065));
   blue+=gate*.73*smoothLine(d+.042,.024);
   veil+=gate*.4*exp(-abs(d-.11)/.15);
 }else{
   for(int n=0;n<2;n++){
     vec2 v=q-vec2(n==0?-.53:-.13,n==0?.28:-.28);
     float loc=-.25+(mach-.88)*2.+.055*sin(clock*1.8+float(n));
     float h=v.x-loc-.19*v.y;
     float gate=smoothstep(.05,.18,v.y)*exp(-max(0.,v.y-.15)*4.2)*smoothstep(.76,.98,mach);
     light+=gate*(1.04*smoothLine(h,.014)+.67*smoothLine(abs(h)-max(0.,.35-v.y)*.43,.016));
     blue+=gate*.6*smoothLine(h+.03,.024);
   }
 }
 float wakeStart=model<.5?.76:model<1.5?-.57:model<2.5?.1:.74;
 float wakeX=max(0.,q.x-wakeStart);
 float wave=.075*sqrt(wakeX)*sin(wakeX*8.-clock*3.1);
 float wakeBand=exp(-abs(q.y-wave)*8./(1.+.4*wakeX))*smoothstep(0.,.4,wakeX);
 float streakY=q.y+.012*sin(q.x*2.1+q.y*4.-clock*.18)+wakeBand*.09*sin(q.x*7.-clock*2.7+q.y*16.);
 if(model<.5&&wakeX>0.){
   float phase=wakeX*.94-clock*.55,cell=floor(phase);
   vec2 eddy=vec2((fract(phase)-.5)/.94,q.y-.108*cos(cell*3.14159));
   float spin=cos(cell*3.14159)*3.7*exp(-dot(eddy,eddy)*19.)*smoothstep(0.,.4,wakeX);
   streakY+=guides*(sin(spin)*eddy.x+(cos(spin)-1.)*eddy.y);
 }
 float row=floor(streakY*40.);
 float streak=pow(.5+.5*cos(streakY*251.33),16.)*(.25+.75*pow(.5+.5*sin(q.x*4.1-row*14.-clock*(1.9+fract(row*.316))),4.));
 col+=frost*(streak*(.055+.19*wakeBand)+.008*hash(floor(gl_FragCoord.xy)));
 col+=amber*(max(contrast,0.)*.48)+frost*(max(-contrast,0.)*.57);
 if(mode>1.5){
   float k=mode<2.5?clamp(f.g*6./max(1.,mach*1.23),0.,1.):f.b*f.b;
   vec3 map=mix(vec3(.038,.11,.24),vec3(.04,.47,.52),smoothstep(.04,.62,k));
   map=mix(map,vec3(.99,.52,.16),smoothstep(.64,.98,k));
   col=map*.62+col*.43;
 }
 float orientation=knife>1.5?1.:knife>.5?.70:1.;
 col+=guides*orientation*(amber*(light+veil)+frost*blue)*(mode>1.5?.32:1.);
 if(mode>.5&&mode<1.5) col=mix(vec3(dot(col,vec3(.28,.55,.17))),col,.14)*1.24;
 if(mono>.5) col=vec3(dot(col,vec3(.31,.58,.11)))*vec3(.99,1.,1.02);
 float gridX=smoothLine(sin((coord.x+.0)*6.2832),.035),gridY=smoothLine(sin(coord.y*6.2832),.035);
 col+=vec3(.12,.19,.23)*max(gridX,gridY)*.31;
 col*=.81+.19*smoothstep(0.,.18,min(uv.x,1.-uv.x))*smoothstep(0.,.16,min(uv.y,1.-uv.y));
 gl_FragColor=vec4(col,1.);
}`;
export function makeOptics(group) {
  const nx = 162,
    ny = 64;
  const data = new Uint8Array(nx * ny * 4);
  for (let i = 0; i < data.length; i += 4) data[i] = 128;
  const texture = new T.DataTexture(data, nx, ny, T.RGBAFormat);
  texture.minFilter = texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  const uniforms = {
    field: { value: texture },
    pixel: { value: new T.Vector2(1 / nx, 1 / ny) },
  };
  for (const k of [
    "clock",
    "model",
    "mach",
    "angle",
    "betaUp",
    "betaDown",
    "mode",
    "knife",
    "guides",
    "mono",
    "standoff",
  ])
    uniforms[k] = { value: 0 };
  for (const key of ["fanUp", "fanDown"])
    uniforms[key] = { value: new T.Vector2() };
  const screen = new T.Mesh(
    new T.PlaneGeometry(WIDTH, HEIGHT),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: plate,
      side: T.DoubleSide,
    }),
  );
  screen.position.z = -0.07;
  group.add(screen);
  const rows = 19,
    steps = 82,
    pos = new Float32Array(rows * steps * 6),
    uvs = new Float32Array(rows * steps * 4),
    indices = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < steps; i++) {
      const k = (j * steps + i) * 2;
      uvs.set([i / (steps - 1), 0, i / (steps - 1), 1], k * 2);
      if (i < steps - 1) indices.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  const ribbons = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: { clock: uniforms.clock },
      vertexShader: vertex,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      fragmentShader: `varying vec2 vUv; uniform float clock; void main(){float pulse=pow(.5+.5*cos(vUv.x*47.-clock*4.),8.);gl_FragColor=vec4(mix(vec3(.27,.78,.93),vec3(1.,.81,.46),pulse),.35+.63*pulse);}`,
    }),
  );
  ribbons.frustumCulled = false;
  group.add(ribbons);
  return {
    uniforms,
    set(config, idx, up, down, mode, knife, guides, mono, standoff) {
      const values = {
        model: idx,
        mach: config.mach,
        angle: config.angle * DEG,
        mode,
        knife,
        guides: +guides,
        mono: +mono,
        betaUp: up ? up.beta - config.angle * DEG : -1,
        betaDown: down ? down.beta + config.angle * DEG : -1,
        standoff,
      };
      for (const [k, v] of Object.entries(values)) uniforms[k].value = v;
      for (const [key, jump] of [
        ["fanUp", up],
        ["fanDown", down],
      ]) {
        const outlet =
          jump?.post > 1
            ? expansionMach(jump.post, 30 * DEG, config.gamma)
            : null;
        if (outlet)
          uniforms[key].value.set(
            15 * DEG + Math.asin(1 / jump.post),
            Math.asin(1 / outlet) - 15 * DEG,
          );
        else uniforms[key].value.set(-1, -1);
      }
      ribbons.visible = mode >= 2;
    },
    update(image) {
      texture.image.data = image.pixels;
      texture.needsUpdate = true;
      const { velocity, pixels } = image;
      for (let row = 0; row < rows; row++) {
        let y = (row / (rows - 1) - 0.5) * HEIGHT * 0.96;
        const z = 0.1 + 0.12 * Math.sin(row * 1.84),
          dx = WIDTH / (steps - 1);
        for (let i = 0; i < steps; i++) {
          const x = -WIDTH / 2 + i * dx;
          const ix = Math.max(
            0,
            Math.min(nx - 1, Math.round((x / WIDTH + 0.5) * (nx - 1))),
          );
          const iy = Math.max(
            0,
            Math.min(ny - 1, Math.round((y / HEIGHT + 0.5) * (ny - 1))),
          );
          const k = iy * nx + ix;
          const thickness =
            pixels[4 * k + 3] || Math.abs(y) >= HEIGHT / 2 ? 0 : 0.008;
          pos.set(
            [x, y - thickness, z, x, y + thickness, z + 0.004],
            (row * steps + i) * 6,
          );
          y +=
            dx *
            Math.max(
              -2,
              Math.min(
                2,
                velocity[2 * k + 1] / Math.max(0.08, velocity[2 * k]),
              ),
            );
        }
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}
