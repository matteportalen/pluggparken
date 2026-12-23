/* Filmen Inuti ett svart hål i 3D. Det svarta hålet är strålspårat: ljusets väg räknas ut för varje bildpunkt i den krökta rumtiden
   (Schwarzschild, a = -1,5·h²·r/r⁵, horisontens radie = 1), så gasskivan böjs över hålet och stjärnorna dras ut av sig själva.
   Skivans färg och ljusstyrka tar hänsyn till farten (dopplereffekt) och tyngdkraften. Bilderna på planeterna är Solsystemets. */
import{THREE,TAU,kl,mx,sm,v3,rgb,slump,kurva,brus,GB,yta,SDF,ihop,MAT4,ror,lada,yt,punkter,band,glod,himmel,jorden,motor}from"./bas3d.js?v=2";
let BILD={};
const RYMD=`{float lo=atan(r.z,r.x)/6.2831853+.5,la=acos(clamp(r.y,-1.,1.))/3.14159265;vec3 m=textureLod(uV,vec2(lo,1.-la),0.).rgb;c+=m*m*.62*vec3(1.,.94,.98)+m*.03;c+=(stj(r,70.)*vec3(1.,.93,.84)+stj(r.zxy,120.)*vec3(.75,.86,1.)*.7);}`;
const rymd=()=>himmel(RYMD,{uV:{value:BILD.vinter}});
/* det svarta hålet som bakgrund till en scen. o: {skiva, plats, storlek, karta} */
function hal(M,o={}){const U={uV:{value:BILD.vinter},iP:{value:new THREE.Matrix4()},O:{value:v3()},uT:{value:0},sk:{value:o.skiva==null?1:o.skiva},ut:{value:o.ut||11},K:{value:o.karta||BILD.tom},kS:{value:o.kartS||0},fri:{value:1},ny:{value:0},rm:{value:o.rm==null?1:o.rm}};
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:U,vertexShader:"varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,1.,1.);}",fragmentShader:GB+`varying vec2 u;uniform mat4 iP;uniform vec3 O;uniform sampler2D uV,K;uniform float uT,sk,ut,kS,ny,rm;
  float stj(vec3 p,float k){p*=k;vec3 i=floor(p),f=p-i-.5;float h=h31(i);vec3 o=(vec3(h31(i+3.1),h31(i+5.7),h31(i+9.2))-.5)*.6;return step(.93,h)*smoothstep(.12,.0,length(f-o))*(h-.92)*14.;}
  float mon(float r,float a){vec3 q=vec3(r*3.4,cos(a)*2.6,sin(a)*2.6);return n3(q)*.55+n3(q*vec3(2.7,2.1,2.1)+4.)*.3+n3(q*vec3(6.3,4.3,4.3)+9.)*.15;}
  vec4 skiva(vec3 p,vec3 rd){float r=length(p.xz),a=atan(p.z,p.x),w=2.6/pow(r,1.5),T=9.,f1=fract(uT/T),f2=fract(uT/T+.5),k=abs(f1*2.-1.);float n=mix(mon(r,a-w*(f1-.5)*T),mon(r,a-w*(f2-.5)*T+2.),k);
    float d=smoothstep(2.55,3.3,r)*(1.-smoothstep(ut*.45,ut,r));float v=sqrt(.5/max(r-1.,.6));vec3 td=normalize(vec3(-p.z,0.,p.x));float g=sqrt(max(.05,1.-1.5/r))/(1.+v*dot(td,rd)*.95);
    float I=pow(3.2/r,2.1)*(.28+1.9*n*n)*g*g*g;float te=pow(3./r,.6)*mix(.75,1.25,n)*g;vec3 c=mix(vec3(1.,.21,.035),vec3(1.,.62,.27),smoothstep(.35,.95,te));c=mix(c,vec3(.95,.93,1.),smoothstep(.95,1.75,te));
    float al=clamp(d*(.42+n*.95),0.,.96);return vec4(c*I*3.7*d,al);}
  void main(){vec4 q=iP*vec4(u,.5,1.);vec3 rd=normalize(q.xyz/q.w),p=O,v=rd;float R0=length(p);vec3 c=vec3(0.);float tr=1.;bool kart=false;
    // hoppa rakt fram till där krökningen börjar märkas
    float b=dot(p,v),D=b*b-dot(p,p)+1024.;if(R0>32.){if(D<0.||b>0.){D=-1.;}else p+=v*(-b-sqrt(D));}
    float h2=dot(cross(p,v),cross(p,v));bool inne=false;
    if(!(R0>32.&&D<0.))for(int i=0;i<150;i++){float r2=dot(p,p),r=sqrt(r2);if(r<1.){inne=true;break;}if(r>33.&&dot(p,v)>0.)break;
      float s=r<3.4?.045*r+.012*(r-1.):.105*r;if(abs(p.y)<s*1.2&&r<ut+2.)s=min(s,.09*r);vec3 a=-1.5*h2*p/(r2*r2*r),v1=v+a*s*.5,p1=p+v1*s;float r3=length(p1);vec3 v2=v1-1.5*h2*p1/(r3*r3*r3*r3*r3)*s*.5;
      if(p.y*p1.y<0.){float f=p.y/(p.y-p1.y);vec3 x=mix(p,p1,f);float rr=length(x.xz);if(sk>.01&&rr<ut&&rr>2.5){vec4 e=skiva(x,normalize(v1));c+=tr*e.rgb*sk;tr*=1.-e.a*min(sk,1.);}if(kS>0.&&!kart&&rr<kS&&rr>1.02){kart=true;vec4 e=texture2D(K,x.xz/kS*.5+.5);c+=tr*e.rgb*e.rgb*e.a*1.7;tr*=1.-e.a*.35;}}
      p=p1;v=v2;if(tr<.02)break;}
    if(!inne&&tr>.02){vec3 r=normalize(v),cc=c;c=vec3(0.);${RYMD}c=cc+c*tr*rm;}
    gl_FragColor=vec4(c,1.);}`}));m.frustumCulled=false;m.renderOrder=-9;m.u=U;m.C=v3();m.s=1;const W=new THREE.Matrix4();
  m.uppd=t=>{const k=M.kamera;U.uT.value=t;U.O.value.copy(k.position).sub(m.C).divideScalar(m.s);W.copy(k.matrixWorld);W.setPosition(0,0,0);U.iP.value.multiplyMatrices(W,k.projectionMatrixInverse);};return m;}
