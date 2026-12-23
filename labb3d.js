/* Delad 3D-grund för labben (flytasjunka med flera): ljus, himmel, kamera, bildslinga och hav i genomskärning. Kräver importmap för three. */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
export {THREE};
const lugn=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
/* bild ritad i kod. rit(c,b,h) får en duk */
export function duk(b,h,rit,rep){const c=document.createElement("canvas");c.width=b;c.height=h;rit(c.getContext("2d"),b,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t}
export const slump=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
/* host: rutan. fov, kam:[x,y,z], mal:[x,y,z], min/max: avstånd, storlek: hur stor skuggan ska räcka */
export function scen(host,{fov=35,kam=[10,8,16],mal=[0,0,0],min=5,max=60,storlek=12,himmel=["#8fc4ee","#dcedf8","#f6efe2"],sol=[.55,1,.45]}={}){
  const R=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});let dpr=Math.min(devicePixelRatio||1,1.75);R.setPixelRatio(dpr);R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.05;
  const cv=R.domElement;cv.tabIndex=0;host.prepend(cv);const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(fov,1,storlek*.02,storlek*30);C.position.set(...kam);
  const K=new OrbitControls(C,cv);K.target.set(...mal);K.enableDamping=true;K.enablePan=false;K.minDistance=min;K.maxDistance=max;K.maxPolarAngle=1.62;K.minPolarAngle=.25;K.update();
  /* himlen: samma tre färger i bakgrunden och i speglingarna */
  const hg=duk(16,256,(c,b,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,himmel[0]);g.addColorStop(.5,himmel[1]);g.addColorStop(.62,himmel[2]);g.addColorStop(1,himmel[2]);c.fillStyle=g;c.fillRect(0,0,b,h)});S.background=hg;
  const e=new THREE.Scene();e.add(new THREE.Mesh(new THREE.SphereGeometry(10,24,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,map:duk(8,128,(c,b,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,himmel[0]);g.addColorStop(.48,"#ffffff");g.addColorStop(.52,"#9fb0b8");g.addColorStop(1,"#5c6b70");c.fillStyle=g;c.fillRect(0,0,b,h)})})));
  const sb=new THREE.Mesh(new THREE.SphereGeometry(1.1,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(14,13,11)}));sb.position.set(...sol).normalize().multiplyScalar(8);e.add(sb);const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(e,.02).texture;S.environmentIntensity=.75;pm.dispose();
  const L=new THREE.DirectionalLight(0xfff2dc,2.4);L.position.set(...sol).normalize().multiplyScalar(storlek*3).add(new THREE.Vector3(...mal));L.target.position.set(...mal);L.castShadow=true;L.shadow.mapSize.set(1536,1536);const s=storlek;Object.assign(L.shadow.camera,{left:-s,right:s,top:s,bottom:-s,near:1,far:s*7});L.shadow.bias=-.0004;L.shadow.normalBias=s*.002;S.add(L,L.target);
  let raf=0,sist=0,tid=0,igang=false,langsam=0;const api={THREE,R,S,C,K,cv,sol:L,vidBild:null,vidRita:null,get tid(){return tid}};
  const matt=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;R.setSize(w,h,false);C.aspect=w/h;C.fov=w<h*1.15?2*Math.atan(Math.tan(fov*Math.PI/360)*Math.min(1.7,1.15*h/w))*180/Math.PI:fov;C.updateProjectionMatrix();rita()};
  const rita=()=>{K.update();api.vidRita&&api.vidRita();R.render(S,C)};
  const slinga=ts=>{raf=0;if(!igang||document.hidden)return;const dt=Math.min(.05,(ts-sist)/1000||.016);
    /* går det trögt sänks skärpan i två steg, sedan stängs skuggorna av */
    if(ts-sist>34)langsam++;else langsam=Math.max(0,langsam-.5);if(langsam>40){langsam=0;if(dpr>.8){dpr=dpr>1.2?1.1:.8;R.setPixelRatio(dpr);matt()}else L.castShadow=false}sist=ts;tid+=dt;api.vidBild&&api.vidBild(dt,tid);rita();raf=requestAnimationFrame(slinga)};
  api.start=()=>{igang=true;matt();if(!raf){sist=performance.now();raf=requestAnimationFrame(slinga)}};api.stopp=()=>{igang=false};
  document.addEventListener("visibilitychange",()=>{if(!document.hidden&&igang&&!raf){sist=performance.now();raf=requestAnimationFrame(slinga)}});new ResizeObserver(matt).observe(host);
  cv.addEventListener("keydown",ev=>{const d={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,-.08],ArrowDown:[0,.08]}[ev.key];if(!d)return;ev.preventDefault();const v=C.position.clone().sub(K.target),q=new THREE.Spherical().setFromVector3(v);q.theta+=d[0];q.phi=Math.max(.3,Math.min(1.6,q.phi+d[1]));C.position.copy(K.target).add(v.setFromSpherical(q))});
  /* mjuk kameraflytt */
  api.flyg=(p,m,ms=900)=>{const a=C.position.clone(),b=K.target.clone(),A=new THREE.Vector3(...p),B=new THREE.Vector3(...m);if(lugn()||!ms){C.position.copy(A);K.target.copy(B);return}const t0=performance.now();const f=()=>{const u=Math.min(1,(performance.now()-t0)/ms),e=u*u*(3-2*u);if(api._f!==f)return;C.position.lerpVectors(a,A,e);K.target.lerpVectors(b,B,e);if(u<1)requestAnimationFrame(f)};api._f=f;f()};cv.addEventListener("pointerdown",()=>{api._f=null});
  /* tryck (inte drag): ropar f(raycaster, händelse) */
  const ray=new THREE.Raycaster();let n0=null;api.stral=ev=>{const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((ev.clientX-r.left)/r.width*2-1,1-(ev.clientY-r.top)/r.height*2),C);return ray};
  cv.addEventListener("pointerdown",ev=>{n0=[ev.clientX,ev.clientY]});cv.addEventListener("pointerup",ev=>{if(n0&&Math.hypot(ev.clientX-n0[0],ev.clientY-n0[1])<9&&api.vidTryck)api.vidTryck(api.stral(ev),ev);n0=null});
  api.punkt=v=>{const q=v.clone().project(C),w=host.clientWidth,h=host.clientHeight;return[(q.x+1)/2*w,(1-q.y)/2*h,q.z<1]};
  api.tom=o=>{o.traverse(q=>{if(q.geometry)q.geometry.dispose()});o.removeFromParent()};
  return api}

