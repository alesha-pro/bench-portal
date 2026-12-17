// Shared local comb coordinates, six-second carrier and single-scattering approximation.
export const timeGL=`
uniform float now,air;
uniform vec3 sun,hearth;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float ss(float a,float b,float x){float t=sat((x-a)/(b-a));return t*t*(3.-2.*t);}
float bell(float x){return exp(-x*x);}
float bell(vec2 p){return exp(-dot(p,p));}
float pulse(){return sin(now*1.04719755-.82)+.13*sin(now*2.094395-.57);}
vec3 breathing(vec3 w){
 float g=smoothstep(-4.,-1.5,w.x)*(1.-smoothstep(1.2,3.5,w.x));
 w.z+=.053*g*(.25+.75*smoothstep(-1.,1.1,w.y))*smoothstep(-2.,1.15,w.z)*pulse();
 w.y+=.021*g*pulse();
 return w;
}
vec3 comb(vec2 uv,vec3 p,vec3 n,int k){
 vec3 d;
 if(k==1){
  float x=abs(p.x),v=ss(.6,1.23,x);
  float y=p.y+.075-.32*v;
  if(x>.42)y=mix(y,-.31,ss(-.18,-.7,p.y));
  d=normalize(vec3(p.x*.72,y,-.28));
 }else if(k==3){
  d=vec3(.21*sign(p.x),1.,.06);
 }else{
  float u=uv.x,a=(uv.y-.5)*6.28319;
  float bend=.39*sin(3.*a+u*14.6)+.28*sin(a*3.7-u*24.)+.18*cos(u*51.+a*3.1);
  d=vec3(-1.,.68*(u-.49)+bend,.033);
 }
 return normalize(d-n*dot(n,d)+.0001);
}
`;
export const atmosphere=`
uniform sampler2D vapor;
uniform sampler2D dust;
vec2 sphereUV(vec3 r){return vec2(atan(r.x,-r.z)*.15915494+.521,asin(clamp(r.y,-1.,1.))*.31830989+.485);}
vec3 space(vec3 ray){
 vec2 uv=sphereUV(ray);
 vec3 c=texture2D(dust,uv).rgb;
 return c*vec3(.384,.521,.663)+vec3(.0008,.0013,.003);
}
vec3 dawn(vec3 r){
 float d=length(r-sun),h=max(0.,r.z+.039);
 vec3 low=vec3(.632,.247,.112),mid=vec3(.461,.218,.193),top=vec3(.037,.054,.121);
 vec3 c=mix(low,mid,ss(-.012,.181,h));c=mix(c,top,ss(.074,.48,h));
 vec2 a=r.xy/(.21+h)*.224;
 float n=texture2D(vapor,a+.0021*now).r+.31*texture2D(vapor,a*2.31+.012).g;
 c=mix(c,c*vec3(.54,.66,.81)+vec3(.31,.104,.052),ss(.585,.94,n)*ss(.044,.268,h));
 c+=vec3(1.,.521,.174)*(.033/(.018+d*d)+.0013/(.00027+d*d));
 c+=vec3(9.2,6.83,3.02)*(1.-ss(.041,.044,d));
 return c;
}
vec3 mist(vec3 col,vec3 p){
 if(air<.001)return col;
 vec3 D=p-cameraPosition;
 float d=max(length(D),.002);D/=d;
 float h=p.z-1.31-.047*pulse();
 float field=texture2D(vapor,p.xy*.284+vec2(.0031*now,.0003*now)).g;
 float hFog=exp(-clamp((h+(field-.47)*.115)*8.,-1.2,1.6));
 float b=.21+.59*air;
 float falloff=exp(-d*b*(.492+hFog*1.07));
 float cs=sat(dot(D,sun));
 float phase=pow(cs,18.)+.19*pow(cs,130.);
 vec3 foglight=mix(vec3(.105,.112,.212),vec3(.592,.232,.092),ss(.0,.28,h+d*.18));
 foglight+=vec3(.796,.392,.128)*phase*(.51+.78*field);
 float end=ss(.794,.977,air)*ss(.62,1.115,d);
 vec3 far=mix(foglight,dawn(D),max(end,ss(.65,2.44,d)*air));
 return mix(col,far,max(end,(1.-falloff)*air));
}
`;
export const shadowGL=`
uniform mat4 shadowMatrix;
uniform sampler2D shadowMapSun;
float shadow(vec3 w,vec3 n){
 vec3 s=(shadowMatrix*vec4(w+n*.016,1.)).xyz*.5+.5;
 s.z-=.0014;
 if(any(greaterThan(abs(s.xy-.5),vec2(.49))))return 1.;
 float blocker=0.,num=0.;
 vec2 off=vec2(.0031,.0026);
 mat2 rot=mat2(-.73737,.67549,-.67549,-.73737);
 for(int i=0;i<5;i++){
  float depth=texture2D(shadowMapSun,s.xy+off).r;
  float b=step(depth,s.z);
  blocker+=b*depth;num+=b;off=rot*off*1.37;
 }
 float radius=clamp((s.z-blocker/max(num,1.))*.109,.0015,.0135);
 if(num==0.)radius=.00135;
 off=vec2(.29,.079)*radius;float result=0.;
 for(int i=0;i<8;i++){
  result+=step(s.z,texture2D(shadowMapSun,s.xy+off).r);
  off=rot*off*1.22;
 }
 return result*.125;
}
`;
export const pileGL=`
uniform highp sampler3D pile;
float pileTrace(vec2 uv,vec3 vt,vec2 comb2,float scale){
 float t=.0,T=1.,density=0.,tip=0.;
 vec2 q=uv*scale;
 vec2 dv=vt.xy/max(.28,abs(vt.z))*.087-comb2*.102;
 vec2 d=vec2(length(dFdx(q)),length(dFdy(q)));
 float lod=clamp(log2(max(d.x,d.y)*128.)-.78,0.,5.);
 for(int i=0;i<FUR_STEPS;i++){
  float h=1.-(float(i)+.5)/float(FUR_STEPS);
  float sampleD=textureLod(pile,vec3(q+dv*h,h),lod).r;
  float k=sampleD*(14./float(FUR_STEPS));
  float a=min(.95,k)*T;
  tip+=a*h;density+=a;T-=a;
 }
 return clamp(.656+density*.086+tip*.69,.62,1.32);
}
`;
export const lightingGL=`
uniform samplerCube skyIBL;
float ggx(vec3 n,vec3 v,vec3 l,float rough){
 vec3 h=normalize(l+v);float nh=sat(dot(n,h)),nl=sat(dot(n,l)),nv=sat(dot(n,v)),hv=sat(dot(h,v));
 float a=rough*rough,aa=a*a,f=.046+.954*pow(1.-hv,5.);
 float d=aa/(3.14159*sq(1.+(aa-1.)*nh*nh));
 float vis=.5/max(.0001,nl*sqrt(nv*nv*(1.-aa)+aa)+nv*sqrt(nl*nl*(1.-aa)+aa));
 return d*vis*f*nl;
}
float kk(vec3 t,vec3 n,vec3 v,vec3 l,float shift,float gloss){
 vec3 h=normalize(v+l);
 float p=dot(normalize(t+shift*n),h);
 return pow(max(0.,1.-p*p),gloss)*ss(-1.,.15,p);
}
vec3 shade(vec3 c,vec3 w,vec3 N,vec3 T,vec3 v,float mask,float occlusion,float a){
 vec3 R=reflect(-v,N),V=hearth-w;
 float dist=length(V);vec3 S=V/max(dist,.001);
 vec3 L=normalize(vec3(-.548,.696,.492));
 vec3 B=normalize(vec3(.753,.33,-.638));
 float nv=max(0.,dot(v,N));
 float fres=pow(1.-nv,3.);
 float rim=pow(1.-nv,2.53);
 float ns=sat((dot(N,S)+.136)/1.136);
 float nl=sat(dot(N,L)*.82+.18);
 float back=sat(dot(N,B)*.56+.44);
 vec3 indirect=textureLod(skyIBL,N,3.).rgb;
 vec3 skyGloss=textureLod(skyIBL,normalize(R+.3*N),2.).rgb;
 vec3 cool=vec3(.112,.199,.49);
 vec3 warm=vec3(1.,.492,.16);
 vec3 bounce=indirect*vec3(.23,.31,.44)+cool*(.084+.147*ss(-.75,.81,N.y));
 vec3 hearthLight=vec3(1.,.385,.086)*(1.993+.096*pulse())/(dist*dist+.13);
 vec3 key=vec3(.928,.519,.328)*mask;
 vec3 base=c*(bounce+key*nl+hearthLight*ns);
 vec3 strands=kk(T,N,v,L,.18,39.)*key*nl*.086*sqrt(max(c,vec3(.02)))+kk(T,N,v,S,-.17,53.)*hearthLight*ns*.083;
 strands+=skyGloss*(.016+.032*fres)*(.43+.64*c);
 vec3 scatter=(.325+c*.87)*(warm*back*rim*2.78+cool*rim*(.81+.7*N.y));
 scatter+=warm*(.126+.37*a)*kk(T,N,v,B,-.085,12.)*rim*back;
 scatter+=vec3(.184,.517,1.42)*pow(rim,1.66)*(.48+.52*N.y);
 vec3 outC=(base+strands)*occlusion+scatter*mix(occlusion,1.,.4);
 return max(vec3(0.),outC);
}
`;