/* kamera i riktning, siktar på hålet. hojd = var i bilden hålet hamnar */
const O0=v3();

/* ---------- Himlakroppar ---------- */
const planet=(bild,o={})=>{const U={B:{value:bild},L:{value:v3(1,.4,.7).normalize()},e:{value:o.lys||0},t:{value:0}};const m=new THREE.Mesh(new THREE.SphereGeometry(1,96,64),new THREE.ShaderMaterial({uniforms:U,vertexShader:"varying vec2 w;varying vec3 n,q,o;void main(){w=uv;o=position;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);q=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",fragmentShader:GB+`varying vec2 w;varying vec3 n,q,o;uniform sampler2D B;uniform vec3 L;uniform float e,t;void main(){vec3 N=normalize(n),V=normalize(cameraPosition-q),d=texture2D(B,w).rgb;float f=max(dot(N,V),0.);vec3 c;if(e>.5){float k=fb(o*9.+vec3(0.,t*.12,t*.05)),k2=fb(o*26.-vec3(t*.2));c=mix(vec3(1.,.24,.03),vec3(1.,.72,.26),smoothstep(.25,.75,k*.6+k2*.4+d.r*.25-.1))*(.5+3.4*k*k2)*mix(.3,1.15,sqrt(f))*e;}else{c=d*d*(smoothstep(-.05,.6,dot(N,L))*1.05+.006);c+=d*pow(1.-f,3.)*.15*smoothstep(-.2,.5,dot(N,L));}gl_FragColor=vec4(c,1.);}`}));m.u=U;return m;};

/* ---------- Astronauten: en enda mjuk yta (avståndsfunktion), med visir, ryggsäck och slang ---------- */
function astronaut(){const{kap,lad,klot,mj}=SDF,sp=f=>p=>f([Math.abs(p[0]),p[1],p[2]]);
  const D=[["skal",p=>mj(lad(p,[0,1.28,0],[.25,.29,.16],.13),kap(p,[-.1,.98,0],[.1,.98,0],.165),.1)],["skal",sp(p=>mj(kap(p,[.27,1.47,0],[.42,1.17,.03],.098),kap(p,[.42,1.17,.03],[.43,.88,.13],.083),.05))],["skal",sp(p=>mj(kap(p,[.13,.93,0],[.155,.52,.02],.125),kap(p,[.155,.5,.02],[.16,.16,-.01],.1),.05))],
   ["ring",sp(p=>Math.max(kap(p,[.418,1.14,.035],[.422,1.1,.045],.1),0-1))],["ring",sp(p=>kap(p,[.156,.53,.02],[.157,.49,.02],.116))],["vante",sp(p=>mj(klot(p,[.435,.8,.165],.078),kap(p,[.4,.78,.19],[.37,.73,.22],.03),.05))],["sko",sp(p=>mj(lad(p,[.165,.055,.045],[.085,.055,.155],.05),kap(p,[.16,.1,-.01],[.16,.2,-.01],.105),.05))],
   ["hj",p=>klot(p,[0,1.76,.01],.215)],["ring",p=>kap(p,[0,1.56,0],[0,1.585,0],.17)],["rygg",p=>lad(p,[0,1.32,-.25],[.23,.33,.12],.06)],["rygg",p=>lad(p,[0,1.27,.19],[.12,.085,.045],.02)]];
  const alla=p=>{let m=9,vem=0;D.forEach(([n,f],i)=>{const d=f(p);m=i?mj(m,d,.035):d;});return m;},vem=p=>{let m=9,v="skal";for(const[n,f]of D){const d=f(p);if(d<m-.004){m=d;v=n;}}return v;};
  const F={skal:[.86,.87,.88],ring:[.8,.16,.1],vante:[.4,.42,.46],sko:[.3,.32,.36],hj:[.92,.93,.94],rygg:[.7,.72,.75]};
  const g=yta((x,y,z)=>alla([x,y,z]),[-.62,-.05,-.45,.62,2.03,.36],150,(x,y,z)=>{const v=vem([x,y,z]);if(v==="skal"&&Math.abs(x)>.3&&y>1.28&&y<1.33)return[.12,.32,.75];return F[v];});
  const U={st:{value:1},smal:{value:1},n:{value:1},gap:{value:0},holo:{value:0},t:{value:0}};
  /* sträckning runt mitten (y=1), delad i n bitar med glipor */
  const dra=`{float y=(pos.y+.02)/2.02,i=min(floor(y*n),n-1.);float k=(y*2.02-1.)*st+(i-(n-1.)*.5)*gap;pos=vec3(pos.x*smal,k+1.,pos.z*smal);}`;
  const ytm=yt({vertexColors:true,roughness:.62,uni:U,vert:dra+"yB=(position.y+.02)/2.02;yP=position;",fore:"varying float yB;varying vec3 yP;",farg:`float i=floor(yB*n),j=abs(fract(yB*n)-.5)*2.;float ka=n>1.5?smoothstep(1.-.022*n,1.,j):0.;h=(n3(yP*vec3(9.,26.,9.))*.5+n3(yP*vec3(22.,60.,22.))*.25)*.0045;float sm_=fb(yP*7.);c*=.82+.3*sm_;ru=.55+.3*sm_;c=mix(c,c*vec3(.35,.6,.9)*.5,holo);gl=vec3(.25,.75,1.)*holo*(.10+.35*pow(1.-abs(normalize(vNormal).z),2.)+.12*step(.5,fract(yP.y*34.-t*1.6)))+vec3(1.,.55,.2)*ka*3.;`});
  const m=new THREE.Mesh(g,ytm);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;
  // visiret
  const vg=new THREE.SphereGeometry(.19,48,32,Math.PI*.5-1.02,2.04,.98,1.12);const vis=new THREE.Mesh(vg,yt({color:0xffb84a,metalness:1,roughness:.09,envMapIntensity:1.6,uni:U,vert:"pos=pos*vec3(1.05,1.,1.17)+vec3(0.,1.765,.015);"+dra+"yB=(pos.y+.02)/2.02;",fore:"varying float yB;",farg:"c*=mix(1.,.6,holo);"}));vis.frustumCulled=false;const G=new THREE.Group();G.add(m,vis);G.u=U;return G;}

