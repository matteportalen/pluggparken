/* Rymdlabbets startsida: ett levande solsystem bakom rubriken. Bara till för stämningen, så ordningen stämmer men inte storlekar och avstånd.
   Stannar när den inte syns. Är datorn långsam fryser den på en bild. Utan WebGL ligger kort/hem.webp kvar. */
import * as THREE from 'three';
const YTA=`varying vec3 vN;varying vec3 vO;varying vec3 vV;void main(){vO=normalize(position);vN=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);vV=normalize(-q.xyz);gl_Position=projectionMatrix*q;}`;
const SOL=`precision highp float;varying vec3 vN,vO,vV;uniform float t;float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
void main(){vec3 q=vO*7.;float w=n(q*.7+t*.05);vec3 v=q+vec3(w,-w,w*.6)*1.5;float a=n(v+t*.05)*.55+n(v*2.1-t*.07)*.28+n(v*4.3+t*.1)*.17,g=1.-abs(n(v*2.7+vec3(t*.13,0.,-t*.05))*2.-1.),T=a*.72+g*.2+n(v*13.)*.2-.06;
vec3 c=mix(vec3(.62,.17,.02),vec3(1.,.62,.17),smoothstep(.26,.5,T));c=mix(c,vec3(1.3,1.12,.8),smoothstep(.48,.8,T));float m=max(dot(vN,vV),0.);gl_FragColor=vec4(c*mix(vec3(.55,.36,.22),vec3(1.),pow(m,.55))+vec3(1.,.6,.2)*pow(1.-m,4.)*.6,1.);}`;
const SKEN=`precision highp float;varying vec2 u;void main(){float r=length(u)*3.2,d=max(r-1.,0.);float a=(exp(-d*7.)*.75+exp(-d*1.7)*.34)*smoothstep(3.2,1.8,r);gl_FragColor=vec4(vec3(1.,.62,.24)*a,0.);}`;
/* namn, avstånd, storlek, startvinkel, fart, bild, spinn */
const PL=[['mercury',1.95,.1,2.7,.30],['venus_atmosphere',2.6,.19,3.4,.21],['earth_daymap',3.4,.25,1.05,.165],['mars',4.2,.16,.1,.135],['jupiter',5.7,.62,2.05,.075],['saturn',7.9,.55,5.75,.055],['uranus',9.6,.26,3.5,.04],['neptune',11.2,.25,5.75,.032]];
export function start(cv,{IMG,klar}){
  const box=cv.parentElement,lugn=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:false,powerPreference:'high-performance'});R.outputColorSpace=THREE.LinearSRGBColorSpace;R.setClearColor(0x04060c,1);
  const S=new THREE.Scene(),K=new THREE.PerspectiveCamera(34,1,.1,200);let ladda=0,redo=false;
  const man=new THREE.LoadingManager(()=>{redo=true;}),TL=new THREE.TextureLoader(man),tx=f=>{const t=TL.load(IMG+f);t.colorSpace=THREE.NoColorSpace;t.anisotropy=4;return t;};
  const sky=new THREE.Mesh(new THREE.SphereGeometry(90,40,24),new THREE.MeshBasicMaterial({map:tx('2k_stars_milky_way.jpg'),side:THREE.BackSide,color:new THREE.Color(1.5,1.6,1.95),toneMapped:false}));sky.rotation.set(.5,2.2,.7);S.add(sky);
  const solU={t:{value:0}},sol=new THREE.Mesh(new THREE.SphereGeometry(1.15,64,48),new THREE.ShaderMaterial({vertexShader:YTA,fragmentShader:SOL,uniforms:solU}));S.add(sol);
  const sken=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({vertexShader:'varying vec2 u;void main(){u=position.xy;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*1.15*3.2;gl_Position=projectionMatrix*c;}',fragmentShader:SKEN,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor}));sken.frustumCulled=false;S.add(sken);
  S.add(new THREE.PointLight(0xfff1dc,3.6,0,0));S.add(new THREE.AmbientLight(0x8fa6ff,.16));const fram=new THREE.DirectionalLight(0xc4d2ff,.85);S.add(fram);
  const geo=new THREE.SphereGeometry(1,48,32);
  const P=PL.map(([f,a,r,v,w])=>{const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:tx('2k_'+f+'.jpg')}));m.scale.setScalar(r);m.rotation.z=f==='saturn'?.42:f==='earth_daymap'?.41:.08;S.add(m);
    const pt=[];for(let i=0;i<=180;i++){const q=i/180*Math.PI*2;pt.push(new THREE.Vector3(Math.cos(q)*a,0,Math.sin(q)*a));}
    S.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pt),new THREE.LineBasicMaterial({color:0x9db4ff,transparent:true,opacity:.2,depthWrite:false})));
    if(f==='saturn'){const g=new THREE.RingGeometry(1.28,2.25,96,1),q=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<q.count;i++)uv.setXY(i,(Math.hypot(q.getX(i),q.getY(i))-1.28)/.97,.5);const ri=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tx('2k_saturn_ring_alpha.png'),transparent:true,side:THREE.DoubleSide,color:new THREE.Color(.92,.84,.7),depthWrite:false}));ri.rotation.x=Math.PI/2;m.add(ri);}
    return{m,a,v,w};});
  let W=0,H=0,raf=0,syns=true,t0=performance.now(),forra=0,snitt=16,nr=0,mx=0,my=0,sx=0,sy=0,tak=Math.min(devicePixelRatio||1,1.75),visad=false,frys=false;
  function storlek(){const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return false;if(w!==W||h!==H||R.getPixelRatio()!==tak){W=w;H=h;R.setPixelRatio(tak);R.setSize(w,h,false);K.aspect=w/h;const st=w/h<1.05;K.fov=st?46:34;
      /* solen till höger om texten på dator, ovanför texten på mobil */
      K.setViewOffset(w,h,st?0:-w*.2,st?h*.2:h*.02,w,h);K.updateProjectionMatrix();}return true;}
  function bild(t){if(!storlek())return;solU.t.value=t;sx+=(mx-sx)*.04;sy+=(my-sy)*.04;const v=.25+Math.sin(t*.03)*.16+sx*.1,h=.36+Math.sin(t*.043)*.04+sy*.05,d=W/H<1.05?13.5:11.6;K.position.set(Math.sin(v)*Math.cos(h)*d,Math.sin(h)*d,Math.cos(v)*Math.cos(h)*d);K.lookAt(0,0,0);fram.position.copy(K.position).add(fram.up);sol.rotation.y=t*.02;
    P.forEach((p,i)=>{const q=p.v+t*p.w*.32;p.m.position.set(Math.cos(q)*p.a,0,Math.sin(q)*p.a);p.m.rotation.y=t*(i>3?.16:.1);});R.render(S,K);if(redo&&!visad){visad=true;box.classList.add('igang');if(klar)klar();}}
  function varv(){raf=0;if(!syns||frys)return;const n=performance.now(),dt=n-forra;forra=n;if(dt<400&&visad){snitt+=(dt-snitt)*.06;if(++nr>50&&snitt>45){if(tak>1){tak=1;nr=0;snitt=20;}else if(tak>.7){tak=.7;nr=0;snitt=20;}else{frys=true;return;}}}
    bild((n-t0)/1000);if(lugn&&visad)return;raf=requestAnimationFrame(varv);}
  const kor=()=>{if(!raf&&syns&&!frys)raf=requestAnimationFrame(varv);};
  new IntersectionObserver(e=>{syns=e[0].isIntersecting&&!document.hidden;kor();}).observe(box);
  document.addEventListener('visibilitychange',()=>{syns=!document.hidden&&box.offsetParent!==null;kor();});
  addEventListener('resize',()=>{if(frys||lugn)requestAnimationFrame(()=>bild((performance.now()-t0)/1000));});
  if(matchMedia('(hover:hover)').matches)box.addEventListener('pointermove',e=>{const r=box.getBoundingClientRect();mx=(e.clientX-r.left)/r.width-.5;my=(e.clientY-r.top)/r.height-.5;});
  kor();return{K,P,stopp(){frys=true;},rita(){R.render(S,K);}};
}
