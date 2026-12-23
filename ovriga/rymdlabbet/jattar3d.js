/* Jättarna i rymden: grafiken (three.js, egna shaders). Logiken ligger i jattar.js, som säger var allt ska stå.
   Varje himlakropp är en platta där skuggaren räknar ut klotet, så att radien kan vara allt från 1 till 100 000 bildpunkter:
   - stjärnor: bubblande yta av tredimensionellt brus (inga skarvar). Jättestjärnor har få och stora bubblor, solen har många små
   - svarta hål: ljusets väg runt hålet räknas ut en gång (Schwarzschild) och sparas i en textur. Sedan rör sig bara gasen, vilket är billigt
   - planeter: riktiga ytor (Solsystemets bilder)
   Allt ritas med förmultiplicerad alfa, så att kanterna blir rena och skenet läggs ovanpå det som är bakom. */
import * as THREE from 'three';
const VERT=`varying vec2 vP;uniform float ext;void main(){vP=position.xy*2.*ext;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const BRUS=`float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
const BAS=`precision highp float;varying vec2 vP;uniform float time,alpha,seed;`+BRUS+`
float tack(float r){float w=max(fwidth(r),1e-6);return 1.-smoothstep(1.-w,1.+w,r);}
vec3 klot(vec2 p){float r=min(length(p),.99995);vec2 q=length(p)>r?normalize(p)*r:p;return vec3(q,sqrt(1.-r*r));}
vec3 ry(vec3 N,float a){float c=cos(a),s=sin(a);return vec3(c*N.x+s*N.z,N.y,c*N.z-s*N.x);}`;

const STJARNA=BAS+`uniform vec3 col;uniform float cell,mjuk,sken;
void main(){float r=length(vP),k=tack(r);vec3 c=vec3(0.);
 if(k>0.){vec3 N=klot(vP),o=ry(N,time*.018+seed);float t=time*.055;vec3 q=o*cell+seed*3.;
  float w=n3(q*.7+vec3(0.,t,0.));vec3 v=q+vec3(w,-w,w*.6)*1.5;
  float a=n3(v+t)*.55+n3(v*2.1-t*1.3)*.28+n3(v*4.3+t*2.)*.17;
  float g=1.-abs(n3(v*2.7+vec3(t*2.4,0.,-t))*2.-1.);
  float fin=n3(v*11.+t*3.)*.6+n3(v*23.-t*4.)*.4;
  float T=a*.72+g*.2+fin*.2-.06;
  vec3 mork=col*col*vec3(.62,.36,.3)+col*.05,het=mix(col,mix(vec3(1.,.82,.5),vec3(1.,.95,.86),smoothstep(2.4,5.,cell)),mix(.4,.62,smoothstep(2.4,5.,cell)))*1.3;
  c=mix(mork,col*1.02,smoothstep(.26,.5,T));c=mix(c,het,smoothstep(.48,.8,T));
  c=mix(c,col*1.12+.06,mjuk);
  float m=N.z;c*=mix(vec3(.30,.20,.14),vec3(1.),pow(m,.55)*(1.-mjuk*.45)+mjuk*.45);
  c+=col*pow(1.-m,5.)*.55;}
 float d=max(r-1.,0.),ut=1.-k;vec3 s=vec3(0.);float sa=0.;
 if(ut>0.){vec2 e=vP/max(r,1e-4);float n=n3(vec3(e*3.2,time*.05+seed)),f=n3(vec3(e*13.,time*.12-d*4.+seed));
  float in1=exp(-d*(17.-6.*n))*(.62+.5*f),in2=exp(-d*3.4)*.24*(.6+.8*n);
  float kast=smoothstep(.66,.9,n3(vec3(e*8.,time*.03+seed*2.)))*exp(-pow(max(d-.02,0.)/.035,2.))*.5;
  float gl=(in1+in2+kast)*sken*smoothstep(1.95,1.15,r);s=mix(col,vec3(1.,.93,.8),in1*.35)*gl;sa=clamp(gl*.55,0.,1.);}
 gl_FragColor=vec4(c*k+s*ut,k+sa*ut)*alpha;}`;