/* ---------- Scenerna ---------- */
const BYGG=[
/* 0 inledning: kameran glider in mot hålet */
async M=>{const S=new THREE.Scene(),h=hal(M);S.add(h);const d=kurva([0,27],[8,15.5]),e=kurva([0,17],[8,7]);
  return{S,d:7,svall:.95,upp(t){M.kam(O0,-28+t*3.4,e(t),d(t),{fov:42,bredd:1.3,roll:-9});h.uppd(t+20);}};},
/* 1 flykthastighet: tre kast från jorden */
async M=>{const S=new THREE.Scene(),J=jorden(BILD);S.add(rymd(),J);const st=M.solGlod=glod([1,.85,.6],3.2,2.2);J.rotation.set(.62,2.92,0);J.u.L.value.set(-.85,.42,.42).normalize();
  const topp=v3(0,1,0),B=[];const boll=()=>{const g=glod([1,.9,.7],.03,5);S.add(g);return g;};
  /* banor i jordradier: litet hopp, ellips upp till ca 1 600 km, och en som aldrig vänder */
  const bana=(vin,hojd,sida,ut)=>{const P=[];for(let i=0;i<=120;i++){const u=i/120;let a,r;if(ut){r=1.004+3.6*Math.pow(u,1.45);a=sida*(.03+.52*(1-Math.exp(-u*2.2)));}else{r=1.004+hojd*4*u*(1-u);a=sida*(.02+vin*u);}P.push(v3(Math.sin(a)*r,Math.cos(a)*r,.02+.05*Math.abs(sida)*u));}return P;};
  const D=[[.8,3.2,bana(.05,.028,-1),[.45,.85,1]],[6.5,4.8,bana(.62,.25,-1),[1,.82,.35]],[13,5.6,bana(0,0,1,true),[1,.45,.22]]].map(([t0,dur,P,f])=>{const b=band(P,.006,f,{svans:3});b.u.fram.value=0;S.add(b);const g=boll();return{t0,dur,P,b,g};});
  const dist=kurva([0,2.2],[6,2.35],[9,3.1],[13,3.3],[17,6.4],[21,7.2]),el=kurva([0,13],[13,16],[21,14]),my=kurva([0,1.12],[6,1.1],[10,1.12],[13.5,1.15],[18,1.5],[21,1.55]);
  return{S,d:21,svall:.9,upp(t){J.klot.rotation.y=t*.006;J.u.rot.value=t*.0009;M.kam(v3(mx(-.12,.15,sm(12,17,t)),my(t),0),10+t*.8,el(t),dist(t),{fov:36,bredd:.85});
    D.forEach((q,i)=>{const u=kl((t-q.t0)/q.dur),s=i<2?u:u;q.b.u.fram.value=s;q.b.visible=t>q.t0;const j=s*120,a=q.P[Math.floor(j)],c=q.P[Math.min(120,Math.floor(j)+1)];q.g.position.lerpVectors(a,c,j%1);q.g.visible=t>q.t0&&(i===2||u<1);q.g.u.s.value=.022*Math.sqrt(dist(t)/2.3)*(i===2?1.3:1);});
    M.pkt.b1=D[0].P[60];M.pkt.b2=D[1].P[60];M.pkt.b3=D[2].g.position;M.pkt.jord=v3(-.5,.86,.1);}};},
/* 2 mer tyngdkraft: från månen till ett svart hål */
async M=>{const S=new THREE.Scene(),h=hal(M,{skiva:1}),r=rymd();S.add(r);h.visible=false;S.add(h);const K=[],X=[0,3.6,8.6,17,26,30.5,42],R=[.62,1.1,2.1,3.4,.42,.2,1];
  const L=v3(-.7,.45,.75).normalize();const ma=planet(BILD.mane);const jo=jorden(BILD);jo.u.L.value.copy(L);const ju=planet(BILD.jupiter),so=planet(BILD.sol,{lys:1});[ma,ju].forEach(q=>q.u.L.value.copy(L));K.push(ma,jo,ju,so);
  const vd=new THREE.Mesh(new THREE.SphereGeometry(1,64,48),new THREE.ShaderMaterial({uniforms:{t:{value:0},f:{value:rgb(.75,.86,1)}},vertexShader:"varying vec3 n,q,o;void main(){o=position;n=normalize(mat3(modelMatrix)*normal);vec4 p=modelMatrix*vec4(position,1.);q=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",fragmentShader:GB+"varying vec3 n,q,o;uniform vec3 f;uniform float t;void main(){float k=max(dot(normalize(n),normalize(cameraPosition-q)),0.);gl_FragColor=vec4(f*(.35+1.1*sqrt(k))*(.45+1.1*fb(o*7.+t*.1)),1.);}"}));
  const ns=vd.clone();ns.material=vd.material.clone();ns.material.uniforms.f.value=rgb(.55,.75,1);K.push(vd,ns);K.forEach((q,i)=>{q.position.set(X[i],0,0);q.scale.setScalar(R[i]);S.add(q);});
  const gs=glod([1,.42,.1],8.4,.4);gs.position.set(X[3],0,-.5);const gv=glod([.5,.7,1],1.5,.7);gv.position.set(X[4],0,0);const gn=glod([.35,.6,1],1.3,1.1);gn.position.set(X[5],0,0);S.add(gs,gv,gn);
  // neutronstjärnans strålar och magnetfält
  const NS=new THREE.Group();NS.position.set(X[5],0,0);for(const s of[-1,1]){const k=new THREE.Mesh(new THREE.ConeGeometry(.42,5,40,1,true),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:2,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,vertexShader:"varying vec2 w;varying vec3 n,q;void main(){w=uv;n=normalize(mat3(modelViewMatrix)*normal);vec4 p=modelViewMatrix*vec4(position,1.);q=p.xyz;gl_Position=projectionMatrix*p;}",fragmentShader:"varying vec2 w;varying vec3 n,q;void main(){float f=abs(dot(normalize(n),normalize(q)));gl_FragColor=vec4(vec3(.35,.62,1.)*pow(w.y,2.4)*pow(f,1.6)*1.8,0.);}"}));k.position.y=s*2.6;k.rotation.z=s>0?Math.PI:0;NS.add(k);}
  for(let i=0;i<9;i++)for(const l of[.55,.95]){const P=[];for(let j=0;j<=40;j++){const a=.32+(Math.PI-.64)*j/40,rr=l*Math.sin(a)**2+.02;P.push(v3(Math.sin(a)*rr*Math.cos(i/9*TAU),Math.cos(a)*rr,Math.sin(a)*rr*Math.sin(i/9*TAU)));}const b=band(P,.007,[.3,.55,1],{svans:.2,huvud:0});b.u.st.value=.55;NS.add(b);}NS.rotation.z=.5;const NG=new THREE.Group();NG.position.copy(NS.position);NS.position.set(0,0,0);NG.add(NS);S.add(NG);
  const TI=[1,3.45,5.9,8.35,10.8,13.25,15.7],kx=kurva([0,X[0]-.3],[2.2,X[0]+.2],[4,X[1]],[5,X[1]+.4],[6.7,X[2]],[7.6,X[2]+.6],[9.3,X[3]],[10.1,X[3]+.5],[11.6,X[4]],[12.5,X[4]+.1],[14,X[5]],[15.6,X[5]]),kd=kurva([0,2.7],[2.2,3],[4,5],[5,5.2],[6.7,9.2],[7.6,9.6],[9.3,15],[10.1,14],[11.6,3.3],[12.5,3],[14,3.1],[15.6,2.1]);
  return{S,d:25,svall:.95,upp(t){const b=t>15.7;h.visible=b;r.visible=!b;K.forEach(q=>q.visible=!b);gs.visible=gv.visible=gn.visible=NG.visible=!b;so.u.t.value=t;vd.material.uniforms.t.value=t;ma.rotation.y=2+t*.05;jo.rotation.set(.35,1.6+t*.07,0);ju.rotation.set(.05,t*.12,0);NG.rotation.y=t*3.2;
    if(!b){M.kam(v3(kx(t),kd(t)*.045,0),18+Math.sin(t*.3)*5,5,kd(t)*1.22,{fov:36,bredd:1.05});}else{const u=t-15.7;M.kam(O0,-40+u*3,mx(24,9,sm(0,9,u)),mx(60,17,1-Math.pow(1-kl(u/7),3)),{fov:40,bredd:1.3,roll:-6});h.uppd(t);}
    M.pkt.namn=b?null:v3(X[Math.min(5,TI.filter(q=>t>=q-.3).length-1<0?0:TI.filter(q=>t>=q-.3).length-1)],0,0);},ton:t=>sm(0,.6,t)*(1-sm(24.55,25,t))*(1-sm(15.45,15.7,t)*(1-sm(15.7,16.2,t)))};},
