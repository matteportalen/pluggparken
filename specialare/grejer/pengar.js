/* Pengar i skala i 3D: gissa höjden, sedelstapeln i kronor och lastpallar med dollar.
   Allt byggs i meter. Gruppen "varld" skalas så att den valda höjden fyller bilden, så att samma scen rymmer 10 cm och 500 km. */
(function(){
const {lugn,siff,reglage,glid,pling}=GX,kl=(v,a,b)=>Math.max(a,Math.min(b,v)),P2=Math.PI*2;
const S=[
 {l:"1 miljon kronor",n:1e3,h:.1,t:"17 minuter",lon:"drygt 2 år och 9 månader",x:"1 000 sedlar. Stapeln är lägre än en mobil och ryms i en hand."},
 {l:"10 miljoner kronor",n:1e4,h:1,t:"knappt 3 timmar",lon:"27 år och 9 månader",x:"10 000 sedlar. Stapeln är en meter hög, lite lägre än du."},
 {l:"100 miljoner kronor",n:1e5,h:10,t:"28 timmar",lon:"277 år",x:"100 000 sedlar. Stapeln är lika hög som ett hus med tre våningar."},
 {l:"1 miljard kronor",n:1e6,h:100,t:"11 dygn och 14 timmar",lon:"2 778 år",x:"En miljon sedlar. Stapeln är 100 meter hög, ungefär som ett hus med 30 våningar. En miljard är tusen miljoner."},
 {l:"10 miljarder kronor",n:1e7,h:1e3,t:"116 dygn",lon:"27 778 år",x:"10 miljoner sedlar. Stapeln är en kilometer hög, högre än världens högsta byggnad."},
 {l:"100 miljarder kronor",n:1e8,h:1e4,t:"3 år och 2 månader",lon:"277 778 år",x:"100 miljoner sedlar. Stapeln är en mil hög, lika högt som ett flygplan flyger."},
 {l:"1 biljon kronor",n:1e9,h:1e5,t:"nästan 32 år",lon:"2,8 miljoner år",x:"En miljard sedlar. Stapeln är tio mil hög och når gränsen till rymden."},
 {l:"Världens rikaste: ca 5 biljoner kronor",n:5e9,h:5e5,t:"nästan 159 år",lon:"ca 14 miljoner år",x:"Tidningen Forbes räknar Elon Musk som världens rikaste, med runt 500 miljarder dollar. Siffran ändras hela tiden. Stapeln blir 500 kilometer, högre än rymdstationen ISS."}];
const D=[
 {l:"1 miljon dollar",p:.01,v:"10 kg",lb:"ryms i en ryggsäck",x:"10 000 sedlar blir en liten kub, ungefär 22 centimeter åt varje håll."},
 {l:"10 miljoner dollar",p:.1,v:"100 kg",lb:"en tiondels pall",x:"100 000 sedlar. På en kvarts pall blir högen knappt 40 centimeter hög."},
 {l:"100 miljoner dollar",p:1,v:"1 ton",lb:"en lastpall",x:"En miljon sedlar fyller en hel lastpall."},
 {l:"1 miljard dollar",p:10,v:"10 ton",lb:"en halv lastbil",x:"10 miljoner sedlar på tio lastpallar."},
 {l:"10 miljarder dollar",p:100,v:"100 ton",lb:"ca 4 lastbilar",x:"100 lastpallar, som ett litet lager."},
 {l:"100 miljarder dollar",p:1000,v:"1 000 ton",lb:"ca 42 lastbilar",x:"1 000 lastpallar fyller en hel lagerhall."},
 {l:"Världens rikaste: ca 500 miljarder dollar",p:5000,v:"5 000 ton",lb:"ca 210 lastbilar",x:"5 000 lastpallar. Tidningen Forbes räknar Elon Musk som världens rikaste, men siffran ändras hela tiden."},
 {l:"1 biljon dollar",p:1e4,v:"10 000 ton",lb:"ca 420 lastbilar",x:"10 000 lastpallar. Det är tusen gånger mer än en miljard dollar."}];
const G=[{l:"1 miljon kronor",i:0},{l:"1 miljard kronor",i:3},{l:"1 biljon kronor",i:6}];
const hel=t=>t.replace(/(\d) (\d)/g,"$1\u00a0$2"),fmt=m=>m>=999.5?siff(m/1e3,3)+" km":m>=1?siff(m,3)+" m":siff(m*100,2)+" cm",fN=n=>n.toLocaleString("sv-SE");
const ord=n=>{for(const[u,e,f]of[[1e12,"biljon","biljoner"],[1e9,"miljard","miljarder"],[1e6,"miljon","miljoner"],[1e3,"tusen","tusen"]])if(n>=u){const v=n/u;return v===1?(u===1e3?"tusen":"en "+e):siff(v,3)+" "+f}return fN(n)};
/* landmärken: [höjd, namn, sida, avstånd i sidled som del av höjden] */
const LM=[{h:.16,n:"en mobil",x:-.8},{h:1.3,n:"du",x:.46},{h:5,n:"en giraff",x:-.62},{h:10.2,n:"ett hus med tre våningar",x:.86},{h:190,n:"Turning Torso i Malmö",x:-.4},{h:828,n:"Burj Khalifa, världens högsta byggnad",x:.42},{h:2097,n:"Kebnekaise",x:-.95},{h:8849,n:"Mount Everest",x:.8},{h:10500,n:"ett flygplan",x:-.45,m:1},{h:1e5,n:"här börjar rymden",x:.3,m:1},{h:4.1e5,n:"rymdstationen ISS",x:-.35,m:1}];

MPGrej.pengar=function(host){
  let lage="gissa",i=0,di=0,gi=0,gissat=false,gv=1,h=.1,mal=.1,vh=.4,az=.35,ev=.1,borta=false,raf=0,sist=0,av=null,T3=null,Q={},etik={};
  host.innerHTML=`<div class="gx"><div class="gx-scen"><canvas tabindex="0" role="img" aria-label="Pengar i skala i 3D. Dra för att titta runt."></canvas><div class="pg3-namn" aria-hidden="true"></div></div><div class="gx-p"></div></div>`;
  const scen=host.querySelector(".gx-scen"),cv=scen.querySelector("canvas"),nl=scen.querySelector(".pg3-namn"),p=host.querySelector(".gx-p"),$=s=>p.querySelector(s);
  const wH=v=>v<.45?.45:v;
  function bygg(THREE){
    const r=new THREE.WebGLRenderer({canvas:cv,antialias:true}),s=new THREE.Scene(),c=new THREE.PerspectiveCamera(34,1,.05,4000),V=new THREE.Group();s.add(V);T3={THREE,r,s,c,V};
    s.add(new THREE.HemisphereLight(0xcfe0ff,0x3a3a30,1.5));const sol=new THREE.DirectionalLight(0xfff0d8,2.4);sol.position.set(6,9,8);s.add(sol);
    /* himlen: blå vid marken och svart i rymden, efter hur högt upp man ser */
    const him=Q.him=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{v:{value:1},a:{value:1},o:{value:.5}},vertexShader:"varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,1.,1.);}",
      fragmentShader:"varying vec2 q;uniform float v,a,o;float h2(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){float y=max(0.,q.y-o),h=y*v*1.25;float t=exp(-h/14000.);vec3 b=mix(vec3(.16,.33,.62),vec3(.80,.87,.92),exp(-y*4.6));b+=vec3(.16,.08,.0)*exp(-y*9.)*exp(-pow((q.x-.78)*2.2,2.));vec3 c=mix(vec3(.012,.02,.055),b,t);vec2 g=floor(q*vec2(150.*a,150.));float s=step(.9965,h2(g))*(1.-t)*.8;vec2 f=fract(q*vec2(150.*a,150.))-.5;c+=s*smoothstep(.35,.05,length(f));gl_FragColor=vec4(c,1.);}"}));him.frustumCulled=false;him.renderOrder=-9;s.add(him);
    const M=(f,o={})=>new THREE.MeshStandardMaterial({color:f,roughness:.85,...o}),lagg=(g,m,x=0,y=0,z=0,till=V)=>{const e=new THREE.Mesh(g,m);e.position.set(x,y,z);till.add(e);return e};
    s.fog=new THREE.Fog(0xccdeeb,30,230);const gk=document.createElement('canvas');gk.width=gk.height=256;const gx=gk.getContext('2d');gx.fillStyle='#7f9f74';gx.fillRect(0,0,256,256);for(let q=0;q<2600;q++){gx.fillStyle=q%2?'rgba(40,70,40,.10)':'rgba(220,235,190,.10)';const a=(q*61.8)%256,b=(q*q*7.13)%256;gx.beginPath();gx.arc(a,b,1+q%5,0,7);gx.fill()}const gt=new THREE.CanvasTexture(gk);gt.colorSpace=THREE.SRGBColorSpace;gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.repeat.set(70,70);gt.anisotropy=8;Q.mark=new THREE.Mesh(new THREE.CircleGeometry(400,64),new THREE.MeshStandardMaterial({map:gt,roughness:1}));Q.mark.rotation.x=-Math.PI/2;s.add(Q.mark);
    Q.jord=new THREE.Mesh(new THREE.SphereGeometry(6.371e6,160,120),new THREE.MeshStandardMaterial({color:0x3f7cab,roughness:.9,fog:false}));Q.jord.position.y=-6.371e6;V.add(Q.jord);new THREE.TextureLoader().load("../ovriga/solsystemet/bilder/2k_earth_daymap.jpg",t=>{t.colorSpace=THREE.SRGBColorSpace;Q.jord.material.map=t;Q.jord.material.color.set(0xffffff);Q.jord.material.needsUpdate=true;Q.jord.rotation.set(-.55,-1.85,0);nu()});
    /* stapeln: tio band, varje band är en tiondel av sedlarna */
    const k=document.createElement("canvas");k.width=64;k.height=640;const x=k.getContext("2d");for(let b=0;b<10;b++){x.fillStyle=b%2?"#a78be0":"#7f5fce";x.fillRect(0,b*64,64,64);for(let y=3;y<64;y+=6){x.fillStyle="rgba(255,255,255,.16)";x.fillRect(0,b*64+y,64,1.6);x.fillStyle="rgba(30,10,80,.2)";x.fillRect(0,b*64+y+2,64,1.6)}}
    const tx=new THREE.CanvasTexture(k);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;const sida=new THREE.MeshStandardMaterial({map:tx,roughness:.8,emissive:0x5a3fb0,emissiveIntensity:.35}),lock=M(0xcdbcf5);
    Q.stapel=new THREE.Mesh(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),[sida,sida,lock,lock,sida,sida]);V.add(Q.stapel);
    Q.ring=new THREE.Mesh(new THREE.TorusGeometry(1,.035,10,60),new THREE.MeshBasicMaterial({color:0xffd86b}));Q.ring.rotation.x=Math.PI/2;s.add(Q.ring);
    /* landmärkena */
    const tl=new THREE.TextureLoader(),sil=(f,hj,bredd,till)=>{const i=new Image();const g=new THREE.Group();till.add(g);i.onload=()=>{const c2=document.createElement("canvas");c2.height=700;c2.width=700*i.width/i.height;const q=c2.getContext("2d");q.drawImage(i,0,0,c2.width,700);q.globalCompositeOperation="source-in";q.fillStyle="#f3f6ff";q.fillRect(0,0,c2.width,700);const t=new THREE.CanvasTexture(c2);t.colorSpace=THREE.SRGBColorSpace;const e=new THREE.Mesh(new THREE.PlaneGeometry(hj*i.width/i.height,hj).translate(0,hj/2,0),new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.4,side:2}));g.add(e);nu()};i.src=f;g.userData.vand=true;return g};
    LM.forEach((o,j)=>{const g=o.g=new THREE.Group();g.position.set(o.x*o.h,0,-o.h*.25);V.add(g)});
    const g=j=>LM[j].g;
    /* mjuk skugga på marken under det som står där */
    const sk=document.createElement("canvas");sk.width=sk.height=128;const sx=sk.getContext("2d"),sg=sx.createRadialGradient(64,64,4,64,64,64);sg.addColorStop(0,"rgba(10,20,15,.55)");sg.addColorStop(1,"rgba(10,20,15,0)");sx.fillStyle=sg;sx.fillRect(0,0,128,128);const st=new THREE.CanvasTexture(sk);
    const skugga=(b,d,till)=>{const e=new THREE.Mesh(new THREE.PlaneGeometry(b,d),new THREE.MeshBasicMaterial({map:st,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));e.rotation.x=-Math.PI/2;e.renderOrder=1;till.add(e);return e};
    skugga(.16,.07,g(0));skugga(.9,.5,g(1));skugga(4.6,2,g(2));skugga(17,13,g(3));skugga(56,56,g(4));skugga(180,180,g(5));Q.sskugga=skugga(1,1,V);lagg(new THREE.BoxGeometry(.075,.16,.009),M(0x20242e,{roughness:.3}),0,.08,0,g(0));lagg(new THREE.PlaneGeometry(.068,.146),new THREE.MeshBasicMaterial({color:0x7fc4ff}),0,.08,.0052,g(0));
    LM[1].v=sil("../gissastorlek/bilder/ph-person.svg",1.3,0,g(1));LM[2].v=sil("../gissastorlek/bilder/ph-giraff.svg",5,0,g(2));
    {const hu=g(3);lagg(new THREE.BoxGeometry(12,8.4,8),M(0xe9cfa3),0,4.2,0,hu);const ta=new THREE.CylinderGeometry(.01,5.4,1.8,4,1);const tk=lagg(ta,M(0x9c4a35),0,9.3,0,hu);tk.rotation.y=Math.PI/4;tk.scale.set(1.65,1,1.12);const fm=M(0x2a3a55,{roughness:.2,emissive:0xffcf7a,emissiveIntensity:.35});for(let v=0;v<3;v++)for(let w=0;w<4;w++)if(!(v===0&&w===1))lagg(new THREE.BoxGeometry(1.4,1.5,.12),fm,-4.3+w*2.85,1.5+v*2.7,4.02,hu);lagg(new THREE.BoxGeometry(1.3,2.2,.14),M(0x6b3524),-1.45,1.1,4.02,hu)}
    for(let q=0;q<9;q++){const e=lagg(new THREE.BoxGeometry(24,18.6,24),M(0xf1f3f6),0,q*21.1+10,0,g(4));e.rotation.y=q*Math.PI/18;const f=lagg(new THREE.BoxGeometry(24.3,14,24.3),M(0x7d97b5,{roughness:.3}),0,q*21.1+10,0,g(4));f.rotation.y=q*Math.PI/18;f.scale.set(1,.86,.8)}
    [[52,150],[45,290],[37,420],[28,530],[19,610],[9,690],[3.4,828]].forEach(([b,y],q,A)=>{const y0=q?A[q-1][1]:0;lagg(new THREE.CylinderGeometry(b*.9,b,y-y0,9),M(0xb9c9dc,{metalness:.35,roughness:.35}),0,(y+y0)/2,0,g(5))});
    const berg=(hj,rad,fro)=>{const n=90,geo=new THREE.PlaneGeometry(rad*2,rad*2,n,n).rotateX(-Math.PI/2),P=geo.attributes.position,C=[];const br=(a,b)=>{let s=0,k=1,f=1;for(let o=0;o<5;o++){s+=k*(1-Math.abs(Math.sin(a*f*3.1+fro+o)*Math.cos(b*f*2.7-fro*1.7+o*2.1)+.35*Math.sin((a+b)*f*4.3+o)));k*=.5;f*=2.05}return s/1.94};let mx=0;const H=[];
      for(let q=0;q<P.count;q++){const a=P.getX(q)/rad,b=P.getZ(q)/rad,d=Math.hypot(a,b),e=Math.max(0,Math.pow(Math.max(0,1-d),1.35)*(.72+.42*br(a,b))+.10*Math.exp(-d*d*90));H.push(e);mx=Math.max(mx,e)}
      for(let q=0;q<P.count;q++){const e=H[q]/mx;P.setY(q,e*hj-hj*.05*(1-Math.min(1,e/mx*8)));const sno=kl((e-.42)*5+Math.sin(q*1.7)*.35,0,1),c0=[.23,.29,.22],c1=[.94,.96,1];C.push(...c0.map((v,w)=>v+(c1[w]-v)*sno))}geo.setAttribute("color",new THREE.Float32BufferAttribute(C,3));geo.computeVertexNormals();return new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true}))};
    g(6).add(berg(2097,2300,1.3));g(7).add(berg(8849,8200,4.1));
    /* lastpallarna */
    const P=Q.pall=new THREE.Group();V.add(P);Q.tra=new THREE.InstancedMesh(new THREE.BoxGeometry(1.2,.14,1).translate(0,.07,0),M(0xa9824f),1e4);Q.sed=new THREE.InstancedMesh(new THREE.BoxGeometry(1.14,1,.94).translate(0,.64,0),M(0x57a878),1e4);Q.tra.frustumCulled=Q.sed.frustumCulled=false;P.add(Q.tra,Q.sed);Q.kub=lagg(new THREE.BoxGeometry(1,1,1).translate(0,.5,0),M(0x57a878),0,0,0,P);
  }
  function pallar(){const{THREE}=T3,d=D[di],n=Math.max(1,Math.floor(d.p)),kol=n===1?1:n<=10?5:Math.ceil(Math.sqrt(n)*1.05),m=new THREE.Matrix4();Q.kub.visible=d.p<1;Q.sed.visible=d.p>=1;Q.tra.visible=d.p>=.1;
    for(let q=0;q<n;q++){m.makeTranslation((q%kol-(kol-1)/2)*1.42,0,-Math.floor(q/kol)*1.25);Q.tra.setMatrixAt(q,m);Q.sed.setMatrixAt(q,m)}Q.tra.count=Q.sed.count=n;Q.tra.instanceMatrix.needsUpdate=Q.sed.instanceMatrix.needsUpdate=true;
    if(d.p===.01){Q.kub.scale.set(.225,.225,.225);Q.kub.position.set(0,0,0)}else{Q.kub.scale.set(.6,.38,.5);Q.kub.position.set(-.28,.14,.22)}const br=kol*1.42;return d.p<=1?{v:2.1,br:1.2,dj:0,bort:0}:{v:Math.max(5.2,br*.98),br,dj:Math.ceil(n/kol)*1.25,bort:1}}
  let pv=null;
  function nu(){if(!raf&&!borta)raf=requestAnimationFrame(bild)}
  const pt={};function etikett(k,t,x,y,kl2){let e=etik[k];if(t===null){if(e)e.hidden=true;return}if(!e){e=etik[k]=document.createElement("span");nl.appendChild(e)}e.hidden=false;if(e.textContent!==t)e.textContent=t;e.className=kl2||"";const w=e.offsetWidth/2+6;e.style.transform=`translate(${kl(x,w,scen.clientWidth-w)}px,${y}px) translate(-50%,-50%)`;return{x:kl(x,w,scen.clientWidth-w),y,w}}
  function bild(t){raf=0;if(borta||!T3)return;const dt=Math.min(.05,(t-sist)/1000||0);sist=t;const{THREE,r,s,c,V}=T3,W=scen.clientWidth,H=scen.clientHeight;if(W<2)return;
    const dpr=Math.min(1.75,devicePixelRatio||1);if(pt.W!==W||pt.H!==H){pt.W=W;pt.H=H;r.setPixelRatio(dpr);r.setSize(W,H,false);c.aspect=W/H;c.updateProjectionMatrix();Q.him.material.uniforms.a.value=W/H}
    const dollar=lage==="dollar",v=vh,k=10/v;V.scale.setScalar(k);Q.him.material.uniforms.v.value=dollar?100:v;Q.jord.visible=v>6e4&&!dollar;Q.mark.visible=!Q.jord.visible;Q.mark.position.y=-.004;
    Q.stapel.visible=!dollar&&h>0&&(lage!=="gissa"||gissat);const min=.018*v,bx=Math.max(.14,min*1.35);Q.sskugga.visible=Q.stapel.visible;Q.sskugga.scale.set(bx*2.1,bx*1.6,1);Q.stapel.scale.set(bx,Math.max(h,1e-6),bx*.066/.14*(bx>.14?1.6:1));Q.ring.visible=lage==="gissa";if(Q.ring.visible){Q.ring.position.y=gv*k;const q=.62;Q.ring.scale.set(q,q,q)}
    Q.pall.visible=dollar;const e=dollar?kl(ev+(pv&&pv.bort?.32:.06),.03,1.2):kl(ev,.015,.8),av2=17.6/Math.min(1,Math.max(.6,W/H/1.22)),mitt=dollar&&pv?new THREE.Vector3(0,10*.25,-Math.min(pv.dj*.38,1e9)*k):new THREE.Vector3(0,4.35,0);
    c.position.set(mitt.x+Math.sin(az)*Math.cos(e)*av2,Math.max(.12,mitt.y+Math.sin(e)*av2-(dollar?0:1.2)),mitt.z+Math.cos(az)*Math.cos(e)*av2);c.lookAt(mitt);c.updateMatrixWorld();{const d=new THREE.Vector3();c.getWorldDirection(d);const f=Math.asin(-d.y)-(Q.jord.visible?Math.acos(Math.min(1,6.371e6/(6.371e6+c.position.y/k))):0);Q.him.material.uniforms.o.value=.5+Math.tan(f)/Math.tan(17*Math.PI/180)/2}
    const topp=!dollar&&(lage!=="gissa"||gissat);const proj=(x,y,z)=>{const q=new THREE.Vector3(x,y,z).multiplyScalar(k).project(c);return[(q.x+1)/2*W,(1-q.y)/2*H,q.z<1]};const ta=[];if(topp){const q=proj(0,h,0);ta.push({x:q[0],y:q[1]-20})}
    LM.forEach((o,j)=>{const syn=o.h<v*1.35&&o.h>v*.028&&!(dollar&&j!==1);o.g.visible=o.h<v*1.3&&!(dollar&&j!==1);if(o.v)o.v.rotation.y=az-(0);const X=dollar?(pv.bort?-(pv.br/2-.2):-1.15):o.x*o.h,Z=dollar?(pv.bort?1.3:.1):-o.h*.25;o.g.position.set(X,0,Z);
      if(!syn&&!(dollar&&j===1&&v<40)){etikett("l"+j,null);return}const[a,b,f]=proj(X,o.h,Z),y=b-16;if(!f||y<12||y>H-10||a<-20||a>W+20){etikett("l"+j,null);return}const q={x:a,y};if(ta.some(z=>Math.abs(z.x-a)<150&&Math.abs(z.y-y)<30)){etikett("l"+j,null);return}ta.push(q);etikett("l"+j,o.n==="du"?"du":`${o.n}, ${fmt(o.h)}`,a,y,o.m?"m":"")});
    if(!dollar&&(lage!=="gissa"||gissat)){const[a,b]=proj(0,h,0);etikett("h",fmt(h),a,kl(b-20,18,H-20),"stor")}else etikett("h",null);
    if(lage==="gissa"){const[a,b]=proj(0,gv,0);etikett("g",gissat?"din gissning":"dra mig",a+(gissat?0:0),kl(b+(gissat&&Math.abs(b-(proj(0,h,0)[1]))<50?34:26),14,H-12),"guld")}else etikett("g",null);
    r.render(s,c);if(av)nu()}
  /* växla mjukt: höjden och kamerans mått ändras i jämn takt på logaritmisk skala */
  function mot(nh,nv,ms,klar){if(av)av();const a=Math.log(Math.max(h,1e-3)),b=Math.log(nh),c0=Math.log(vh),d=Math.log(nv);let f=false;const st=glid(0,1,ms,(t)=>{h=Math.exp(a+(b-a)*t);vh=Math.exp(c0+(d-c0)*t);const o=$("[data-h]");if(o)o.textContent=fmt(h);nu()},()=>{f=true;av=null;h=nh;vh=nv;const o=$("[data-h]");if(o)o.textContent=fmt(h);nu();klar&&klar()});if(!f)av=()=>{st();av=null}}
  const flikar=()=>`<div class="gx-kn">${[["gissa","Gissa"],["kr","Kronor i stapel"],["dollar","Dollar på pallar"]].map(([k,n])=>`<button class="b ${k===lage?"pa":""}" data-l="${k}" aria-pressed="${k===lage}">${n}</button>`).join("")}</div>`;
  const nara=v=>{let b=LM[0];LM.forEach(o=>{if(Math.abs(Math.log(o.h/v))<Math.abs(Math.log(b.h/v)))b=o});const q=v/b.h;return q>1.6?`Högre än: ${b.n}`:q<.62?`Lägre än: ${b.n}`:`Ungefär som: ${b.n}`};
  function panel(){let t=flikar();
    if(lage==="gissa"){const g=G[gi],s=S[g.i];t+=gissat?`<h2>${g.l} blir ${fmt(s.h)}</h2><div class="gx-ruta ${Math.abs(Math.log10(gv/s.h))<.31?"ok":""}">${(()=>{const q=s.h/gv;return Math.abs(Math.log10(q))<.31?`Bra gissat! Du sa ${fmt(gv)}.`:q>1?`Du gissade ${fmt(gv)}. Stapeln blev ${siff(q)} gånger högre.`:`Du gissade ${fmt(gv)}. Stapeln blev bara ${siff(q*100)} procent av det.`})()}</div><div class="gx-t">${s.x}</div><div class="gx-kn ner">${gi<2?`<button class="b vit" data-k="nasta">Gissa på ${G[gi+1].l}</button>`:`<button class="b vit" data-k="om">Gissa igen</button><button class="b" data-k="titta">Se alla summor</button>`}</div>`
      :`<h2>Hur hög blir en stapel med ${g.l}?</h2><div class="gx-t">Alla sedlar är tusenlappar. ${gi?"Tänk på hur hög den förra blev.":"En sedel är en tiondels millimeter tjock."}</div>${reglage("g","Min gissning",-2,5.7,.02,Math.log10(gv),true)}<div class="gx-ruta" data-n></div><div class="gx-kn ner"><button class="b vit" data-k="visa">Stapla sedlarna</button></div>`}
    else if(lage==="kr"){const d=S[i];t+=`${reglage("i","Summa",0,S.length-1,1,i,true)}<h2>${d.l}</h2><div class="gx-stor" data-h>${fmt(d.h)}</div><div class="gx-ruta"><b>${fN(d.n)}</b> sedlar · <b>1 000 kr</b> = <b>${fN(d.n*1e3)} kr</b></div><div class="gx-t"><p>${d.x}</p><p>Att räkna sedlarna tar <b>${hel(d.t)}</b>, med en sedel i sekunden. Med 30 000 kr i månaden tar det <b>${hel(d.lon)}</b> att tjäna ihop dem.</p></div><div class="gx-kalla">En sedel räknas som 0,1 mm tjock. Höga staplar är ritade bredare än de är, annars syns de inte. 100 kilometer sedlar vore i verkligheten tunnare än ett streck.</div>`}
    else{const d=D[di],n=Math.round(d.p*1e6);t+=`${reglage("i","Summa",0,D.length-1,1,di,true)}<h2>${d.l}</h2><div class="gx-ruta"><b>${fN(n)}</b> sedlar · <b>100 dollar</b> = <b>${fN(n*100)} dollar</b></div><div class="gx-t"><p>${d.x}</p><p>Det väger <b>${hel(d.v)}</b> (${d.lb}).</p></div><div class="gx-kalla">En pall rymmer ungefär en miljon sedlar, och en sedel väger ungefär ett gram.</div>`}
    p.classList.toggle("gx-fast",lage!=="gissa");p.innerHTML=t;text()}
  function text(){const o=$("[data-o=g]");if(o){o.textContent=fmt(gv);$("[data-n]").textContent=nara(gv)}const q=$("[data-o=i]");if(q)q.textContent=lage==="kr"?ord(S[i].n*1e3):ord(Math.round(D[di].p*1e8));const r=$("[data-r=i]");if(r)r.setAttribute("aria-valuetext",lage==="kr"?S[i].l:D[di].l)}
  const vyG=()=>Math.max(.45,gv*1.7);
  function visa(ms=900){if(!T3){panel();return}if(lage==="dollar"){pv=pallar();mot(h,pv.v,ms)}else if(lage==="kr")mot(S[i].h,wH(S[i].h*1.32),ms);else if(!gissat)mot(.001,vyG(),ms)}
  function byt(l){lage=l;gissat=false;if(l==="gissa"){gi=0;gv=1}panel();visa()}
  let bygger=0;
  p.onclick=e=>{const b=e.target.closest("button");if(!b)return;const k=b.dataset.k;if(b.dataset.l)return byt(b.dataset.l);
    if(b.dataset.steg){const[r,n]=b.dataset.steg.split(":");if(r==="i"){if(lage==="kr")i=kl(i+ +n,0,S.length-1);else di=kl(di+ +n,0,D.length-1);panel();visa();const f=p.querySelector(`[data-steg="i:${n}"]`);f&&f.focus({preventScroll:true})}else{satt(Math.log10(gv)+ +n*.1)}return}
    if(k==="visa"){gissat=true;h=.001;const s=S[G[gi].i];p.querySelectorAll("button,input").forEach(q=>q.disabled=true);const g=gi;const topp=wH(Math.max(s.h,gv)*1.32);if(T3)mot(s.h,topp,lugn()?1:3200,()=>{if(lage==="gissa"&&g===gi){panel();pling(Math.abs(Math.log10(gv/s.h))<.31)}});else panel();nu()}
    if(k==="nasta"||k==="om"){gi=k==="om"?0:gi+1;gissat=false;gv=k==="om"?1:gv;panel();visa()}if(k==="titta"){i=6;byt("kr")}};
  function satt(l){gv=Math.pow(10,kl(l,-2,5.7));const r=$("[data-r=g]");if(r)r.value=Math.log10(gv);if(av)av();vh=vyG();text();nu()}
  p.oninput=e=>{const k=e.target.dataset.r;if(k==="g")satt(+e.target.value);if(k==="i"){const n=+e.target.value;if(lage==="kr"){if(n===i)return;i=n}else{if(n===di)return;di=n}const f=()=>{const s=lage==="kr"?S[i]:D[di];p.querySelector("h2").textContent=s.l;text()};f();visa(500);clearTimeout(bygger);bygger=setTimeout(()=>{if(borta)return;if(document.activeElement===e.target&&e.target.matches(":active"))return;fyll()},250)}};
  const fyll=()=>{const f=document.activeElement&&document.activeElement.dataset.r;panel();if(f){const r=$(`[data-r=${f}]`);r&&r.focus({preventScroll:true})}};p.onchange=e=>{if(e.target.dataset.r==="i"){clearTimeout(bygger);fyll()}};
  /* dra: i gissningen flyttar man ringen upp och ner, annars tittar man runt */
  let g0=null;GX.dra(cv,(X,Y,typ)=>{if(typ==="ner"){g0={X,Y,az,ev,l:Math.log10(gv)}}else if(typ==="dra"&&g0){if(lage==="gissa"&&!gissat){satt(g0.l+(g0.Y-Y)/scen.clientHeight*4);az=g0.az-(X-g0.X)*.006}else{az=g0.az-(X-g0.X)*.008;ev=kl(g0.ev+(Y-g0.Y)*.005,0,.8)}nu()}else if(typ==="upp")g0=null});
  cv.onkeydown=e=>{const a={ArrowLeft:-.12,ArrowRight:.12}[e.key];if(a){e.preventDefault();az+=a;nu()}};
  const ro=new ResizeObserver(nu);ro.observe(scen);panel();
  import("/lib/three/build/three.module.min.js").then(THREE=>{if(borta)return;bygg(THREE);h=.001;vh=vyG();visa(1);nu()}).catch(e=>{if(borta)return;console.warn(e);T3=null;nl.innerHTML='<span class="ingen">Bilden i 3D kan inte visas här, men siffrorna fungerar.</span>'});
  window.__pengar={S,D,LM,byt,satt(l,n){lage=l;if(l==="kr")i=n;else di=n;panel();visa(1)},get lage(){return lage},get gv(){return gv},gissa:satt,get h(){return h},get rit(){return T3}};
  return()=>{borta=true;cancelAnimationFrame(raf);clearTimeout(bygger);if(av)av();ro.disconnect();if(T3){T3.s.traverse(o=>{o.geometry&&o.geometry.dispose()});T3.r.dispose();T3.r.forceContextLoss()}delete window.__pengar};
};
})();