const PLANET=BAS+`uniform sampler2D dag,natt,moln;uniform vec3 L,atmo;uniform float jord,spin;
vec2 kart(vec3 N){return vec2(atan(N.x,N.z)/6.2831853+.5,asin(clamp(N.y,-1.,1.))/3.1415927+.5);}
vec3 hamta(sampler2D b,vec2 u,float lod){return textureLod(b,u,lod).rgb;}
void main(){float r=length(vP),k=tack(r);vec3 c=vec3(0.),l=normalize(L);
 if(k>0.){vec3 N=klot(vP),o=ry(N,time*spin+seed);vec2 u=kart(o);float lod=clamp(log2(fwidth(vP.x)*330.),0.,7.);float d=max(dot(N,l),0.);c=hamta(dag,u,lod);
  if(jord>.5){float m=hamta(moln,u+vec2(time*.0012,0.),lod).r;c=mix(c,vec3(1.),m*.85);vec3 H=normalize(l+vec3(0.,0.,1.));c+=vec3(.5,.55,.6)*pow(max(dot(N,H),0.),60.)*(1.-m)*step(c.r+.03,c.b)*.7;}
  float tw=smoothstep(-.12,.35,dot(N,l));c*=d*1.28+.02*tw+.012;
  if(jord>.5)c+=hamta(natt,u,lod)*vec3(1.,.82,.55)*(1.-smoothstep(-.05,.16,dot(N,l)))*1.25;
  c+=atmo*pow(1.-N.z,2.6)*(d*1.2+.06);}
 float d=max(r-1.,0.),sida=clamp(dot(normalize(vP),normalize(l.xy))*.5+.6,0.,1.);float g=exp(-d*30.)*.7*sida*sida*(1.-k);
 gl_FragColor=vec4(c*k+atmo*g,k+g*.4)*alpha;}`;

/* svarta hål. E = halva plattans bredd i horisontradier. Skuggans kant ligger på 2,598 horisontradier och ritas som himlakroppens radie */
const EXT=3.4,SK=2.598,UT=8.2;
const VAG=`const float E=${(EXT*SK).toFixed(4)};
void vag(vec2 u,out vec4 A,out vec4 B){A=vec4(0.);B=vec4(0.);float th=.165;vec3 f=-vec3(0.,sin(th),cos(th)),up=vec3(0.,cos(th),-sin(th));vec3 p=vec3(1.,0.,0.)*u.x*E+up*u.y*E-f*26.,v=f;float h2=dot(cross(p,v),cross(p,v));int n=0;
 for(int i=0;i<420;i++){float r2=dot(p,p),r=sqrt(r2);if(r<1.){B.z=1.;break;}if(r>30.&&dot(p,v)>0.)break;
  float s=min(r<3.4?.028*r+.008*(r-1.):.06*r,.05*r+abs(p.y)*.5+.02);vec3 a=-1.5*h2*p/(r2*r2*r),v1=v+a*s*.5,p1=p+v1*s;float r3=length(p1);vec3 v2=v1-1.5*h2*p1/(r3*r3*r3*r3*r3)*s*.5;
  if(p.y*p1.y<0.&&n<2){vec3 x=mix(p,p1,p.y/(p.y-p1.y));float rr=length(x.xz);if(rr<${UT.toFixed(1)}&&rr>2.4){vec3 td=normalize(vec3(-x.z,0.,x.x));float g=dot(td,normalize(v1));if(n==0){A.xy=x.xz;B.x=g;}else{A.zw=x.xz;B.y=g;}n++;}}
  p=p1;v=v2;}}`;
