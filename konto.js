/* Pluggparken: konton i molnet (Supabase, region Stockholm). Okt 2026.
   Ett konto hör till en profil på enheten (profilen i mp-profiles får konto:{namn,kod}). Kontot har ett påhittat namn
   ("katt-317") och en kod med sex siffror som servern väljer. Inga riktiga namn eller e-post.
   Synken: startsidan hämtar, slår ihop och skriver (synka({skriv:true})); övriga sidor skickar bara upp
   (puffa(), efter en runda och när fliken göms). Sammanslagningen behåller det som kommit längst per övning,
   så inget kan försvinna. Databasen: supabase/konton.sql. Nyckeln nedan är den publika ("publishable"),
   gjord för att ligga i webbläsaren; tabellen går inte att läsa direkt, bara via funktionerna med rätt namn och kod. */
(function(){
if(window.MPKonto)return;
const ADR="https://tjbifeckuielfbbaoxnj.supabase.co",NYCKEL="sb_publishable_IRMsYh9XN-71eITjSOxFZg_mCqikRdt";
// alla nycklar som hör till en profil (profilbyte, flyttkod, inloggningskort och konton)
const PKEYS=["matteportalen-uppdrag","matteportalen-hus","mattespel-hello-v1","mattespel-varkatten-v1","mattespel-monsterfabriken-v1","mattespel-brobygget-v1","mattespel-tornverkstan-v1","mattespel-flytasjunka-v1","mattespel-vattenkretslopp-v1","mattespel-sammaplats-v1","mattespel-kommunen-v1","mattespel-kallkollen-v1","mattespel-religioner-v1","mattespel-kontinentdrift-v1","mattespel-elkrets-v1","mattespel-sjon-v1","mattespel-prickatalet-v1","mattespel-talverkstan-v1","mattespel-raknehandelser-v1","mattespel-kalendern-v1","mattespel-chansen-v1","mattespel-kluringar-v1","mattespel-diagram-v1","mattespel-vikingatiden-v1","mattespel-glodvaktaren-v1","pluggparken-glodvaktaren-ny-v1","mattespel-tradgard-v1","mattespel-slungan-v1","mattespel-gissastorlek-v1","mattespel-fylltillstrecket-v1","mattespel-tidslinjen-v1","mattespel-knepigaljud-v1","mattespel-sagobyggaren-v1","mattespel-meningsbyggaren-v1","mattespel-vemgorvad-v1","mattespel-delameningar-v1","mattespel-lasdetektiven-v1","mattespel-verb-v1","mattespel-substantiv-v1","mattespel-adjektiv-v1","mattespel-ordfargaren-v1","mattespel-sorteraord-v1","mattespel-ordregn-v1","mattespel-handstil-v1","mattespel-tiointe-v1","mattespel-sifferslottet-v1","mattespel-sagoriket-v1","mattespel-lasflyt-v1","mattespel-pengar-v1","mattespel-multiplikation-v1","matteportalen-rum","mattespel-division-v1","mattespel-klockan-v1","mattespel-tiotal-v1","mattespel-taluppfattning-v1","mattespel-lillaplus-v1",
  "mattespel-spel-v1","mattespel-geometri-v1","mattespel-brak-v1","mattespel-hundraruta-v1","mattespel-uppstallning-v1","np3-resultat","np3-omraden","mattespel-skattjakten-v1","mattespel-sverigekartan-v1","mattespel-ordgomma-v1","mattespel-hogfrekventa-v1","mattespel-europa-v1","mattespel-varlden-v1","mattespel-talfoljd-v1","mattespel-rutjakten-v1","mattespel-brakbitar-v1","mattespel-kortdivision-v1","mattespel-vagen-v1","mattespel-gomda-v1","mattespel-kulbanan-v1","mattespel-affaren-v1","mattespel-rita-v1","mattespel-ordgatan-v1","mattespel-tangentbord-v1","mattespel-pluggvarlden-v1","mattespel-delaupp-v1","mattespel-matning-v1","mattespel-kodverkstan-v1","mattespel-schack-v1","mattespel-sudoku-v1","mattespel-trafikstockning-v1","mattespel-trerirad-v1","matteportalen-mynt","matteportalen-uggla","matteportalen-klister","matteportalen-dagar","mattespel-rutnat-v1","mattespel-dubbelteckning-v1","mattespel-ordgissning-v1","mattespel-ordkedjan-v1","mattespel-engelskaord-v1","mattespel-klockanengelska-v1","mattespel-demokrati-v1"];
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const jGet=k=>{try{return JSON.parse(lsGet(k)||"null")}catch(e){return null}};

// Sammanslagning: för varje övning behålls den version som kommit längst, så att kort och konton aldrig tar bort framsteg.
function progressOf(v){try{const o=JSON.parse(v);let n=0;const walk=x=>{if(typeof x==="number")n+=x;else if(x&&typeof x==="object")Object.values(x).forEach(walk);};
  walk(o.stars||{});walk(o.fly||{});walk(o.mem||{});walk(o.car||{});walk(o.space||{});walk(o.frog||{});walk(o.tower||{});walk(o.skatt||{});walk(o.kiosk||{});
  n+=Object.keys(o.facts||{}).length+(o.days||[]).length+(o.seen||[]).length+(Array.isArray(o)?o.length:0)+Object.keys(o.race||{}).length+Object.keys(o.blitz||{}).length;return n;}catch(e){return 0;}}
function merge(a,b){const out=Object.assign({},a);
  Object.keys(b||{}).forEach(k=>{if(!(k in a)){out[k]=b[k];return;}
    if(k==="matteportalen-dagar"||k==="matteportalen-klister"){try{const x=JSON.parse(a[k]),y=JSON.parse(b[k]),f=k==="matteportalen-dagar"?"days":"seen";
      x[f]=[...new Set([...(x[f]||[]),...(y[f]||[])])].sort();out[k]=JSON.stringify(x);}catch(e){}return;}
    // Glödväktaren: förena fynd/uppdrag per matteval, så att två enheters resor bevaras.
    if(k==="mattespel-glodvaktaren-v1"){try{const x=JSON.parse(a[k]),y=JSON.parse(b[k]),o={...y,...x,version:Math.max(2,x.version||1,y.version||1),stars:{},campaigns:{}};
      for(const m of ["plus","hundra","tabell","stor"]){o.stars[m]=Math.max(x.stars?.[m]||0,y.stars?.[m]||0);const u=x.campaigns?.[m]||{},v=y.campaigns?.[m]||{},c={...v,...u};
        c.score=Math.max(u.score||0,v.score||0);c.claimed=[...new Set([...(u.claimed||[]),...(v.claimed||[])])];c.defeated=[...new Set([...(u.defeated||[]),...(v.defeated||[])])];c.ore=[...new Set([...(u.ore||[]),...(v.ore||[])])];for(const f of ["shield","boots","shortcut","bridge","canopyFound","won","passBriefed","passVisited","relayFound","passBridge","passWon","portalUnlocked","cityVisited","citySluice","cityRestored","ghostMet"])c[f]=!!u[f]||!!v[f];c.checkpoint=u.checkpoint===2560||v.checkpoint===2560?2560:384;c.passCheckpoint=u.passCheckpoint===2176||v.passCheckpoint===2176?2176:128;c.timeFragments=[...new Set([...(u.timeFragments||[]),...(v.timeFragments||[])])];c.clockLocks=Math.max(u.clockLocks||0,v.clockLocks||0);c.oracleCards=Math.max(u.oracleCards||0,v.oracleCards||0);c.cityCheckpoint=Math.max(u.cityCheckpoint||128,v.cityCheckpoint||128);c.depth={...(v.depth||{}),...(u.depth||{})};for(const f of ['visited','solved','clues','looted','defeated'])c.depth[f]=[...new Set([...(u.depth?.[f]||[]),...(v.depth?.[f]||[])])];c.depth.heartAwake=!!u.depth?.heartAwake||!!v.depth?.heartAwake;c.depth.completed=c.depth.heartAwake;c.depth.revision=2;c.depth.stages={};for(const id of ['balance','pump','cistern'])c.depth.stages[id]=Math.max(Number(u.depth?.stages?.[id])||0,Number(v.depth?.stages?.[id])||0);if(v.region==='depths'&&u.region!=='depths')c.depth.room=v.depth?.room||'shaft';c.region=(u.region==='depths'||v.region==='depths')&&c.cityRestored?'depths':(u.region||v.region)==='city'?'city':(u.region||v.region)==='pass'?'pass':'forest';c.deaths=Math.max(u.deaths||0,v.deaths||0);o.campaigns[m]=c;}
      out[k]=JSON.stringify(o);}catch(e){}return;}
    // Glödväktaren sedan dec 2026: bästa stjärnan per räknesätt och bana, alla köp, mest gnistor
    if(k==="pluggparken-glodvaktaren-ny-v1"){try{const x=JSON.parse(a[k]),y=JSON.parse(b[k]),o={...y,...x,stars:{},gnistor:Math.max(x.gnistor||0,y.gnistor||0)};
      for(const f of ["smitt","sett"])o[f]=[...new Set([...(x[f]||[]),...(y[f]||[])])];
      for(const s of [x.stars||{},y.stars||{}])for(const m of Object.keys(s)){o.stars[m]=o.stars[m]||{};for(const [n,v] of Object.entries(s[m]||{}))o.stars[m][n]=Math.max(o.stars[m][n]||0,v||0);}
      out[k]=JSON.stringify(o);}catch(e){}return;}
    // Nationella prov: senaste resultatet per prov, och det område där eleven gjort flest uppgifter
    if(k==="np3-resultat"||k==="np3-omraden"){try{const x=JSON.parse(a[k]),y=JSON.parse(b[k]),o={...x},f=k==="np3-omraden"?"t":"d";
      for(const [id,v] of Object.entries(y))if(!o[id]||(v[f]||0)>(o[id][f]||0))o[id]=v;out[k]=JSON.stringify(o);}catch(e){}return;}
    // Racerbanan delar nyckel med Spelhörnan. Behåll övriga spels tidigare merge,
    // förena garage och välj varje banrekord som en helhet (tid + spökets körning).
    if(k==="mattespel-spel-v1"){try{const x=JSON.parse(a[k]),y=JSON.parse(b[k]),o=progressOf(b[k])>progressOf(a[k])?{...y}:{...x};
      o.carOwned=[...new Set([...(x.carOwned||['1']),...(y.carOwned||['1'])])];o.car={};
      for(const cat of new Set([...Object.keys(x.car||{}),...Object.keys(y.car||{})])){const u=x.car?.[cat]||{},v=y.car?.[cat]||{};
        const old=Number(v.time)>0&&(!(Number(u.time)>0)||v.time<u.time)?v:u,c={...v,...u,...old,stars:Math.max(u.stars||0,v.stars||0),rallyV1:{}};
        for(const id of new Set([...Object.keys(u.rallyV1||{}),...Object.keys(v.rallyV1||{})])){const l=u.rallyV1?.[id],r=v.rallyV1?.[id],win=!l?r:!r?l:r.time<l.time?r:l;c.rallyV1[id]={...win,stars:Math.max(l?.stars||0,r?.stars||0)};}o.car[cat]=c;}
      o.carRallyCup={...x.carRallyCup};for(const [cat,n] of Object.entries(y.carRallyCup||{}))o.carRallyCup[cat]=Math.max(o.carRallyCup[cat]||0,n);
      for(const f of ['carWon','carPerfect'])o[f]=!!x[f]||!!y[f];o.carPlayed=Math.max(x.carPlayed||0,y.carPlayed||0);out[k]=JSON.stringify(o);
    }catch(e){}return;}
    // Läsflyt: läsningarna läggs ihop (inget försvinner), bokstäverna: senaste markeringen vinner
    if(k==="mattespel-lasflyt-v1"){try{const x=JSON.parse(a[k]),y=JSON.parse(b[k]),o=Object.assign({},x);
      o.las={...(x.las||{})};Object.entries(y.las||{}).forEach(([id,r])=>{const m=new Map([...(o.las[id]||[]),...r].map(e=>[e.d,e]));o.las[id]=[...m.values()].sort((p,q)=>p.d-q.d).slice(-20);});
      ["stars","pass"].forEach(f=>{o[f]={...(x[f]||{})};Object.entries(y[f]||{}).forEach(([n,v])=>{o[f][n]=Math.max(o[f][n]||0,v);});});
      o.bokst={...(x.bokst||{})};Object.entries(y.bokst||{}).forEach(([bk,v])=>{if(!o.bokst[bk]||(v.d||0)>(o.bokst[bk].d||0))o.bokst[bk]=v;});
      o.fr={...(y.fr||{}),...(x.fr||{})};out[k]=JSON.stringify(o);}catch(e){}return;}
    // Uppdrag från läraren (uppdrag/): alla uppdrag från båda enheterna, bockarna läggs ihop, det som gått ut tas bort
    if(k==="matteportalen-uppdrag"){try{const x=JSON.parse(a[k])||{},y=JSON.parse(b[k])||{},o={},nu=Date.now(),V=7*864e5;
      for(const id of new Set([...Object.keys(x),...Object.keys(y)])){const u=x[id],v=y[id];if(!u&&!v)continue;
        const ny=!u?v:!v?u:(v.sedd||0)>(u.sedd||0)?v:u,r={...ny};
        r.klar=[...new Set([...((u&&u.klar)||[]),...((v&&v.klar)||[])])].sort((p,q)=>p-q);r.gjort={};for(const g of [(u&&u.gjort)||{},(v&&v.gjort)||{}])for(const [i,n] of Object.entries(g))r.gjort[i]=Math.max(r.gjort[i]||0,n);r.firad=!!((u&&u.firad)||(v&&v.firad));
        r.slut=Math.max((u&&u.slut)||0,(v&&v.slut)||0)||((r.tid||r.sedd||0)+V);if(r.slut<nu||!r.kod)continue;o[id]=r;}
      out[k]=JSON.stringify(o);}catch(e){}return;}
    // Mitt rum: varje plats för sig (tapet, golv, matta …), den senast ändrade vinner; gamla data utan tid: det som inte är grundvalet vinner
    if(k==="matteportalen-rum"){try{const x=JSON.parse(a[k]),y=JSON.parse(b[k]),def={tapet:"slat",golv:"tra",fonster:"dag",sang:"enkel"},o={val:{},t:{},fx:Object.assign({},y.fx||{},x.fx||{})};
      new Set([...Object.keys(x.val||{}),...Object.keys(y.val||{})]).forEach(s=>{const xv=(x.val||{})[s],yv=(y.val||{})[s],xt=(x.t||{})[s]||0,yt=(y.t||{})[s]||0,isDef=v=>v==null||v==="ingen"||v==="inget"||v===def[s];
        const wy=(xt||yt)?yt>xt:(isDef(xv)&&!isDef(yv));o.val[s]=wy?yv:xv;if(xt||yt)o.t[s]=Math.max(xt,yt);});
      new Set([...Object.keys(x.pos||{}),...Object.keys(y.pos||{})]).forEach(s=>{const xt=(x.t||{})["pos:"+s]||0,yt=(y.t||{})["pos:"+s]||0,xp=(x.pos||{})[s],yp=(y.pos||{})[s],v=yt>xt?yp:xt>yt?xp:(xp!==undefined?xp:yp);   // egna möbelplatser i huset: senast flyttad vinner
        if(v!==undefined){(o.pos=o.pos||{})[s]=v;}if(xt||yt)o.t["pos:"+s]=Math.max(xt,yt);});
      out[k]=JSON.stringify(o);}catch(e){}return;}
    // Dockhuset (mittrum/): varje möbel, vägg och läge för sig, senast ändrad vinner
    if(k==="matteportalen-hus"){try{const x=JSON.parse(a[k]),y=JSON.parse(b[k]),o={v:1,s:{},y:{},f:{},t:{}};
      for(const d of ["s","y","f"])for(const i of new Set([...Object.keys(x[d]||{}),...Object.keys(y[d]||{})])){const tx=(x.t||{})[d+":"+i]||0,ty=(y.t||{})[d+":"+i]||0,xv=(x[d]||{})[i],yv=(y[d]||{})[i];
        o[d][i]=xv===undefined||(yv!==undefined&&ty>tx)?yv:xv;if(tx||ty)o.t[d+":"+i]=Math.max(tx,ty);}
      out[k]=JSON.stringify(o);}catch(e){}return;}
    if(k==="matteportalen-mynt"){try{const x=JSON.parse(a[k]),y=JSON.parse(b[k]),o=(y.tj||0)>(x.tj||0)?y:x;
      o.kopt=[...new Set([...(x.kopt||[]),...(y.kopt||[])])];o.hi=Math.max(x.hi||0,x.sedd||0,y.hi||0,y.sedd||0);out[k]=JSON.stringify(o);}catch(e){}return;}
    if(progressOf(b[k])>progressOf(a[k]))out[k]=b[k];});
  return out;}

const snap=()=>{const o={};PKEYS.forEach(k=>{const v=lsGet(k);if(v!=null)o[k]=v;});return o;};
// håll kontot under serverns gräns: kortare historik om det behövs
function krymp(d){let s=JSON.stringify(d);if(s.length<250000)return d;const o={};
  Object.keys(d).forEach(k=>{try{const x=JSON.parse(d[k]);if(x&&x.facts)Object.keys(x.facts).forEach(f=>{if(Array.isArray(x.facts[f]))x.facts[f]=x.facts[f].slice(-3);});
    if(x&&Array.isArray(x.days))x.days=x.days.slice(-40);o[k]=JSON.stringify(x);}catch(e){o[k]=d[k];}});
  // fortfarande för stort: Kodverkstans projekt (kan ha egna bilder) stannar på enheten, stjärnorna följer med
  if(JSON.stringify(o).length>=250000&&o["mattespel-kodverkstan-v1"]){try{const x=JSON.parse(o["mattespel-kodverkstan-v1"]);o["mattespel-kodverkstan-v1"]=JSON.stringify({stars:x.stars||{}});}catch(e){}}
  return o;}
const profiler=()=>jGet("mp-profiles")||[];
const minProfil=()=>{const id=lsGet("mp-owner");return id?profiler().find(p=>p.id===id)||null:null;};
const paket=(p,d)=>({v:1,n:p.name,h:p.pinH,s:p.salt,d:krymp(d)});

async function rpc(fn,args,keep){const r=await fetch(ADR+"/rest/v1/rpc/"+fn,{method:"POST",keepalive:!!keep,
    headers:{apikey:NYCKEL,"Content-Type":"application/json"},body:JSON.stringify(args)});
  if(!r.ok)throw new Error("natet");return r.json();}

let pagar=null;
// hämta, slå ihop och skicka tillbaka. skriv = lägg också in det sammanslagna på enheten (bara startsidan)
async function synka(o={}){const p=minProfil();if(!p||!p.konto)return{ingen:true};
  if(pagar)return pagar;
  pagar=(async()=>{try{
    const r=await rpc("pp_hamta",{p_namn:p.konto.namn,p_kod:p.konto.kod});if(r.fel)return{fel:r.fel};
    const fj=(r.data&&r.data.d)||{},ihop=merge(snap(),fj);let andrad=false;
    if(o.skriv)Object.keys(ihop).forEach(k=>{if(lsGet(k)!==ihop[k]){lsSet(k,ihop[k]);andrad=true;}});
    if(JSON.stringify(fj)!==JSON.stringify(ihop)){const s=await rpc("pp_spara",{p_namn:p.konto.namn,p_kod:p.konto.kod,p_data:paket(p,ihop)},o.keep);if(s.fel)return{fel:s.fel};}
    lsSet("mp-konto-senast",String(Date.now()));return{ok:true,andrad};
  }catch(e){return{fel:"natet"};}finally{pagar=null;}})();
  return pagar;}
let tid=0;
const puffa=()=>{if(!minProfil()?.konto)return;clearTimeout(tid);tid=setTimeout(()=>synka(),1200);};
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden"&&minProfil()?.konto)synka({keep:true});});

window.MPKonto={PKEYS,merge,progressOf,snap,paket,minProfil,synka,puffa,
  skapa:p=>rpc("pp_skapa",{p_data:paket(p,snap())}),
  skapaMed:(p,d)=>rpc("pp_skapa",{p_data:paket(p,d)}),
  hamta:(n,k)=>rpc("pp_hamta",{p_namn:String(n).trim().toLowerCase(),p_kod:String(k).trim()}),
  radera:(n,k)=>rpc("pp_radera",{p_namn:n,p_kod:k}),
  senast:()=>+(lsGet("mp-konto-senast")||0)};
})();
