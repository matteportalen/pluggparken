/* Modellen av sjön utan grafik (går att köra i Node). Ändra inga siffror utan skript/test-sjon.cjs modell, se docs/sjon.md */
export const ART=[
 {id:"A",namn:"Alger",best:"Algerna",c:"#4CAF50"},{id:"V",namn:"Vattenloppor",best:"Vattenlopporna",c:"#FF9F43"},{id:"M",namn:"Mört",best:"Mörten",c:"#3D8BFD"},{id:"G",namn:"Gädda",best:"Gäddan",c:"#8E5CF7"},{id:"F",namn:"Fiskgjuse",best:"Fiskgjusen",c:"#E5484D"}];
export const IDX={A:0,V:1,M:2,G:3,F:4};
/* vem som blir äten av vem */
export const VAV=[["A","V"],["A","M"],["V","M"],["M","G"],["M","F"],["G","F"]];
/* Modellen: se docs/sjon.md. A alger, V vattenloppor, M mört, G gädda, F fiskgjuse. */
export const PM={"rA":0.5126,"KA":22.13,"sAV":0.7755,"kAV":3.938,"eAV":0.6861,"sAM":0.4488,"kAM":2.766,"eAM":0.3991,"sVM":0.3637,"kVM":3.685,"eVM":0.4256,"dV":0.1246,"qV":0.04177,"sMG":1.366,"kMG":3.129,"eMG":0.3264,"dM":0.03954,"qM":0.02698,"sMF":0.8063,"kMF":2.581,"eMF":0.5616,"sGF":1.427,"kGF":1.674,"eGF":0.2791,"dG":0.03021,"qG":0.1043,"dF":0.1154,"qF":1.052,"iA":0.01,"iV":0.01};
function deriv(P,x,o){const A=x[0],V=x[1],M=x[2],Gd=x[3],F=x[4],
  fAV=P.sAV*V*A/(P.kAV+A),fAM=P.sAM*M*A/(P.kAM+A),fVM=P.sVM*M*V/(P.kVM+V),fMG=P.sMG*Gd*M/(P.kMG+M),fMF=P.sMF*F*M/(P.kMF+M),fGF=P.sGF*F*Gd/(P.kGF+Gd);
  o[0]=P.rA*A*(1-A/P.KA)-fAV-fAM+P.iA;o[1]=P.eAV*fAV-fVM-P.dV*V-P.qV*V*V+P.iV;
  o[2]=P.eAM*fAM+P.eVM*fVM-fMG-fMF-P.dM*M-P.qM*M*M;o[3]=P.eMG*fMG-fGF-P.dG*Gd-P.qG*Gd*Gd;o[4]=P.eMF*fMF+P.eGF*fGF-P.dF*F-P.qF*F*F;}
export function rk4(P,x,h){const k1=[0,0,0,0,0],k2=[0,0,0,0,0],k3=[0,0,0,0,0],k4=[0,0,0,0,0],t=[0,0,0,0,0];
  deriv(P,x,k1);for(let i=0;i<5;i++)t[i]=x[i]+h/2*k1[i];deriv(P,t,k2);for(let i=0;i<5;i++)t[i]=x[i]+h/2*k2[i];deriv(P,t,k3);for(let i=0;i<5;i++)t[i]=x[i]+h*k3[i];deriv(P,t,k4);
  for(let i=0;i<5;i++){x[i]+=h/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]);if(x[i]<0)x[i]=0;}}
