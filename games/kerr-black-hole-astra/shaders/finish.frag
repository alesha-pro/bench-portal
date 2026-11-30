#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D image;
uniform float pixelRatio;
vec3 blur(float lod) {
    return textureLod(image,uv,lod+log2(pixelRatio)).rgb;
}
void main(){
    vec3 scene=textureLod(image,uv,0.).rgb;
    vec3 glow=.11*blur(2.6)+.085*blur(4.1)+.055*blur(5.2)+.025*blur(6.2);
    vec3 light=scene+glow*vec3(1.,.81,.69);
    light*=1.-.12*smoothstep(.24,.74,length(uv-.5));
    vec3 mapped=1.-exp(-light*1.18);
    vec3 display=mix(12.92*mapped,1.055*pow(mapped,vec3(1./2.4))-.055,step(vec3(.0031308),mapped));
    float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    color=vec4(display+(grain-.5)*.008,1);
}
