/* Globen i Kontinentaldrift. Jordskorpans bitar ligger i ett enda nät. Varje bit vrids i grafikkortet efter plattmodellens data (data/, se skript/bygg-kontinentdrift.py).
   Koordinater: x mot 0° Ö, y mot nordpolen, z mot 90° V (samma som three.js-klotets karta). Data har z mot norr, därför byts axlarna i kvat(). */
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const D=Math.PI/180,W=2048,H=1024;
export const vec=(lon,lat,r=1)=>new THREE.Vector3(r*Math.cos(lat*D)*Math.cos(lon*D),r*Math.sin(lat*D),-r*Math.cos(lat*D)*Math.sin(lon*D));
export const lonlat=v=>{const l=v.length();return[Math.atan2(-v.z,v.x)/D,Math.asin(Math.max(-1,Math.min(1,v.y/l)))/D]};
export const lugn=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const mjuk=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;

export async function start(host,V=1){
  const bild=s=>new Promise((ja,nej)=>{const i=new Image();i.onload=()=>ja(i);i.onerror=()=>nej(new Error("Bilden "+s+" saknas"));i.src=s});
  const [P,iId,iLand,iKust]=await Promise.all([fetch("data/plattor.json?v="+V).then(r=>{if(!r.ok)throw new Error("Plattorna saknas");return r.json()}),bild("data/id.png?v="+V),bild("data/land.webp?v="+V),bild("data/kust.png?v="+V)]);
  const nG=P.id.length,nT=P.tid.length,steg=P.tid[1],MAX=P.tid[nT-1];
  /* data: (x,y,z) med z mot norr -> three: (x,z,-y) */
  const Q=P.q.map(q=>{const o=new Float32Array(q.length);for(let i=0;i<q.length;i+=4){o[i]=q[i];o[i+1]=q[i+2];o[i+2]=-q[i+1];o[i+3]=q[i+3]}return o});
  const c=document.createElement("canvas");c.width=W;c.height=H;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(iId,0,0);const px=g.getImageData(0,0,W,H).data,id=new Uint8Array(W*H);for(let i=0;i<W*H;i++)id[i]=px[i*4];
  g.drawImage(iKust,0,0,W,H);const kx=g.getImageData(0,0,W,H).data;
  const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));host.prepend(renderer.domElement);const cv=renderer.domElement;cv.tabIndex=0;cv.setAttribute("role","img");cv.setAttribute("aria-label","Jordglob där kontinenterna rör sig. Dra för att vrida.");
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,.4,40);const K=new OrbitControls(camera,cv);K.enableDamping=true;K.enablePan=false;K.minDistance=1.7;K.maxDistance=6;K.rotateSpeed=.6;
  const sol=new THREE.Vector3(1,1,1);
  new THREE.TextureLoader().load("/ovriga/solsystemet/bilder/2k_stars_milky_way.jpg",t=>{t.mapping=THREE.EquirectangularReflectionMapping;t.colorSpace=THREE.SRGBColorSpace;scene.background=t;scene.backgroundIntensity=.55;nu()});
  /* havet */
  const brus=`float h3(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float br(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
  const ljus=`float dag=dot(n,normalize(sol));float l=.42+.72*smoothstep(-.35,.9,dag);`;
  const uS={sol:{value:sol},ekv:{value:1}};
  const hav=new THREE.Mesh(new THREE.SphereGeometry(1,128,96),new THREE.ShaderMaterial({uniforms:uS,vertexShader:"varying vec3 n,p;void main(){n=normalize(position);p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:`varying vec3 n,p;uniform vec3 sol;uniform float ekv;${brus}void main(){${ljus}vec3 v=normalize(cameraPosition-p);float b=br(n*7.)*.6+br(n*19.)*.4;vec3 f=mix(vec3(.012,.075,.19),vec3(.02,.15,.31),b)*l*1.25;float g=pow(max(0.,dot(reflect(-normalize(sol),n),v)),26.);f+=vec3(.5,.62,.7)*g*.32;f+=vec3(.16,.42,.75)*pow(1.-max(0.,dot(n,v)),3.2)*.75;
      float la=asin(clamp(n.y,-1.,1.))*57.2958,lo=atan(-n.z,n.x)*57.2958;float w=fwidth(la)*1.1;float e=(1.-smoothstep(w*.5,w*1.5,abs(la)))*step(.45,fract(lo/4.));f=mix(f,vec3(1.,.85,.42),e*.75*ekv);gl_FragColor=vec4(f,1.);#include <colorspace_fragment>}`.replace("#include","\n#include").replace("fragment>}","fragment>\n}")}));scene.add(hav);
  const atm=new THREE.Mesh(new THREE.SphereGeometry(1.13,64,48),new THREE.ShaderMaterial({transparent:true,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false,vertexShader:"varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 n;void main(){float i=pow(clamp(-n.z*2.1,0.,1.),2.6);gl_FragColor=vec4(vec3(.22,.5,1.)*i*.85,1.);}"}));scene.add(atm);
  /* nätet: varje ruta på kartan ritas en gång för varje bit som finns i den */
  const C=8,pos=[],uv=[],gr=[],ix=[];for(let y=0;y<H;y+=C)for(let x=0;x<W;x+=C){const s=new Set();for(let b=0;b<C;b++)for(let a=0;a<C;a++){const v=id[(y+b)*W+x+a];if(v)s.add(v)}
    for(const v of s){const k=pos.length/3;for(const[a,b]of[[0,0],[C,0],[0,C],[C,C]]){const u=(x+a)/W,w=(y+b)/H,q=vec(u*360-180,90-w*180);pos.push(q.x,q.y,q.z);uv.push(u,w);gr.push(v-1)}ix.push(k,k+2,k+1,k+1,k+2,k+3)}}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));geo.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));geo.setAttribute("gr",new THREE.Float32BufferAttribute(gr,1));geo.setIndex(ix);
  const qd=new Float32Array(nG*4),qt=new THREE.DataTexture(qd,nG,1,THREE.RGBAFormat,THREE.FloatType);qt.needsUpdate=true;const hd=new Float32Array(nG*4),ht=new THREE.DataTexture(hd,nG,1,THREE.RGBAFormat,THREE.FloatType);ht.needsUpdate=true;
  const idT=new THREE.DataTexture(id,W,H,THREE.RedIntegerFormat,THREE.UnsignedByteType);idT.internalFormat="R8UI";idT.needsUpdate=true;
  const tex=(i,f)=>{const t=new THREE.Texture(i);t.flipY=false;t.colorSpace=f?THREE.SRGBColorSpace:THREE.NoColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=8;t.needsUpdate=true;return t};
  const isG=[P.medlem[802],P.medlem[102]].map(v=>v-1);const uL={sol:{value:sol},q:{value:qt},hj:{value:ht},id:{value:idT},land:{value:tex(iLand,1)},kust:{value:tex(iKust,0)},is1:{value:0}};
  const land=new THREE.Mesh(geo,new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,uniforms:uL,vertexShader:`in float gr;uniform highp sampler2D q,hj;out vec3 n,p,n0;out vec2 u;flat out int gi;flat out vec4 hl;vec3 vr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
    void main(){gi=int(gr+.5);n0=position;u=uv;vec4 k=texelFetch(q,ivec2(gi,0),0);hl=texelFetch(hj,ivec2(gi,0),0);n=vr(k,position);vec3 w=n*(1.0012+gr*.000006+hl.w);p=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader:`precision highp float;precision highp usampler2D;in vec3 n,p,n0;in vec2 u;flat in int gi;flat in vec4 hl;uniform usampler2D id;uniform sampler2D land,kust;uniform vec3 sol;uniform float is1;out vec4 ut;${brus}
    void main(){ivec2 t=ivec2(u*vec2(${W}.,${H}.));t=clamp(t,ivec2(0),ivec2(${W-1},${H-1}));if(int(texelFetch(id,t,0).r)-1!=gi)discard;${ljus}vec3 v=normalize(cameraPosition-p);
      float k=textureLod(kust,u,0.).r,w=max(fwidth(k),.02),a=smoothstep(.5-w,.5+w,k);vec3 f=textureLod(land,u,0.).rgb;float vit=smoothstep(.42,.72,min(f.r,min(f.g,f.b)))*is1;float b=br(n0*11.)*.6+br(n0*37.)*.4;f=mix(f,mix(vec3(.10,.14,.055),vec3(.27,.23,.12),b),vit);
      vec3 grund=mix(vec3(.03,.24,.36),vec3(.07,.36,.44),b*.6+.2);f=mix(grund,f*1.18,a);f=mix(f,vec3(.02,.08,.12),(1.-smoothstep(.0,.16,abs(k-.47)))*.35*(1.-a));f*=l*1.12;f=mix(f,hl.rgb,step(.001,hl.r+hl.g+hl.b)*.30);f+=vec3(.16,.42,.75)*pow(1.-max(0.,dot(n,v)),3.4)*.55;ut=vec4(f,1.);ut=linearToOutputTexel(ut);}`}));land.frustumCulled=false;scene.add(land);

  /* tiden */
  let T=0,extra=null;const a4=new THREE.Quaternion(),b4=new THREE.Quaternion();
  function kvat(gi,t,ut=new THREE.Quaternion()){const q=Q[gi],f=Math.max(0,Math.min(MAX,t))/steg,i=Math.min(nT-2,Math.floor(f)),u=f-i;a4.fromArray(q,i*4);b4.fromArray(q,i*4+4);return ut.copy(a4).slerp(b4,u)}
  const tq=new THREE.Quaternion();
  function lagg(){for(let i=0;i<nG;i++){kvat(i,T,tq);if(extra)extra(i,tq);qd[i*4]=tq.x;qd[i*4+1]=tq.y;qd[i*4+2]=tq.z;qd[i*4+3]=tq.w}qt.needsUpdate=true;uL.is1.value=Math.max(0,Math.min(1,(T-20)/20));gransNu();nu()}
  const nuQ=gi=>new THREE.Quaternion(qd[gi*4],qd[gi*4+1],qd[gi*4+2],qd[gi*4+3]);
  const bitVid=(lon,lat)=>{const x=((Math.floor((lon+180)/360*W)%W)+W)%W,y=Math.max(0,Math.min(H-1,Math.floor((90-lat)/180*H)));return id[y*W+x]-1};
  const arLand=(lon,lat)=>{const x=((Math.floor((lon+180)/360*W)%W)+W)%W,y=Math.max(0,Math.min(H-1,Math.floor((90-lat)/180*H)));return kx[(y*W+x)*4]>120};
  /* var en plats av i dag låg vid tiden t */
  const lag=(lon,lat,t=T)=>{const b=bitVid(lon,lat);return b<0?null:lonlat(vec(lon,lat).applyQuaternion(kvat(b,t)))};

  /* plattgränserna: band på klotet, byts var tionde miljon år */
  let gData=null,gPa=false,gSteg=-1,gGrupp=new THREE.Group();scene.add(gGrupp);
  const gm=(f,o)=>new THREE.MeshBasicMaterial({color:f,transparent:true,opacity:o,side:THREE.DoubleSide,depthWrite:false});const GM={r:gm(0xff7a3c,1),s:gm(0x8fd8ff,1),o:gm(0xffffff,.38)};
  function band(L,br,m,tand){const v=[],id=[];for(const l of L){const p=[];for(let i=0;i<l.length;i+=2){const n=vec(l[i]/10,l[i+1]/10);if(i&&p.length){const s=p[p.length-1],an=s.angleTo(n),k=Math.ceil(an/.05);for(let j=1;j<k;j++)p.push(s.clone().lerp(n,j/k).normalize())}p.push(n)}
      for(let i=0;i<p.length;i++){const t=(p[Math.min(p.length-1,i+1)]).clone().sub(p[Math.max(0,i-1)]).normalize(),s=p[i].clone().cross(t).normalize().multiplyScalar(br),q=p[i].clone().multiplyScalar(1.004),k=v.length/3;v.push(q.x+s.x,q.y+s.y,q.z+s.z,q.x-s.x,q.y-s.y,q.z-s.z);if(i)id.push(k-2,k-1,k,k,k-1,k+1)}}
    const e=new THREE.BufferGeometry();e.setAttribute("position",new THREE.Float32BufferAttribute(v,3));e.setIndex(id);const o=new THREE.Mesh(e,m);o.renderOrder=3;return o}
  function gransNu(){gGrupp.visible=gPa&&!!gData;if(!gGrupp.visible)return;const s=Math.round(T/10)*10;if(s===gSteg)return;gSteg=s;gGrupp.children.slice().forEach(o=>{o.geometry.dispose();gGrupp.remove(o)});const d=gData[s];if(d)gGrupp.add(band(d.o,.0025,GM.o),band(d.s,.0055,GM.s),band(d.r,.0055,GM.r))}
  async function granser(pa){gPa=pa;if(pa&&!gData){const r=await fetch("data/granser.json?v="+V);if(!r.ok)throw new Error("Gränserna saknas");gData=await r.json()}gSteg=-1;gransNu();nu()}

  /* nålar: följer sin bit. Namnen är vanlig text ovanpå bilden */
  const nl=document.createElement("div");nl.className="namn";nl.setAttribute("aria-hidden","true");host.appendChild(nl);let nal=[];
  function satt(o){const b=o.fast?-1:bitVid(o.lon,o.lat);const e=document.createElement("span");e.className=o.kl||"";e.innerHTML=`<i style="--f:${o.farg||"#ffd84d"}"></i>${o.namn?`<b>${o.namn}</b>`:""}`;nl.appendChild(e);const n={...o,b,e,v0:vec(o.lon,o.lat)};nal.push(n);nu();return n}
  function tabort(n){if(!n)return;n.e.remove();nal=nal.filter(x=>x!==n);nu()}
  const nu3=new THREE.Vector3();
  const nalLage=n=>n.b<0?n.v0.clone():n.v0.clone().applyQuaternion(nuQ(n.b));
  const spar=new THREE.Group();scene.add(spar);
  /* vägen en plats har rest mellan två tider */
  function vag(lon,lat,fran,till,farg=0xffd84d){const b=bitVid(lon,lat);if(b<0)return;const l=[],p=vec(lon,lat);for(let t=fran;t<=till;t+=5){const[x,y]=lonlat(p.clone().applyQuaternion(kvat(b,t)));l.push(x*10,y*10)}spar.add(band([l],.004,new THREE.MeshBasicMaterial({color:farg,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false})));nu()}
  function pil(a,b,farg){const A=vec(...a),B=vec(...b),l=[],n=16;for(let i=0;i<=n;i++){const v=A.clone().lerp(B,i/n*.86).normalize(),[x,y]=lonlat(v);l.push(x*10,y*10)}const m=new THREE.MeshBasicMaterial({color:farg,side:THREE.DoubleSide}),o=new THREE.Group();o.add(band([l],.011,m));const s=B.clone(),bas=A.clone().lerp(B,.84).normalize(),t=s.clone().sub(bas).normalize(),h=s.clone().cross(t).normalize().multiplyScalar(.034),e=new THREE.BufferGeometry();e.setAttribute("position",new THREE.Float32BufferAttribute([...s.multiplyScalar(1.005).toArray(),...bas.clone().add(h).multiplyScalar(1.005).toArray(),...bas.clone().sub(h).multiplyScalar(1.005).toArray()],3));o.add(new THREE.Mesh(e,m));spar.add(o);nu()}
  function spricka(L,farg){spar.add(band([L.flat().map(v=>v*10)],.007,new THREE.MeshBasicMaterial({color:farg,side:THREE.DoubleSide})));nu()}
  const suddaSpar=()=>{spar.children.slice().forEach(o=>{o.traverse(q=>q.geometry&&q.geometry.dispose());spar.remove(o)});nu()};

  /* bild för bild. Ritar bara när något händer */
  let raf=0,anim=null,kamA=null,dolt=false,rulla=false,sist=0;
  function nu(){if(!raf&&!dolt)raf=requestAnimationFrame(bild1)}
  function bild1(ts){raf=0;const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;const dt=Math.min(.05,(ts-sist)/1000||0);sist=ts;
    if(anim){const u=Math.min(1,(ts-anim.t0)/anim.ms);T=anim.a+(anim.b-anim.a)*(anim.jamn?u:mjuk(u));lagg();api.vidT&&api.vidT(T);if(u>=1){const f=anim.klar;anim=null;f&&f()}}
    if(kamA){const u=Math.min(1,(ts-kamA.t0)/kamA.ms),e=mjuk(u);camera.position.copy(kamA.a).applyQuaternion(new THREE.Quaternion().slerp(kamA.q,e)).multiplyScalar(kamA.r0+(kamA.r1-kamA.r0)*e);if(u>=1)kamA=null}
    K.autoRotate=rulla&&!lugn();K.autoRotateSpeed=.5;const ror=K.update(dt);sol.copy(camera.position).normalize().applyAxisAngle(new THREE.Vector3(0,1,0),.62);sol.y+=.34;
    renderer.render(scene,camera);const kd=camera.position.clone();
    for(const n of nal){const v=nalLage(n),syn=v.dot(kd)>1.02;n.e.hidden=!syn;if(syn){nu3.copy(v).project(camera);n.e.style.transform=`translate(${((nu3.x+1)/2*w).toFixed(1)}px,${((1-nu3.y)/2*h).toFixed(1)}px)`;const x=(nu3.x+1)/2*w;n.e.classList.toggle("v",x>w-130);n.e.classList.toggle("ner",(1-nu3.y)/2*h<88)}}
    if(anim||kamA||ror||K.autoRotate||api.vidBild&&api.vidBild(dt))nu()}
  K.addEventListener("change",nu);
  const matt=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?2*Math.atan(Math.tan(19*D)*Math.min(1.5,h/w))/D:39;const ner=Math.round(Math.min(h*.07,34));camera.setViewOffset(w,h+ner,0,-ner/2-ner/2,w,h);camera.updateProjectionMatrix();nu()};new ResizeObserver(matt).observe(host);
  const ray=new THREE.Raycaster(),klot=new THREE.Sphere(new THREE.Vector3(),1.001);
  /* vilken plats på klotet som ligger under fingret */
  const under=e=>{const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);return ray.ray.intersectSphere(klot,new THREE.Vector3())};
  /* biten under fingret, och vilken plats det är i dag. Söker bakifrån eftersom bitarna kan ligga på varandra */
  const bitUnder=v=>{if(!v)return null;for(let i=nG-1;i>=0;i--){const[lo,la]=lonlat(v.clone().normalize().applyQuaternion(nuQ(i).invert()));if(bitVid(lo,la)===i&&(arLand(lo,la)))return{b:i,lon:lo,lat:la}}return null};
  let nere=null;cv.addEventListener("pointerdown",e=>{rulla=false;kamA=null;nere=[e.clientX,e.clientY];nu()});cv.addEventListener("pointerup",e=>{if(nere&&Math.hypot(e.clientX-nere[0],e.clientY-nere[1])<8){const v=under(e);if(v&&api.vidTryck)api.vidTryck(lonlat(v),bitUnder(v))}nere=null});
  cv.addEventListener("keydown",e=>{const s={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(!s)return;e.preventDefault();const[lo,la]=lonlat(camera.position);camera.position.copy(vec(lo+s[0]*8,Math.max(-85,Math.min(85,la+s[1]*8)),camera.position.length()));nu()});
  const api={THREE,P,nG,MAX,K,cv,camera,vidT:null,vidTryck:null,vidBild:null,nu,lag,kvat,nuQ,bitVid,arLand,under,bitUnder,granser,satt,tabort,vag,pil,spricka,suddaSpar,nalLage,
    get T(){return T},settT(t){anim=null;T=Math.max(0,Math.min(MAX,t));lagg();api.vidT&&api.vidT(T)},
    ga(t,ms,klar,jamn){if(lugn()||ms<=0){api.settT(t);klar&&klar();return}anim={a:T,b:t,t0:performance.now(),ms,klar,jamn};nu()},stopp(){anim=null},get gar(){return!!anim},
    kam(lon,lat,d=3.4,ms=0){const till=vec(lon,lat,d);if(lugn()||!ms){kamA=null;camera.position.copy(till);nu();return}const a=camera.position.clone().normalize(),b=till.clone().normalize();kamA={a,q:new THREE.Quaternion().setFromUnitVectors(a,b),r0:camera.position.length(),r1:d,t0:performance.now(),ms};nu()},
    set rulla(v){rulla=v;nu()},set extra(f){extra=f;lagg()},lagg,farga(gi,f,hojd=0){const k=f?new THREE.Color(f):{r:0,g:0,b:0};hd.set([k.r,k.g,k.b,hojd],gi*4);ht.needsUpdate=true;nu()},ofarga(){hd.fill(0);ht.needsUpdate=true;nu()},ekvator(v){uS.ekv.value=v?1:0;nu()},
    get nalar(){return nal},rensa(){nal.slice().forEach(tabort);suddaSpar();api.ofarga();extra=null;anim=null;kamA=null;api.vidTryck=api.vidBild=null;K.enabled=true;lagg()}};
  document.addEventListener("visibilitychange",()=>{dolt=document.hidden;if(!dolt)nu()});
  camera.position.copy(vec(15,20,3.4));matt();lagg();return api;
}
