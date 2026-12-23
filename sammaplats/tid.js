/* Samma plats: tiden och havets nivå. Ingen grafik här.
   p = läget på tidslinjen, 0–8, en hel siffra per stopp. Nivåerna är ungefärliga för södra Norrlands kust (källor i docs/historik/so-och-rymd.md). */
export const STOPP=[
 {ar:-8300,n:"Isen smälter",k:"Istiden"},{ar:-4000,n:"Stenåldern",k:"Stenålder"},{ar:-1200,n:"Bronsåldern",k:"Bronsålder"},{ar:500,n:"Järnåldern",k:"Järnålder"},{ar:1000,n:"Vikingatiden",k:"Vikingatid"},{ar:1350,n:"Medeltiden",k:"Medeltid"},{ar:1650,n:"1600-talet",k:"1600-tal"},{ar:1890,n:"1800-talet",k:"1800-tal"},{ar:2026,n:"I dag",k:"I dag"}];
export const MAX=STOPP.length-1;
const lin=(x,X,Y)=>{if(x<=X[0])return Y[0];for(let i=1;i<X.length;i++)if(x<=X[i])return Y[i-1]+(Y[i]-Y[i-1])*(x-X[i-1])/(X[i]-X[i-1]);return Y[Y.length-1]};
const PX=STOPP.map((_,i)=>i),AX=STOPP.map(s=>s.ar);
export const arVid=p=>lin(p,PX,AX),pVid=ar=>lin(ar,AX,PX);
/* meter över dagens hav */
const NA=[-8300,-7000,-6000,-5000,-4000,-3000,-1500,0,500,1000,1350,1650,1890,2026],NM=[230,170,125,95,72,55,33,16,11,7.5,5,2.9,1,0];
export const meter=p=>lin(arVid(p),NA,NM);
/* höjderna är hoptryckta i modellen, annars skulle dagens kust bli platt */
export const U=m=>m<=0?m*.31:.309*m**.62,M=u=>u<=0?u/.31:(u/.309)**(1/.62);
export const niva=p=>U(meter(p));
/* när låg stranden på höjden u? */
export const pForHojd=u=>{let a=0,b=MAX;for(let i=0;i<30;i++){const c=(a+b)/2;niva(c)>u?a=c:b=c}return(a+b)/2};
export const artal=ar=>{const r=ar<-1000?100:ar<1500?50:10;const a=Math.round(ar/r)*r;return ar>=2020?"år "+new Date().getFullYear():a<0?`${(-a).toLocaleString("sv-SE")} f.Kr.`:`år ${a}`};
export const sedan=ar=>{const d=2026-ar;if(d<8)return"nu";const r=d>2500?500:d>900?100:10;return`för ${(Math.round(d/r)*r).toLocaleString("sv-SE")} år sedan`};
