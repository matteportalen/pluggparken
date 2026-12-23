/* Jorden, solen och månen i 3D för Dag och natt, Årstiderna och Förmörkelser (three.js, egna shaders).
   Logiken ligger i jorden.js, som säger hur allt ska stå. Solen står till vänster i bild. Inget är i skala. */
import * as THREE from 'three';
const DEG=Math.PI/180,V=(x,y,z)=>new THREE.Vector3(x,y,z),Y=V(0,1,0);
export const OR=6.6,RJ=1.55,MR=4.2,MKL=.27; // årsbanans radie, jorden i årstiderna, månbanans radie, månens radie
/* halvskuggans och helskuggans bredd (jordradier). Månens fläck på jorden är förstorad, annars syns den inte */
export const SK={karna:.09,halv:.5,jkarna:.74,jhalv:1.25};
const JV=`varying vec2 vUv;varying vec3 vN;varying vec3 vP;void main(){vUv=uv;vN=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
const JF=`uniform sampler2D dag,natt,moln;uniform vec3 L,mane;uniform float tid,harMane;varying vec2 vUv;varying vec3 vN;varying vec3 vP;
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float d=dot(N,L);vec3 dc=texture2D(dag,vUv).rgb;float m=texture2D(moln,vUv+vec2(tid*.0006,0.)).r;m=smoothstep(.12,.95,m)*.72;
 float hav=smoothstep(.0,.05,dc.b-dc.r)*(1.-smoothstep(.25,.5,dc.r));float sk=1.;
 if(harMane>.5){vec3 w=mane-vP;float a=dot(w,L),r=length(w-L*a);if(a>0.)sk=mix(1.,smoothstep(${SK.karna.toFixed(2)},${SK.halv.toFixed(2)},r)*.93+.01,1.);}
 float dl=smoothstep(-.06,1.,d)*sk;vec3 c=mix(dc*1.5+vec3(.0,.006,.016),vec3(.95),m)*dl*1.3;
 vec3 H=normalize(L+V);c+=vec3(1.,.9,.72)*pow(max(dot(N,H),0.),70.)*hav*(1.-m)*.75*sk;
 c+=vec3(1.,.42,.16)*exp(-pow((d-.07)/.07,2.))*(dc*.12+m*.03+.003)*sk;
 float n=1.-smoothstep(-.12,.05,d);vec3 st=texture2D(natt,vUv).rgb;c+=st*smoothstep(.05,.22,st.r)*vec3(1.,.78,.46)*n*2.3*(1.-m*.6)+(dc*.10+vec3(.002,.005,.016)+m*.010)*n;
 float k=pow(1.-max(dot(N,V),0.),3.2);c+=vec3(.24,.52,1.)*k*(smoothstep(-.25,.4,d)*.95*mix(.3,1.,sk)+.05);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
