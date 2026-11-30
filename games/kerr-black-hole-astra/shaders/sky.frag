#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
const float tau = 6.2831853;
float hash(vec3 p) {
    p = fract(p*vec3(.1031,.11369,.13787));
    p += dot(p,p.yxz+19.19);
    return fract((p.x+p.y)*p.z);
}
float noise3(vec3 p) {
    vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),
                   mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
                   mix(hash(i+vec3(0,1,1)),hash(i+vec3(1)),f.x),f.y),f.z);
}
float cloud(vec3 p) {
    float sum=0., amp=.53;
    for(int j=0;j<6;j++){sum+=amp*noise3(p);p=p*2.07+vec3(13,2,3);amp*=.49;}
    return sum;
}
void main(){
    float lat=(uv.y-.5)*3.14159, lon=(uv.x-.5)*tau;
    vec3 dir=vec3(cos(lat)*cos(lon),cos(lat)*sin(lon),sin(lat));
    float mist=cloud(dir*6.1+3.2);
    float drift=cloud(dir*19.+vec3(1.8,-3.1,7.2)*mist);
    float fine=cloud(dir*60.+drift*3.);
    float band=exp(-4.*abs(dot(dir,normalize(vec3(.09,.60,.77)))+.42*(mist-.5)));
    float smoke=pow(clamp(1.25*drift+.62*mist-.59,0.,1.),2.0);
    float dust=pow(1.-clamp(.72*drift+.55*fine,0.,1.),1.6);
    vec3 col = vec3(.015,.020,.030)+vec3(.044,.045,.082)*mist;
    col += band*(vec3(.26,.152,.131)*smoke + vec3(.18,.13,.12)*fine*dust);
    col += vec3(.09,.074,.144)*pow(mist,3.);
    col += vec3(.07,.082,.145)*smoothstep(.37,.68,drift)*band*(.1+fine);
    color=vec4(col,1);
}
