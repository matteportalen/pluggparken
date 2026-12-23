/* Mitt rum och Mitt hus: gemensam katalog (MPRum). Används av mittrum/ (dockhuset i 3D, även HUS och lasHus längst ner) och varlden/hus.js (huset i Pluggparken-världen, bara RUM).
   Köp sparas som "rum:plats:id" i matteportalen-mynt (MPMynt.kop i huvud.js), valen i matteportalen-rum {val,t,fx,pos}. pos = egna platser för möbler i huset {plats:[x,z,vridning]} (tid i t["pos:plats"]).
   Ett köp gäller alltså på båda ställena. rum:"lek" = i lekrummet i världens hus, annars vardagsrummet.
   Varje sak: [id, namn, emoji, pris, säsong (frivillig, se SASONGER i djur.js)]. */
window.MPRum=(function(){
const KEY="matteportalen-rum";
const RUM={
 tapet:{n:"Tapet",items:[["slat","Slät","🟦",0],["prickar","Prickig","🔵",40],["rander","Randig","〰️",40],["rutor","Rutig","🔲",60],["stjarnor","Stjärnor","⭐",120],["regnbage","Regnbåge","🌈",200]]},
 golv:{n:"Golv",items:[["tra","Trägolv","🪵",0],["rutigt","Rutigt golv","🏁",40],["blatt","Blått golv","🟦",50],["gras","Gräsmatta","🌱",120]]},
 fonster:{n:"Fönster",items:[["dag","Dagsljus","☀️",0],["kvall","Solnedgång","🌇",60],["natt","Stjärnnatt","🌙",100],["hav","Havsutsikt","🌊",120],["rymd","Rymden","🪐",250],["sno","Snöig kväll","❄️",100,"jul"]]},
 sang:{n:"Säng",items:[["enkel","Säng","🛏️",0],["hangmatta","Hängmatta","🏝️",120],["himmel","Himmelssäng","👑",150],["raket","Raketsäng","🚀",300]]},
 tak:{n:"I taket",items:[["inget","Inget","➖",0],["lampa","Taklampa","💡",40],["slinga","Ljusslinga","✨",80],["disco","Discokula","🪩",200],["hjartslinga","Hjärtslinga","💕",80,"hjarta"]]},
 matta:{n:"Matta",items:[["ingen","Ingen","➖",0],["rund","Rund matta","🟠",30],["fluffig","Fluffig matta","☁️",50],["regnbage","Regnbågsmatta","🌈",80],["handduk","Badlakan","🏖️",50,"sommar"]]},
 hylla:{n:"Hylla",items:[["ingen","Ingen","➖",0],["bok","Bokhylla","📚",60],["leksak","Leksakshylla","🧸",90],["akvarium","Akvarium","🐠",180],["pumpor","Pumpalyktor","🎃",90,"halloween"]]},
 tavla:{n:"Tavla",items:[["ingen","Ingen","➖",0],["sol","Soltavla","🌞",30],["karta","Världskarta","🗺️",50],["portratt","Porträtt","🖼️",80],["hjarta","Hjärttavla","💖",40,"hjarta"]]},
 vaxt:{n:"Växt",items:[["ingen","Ingen","➖",0],["kaktus","Kaktus","🌵",30],["kruk","Krukväxt","🪴",40],["palm","Palm","🌴",90],["julgran","Julgran","🎄",120,"jul"],["paskris","Påskris","🪶",80,"pask"],["solros","Solros","🌻",60,"sommar"]]},
 husdjur:{n:"Husdjur",items:[["ingen","Inget","➖",0],["hamster","Hamster","🐹",100],["fagel","Fågel i bur","🐦",120],["robot","Liten robot","🤖",150],["spoke","Litet spöke","👻",120,"halloween"],["kyckling","Kyckling","🐥",100,"pask"]]},
 gardin:{n:"Gardiner",d3:true,items:[["rod","Röda","🟥",0],["bla","Blå","🟦",30],["randig","Randiga","🦓",50],["prickig","Prickiga","🔴",50],["regnbage","Regnbåge","🌈",80]]},
 soffa:{n:"Soffa",d3:true,items:[["ingen","Ingen","➖",0],["soffa","Soffa","🛋️",80],["sacco","Saccosäck","🫘",50],["fatolj","Fåtölj","💺",60]]},
 bord:{n:"Bord",d3:true,items:[["ingen","Inget","➖",0],["bord","Bord och stolar","🪑",60],["kalas","Kalasbord","🎂",120]]},
 kyl:{n:"Kylskåp",d3:true,items:[["ingen","Inget","➖",0],["vit","Kylskåp","🧊",80],["retro","Retrokyl","🍒",130]]},
 spis:{n:"Spis",d3:true,items:[["ingen","Ingen","➖",0],["spis","Spis","🍳",80],["pizza","Pizzaugn","🍕",150]]},
 tvatt:{n:"Tvättmaskin",d3:true,items:[["ingen","Ingen","➖",0],["tvatt","Tvättmaskin","🫧",90]]},
 tv:{n:"Tv",d3:true,items:[["ingen","Ingen","➖",0],["tv","Tv","📺",120],["spel","Tv-spel","🎮",200]]},
 kompis:{n:"Kompis",d3:true,items:[["ingen","Ingen","➖",0],["katt","Katt","🐱",150],["hund","Hund","🐶",150],["kanin","Kanin","🐰",120],["skoldpadda","Sköldpadda","🐢",100],["pingvin","Pingvin","🐧",200]]},
 musik:{n:"Musik",d3:true,rum:"lek",items:[["ingen","Inget","➖",0],["piano","Piano","🎹",150],["trummor","Trumset","🥁",150],["xylofon","Xylofon","🎶",90]]},
 lek:{n:"Lek",d3:true,rum:"lek",items:[["ingen","Inget","➖",0],["studsmatta","Studsmatta","🤸",120],["bollhav","Bollhav","🔴",150]]},
 teleskop:{n:"Teleskop",d3:true,rum:"lek",items:[["ingen","Inget","➖",0],["teleskop","Teleskop","🔭",120]]}};
const START={tapet:"slat",golv:"tra",fonster:"dag",sang:"enkel",tak:"inget",matta:"ingen",hylla:"ingen",tavla:"ingen",vaxt:"ingen",husdjur:"ingen",gardin:"rod",soffa:"ingen",bord:"ingen",kyl:"ingen",spis:"ingen",tvatt:"ingen",tv:"ingen",kompis:"ingen",musik:"ingen",lek:"ingen",teleskop:"ingen"};
function las(){try{const d=JSON.parse(localStorage.getItem(KEY)||"{}");return{val:Object.assign({},START,d.val||{}),t:d.t||{},fx:Object.assign({lampa:true,gardin:false},d.fx||{}),pos:d.pos||{}};}catch(e){return{val:Object.assign({},START),t:{},fx:{lampa:true,gardin:false}};}}
function spara(d){try{localStorage.setItem(KEY,JSON.stringify(d));}catch(e){}}
/* Dockhuset (mittrum/): rum man bygger till, husets färg och möbler som bara finns där. Priserna på rummen är sparmål. */
const HUS={
 bygge:{n:"Bygg ut",items:[["veranda","Veranda","🪴",150],["kok","Kök","🍳",200],["tradgard","Trädgård","🌳",200],["lek","Lekrum","🎈",250],["sovrum","Extrarum","🛋️",350],["vind","Vind","⭐",500]]},
 fasad:{n:"Husets färg",items:[["rod","Rött hus","🟥",0],["gul","Gult hus","🟨",60],["bla","Blått hus","🟦",60],["gron","Grönt hus","🟩",60],["rosa","Rosa hus","🌸",80],["svart","Svart hus","⬛",80]]},
 byra:{n:"Förvaring",items:[["byra","Byrå","🗄️",50],["garderob","Garderob","🚪",90],["klocka","Golvur","🕰️",110]]},
 skriv:{n:"Skrivbord",items:[["bord","Skrivbord","✏️",70],["dator","Dator","🖥️",140]]},
 lampa:{n:"Lampa",items:[["golv","Golvlampa","💡",40],["lava","Lavalampa","🫧",60],["stake","Adventsstake","🕯️",60,"jul"]]},
 kul:{n:"Kul",items:[["gunghast","Gunghäst","🐴",70],["klossar","Byggklossar","🧱",60],["staffli","Staffli","🎨",80],["talt","Tält","⛺",110],["flipper","Flipperspel","🕹️",160],["jukebox","Jukebox","🎵",180],["klappar","Julklappar","🎁",60,"jul"],["agg","Jätteägg","🥚",80,"pask"]]},
 egen:{n:"Egna tavlor",items:[["a","Min tavla","🖼️",30],["b","Min andra tavla","🖼️",40],["c","Min stora tavla","🖼️",60]]},
 ute:{n:"Ute",items:[["blomlada","Blomlåda","🌷",30],["snurra","Vindsnurra","🌀",40],["mal","Fotbollsmål","🥅",60],["fagelbad","Fågelbad","🐦",60],["sandlada","Sandlåda","🏖️",70],["grill","Grill","🌭",80],["eld","Eldstad","🔥",80],["parasoll","Utebord","⛱️",120],["gunga","Gunga","🌳",140],["damm","Damm","🐸",150],["vaxthus","Växthus","🍅",160],["koja","Lekstuga","🏡",250],
  ["snogubbe","Snögubbe","⛄",80,"jul"],["snolykta","Snölykta","🕯️",40,"sportlov"],["pulka","Pulka","🛷",60,"sportlov"],["iglu","Iglu","🧊",140,"sportlov"],["stang","Midsommarstång","🌼",150,"midsommar"],["langbord","Midsommarbord","🍓",110,"midsommar"],["pool","Plaskpool","💦",120,"sommar"],["jattepumpa","Jättepumpa","🎃",80,"halloween"]]},
 trofe:{n:"Troféhylla",items:[["hylla","Troféhylla","🏆",0]]}};
/* saker som hör till ett rum: rummet måste finnas först. Den som köpte sakerna i det gamla huset får rummet på köpet. */
const KRAV={kyl:["kok"],spis:["kok"],tvatt:["kok"],musik:["lek"],lek:["lek"],teleskop:["lek"],ute:["tradgard","veranda"]};
const FORST={sovrum:["kok"],vind:["lek","sovrum"]};
const item=(slot,id)=>{const r=RUM[slot]||HUS[slot];return r&&r.items.find(x=>x[0]===id);};
const sasong=()=>window.sasongNu?sasongNu():null;
const kanKopa=it=>!it[4]||(window.sasongerNu?sasongerNu():[]).some(s=>s.id===it[4]);
const owned=(slot,id)=>{const it=item(slot,id);return !it||!it[3]||!!(window.MPMynt&&(MPMynt.get().kopt||[]).includes("rum:"+slot+":"+id));};
/* Dockhusets egen nyckel matteportalen-hus {v:1, s:{"sang:enkel":[rum,x,z,vridning] eller 0 = undanlagd}, y:{"hem:tapet":"prickar"}, f:{lägen}, t:{"s:…"|"y:…"|"f:…":tid}}. Konto.js slår ihop per sak, senaste tiden vinner.
   Saknas nyckeln flyttas valen från det gamla rummet in. Inget sparas förrän eleven ändrar något. */
const HKEY="matteportalen-hus";
const kopt=()=>(window.MPMynt&&MPMynt.get().kopt)||[];
function harRum(id){const k=kopt();return id==="hem"||k.includes("rum:bygge:"+id)||Object.keys(KRAV).some(s=>s!=="ute"&&KRAV[s].includes(id)&&k.some(x=>x.startsWith("rum:"+s+":")));}
const START_PLATS={sang:["hem",-1.95,-1.35,0],matta:["hem",.2,.75,0],hylla:["hem",.95,-2.1,0],vaxt:["hem",-3,.9,0],tavla:["hem",1,2.7,0],tak:["hem",0,0,0],husdjur:["hem",2.85,-.1,0],soffa:["hem",1.7,.5,0],tv:["hem",-1.9,1.3,0],kompis:["hem",.8,1.2,0],
 bord:["kok",.3,.6,0],kyl:["kok",-2.8,-1.75,0],spis:["kok",-1.4,-1.75,0],tvatt:["kok",0,-1.75,0],musik:["lek",-2,-1.4,0],lek:["lek",1.4,.6,0],teleskop:["lek",-2.6,1,0]};
function lasHus(){let d=null;try{d=JSON.parse(localStorage.getItem(HKEY)||"null");}catch(e){}
 if(d&&d.s)return{v:1,s:d.s,y:d.y||{},f:d.f||{},t:d.t||{}};
 const g=las(),o={v:1,s:{},y:{},f:{},t:{}},nej=v=>!v||v==="ingen"||v==="inget";
 for(const p of ["tapet","golv","fonster","gardin"])o.y["hem:"+p]=owned(p,g.val[p])?g.val[p]:START[p];
 for(const p in START_PLATS){const v=g.val[p];if(nej(v)||!item(p,v)||!owned(p,v))continue;const q=START_PLATS[p].slice();if(!harRum(q[0]))q[0]="hem";o.s[p+":"+v]=q;}
 if(!g.t||!Object.keys(o.s).some(k=>k.startsWith("tavla:")))o.s["trofe:hylla"]=["hem",1,2.6,0];
 return o;}
function sparaHus(d){try{localStorage.setItem(HKEY,JSON.stringify(d));}catch(e){}window.MPKonto&&MPKonto.puffa&&MPKonto.puffa();}
return{HUS,KRAV,FORST,HKEY,harRum,lasHus,sparaHus,KEY,RUM,START,las,spara,item,kanKopa,owned,sasong};
})();