const AF=`uniform vec3 L;varying vec2 vUv;varying vec3 vN;varying vec3 vP;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vP);float f=clamp(-dot(N,V)/.42,0.,1.);f=pow(f,3.6);float s=smoothstep(-.3,.5,dot(N,L));gl_FragColor=vec4(mix(vec3(.35,.4,.9),vec3(.3,.62,1.),s)*f*s*.95,1.);
 #include <colorspace_fragment>
}`;
const RF=`uniform vec3 L,C;varying vec2 vUv;varying vec3 vN;varying vec3 vP;void main(){float d=dot(normalize(vP-C),L);vec3 c=mix(vec3(.12,.25,1.),vec3(1.,.62,.05),smoothstep(-.03,.0,d));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
const MF=`uniform sampler2D kart;uniform vec3 L;varying vec2 vUv;varying vec3 vN;varying vec3 vP;void main(){vec3 N=normalize(vN);float d=dot(N,L);vec3 t=texture2D(kart,vUv).rgb;float a=dot(vP,-L),r=length(vP+L*a);
 float hel=a>0.?1.-smoothstep(${(SK.jkarna-.05).toFixed(2)},${(SK.jkarna+.05).toFixed(2)},r):0.,halv=a>0.?1.-smoothstep(${SK.jkarna.toFixed(2)},${SK.jhalv.toFixed(2)},r):0.;
 float l=smoothstep(-.03,.6,d);vec3 c=t*1.7*l*(1.-halv*.6)+t*.018;c=mix(c,t*vec3(1.25,.2,.055)*(l*.95+.03),hel);gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
const SF=`uniform sampler2D kart;uniform float tid;varying vec2 vUv;varying vec3 vN;varying vec3 vP;void main(){vec3 V=normalize(cameraPosition-vP);float m=max(dot(normalize(vN),V),0.);vec3 a=texture2D(kart,vUv+vec2(tid*.0016,0.)).rgb,b=texture2D(kart,vUv*vec2(1.,1.)+vec2(.37-tid*.0011,0.)).rgb;
 vec3 c=(a*.6+b*.5);c=c*c*1.2+c*vec3(1.,.62,.2)*.7;c*=.5+.75*pow(m,.5);c+=vec3(1.,.45,.08)*pow(1.-m,2.5)*.8;gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`;
const SKON=`varying float vh;varying vec3 vN;varying vec3 vP;void main(){vh=uv.y;vN=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);vP=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`;
const SKOF=`uniform vec3 farg;uniform float styrka;varying float vh;varying vec3 vN;varying vec3 vP;void main(){float k=abs(dot(normalize(vN),normalize(cameraPosition-vP)));gl_FragColor=vec4(farg,styrka*(.35+.65*k)*(1.-smoothstep(.8,1.,vh)));}`;
/* punkt på jordklotet i jordens eget system. Longituden λ pekar åt (cos λ, −sin λ) */
export const plats=(lat,lon,r=1)=>V(Math.cos(lon*DEG)*Math.cos(lat*DEG)*r,Math.sin(lat*DEG)*r,-Math.sin(lon*DEG)*Math.cos(lat*DEG)*r);

export function init(cv,bilder){
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.outputColorSpace=THREE.SRGBColorSpace;R.setClearColor(0x020308);
  const TL=new THREE.TextureLoader(),tx=(f,s=true)=>{const t=TL.load(bilder+f);if(s)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=THREE.RepeatWrapping;return t;};
  const B={dag:tx('2k_earth_daymap.jpg'),natt:tx('2k_earth_nightmap.jpg'),moln:tx('2k_earth_clouds.jpg',false),sol:tx('2k_sun.jpg'),mane:tx('2k_moon.jpg'),himmel:tx('2k_stars_milky_way.jpg')};
  const tid={value:0};
  const himmel=()=>{const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.SphereGeometry(300,32,16),new THREE.MeshBasicMaterial({map:B.himmel,side:THREE.BackSide,color:0x59607a,depthWrite:false})));
    const n=1300,p=new Float32Array(n*3),c=new Float32Array(n*3);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<n;i++){const z=r()*2-1,a=r()*6.283,q=Math.sqrt(1-z*z),l=.25+.75*r()**4;p.set([q*Math.cos(a)*280,z*280,q*Math.sin(a)*280],i*3);c.set([l*(.85+r()*.15),l*.92,l*(.85+r()*.15)],i*3);}
    const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.BufferAttribute(p,3));ge.setAttribute('color',new THREE.BufferAttribute(c,3));g.add(new THREE.Points(ge,new THREE.PointsMaterial({size:1.7,sizeAttenuation:false,vertexColors:true,transparent:true,depthWrite:false})));return g;};
  const kl=new THREE.SphereGeometry(1,96,64),kl2=new THREE.SphereGeometry(1,48,32);
  const sken=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),gr=g.createRadialGradient(128,128,0,128,128,128);[[0,'rgba(255,214,130,1)'],[.22,'rgba(255,190,90,.75)'],[.42,'rgba(255,150,50,.24)'],[.7,'rgba(255,120,30,.06)'],[1,'rgba(255,110,20,0)']].forEach(a=>gr.addColorStop(...a));g.fillStyle=gr;g.fillRect(0,0,256,256);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;})();
  function nySol(r,sk=5.2){const g=new THREE.Group(),m=new THREE.Mesh(kl2,new THREE.ShaderMaterial({uniforms:{kart:{value:B.sol},tid},vertexShader:JV,fragmentShader:SF}));m.scale.setScalar(r);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:sken,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.scale.setScalar(r*sk);g.add(s,m);g.userData.s=s;return g;}
  function nyJord(r){const g=new THREE.Group(),lut=new THREE.Group(),snurr=new THREE.Group();g.add(lut);lut.add(snurr);const L={value:V(-1,0,0)},C={value:V(0,0,0)},mane={value:V(0,0,0)},harMane={value:0};
    const m=new THREE.Mesh(kl,new THREE.ShaderMaterial({uniforms:{dag:{value:B.dag},natt:{value:B.natt},moln:{value:B.moln},L,mane,harMane,tid},vertexShader:JV,fragmentShader:JF}));m.scale.setScalar(r);snurr.add(m);
    const a=new THREE.Mesh(kl2,new THREE.ShaderMaterial({uniforms:{L},vertexShader:JV,fragmentShader:AF,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.BackSide}));a.scale.setScalar(r*1.1);g.add(a);
    const ax=new THREE.Mesh(new THREE.CylinderGeometry((r>1?.017:.009)*r,(r>1?.017:.009)*r,2.9*r,10),new THREE.MeshBasicMaterial({color:0xdfe8ff}));lut.add(ax);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.012,8,200),new THREE.ShaderMaterial({uniforms:{L,C},vertexShader:JV,fragmentShader:RF}));ring.rotation.x=Math.PI/2;lut.add(ring);
    const pin=new THREE.Group(),sk=new THREE.Mesh(new THREE.CylinderGeometry(.007*r,.007*r,.12*r,8),new THREE.MeshBasicMaterial({color:0xffffff})),hu=new THREE.Mesh(new THREE.SphereGeometry(.034*r,20,12),new THREE.MeshBasicMaterial({color:0xff3b30}));sk.position.y=.06*r;hu.position.y=.13*r;pin.add(sk,hu);snurr.add(pin);
    const topp=new THREE.Object3D();topp.position.y=1.5*r;lut.add(topp);const o={g,lut,snurr,m,ax,ring,pin,topp,L,C,mane,harMane,r,stad:''};
    o.plats=c=>{const k=c.lat+'|'+c.lon;if(o.stad===k)return;o.stad=k;const p=plats(c.lat,c.lon,r);pin.position.copy(p);pin.quaternion.setFromUnitVectors(Y,p.clone().normalize());const f=c.lat*DEG;ring.geometry.dispose();ring.geometry=new THREE.TorusGeometry(Math.cos(f)*1.006*r,.011*r,8,200);ring.position.y=Math.sin(f)*1.006*r;};
    /* vrid jorden så att platsen c har soltiden h (12 = solen högst) */
    o.stall=(axel,h,c)=>{lut.quaternion.setFromUnitVectors(Y,axel);const l=L.value.clone().applyQuaternion(lut.quaternion.clone().invert());snurr.rotation.y=Math.atan2(-l.z,l.x)+(h-12)*15*DEG-c.lon*DEG;};return o;}
  const kam=new THREE.PerspectiveCamera(34,1,.1,700);
  /* ---- Dag och natt ---- */
  const D=(()=>{const s=new THREE.Scene(),h=himmel(),j=nyJord(1),sol=nySol(1.25,4.6);s.add(h,j.g,sol);return{s,h,j,sol};})();
  /* ---- Årstiderna ---- */
  const A=(()=>{const s=new THREE.Scene(),h=himmel(),j=nyJord(RJ),sol=nySol(1.35);s.add(h,j.g,sol);
    const psi=d=>2*Math.PI*(d-172)/365.25;[[80,172,0x5fd07a],[172,266,0xffc933],[266,355,0xff8a3d],[355,445,0x6fa8ff]].forEach(([a,b,f])=>{const g=new THREE.RingGeometry(OR-.09,OR+.09,80,1,psi(a)+.012,psi(b)-psi(a)-.024);g.rotateX(-Math.PI/2);s.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:f,transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false})));
      const g2=new THREE.RingGeometry(OR-.6,OR+.6,80,1,psi(a)+.012,psi(b)-psi(a)-.024);g2.rotateX(-Math.PI/2);s.add(new THREE.Mesh(g2,new THREE.MeshBasicMaterial({color:f,transparent:true,opacity:.085,side:THREE.DoubleSide,depthWrite:false})));});
    const kn=new THREE.Mesh(new THREE.SphereGeometry(.17*RJ,24,16),new THREE.MeshBasicMaterial({color:0xffd86b}));j.topp.add(kn);return{s,h,j,sol,kn,psi,sk:1};})();
  /* ---- Förmörkelser ---- */
  const F=(()=>{const s=new THREE.Scene(),h=himmel(),j=nyJord(1),sol=nySol(1.5,4.4);j.harMane.value=1;j.ring.visible=false;j.ax.visible=false;s.add(h,j.g,sol);
    const m=new THREE.Mesh(kl2,new THREE.ShaderMaterial({uniforms:{kart:{value:B.mane},L:j.L},vertexShader:JV,fragmentShader:MF}));m.scale.setScalar(MKL);s.add(m);
    const kon=(r1,r2,l,st)=>{const g=new THREE.CylinderGeometry(r1,r2,l,64,1,true);g.translate(0,l/2,0);g.scale(1,-1,1);g.rotateZ(Math.PI/2);const x=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{farg:{value:new THREE.Color(.36,.5,.95)},styrka:{value:st}},vertexShader:SKON,fragmentShader:SKOF,transparent:true,depthWrite:false,side:THREE.DoubleSide}));s.add(x);return x;};
    const ks=kon(SK.jkarna-.08,.99,5.4,.17),ms=kon(.045,MKL*.98,MR,.26);
    const bana=new THREE.Mesh(new THREE.TorusGeometry(MR,.016,8,240),new THREE.MeshBasicMaterial({color:0xaebfff,transparent:true,opacity:.6}));s.add(bana);
    const plan=new THREE.Mesh(new THREE.RingGeometry(MR-.012,MR+.012,200),new THREE.MeshBasicMaterial({color:0x8896c8,transparent:true,opacity:.22,side:THREE.DoubleSide}));plan.rotation.x=-Math.PI/2;s.add(plan);
    return{s,h,j,sol,m,ks,ms,bana};})();
  let W=1,H=1;const g0=V(0,0,0);let mal=V(0,0,0);
  function kamera(pos,till,yta){kam.position.copy(pos);kam.up.set(0,1,0);kam.lookAt(till);kam.setViewOffset(W,H,W/2-(yta.x+yta.w/2),H/2-(yta.y+yta.h/2),W,H);kam.updateMatrixWorld(true);mal=till;}
  const avst=(px,r)=>r*H/2/Math.tan(kam.fov*DEG/2)/px; // avstånd där radien r blir px bildpunkter
  const o={THREE,kam,
    storlek(w,h,dpr){W=w;H=h;R.setPixelRatio(dpr);R.setSize(w,h,false);kam.aspect=w/h;kam.updateProjectionMatrix();},
    /* s = {doy, lut, h (soltid), stad, az, el (kamerans vridning, grader), zoom} */
    dag(s,y,t){tid.value=t;const e=s.lut*DEG,p=A.psi(s.doy),d=V(-Math.cos(p),0,-Math.sin(p)),axel=V(0,Math.cos(e),0).addScaledVector(d,Math.sin(e)).normalize(),j=D.j;j.plats(s.stad);j.stall(axel,s.h,s.stad);
      const px=Math.min(y.w*(y.h>y.w*.8&&y.w<900?.365:.4),y.h*.4),D0=avst(px,1)*1.03,el=(s.el-11*axel.z/Math.sin(23.44*DEG))*DEG,a=s.az*DEG;kamera(V(Math.sin(a)*Math.cos(el),Math.sin(el),Math.cos(a)*Math.cos(el)).multiplyScalar(D0),g0,y);
      /* solen läggs vid bildens vänstra kant, och tonas bort när man vrider kameran */
      const k=Math.max(0,1-Math.abs(((s.az+540)%360)-180)/42),v=y.w/2/px,syns=Math.max(.13,Math.min(.62,v-1.13));D.sol.visible=k>.01;D.sol.position.set(-v-1.25+syns,0,0);D.sol.userData.s.material.opacity=k;D.sol.children[1].visible=k>.35;R.render(D.s,kam);},
    ars(s,y,t){tid.value=t;const e=s.lut*DEG,p=A.psi(s.doy),j=A.j,pos=V(Math.cos(p)*OR,0,-Math.sin(p)*OR);j.g.position.copy(pos);j.C.value.copy(pos);j.L.value.copy(pos).multiplyScalar(-1/OR);j.plats(s.stad);j.stall(V(-Math.sin(e),Math.cos(e),0),s.h,s.stad);
      const hog=y.w<900&&s.smal&&y.h>y.w*.3,sk=hog?1.3:1;j.g.scale.setScalar(sk);A.sk=sk;const el1=(hog?47:27)*DEG,D1=Math.max(avst(y.w/2,OR+RJ*sk*1.05),avst(y.h/2,OR*Math.sin(el1)+RJ*sk*1.7))*1.06,c1=V(0,Math.sin(el1),Math.cos(el1)).multiplyScalar(D1);
      const el2=9*DEG,D2=avst(Math.min(y.w,y.h)*(hog?.25:.28),RJ*sk),c2=V(Math.sin(p)*Math.cos(el2),Math.sin(el2),Math.cos(p)*Math.cos(el2)).multiplyScalar(D2).add(pos),k=s.nara;
      A.kn.visible=!s.las;A.kn.scale.setScalar(s.puls||1);A.sol.userData.s.material.opacity=1-.35*k;kamera(c1.lerp(c2,k),V(0,0,0).lerp(pos,k),y);R.render(A.s,kam);},
    /* s = {a (månens vinkel från fullmåne, rad), y (månens höjd), nod, luta} */
    morker(s,y,t){tid.value=t;const j=F.j,mp=o.mane(s);j.plats(s.stad);j.stall(Y,12,s.stad);j.mane.value.copy(mp);F.m.position.copy(mp);F.m.rotation.y=s.a+Math.PI;F.ms.position.copy(mp);
      F.bana.quaternion.setFromUnitVectors(V(0,0,1),V(Math.sin(s.nod)*Math.sin(s.luta),1,Math.cos(s.nod)*Math.sin(s.luta)).normalize());
      const hog=y.h>y.w*1.05,el=(hog?40:24)*DEG,vx=MR+.75,Dm=Math.max(avst(y.w/2,vx),avst(y.h/2,MR*Math.sin(el+s.luta)*1.17+.35))*1.04;kamera(V(0,Math.sin(el),Math.cos(el)).multiplyScalar(Dm),V(hog?0:-.35,0,0),y);
      const v=y.w/2/(H/2/Math.tan(kam.fov*DEG/2)/Dm);F.sol.position.set(Math.min(-MR-2.1,-v-.75),0,0);R.render(F.s,kam);},
    mane:s=>V(Math.cos(s.a)*MR,Math.sin(s.a-s.nod)*Math.sin(s.luta)*MR,-Math.sin(s.a)*MR),
    /* bildpunkt för en 3D-punkt */
    pa(v){const q=v.clone().project(kam);return{x:(q.x+1)/2*W,y:(1-q.y)/2*H,fram:q.z<1};},
    varld(obj){const v=V(0,0,0);obj.getWorldPosition(v);return v;},
    /* syns ytan där (inte bakom klotet)? */
    synlig(p,c){return p.clone().sub(c).normalize().dot(kam.position.clone().sub(p).normalize())>.02;},
    strale(x,y){const r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2(x/W*2-1,1-y/H*2),kam);return r;},
    /* var på jorden trycker man? ger lat, lon och solens läge (cosinus) */
    trycktJord(x,y){const j=D.j,h=o.strale(x,y).intersectObject(j.m,false)[0];if(!h)return null;const l=j.snurr.worldToLocal(h.point.clone()).normalize();return{lat:Math.asin(l.y)/DEG,lon:Math.atan2(-l.z,l.x)/DEG,sol:h.point.clone().normalize().dot(j.L.value),lokal:l};},
    platsVarld(l){return D.j.snurr.localToWorld(l.clone().multiplyScalar(1.01));},
    golv(x,y){const p=V(0,0,0);return o.strale(x,y).ray.intersectPlane(new THREE.Plane(Y,0),p);},
    D,A,F};
  return o;}
