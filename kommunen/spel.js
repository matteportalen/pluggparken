/* Styr kommunen: reglerna. Ingen grafik. Ett mynt är ungefär fem kronor av varje hundralapp i en kommuns budget. */
export const OMR=[
 {id:"skola",n:"Skola och förskola",k:"Skolan",b:8,lag:1},
 {id:"omsorg",n:"Omsorg om äldre",k:"Omsorgen",b:6,lag:1},
 {id:"gator",n:"Gator och vatten",k:"Gatorna",b:2,lag:1},
 {id:"brand",n:"Räddningstjänst",k:"Räddnings\u00ADtjänsten",b:1,lag:1},
 {id:"bibl",n:"Bibliotek",k:"Biblioteket",b:1,lag:1},
 {id:"bad",n:"Badhus och idrott",k:"Badhuset",b:1,lag:0},
 {id:"park",n:"Parker och lekplatser",k:"Parkerna",b:1,lag:0}];
const O=Object.fromEntries(OMR.map(o=>[o.id,o]));export const omr=id=>O[id];
/* så mycket ändras nivån per mynt för lite eller för mycket */
const MIN={skola:11,omsorg:12,gator:18,brand:26,bibl:26,bad:28,park:26},PLUS={skola:8,omsorg:8,gator:12,brand:15,bibl:16,bad:18,park:18};
const k=(x,a=0,b=100)=>Math.max(a,Math.min(b,x));
/* invånarna. vikt: vad de bryr sig om. rost: får rösta (18 år) */
export const FOLK=[
 {id:"elsa",n:"Elsa",a:10,v:{skola:5,park:2,bad:2},f:"#d6336c",h:"#6b3f1d",s:"#f1c7a3"},
 {id:"omar",n:"Omar",a:38,v:{skola:5,gator:2,park:1},y:"lärare",f:"#2f7de1",h:"#1d1a1a",s:"#c98f62"},
 {id:"birgit",n:"Birgit",a:81,v:{omsorg:6,bibl:2,gator:1},y:"pensionär",f:"#7b4fa0",h:"#e4e4e8",s:"#f3cfb3"},
 {id:"jonas",n:"Jonas",a:45,v:{gator:5,brand:2,skatt:3},y:"kör taxi",f:"#1e7d5a",h:"#8a5a2b",s:"#efc19b"},
 {id:"amina",n:"Amina",a:33,v:{skola:3,omsorg:4,park:1},y:"undersköterska",f:"#12879b",h:"#2a1c16",s:"#a9704a"},
 {id:"nils",n:"Nils",a:19,v:{bad:5,bibl:2,park:2},y:"simtränare",f:"#e07a1f",h:"#d9a441",s:"#f5d0b0"},
 {id:"karin",n:"Karin",a:52,v:{gator:3,skatt:5,park:1},y:"har en egen firma",f:"#a3392e",h:"#5b3a26",s:"#eebf9d"},
 {id:"per",n:"Per",a:67,v:{omsorg:4,brand:3,skatt:2},y:"bor på landet",f:"#4b6b2f",h:"#b9b2a8",s:"#efc6a6"},
 {id:"lin",n:"Lin",a:29,v:{bibl:4,park:3,skola:2},y:"studerar",f:"#c2255c",h:"#171315",s:"#edc49a"},
 {id:"sara",n:"Sara",a:41,v:{skola:4,bad:2,skatt:2},y:"har tre barn",f:"#3d5afe",h:"#a8541f",s:"#f3caa8"}];