/* 3 händelsehorisonten: en lampa närmar sig hålet och skickar ljus åt alla håll. Ljusets vägar är uträknade */
async M=>{const S=new THREE.Scene(),N=1024,C=document.createElement("canvas");C.width=C.height=N;const c=C.getContext("2d"),T=new THREE.CanvasTexture(C);T.colorSpace=THREE.NoColorSpace;T.flipY=false;T.generateMipmaps=false;T.minFilter=THREE.LinearFilter;const KS=13,h=hal(M,{skiva:0,karta:T,kartS:KS,rm:.75});S.add(h);
  const px=v=>(v/KS*.5+.5)*N;
  const stral=(x,y,a)=>{let vx=Math.cos(a),vy=Math.sin(a);const H=(x*vy-y*vx)**2,P=[[x,y]];for(let i=0;i<260;i++){const r=Math.hypot(x,y);if(r<1.03)return{P,in:true};if(r>12.4&&i>3)break;const s=.03*r,k=-1.5*H/r**5;vx+=k*x*s*.5;vy+=k*y*s*.5;x+=vx*s;y+=vy*s;const r2=Math.hypot(x,y),k2=-1.5*H/r2**5;vx+=k2*x*s*.5;vy+=k2*y*s*.5;P.push([x,y]);}return{P,in:false};};
  const LR=kurva([0,7.5],[4.5,7.2],[8,4.4],[12,2.2],[15,1.35],[18,1.06],[20,1.03]);
  return{S,d:20,svall:.8,upp(t){const r=LR(t),A=-.5+t*.045,lx=Math.cos(A)*r,ly=Math.sin(A)*r;c.globalCompositeOperation="source-over";c.fillStyle="#000";c.fillRect(0,0,N,N);c.clearRect(0,0,N,N);
    // rumtidens rutnät som sjunker inåt
    c.strokeStyle="rgba(70,110,190,.34)";c.lineWidth=1.3;for(let i=1;i<=9;i++){c.beginPath();c.arc(N/2,N/2,px(1+i*1.25)-N/2,0,TAU);c.stroke();}for(let i=0;i<24;i++){const a=i/24*TAU;c.beginPath();c.moveTo(px(Math.cos(a)*1.05),px(Math.sin(a)*1.05));c.lineTo(px(Math.cos(a)*12.3),px(Math.sin(a)*12.3));c.stroke();}
    const st=sm(1.2,3,t);if(st>0){c.lineCap="round";const n=32;let inn=0;for(let i=0;i<n;i++){const q=stral(lx,ly,A+(i+.5)/n*TAU);if(q.in)inn++;const m=q.P.length,f=Math.min(m,Math.floor(m*st)),L=q.in?"255,120,60":"110,200,255";c.strokeStyle=`rgba(${L},.62)`;c.lineWidth=3;c.beginPath();for(let j=0;j<f;j+=2)j?c.lineTo(px(q.P[j][0]),px(q.P[j][1])):c.moveTo(px(q.P[0][0]),px(q.P[0][1]));c.stroke();
        c.fillStyle=`rgba(255,250,240,.95)`;for(let z=0;z<3;z++){const j=Math.floor(((t*.33+z/3)%1)*m);if(j<f){c.beginPath();c.arc(px(q.P[j][0]),px(q.P[j][1]),4.2,0,TAU);c.fill();}}}this.inn=inn/n;
      c.fillStyle="#fff";c.beginPath();c.arc(px(lx),px(ly),9,0,TAU);c.fill();}
    T.needsUpdate=true;M.inn=this.inn||0;M.kam(O0,14+t*1.1,mx(34,52,sm(3,12,t)),mx(19,mx(15.5,10.5,sm(9,16,t)),sm(0,7,t)),{fov:40,bredd:1.05});h.uppd(t);const e=1+.62/Math.max(1,r);M.pkt.lampa=v3(lx*e,0,ly*e);const kk=v3().setFromMatrixColumn(M.kamera.matrixWorld,0),uu=v3().setFromMatrixColumn(M.kamera.matrixWorld,1);M.pkt.hor=kk.multiplyScalar(-1.55).addScaledVector(uu,1.45);}};},
