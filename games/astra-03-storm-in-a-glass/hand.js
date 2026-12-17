import * as T from "./vendor/three.js";
import {V,tau,mesh,group,common,path,S,batch} from "./core.js";

export function handShape(parent,u){
  const hand=group(parent),palm=group(hand);
  const skin=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:`
    varying vec3 N,W;
    void main(){
      W=(modelMatrix*vec4(position,1.)).xyz;N=mat3(modelMatrix)*normal;
      gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
    }`,fragmentShader:common+`
    varying vec3 N,W;
    void main(){
      vec3 n=normalize(N),v=normalize(cameraPosition-W);
      if(dot(n,v)<0.)n=-n;
      float rim=pow(1.-abs(dot(n,v)),2.7);
      float warm=sat(dot(n,normalize(vec3(.5,.82,-.26))));
      float cool=sat(dot(n,normalize(vec3(-.64,-.19,-.3))));
      vec3 c=vec3(.0022,.0008,.00041);
      c+=vec3(.11,.051,.021)*rim*warm+vec3(.013,.005,.002)*warm*warm;
      c+=vec3(.012,.029,.036)*rim*cool*(1.+.86*flash);
      c*=.86+.23*texture2D(noiseMap,W.xy*.57).g;
      gl_FragColor=vec4(c,1.);
    }`});
  function form(root,sections){
    const p=[],ix=[],n=32,seg=sections.length*5;
    const knots=sections.map((r,i)=>[i,...r]);
    for(let i=0;i<=seg;i++){
      const [x,y,z,ry,rz]=path((sections.length-1)*i/seg,knots);
      for(let k=0;k<n;k++){
        const a=k/n*tau;
        p.push(x,y+ry*Math.sin(a),z+rz*Math.cos(a));
        if(i){let a=i*n+k,b=i*n+(k+1)%n;ix.push(a-n,b-n,a,a,b-n,b)}
      }
    }
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return mesh(g,skin,root);
  }
  form(palm,[[.55,1.44,-.6,.2,.03],[.74,1.52,-.54,.63,.25],[.93,1.56,-.42,.813,.53],[1.18,1.5,-.33,.911,.76],[1.61,1.41,-.22,.84,.899],[2.02,1.31,-.18,.724,.86],[2.43,1.28,-.14,.63,.79],[2.86,1.33,-.05,.598,.74],[3.3,1.51,-.038,.608,.75],[3.93,1.79,.01,.74,.78],[5.24,2.31,.21,.871,.86],[6.31,2.71,.42,1.,1.]]);
  for(let j=0;j<4;j++){
    let tip=-1.05+(j===3?.187:j===1?-.117:0),h=2.118-.373*j,k=j===3?.8:1;
    form(palm,[[tip-.094,h-.032,.09,.013,.014],[tip-.047,h,.045,.133*k,.124],[tip+.031,h,-.006,.175*k,.178],[tip+.16,h+.021,-.17,.19*k,.21],[tip+.257,h+.055,-.529,.171*k,.21],[tip+.45,h+.12,-.899,.174*k,.213],[tip+.72,h+.119,-.978,.174*k,.213],[-.077,h+.127,-1.076,.205*k,.241],[.257,h+.101,-1.026,.194*k,.237],[.76,h+.072,-.835,.21,.25],[1.08,h-.054,-.52,.219,.297]]);
  }
  const thumb=group(hand);
  form(thumb,[[-.45,1.585,1.056,.018,.018],[-.423,1.595,1.065,.101,.1],[-.351,1.604,1.086,.171,.15],[-.23,1.616,1.094,.221,.222],[.047,1.59,1.077,.246,.228],[.293,1.542,1.039,.203,.213],[.496,1.499,.978,.224,.233],[.72,1.433,.878,.239,.231],[.927,1.32,.797,.29,.29],[1.237,1.242,.639,.424,.429],[1.56,1.229,.47,.487,.475],[1.97,1.24,.18,.486,.33]]);
  return {update(t,cup){
    const reach=S(51.87,53.02,t),grip=S(52.68,53.21,t);
    hand.visible=t>51.85;
    hand.position.set(4.79*(1-reach)+.27*(1-grip),1.24*(1-reach),-.07).add(cup.position);
    hand.rotation.z=cup.rotation.z-.156*(1-reach);
    thumb.position.set(.25*(1-grip),.35*(1-grip),.52*(1-grip));
    palm.position.z=-.44*(1-grip);
  }}
}
