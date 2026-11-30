#version 300 es
precision highp float;
in vec2 uv;
out vec4 color;
uniform sampler2D intersections, celestialMap, skyMap, turbulence;
uniform vec2 extent;
uniform float spin, inclination, isco, rate, halfField, clockTime, azimuth, flareAge;
uniform float observerRadius, observerClock;
uniform bool shifted, gridOn, ringOn, measure;
const float pi=3.14159265, tau=6.2831853;
const float roll=.13;

float shiftAt(float r, float xi) {
    float r32 = r*sqrt(r);
    // For circular emitters g = observerClock / (u^t * (1 - Omega * xi)).
    return observerClock*sqrt(max(.001,1.-3./r+2.*spin/r32)) / max(.03,1.+(spin-xi)/r32);
}
float gas(vec2 p, float lod) {
    return textureLod(turbulence,p,lod).r - .5;
}
float gridLine(float x){
    float width=max(.0001,fwidth(x));
    float distanceInPixels=abs(fract(x+.5)-.5)/width;
    return (1.-smoothstep(.28,1.05,distanceInPixels))*(1.-smoothstep(.22,.55,width));
}
vec3 blackbody(float temperature) {
    // Chromatic proxy for thermal X-rays. Map the simulated temperature into
    // visible blackbody colors while preserving the ordering of temperature.
    float t=clamp(temperature,0.,1.6);
    vec3 ember=mix(vec3(.76,.036,.009),vec3(1.,.215,.045),smoothstep(.17,.61,t));
    vec3 amber=mix(ember,vec3(1.,.58,.25),smoothstep(.56,.85,t));
    vec3 hot=mix(amber,vec3(1.,.88,.67),smoothstep(.81,1.11,t));
    return mix(hot,vec3(.57,.78,1.),smoothstep(1.03,1.34,t));
}
vec4 disk(vec2 point, float xi, float lod) {
    float r=length(point);
    if (r<1.005 || r>33.) return vec4(0.);
    float phi=atan(point.y,point.x)+azimuth;
    float omega=1./(r*sqrt(r)+spin);
    // Finite pattern lifetimes keep differential rotation from winding the
    // texture into unresolved filaments during long observing sessions.
    float cycle=clockTime/75.;
    float t0=fract(cycle)*75., t1=fract(cycle+.5)*75.;
    vec2 coord=vec2(phi/tau+.18*log(r),r*.047);
    vec2 flow0=coord-vec2(omega*t0*.42,0), flow1=coord-vec2(omega*t1*.42,0);
    float blend=smoothstep(0.,1.,abs(fract(cycle)*2.-1.));
    float eddy=mix(gas(flow0*vec2(2.,1.),lod),gas(flow1*vec2(2.,1.),lod),blend);
    float ripple=mix(gas(flow0*vec2(5.,2.8)+eddy*.18,lod),gas(flow1*vec2(5.,2.8)+eddy*.18,lod),blend);
    float sheet=r+1.02*eddy+.47*ripple+.14*sin(3.*phi+log(r)*4.-clockTime*.12);
    float spiral=phi/tau + .17*log(r) - clockTime*.012;
    vec2 ribbon=vec2(spiral*4.+.21*ripple, sheet*.31+eddy*.15);
    float fleck=gas(ribbon,lod);
    float silk=gas(ribbon*vec2(3.,2.3)+vec2(eddy,ripple)*.16,lod+.35);
    float wavePhase=sheet*9.1+tau*(2.*spiral+fleck*.59)+ripple*4.2+1.7*silk;
    float wave=sin(wavePhase)*(1.-smoothstep(.65,3.14,fwidth(wavePhase)));
    float ridge=1.-smoothstep(.025,.19,abs(fleck+.49*ripple+.23*silk));
    float strands=pow(.5+.5*wave,4.)*(.34+ridge)+.42*ridge;
    float density=clamp(.65+1.58*eddy+.91*ripple+.87*fleck+.66*silk, .04,1.7);
    float clump=gas(vec2(spiral*7.+.24*eddy,sheet*.13+.18*ripple),lod+.3);
    float fiber=(.23+1.04*density*density + strands*(.16+.51*density))*(.83+.62*clump);
    float inner=1.-sqrt(isco/max(isco,r));
    float peakR=isco*49./36.;
    float temp=pow(max(0.,rate*inner*pow(peakR/r,3.)*7.),.25)*pow(4./isco,.75);
    float g=shifted ? shiftAt(r,xi) : 1.;
    float thermal=temp*(.87+.16*density);
    float taper=1.-smoothstep(15.,27.,r+3.2*eddy);
    vec3 emission=blackbody(thermal*pow(g,1.36)*1.02)*pow(thermal,2.7)*pow(g,3.)*fiber*taper*.99;
    float opacity=smoothstep(isco,isco+.52,r)*taper*clamp(.68+.26*density,.4,.96);
    if (flareAge>=0. && flareAge<10.) {
        float t=flareAge/10.;
        float rp=mix(isco+4.5,1.+sqrt(1.-spin*spin),t*t);
        float angle=phi-(.55+flareAge*(.65+.08*flareAge));
        float diff=atan(sin(angle),cos(angle));
        float tail=exp(-abs(diff+.20)*2.8);
        float hot=exp(-pow((r-rp+.28*diff)/(.20+.14*tail),2.))*
                  (exp(-diff*diff*14.)+.35*tail)*smoothstep(0.,.04,t)*(1.-smoothstep(.78,1.,t));
        emission+=vec3(4.8,2.1,.72)*hot + vec3(1.8,2.8,4.)*pow(hot,3.);
        opacity=max(opacity,clamp(hot,0.,1.));
    }
    if (gridOn){
        float line=max(gridLine(log(max(1.,r))/log(1.35)),gridLine(phi/tau*18.));
        line*=1.-smoothstep(25.,32.,r);
        emission+=vec3(.09,.53,.50)*line*.75;
        opacity=max(opacity,line*.65);
    }
    return vec4(emission,opacity);
}
float starHash(vec2 p) {
    vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    h+=dot(h,h.yzx+33.33);
    return fract((h.x+h.y)*h.z);
}
// Convolve each spherical star footprint with a subpixel camera response.
// The lens Jacobian preserves arcs around caustics and sharp distant stars.
vec3 starlight(vec2 sphere,vec2 dx,vec2 dy,vec2 cells,float chance,float radius) {
    vec2 cell=floor(fract(sphere)*cells), pos=fract(sphere*cells);
    float mag=starHash(cell+19.);
    if(mag>chance) return vec3(0);
    vec2 p=pos-(.18+.64*vec2(starHash(cell+3.),starHash(cell+67.)));
    vec2 wx=dx*cells*.52, wy=dy*cells*.52;
    vec3 covariance=vec3(wx.x*wx.x+wy.x*wy.x, wx.x*wx.y+wy.x*wy.y,wx.y*wx.y+wy.y*wy.y);
    covariance.xz+=vec2(radius*radius);
    float det=max(1e-12,covariance.x*covariance.z-covariance.y*covariance.y);
    float d2=dot(p*p,covariance.zx)-2.*p.x*p.y*covariance.y;
    float weight=exp(-.5*max(0.,d2)/det)*min(1.,radius*radius*inversesqrt(det));
    float fade=1.-smoothstep(.22,.61,max(length(wx),length(wy)));
    vec3 tint=mix(vec3(.58,.70,1.),vec3(1.,.83,.64),starHash(cell+4.));
    return tint*weight*fade*(.14+.72*pow(1.-mag/chance,2.));
}
void main() {
    vec4 hits=texture(intersections,uv);
    vec4 sky=texture(celestialMap,uv);
    vec2 screen=(uv-.5)*2.*extent/extent.y*halfField;
    float xi=-(cos(roll)*screen.x+sin(roll)*screen.y)*sin(inclination)/sqrt(1.+dot(screen,screen)/(observerRadius*observerRadius));
    if (measure) {
        float first=length(hits.xy), second=length(hits.zw), peak=0.;
        if (first>isco && first<25.) peak=shiftAt(first,xi);
        if (second>isco && second<25.) peak=max(peak,shiftAt(second,xi));
        float encoded=floor(min(peak,3.99)*16384.);
        color=vec4(floor(encoded/256.),mod(encoded,256.),round(sky.w/.065),255.)/255.;
        return;
    }
    float alive=step(.5,dot(sky.xyz,sky.xyz));
    vec3 dir=sky.xyz;
    float lon=atan(dir.y,dir.x+1e-8)+azimuth;
    float lat=asin(clamp(dir.z,-1.,1.));
    vec2 sphere=vec2(lon/tau+.5,lat/pi+.5);
    vec2 dx=dFdx(sphere),dy=dFdy(sphere);
    dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
    vec3 stars=textureGrad(skyMap,sphere,dx,dy).rgb;
    vec3 pinpoints=starlight(sphere,dx,dy,vec2(1130,565),.19,.064);
    pinpoints+=starlight(sphere,dx,dy,vec2(426,213),.12,.037);
    vec3 light=(pow(stars,vec3(2.2))+pinpoints)*alive;
    if(gridOn){
        float grid=max(gridLine(lon/tau*48.),gridLine(lat/pi*24.));
        light+=vec3(.025,.14,.16)*grid*alive;
    }
    vec2 primary=hits.xy, secondary=hits.zw;
    float footprint=max(length(dFdx(primary)),length(dFdy(primary)));
    float backWidth=max(length(dFdx(secondary)),length(dFdy(secondary)));
    float lod=clamp(log2(max(1.,footprint*18.)),0.,5.);
    vec4 back=disk(secondary,xi,clamp(log2(max(1.,backWidth*18.)),.5,6.));
    vec4 front=disk(primary,xi,lod);
    light=mix(light,back.rgb,back.a);
    light=mix(light,front.rgb,front.a);
    // Very long light paths concentrate diffuse coronal emission near the
    // critical curve, where successive equatorial images become subpixel.
    float ring=pow(smoothstep(6.1,11.7,sky.w),3.);
    light+=vec3(.90,.56,.32)*ring*.88*rate;
    if (ringOn) {
        vec2 px=1./vec2(textureSize(celestialMap,0));
        float side=length(sky.xyz);
        float edge=max(abs(side-length(texture(celestialMap,uv+vec2(px.x*2.,0)).xyz)),
                       abs(side-length(texture(celestialMap,uv+vec2(0,px.y*2.)).xyz)));
        light=mix(light,vec3(.16,1.35,1.1),smoothstep(.2,.8,edge)*.9);
    }
    color=vec4(light,1);
}
