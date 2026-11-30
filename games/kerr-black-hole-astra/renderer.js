const vertexSource = `#version 300 es
out vec2 uv;
void main(){
    vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
    uv=p;
    gl_Position=vec4(p*2.-1.,0,1);
}`;

const shaderNames = ["geodesic", "sky", "plasma", "finish"];
const observerRadius = 46;
const skyWidth = 2048;
const skyHeight = skyWidth / 2;
const sampleWidth = 144;
const sampleHeight = 96;

function noiseTexture() {
  const size = 256;
  const choices = new Uint8Array(size * size);
  let seed = 122501;
  for (let i = 0; i < choices.length; i++) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    choices[i] = seed >>> 24;
  }
  function layer(x, y, count) {
    x *= count / size;
    y *= count / size;
    const ix = Math.floor(x), iy = Math.floor(y);
    const rawX = x - ix, rawY = y - iy;
    const fx = rawX * rawX * (3 - 2 * rawX);
    const fy = rawY * rawY * (3 - 2 * rawY);
    const at = (i, j) => choices[(i % count) + (j % count) * size];
    const a = at(ix, iy) * (1 - fx) + at(ix + 1, iy) * fx;
    const b = at(ix, iy + 1) * (1 - fx) + at(ix + 1, iy + 1) * fx;
    return a * (1 - fy) + b * fy;
  }
  const result = new Uint8Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const value = .53 * layer(x,y,8) + .28 * layer(x,y,16) +
        .13 * layer(x,y,32) + .06 * layer(x,y,64);
      result[y * size + x] = Math.min(255, Math.max(0, (value - 128) * 1.65 + 128));
    }
  }
  return result;
}