/* 4 ingen dammsugare: solen blir ett svart hål och jorden fortsätter i sin bana */
async M=>{const S=new THREE.Scene(),h=hal(M,{skiva:0,rm:1,ut:5.5});S.add(h);const so=planet(BILD.sol,{lys:1}),J=jorden(BILD),g1=glod([1,.55,.18],10,.75),g2=glod([1,.93,.8],2.6,0);S.add(so,J,g1,g2);const RB=13;
  const bn=[];for(let i=0;i<=200;i++){const a=i/200*TAU;bn.push(v3(Math.cos(a)*RB,0,Math.sin(a)*RB));}const ring=band(bn,.03,[.35,.65,1],{svans:0,huvud:0});ring.u.st.value=.8;S.add(ring);
  const D=punkter(260),r=slump(4),q=[...Array(260)].map(()=>[r.u(0,TAU),r.u(-1,1),r.u(.4,1)]);S.add(D);const dm=kurva([0,30],[4.5,27],[7.5,11],[11,6],[14,22],[17,21],[21,10]);
  const mal=v3();return{S,d:21,svall:1,upp(t){const c=sm(5.6,8.2,t),kv=1-c;const A=.55+t*.085;const jp=v3(Math.cos(A)*RB,0,Math.sin(A)*RB);so.visible=g1.visible=c<1;so.u.t.value=t;const sr=mx(3,.06,c**1.6);so.scale.setScalar(sr);so.rotation.y=t*.05;g1.u.s.value=sr*3.4+.4;g1.u.a.value=.75+3*c*kv;g2.u.a.value=Math.exp(-(((t-8.2)/.42)**2))*14;g2.u.s.value=1+kl(t-7.8,0,3)*3.5;
    J.position.copy(jp);J.scale.setScalar(.95);J.rotation.set(.4,t*.5,0);J.u.L.value.copy(jp).multiplyScalar(-1).normalize();J.u.lj.value=mx(1,.17,sm(7.6,8.8,t));
    // solens ytlager dras ihop
    q.forEach(([a,y,s],i)=>{const k=c>0&&c<1?1:0,rr=mx(5.2,.1,kl(c*1.25-s*.2)),z=Math.sqrt(1-y*y);D.satt(i,Math.cos(a+c*3)*z*rr,y*rr,Math.sin(a+c*3)*z*rr,.12,1,.6,.25,k*2*sm(0,.2,c)*sm(1,.8,c));});D.klar();
    const f=sm(12.4,18,t);mal.copy(jp).multiplyScalar(f*.86);M.kam(mal,mx(20,A*-57.3+90+38,f),mx(27,13,f),dm(t),{fov:38,bredd:mx(1.1,.95,f)});h.s=Math.max(.0001,mx(mx(.02,.5,sm(7.9,8.6,t)),.2,sm(12.2,15,t)));h.u.sk.value=.42*sm(8.3,9.6,t);h.u.rm.value=mx(1,3,sm(8,9.4,t));h.uppd(t);M.pkt.sol=v3(0,-Math.max(.9,sr*1.05),0);M.pkt.jord=jp.clone().add(v3(0,1.05,0));}};},
