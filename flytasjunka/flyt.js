/* Flytkraften i Lasta båten. Skrovet delas i pelare. Varje pelare lyfter lika mycket som vattnet den tränger undan väger (Arkimedes princip).
   Enheter: meter och ton (nivå 1: decimeter och kilo, samma siffror). Vatten = ro ton per kubikmeter. Ingen grafik här, så allt går att prova i Node. */
const G=9.8;
/* halva bredden längs skrovet: spetsig för, nästan rak akter. u går från 0 (akter) till 1 (för) */
export const form=(u,spets=1)=>{const a=Math.min(1,.8+u*2.2),f=u>.62?1-Math.pow((u-.62)/.38,2.1):1;return 1-spets*(1-Math.min(a,Math.max(.02,f)))};
/* skrov med längd L, bredd B och höjd D. Bottnen rundas lite i kanterna. Origo mitt i längden, i bottnen */
export function skrov(L,B,D,spets=1,nx=26,nz=12){const p=[],dx=L/nx;for(let i=0;i<nx;i++){const u=(i+.5)/nx,h=form(u,spets)*B/2,dz=2*h/nz;for(let j=0;j<nz;j++){const z=-h+(j+.5)*dz,k=Math.abs(z)/h,b=spets*D*.16*Math.pow(k,6)+spets*D*.3*Math.pow(Math.max(0,(u-.8)/.2),2);p.push({x:-L/2+(i+.5)*dx,z,a:dx*dz,b,t:D})}}
  /* kanten där vatten kan rinna in */
  const r=[];for(let i=0;i<=nx;i++)for(const s of[-1,1]){const u=i/nx;r.push([-L/2+i*dx,D,s*form(Math.max(.02,Math.min(.98,u)),spets)*B/2])}
  return{L,B,D,p,r,vol:p.reduce((s,q)=>s+q.a*(q.t-q.b),0),yta:p.reduce((s,q)=>s+q.a,0)}}
/* plåten i skrovet: bottnen plus sidorna */
export const plat=(L,B,D)=>L*B*.86+2*(L*1.04+B*.8)*D;

/* laster: [{m,x,y,z}] med y räknat från bottnen. tom: skrovets egen vikt */
export function bat(S,tom,laster,o={}){const ro=o.ro||1,k={S,ro,tom,laster,y:0,f:0,t:0,vy:0,vf:0,vt:0,vat:0,vx:0,vz:0,sjunker:false,oppen:o.oppen!==false,golv:o.golv??-1e9,vag:null};
  k.rum=(o.hal??S.vol)*ro;
  k.massa=()=>{let m=0,x=0,y=0,z=0;for(const l of[tom,...k.laster]){m+=l.m;x+=l.m*l.x;y+=l.m*l.y;z+=l.m*l.z}if(k.vat>0){const h=S.D*Math.min(1,k.vat/(k.rum))*.5;m+=k.vat;x+=k.vat*k.vx;y+=k.vat*h;z+=k.vat*k.vz}return{m,x:x/m,y:y/m,z:z/m}};
  /* vrid en punkt: f = krängning runt längsaxeln, t = trim i längdled */
  k.rot=(x,y,z)=>{const c=Math.cos(k.f),s=Math.sin(k.f),C=Math.cos(k.t),Z=Math.sin(k.t),Y=y*c-z*s;return[x*C-Y*Z,x*Z+Y*C,y*s+z*c]};
  k.kraft=(M,tid=0)=>{const up=Math.max(.15,Math.cos(k.f)*Math.cos(k.t));let F=0,tx=0,tz=0;for(const p of S.p){const b=k.rot(p.x,p.b,p.z),w=k.vag?k.vag(b[0],b[2],tid):0,d=Math.min(p.t-p.b,(w-b[1]-k.y)/up);if(d<=0)continue;const f=ro*G*p.a*d,r=k.rot(p.x,p.b+d/2,p.z);F+=f;tx-=r[2]*f;tz+=r[0]*f}
    const c=k.rot(M.x,M.y,M.z);tx+=c[2]*M.m*G;tz-=c[0]*M.m*G;F-=M.m*G;return{F,tx,tz}};
  /* flytläget utan rörelse: hur djupt den ligger när den ligger plant */
  k.djup=()=>{const m=k.massa().m/ro;let a=0,b=S.D*3;for(let i=0;i<40;i++){const c=(a+b)/2;let v=0;for(const p of S.p)v+=p.a*Math.max(0,Math.min(p.t,c)-p.b);v<m?a=c:b=c}return a};
  k.lagg=()=>{k.y=-Math.min(S.D*.98,k.djup())};
  /* lägsta kanten: hur mycket som är kvar till vattnet (negativt = det rinner in) */
  k.fribord=(tid=0)=>{let m=1e9,q=null;for(const r of S.r){const p=k.rot(...r),h=p[1]+k.y-(k.vag?k.vag(p[0],p[2],tid):0);if(h<m){m=h;q=r}}return{h:m,q}};
  k.steg=(dt,tid=0)=>{const n=Math.max(1,Math.ceil(dt/.004)),h=dt/n;for(let i=0;i<n;i++){const M=k.massa(),K=k.kraft(M,tid+i*h),Ix=M.m*(S.B*S.B*.12+S.D*S.D*.12),Iz=M.m*(S.L*S.L*.085+S.D*S.D*.1),e=Math.sqrt(G/S.D);
      const mm=M.m*1.35;k.vy+=(K.F/mm-k.vy*e*.9)*h;k.vf+=(K.tx/(Ix*1.3)-k.vf*e*.5)*h;k.vt+=(K.tz/(Iz*1.4)-k.vt*e*.9)*h;k.y+=k.vy*h;k.f+=k.vf*h;k.t+=k.vt*h;
      /* havsbottnen tar emot */
      let l=1e9;for(const[x,y,z]of k.horn){const p=k.rot(x,y,z);l=Math.min(l,p[1]+k.y)}if(l<k.golv){k.y+=k.golv-l;if(k.vy<0)k.vy=0;k.vf*=.9;k.vt*=.9}
      if(k.oppen&&k.rum){const f=k.fribord(tid);if(f.h<0){k.vat=Math.min(k.rum,k.vat+Math.min(.3,-f.h/S.D+.04)*k.rum*h*e*.9);if(k.vat>k.rum*.3&&k.rum)k.sjunker=true}
        if(k.vat>0){const g=k.rot(0,0,0),lut=(a,b)=>Math.max(-1,Math.min(1,a*b));k.vz+=(lut(Math.sin(k.f),3)*S.B*.28*(1-.7*k.vat/(k.rum))-k.vz)*h*3;k.vx+=(lut(-Math.sin(k.t),6)*S.L*.25*(1-.7*k.vat/(k.rum))-k.vx)*h*3}}
      if(k.sjunker)k.vat=Math.min(k.rum,k.vat+k.rum*h*e*.12)}};
  k.horn=[];for(const x of[-S.L/2,S.L/2])for(const y of[0,S.D])for(const z of[-S.B/2,S.B/2])k.horn.push([x,y,z]);
  /* kör tills den vilar */
  k.vila=(s=14)=>{for(let i=0;i<s*60;i++)k.steg(1/60);return{f:k.f*57.3,t:k.t*57.3,djup:-k.y,fri:k.fribord().h,sjunk:k.sjunker}};
  k.lagg();return k}
export const mitt=S=>S.p.reduce((s,q)=>s+q.a*q.x,0)/S.yta;
