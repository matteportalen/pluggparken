/* Elkretsen utan grafik: simulatorn (nodanalys) och alla uppdrag. Går att köra i Node, se docs/elkrets.md */
export const COLS=7,ROWS=5,R_LAMP=10,R_MOT=12,R_RES=20,R_W=.02,V_BAT=3,R_BAT=.2,P0=.9;
export const ends=k=>{const p=k.split(","),d=p[0],c=+p[1],r=+p[2];return d==="h"?[[c,r],[c+1,r]]:[[c,r],[c,r+1]];};
const nid=(c,r)=>r*COLS+c;
export function sim(circ,opt){const n=COLS*ROWS,G=Array.from({length:n},()=>new Float64Array(n)),I=new Float64Array(n),els=[];
  for(const key in circ){const e=circ[key],E=ends(key),a=nid(E[0][0],E[0][1]),b=nid(E[1][0],E[1][1]);let on=e.on;if(opt&&opt.sw!=null&&e.t==="s")on=opt.sw;
    if(e.t==="s"&&!on||e.ur)continue;
    if(e.t==="w"||e.t==="s")els.push({key,a,b,R:R_W,t:e.t});else if(e.t==="l")els.push({key,a,b,R:R_LAMP,t:"l"});else if(e.t==="r")els.push({key,a,b,R:R_RES,t:"r"});else if(e.t==="m")els.push({key,a,b,R:R_MOT,t:"m"});
    else if(e.t==="b"){const m=e.o>0?a:b,p=e.o>0?b:a;els.push({key,a:m,b:p,R:R_BAT,t:"b",src:V_BAT/R_BAT,o:e.o});}}
  for(const e of els){const g=1/e.R;G[e.a][e.a]+=g;G[e.b][e.b]+=g;G[e.a][e.b]-=g;G[e.b][e.a]-=g;if(e.src){I[e.b]+=e.src;I[e.a]-=e.src;}}
  for(let i=0;i<n;i++)G[i][i]+=1e-9;
  const M=G.map((row,i)=>{const r=Array.from(row);r.push(I[i]);return r;});
  for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(M[j][i])>Math.abs(M[p][i]))p=j;[M[i],M[p]]=[M[p],M[i]];const d=M[i][i];for(let j=i;j<=n;j++)M[i][j]/=d;
    for(let k=0;k<n;k++)if(k!==i){const f=M[k][i];if(f)for(let j=i;j<=n;j++)M[k][j]-=f*M[i][j];}}
  const v=M.map(r=>r[n]),cur={},lamps=[],motors=[];let ibat=0;
  for(const e of els){let i=(v[e.a]-v[e.b])/e.R;if(e.t==="b"){i+=e.src;ibat=Math.max(ibat,Math.abs(i));cur[e.key]=i*(e.o>0?1:-1);}else{cur[e.key]=i;if(e.t==="m")motors.push({key:e.key,I:Math.abs(i),dir:i});if(e.t==="l"){const P=i*i*R_LAMP;lamps.push({key:e.key,b:Math.min(1,P/P0),I:Math.abs(i)});}}}
  for(const key in circ){if(circ[key].t==="l"&&!lamps.find(l=>l.key===key))lamps.push({key,b:0,I:0});if(circ[key].t==="m"&&!motors.find(m=>m.key===key))motors.push({key,I:0,dir:0});}
  return{v,cur,lamps,motors,ibat,short:ibat>3};}

const W={t:"w"},Lm={t:"l"},Bt=(o)=>({t:"b",o:o||1}),Sw=(on)=>({t:"s",on:!!on}),Rs={t:"r"};
export const K=(c,r,d)=>`${d||"h"},${c},${r}`;
/* ---------- Nivå 1: Bygg ---------- */
export const BAS={ // slinga (1,1)–(5,3)
  loop:()=>({[K(1,1)]:W,[K(2,1)]:W,[K(3,1)]:W,[K(4,1)]:W,[K(5,1,"v")]:W,[K(5,2,"v")]:W,[K(1,3)]:W,[K(2,3)]:W,[K(3,3)]:W,[K(4,3)]:W,[K(1,1,"v")]:Bt(1),[K(1,2,"v")]:W})};