/* 5 sista stabila banan: banorna ligger i samma krökta bild som hålet */
async M=>{const S=new THREE.Scene(),N=1024,C=document.createElement("canvas");C.width=C.height=N;const c=C.getContext("2d"),T=new THREE.CanvasTexture(C);T.colorSpace=THREE.NoColorSpace;T.flipY=false;T.generateMipmaps=false;T.minFilter=THREE.LinearFilter;const KS=11,h=hal(M,{skiva:0,karta:T,kartS:KS,rm:1.8});S.add(h);const px=v=>(v/KS*.5+.5)*N;
  /* en fallande bana innanför 3: r(t) ur rörelseekvationen, spelad om och om */
  const FALL=[];{let r=2.96,vr=-.004,ph=0;const L=Math.sqrt(3)*1.0;for(let i=0;i<6000&&r>1.02;i++){const dt=.03,a=-.5/r**2+L*L/r**3-1.5*L*L/r**4;vr+=a*dt;r+=vr*dt;ph+=L/r**2*dt;if(i%4===0)FALL.push([r,ph]);}}
  const klot=(r,a,f,s)=>{const L=.95;for(let j=46;j>=0;j--){const b=a-j/46*L;c.strokeStyle=`rgba(${f},${(1-j/46)**2*.75})`;c.lineWidth=s*.62*(1-j/60);c.beginPath();c.arc(N/2,N/2,px(r)-N/2,b-L/44,b+.004);c.stroke();}const X=px(Math.cos(a)*r),Y=px(Math.sin(a)*r),g=c.createRadialGradient(X,Y,0,X,Y,s*1.9);g.addColorStop(0,"#fff");g.addColorStop(.3,`rgba(${f},1)`);g.addColorStop(1,`rgba(${f},0)`);c.fillStyle=g;c.beginPath();c.arc(X,Y,s*1.9,0,TAU);c.fill();};
  const prick=(m,a)=>{const e=m+1-.35/m;return v3(Math.cos(a)*e,0,Math.sin(a)*e);};
  return{S,d:21,svall:.8,upp(t){c.clearRect(0,0,N,N);c.lineCap="butt";for(const[m,a]of[[8.6,.32],[6,.36]]){c.strokeStyle=`rgba(110,180,255,${a})`;c.lineWidth=2;c.beginPath();c.arc(N/2,N/2,px(m)-N/2,0,TAU);c.stroke();}
    klot(8.6,1+t*.42,"120,210,255",11);klot(6,3.4+t*.72,"150,235,255",11);const f=sm(6.6,8.6,t);if(f>0){c.fillStyle=`rgba(255,70,30,${.075*f})`;c.beginPath();c.arc(N/2,N/2,px(3)-N/2,0,TAU);c.fill();c.strokeStyle=`rgba(255,214,90,${f})`;c.lineWidth=5;c.setLineDash([16,10]);c.beginPath();c.arc(N/2,N/2,px(3)-N/2,0,TAU*f);c.stroke();c.setLineDash([]);}
    if(t>13){const n=FALL.length,D=4.4,u=((t-13)%D)/D,i=Math.min(n-1,Math.floor(Math.pow(u,.62)*n)),v=Math.floor((t-13)/D)*1.9+1;c.lineCap="round";for(let j=Math.max(1,i-150);j<=i;j++){const[a,b]=FALL[j-1],[d,e]=FALL[j];c.strokeStyle=`rgba(255,130,60,${(1-(i-j)/150)**1.5*.9})`;c.lineWidth=8;c.beginPath();c.moveTo(px(Math.cos(b+v)*a),px(Math.sin(b+v)*a));c.lineTo(px(Math.cos(e+v)*d),px(Math.sin(e+v)*d));c.stroke();}const[r,b]=FALL[i],X=px(Math.cos(b+v)*r),Y=px(Math.sin(b+v)*r);c.fillStyle="#fff";c.beginPath();c.arc(X,Y,10,0,TAU);c.fill();}
    T.needsUpdate=true;M.kam(O0,-20+t*2,mx(30,58,sm(1,9,t)),mx(24,mx(19,13.5,sm(12,17,t)),sm(0,6,t)),{fov:40,bredd:1.0});h.uppd(t);const R=(m,g)=>{const a=(90-(-20+t*2)+g)*Math.PI/180;return prick(m,a);};M.pkt.stabil=R(8.6,-140);M.pkt.sista=R(3,-52);}};},