/* tre röster per område: dåligt, helt okej, riktigt bra */
const T={skola:["Klasserna är för stora och böckerna räcker inte.","Skolan fungerar som den ska.","Skolan är jättebra nu!"],omsorg:["Hemtjänsten hinner knappt säga hej.","De äldre får den hjälp de behöver.","På äldreboendet har de tid för både promenad och prat."],gator:["Det är gropar överallt i gatorna!","Gatorna är okej. Någon grop här och där.","Vägarna är fina och cykelbanan är ny."],brand:["Tänk om det brinner, och ingen hinner fram!","Brandbilen kommer när den behövs.","Räddningstjänsten är snabb. Det känns tryggt."],bibl:["Biblioteket har nästan alltid stängt.","Biblioteket är öppet när jag behöver det.","Biblioteket har fått massor av nya böcker."],bad:["Badhuset är slitet och stängt för det mesta.","Badhuset är öppet, och simskolan är i gång.","Badhuset är toppen, vi är där varje vecka."],park:["Lekplatsen är trasig och parken full av skräp.","Parken är en bra plats att vara på.","Vilka fina parker! Dit går jag varje dag."],skatt:["Skatten är för hög, tycker jag.","Skatten är rimlig, tycker jag.","Skatten är låg. Det märks i plånboken."]};
export const SKATT=[{n:"Låg",m:-1,g:74},{n:"Lagom",m:0,g:54},{n:"Hög",m:1,g:40}];
/* händelser. val: {t, kost, folj(s)} s = läget. svar: vad som händer */
const upp=(s,o,d)=>{s.niv[o]=k(s.niv[o]+d)};
export const HANDELSER={
 familjer:{o:"skola",r:"Nya familjer flyttar in",t:"Fler barn ska gå i skolan. Men fler vuxna betalar också skatt.",val:[{t:"Bygg fler klassrum",kost:2,s:"Klassrummen är klara när skolan börjar.",f(s){s.behov.skola++;s.ink++;upp(s,"skola",6)}},{t:"Fler elever i varje klass",kost:0,s:"Det blir trångt och stökigt i klasserna.",f(s){s.behov.skola++;s.ink++;upp(s,"skola",-16)}}]},
 tak:{o:"bad",r:"Taket på badhuset läcker",t:"Det droppar i omklädningsrummen, och delar av badet är avstängt.",val:[{t:"Byt hela taket",kost:2,s:"Nu håller taket i många år.",f(s){upp(s,"bad",14)}},{t:"Lappa hålet",kost:1,s:"Det håller ett tag, men badhuset är fortfarande slitet.",f(s){upp(s,"bad",-10)}},{t:"Stäng badhuset",kost:0,s:"Simskolan får flytta till grannkommunen.",f(s){upp(s,"bad",-55)}}]},
 sno:{o:"gator",r:"Snökaos",t:"Det har snöat i fyra dygn. Bussar står stilla, och äldre kan inte gå ut.",val:[{t:"Kalla in fler plogbilar",kost:1,s:"På två dagar är alla gator plogade.",f(s){upp(s,"gator",6)}},{t:"Vänta tills det smälter",kost:0,s:"Det tar tre veckor. Hemtjänsten har svårt att komma fram.",f(s){upp(s,"gator",-24);upp(s,"omsorg",-10)}}]},
 skate:{o:"park",r:"De unga vill ha en skatepark",t:"300 unga har skrivit på en lista. De saknar någonstans att vara.",val:[{t:"Bygg en stor park",kost:2,s:"Invigningen blir en fest för hela kommunen.",f(s){upp(s,"park",26);s.skate=2}},{t:"Bygg med föreningen",kost:1,s:"Föreningen hjälper till, och det blir en mindre park.",f(s){upp(s,"park",14);s.skate=1}},{t:"Säg nej",kost:0,s:"De unga blir besvikna. De tycker att ingen lyssnar.",f(s){upp(s,"park",-8);s.arg.nils=(s.arg.nils||0)-14;s.arg.elsa=(s.arg.elsa||0)-14}}]},
 ror:{o:"gator",r:"Vattenläcka på Storgatan",t:"Ett rör från 1950-talet har gått sönder. Många hus saknar vatten.",val:[{t:"Byt alla gamla rör",kost:2,s:"Det dammar och låter i ett halvår, men sedan är det klart.",f(s){upp(s,"gator",16)}},{t:"Laga bara läckan",kost:1,s:"Vattnet är tillbaka. Resten av rören är lika gamla.",f(s){upp(s,"gator",-6)}},{t:"Kör ut vatten i tankbil",kost:0,s:"Folk får hämta vatten i dunkar. De är arga.",f(s){upp(s,"gator",-34)}}]},
 foretag:{o:"park",r:"Ett företag vill bygga i parken",t:"Företaget vill köpa marken och bygga ett lager. Det ger jobb men parken försvinner.",val:[{t:"Sälj parken",kost:-2,s:"Kommunen får pengar och nya jobb, men träden är borta.",f(s){upp(s,"park",-34);s.ink++;s.lager=1}},{t:"Erbjud en annan plats",kost:1,s:"Lagret byggs vid motorvägen. Parken är kvar.",f(s){s.ink++;upp(s,"park",4)}},{t:"Säg nej",kost:0,s:"Företaget flyttar till grannkommunen.",f(s){s.arg.karin=(s.arg.karin||0)-14}}]},
 fabrik:{o:"skatt",r:"Fabriken stänger",t:"200 personer förlorar jobbet. Då får kommunen in mindre skatt.",val:[{t:"Locka hit nya företag",kost:1,s:"Efter ett tag öppnar två mindre företag i lokalerna.",f(s){s.ink--}},{t:"Spara och vänta",kost:0,s:"Flera familjer flyttar till andra kommuner.",f(s){s.ink-=2}}]},
 aldre:{o:"omsorg",r:"Fler blir riktigt gamla",t:"Fler behöver hjälp varje dag, och kön till äldreboendet växer.",val:[{t:"Bygg ut äldreboendet",kost:2,s:"Tolv nya rum, och alla får plats.",f(s){s.behov.omsorg++;upp(s,"omsorg",12)}},{t:"Mer hjälp i hemmet",kost:1,s:"Fler får bo kvar hemma, men personalen har bråttom.",f(s){s.behov.omsorg++;upp(s,"omsorg",0)}},{t:"Låt dem vänta",kost:0,s:"Kön blir ett halvår lång.",f(s){s.behov.omsorg++;upp(s,"omsorg",-20)}}]},
 brand:{o:"brand",r:"Skogen brinner!",t:"",auto:1,val:[{t:"Skicka alla som finns",kost:0,s:"",f(s){if(s.niv.brand>=50){this.s="Räddningstjänsten är väl utrustad. Branden släcks innan den når husen.";upp(s,"brand",-4)}else{this.s="Det finns för få bilar och brandmän. Elden hinner ta en bit av parken och två hus.";upp(s,"park",-30);upp(s,"brand",-6);s.brunnet=1}}}]}};