export const H=.05,UT=.03;
let EQ=null;
export function jamvikt(){if(EQ)return EQ;const x=[9.4,3.9,1.9,.37,.14];for(let t=0;t<1500;t+=H)rk4(PM,x,H);EQ=x.slice();return EQ;}
export function utan(i,T){const x=jamvikt().slice();x[i]=0;for(let t=0;t<T;t+=H){rk4(PM,x,H);if(x[i]!==0)x[i]=0;if(i>1)for(let j=2;j<5;j++)if(j!==i&&x[j]<UT*EQ[j])x[j]=0;}return x;}
export const UPPDRAG=[
 {namn:"Gäddorna är borta",intro:"Fiskare har fångat alla gäddor i sjön. Titta på vad som händer med de andra. Kan du få tillbaka balansen?",tips:"Vem äter mört? Släpp ut den arten igen.",fakta:"Gäddorna äter mört. Utan gäddor blev det för mycket mört, och mörten åt upp vattenlopporna. Då blev det för mycket alger. När gäddorna kom tillbaka kom allt i balans igen.",par:1,start:()=>utan(3,60)},
 {namn:"Fiskgjusen har flyttat",intro:"Fiskgjusen bor inte vid sjön längre. Vad händer med fiskarna? Hur får du tillbaka balansen?",tips:"Vem äter gäddor och mört? Släpp ut den arten.",fakta:"Fiskgjusen fångar både gäddor och mört. Utan fiskgjuse ökade gäddorna, och då blev det färre mörtar. Alla arter hänger ihop.",par:1,start:()=>utan(4,60)},
 {namn:"Utsläpp i sjön",intro:"Ett utsläpp dödade all mört. Gäddorna och fiskgjusen blir hungriga. Hur ska du rädda dem?",tips:"Gäddan och fiskgjusen äter mört. Släpp ut mört fort!",fakta:"Mörten är en viktig länk. När den försvann började de som äter mört svälta. Utan den hade gäddorna och fiskgjusen försvunnit.",par:1,start:()=>{const x=jamvikt().slice();x[2]=0;return x;}},
 {namn:"Ny sjö",intro:"En nygrävd sjö har bara alger och vattenloppor. Bygg upp livet, ett djur i taget. Börja längst ner i kedjan.",tips:"Mört äter alger och vattenloppor. Släpp ut den först. Gäddor och fiskgjusar behöver mört att äta.",fakta:"En sjö byggs underifrån. Först växter och plankton, sedan småfisk och sist de stora rovdjuren.",par:3,start:()=>{const x=jamvikt().slice();x[2]=0;x[3]=0;x[4]=0;return x;}}];
export const EXP=[
 {namn:"Gäddorna fångas",text:"Fiskare fångar alla gäddor i sjön.",x:x=>{x[3]=0},fr:["V","M","F"],
  fakta:"Utan gäddor åt ingen mörten, så mörten blev fler. Många mörtar åt upp vattenlopporna. Fiskgjusen åt mört i stället för gäddor och klarade sig."},
 {namn:"Fiskgjusen flyttar",text:"Fiskgjusen flyttar från sjön.",x:x=>{x[4]=0},fr:["M","V"],
  fakta:"Fiskgjusen åt både gäddor och mört. När den försvann fick gäddorna det lättare och åt mer mört, så mörten blev färre. Vattenlopporna påverkades knappt."},
 {namn:"Mörten försvinner",text:"Ett utsläpp dödar all mört i sjön.",x:x=>{x[2]=0},fr:["A","G","F"],
  fakta:"Gäddorna och fiskgjusen äter mört. När den saknades svalt de och dog ut. Utan mört blev det fler vattenloppor, som åt alger, så algerna blev färre."},
 {namn:"Mer näring",text:"Gödsel från åkrarna rinner ut i sjön. Det blir mer näring i vattnet.",P:{KA:PM.KA*1.8},x:x=>{},fr:["A","V","F"],
  fakta:"Mer näring gav fler alger. Algerna är början på kedjan, så alla efter dem fick mer mat och blev fler. Mycket alger kan göra vattnet grönt."},
 {namn:"Mindre näring",text:"Sjön renas och får mindre näring.",P:{KA:PM.KA*.5},x:x=>{},fr:["A","M","F"],
  fakta:"Mindre näring gav färre alger. Då fick alla efter dem mindre mat, och det blev färre av dem också."}];
export const KLASS=r=>r>=1.25?1:r<=.75?-1:0;
/* ett steg med utdöende. dott(i) ropas när en art dör ut */
export function steg(P,x,dott){rk4(P,x,H);const q=jamvikt();for(let i=2;i<5;i++)if(x[i]>0&&x[i]<UT*q[i]){x[i]=0;dott&&dott(i)}}
