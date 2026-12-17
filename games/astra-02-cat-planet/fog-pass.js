// Low-altitude, front-to-back outscattering in an advected slab.
// RGB stores in-scattering and A the portion of scene radiance it replaces.
export const fogPass=`
uniform mat4 inverseVP;
uniform vec3 sensor,solarDirection;
uniform sampler2D vapor;
void main(){
 float z=depth(uv0);
 if(now>21.7){
   vec3 blue=vec3(.074,.231,.608),warm=vec3(.621,.217,.079);
   float v=0.;
   if(z>56.&&now<42.5){
    mat2 r=mat2(-.73737,.67549,-.67549,-.73737);
    vec2 d=vec2(1.,0.);
    for(int i=0;i<18;i++){
     float l=(float(i)+.5)/18.;
     vec2 p=uv0+d*vec2(.5625,1.)*(.0037+.067*l*l);
     v+=step(depth(p),32.)*(1.-.619*l);
     d=r*d;
    }
   }
   float glow=v*.031*smoothstep(22.8,27.,now)*(1.-smoothstep(39.,42.4,now));
   gl_FragColor=vec4(mix(blue,warm,smoothstep(.53,.87,uv0.x))*glow,0.);
   return;
 }
 vec4 a=inverseVP*vec4(uv0*2.-1.,1.,1.);
 vec3 rd=normalize(a.xyz/a.w-sensor);
 vec2 q=uv0-.5;
 float d=z*sqrt(1.+dot(q,q)*.918);
 float maxD=min(2.614,d);
 float stepD=maxD/float(VOLUME_TAPS);
 float jitter=.12+.87*random(gl_FragCoord.xy);
 vec3 c=vec3(0.);float T=1.;
 float b=.051*sin(now*1.04719755-.82);
 float phase=pow(max(0.,dot(rd,solarDirection)),31.);
 for(int i=0;i<VOLUME_TAPS;i++){
   float x=(float(i)+jitter)*stepD;
   vec3 w=sensor+rd*x;
   vec2 uv=vec2(w.x*.218+w.z*.106,w.y*.296+.044*w.z)+vec2(-.0027*now,.0031*now);
   vec3 n=textureLod(vapor,uv,1.23).rgb;
   float f=textureLod(vapor,uv*3.1-vec2(n.y*.126,now*.0013),.481).g;
   float field=.571*n.r+.291*n.g+.29*f;
   float h=(w.z-(1.379+b+.171*(n.b-.47)+.052*(n.g-.49)-.038*(w.x+.716)))*12.1;
   float optical=exp(-h*h)*smoothstep(.394,.728,field)*smoothstep(.017,.445,x);
   float density=1.-exp(-stepD*optical*2.73);
   vec3 scatter=mix(vec3(.142,.173,.316),vec3(.853,.48,.233),smoothstep(-.14,1.37,h+.46));
   scatter+=vec3(1.72,.836,.346)*phase*(.38+.74*n.y);
   c+=T*density*scatter;
   T*=1.-density;
 }
 float power=1.-smoothstep(14.6,21.66,now);
 gl_FragColor=vec4(c*power,(1.-T)*power);
}`;
