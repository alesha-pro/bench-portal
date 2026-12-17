import * as T from './vendor/three-r187.js'
import {material} from './common.js'
import {seed} from './track.js'

function field(scene,u,n,vertex,fragment,number,alpha=true){
  const rng=seed(number),data=[],geom=new T.BufferGeometry()
  for(let i=0;i<n;i++)data.push(rng(),rng(),rng())
  geom.setAttribute('position',new T.Float32BufferAttribute(data,3))
  const mat=material(u,vertex,fragment,
    {transparent:true,depthWrite:false,blending:alpha?T.NormalBlending:T.AdditiveBlending})
  const out=new T.Points(geom,mat)
  out.frustumCulled=false;out.renderOrder=25;scene.add(out)
  return out
}
export function atmosphere(u,scene){
  const budget=u.ql.value===0?.39:1.
  const spindrift=field(scene,u,37000*budget,`
    varying vec4 tint;
    void main(){
      float rx=position.x,ry=position.y,rz=position.z;
      float s=fract(ry+tm*(.16+.226*rz));
      float x=51.*rx-25.5+.94*s;
      float push=.72+.41*sin(x*.41+tm*1.31)+.24*sin(x*1.37+tm*.93);
      float peak=sin(s*PI);
      float h=(.034+power(rz,4.)*push*1.5)*peak;
      vec3 p=vec3(x,h,-R+s*(.37+2.17*rz)+.13*sin(tm+rx*13.));
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      float fog=step(.978,ry);
      gl_PointSize=clamp(size.y*(.009+rx*.047+fog*.75)/gl_Position.w,1.,72.);
      float fade=smoothstep(13.,20.,tm)*(1.-smoothstep(35.,39.7,tm));
      float life=smoothstep(0.,.23,s)*(1.-smoothstep(.57,1.,s));
      vec3 c=vec3(.37,.74,.7)+vec3(.46,.24,.11)*exp(-abs(x-1.8)*.31);
      tint=vec4(c,fade*life*(.32-.24*fog));
    }
  `,`
    varying vec4 tint;
    void main(){
      float q=length(gl_PointCoord-.5);
      gl_FragColor=vec4(tint.rgb,tint.a*(1.-smoothstep(.04,.49,q)));
    }
  `,131321,true)
  const ions=field(scene,u,66000*budget,`
    varying vec4 col;
    void main(){
      vec3 p=(position-.5)*vec3(40.,35.,32.);
      p.y+=9.;
      p.z-=4.;
      float mag=fract(position.y*37.97);
      float heat=fract(position.x*715.14+.09);
      float ph=tm*(.62+.29*mag)+31.*position.z;
      p.x+=.68*sin(ph+position.y*19.);
      p.y+=.68*cos(ph*.35)+.27*(tm-28.);
      p.z+=.35*sin(ph+mag*17.);
      float activeTime=smoothstep(11.6,20.,tm)*(1.-smoothstep(47.9,48.31,tm));
      float above=smoothstep(-.36,.21,p.y+finish*11.);
      vec3 eye=cameraPosition-p;
      float dist=length(eye);
      float q=power(mag,10.);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      float ps=.0019+.036*q;
      gl_PointSize=clamp(size.y*ps/gl_Position.w,.85,19.);
      float a=(.065+.115*heat+.264*q)*above*activeTime*smoothstep(.53,2.9,dist);
      a*=.32+.68*(.5+.5*cos(ph*1.8));
      float glow=power(dot(-normalize(eye),sun),12.);
      vec3 glints=mix(vec3(.13,.39,.53),vec3(1.,.76,.38),glow);
      col=vec4(glints*(.21+.81*heat+.67*q),a);
    }
  `,`
    varying vec4 col;
    void main(){
      float f=length(gl_PointCoord-.5);
      float glow=1.-smoothstep(.0,.49,f);
      gl_FragColor=vec4(col.rgb,col.a*glow);
    }
  `,12334,false)
  const splash=field(scene,u,5360*budget,`
    varying float power0;
    varying vec3 color;
    void main(){
      float a=position.x*PI*2.;
      float v=position.y;
      float r=v*5.41;
      float t=tm-48.13;
      float drift=t*.57;
      vec3 p=vec3(cos(a)*r,sin(a)*r+2.69,-15.7+5.24*(position.z-.5));
      p.y+=t*(.79+position.z);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      float ps=.002+.067*pow(fract(position.z*273.34),4.);
      gl_PointSize=clamp(size.y*ps/gl_Position.w,1.,50.);
      power0=(1.-smoothstep(.018,.63,abs(t)))*smoothstep(.17,.86,gl_Position.w);
      color=mix(vec3(.18,.48,.51),vec3(.87,.89,.59),position.z);
    }
  `,`
    varying float power0;
    varying vec3 color;
    void main(){
      vec2 p=gl_PointCoord-.5;
      float r=length(p);
      if(r>.49)discard;
      float specular=exp(-sq(12.*length(p-vec2(.24,-.28))));
      float a=smoothstep(.21,.49,r);
      gl_FragColor=vec4(color*mix(.1,.95,a)+specular*1.6,power0*(.25+.44*a));
    }
  `,674834,true)
  const skirtG=new T.PlaneGeometry(1.,1.,314,8)
  const skirt=new T.Mesh(skirtG,material(u,`
    varying vec3 world;
    varying vec2 st;
    void main(){
      float a=2.*PI*uv.x;
      vec2 d=vec2(sin(a),cos(a));
      float radius=3.05+sq(1.-finish)*35.;
      float r=radius;
      for(int i=0;i<4;i++){
        vec2 p=d*r;
        vec3 v=textureLod(density,p*.053,1.4).rgb;
        vec3 g=textureLod(density,p*.25,1.5).rgb;
        r=radius+1.56*(v.x-.5)+.4*(g.y-.5);
      }
      float h=uv.y;
      r*=.996-.129*h*h;
      float thickness=.14+.19*field(d*.64);
      world=vec3(d.x*r,.003-h*(thickness+.029*sin(a*31.)),d.y*r);
      st=uv;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }
  `,`
    varying vec3 world;
    varying vec2 st;
    void main(){
      vec2 q=world.xz*.63+st.y*.11;
      vec3 color=vec3(.048,.049,.043)*(.44+field(q)*1.27);
      color+=vec3(.052,.224,.27)*caustics(q,tm*.48);
      color+=vec3(.148,.21,.214)*(1.-smoothstep(.04,.59,st.y));
      color*=.98-.74*st.y;
      gl_FragColor=vec4(color,1.);
    }
  `,{side:T.DoubleSide}))
  skirt.frustumCulled=false;scene.add(skirt)
  const drift=field(scene,u,9700*budget,`
    varying vec4 color;
    void main(){
      float a=2.*PI*position.x;
      vec2 d=vec2(sin(a),cos(a));
      float radius=3.05+sq(1.-finish)*35.;
      float r=radius;
      for(int i=0;i<3;i++){
        vec2 p=d*r;
        vec3 base=textureLod(density,p*.053,1.4).rgb;
        vec3 g=textureLod(density,p*.25,1.5).rgb;
        r=radius+1.56*(base.x-.5)+.4*(g.y-.5);
      }
      float s=fract(position.z+tm*(.19+position.y*.14));
      float flow=.128+1.93*power(position.y,3.);
      float trail=power(.5+.5*sin(a*13.+.25*cos(tm*.67)),3.);
      r+=.014+.17*s*s*(.64+trail);
      vec3 p=vec3(d.x*r,.034-s*s*flow*(trail+1.)-.012*position.y,d.y*r);
      p.x+=.27*s*s*sin(tm*.74);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      float ps=.005+.031*power(fract(position.y*358.6),4.);
      gl_PointSize=clamp(size.y*ps/gl_Position.w,.85,7.);
      color=vec4(.32,.62,.56,(1.-smoothstep(.52,1.,s))*(.27+trail*.48));
    }
  `,`
    varying vec4 color;
    void main(){
      float shape=1.-smoothstep(.03,.51,length(gl_PointCoord-.5));
      gl_FragColor=vec4(color.rgb,color.a*shape);
    }
  `,44783,false)
  return t=>{
    ions.visible=t>11.5&&t<48.32
    spindrift.visible=t>13&&t<39.72
    splash.visible=t>47.48&&t<48.77
    skirt.visible=t>38.12&&t<48.23
    drift.visible=t>39.62&&t<48.2
  }
}
