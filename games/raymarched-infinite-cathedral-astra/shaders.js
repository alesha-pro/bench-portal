export const uniforms = {
  uSize: "vec2",
  uEye: "vec3",
  uLook: "vec3",
  uTime: "float",
  uDust: "float",
  uFold: "float",
  uPrimary: "vec3",
  uJewel: "vec3",
  uAccent: "vec3",
  uFocal: "float",
};

export const vertex = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

export const fragment = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform vec3 uEye, uLook;
uniform float uTime, uDust, uFold, uFocal;
uniform vec3 uPrimary, uJewel, uAccent;
out vec4 fragColor;
const float PI = 3.14159265;
const float TAU = 6.2831853;
const float BAY = 5.6;
const float PERIOD = 44.8;
const float SCREEN = 8.4;
const float ALTAR = 3.85;

float repeat1(float x, float span) { return mod(x + span * 0.5, span) - span * 0.5; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
vec2 nearer(vec2 a, float d, float id) { return d < a.x ? vec2(d,id) : a; }
float box(vec3 p, vec3 size) {
  vec3 q = abs(p) - size;
  return length(max(q,0.0)) + min(max(q.x,max(q.y,q.z)),0.0);
}
float ring(vec3 p, float r, float wire) { return length(vec2(length(p.xy)-r,p.z))-wire; }
float hash(vec2 p) {
  vec3 h = fract(vec3(p.xyx) * vec3(.1031,.11369,.13787));
  h += dot(h,h.yzx + 19.19);
  return fract((h.x+h.y)*h.z);
}
float noise2(vec2 p) {
  vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float coreHeight() { return 2.76 + .115*sin(uTime*.56); }

vec2 reliquary(vec3 p) {
  p.y -= coreHeight();
  p.xz = rot(.28 + uTime*.16)*p.xz;
  vec3 orbit = p;
  orbit.yz = rot(.38)*orbit.yz;
  float metal = ring(orbit, 1.13, .021);
  orbit.xz = rot(1.13)*orbit.xz;
  orbit.xy = rot(.32)*orbit.xy;
  metal=min(metal,ring(orbit,.98,.028));
  orbit.yz=rot(1.30)*orbit.yz;
  metal=min(metal,ring(orbit,1.04,.017));
  p.yz=rot(.61)*p.yz;
  p.xy=rot(.76)*p.xy;
  float size=.64 + .11*uFold;
  vec3 q=p/size;
  float d=box(q,vec3(1.));
  float levels=1.0;
  for(int i=0;i<3;i++){
    vec3 cut=abs(mod((q+1.)*levels,2.)-1.);
    float crossCut=min(max(cut.x,cut.y),min(max(cut.y,cut.z),max(cut.z,cut.x)));
    d=max(d,(.235+.18*uFold-crossCut)/levels);
    levels*=3.;
  }
  vec2 shell=nearer(vec2(d*size,8.),metal,7.);
  return nearer(shell,(dot(abs(p),vec3(1.))-.43)*.57735,9.);
}

// The roof is the envelope of two pointed barrel vaults. The diagonal ribs
// follow the intersection of the barrels from each pier to the bay boss.
vec2 scene(vec3 p) {
  float x=abs(p.x), z=repeat1(p.z,BAY), az=abs(z), bayMid=BAY*.5-az;
  float rise=max(p.y-5.05,0.);
  float transverse=5.94-length(vec2(x+1.37,rise));
  float longitudinal=5.94-length(vec2(bayMid*1.63+1.37,rise));
  float roof=max(transverse,longitudinal);
  vec2 hit=vec2(6.13-x,3.);
  if(p.y>4.8) {
    hit=nearer(hit,roof+.18,2.);
    float arch=abs(transverse);
    float profile=min(max(arch-.10,az-.17),length(vec2(transverse-.105,az-.107))-.055);
    profile=min(profile,length(vec2(transverse-.095,az-.216))-.062);
    hit=nearer(hit,profile,4.);
    float side=abs(3.79-length(vec2(bayMid+.99,rise)));
    hit=nearer(hit,max(side-.16,abs(x-4.55)-.32),4.);
    float diag=abs(x-bayMid*1.63)*.524;
    hit=nearer(hit,min(max(abs(roof)-.105,diag-.10),length(vec2(roof-.075,diag-.128))-.048),4.);
    hit=nearer(hit,max(abs(transverse)-.10,x-.095),4.);
    float boss=length(vec3(p.x,(p.y-10.70)*1.22,bayMid))-.24;
    hit=nearer(hit,boss,7.);
  } else {
    // Keep the ray from stepping across the spring line into the vaults.
    hit.x=min(hit.x,5.0-p.y+.05);
  }
  vec2 pier=vec2(x-4.52,z);
  float radius=length(pier);
  if(radius<1.35) {
    vec2 f=abs(pier); f=vec2(max(f.x,f.y),min(f.x,f.y));
    vec2 flute=f.x*.41421>f.y?f:vec2(f.x+f.y,f.x-f.y)*.707107;
    float cap=clamp((p.y-4.03)*1.64,0.,1.);
    float foot=1.-smoothstep(.28,.84,p.y);
    float r=.39+.23*cap+.16*foot;
    float shaft=min(radius-r,length(flute-vec2(r,0))-.111-.06*cap);
    shaft=max(shaft,p.y-5.10);
    float collar=min(abs(p.y-.32)-.074,abs(p.y-4.92)-.09);
    collar=min(collar, min(abs(p.y-.59)-.036,abs(p.y-4.26)-.044));
    hit=nearer(hit,shaft,1.);
    hit=nearer(hit,max(radius-r-.135,collar),4.);
    float tier=clamp((p.y-4.20)*1.47,0.,1.);
    vec2 leafXY=vec2(flute.x-(.49+.235*tier),flute.y);
    float leaf=length(leafXY*vec2(1.,1.55))-(.032+.092*sin(tier*PI));
    hit=nearer(hit,max(leaf,abs(p.y-4.54)-.338),4.);
    vec2 curled=vec2(flute.x-.66,p.y-4.78);
    hit=nearer(hit,max(abs(length(curled)-.075)-.023,flute.y-.055),7.);
    hit=nearer(hit,box(vec3(pier.x,p.y-.14,pier.y),vec3(.78,.14,.78)),1.);
  } else {
    hit.x=min(hit.x,radius-.98);
  }
  // A repeating perforated choir screen leaves a passage through each nave.
  float screen=abs(repeat1(p.z-SCREEN,PERIOD));
  float opening=2.07-length(vec2(x+.49,max(p.y-1.26,0.)));
  hit=nearer(hit,max(screen-.17,opening),5.);
  if(screen<.75 && p.y>3.7){
    vec2 rel=vec2(p.x,p.y-7.18);
    float r=length(rel);
    hit=nearer(hit,max(abs(r-2.63)-.105,screen-.28),4.);
    hit=nearer(hit,max(abs(r-2.83)-.047,screen-.245),7.);
    if(r<2.6 && r>.37){
      float a=repeat1(atan(rel.y,rel.x),TAU/12.);
      vec2 petal=r*vec2(cos(a),sin(a))-vec2(1.47,0.);
      float mullion=(length(petal*vec2(1.,1.64))-.59)*.62;
      float tracery=min(abs(mullion)-.032,min(abs(r-1.02)-.034,abs(r-2.10)-.045));
      hit=nearer(hit,max(tracery,screen-.23),4.);
    }
  }
  if(screen<.82){
    float engaged=length(vec2(abs(x-2.51),screen))-.235;
    hit=nearer(hit,max(engaged,p.y-6.12),1.);
    float jamb=abs(opening+.09)-.105;
    hit=nearer(hit,max(jamb,screen-.34),4.);
  }
  float pilaster=length(vec2(x-6.09,z))-.37;
  hit=nearer(hit,pilaster,1.);
  float altarZ=repeat1(p.z-ALTAR,PERIOD);
  float bounds=length(vec2(p.x,altarZ));
  if(bounds<2.4) {
    vec3 a=vec3(p.x,p.y,altarZ);
    float steps=box(a-vec3(0,.09,0),vec3(1.58,.09,1.22));
    steps=min(steps,box(a-vec3(0,.245,0),vec3(1.34,.08,1.00)));
    steps=min(steps,box(a-vec3(0,.47,0),vec3(.90,.20,.64)));
    hit=nearer(hit,steps,1.);
    hit=nearer(hit,box(a-vec3(0,.72,0),vec3(1.10,.075,.78)),7.);
    vec3 candle=vec3(abs(a.x)-.85,a.y,abs(a.z)-.52);
    float stem=length(candle.xz);
    hit=nearer(hit,max(stem-.052,abs(candle.y-.98)-.20),7.);
    hit=nearer(hit,length(vec3(candle.x,(candle.y-1.25)*.49,candle.z))-.047,9.);
    float relicBounds=length(a-vec3(0,coreHeight(),0))-1.23;
    if(relicBounds<.25){
      vec2 relic=reliquary(a);
      hit=nearer(hit,relic.x,relic.y);
    }else{hit.x=min(hit.x,relicBounds);}
  } else {
    hit.x=min(hit.x,bounds-2.04);
  }
  return hit;
}

vec2 march(vec3 ro, vec3 rd, float limit, int budget) {
  float t=.012;
  for(int i=0;i<108;i++){
    if(i>=budget || t>=limit) break;
    vec2 hit=scene(ro+t*rd);
    if(hit.x<.0024+.00027*t) return vec2(t,hit.y);
    t+=max(.003,hit.x*.87);
  }
  return vec2(limit,0.);
}
vec3 normalAt(vec3 p,float t) {
  vec2 e=vec2(1,-1)*(.0025+.00019*t);
  return normalize(e.xyy*scene(p+e.xyy).x+e.yyx*scene(p+e.yyx).x+
                   e.yxy*scene(p+e.yxy).x+e.xxx*scene(p+e.xxx).x);
}

// Polar sectors describe the lead came, petals, trefoils and the outer
// wreath of small roundels. Glass keeps its own mottling inside each cell.
vec3 rose(vec2 p) {
  float r=length(p), a=atan(p.y,p.x);
  float a12=repeat1(a,TAU/12.);
  vec2 q=r*vec2(cos(a12),sin(a12));
  float a24=repeat1(a+PI/24.,TAU/24.);
  vec2 h=r*vec2(cos(a24),sin(a24));
  float line=min(abs(r-.17),min(abs(r-.40),min(abs(r-.83),abs(r-.975))));
  float petal=length((q-vec2(.582,0))*vec2(1.,1.67))-.236;
  line=min(line,abs(petal));
  line=min(line,abs(length((q-vec2(.57,0))*vec2(1.,1.72))-.168));
  line=min(line,abs(length((q-vec2(.277,0))*vec2(1.,1.60))-.101));
  line=min(line,abs(length(h-vec2(.902,0))-.079));
  line=min(line,abs(length(h-vec2(.899,0))-.045));
  line=min(line,abs(r-.113-.025*cos(8.*a)));
  vec2 outer=vec2(q.x-.57,abs(q.y)-.145);
  line=min(line,abs(length(outer*vec2(.86,1.35))-.077));
  if(petal<-.085)line=min(line,abs(length((q-vec2(.585,0))*vec2(.82,1.28))-.057));
  if(r>.40 && r<.83)line=min(line,abs(r-.60-.17*cos(12.*a)));
  float spokes=abs(q.y);
  if(r>.17 && r<.82 && petal>0.)line=min(line,spokes);
  float pane=hash(vec2(floor((a+PI)*12./TAU+.5),floor(r*7.)));
  vec3 glass=mix(uPrimary,uAccent,smoothstep(.37,.88,pane));
  if(petal<0. || r<.16)glass=mix(uJewel,uPrimary,.065+pane*.21);
  if(petal<-.13)glass=uPrimary;
  if(r>.84)glass=mix(uAccent,uPrimary,.26+.25*cos(24.*a));
  float chips=noise2(p*75.)*.65+noise2(p*26.)*.35;
  float lead=smoothstep(.004,.016,line);
  float rim=exp(-90.*abs(line-.019));
  vec3 came=vec3(.057,.044,.033);
  float facets=.80+.20*sin(a*62.+r*78.+chips*2.);
  return mix(came,glass*(.61+2.5*chips)*facets,lead)+rim*uPrimary*.30;
}
float lancet(vec2 p,float w,float base,float spring) {
  return max(max(abs(p.x)-w,base-p.y),
             length(vec2(abs(p.x)+w*.58,max(p.y-spring,0.)))-w*1.58);
}
vec3 glassLights(vec2 q) {
  float cell=floor(q.x*3.)+floor(q.y*2.30);
  vec2 tile=vec2(repeat1(q.x,.56),repeat1(q.y,.77));
  float floral=abs(length(tile*vec2(1.25,1.))-.197);
  floral=min(floral,abs(length(tile*vec2(1.25,1.))-.121));
  float ax=abs(repeat1(q.x*2.66+q.y*1.76,1.));
  float bx=abs(repeat1(q.x*2.66-q.y*1.76,1.));
  float came=smoothstep(.006,.028,min(floral,min(ax,bx)*.30));
  vec3 c=mix(uPrimary,uJewel,smoothstep(-.55,.65,sin(cell*2.13)));
  if(length(tile)<.13)c=uAccent;
  return mix(vec3(.076,.063,.050),c*(.58+1.57*noise2(q*24.)),came);
}
vec3 wallGlass(vec3 p,float id,vec3 stone) {
  if(id==5.) {
    vec2 q=vec2(p.x,p.y-7.18);
    if(length(q)<2.54)return rose(q/2.54);
    vec2 lanc=vec2(abs(p.x)-3.35,p.y);
    float outer=lancet(lanc,.69,.82,5.12);
    float inner=lancet(vec2(abs(lanc.x)-.30,lanc.y),.258,1.04,5.02);
    if(inner<0.)return glassLights(lanc);
    if(abs(outer)<.1 || abs(inner)<.064)return stone*2.65;
    // Blind arcading beneath the rose.
    vec2 niche=vec2(repeat1(p.x,.79),p.y);
    float slot=lancet(niche,.32,3.47,4.10);
    if(slot<0.)stone*=.48;
    if(abs(slot)<.057)stone*=2.6;
  } else {
    vec2 q=vec2(repeat1(p.z+BAY*.5,BAY),p.y);
    float rr=length(vec2(q.x,q.y-7.25));
    if(rr<1.36)return rose(vec2(q.x,q.y-7.25)/1.36);
    if(abs(rr-1.42)<.065)return stone*2.5;
    vec2 l=vec2(abs(q.x)-.57,q.y);
    float window=lancet(l,.48,1.22,4.75);
    if(window<0.)return glassLights(q);
    if(abs(window)<.075)return stone*2.7;
  }
  return stone;
}
float surfaceGrain(vec2 uv){
  return .45*noise2(uv*3.3)+.32*noise2(uv*15.)+.23*noise2(uv*62.);
}
float capitalInlay(vec2 uv){
  vec2 q=vec2(repeat1(uv.x,1.),uv.y)-vec2(0,.47);
  float gold=1., scale=1.;
  for(int i=0;i<3;i++){
    q=abs(q);
    gold=min(gold,abs(q.y+.85*q.x-.33)/scale);
    q=2.15*q-vec2(.47,.39);scale*=2.15;
  }
  return 1.-smoothstep(.011,.032,gold);
}
vec3 shadeHit(vec3 p,vec3 rd,float id,float t,bool detailed){
  vec3 n=normalAt(p,t);
  vec2 uv=abs(n.y)>.68 ? p.xz : vec2(abs(n.z)>abs(n.x)?p.x:p.z,p.y);
  float grain=surfaceGrain(uv);
  float row=floor(uv.y/.55);
  float joint=min(abs(repeat1(uv.x+.61*mod(row,2.),1.24)),abs(repeat1(uv.y,.55)));
  float blocks=hash(vec2(floor((uv.x+.61*mod(row,2.))/1.24+.5),row));
  float masonry=mix(.62,1.,smoothstep(.005,.027,joint))*(.82+.30*blocks);
  float z=repeat1(p.z+BAY*.5,BAY);
  vec3 l=normalize(vec3(4.9-p.x,5.6-p.y,-z+1.8));
  float incidence=max(dot(l,n),0.);
  float occlusion=1.;
  float visibility=1.;
  if(detailed){
    occlusion=clamp(.68+.78*scene(p+n*.29).x+.24*scene(p+n*.65).x,.52,1.);
    float a=scene(p+n*.035+l*.46).x;
    float b=scene(p+n*.045+l*1.12).x;
    visibility=.45+.55*clamp(min(a*3.6,b*1.65),0.,1.);
  }
  float aperture=.28+.72*exp(-.25*z*z);
  float bounced=.10+.90*exp(-.12*abs(repeat1(p.z-SCREEN,PERIOD)));
  vec3 light=vec3(.049,.069,.096)+uPrimary*(.12*bounced+1.12*incidence*visibility*aperture);
  light+=uJewel*.19*max(dot(n,normalize(vec3(-1,.65,.3))),0.);
  float mold= id==4. ? 1.36 : 1.;
  vec3 stone=vec3(.55,.52,.46)*(.38+grain*.90)*masonry*light*occlusion*mold;
  float rim=pow(1.-abs(dot(rd,n)),3.);
  stone+=uPrimary*rim*.067;
  if(abs(p.y-4.59)<.34 && abs(abs(p.x)-4.52)<.91 && abs(repeat1(p.z,BAY))<.9){
    float angle=atan(repeat1(p.z,BAY),abs(p.x)-4.52);
    float inlay=capitalInlay(vec2(angle*12./TAU,(p.y-4.25)/.68));
    stone+=inlay*uPrimary*(.09+.25*incidence)*(.65+.35*grain);
  }
  if(id==3. || id==5.)return wallGlass(p,id,stone);
  if(id==7.)return (.27+grain*.54)*uPrimary*(.50+.95*incidence)+uPrimary*(.45*rim+1.7*pow(max(dot(reflect(rd,n),l),0.),12.));
  if(id==9.)return uPrimary*3.6;
  if(id==8.) {
    float edge=pow(1.-abs(dot(rd,n)),2.);
    return mix(uJewel*.29,uPrimary,edge)*(.9+.30*sin(uTime*.68)) + uJewel*max(dot(n,l),0.)*.56 + uPrimary*pow(max(dot(reflect(rd,n),l),0.),8.)*2.;
  }
  return stone;
}
vec3 haze(){return mix(vec3(.044,.062,.078),uPrimary*.10,.32);}
vec3 air(vec3 col,float dist){return mix(haze(),col,exp(-dist*.014-max(dist-25.,0.)*.066));}
vec2 projectedRose(vec3 p,float depth) {
  return (p.xy+vec2(.092,.48)*depth-vec2(0.,7.18))/2.54;
}

vec3 floorColor(vec3 p,vec3 rd,float dist) {
  vec2 uv=p.xz;
  float g=surfaceGrain(uv);
  float phase=uv.x*2.4+uv.y*.87+3.7*noise2(uv*.56)+noise2(uv*2.0)*.7;
  float vein=pow(.5+.5*sin(phase*5.),15.)*noise2(uv*4.);
  vec2 grid=vec2(uv.x+.80*mod(floor(uv.y/1.6+.5),2.),uv.y);
  float grout=min(abs(repeat1(grid.x,1.6)),abs(repeat1(grid.y,1.6)));
  float inlay=min(abs(abs(p.x)-2.50),abs(abs(p.x)-2.59));
  vec2 medal=vec2(p.x,repeat1(p.z-ALTAR,11.2));
  float radius=length(medal), a=atan(medal.y,medal.x);
  inlay=min(inlay,min(abs(radius-1.85),abs(radius-1.94)));
  if(radius<1.85)inlay=min(inlay,abs(radius-1.03-.48*cos(8.*a)));
  vec3 marble=(vec3(.036,.054,.054)+uPrimary*(.034+.075*g))* (.66+.62*g)+vec3(.11)*vein;
  marble*=.62+.38*smoothstep(.003,.022,grout);
  marble=mix(marble,uPrimary*.71,1.-smoothstep(.008,.026,inlay));
  vec3 reflectDir=reflect(rd,vec3(0,1,0));
  reflectDir.xz+=.005*(vec2(noise2(uv*4.),noise2(uv*5.+7.))-.5);
  reflectDir=normalize(reflectDir);
  vec3 start=p+vec3(0,.018,0);
  vec2 h=march(start,reflectDir,46.,65);
  vec3 mirrored=h.y==0.?haze():air(shadeHit(start+reflectDir*h.x,reflectDir,h.y,h.x,false),h.x);
  vec2 caustic=vec2(1.05*repeat1(p.z-.91*p.x+.5,BAY),.60*(p.x+3.));
  float pool=exp(-dot(caustic,caustic));
  float depth=mod(SCREEN-p.z,PERIOD);
  vec2 projection=projectedRose(p,depth);
  float radiusOnGlass=length(projection);
  if(radiusOnGlass<1.)marble+=rose(projection)*(.13+.13*g)*(1.-smoothstep(.79,1.,radiusOnGlass));
  return marble+pool*mix(uJewel,uPrimary,.48)*.32 + mirrored*(.37+.37*pow(1.+rd.y,3.))*smoothstep(.0,.022,grout);
}

// Integrate light filtered by the repeated clerestory apertures along the
// visible ray. The phase of each band stays fixed in world coordinates.
vec3 scatter(vec3 ro,vec3 rd,float t){
  vec3 sum=vec3(0.);
  float s=min(t,42.)/14.;
  for(int i=0;i<14;i++){
    vec3 p=ro+rd*((float(i)+.5)*s);
    float proj=p.z-.91*p.x+.20*p.y;
    float aperture=repeat1(proj+.5,BAY);
    float strip=exp(-2.8*aperture*aperture);
    float altitude=p.y-(3.75+.62*p.x);
    float cone=exp(-.53*altitude*altitude);
    float leaf=.64+.36*cos(9.*aperture+2.7*altitude);
    sum+=mix(uPrimary,uJewel,.18+.20*cos(proj))*strip*cone*leaf
         *exp(-(.016*float(i)*s))*(.66+.34*smoothstep(-2.,4.,p.x));
    float depth=mod(SCREEN-p.z,PERIOD);
    vec2 sheet=projectedRose(p,depth);
    float radial=dot(sheet,sheet);
    if(radial<1.1 && depth<19.){
      float petal=.5+.5*cos(12.*atan(sheet.y,sheet.x));
      float shape=(1.-smoothstep(.72,1.1,radial))*(.12+.57*petal);
      vec3 tint=mix(uAccent,uJewel,smoothstep(.13,.72,petal));
      sum+=mix(tint,uPrimary,.33)*shape*exp(-depth*.065)*.74;
    }
  }
  return sum*s*.35*uDust;
}
float motes(vec3 ro,vec3 rd,float t) {
  if(abs(rd.z)<.20)return 0.;
  float result=0.;
  for(int i=0;i<6;i++){
    float layer=floor(ro.z/2.7)+(float(i)+step(0.,rd.z))*sign(rd.z);
    float distance=(layer*2.7-ro.z)/rd.z;
    if(distance<=0. || distance>t)continue;
    vec2 plane=(ro+rd*distance).xy*1.38;
    vec2 cell=floor(plane);
    float seed=hash(cell+layer*7.73);
    vec2 star=vec2(hash(cell+layer*.83),seed);
    star=.5+.33*sin(star*TAU+uTime*vec2(.10,.14));
    float point=length(fract(plane)-star);
    float radius=mix(.006,.020,seed)*min(1.,distance*.43);
    float blur=max(.003,distance/uSize.y);
    result+=(1.-smoothstep(max(radius-blur,0.),radius+blur,point))*(.08+.35*seed)*smoothstep(.16,.46,seed);
  }
  return result*uDust;
}
void main(){
  vec2 uv=(2.*gl_FragCoord.xy-uSize)/uSize.y;
  vec3 f=normalize(uLook-uEye);
  vec3 right=normalize(cross(vec3(0,1,0),f));
  vec3 up=cross(f,right);
  vec3 rd=normalize(f*uFocal+right*uv.x+up*uv.y);
  float floorT=rd.y<-.0001?max(.01,-uEye.y/rd.y):58.;
  float limit=min(58.,floorT);
  vec2 h=march(uEye,rd,limit,108);
  vec3 p=uEye+rd*h.x;
  vec3 col=haze();
  if(h.y>0.) col=shadeHit(p,rd,h.y,h.x,true);
  else if(floorT<58.) col=floorColor(p,rd,h.x);
  col=air(col,h.x)+scatter(uEye,rd,h.x)+uPrimary*motes(uEye,rd,h.x);
  // Local light scattered by glass and the reliquary into the surrounding air.
  float screenZ=uEye.z+repeat1(SCREEN-uEye.z,PERIOD);
  if((screenZ-uEye.z)*rd.z<0.)screenZ+=sign(rd.z)*PERIOD;
  vec3 rosePos=vec3(0,7.18,screenZ)-uEye;
  float axial=clamp(dot(rosePos,rd),0.,h.x);
  float off=length(rosePos-rd*axial);
  col+=mix(uPrimary,uJewel,.26)*(.27*exp(-.075*off*off))*(.4+.6*uDust);
  vec3 fire=vec3(0,coreHeight(),uEye.z+repeat1(ALTAR-uEye.z,PERIOD))-uEye;
  float d=length(fire-rd*clamp(dot(fire,rd),0.,h.x));
  col+=uJewel*.23*exp(-1.5*d*d);
  vec2 frame=gl_FragCoord.xy/uSize;
  col*=.84+.16*pow(max(16.*frame.x*frame.y*(1.-frame.x)*(1.-frame.y),0.),.22);
  col=1.-exp(-max(col,0.)*1.12);
  col=pow(col,vec3(.82));
  col+=(hash(gl_FragCoord.xy)-.5)/255.;
  fragColor=vec4(col,1.);
}`;
