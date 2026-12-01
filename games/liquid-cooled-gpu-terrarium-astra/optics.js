import * as T from "three";

// Keep the full resolution specimen sharp while diffusing only its bright reflections.
export function opticalPass(renderer) {
  const sceneColor = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples: 4 });
  const horizontal = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false });
  const glow = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false });
  const quadScene = new T.Scene(),
    camera = new T.Camera();
  const vertexShader = "varying vec2 tex; void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}";
  const blur = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    vertexShader,
    uniforms: {
      source: { value: null },
      stride: { value: new T.Vector2() },
      extract: { value: 1 },
    },
    fragmentShader: `varying vec2 tex;uniform sampler2D source;uniform vec2 stride;uniform float extract;
    vec3 sampleLight(vec2 p){
      vec3 c=texture2D(source,p).rgb;
      float peak=max(c.r,max(c.g,c.b));
      return c*mix(1.,smoothstep(.83,2.7,peak),extract);
    }
    void main(){
      vec3 light=sampleLight(tex)*.227;
      light+=(sampleLight(tex+stride*1.38)+sampleLight(tex-stride*1.38))*.249;
      light+=(sampleLight(tex+stride*3.23)+sampleLight(tex-stride*3.23))*.106;
      light+=(sampleLight(tex+stride*5.33)+sampleLight(tex-stride*5.33))*.0315;
      gl_FragColor=vec4(light,1.);
    }`,
  });
  const composite = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    vertexShader,
    uniforms: { source: { value: sceneColor.texture }, bloom: { value: glow.texture } },
    fragmentShader: `varying vec2 tex;uniform sampler2D source,bloom;
    void main(){
      vec3 color=texture2D(source,tex).rgb+texture2D(bloom,tex).rgb*.33;
      gl_FragColor=vec4(color,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), blur);
  quad.frustumCulled = false;
  quadScene.add(quad);
  return {
    resize(w, h) {
      sceneColor.setSize(w, h);
      horizontal.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
      glow.setSize(horizontal.width, horizontal.height);
    },
    draw(scene, view) {
      renderer.setRenderTarget(sceneColor);
      renderer.render(scene, view);
      quad.material = blur;
      blur.uniforms.extract.value = 1;
      blur.uniforms.source.value = sceneColor.texture;
      blur.uniforms.stride.value.set(1.15 / horizontal.width, 0);
      renderer.setRenderTarget(horizontal);
      renderer.render(quadScene, camera);
      blur.uniforms.extract.value = 0;
      blur.uniforms.source.value = horizontal.texture;
      blur.uniforms.stride.value.set(0, 1.15 / glow.height);
      renderer.setRenderTarget(glow);
      renderer.render(quadScene, camera);
      quad.material = composite;
      renderer.setRenderTarget(null);
      renderer.render(quadScene, camera);
    },
  };
}