/* 6 tidvattenkrafter: astronauten på jorden, sedan nära hålet */
async M=>{const S=new THREE.Scene(),h=hal(M,{skiva:1,ut:12});S.add(h);const A=astronaut();S.add(A);
  const HI={sol:{value:v3(-.75,.16,-.65).normalize()}},hj=himmel("float y=max(r.y,0.);float s=max(dot(r,sol),0.);c=mix(vec3(.93,.5,.26),vec3(.12,.26,.58),pow(y,.42))*(.5+.35*s);c+=vec3(1.,.55,.22)*(pow(s,7.)*.75+pow(s,300.)*9.);float m=fb(vec3(r.xz/(y+.13)*1.1,3.));c=mix(c,vec3(1.,.66,.46)*(.55+.8*s),smoothstep(.5,.8,m)*smoothstep(.02,.2,y)*.7);if(r.y<0.)c=vec3(.10,.09,.08);",HI);S.add(hj);
  const EJ=M.miljo(himmel("float y=r.y;c=mix(vec3(.8,.45,.25),vec3(.2,.35,.7),smoothstep(-.1,.7,y));if(y<0.)c=vec3(.12,.1,.08);float s=max(dot(r,normalize(vec3(-.75,.16,-.65))),0.);c+=vec3(1.,.6,.3)*pow(s,40.)*14.;")),EH=M.miljo(himmel("c=vec3(.012,.018,.04);float s=max(-r.y,0.);c+=vec3(1.,.45,.13)*pow(s,3.)*2.4;c+=vec3(.5,.6,.9)*pow(max(dot(r,normalize(vec3(.6,.7,.5))),0.),30.)*5.;"));
  const mk=new THREE.Mesh(new THREE.CircleGeometry(60,64),yt({color:0x6a7a4a,roughness:1,farg:"float a=fb(vW*vec3(1.4,1.,1.4)),b=n3(vW*vec3(38.,1.,16.)),d=length(vW.xz);c=mix(vec3(.10,.15,.045),vec3(.23,.24,.075),a)*(.55+.9*b);h=b*.02+a*.05;c=mix(c,vec3(.5,.36,.26)*.7,smoothstep(12.,58.,d));"}));mk.rotation.x=-Math.PI/2;mk.receiveShadow=true;S.add(mk);
  const berg=new THREE.Mesh((()=>{const g=new THREE.PlaneGeometry(150,14,240,14),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i)/14+.5;a.setY(i,y*(3+9*Math.abs(brus(x*.07,1.3)-.35)+2*brus(x*.4,5)));}g.computeVertexNormals();return g;})(),new THREE.MeshBasicMaterial({color:rgb(.13,.10,.13)}));berg.position.set(0,-.3,-55);S.add(berg);
  const s1=M.sol(S,[-.75,.42,-.2],[1,.72,.48],3.6,3.2),s2=M.sol(S,[.5,.3,1],[.55,.68,1],.9),s3=M.sol(S,[0,-1,.35],[1,.5,.18],0),s4=M.sol(S,[.6,.6,.7],[.6,.75,1],0);
  const pil=f=>{const m=new THREE.MeshBasicMaterial({color:rgb(...f)}),g=new THREE.Group(),a=new THREE.Mesh(ror(.016,.016,1,16),m),b=new THREE.Mesh(new THREE.ConeGeometry(.05,.13,24),m);g.add(a,b);g.L=l=>{a.scale.y=l;a.position.y=-l/2;b.position.y=-l-.04;b.rotation.z=Math.PI;};S.add(g);return g;},p1=pil([2.2,1.5,.35]),p2=pil([2.4,.62,.2]);
  const D=punkter(500),r=slump(8),q=[...Array(500)].map(()=>[r.u(-1.4,1.4),r.u(-3,3),r.u(-1,1),r.u(.2,1),r()]);S.add(D);
  return{S,d:28,svall:.9,ton:t=>sm(0,.6,t)*(1-sm(27.55,28,t))*(1-sm(11.5,11.95,t)*(1-sm(12.05,12.7,t))),upp(t){const n=t>12,u=t-12;mk.visible=hj.visible=berg.visible=!n;h.visible=n;S.environment=n?EH:EJ;s1.intensity=n?0:3.6;s2.intensity=n?.0:.9;s3.intensity=n?3.4:0;s4.intensity=n?1.5:0;const U=A.u;U.t.value=t;
    if(!n){U.st.value=U.smal.value=U.n.value=1;U.gap.value=0;U.holo.value=0;A.rotation.set(0,-.35,0);A.position.set(0,0,0);D.visible=false;const v=sm(1,2.2,t)*(1-sm(11,11.6,t));p1.visible=p2.visible=v>.02;p1.position.set(.66,1.86,.05);p2.position.set(.66,.42,.05);p1.L(.34*v+.001);p2.L(.36*v+.001);M.kam(v3(.12,1.05,0),mx(-24,14,sm(0,12,t)),mx(3,6,sm(0,12,t)),mx(4.9,4.4,sm(0,12,t)),{fov:36,bredd:.85,minEl:1});M.pkt.hu=v3(.66,1.7,.05);M.pkt.fo=v3(.66,.2,.05);M.pkt.fj=null;return;}
    const e=sm(1.5,7.5,u),d=u<7.5?0:Math.min(4,(u-7.5)/1.6),N=[1,2,4,8,16][Math.min(4,Math.floor(d+.999))];U.st.value=1+e*1.15+sm(8,15,u)*.25;U.smal.value=1-e*.3-sm(8,15,u)*.12;U.n.value=N;const fr=d-Math.floor(d-.0001);U.gap.value=N>1?.26/Math.sqrt(N)*sm(0,.5,fr<=0?1:fr):0;U.holo.value=sm(5.6,7.6,u);
    A.position.set(0,-1,0);A.rotation.set(.12*Math.sin(u*.5),-.5+u*.05,.05*Math.sin(u*.7));const H=U.st.value*1.01+(N-1)*.5*U.gap.value;const v=sm(.8,2,u);p1.visible=p2.visible=v>.02;p1.position.set(.72,H-.12,0);p2.position.set(.72,-H+.3,0);p1.L(.22*v+.001);p2.L((.24+sm(1,6,u)*.75)*v+.001);
    h.C.set(0,-9.5+sm(0,16,u)*2.2,-13);h.s=1.15;D.visible=true;q.forEach(([a,b,c,s,z],i)=>{const y=3.4-((b+3+u*s*(1.2+z*2.4))%8),k=1-.35*sm(2,-4,y);D.satt(i,a*k*1.3,y,c*k,.018+z*.02,1,.6+z*.3,.3+z*.5,.7*sm(0,1.5,u)*sm(-4.5,-2,y));});D.klar();
    M.kam(v3(.1,mx(-.45,.1,sm(1,7,u)),0),mx(-20,22,sm(0,16,u)),mx(9,4,sm(0,16,u)),kurva([0,6.6],[1.5,6.8],[7.5,10.6],[16,14.5])(u),{fov:42,bredd:.8});h.uppd(t);M.pkt.hu=v3(.72,H-.2,0);M.pkt.fo=v3(.72,-H-.1,0);}};},