export const UTM=[
 {namn:"Tänd lampan",text:"Batteriet och lampan finns redan. Dra sladdar mellan mässingsknapparna så att strömmen kan gå ett helt varv.",tips:"Strömmen måste gå hela varvet: från batteriet, genom lampan och tillbaka. Fyll alla luckor med sladd.",
  start:()=>({[K(2,1,"v")]:Bt(1),[K(4,1,"v")]:Lm}),mal:r=>r.lamps.length>=1&&r.lamps.every(l=>l.b>.5)&&!r.short,
  fakta:"Strömmen går i en sluten krets. Är kretsen bruten lyser inte lampan."},
 {namn:"Brytare",text:"Lampan ska kunna tändas och släckas. Sätt en brytare i luckan.",tips:"Välj brytaren och tryck på luckan bredvid lampan. Tryck sedan på brytaren så att den stängs.",
  start:()=>{const c=BAS.loop();c[K(2,1)]=Lm;delete c[K(3,1)];return c;},mal:(r,c)=>{const has=Object.values(c).some(e=>e.t==="s");const från=sim(c,{sw:false});return has&&r.lamps.length>0&&r.lamps[0].b>.5&&från.lamps[0].b<.02;},
  fakta:"En brytare öppnar och stänger kretsen. Öppen brytare betyder att strömmen inte kan gå runt."},
 {namn:"Två lampor i serie",text:"Sätt in två lampor efter varandra i de två tomma luckorna. Hur starkt lyser de?",tips:"Välj lampan och tryck på båda luckorna. Lamporna delar på strömmen, så varje lampa får mindre.",
  start:()=>{const c=BAS.loop();delete c[K(2,1)];delete c[K(3,3)];return c;},mal:r=>r.lamps.length===2&&r.lamps.every(l=>l.b>.05&&l.b<.6),
  fakta:"I en serie går all ström genom lamporna efter varandra. De delar på batteriets spänning, så båda lyser svagare."},
 {namn:"Två lampor parallellt",text:"Bygg så att båda lamporna lyser fullt. Ge varje lampa en egen väg från batteriet.",tips:"Dra en övre och en nedre sladd från batteriet åt höger. Sätt lamporna mellan dem, som pinnarna på en stege.",
  start:()=>({[K(1,1,"v")]:Bt(1)}),mal:r=>r.lamps.length===2&&r.lamps.every(l=>l.b>.75)&&!r.short,
  fakta:"I en parallellkoppling har varje lampa en egen väg från batteriet. Båda får full spänning och lyser lika starkt."},
 {namn:"Kortslutning",text:"Den här kretsen är farlig: en sladd går förbi lampan. Gör kretsen säker så att lampan lyser.",tips:"Välj Ta bort. Strömmen måste tvingas genom lampan, så ta bort sladdarna som går förbi den.",
  start:()=>{const c=BAS.loop();c[K(2,1)]=Lm;Object.assign(c,{[K(2,1,"v")]:W,[K(2,2)]:W,[K(3,1,"v")]:W});return c;},mal:r=>!r.short&&r.lamps.length>0&&r.lamps[0].b>.5,
  fakta:"Strömmen väljer den lättaste vägen. Går det en sladd förbi lampan tar nästan all ström den vägen, och batteriet blir hett. Det kallas kortslutning och kan börja brinna på riktigt."},
 {namn:"Motorn åt andra hållet",text:"Motorn snurrar åt ett håll. Få den att snurra åt andra hållet utan att ta bort något.",tips:"Strömmen går åt andra hållet om du vänder på batteriet. Tryck på batteriet.",
  start:()=>{const c=BAS.loop();c[K(2,1)]={t:"m"};return c;},mal:r=>r.motors.length>0&&r.motors[0].dir>.05,
  fakta:"En motor snurrar åt det håll strömmen går. Vänder man batteriet går strömmen åt andra hållet, och motorn snurrar åt andra hållet."}];
