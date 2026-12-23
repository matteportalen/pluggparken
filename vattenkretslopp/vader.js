/* Vädret över landskapet, utan grafik (går att köra i Node). Luften är 32 rutor från havet (vänster) till berget (höger).
   Allt vatten bevaras: hav + luft + snö + bäck + grundvatten = 100. Starkt förenklat, se docs/vattenkretslopp.md */
export const N=32,KUST=-5,LAPSE=2.2;
export const xi=i=>-15.5+i;
/* landets höjd i mitten av landskapet, det som luften måste över */
export const prof=x=>x<KUST?0:Math.max(.3+(x-KUST)*.09,6.6*Math.exp(-(((x-8)/3.6)**2)));
export const varme=T=>Math.exp(.06*(T-12));
export function vader(o={}){
  const w={sol:.7,vind:.5,T:14,luft:new Float64Array(N),sno:new Float64Array(N),back:3,gv:20,hav:0,regnH:0,regnL:0,snoL:0,avd:0,regn:new Float64Array(N),dag:0,flode:0,linje:9,...o};
  w.summa=()=>w.back+w.gv+w.hav+w.luft.reduce((a,b)=>a+b,0)+w.sno.reduce((a,b)=>a+b,0);w.hav=100-w.summa();
  w.tak=i=>.85*Math.exp(.055*(w.T-LAPSE*prof(xi(i))-10));
  w.moln=i=>Math.max(0,Math.min(1,(w.luft[i]/w.tak(i)-.62)/.38));
  /* dt i dygn */
  w.steg=dt=>{if(!(dt>0))return;const L=w.luft,ny=new Float64Array(N),v=w.vind*5*dt;let av=0;
    for(let i=0;i<N;i++){const x=xi(i),t=w.tak(i);if(x<KUST){const e=Math.max(0,.34*w.sol*varme(w.T)*(1.35-L[i]/t))*dt;L[i]+=e;w.hav-=e;av+=e}else if(w.T>0){const e=Math.min(w.gv*.02,.028*w.sol*varme(w.T)*Math.max(0,1-L[i]/t))*dt;L[i]+=e;w.gv-=e}}
    /* vinden för luften åt höger. Det som lämnar bilden kommer in från havet igen, så att inget vatten försvinner */
    const m=Math.min(.95,v);for(let i=0;i<N;i++){ny[i]+=L[i]*(1-m);ny[(i+1)%N]+=L[i]*m}for(let i=0;i<N;i++)L[i]=ny[i]*.96+(ny[(i+1)%N]+ny[(i+N-1)%N])*.02;
    let rh=0,rl=0,sl=0;for(let i=0;i<N;i++){const x=xi(i),h=prof(x),d=Math.max(0,L[i]-w.tak(i))*Math.min(.9,2.6*dt);L[i]-=d;w.regn[i]+=(d/dt-w.regn[i])*Math.min(1,dt*2);
      if(x<KUST){w.hav+=d;rh+=d}else{const s=Math.max(0,Math.min(1,(1.5-(w.T-LAPSE*h))/5)),fr=w.T<=0?1:s;w.sno[i]+=d*fr;sl+=d*fr;const r=d*(1-fr);rl+=r;w.gv+=r*.45;w.back+=r*.55}
      const tm=w.T-LAPSE*h*.55;if(tm>0&&w.sno[i]>0){const s=Math.min(w.sno[i],(.012*tm+w.sno[i]*.012*tm)*dt);w.sno[i]-=s;w.back+=s*.75;w.gv+=s*.25}}
    const q=(w.T<=-3?.02:.55)*w.back*dt;w.back-=q;w.hav+=q;const g=.012*w.gv*dt;w.gv-=g;if(w.T>-3)w.back+=g*.6,w.hav+=g*.4;else w.hav+=g;w.flode+=(q/dt-w.flode)*Math.min(1,dt*3);
    const sn=w.sno.reduce((a,b)=>a+b,0),ml=sn<.05?9:w.T<=0?-.2:Math.max(-.2,Math.min(6.4,w.T/LAPSE));w.linje+=(ml-w.linje)*Math.min(1,dt*(ml<w.linje?.5:.16));
    w.avd+=av;w.regnH+=rh;w.regnL+=rl;w.snoL+=sl;w.dag+=dt};
  w.nolla=()=>{w.avd=w.regnH=w.regnL=w.snoL=w.dag=0;w.maxFlode=0};w.kor=(d,dt=.02)=>{for(let t=0;t<d;t+=dt){w.steg(dt);w.maxFlode=Math.max(w.maxFlode||0,w.flode)}return w};
  return w}
/* Grundvattnet längs framkanten: 0 = stranden, 21 = högst upp. Vattnet rör sig långsamt neråt mot havet */
export const GN=84,GL=21,gdx=GL/GN;
export function grund({regn=1,brunn=null,pump=0}={}){const h=new Float64Array(GN+1),g={h,regn,brunn,pump};const D=1;
  g.vila=()=>{for(let i=0;i<=GN;i++){const x=i*gdx;h[i]=.0118*g.regn*(GL*x-x*x/2)}};g.vila();
  g.steg=dt=>{const n=Math.ceil(dt*D/(gdx*gdx)/.4),e=dt/n;for(let s=0;s<n;s++){const a=Float64Array.from(h);for(let i=1;i<=GN;i++){const v=a[i-1],q=i===GN?a[i-1]:a[i+1];h[i]=Math.max(0,a[i]+e*(D*(v+q-2*a[i])/(gdx*gdx)+.0118*g.regn))}if(g.brunn!=null&&g.pump){const b=Math.max(1,Math.min(GN-1,Math.round(g.brunn/gdx))),u=g.pump*e/gdx;h[b]=Math.max(0,h[b]-u)}}};
  g.vid=x=>{const u=Math.max(0,Math.min(GN,x/gdx)),i=Math.min(GN-1,Math.floor(u));return h[i]+(h[i+1]-h[i])*(u-i)};
  g.fart=x=>-(g.vid(x+.3)-g.vid(x-.3))/.6;return g}