const FULL=`varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}`;
const VAGPASS=del=>`precision highp float;varying vec2 u;`+VAG+`void main(){vec4 A,B;vag(u,A,B);gl_FragColor=${del?'B':'A'};}`;
const GAS=direkt=>`precision highp float;varying vec2 u;uniform float time;uniform sampler2D tA,tB;`+BRUS+(direkt?VAG:'')+`
float mon(float r,float a){vec3 q=vec3(r*3.4,cos(a)*2.6,sin(a)*2.6);return n3(q)*.55+n3(q*vec3(2.7,2.1,2.1)+4.)*.3+n3(q*vec3(6.3,4.3,4.3)+9.)*.15;}
vec4 skiva(vec2 x,float g0){float r=length(x);if(r<1.)return vec4(0.);float a=atan(x.y,x.x),w=2.6/pow(r,1.5),T=9.,f1=fract(time/T),f2=fract(time/T+.5),k=abs(f1*2.-1.);float n=mix(mon(r,a-w*(f1-.5)*T),mon(r,a-w*(f2-.5)*T+2.),k);
 float d=smoothstep(2.5,3.2,r)*(1.-smoothstep(${(UT*.42).toFixed(2)},${UT.toFixed(1)},r)),v=sqrt(.5/max(r-1.,.6)),g=sqrt(max(.05,1.-1.5/r))/(1.+v*g0*.85);
 float I=pow(3.2/r,1.75)*(.3+1.9*n*n)*g*g*g,te=pow(3./r,.6)*mix(.75,1.25,n)*g;vec3 c=mix(vec3(1.,.21,.035),vec3(1.,.62,.27),smoothstep(.35,.95,te));c=mix(c,vec3(.95,.93,1.),smoothstep(.95,1.75,te));
 return vec4(c*I*3.7*d,clamp(d*(.42+n*.95),0.,.96));}
void main(){vec4 A,B;${direkt?'vag(u,A,B);':'A=texture2D(tA,u*.5+.5);B=texture2D(tB,u*.5+.5);'}
 vec3 c=vec3(0.);float tr=1.;vec4 e=skiva(A.xy,B.x);c+=e.rgb;tr*=1.-e.a;e=skiva(A.zw,B.y);c+=tr*e.rgb;tr*=1.-e.a;
 float b=length(u)*${EXT.toFixed(2)};float ring=exp(-pow((b-1.008)/.013,2.));c+=tr*vec3(1.,.8,.52)*ring*1.5;tr*=1.-ring*.6;
 if(B.z>.5)tr=0.;c=1.-exp(-c*1.15);gl_FragColor=vec4(c,1.-tr);}`;
const HAL=BAS+`uniform sampler2D bild;uniform float vrid,strale,kvasar;uniform vec3 ton;
void main(){float ca=cos(vrid),sa=sin(vrid);vec2 q=vec2(ca*vP.x+sa*vP.y,ca*vP.y-sa*vP.x);float r=length(q);vec4 c=vec4(0.);vec2 u=q/${EXT.toFixed(2)};
 if(max(abs(u.x),abs(u.y))<.995)c=texture2D(bild,u*.5+.5);c.rgb*=ton;
 float h=exp(-max(r-1.,0.)*.95)*(.16+.24*kvasar)*smoothstep(4.6,2.4,r)*(1.-c.a);c.rgb+=vec3(1.,.5,.2)*h;
 if(strale>0.){float y=abs(q.y),b=.05+y*.045;float s=exp(-pow(q.x/b,2.))*smoothstep(.95,1.5,y)*smoothstep(4.6,2.,y)*(.65+.35*n3(vec3(q.x*6.,y*3.-time*1.1,2.)))*(q.y>0.?1.:.28)*(1.-c.a);c.rgb+=vec3(.5,.68,1.)*s*strale;}
 gl_FragColor=c*alpha;}`;

const RYMD=`precision highp float;varying vec2 u;uniform sampler2D bild;uniform vec2 res;uniform float dx,z;void main(){vec2 p=u*vec2(res.x/res.y,1.)*.21;float a=.5;p=vec2(cos(a)*p.x-sin(a)*p.y,sin(a)*p.x+cos(a)*p.y);vec3 m=textureLod(bild,vec2(.33+dx,.5)+p*vec2(.5,1.)*(1.+.12*sin(z*.35)),1.6).rgb;float ljus=dot(m,vec3(.4,.4,.2));m=mix(vec3(ljus),m,.35);m=m*m*1.1*vec3(.72,.84,1.25);gl_FragColor=vec4(vec3(.006,.008,.018)+m,1.);}`;
const PRICKV=`attribute vec3 d;uniform vec2 res,mitt;uniform float z,pr;varying float vA;varying vec3 vC;void main(){float t=fract(d.z+z*.13);float s=exp2(mix(1.5,-1.9,t));vec2 p=mitt+d.xy*s*1.15*vec2(1.,res.x/res.y);vA=smoothstep(0.,.22,t)*smoothstep(1.,.62,t);float h=fract(d.z*57.3);vC=mix(vec3(.72,.83,1.),vec3(1.,.88,.72),h);gl_Position=vec4(p,0.,1.);gl_PointSize=(1.1+pow(fract(d.z*91.7),5.)*3.4)*pr;}`;
const PRICKF=`precision highp float;varying float vA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=max(0.,1.-d);gl_FragColor=vec4(vC*a*a*vA,0.);}`;