/* Ett stycke hav i genomskärning: en låda vatten med vågor på ytan och sandbotten. vag(x,z,t) ger ytans höjd */
export function hav(A,{b=30,d=20,djup=8,yta="#0f6d9c",sida="#2b93bd",n=56,sand="#c9b68c",bott=null}){
  const g=new THREE.Group(),nz=Math.round(n*d/b),geo=new THREE.PlaneGeometry(b,d,n,nz).rotateX(-Math.PI/2),pos=geo.attributes.position;
  const fl=duk(256,256,(c,w,h)=>{c.fillStyle="#8080ff";c.fillRect(0,0,w,h);const im=c.getImageData(0,0,w,h),D=im.data,H=(x,y)=>{let s=0;const T=Math.PI*2;s+=Math.sin(T*(x*3+y*2))+.7*Math.sin(T*(x*5-y*4)+1)+.5*Math.sin(T*(-x*9+y*7)+2)+.35*Math.sin(T*(x*13+y*12)+.5);return s};for(let y=0;y<h;y++)for(let x=0;x<w;x++){const u=x/w,v=y/h,e=1/w,dx=(H(u+e,v)-H(u-e,v))*5,dy=(H(u,v+e)-H(u,v-e))*5,i=(y*w+x)*4;D[i]=128-dx*24;D[i+1]=128-dy*24;D[i+2]=235}c.putImageData(im,0,0)},[b/9,d/9]);fl.colorSpace=THREE.NoColorSpace;
  const mat=new THREE.MeshPhysicalMaterial({color:yta,transparent:true,opacity:.74,roughness:.16,metalness:.05,normalMap:fl,normalScale:new THREE.Vector2(.16,.16),envMapIntensity:.8,depthWrite:false,side:THREE.DoubleSide});
  const top=new THREE.Mesh(geo,mat);top.renderOrder=5;top.receiveShadow=true;g.add(top);
  const vm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{f:{value:new THREE.Color(sida)},dj:{value:djup}},vertexShader:"varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying float y;uniform vec3 f;uniform float dj;void main(){float k=clamp(-y/dj,0.,1.);gl_FragColor=vec4(mix(f*1.25,f*.45,k),mix(.34,.68,k));\n#include <colorspace_fragment>\n}"});
  const vagg=(p,q,m)=>{const v=[],ix=[],dj=(x,z)=>bott?Math.max(-djup,Math.min(.02,bott(x,z))):-djup;for(let i=0;i<=m;i++){const x=p[0]+(q[0]-p[0])*i/m,z=p[1]+(q[1]-p[1])*i/m;v.push(x,0,z,x,dj(x,z),z);if(i)ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)}const e=new THREE.BufferGeometry();e.setAttribute("position",new THREE.Float32BufferAttribute(v,3));e.setIndex(ix);const o=new THREE.Mesh(e,vm);o.renderOrder=6;o.frustumCulled=false;g.add(o);return e.attributes.position};
  const B=b/2,D=d/2,V=[vagg([-B,D],[B,D],n),vagg([B,D],[B,-D],nz),vagg([B,-D],[-B,-D],n),vagg([-B,-D],[-B,D],nz)];
  const r=slump(5),st=duk(256,256,(c,w,h)=>{c.fillStyle=sand;c.fillRect(0,0,w,h);for(let i=0;i<5200;i++){c.fillStyle=`rgba(${r()<.5?"70,55,30":"255,245,215"},${r()*.22})`;c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}},[b/8,d/8]);
  const bo=new THREE.Mesh(new THREE.BoxGeometry(b,djup*.09,d),new THREE.MeshStandardMaterial({map:st,roughness:1}));bo.position.y=-djup*1.045;bo.receiveShadow=true;if(!bott)g.add(bo);A.S.add(g);
  let am=.02,mal=.02;const k=9/b*3,vag=(x,z,t)=>am*(Math.sin(x*k*.55+t*1.7)+.55*Math.sin(x*k*.35-z*k*.8+t*1.25+1)+.3*Math.sin(x*k*1.5+z*k*1.1+t*2.6));
  return{g,top,vag,djup,get am(){return am},satt(v,direkt){mal=v;if(direkt)am=v},
    rita(dt,t){am+=(mal-am)*Math.min(1,dt*1.2);for(let i=0;i<pos.count;i++)pos.setY(i,vag(pos.getX(i),pos.getZ(i),t));pos.needsUpdate=true;geo.computeVertexNormals();for(const p of V){for(let i=0;i<p.count;i+=2)p.setY(i,bott&&p.getY(i+1)>-.05?p.getY(i+1):vag(p.getX(i),p.getZ(i),t));p.needsUpdate=true}fl.offset.set(t*.012,t*.02)}}}
