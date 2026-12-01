import { vertex, fragment, uniforms } from "./shaders.js";

export function compileProgram(gl) {
  const program = gl.createProgram();
  const stages = [];
  try {
    for (const [type, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const shader = gl.createShader(type);
      stages.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    return program;
  } catch (error) {
    gl.deleteProgram(program);
    throw error;
  } finally {
    for (const stage of stages) gl.deleteShader(stage);
  }
}
export function createRenderer(canvas) {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
  });
  if (!gl)
    throw Error(
      "WebGL2 is required to render this study. Enable hardware acceleration and reload.",
    );
  const program = compileProgram(gl);
  gl.useProgram(program);
  const loc = Object.fromEntries(
    Object.keys(uniforms).map((name) => {
      const id = gl.getUniformLocation(program, name);
      if (id === null) throw Error("Missing shader uniform " + name);
      return [name, id];
    }),
  );
  return (width, height, camera, time, dust, fold, colors) => {
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.uniform2f(loc.uSize, width, height);
    gl.uniform3f(loc.uEye, camera.eye.x, camera.eye.y, camera.eye.z);
    gl.uniform3f(loc.uLook, camera.look.x, camera.look.y, camera.look.z);
    gl.uniform1f(loc.uFocal, camera.focal);
    gl.uniform1f(loc.uTime, time);
    gl.uniform1f(loc.uDust, dust);
    gl.uniform1f(loc.uFold, fold);
    gl.uniform3fv(loc.uPrimary, colors[0]);
    gl.uniform3fv(loc.uJewel, colors[1]);
    gl.uniform3fv(loc.uAccent, colors[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