HANDELSER.brand.t="Det är torrt i markerna, och elden sprider sig mot husen. Nu märks det vad du har satsat på räddningstjänsten.";
export const LAGEN={
 ar1:{ar:1,ink:21,start:55,ev:[]},
 ar4:{ar:4,ink:21,start:56,ev:[["familjer"],["tak","ror"],["skate","foretag"]]},
 tuff:{ar:4,ink:22,start:55,ev:[["fabrik"],["sno","ror"],["aldre"],["brand"]].slice(0,4)}};
export const nytt=(id,r=Math.random)=>{const L=LAGEN[id],s={id,ar:1,ink:L.ink,spar:0,skatt:1,niv:{},behov:{},arg:{},plan:{},ev:L.ev.map(e=>e[r()*e.length|0]),hist:[]};OMR.forEach((o,i)=>{s.niv[o.id]=L.start+[-3,5,-6,4,7,-7,1][i];s.behov[o.id]=o.b;s.plan[o.id]=0});return s};
export const inkomst=s=>s.ink+SKATT[s.skatt].m+s.spar;
export const satsat=s=>OMR.reduce((a,o)=>a+s.plan[o.id],0);
/* hur nöjd är en invånare, 0–100 */
export const nojd=(s,p)=>{let a=0,b=0;for(const[o,v]of Object.entries(p.v)){a+=v*(o==="skatt"?SKATT[s.skatt].g:s.niv[o]);b+=v}if(!p.v.skatt){a+=.8*SKATT[s.skatt].g;b+=.8}/* när skolan eller något annat som lagen kräver rasar blir alla oroliga */return k(50+(a/b-51)*1.6+(s.arg[p.id]||0)-7*varna(s).length)};
/* det som påverkar personen mest just nu */
export const tycker=(s,p)=>{const g=nojd(s,p)>=50;let q=null,w=-1e9;for(const[o,v]of Object.entries(p.v)){const n=o==="skatt"?SKATT[s.skatt].g:s.niv[o],m=(g?n-45:55-n)*(v+2);if(m>w){w=m;q=[o,n]}}const[o,n]=q,i=g?(n>=68?2:1):n<52?0:1;return{o,t:T[o][i]}};
/* kör ett år. ger ändringarna */
export const kor=s=>{const fore={...s.niv},tot=inkomst(s),kvar=tot-satsat(s);for(const o of OMR){const d=s.plan[o.id]-s.behov[o.id];s.niv[o.id]=k(s.niv[o.id]+(d<0?d*MIN[o.id]:d*PLUS[o.id]*(s.niv[o.id]>75?.6:1)))}s.spar=Math.max(0,Math.min(3,kvar));for(const i in s.arg)s.arg[i]=Math.round(s.arg[i]*.6);s.hist.push({plan:{...s.plan},skatt:s.skatt});return{fore,efter:{...s.niv}}};
export const varna=s=>OMR.filter(o=>o.lag&&s.niv[o.id]<30);
/* hundra väljare: tio av varje sort, barnen räknas inte */
export const val=(s,r=Math.random)=>{const V=[];for(const p of FOLK.filter(p=>p.a>=18)){const n=nojd(s,p);for(let i=0;i<11;i++)V.push({p,ja:n+(r()+r()+r()-1.5)*26>=50})}V.push({p:FOLK[2],ja:nojd(s,FOLK[2])>=50});return V};
export const stjarnor=(s,ja)=>{const lagst=Math.min(...OMR.map(o=>s.niv[o.id]));return[s.id==="ar1"?OMR.every(o=>s.niv[o.id]>=40)&&FOLK.filter(p=>nojd(s,p)>=50).length>=6:ja>50,OMR.every(o=>!o.lag||s.niv[o.id]>=45),lagst>=45]};
/* Vem bestämmer? kommun, region eller stat */
export const SAMTAL=[
 {t:"Det är en stor grop i gatan utanför mitt hus.",a:"kommun",r:"Kommunen sköter de flesta gator i en stad."},
 {t:"Jag vill söka plats på förskolan till min dotter.",a:"kommun",r:"Kommunen ser till att det finns förskolor och skolor."},
 {t:"Mormor behöver hjälp hemma med maten.",a:"kommun",r:"Hemtjänst och äldreboenden är kommunens jobb."},
 {t:"Gungan på lekplatsen är trasig!",a:"kommun",r:"Lekplatser och parker sköts av kommunen."},
 {t:"När hämtar ni soporna på vår gata?",a:"kommun",r:"Kommunen ansvarar för hushållens sopor."},
 {t:"Varför har biblioteket stängt på lördagar?",a:"kommun",r:"Varje kommun ska ha ett bibliotek och bestämmer när det är öppet."},
 {t:"Jag vill bygga ett garage. Vem ger mig lov?",a:"kommun",r:"Kommunen ger bygglov."},
 {t:"Jag har ont i halsen och vill träffa en läkare.",a:"region",r:"Regionen sköter vårdcentraler och sjukhus."},
 {t:"När får jag tid för min operation på sjukhuset?",a:"region",r:"Sjukhusen hör till regionen."},
 {t:"Var gör man barnvaccinationer innan skolan börjar?",a:"region",r:"Barnavårdscentralen, BVC, hör till regionen."},
 {t:"Min tand gör ont. Jag är tolv år.",a:"region",r:"Regionen ser till att barn får gratis tandvård."},
 {t:"Någon har stulit min cykel. Jag vill anmäla det.",a:"stat",r:"Polisen hör till staten."},
 {t:"Jag behöver ett nytt pass.",a:"stat",r:"Pass skaffar man hos polisen, som hör till staten."},
 {t:"Jag vill byta efternamn.",a:"stat",r:"Namnbyten sköts av Skatteverket, som hör till staten."},
 {t:"Vem bestämmer över Sveriges militär?",a:"stat",r:"Försvaret är statens jobb."},
 {t:"Vem bestämmer vilka lagar som gäller i hela landet?",a:"stat",r:"Riksdagen stiftar lagarna. Den hör till staten."}];
export const HUS={kommun:{n:"Kommunen",t:"Skola, omsorg, gator"},region:{n:"Regionen",t:"Sjukhus och vård"},stat:{n:"Staten",t:"Polis, lagar, försvar"}};