export const EXEMPEL=[["Enkel krets",()=>{const c=BAS.loop();c[K(2,1)]=Lm;return c;}],["Serie",()=>{const c=BAS.loop();c[K(2,1)]=Lm;c[K(3,1)]=Lm;return c;}],["Parallell",()=>stege({})],["Motor",()=>{const c=BAS.loop();c[K(2,1)]={t:"m"};return c;}],["Tom",()=>({[K(1,1,"v")]:Bt(1)})]];
export const stege=(ex)=>Object.assign({[K(1,0,"v")]:W,[K(1,1,"v")]:Bt(1),[K(1,2,"v")]:W,[K(1,3,"v")]:W,[K(1,0)]:W,[K(2,0)]:W,[K(3,0)]:W,[K(4,0)]:W,[K(1,4)]:W,[K(2,4)]:W,[K(3,4)]:W,[K(4,4)]:W,[K(3,0,"v")]:W,[K(3,1,"v")]:Lm,[K(3,2,"v")]:W,[K(3,3,"v")]:W,[K(5,0,"v")]:W,[K(5,1,"v")]:Lm,[K(5,2,"v")]:W,[K(5,3,"v")]:W},ex);
export const FR=[
 {namn:"Lampa i serie",fraga:"Vi lägger till en lampa i serie. Hur lyser lamporna nu?",alt:[["Starkare","u"],["Lika starkt","l"],["Svagare","n"]],
  fore:()=>{const c=BAS.loop();c[K(2,1)]=Lm;return c;},efter:c=>{c[K(3,1)]=Lm;},forkl:"I en serie delar lamporna på batteriets spänning. Därför lyser båda svagare än en ensam lampa.",
  sant:(a,b)=>{const r=b.lamps.reduce((s,l)=>s+l.b,0)/b.lamps.length,f=a.lamps[0].b;return r>f*1.15?"u":r<f*.85?"n":"l";}},
 {namn:"Skruva ur i serie",fraga:"Två lampor sitter i serie. Vi skruvar ur den vänstra. Vad händer med den högra?",alt:[["Lyser starkare","u"],["Lyser lika","l"],["Slocknar","n"]],
  fore:()=>{const c=BAS.loop();c[K(2,1)]=Lm;c[K(3,1)]=Lm;return c;},efter:c=>{c[K(2,1)]={t:"l",ur:1};},forkl:"I en serie måste strömmen gå genom alla lampor. Tar man bort en bryts kretsen och alla slocknar.",
  sant:(a,b)=>{const f=a.lamps.find(l=>l.key===K(3,1)).b,e=b.lamps.find(l=>l.key===K(3,1)).b;return e<.02?"n":e>f*1.15?"u":"l";}},
 {namn:"Skruva ur parallellt",fraga:"Två lampor sitter parallellt. Vi skruvar ur den vänstra. Vad händer med den högra?",alt:[["Lyser starkare","u"],["Lyser lika","l"],["Slocknar","n"]],
  fore:()=>stege({}),efter:c=>{c[K(3,1,"v")]={t:"l",ur:1};},forkl:"I en parallellkoppling har varje lampa en egen väg från batteriet. Tar man bort en lampa påverkas inte den andra.",
  sant:(a,b)=>{const f=a.lamps.find(l=>l.key===K(5,1,"v")).b,e=b.lamps.find(l=>l.key===K(5,1,"v")).b;return e<.02?"n":e>f*1.2?"u":e<f*.8?"n":"l";}},
 {namn:"Brytare i en gren",fraga:"Den högra lampan har en öppen brytare. Vi stänger den. Vad händer med den vänstra lampan?",alt:[["Lyser starkare","u"],["Lyser ungefär lika","l"],["Slocknar","n"]],
  fore:()=>stege({[K(5,2,"v")]:Sw(false)}),efter:c=>{c[K(5,2,"v")]=Sw(true);},forkl:"Varje lampa har sin egen gren. När den högra tänds går det mer ström ur batteriet, men den vänstra lyser ungefär som förut.",
  sant:(a,b)=>{const f=a.lamps.find(l=>l.key===K(3,1,"v")).b,e=b.lamps.find(l=>l.key===K(3,1,"v")).b;return e<.02?"n":e>f*1.2?"u":e<f*.8?"n":"l";}},
 {namn:"En sladd förbi lampan",fraga:"Vi lägger en sladd förbi lampan. Vad händer med lampan?",alt:[["Lyser starkare","u"],["Lyser lika","l"],["Slocknar","n"]],
  fore:()=>{const c=BAS.loop();c[K(2,1)]=Lm;return c;},efter:c=>{c[K(2,1,"v")]=W;c[K(2,2)]=W;c[K(3,1,"v")]=W;},forkl:"Strömmen tar den lättaste vägen. Sladden har nästan inget motstånd, så nästan all ström går där och lampan slocknar. Det kallas kortslutning.",
  sant:(a,b)=>{const f=a.lamps[0].b,e=b.lamps.find(l=>l.key===K(2,1)).b;return e<.1?"n":e>f*1.2?"u":"l";}},
 {namn:"Motstånd",fraga:"Vi sätter in ett motstånd i kretsen. Hur lyser lampan?",alt:[["Starkare","u"],["Lika starkt","l"],["Svagare","n"]],
  fore:()=>{const c=BAS.loop();c[K(2,1)]=Lm;return c;},efter:c=>{c[K(3,1)]=Rs;},forkl:"Ett motstånd gör det svårare för strömmen. Då går det mindre ström genom lampan och den lyser svagare.",
  sant:(a,b)=>{const f=a.lamps[0].b,e=b.lamps[0].b;return e>f*1.15?"u":e<f*.85?"n":"l";}}];