export async function createRenderer(canvas) {
  const gl = canvas.getContext("webgl2", {
    alpha:false, antialias:false, depth:false, stencil:false,
    powerPreference:"high-performance",
  });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) {
    throw new Error("This observatory needs WebGL 2 with floating point render targets.");
  }
  const sources = await Promise.all(shaderNames.map(async (name) => {
    const response = await fetch(new URL(`shaders/${name}.frag`, import.meta.url));
    if (!response.ok) throw new Error(`Could not load the ${name} shader.`);
    return response.text();
  }));

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  }

  const vertex = compile(gl.VERTEX_SHADER, vertexSource);
  const programs = {};
  shaderNames.forEach((name, index) => {
    const program = gl.createProgram();
    const fragment = compile(gl.FRAGMENT_SHADER, sources[index]);
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    const uniforms = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < count; i++) {
      const { name } = gl.getActiveUniform(program, i);
      uniforms[name] = gl.getUniformLocation(program, name);
    }
    programs[name] = { program, uniforms };
  });
  gl.deleteShader(vertex);
  gl.disable(gl.DITHER);
  gl.bindVertexArray(gl.createVertexArray());

  function texture(width, height, format, filter = gl.NEAREST, mips = false) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    const levels = mips ? 1 + Math.floor(Math.log2(Math.max(width,height))) : 1;
    gl.texStorage2D(gl.TEXTURE_2D, levels, format, width, height);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }
  function target(textures) {
    const fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    const buffers = textures.map((tex, index) => {
      const attachment = gl.COLOR_ATTACHMENT0 + index;
      gl.framebufferTexture2D(gl.FRAMEBUFFER, attachment, gl.TEXTURE_2D, tex, 0);
      return attachment;
    });
    gl.drawBuffers(buffers);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error("The GPU could not allocate the observation buffer.");
    }
    return fb;
  }
  function pass(name, fb, width, height) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.viewport(0,0,width,height);
    gl.useProgram(programs[name].program);
    return programs[name].uniforms;
  }
  function bind(location, unit, tex) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(location, unit);
  }
  function draw() {
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  const sky = texture(skyWidth, skyHeight, gl.RGBA8, gl.LINEAR, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  const skyTarget = target([sky]);
  pass("sky",skyTarget,skyWidth,skyHeight);
  draw();
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.deleteFramebuffer(skyTarget);

  const noise = texture(256,256,gl.R8,gl.LINEAR,true);
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,256,256,gl.RED,gl.UNSIGNED_BYTE,noiseTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  gl.generateMipmap(gl.TEXTURE_2D);

  const samples = texture(sampleWidth,sampleHeight,gl.RGBA8);
  const sampleTarget = target([samples]);
  const bytes = new Uint8Array(sampleWidth * sampleHeight * 4);
  let maps, lensTarget, scene, sceneTarget, width=0, height=0, lastKey="";
  let measured = false, peakG=1, estimate=0;
  function resize(w,h) {
    if (maps) {
      maps.forEach(tex => gl.deleteTexture(tex));
      gl.deleteTexture(scene);
      gl.deleteFramebuffer(lensTarget);
      gl.deleteFramebuffer(sceneTarget);
    }
    width = canvas.width = w;
    height = canvas.height = h;
    maps = [texture(w,h,gl.RGBA16F),texture(w,h,gl.RGBA16F)];
    lensTarget = target(maps);
    scene = texture(w,h,gl.RGBA16F,gl.LINEAR,true);
    sceneTarget = target([scene]);
    lastKey = "";
  }

  return function render(s) {
    const ratio = Math.min(devicePixelRatio,1.5,Math.sqrt(1250000/(s.width*s.height))) * s.quality;
    const w = Math.max(1,Math.round(s.width*ratio)), h = Math.max(1,Math.round(s.height*ratio));
    if (w !== width || h !== height) resize(w,h);
    const field = s.field * Math.max(1, 1.67*s.height/s.width);
    const angle = s.inclination*Math.PI/180;
    const key = [s.spin,angle,field,s.moving].join(",");
    const retraced = key !== lastKey;
    if (retraced) {
      const u = pass("geodesic",lensTarget,w,h);
      gl.uniform2f(u.extent,w,h);
      gl.uniform1f(u.halfField,field);
      gl.uniform1f(u.observerRadius,observerRadius);
      gl.uniform1f(u.spin,s.spin);
      gl.uniform1f(u.inclination,angle);
      gl.uniform1i(u.maxSteps,s.moving ? 164 : 224);
      draw();
      measured = false;
      lastKey = key;
    }
    const u = pass("plasma",sceneTarget,w,h);
    const sigmaObserver = observerRadius**2 + (s.spin*Math.cos(angle))**2;
    const observerClock = 1/Math.sqrt(1 - 2*observerRadius/sigmaObserver);
    gl.uniform2f(u.extent,w,h);
    for (const [name,val] of Object.entries({
      spin:s.spin, inclination:angle, isco:s.isco, rate:s.rate, halfField:field,
      clockTime:s.time, azimuth:s.azimuth, flareAge:s.flareAge, observerRadius, observerClock,
    })) gl.uniform1f(u[name],val);
    gl.uniform1i(u.shifted,s.shifted);
    gl.uniform1i(u.gridOn,s.grid);
    gl.uniform1i(u.ringOn,s.ring);
    bind(u.intersections,0,maps[0]); bind(u.celestialMap,1,maps[1]);
    bind(u.skyMap,2,sky); bind(u.turbulence,3,noise);
    if (!measured && !s.moving) {
      gl.bindFramebuffer(gl.FRAMEBUFFER,sampleTarget);
      gl.viewport(0,0,sampleWidth,sampleHeight);
      gl.uniform1i(u.measure,1);
      draw();
      gl.readPixels(0,0,sampleWidth,sampleHeight,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
      let peak=0, sum=0;
      for (let i=0;i<bytes.length;i+=4) {
        peak=Math.max(peak,(256*bytes[i]+bytes[i+1])/16384);
        sum+=bytes[i+2];
      }
      peakG=peak;
      estimate=sum/(sampleWidth*sampleHeight)*w*h;
      measured=true;
      pass("plasma",sceneTarget,w,h);
    }
    gl.uniform1i(u.measure,0);
    draw();
    const out = pass("finish",null,w,h);
    bind(out.image,0,scene);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1f(out.pixelRatio,ratio);
    draw();
    return { peakG:s.shifted ? peakG : 1, steps:retraced ? estimate : 0, ruler:5*s.height/(2*field) };
  };
}