export async function init(canvas,{GI,IMG}){
  const R=new THREE.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance'}),gl=R.getContext();R.setClearColor(0x020308,1);R.outputColorSpace=THREE.LinearSRGBColorSpace;R.autoClear=false;
  const S=new THREE.Scene(),K=new THREE.OrthographicCamera(0,1,1,0,-10,10),TL=new THREE.TextureLoader();
  const tx=f=>{const t=TL.load(IMG+f);t.colorSpace=THREE.NoColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;return t;};
  const PM={transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendEquation:THREE.AddEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor};
  const plan=new THREE.PlaneGeometry(1,1),hel=new THREE.PlaneGeometry(2,2),HK=new THREE.Camera(),HS=new THREE.Scene(),hm=new THREE.Mesh(hel);hm.frustumCulled=false;HS.add(hm);
  const kor=(mat,mal)=>{hm.material=mat;R.setRenderTarget(mal);R.render(HS,HK);R.setRenderTarget(null);};
  /* svarta hål: räkna ut ljusets väg en gång */
  let gas=null,gasMat=null,direkt=false,N=1024;
  function byggHal(n){N=n;const flyt=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');direkt=!flyt;
    if(gas)gas.dispose();gas=new THREE.WebGLRenderTarget(N,N,{depthBuffer:false,minFilter:THREE.LinearMipmapLinearFilter,generateMipmaps:true});
    let a=null,b=null;if(!direkt){const o={depthBuffer:false,type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter};a=new THREE.WebGLRenderTarget(N,N,o);b=new THREE.WebGLRenderTarget(N,N,o);
      for(const[i,m]of[[0,a],[1,b]]){const g=new THREE.ShaderMaterial({vertexShader:FULL,fragmentShader:VAGPASS(i),depthTest:false,depthWrite:false});kor(g,m);g.dispose();}}
    gasMat=new THREE.ShaderMaterial({vertexShader:FULL,fragmentShader:GAS(direkt),depthTest:false,depthWrite:false,uniforms:{time:{value:0},tA:{value:a&&a.texture},tB:{value:b&&b.texture}}});gasMat.ny=true;}
  const T={},tex=f=>T[f]||(T[f]=tx(f));
  const ny=(frag,ext,u)=>{const m=new THREE.ShaderMaterial(Object.assign({vertexShader:VERT,fragmentShader:frag,uniforms:Object.assign({time:{value:0},alpha:{value:1},seed:{value:0},ext:{value:ext}},u)},PM));const M=new THREE.Mesh(plan,m);M.visible=false;M.frustumCulled=false;S.add(M);return{M,m,ext};};
  const O=GI.map((o,i)=>{if(o.typ==='bana')return null;let x;
    if(o.typ==='bh')x=ny(HAL,4.7,{bild:{value:null},vrid:{value:o.vrid||0},strale:{value:o.strale||0},kvasar:{value:o.kvasar||0},ton:{value:new THREE.Vector3(...(o.ton||[1,1,1]))}});
    else if(o.typ==='planet'){const j=o.p==='jorden';x=ny(PLANET,1.2,{dag:{value:tex(j?'2k_earth_daymap.jpg':'2k_jupiter.jpg')},natt:{value:tex('2k_earth_nightmap.jpg')},moln:{value:tex('2k_earth_clouds.jpg')},L:{value:new THREE.Vector3(-.72,.42,.6)},atmo:{value:j?new THREE.Vector3(.3,.58,1):new THREE.Vector3(.5,.42,.3)},jord:{value:j?1:0},spin:{value:j?.035:.06}});}
    else x=ny(STJARNA,2,{col:{value:new THREE.Vector3(...o.col)},cell:{value:o.cell},mjuk:{value:o.mjuk||0},sken:{value:o.sken||1}});
    x.m.uniforms.seed.value=o.typ==='planet'?(o.p==='jorden'?-.5:1):i*1.37;return x;});
  const rymd=new THREE.ShaderMaterial({vertexShader:FULL,fragmentShader:RYMD,depthTest:false,depthWrite:false,uniforms:{bild:{value:tex('2k_stars_milky_way.jpg')},res:{value:new THREE.Vector2(1,1)},dx:{value:0},z:{value:0}}});
  const NS=620,D=new Float32Array(NS*3);let fr=7;const rnd=()=>{fr=(fr*16807)%2147483647;return(fr-1)/2147483646;};for(let i=0;i<NS;i++){D[i*3]=rnd()*2-1;D[i*3+1]=rnd()*2-1;D[i*3+2]=rnd();}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(NS*3),3));pg.setAttribute('d',new THREE.BufferAttribute(D,3));
  const pm=new THREE.ShaderMaterial({vertexShader:PRICKV,fragmentShader:PRICKF,transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:{res:rymd.uniforms.res,mitt:{value:new THREE.Vector2()},z:rymd.uniforms.z,pr:{value:1}}});
  const pp=new THREE.Points(pg,pm);pp.frustumCulled=false;const PS=new THREE.Scene();PS.add(pp);
  let W=0,H=0,pr=0,tak=Math.min(devicePixelRatio||1,2),nr=0,t0=performance.now(),forra=0,snitt=16,rakn=0;
  return{
    /* items: [{i, x, y, R, a}] i bildpunkter (y nedåt, mitten av klotet). o: {w, h, z = hur långt man åkt ut, mx, my, lugn} */
    draw(items,o){const nu=performance.now(),dt=nu-forra;forra=nu;
      if(dt<400){snitt+=(dt-snitt)*.06;if(++rakn>70&&snitt>38&&tak>.75){tak=Math.max(.75,tak*.78);rakn=0;snitt=20;}}   // långsam dator: rita med färre punkter
      if(o.w!==W||o.h!==H||pr!==tak){W=o.w;H=o.h;pr=tak;R.setPixelRatio(pr);R.setSize(W,H,false);K.right=W;K.top=H;K.updateProjectionMatrix();rymd.uniforms.res.value.set(W,H);pm.uniforms.pr.value=pr;}
      const t=(nu-t0)/1000*(o.lugn?.25:1);let hal=false;O.forEach(x=>x&&(x.M.visible=false));
      for(const q of items){const x=O[q.i];if(!x||q.R<.3||q.a<=0)continue;const e=q.R*x.ext;if(q.x+e<0||q.x-e>W||q.y+e<0||q.y-e>H)continue;const U=x.m.uniforms;
        x.M.visible=true;x.M.position.set(q.x,H-q.y,0);x.M.scale.set(2*e,2*e,1);x.M.renderOrder=q.fram?1e7:-q.R;U.time.value=t;U.alpha.value=(q.a==null?1:q.a)*Math.min(1,(q.R-.3)/1.2);if(U.bild)hal=true;}
      if(hal){const n=tak<1?640:tak>1.4?1400:1024;if(!gas||n<N)byggHal(n);if(gasMat.ny||(!direkt&&nr%2===0)){gasMat.uniforms.time.value=t;kor(gasMat,gas);gasMat.ny=false;}O.forEach(x=>x&&x.m.uniforms.bild&&(x.m.uniforms.bild.value=gas.texture));}
      nr++;rymd.uniforms.z.value=o.z;rymd.uniforms.dx.value=t*.0004;pm.uniforms.mitt.value.set(o.mx/W*2-1,1-o.my/H*2);
      R.clear();kor(rymd,null);R.render(PS,HK);R.render(S,K);},
    get takt(){return{snitt,tak}},dispose(){R.dispose();}};
}