FR.push({namn:"Vänd batteriet",fraga:"Motorn snurrar. Vi vänder på batteriet. Vad händer med motorn?",alt:[["Snurrar åt andra hållet","o"],["Snurrar åt samma håll","l"],["Stannar","n"]],
  fore:()=>{const c=BAS.loop();c[K(2,1)]={t:"m"};return c;},efter:c=>{c[K(1,1,"v")]={t:"b",o:-1};},forkl:"Vänder man batteriet går strömmen åt andra hållet, och då snurrar motorn åt andra hållet.",
  sant:(a,b)=>{const x=a.motors[0],y=b.motors[0];return y.I<.01?"n":Math.sign(x.dir)!==Math.sign(y.dir)?"o":"l";}});
FR.push({namn:"Motor och lampa i serie",fraga:"Lampan lyser fullt. Vi sätter in en motor i serie med den. Hur lyser lampan?",alt:[["Starkare","u"],["Lika starkt","l"],["Svagare","n"]],
  fore:()=>{const c=BAS.loop();c[K(2,1)]=Lm;return c;},efter:c=>{c[K(3,1)]={t:"m"};},forkl:"Motorn och lampan delar på batteriets spänning. Lampan får mindre ström och lyser svagare, och motorn snurrar också långsammare än om den var ensam.",
  sant:(a,b)=>{const f=a.lamps[0].b,e=b.lamps[0].b;return e>f*1.15?"u":e<f*.85?"n":"l";}});
/* kretsar att bygga efter schema */
export const SCH=[
 {namn:"Lampa och brytare",c:()=>{const c=BAS.loop();c[K(2,1)]=Lm;c[K(3,3)]=Sw(true);return c}},
 {namn:"Två lampor efter varandra",c:()=>{const c=BAS.loop();c[K(2,1)]=Lm;c[K(4,1)]=Lm;return c}},
 {namn:"Två lampor bredvid varandra",c:()=>stege({})},
 {namn:"En brytare för bara den ena lampan",c:()=>stege({[K(5,2,"v")]:Sw(true)})},
 {namn:"En brytare för både lampan och motorn",c:()=>stege({[K(1,0)]:Sw(true),[K(5,1,"v")]:{t:"m"}})}];
/* två kretsar är lika om allt lyser och snurrar likadant för varje läge på brytarna */
export function signatur(c){const br=Object.keys(c).filter(k=>c[k].t==="s"),ut=[];for(let m=0;m<1<<br.length;m++){const d={};for(const k in c)d[k]={...c[k],ur:0};br.forEach((k,i)=>d[k].on=!!(m>>i&1));const r=sim(d),f=l=>l.map(x=>(Math.round(x.I*25)/25).toFixed(2)).sort().join(" ");ut.push([...Array(br.length)].filter((_,i)=>m>>i&1).length+":"+f(r.lamps)+"|"+f(r.motors)+"|"+(r.short?1:0))}return br.length+"/"+ut.sort().join(";")}
export const antal=c=>{const n={b:0,l:0,s:0,r:0,m:0};for(const k in c)if(n[c[k].t]!==undefined)n[c[k].t]++;return n};