/* 7 spagettifiering: astronauten dras ut till en lysande tråd som faller in, sedan genom horisonten */
async M=>{const S=new THREE.Scene(),h=hal(M,{skiva:.55,ut:9});S.add(h);
  /* tråden: en spiral in mot horisonten, tunnare och tunnare */
  const P=[];for(let i=0;i<=360;i++){const u=i/360,r=6.3*Math.pow(1-u,1.35)+1.02,a=2.2+u*2.3+2.4*Math.pow(u,5);P.push(v3(Math.cos(a)*r,(1-u)**2*1.5+.02,Math.sin(a)*r));}
  const T=[[.16,[.15,.42,.9],.35],[.06,[.35,.8,1.2],1],[.018,[1.2,1.3,1.4],1.6]].map(([b,f,s])=>{const q=band(P,b,f,{svans:1.2,huvud:1});q.u.st.value=s;S.add(q);return q;});
  const D=punkter(700),r=slump(11),q=[...Array(700)].map(()=>[r(),r.n()*.5,r.n()*.5,r()]);S.add(D);const A=astronaut();S.add(A);A.scale.setScalar(.62);S.environment=M.miljo(himmel("c=vec3(.03,.045,.09);c+=vec3(1.,.5,.2)*pow(max(-r.x*.6-r.z*.6,0.),4.)*3.;c+=vec3(.6,.75,1.)*pow(max(dot(r,normalize(vec3(.5,.8,.3))),0.),20.)*4.;"));M.sol(S,[.5,.8,.5],[.8,.88,1],2);
  const dk=kurva([0,15.5],[7,14.5],[14,10.5],[20,6],[21.5,3.6],[23,1.6],[24.2,1.02]);
  return{S,d:28,svall:1,ton:t=>sm(0,.6,t)*(1-sm(27.5,28,t))*(1-.35*sm(22,24.4,t)),upp(t){const f=.06+.94*Math.pow(kl((t-1.5)/15),.8),fr=t<16.5?f:1;T.forEach((b,i)=>{b.u.fram.value=fr;b.u.st.value=[.35,1,1.6][i]*sm(3,6,t)*(1-sm(20.5,22,t));});
    const i0=Math.min(359,Math.floor(fr*360)),w=1-sm(4,8.5,t),pu=P[Math.min(358,Math.floor(12+t*3))],ne=P[Math.min(359,Math.floor(12+t*3)+4)];A.visible=w>.01;A.position.copy(pu);A.quaternion.setFromUnitVectors(v3(0,-1,0),ne.clone().sub(pu).normalize());A.u.st.value=1+sm(1,8,t)*3.2;A.u.smal.value=mx(1,.12,sm(1.5,8.5,t));A.u.holo.value=sm(.5,4,t);A.u.t.value=t;A.scale.setScalar(.8*mx(1,.75,1-w));A.children[1].visible=t<4;
    q.forEach(([a,x,y,s],i)=>{const u=((a+t*.045*(1+s))%1)*fr,p=P[Math.floor(u*360)],k=(1-u)**1.5*.55+.02;D.satt(i,p.x+x*k,p.y+y*k*.6,p.z+(x-y)*k*.5,.03+.03*s,.5+s*.5,.85,1.2,sm(3,6,t)*.9*(1-sm(20.5,22,t)));});D.klar();
    const d=dk(t);M.kam(v3(0,.25*sm(20,14,t),0),30+t*4.2,mx(20,12,sm(0,20,t)),Math.max(1.02,d),{fov:mx(42,70,sm(19,23,t)),bredd:1.05,near:.01,roll:-5});h.u.sk.value=mx(.75,.35,sm(15,21,t));h.uppd(t+9);M.pkt.trad=P[Math.min(359,Math.floor(fr*250))];}};}
];
export async function start(canvas,ROOT,vy){const B=ROOT+"../ovriga/solsystemet/bilder/";let M0=null;
  const ladda=async M=>{if(M0)return;M0=M;const[v,d,n,m,ma,j,s]=await Promise.all(["2k_stars_milky_way","2k_earth_daymap","2k_earth_nightmap","2k_earth_clouds","2k_moon","2k_jupiter","2k_sun"].map(f=>M.bild(B+f+".jpg",false)));const tom=new THREE.DataTexture(new Uint8Array(4),1,1);tom.needsUpdate=true;BILD={vinter:v,dag:d,natt:n,moln:m,mane:ma,jupiter:j,sol:s,tom};v.generateMipmaps=false;v.minFilter=THREE.LinearFilter;v.needsUpdate=true;};
  return motor(canvas,vy,BYGG.map(f=>async M=>{await ladda(M);return f(M);}),{kvalitet:.85});}
