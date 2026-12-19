/* Egna ljudmotorer. Web Audios bandbegränsade oscillatorer fungerar även offline. */
(function(){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(+v)?+v:a));
const defaults={flavor:0,trim:50,ping:0,kit:0,cut:62,res:18,attack:8,decay:32,sustain:65,release:32,color:45,motion:18,rate:28,echo:18,space:20,vol:70};
const modules=[
{id:'glod',name:'Glöd',tag:'ANALOG POLYSYNT',color:'#ff985d',desc:'Två förstämda oscillatorer, subbas och ett dubbelt lågpassfilter.',presets:[['Varm puls',{cut:48,color:35}],['Syrlig bas',{cut:26,res:72,attack:0,decay:22,sustain:22,release:8,color:72}],['Mässing',{cut:58,attack:12,decay:30,sustain:58,color:42}]]},
{id:'prisma',name:'Prisma',tag:'FM · METALL & GLAS',color:'#b69bff',desc:'Frekvensmodulation med levande övertoner: från elpiano till metall.',presets:[['Glasregn',{color:58,attack:0,decay:65,sustain:12,release:55,cut:88}],['Elektriska tangenter',{color:25,attack:0,decay:40,sustain:24,release:25}],['Metallverk',{color:90,res:30,cut:83,motion:38}]]},
{id:'svav',name:'Sväv',tag:'BRED PAD · STEREO',color:'#70dacf',desc:'Fem svävande oscillatorer som långsamt rör sig genom filtret.',presets:[['Norrsken',{attack:55,release:75,cut:48,motion:40,space:65}],['Ljushav',{attack:35,release:65,cut:78,color:65,space:48}],['Mörk materia',{attack:62,release:80,cut:25,color:80,motion:60}]]},
{id:'strang',name:'Sträng',tag:'FYSISK MODELL · PLOCK',color:'#f1ce7b',desc:'En beräknad sträng: ett kort brusanslag cirkulerar och dämpas.',presets:[['Träharpa',{attack:0,color:35,decay:55,sustain:0,release:30,cut:78}],['Ståltråd',{attack:0,color:88,decay:72,sustain:0,release:48,cut:92}],['Dämpad',{attack:0,color:12,decay:18,sustain:0,release:8,cut:48}]]},
{id:'katedral',name:'Katedral',tag:'ADDITIV ORGEL',color:'#f39fbd',desc:'Sex harmoniska register bildar en orgel med rörelse i filtret.',presets:[['Valv',{attack:12,color:58,sustain:90,release:50,space:62}],['Ljus orgel',{attack:0,color:85,sustain:85,release:15,cut:88}],['Djup andning',{attack:40,color:15,sustain:90,release:65,cut:45}]]},
{id:'korn',name:'Korn',tag:'SYNTETISKA LJUDKORN',color:'#96d47b',desc:'Små överlappande ljudkorn med spridd tonhöjd och stereoplacering.',presets:[['Stjärnstoft',{attack:25,color:65,decay:55,release:65,space:65,motion:55}],['Frusna vågor',{attack:52,color:32,release:72,motion:28,space:50}],['Pulver',{attack:0,color:90,decay:22,sustain:20,release:22,motion:70}]]},
/* 7 nya kassett-motorer (dec 2026) */
{id:'vokal',name:'Vokal',ikon:'🗣️',tag:'FORMANT · ROBOTKÖR',color:'#ff7eb6',desc:'Tre formantfilter morfar mellan A, E, I, O och U med KLANG-ratten.',presets:[['Rymdkör',{attack:28,decay:40,sustain:85,release:55,color:18,cut:88,motion:30,rate:36,space:55,trim:64}],['Robotröst',{attack:2,decay:25,sustain:80,release:18,color:55,cut:92,motion:18,rate:48,space:18,trim:68}],['Pratande bas',{attack:0,decay:35,sustain:65,release:16,color:84,cut:76,res:32,motion:45,rate:22,space:8,trim:72}]]},
{id:'syra',name:'Syra',ikon:'🧪',tag:'ACID · RESONANT BAS',color:'#a7e055',desc:'Bubblande självsvängande filter med snabb svep-snärt och analog mättnad.',presets:[['Syra-squelch',{attack:0,decay:26,sustain:18,release:10,cut:36,res:82,color:65,motion:12,space:10,trim:44}],['Tekno-syra',{attack:0,decay:18,sustain:12,release:8,cut:44,res:88,color:85,motion:0,echo:24,space:8,trim:42}],['Gummibas',{attack:0,decay:34,sustain:32,release:14,cut:28,res:64,color:32,motion:20,space:6,trim:46}]]},
{id:'vag',name:'Vågtabell',ikon:'🌊',tag:'WAVETABLE · MORF',color:'#4cc3ff',desc:'Åtta olika vågformer (glas, orgel, metall, wobble) som morfar med KLANG.',presets:[['Wobble-bas',{attack:0,decay:42,sustain:72,release:16,cut:58,res:48,color:68,motion:75,rate:44,space:8,trim:48}],['Krystall-lead',{attack:2,decay:38,sustain:55,release:32,cut:86,res:16,color:22,motion:18,echo:28,space:36,trim:50}],['Digital-clav',{attack:0,decay:24,sustain:14,release:12,cut:82,res:22,color:46,motion:0,echo:12,space:14,trim:52}]]},
{id:'arkad',name:'Arkad',ikon:'👾',tag:'8-BIT · ACKORD-ARP',color:'#ffd24d',desc:'Tv-spelsmotor med pulsvåg och blixtsnabbt inbyggt 8-bitars ackord-arpeggio.',presets:[['Arkad-ackord',{attack:0,decay:28,sustain:75,release:10,cut:95,color:62,motion:10,echo:14,space:10,trim:40}],['Boss-lead',{attack:0,decay:20,sustain:85,release:8,cut:96,color:28,motion:35,rate:68,echo:18,space:8,trim:40}],['Spelbas',{attack:0,decay:22,sustain:65,release:8,cut:64,color:8,motion:0,echo:0,space:4,trim:46}]]},
{id:'sitar',name:'Sitar',ikon:'🪕',tag:'SURRSTRÄNG & RÖR',color:'#ff9f43',desc:'Surrande sitar-sträng, ihåliga metallrör och träig marimba.',presets:[['Indisk sitar',{attack:0,decay:58,sustain:22,release:38,cut:84,res:28,color:76,motion:25,rate:32,space:34,trim:52}],['Metallrör',{attack:0,decay:52,sustain:8,release:46,cut:90,color:42,motion:0,echo:22,space:42,trim:50}],['Trämarimba',{attack:0,decay:24,sustain:0,release:18,cut:76,color:14,motion:0,echo:12,space:24,trim:56}]]},
{id:'blas',name:'Blås',ikon:'🌬️',tag:'FLÖJT & TRÄBLÅS',color:'#5ce1e6',desc:'Mjukt blåsbrus i anslaget, varm träton och levande andningsvibrato.',presets:[['Panflöjt',{attack:16,decay:35,sustain:78,release:34,cut:78,color:48,motion:28,rate:38,echo:24,space:48,trim:56}],['Rymdblås',{attack:30,decay:45,sustain:82,release:58,cut:70,color:72,motion:40,rate:26,echo:32,space:62,trim:54}],['Varm klarinett',{attack:10,decay:28,sustain:85,release:22,cut:62,color:20,motion:18,rate:34,echo:8,space:24,trim:52}]]},
{id:'kaos',name:'FM-Kaos',ikon:'⚡',tag:'3-OP FM · VILD',color:'#c58bff',desc:'Korskopplad FM-synt: från skimrande klockor till laser och rå industrial-bas.',presets:[['FM-Glock',{attack:0,decay:55,sustain:10,release:52,cut:92,color:38,motion:10,echo:26,space:44,trim:46}],['Rymd-laser',{attack:0,decay:32,sustain:24,release:24,cut:90,res:32,color:74,motion:58,rate:62,echo:34,space:32,trim:42}],['Kaos-bas',{attack:0,decay:30,sustain:55,release:14,cut:56,res:36,color:92,motion:22,rate:28,space:8,trim:40}]]},
{id:'wub',name:'Dubstep',ikon:'🔊',tag:'BPM-WOBBLE · GROWL',color:'#38ef7d',desc:'Tempo-synkad dubstep-wobble och monster-growl med ren sub-bas. FART växlar 1/2, 1/4, 1/8, triol och 1/16.',presets:[['Dubstep Wobble',{attack:0,decay:40,sustain:82,release:14,cut:44,res:56,color:34,motion:86,rate:48,space:8,trim:74}],['Monster-Growl',{attack:0,decay:36,sustain:78,release:14,cut:52,res:64,color:84,motion:90,rate:62,echo:14,space:14,trim:72}],['Triol-Wobble',{attack:0,decay:34,sustain:80,release:12,cut:48,res:60,color:52,motion:92,rate:78,echo:10,space:10,trim:72}]]},
{id:'kor',name:'Kör',ikon:'🧘',tag:'MONGOLISK STRUPSÅNG',color:'#f6b93b',desc:'Mongolisk strupsång (Sygyt, Khöömii & Kargyraa): djup glottis-drönare och smal visslande övertonsmelodi. KLANG växlar stil, RÖRELSE styr övertonerna och FART sätter tempot.',presets:[['Sygyt (Överton)',{attack:16,decay:42,sustain:90,release:46,color:24,cut:95,res:12,motion:78,rate:36,echo:26,space:56,trim:92}],['Rytmisk Khöömii',{attack:4,decay:30,sustain:86,release:28,color:52,cut:95,res:12,motion:92,rate:54,echo:20,space:48,trim:94}],['Kargyraa (Djup)',{attack:22,decay:50,sustain:92,release:54,color:8,cut:90,res:12,motion:64,rate:24,echo:18,space:52,trim:88}],['Stäppsång',{attack:24,decay:48,sustain:90,release:64,color:78,cut:95,res:12,motion:68,rate:28,echo:32,space:68,trim:88}]]}
];
/* Trumkitens ljud: inte längre ett syntljud (nov 2026) utan valbara ljud i trummaskinens spår (PPSyntLjud.trumkit). */
const trumkitModul={id:'slagverk',name:'Slagverk',tag:'TRUMKIT · 16 SLAGLJUD',color:'#ffba71',desc:'Varje pad spelar ett eget slagljud: bastrumma, virvel, hi-hats, klapp och slagverk.',presets:[['Studio',{kit:0,cut:100,attack:0,sustain:100,release:0,echo:0,space:8,motion:0}],['Elektrisk',{kit:1,cut:100,attack:0,sustain:100,release:0,echo:0,space:5,motion:0}],['Lo-fi',{kit:2,cut:94,attack:0,sustain:100,release:0,echo:5,space:15,motion:0}]]};
modules.push({id:'samplepaket',name:'Samplepaket',tag:'16 LJUD PÅ PADS',color:'#7fe08a',desc:'Välj ett av Musiklabbets samplepaket. Varje pad och tangent spelar ett klipp en gång, även när du släpper.',presets:[['Samplepaket',{cut:100,attack:0,sustain:100,release:0,color:50,motion:0,echo:0,space:0}]]});
modules.push({id:'rostklipp',name:'Röstklipp',tag:'EGNA LOOPKLIPP',color:'#86dce0',desc:'Spela in rösten i RÖSTLOOP eller hämta en loop från loopstationen. Håll nere en pad för att loopa delen, släpp för att stoppa.',presets:[['Egna loopklipp',{cut:100,attack:0,release:0,sustain:100,color:50,motion:0,echo:0,space:0}]]});
const drumNames=['Bastrumma','Virvel','Stängd hat','Öppen hat','Klapp','Låg tom','Mellan-tom','Hög tom','Rim','Claves','Shaker','Tamburin','Crash','Triangel','Bongo','Zap'];
const drumShort=['Bas','Virvel','Hat st','Hat öp','Klapp','Tom L','Tom M','Tom H','Rim','Claves','Shaker','Tamb','Crash','Triang','Bongo','Zap'];
const drumIndex=midi=>((Math.round(midi)-48)%16+16)%16;
const arpNotes=mode=>mode===2?[0,3,7,12]:mode===3?[12,7,4,0]:mode===4?[0,4,7,12,7,4]:mode===5?[0,3,7,12,7,3]:[0,4,7,12];
// Stable ids keep the sound library expandable without changing saved tracks.
const sounds=[];
const add=(id,name,category,module,preset,params={},desc='')=>sounds.push({id,name,category,module,preset,params:{...defaults,...(preset===null?{}:modules.find(m=>m.id===module).presets[preset][1]),...params},desc});
add('varm-puls','Varm puls','SYNT','glod',0);
add('djupbas','Djupbas','BAS','glod',1);
add('massing','Mässing','SYNT','glod',2);
add('ufo','UFO','RYMD','glod',null,{flavor:2,cut:80,res:35,color:28,attack:8,decay:55,sustain:80,release:45,motion:42,rate:18,space:48},'Ett svävande tefat. RÖRELSE böjer tonhöjden i vida cirklar.');
add('glasdroppar','Glasdroppar','KLOCKOR','prisma',0);
add('elpiano','Elpiano','TANGENTER','prisma',1);
add('metallverk','Metallverk','METALL','prisma',2);
add('telefon','Telefon','EFFEKTER','prisma',null,{flavor:1,cut:100,res:0,color:40,motion:0,attack:0,decay:10,sustain:100,release:0,echo:0,space:0},'Två toner tillsammans, som knapparna på en telefon. KLANG byter tonernas avstånd.');
add('robot','Robot','EFFEKTER','prisma',null,{flavor:3,cut:84,res:20,color:62,motion:38,rate:48,attack:0,decay:28,sustain:75,release:12,echo:10,space:8},'En metallisk robotröst. KLANG formar övertonerna och RÖRELSE ger vibrato.');
add('norrsken','Norrsken','PAD','svav',0);
add('ljushav','Ljushav','PAD','svav',1);
add('mork-materia','Mörk materia','RYMD','svav',2);
add('rymdradio','Rymdradio','RYMD','svav',null,{flavor:4,cut:78,res:15,color:60,motion:50,rate:25,attack:12,decay:40,sustain:70,release:45,echo:35,space:45},'En avlägsen radiosignal med brus och ringande toner. KLANG blandar in mer brus.');
add('traharpa','Träharpa','STRÄNGAR','strang',0);
add('staltrad','Ståltråd','STRÄNGAR','strang',1);
add('dampad','Dämpad','STRÄNGAR','strang',2);
add('pizzicato','Pizzicato','STRÄNGAR','strang',null,{cut:72,color:55,attack:0,decay:38,sustain:0,release:14,motion:0,echo:5,space:28},'Ett kort plock på en spänd sträng. KLANG går från mjukt trä till blank metall.');
add('valv','Valv','ORGEL','katedral',0);
add('ljus-orgel','Ljus orgel','ORGEL','katedral',1);
add('djup-andning','Djup andning','ORGEL','katedral',2);
add('stjarnstoft','Stjärnstoft','RYMD','korn',0);
add('frusna-vagor','Frusna vågor','PAD','korn',1);
add('pulver','Pulver','EFFEKTER','korn',2);
add('kosmiskt-regn','Kosmiskt regn','RYMD','korn',null,{cut:92,color:82,attack:5,decay:65,sustain:45,release:75,motion:85,rate:50,echo:42,space:72},'Korta glittrande ljudkorn med stort eko. RÖRELSE sprider kornen i tonhöjd.');
// Gain trims measured on a C4 note: preserve pad attacks and balance the audible onset of plucks.
const soundTrim={'varm-puls':42,djupbas:35,massing:48,ufo:26,glasdroppar:36,elpiano:50,metallverk:32,telefon:29,robot:63,norrsken:57,ljushav:64,'mork-materia':59,rymdradio:35,traharpa:66,staltrad:67,dampad:185,pizzicato:85,valv:39,'ljus-orgel':36,'djup-andning':55,stjarnstoft:55,'frusna-vagor':69,pulver:115,'kosmiskt-regn':57};
sounds.forEach(s=>s.params.trim=soundTrim[s.id]);
add('studsboll','Studsboll','ARPEGGIO','prisma',null,{cut:90,color:24,attack:0,decay:22,sustain:20,release:12,motion:8,echo:20,space:15,trim:50},'Håll en tangent: tonerna studsar upp och ner i takt med tempot.');sounds[sounds.length-1].arp=4;
add('studseko','Studseko','STEREO-EKO','prisma',null,{cut:88,color:25,attack:0,decay:32,sustain:20,release:18,ping:1,echo:65,space:0,trim:48},'Ett tempobundet eko som växlar mellan vänster och höger. Hörs tydligast i hörlurar.');
add('filtpiano','Filtpiano','TANGENTER','glod',null,{flavor:5,cut:76,res:6,color:42,attack:0,decay:42,sustain:18,release:38,motion:0,echo:8,space:34,trim:56},'Ett varmt, dämpat piano med mjukt hammaranslag. Passar till både pop och lo-fi.');
add('bas808','808-bas','BAS','glod',null,{flavor:6,cut:54,res:12,color:48,attack:0,decay:58,sustain:38,release:22,motion:0,echo:0,space:0,trim:54},'En rund 808-bas med tydligt anslag och lätt mättnad så den hörs även i små högtalare.');
add('chiptune','8-bitars','SYNT','glod',null,{flavor:7,cut:94,res:10,color:52,attack:0,decay:24,sustain:65,release:10,motion:14,rate:52,echo:12,space:8,trim:42},'Klassisk 8-bitars tv-spelssynt med ren pulsvåg.');
/* 21 nya kassettsound */
add('rymdkor','Rymdkör','VOKAL','vokal',0);
add('robotrost','Robotröst','VOKAL','vokal',1);
add('pratbas','Pratande bas','VOKAL','vokal',2);
add('syrasquelch','Syra-squelch','SYRA','syra',0);
add('teknosyra','Tekno-syra','SYRA','syra',1);
add('gummibas','Gummibas','SYRA','syra',2);
add('wobblebas','Wobble-bas','VÅGTABELL','vag',0);
add('krystall','Krystall-lead','VÅGTABELL','vag',1);
add('digiclav','Digital-clav','VÅGTABELL','vag',2);
add('arkadackord','Arkad-ackord','ARKAD','arkad',0);
add('bosslead','Boss-lead','ARKAD','arkad',1);
add('spelbas','Spelbas','ARKAD','arkad',2);
add('indisksitar','Indisk sitar','SITAR','sitar',0);
add('metallror','Metallrör','SITAR','sitar',1);
add('tramarimba','Trämarimba','SITAR','sitar',2);
add('panflojt','Panflöjt','BLÅS','blas',0);
add('rymdblas','Rymdblås','BLÅS','blas',1);
add('klarinett','Varm klarinett','BLÅS','blas',2);
add('fmglock','FM-Glock','FM-KAOS','kaos',0);
add('rymdlaser','Rymd-laser','FM-KAOS','kaos',1);
add('kaosbas','Kaos-bas','FM-KAOS','kaos',2);
add('dubwobble','Dubstep Wobble','DUBSTEP','wub',0);
add('monstergrowl','Monster-Growl','DUBSTEP','wub',1);
add('triolwobble','Triol-Wobble','DUBSTEP','wub',2);
add('overtonskor','Sygyt (Överton)','STRUPSÅNG','kor',0);
add('rytmisksang','Rytmisk Khöömii','STRUPSÅNG','kor',1);
add('strupsang','Kargyraa (Djup)','STRUPSÅNG','kor',2);
add('klosterkor','Stäppsång','STRUPSÅNG','kor',3);
add('samplepaket','Samplepaket','LJUDKLIPP','samplepaket',0,{trim:90,vol:80});
add('rostklipp','Röstklipp','EGNA LJUD','rostklipp',0,{trim:90,vol:80});
function soundFor(track){return sounds.find(s=>s.id===track.soundId&&s.module===track.module)||sounds.find(s=>s.module===track.module&&s.preset===track.preset)||sounds[0]}
const buffers=new WeakMap(),hallIRs=new WeakMap();
let warmCurve=null;
function getWarmCurve(){if(warmCurve)return warmCurve;warmCurve=new Float32Array(1025);const d=Math.tanh(1.85);for(let i=0;i<1025;i++){const x=i/512-1;warmCurve[i]=Math.tanh(x*1.85)/d}return warmCurve}
/* 8 harmoniska vågtabeller (PeriodicWave, cachade per AudioContext) för kassetten Vågtabell */
const waveCache=new WeakMap();
const WAVE_SPECS=[
  [0,1,0.5,0.25,0.12,0.06,0.03,0.02,0.01],         // 0: Varm orgel
  [0,1,0.15,0.75,0.05,0.45,0.02,0.28,0.01,0.15],   // 1: Ihålig klarinett/bas
  [0,0.8,0.9,0.2,0.7,0.1,0.5,0.4,0.3,0.25,0.2],    // 2: Digital clav
  [0,1,0.6,0.1,0.05,0.7,0.5,0.08,0.4,0.35],        // 3: Glas/klocka
  [0,0.4,0.9,0.8,0.6,0.9,0.4,0.7,0.5,0.6,0.4],     // 4: Metallisk
  [0,1,0.85,0.7,0.55,0.95,0.8,0.6,0.45,0.7,0.5],   // 5: Wobble-såg
  [0,0.3,0.2,0.9,0.85,0.2,0.1,0.75,0.6,0.5],       // 6: Nasalt blås
  [0,1,0.95,0.9,0.8,0.7,0.6,0.5,0.4,0.35,0.3,0.25] // 7: Super-rik
];
function getWave(c,ix){let a=waveCache.get(c);if(!a){a=WAVE_SPECS.map(sp=>{const re=new Float32Array(sp.length),im=new Float32Array(sp);return c.createPeriodicWave(re,im)});waveCache.set(c,a)}return a[Math.max(0,Math.min(a.length-1,ix))]}
/* Formant-tabell (A, E, I, O, U) för kassetten Vokal */
const VOWELS=[[730,1090,2440],[530,1840,2480],[270,2290,3010],[570,840,2410],[300,870,2240]];
/* Glottis-vågform för mongolisk strupsång (varm, rik harmonisk klang i stället för rak sågtand) */
const glottalCache=new WeakMap();
function getGlottalWave(c){let w=glottalCache.get(c);if(w)return w;const N=48,re=new Float32Array(N),im=new Float32Array(N);for(let n=1;n<N;n++){im[n]=(n%2===1?1.08:0.86)/Math.pow(n,0.72)*Math.exp(-n/42)}w=c.createPeriodicWave(re,im);glottalCache.set(c,w);return w}
function getHallIR(c){let ir=hallIRs.get(c);if(ir)return ir;const len=Math.ceil(c.sampleRate*1.35);ir=c.createBuffer(2,len,c.sampleRate);let seed=7919;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1};for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let lp=0;for(let i=0;i<len;i++){const env=Math.pow(1-i/len,2.6);lp=lp*0.65+rand()*0.35;d[i]=lp*env*0.85}}hallIRs.set(c,ir);return ir}
function stringBuffer(c,midi,p){let cache=buffers.get(c);if(!cache){cache=new Map();buffers.set(c,cache)}const key=[midi,p.color,p.decay].join(':');if(cache.has(key))return cache.get(key);const hz=440*2**((midi-69)/12),n=Math.max(2,Math.round(c.sampleRate/hz)),len=Math.ceil(c.sampleRate*(.3+p.decay/25)),b=c.createBuffer(1,len,c.sampleRate),out=b.getChannelData(0),ring=new Float32Array(n);let seed=931+midi*313;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1};for(let i=0;i<n;i++)ring[i]=rand()*.7;const bright=.12+p.color/140,damp=.97+p.decay/3500;for(let i=0;i<len;i++){const j=i%n,next=(j+1)%n;out[i]=ring[j];ring[j]=damp*(ring[j]*bright+ring[next]*(1-bright))}if(cache.size>96)cache.clear();cache.set(key,b);return b}
function create(c,{ut,module='glod',params={},bpm=90,limit=8,asset=null,sample=null}={}){
let p={...defaults,...params};const voices=[];const input=c.createGain(),dry=c.createGain(),delay=c.createDelay(2),feedback=c.createGain(),wet=c.createGain(),pan=c.createStereoPanner();const hall=c.createGain(),conv=c.createConvolver(),hallLp=c.createBiquadFilter(),roomNodes=[conv,hallLp];conv.buffer=getHallIR(c);hallLp.type='lowpass';hallLp.frequency.value=4200;input.connect(conv);conv.connect(hallLp);hallLp.connect(hall);hall.connect(ut);input.connect(dry);dry.connect(ut);input.connect(delay);delay.connect(feedback);feedback.connect(delay);delay.connect(wet);wet.connect(pan);pan.connect(ut);
const rightDelay=c.createDelay(2),crossL=c.createGain(),crossR=c.createGain(),rightWet=c.createGain(),rightPan=c.createStereoPanner();delay.connect(crossL);crossL.connect(rightDelay);rightDelay.connect(crossR);crossR.connect(delay);rightDelay.connect(rightWet);rightWet.connect(rightPan);rightPan.pan.value=1;rightPan.connect(ut);
function sync(){hall.gain.value=p.space/180;dry.gain.value=.8;delay.delayTime.value=60/bpm*.75;feedback.gain.value=p.ping?0:.12+p.echo/180;wet.gain.value=p.echo/180;pan.pan.value=p.ping?-1:.3;rightDelay.delayTime.value=60/bpm*.75;crossL.gain.value=p.ping?.6:0;crossR.gain.value=p.ping?.6:0;rightWet.gain.value=p.ping?p.echo/180:0;}
sync();
function noteOn(midi,vel=1,t=c.currentTime,duration=1){const clip=module==='samplepaket'&&sample?.(midi);if(module==='samplepaket'){if(!clip?.buf)return{release(){},kill(){}};duration=clip.buf.duration/2**((p.color-50)/50);}if(module==='rostklipp'&&!asset)return{release(){},kill(){}};const held=module==='rostklipp'&&!Number.isFinite(duration);if(held)duration=86400;if(module==='slagverk')duration=.95;t=Math.max(t,c.currentTime);midi=clamp(midi,24,96);const f=440*2**((midi-69)/12),a=Math.min(.003+(p.attack/100)**2*2,Math.max(.01,duration*.45)),d=.035+p.decay/80,r=module==='rostklipp'?.006:.025+(p.release/100)**2*2.4,end=t+Math.max(.04,duration),stop=end+r+.05;
// Eight voices globally when the host assigns two to each of four tracks.
while(voices.length&&voices[0].stop<=t)voices.shift();if(voices.length>=limit){const old=voices.shift();old.kill(t)}
const amp=c.createGain(),f1=c.createBiquadFilter(),f2=c.createBiquadFilter(),vpan=c.createStereoPanner(),nodes=[],sources=[];f1.type=f2.type='lowpass';const cutoff=Math.min(c.sampleRate*.42,module==='slagverk'&&p.kit===2?6500:22050,70*2**(p.cut/12));f1.frequency.setValueAtTime(cutoff,t);f1.frequency.exponentialRampToValueAtTime(Math.max(45,cutoff*(.35+.65*p.sustain/100)),t+a+d);f2.frequency.value=cutoff;f1.Q.value=.6+p.res/12;f2.Q.value=.6;f1.connect(f2);f2.connect(amp);amp.connect(vpan);vpan.connect(input);vpan.pan.value=module==='svav'?(midi%3-1)*.4:0;
const level=.42*(p.trim/50)*(module==='strang'?1.6:module==='katedral'?.8:1)*vel*(p.vol/100)**1.5; amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(level,t+a);amp.gain.setTargetAtTime(level*p.sustain/100,t+a,d/4);amp.gain.cancelScheduledValues(end);amp.gain.setTargetAtTime(0,end,r/5);
function osc(type,hz,gain,det=0,dest=f1){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=hz;o.detune.value=det;g.gain.value=gain;o.connect(g);g.connect(dest);o.start(t);o.stop(stop);sources.push(o);nodes.push(o,g);return o}
let rateSrc=null,baseRate=2**((p.color-50)/50);
if(module==='samplepaket'){const src=c.createBufferSource();src.buffer=clip.buf;src.playbackRate.value=baseRate;src.connect(f1);src.start(t);src.stop(stop);sources.push(src);nodes.push(src);rateSrc=src}
else if(module==='rostklipp'){const b=PPSyntKlipp.slice(asset,PPSyntKlipp.padIndex(midi,asset.cuts.length-1),c),src=c.createBufferSource();src.buffer=b;src.loop=true;src.playbackRate.value=baseRate;src.connect(f1);src.start(t);if(!held)src.stop(stop);sources.push(src);nodes.push(src);rateSrc=src}
else if(module==='slagverk'){
  const ix=drumIndex(midi),tune=.8+p.color/220,kit=p.kit;
  function tone(hz,tail,amount=.7,type='sine',slide=0,dest=f1){const o=osc(type,hz*tune,amount,0,dest),g=c.createGain();o.disconnect();o.connect(g);g.connect(dest);g.gain.setValueAtTime(1,t);g.gain.exponentialRampToValueAtTime(.0001,t+tail);if(slide)o.frequency.exponentialRampToValueAtTime(slide*tune,t+Math.min(tail,.18));nodes.push(g)}
  function noise(tail,hz,type='highpass',amount=.7,dt=0){const b=c.createBuffer(1,Math.ceil(c.sampleRate*(tail+.01)),c.sampleRate),a=b.getChannelData(0);let seed=123+ix*31;for(let i=0;i<a.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;a[i]=(seed/4294967296)*2-1}const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=b;f.type=type;f.frequency.value=hz;f.Q.value=.7;g.gain.setValueAtTime(amount,t+dt);g.gain.exponentialRampToValueAtTime(.0001,t+dt+tail);n.connect(f);f.connect(g);g.connect(f1);n.start(t+dt);n.stop(t+dt+tail+.01);sources.push(n);nodes.push(n,f,g)}
  function hatMetal(tail,amount){const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=kit===2?4600:7200;hp.connect(f1);nodes.push(hp);[410,615,845,1080].forEach(h=>tone(h,tail,amount*.22,'square',0,hp))}
  if(ix===0){const ws=c.createWaveShaper();ws.curve=getWarmCurve();ws.connect(f1);nodes.push(ws);tone(kit===1?175:135,kit===1?.62:.40,.95,kit===1?'triangle':'sine',46,ws);noise(.014,2400,'bandpass',.34)}
  else if(ix===1){tone(185,.13,.42);tone(325,.07,.22,'triangle');noise(.014,3200,'bandpass',.55);noise(.19,1700,'highpass',.95)}
  else if(ix===2){noise(.055,kit===2?4200:7000,'highpass',.65);hatMetal(.05,.45)}
  else if(ix===3){noise(.44,kit===2?4000:6400,'highpass',.58);hatMetal(.38,.4)}
  else if(ix===4){noise(.025,1300,'bandpass',1);noise(.03,1300,'bandpass',1,.025);noise(.16,1300,'bandpass',.7,.05)}
  else if(ix>=5&&ix<=7)tone([90,145,210][ix-5]*1.4,.34,.8,'sine',[75,120,175][ix-5]);
  else if(ix===8){tone(1600,.025,.45,'triangle');tone(650,.04,.25)}
  else if(ix===9)tone(2400,.055,.55);
  else if(ix===10)noise(.12,4800,'highpass',.9);
  else if(ix===11){noise(.12,5000,'highpass',.65);[3100,4200,6300].forEach(h=>tone(h,.23,.16))}
  else if(ix===12){noise(.8,3600,'highpass',.8);[2300,3970,5710].forEach(h=>tone(h,.5,.13))}
  else if(ix===13)[2400,4800,7200].forEach((h,i)=>tone(h,.75,.35/(i+1)));
  else if(ix===14)tone(470,.22,.8,'sine',250);
  else tone(1400,.24,.65,kit===1?'square':'sine',70);
  // One-shot tails continue after a finger lifts; this silent clock cleans up the full hit.
  const clock=c.createBufferSource();clock.buffer=c.createBuffer(1,1,c.sampleRate);clock.loop=true;clock.start(t);clock.stop(stop);sources.push(clock);nodes.push(clock);
}
else if(p.flavor===1){osc('sine',697*f/261.6256,.5);osc('sine',(1100+p.color*4)*f/261.6256,.5)}
else if(p.flavor===2){const o=osc('sine',f,.85);osc('triangle',f*2,.12);const l=osc('sine',.4+p.rate/15,f*(.05+p.motion/90),0,o.frequency);void l}
else if(p.flavor===3){const o=osc('sawtooth',f,.45);osc('sine',f*(1.5+p.color/20),f*(.1+p.color/30),0,o.frequency);osc('square',f/2,.15);osc('sine',2+p.rate/8,f*p.motion/2000,0,o.frequency)}
else if(p.flavor===4){osc('sine',f,.6);osc('sine',f*1.503,.2);const n=Math.ceil(c.sampleRate*.3),buf=c.createBuffer(1,n,c.sampleRate),arr=buf.getChannelData(0);let seed=37;for(let i=0;i<n;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;arr[i]=(seed/4294967296*2-1)*p.color/220}const src=c.createBufferSource(),hp=c.createBiquadFilter();hp.type='bandpass';hp.frequency.value=f*3;hp.Q.value=5;src.buffer=buf;src.loop=true;src.connect(hp);hp.connect(f1);src.start(t);src.stop(stop);sources.push(src);nodes.push(src,hp)}
else if(p.flavor===5){
  // Varmt filtpiano: grundton + snabbt avklingande övertoner + mjukt hammaranslag
  osc('triangle',f,.65,0);osc('sine',f,.35,2);
  [[2,.26,.34,1.5],[3,.12,.18,3.2],[4,.06,.11,5]].forEach(([mul,gn,dec,det])=>{
    const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*mul;o.detune.value=det;
    g.gain.setValueAtTime(gn*(.6+p.color/100),t);g.gain.exponentialRampToValueAtTime(.0008,t+dec);
    o.connect(g);g.connect(f1);o.start(t);o.stop(stop);sources.push(o);nodes.push(o,g);
  });
  const hn=Math.ceil(c.sampleRate*.018),hb=c.createBuffer(1,hn,c.sampleRate),ha=hb.getChannelData(0);
  let hs=71+Math.round(midi);for(let i=0;i<hn;i++){hs=(Math.imul(hs,1664525)+1013904223)>>>0;ha[i]=(hs/4294967296*2-1)*(1-i/hn)*.32}
  const hsrc=c.createBufferSource(),hlp=c.createBiquadFilter();hlp.type='lowpass';hlp.frequency.value=780+p.color*12;
  hsrc.buffer=hb;hsrc.connect(hlp);hlp.connect(f1);hsrc.start(t);sources.push(hsrc);nodes.push(hsrc,hlp);
}
else if(p.flavor===6){
  // 808-bas med anslags-pitch-svep + varm mättnad så den hörs även i små högtalare
  const ws=c.createWaveShaper();ws.curve=getWarmCurve();ws.connect(f1);nodes.push(ws);
  const o=c.createOscillator(),g=c.createGain();o.type='sine';
  o.frequency.setValueAtTime(f*2.3,t);o.frequency.exponentialRampToValueAtTime(f,t+.032);
  g.gain.value=.88;o.connect(g);g.connect(ws);o.start(t);o.stop(stop);sources.push(o);nodes.push(o,g);
  osc('triangle',f,.24+p.color/240,0,ws);
}
else if(p.flavor===7){
  // 8-bitars Chiptune: skarp fyrkantsvåg + oktav-skimmer
  osc('square',f,.52,0);osc('square',f*2,.12+p.color/420,4);
}
else if(module==='prisma'){
  // FM med dynamiskt anslags-envelope (glittrar i anslaget och mjuknar i utklangen!)
  const car=osc('sine',f,.82),mod=c.createOscillator(),mg=c.createGain();
  mod.type='sine';mod.frequency.value=f*(p.color>70?3.5:2);
  const pk=f*(.28+p.color/6.8),sus=f*(.04+p.color/38),mt=.14+p.decay/220;
  mg.gain.setValueAtTime(pk,t);mg.gain.exponentialRampToValueAtTime(Math.max(.5,sus),t+mt);
  mod.connect(mg);mg.connect(car.frequency);mod.start(t);mod.stop(stop);sources.push(mod);nodes.push(mod,mg);
}
else if(module==='strang'){const s=c.createBufferSource();s.buffer=stringBuffer(c,Math.round(midi),p);s.connect(f1);s.start(t);s.stop(stop);sources.push(s);nodes.push(s)}
else if(module==='katedral'){[1,2,3,4,6,8].forEach((n,i)=>osc('sine',f*n,(i===0?.7:(p.color/100)**(i/2)*.35)/Math.sqrt(n)))}
else if(module==='korn'){const count=12;for(let i=0;i<count;i++){const gt=t+i*Math.max(.012,duration/count),gd=.06+p.color/350,g=c.createGain(),o=c.createOscillator(),pa=c.createStereoPanner();o.type='sine';o.frequency.value=f*2**(((i*7%5)-2)*p.motion/600);pa.pan.value=(i%3-1)*.7;g.gain.setValueAtTime(0,gt);g.gain.linearRampToValueAtTime(.38,gt+gd/2);g.gain.linearRampToValueAtTime(0,gt+gd);o.connect(g);g.connect(pa);pa.connect(f1);o.start(gt);o.stop(gt+gd);sources.push(o);nodes.push(o,g,pa)}}
else if(module==='svav'){[-2,-1,0,1,2].forEach(n=>osc('sawtooth',f,.22,n*(3+p.color/8)))}
else if(module==='vokal'){
  // Tre parallella formant-bandpassfilter som morfar mellan A–E–I–O–U med KLANG
  const pos=(p.color/100)*(VOWELS.length-1),i0=Math.min(VOWELS.length-2,Math.floor(pos)),fr=pos-i0;
  const srcMix=c.createGain();srcMix.gain.value=.55;nodes.push(srcMix);
  osc('sawtooth',f,.65,-4,srcMix);osc('sawtooth',f,.45,4,srcMix);osc('triangle',f/2,.35,0,srcMix);
  [0,1,2].forEach(fi=>{
    const bp=c.createBiquadFilter(),bg=c.createGain();
    bp.type='bandpass';bp.frequency.value=VOWELS[i0][fi]*(1-fr)+VOWELS[i0+1][fi]*fr;
    bp.Q.value=fi===0?6:fi===1?8:10;bg.gain.value=fi===0?1.35:fi===1?1.05:.65;
    srcMix.connect(bp);bp.connect(bg);bg.connect(f1);nodes.push(bp,bg);
  });
}
else if(module==='syra'){
  // Bubblande Acid 303: skarp såg/fyrkant + extremt filter-svep + analog mättnad
  const ws=c.createWaveShaper();ws.curve=getWarmCurve();ws.connect(f1);nodes.push(ws);
  const peakF=Math.min(c.sampleRate*.4,cutoff*(2.2+p.color/22));
  f1.frequency.cancelScheduledValues(t);
  f1.frequency.setValueAtTime(peakF,t);
  f1.frequency.exponentialRampToValueAtTime(Math.max(80,cutoff*.45),t+.04+p.decay/180);
  f1.Q.value=3.5+p.res/8.5;
  osc(p.color>52?'square':'sawtooth',f,.72,0,ws);
  osc('sine',f/2,.28,0,ws);
}
else if(module==='vag'){
  // Wavetable-morf: två PeriodicWave-oscillatorer korsfadar mjukt mellan 8 vågformer
  const pos=(p.color/100)*(WAVE_SPECS.length-1),i0=Math.min(WAVE_SPECS.length-2,Math.floor(pos)),fr=pos-i0;
  [[i0,1-fr,-3],[i0+1,fr,3]].forEach(([wi,gn,det])=>{
    if(gn<.01)return;
    const o=c.createOscillator(),g=c.createGain();o.setPeriodicWave(getWave(c,wi));
    o.frequency.value=f;o.detune.value=det;g.gain.value=gn*.62;
    o.connect(g);g.connect(f1);o.start(t);o.stop(stop);sources.push(o);nodes.push(o,g);
  });
  osc('sine',f/2,.22,0);
}
else if(module==='arkad'){
  // 8-bitars arkad-chip: pulsvåg + blixtsnabbt inbyggt chiptune-ackord-arpeggio (när KLANG > 45)
  const o=osc('square',f,.54,0);
  osc('triangle',f/2,.34,0);
  if(p.color>45){
    const chord=p.color>75?[0,3,7,12]:[0,4,7,12],stepS=.042;
    for(let s=0;s<Math.min(28,Math.ceil(duration/stepS));s++){
      o.frequency.setValueAtTime(f*2**(chord[s%chord.length]/12),t+s*stepS);
    }
  }else if(p.color>20){
    osc('square',f*2,.16,5);
  }
}
else if(module==='sitar'){
  if(p.color>55){
    // Surrande sitar: asymmetrisk mättnad + dubbla strängar
    const ws=c.createWaveShaper();ws.curve=getWarmCurve();ws.connect(f1);nodes.push(ws);
    osc('sawtooth',f,.45,0,ws);osc('sawtooth',f*1.003,.38,7,ws);osc('triangle',f*2,.22,-4,ws);
    const bp=c.createBiquadFilter();bp.type='peaking';bp.frequency.value=2200;bp.Q.value=4;bp.gain.value=8;
    ws.disconnect();ws.connect(bp);bp.connect(f1);nodes.push(bp);
  }else{
    // Metallrör (color 30–55) eller trämarimba (color < 30)
    const ratios=p.color>30?[1,2.76,5.4,8.93]:[1,4,10];
    ratios.forEach((mul,ri)=>{
      const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=f*mul;
      const dec=(ri===0?.45+p.decay/90:(.18+p.decay/220)/(ri+1));
      g.gain.setValueAtTime(ri===0?.68:.32/(ri+1),t);g.gain.exponentialRampToValueAtTime(.0006,t+dec);
      o.connect(g);g.connect(f1);o.start(t);o.stop(stop);sources.push(o);nodes.push(o,g);
    });
  }
}
else if(module==='blas'){
  // Blås & flöjt: varm triangel/sinus + bandpassat blåsbrus i anslaget + andningsvibrato
  const o1=osc('triangle',f,.64,0),o2=osc('sine',f*2,.14+p.color/360,2);
  const vib=osc('sine',4.6+p.rate/25,f*(.004+p.motion/4500),0,o1.frequency);void vib;void o2;
  const bn=Math.ceil(c.sampleRate*.22),bb=c.createBuffer(1,bn,c.sampleRate),ba=bb.getChannelData(0);
  let bs=19+Math.round(midi*7);for(let i=0;i<bn;i++){bs=(Math.imul(bs,1664525)+1013904223)>>>0;ba[i]=(bs/4294967296*2-1)*(1-i/bn)}
  const bsrc=c.createBufferSource(),bbp=c.createBiquadFilter(),bg=c.createGain();
  bsrc.buffer=bb;bbp.type='bandpass';bbp.frequency.value=Math.min(6000,f*2.2);bbp.Q.value=2.5;
  bg.gain.value=.22+p.color/240;bsrc.connect(bbp);bbp.connect(bg);bg.connect(f1);bsrc.start(t);sources.push(bsrc);nodes.push(bsrc,bbp,bg);
}
else if(module==='kaos'){
  // 3-op FM-Kaos: två korskopplade modulatorer med icke-heltaliga förhållanden
  const car=osc('sine',f,.74);
  const m1=c.createOscillator(),g1=c.createGain(),m2=c.createOscillator(),g2=c.createGain();
  const r1=p.color<45?2.756:p.color<78?1.414:0.5;
  const r2=p.color<45?5.404:p.color<78?3.141:1.5;
  m1.type='sine';m1.frequency.value=f*r1;
  m2.type=p.color>75?'sawtooth':'sine';m2.frequency.value=f*r2;
  const idx1=f*(.6+p.color/7.5),idx2=f*(.2+p.color/12);
  g1.gain.setValueAtTime(idx1,t);g1.gain.exponentialRampToValueAtTime(Math.max(1,idx1*.18),t+.14+p.decay/160);
  g2.gain.setValueAtTime(idx2,t);g2.gain.exponentialRampToValueAtTime(Math.max(1,idx2*.22),t+.12+p.decay/180);
  m2.connect(g2);g2.connect(m1.frequency);m1.connect(g1);g1.connect(car.frequency);
  m1.start(t);m2.start(t);m1.stop(stop);m2.stop(stop);sources.push(m1,m2);nodes.push(m1,g1,m2,g2);
}
else if(module==='wub'){
  // Dubstep Wobble & Monster-Growl: ren sub-bas förbi filtret + fet sågtand/FM-growl genom BPM-synkat wobblande filter
  const subF=f>65?f/2:f;
  osc('sine',subF,.42,0,amp);
  const wubHz=p.rate<20?bpm/120:p.rate<42?bpm/60:p.rate<65?bpm/30:p.rate<84?bpm/20:bpm/15;
  const lfo=c.createOscillator(),lg=c.createGain();
  lfo.type='sine';lfo.frequency.value=wubHz;
  lg.gain.value=p.motion*24;
  lfo.connect(lg);lg.connect(f1.detune);lfo.start(t);lfo.stop(stop);sources.push(lfo);nodes.push(lfo,lg);
  if(p.color>55){
    // Monster-Growl: FM-bett + formant-svep ("YOY-YOY") synkat med samma LFO
    const fmt=c.createBiquadFilter();fmt.type='peaking';fmt.frequency.value=820;fmt.Q.value=4.2;fmt.gain.value=9;
    const fg=c.createGain();fg.gain.value=520;lfo.connect(fg);fg.connect(fmt.frequency);
    fmt.connect(f1);nodes.push(fmt,fg);
    const car=osc('sawtooth',f,.46,-6,fmt);osc('sawtooth',f,.38,6,fmt);
    const fm=c.createOscillator(),fmg=c.createGain();fm.type='sine';fm.frequency.value=f*1.5;
    fmg.gain.value=f*(.4+(p.color-55)/22);fm.connect(fmg);fmg.connect(car.frequency);
    fm.start(t);fm.stop(stop);sources.push(fm);nodes.push(fm,fmg);
  }else{
    osc('sawtooth',f,.48,-8);osc('sawtooth',f,.44,8);osc('square',f*2,.16+p.color/320,3);
  }
}
else if(module==='kor'){
  // Mongolisk strupsång (Sygyt, Khöömii & Kargyraa):
  // Kringgår syntens resonanta lågpassfilter (f1) så att både den djupa basdrönaren och övertonerna hörs rent.
  const kargyraa=p.color<18,sygyt=p.color>=18&&p.color<38,khoomii=p.color>=38&&p.color<66;
  // Riktig strupsång ligger djupt: Kargyraa ~55–120 Hz (falska stämband på f/2), Sygyt/Khöömii ~70–150 Hz.
  let droneF=f;
  const maxDrone=kargyraa?125:155;
  while(droneF>maxDrone)droneF*=.5;
  const srcMix=c.createGain();srcMix.gain.value=.95;nodes.push(srcMix);
  // 1) Glottis-drönare med naturlig tonhöjdskrok in i tonen
  const gOsc=c.createOscillator(),gGain=c.createGain();
  gOsc.setPeriodicWave(getGlottalWave(c));
  gOsc.frequency.setValueAtTime(droneF*.965,t);
  gOsc.frequency.exponentialRampToValueAtTime(droneF,t+.055);
  gGain.gain.value=kargyraa?.92:.82;
  gOsc.connect(gGain);gGain.connect(srcMix);gOsc.start(t);gOsc.stop(stop);
  sources.push(gOsc);nodes.push(gOsc,gGain);
  // Lätt fördröjd mänsklig mikro-vibrato
  const vib=c.createOscillator(),vibG=c.createGain();
  vib.type='sine';vib.frequency.value=4.4;
  vibG.gain.setValueAtTime(0,t);vibG.gain.linearRampToValueAtTime(droneF*.0032,t+.4);
  vib.connect(vibG);vibG.connect(gOsc.frequency);vib.start(t);vib.stop(stop);
  sources.push(vib);nodes.push(vib,vibG);
  // 2) Kargyraa falska stämband (sub-oktav droneF/2 med varm mättnad och tung bröstbotten)
  const subBus=c.createGain();subBus.gain.value=kargyraa?1.35:sygyt?.58:.68;nodes.push(subBus);
  const subWs=c.createWaveShaper();subWs.curve=getWarmCurve();subWs.connect(subBus);nodes.push(subWs);
  const subOsc=c.createOscillator(),subGain=c.createGain();
  subOsc.setPeriodicWave(getGlottalWave(c));
  const subF=Math.max(28,droneF*.5);
  subOsc.frequency.setValueAtTime(subF*.97,t);
  subOsc.frequency.exponentialRampToValueAtTime(subF,t+.065);
  subGain.gain.value=kargyraa?.85:.62;subOsc.connect(subGain);subGain.connect(subWs);
  subOsc.start(t);subOsc.stop(stop);sources.push(subOsc);nodes.push(subOsc,subGain);
  // Ren låg grundton / sub-botten så bröstklangen verkligen känns även i små högtalare/lurar
  const fundOsc=c.createOscillator(),fundG=c.createGain();
  fundOsc.type='sine';
  fundOsc.frequency.setValueAtTime(kargyraa?subF:droneF,t);
  fundG.gain.value=kargyraa?.72:.44;
  fundOsc.connect(fundG);fundG.connect(subBus);fundOsc.start(t);fundOsc.stop(stop);
  sources.push(fundOsc);nodes.push(fundOsc,fundG);
  // Lätt andningsbrus in i källan så övertonerna känns luftburna
  const bn=Math.ceil(c.sampleRate*.5),bb=c.createBuffer(1,bn,c.sampleRate),ba=bb.getChannelData(0);
  let bs=911+Math.round(midi*29);for(let i=0;i<bn;i++){bs=(Math.imul(bs,1664525)+1013904223)>>>0;ba[i]=(bs/4294967296*2-1)}
  const bsrc=c.createBufferSource(),bg=c.createGain();
  bsrc.buffer=bb;bsrc.loop=true;bg.gain.value=kargyraa?.045:.06;
  bsrc.connect(bg);bg.connect(srcMix);bsrc.start(t);bsrc.stop(stop);
  sources.push(bsrc);nodes.push(bsrc,bg);
  // Utgång direkt till amp (förbi syntens lågpassfilter!)
  const korOut=c.createGain();korOut.gain.value=kargyraa?.46:.42;korOut.connect(amp);nodes.push(korOut);
  // 3) Djup hals-/bröstformant som följer tonhöjden (ger det mörka mänskliga röret under övertonerna)
  const f1Bp=c.createBiquadFilter(),f1G=c.createGain();
  f1Bp.type='bandpass';
  const f1Base=kargyraa?Math.max(120,droneF*2.1):sygyt?Math.max(210,droneF*2.6):khoomii?Math.max(260,droneF*3.1):Math.max(230,droneF*2.8);
  f1Bp.frequency.value=f1Base;
  f1Bp.Q.value=kargyraa?2.4:2.8;f1G.gain.value=kargyraa?2.1:1.35;
  srcMix.connect(f1Bp);f1Bp.connect(f1G);f1G.connect(korOut);nodes.push(f1Bp,f1G);
  const subLp=c.createBiquadFilter();subLp.type='lowpass';subLp.frequency.value=kargyraa?480:360;subLp.Q.value=1.0;
  subBus.connect(subLp);subLp.connect(korOut);nodes.push(subLp);
  // 4) Kaskadkopplad smal övertonsresonator (balanserad så basdrönaren alltid bär ljudet!)
  const harmSeq=kargyraa?[2,3,4,3,5,3,2,3]:sygyt?[5,6,8,9,8,6,5,6]:khoomii?[4,5,6,5,7,6,4,5]:[3,4,5,6,5,4];
  const ovQ=kargyraa?11:sygyt?22:khoomii?17:15;
  const ovBaseG=sygyt?3.8:khoomii?2.9:kargyraa?1.65:2.6;
  const ov1=c.createBiquadFilter(),ov2=c.createBiquadFilter(),ovG=c.createGain();
  ov1.type=ov2.type='bandpass';
  ov1.Q.value=ovQ;ov2.Q.value=ovQ*.85;
  ovG.gain.value=ovBaseG;
  const startH=Math.min(c.sampleRate*.4,droneF*harmSeq[0]);
  ov1.frequency.setValueAtTime(startH,t);ov2.frequency.setValueAtTime(startH,t);
  srcMix.connect(ov1);ov1.connect(ov2);ov2.connect(ovG);ovG.connect(korOut);
  nodes.push(ov1,ov2,ovG);
  // Diskret näsring / övre vokalklang (kraftigt dämpad i Kargyraa så den inte blir vass/ljus)
  const f3Bp=c.createBiquadFilter(),f3G=c.createGain();
  f3Bp.type='bandpass';f3Bp.frequency.value=kargyraa?1400:2150;f3Bp.Q.value=5;f3G.gain.value=kargyraa?.06:sygyt?.18:khoomii?.22:.18;
  srcMix.connect(f3Bp);f3Bp.connect(f3G);f3G.connect(korOut);nodes.push(f3Bp,f3G);
  // 5) Tempo-synkad övertonsmelodi & stavelseanslag (exakta heltalsövertoner k · droneF)
  if(p.motion>15){
    const stepS=p.rate<20?120/bpm:p.rate<42?60/bpm:p.rate<65?30/bpm:p.rate<84?20/bpm:15/bpm;
    const glide=Math.max(.016,Math.min(.055,stepS*(.16)));
    const steps=Math.min(64,Math.ceil((Math.min(duration,16)+r)/stepS));
    for(let s=0;s<steps;s++){
      const at=t+s*stepS;
      const hHz=Math.min(c.sampleRate*.4,droneF*harmSeq[s%harmSeq.length]);
      ov1.frequency.setTargetAtTime(hHz,at,glide);
      ov2.frequency.setTargetAtTime(hHz,at,glide);
      // Tydlig volymdipp & nytt stavelseanslag i Rytmisk Khöömii (mjukare i Sygyt/Kargyraa)
      if(s>0){
        const dip=khoomii?.42:sygyt?.78:.82;
        ovG.gain.setTargetAtTime(ovBaseG*dip,Math.max(t,at-.018),.012);
        ovG.gain.setTargetAtTime(ovBaseG,at,.022);
      }
      if(khoomii){
        // Liten tung-/struprörelse på F1 per stavelse
        const f1T=s%2===0?f1Base*1.18:f1Base*.82;
        f1Bp.frequency.setTargetAtTime(f1T,at,.024);
      }
    }
  }
}
else{const dest=p.res>60?(()=>{const ws=c.createWaveShaper();ws.curve=getWarmCurve();ws.connect(f1);nodes.push(ws);return ws})():f1;osc('sawtooth',f,.5,-p.color/12,dest);osc(p.color>55?'square':'sawtooth',f,.35,p.color/12,dest);osc('sine',f/2,.24,0,dest)}
if(p.motion>0&&module!=='wub'&&module!=='kor'){const l=c.createOscillator(),g=c.createGain();l.frequency.value=.08+p.rate/12;g.gain.value=p.motion*5;l.connect(g);g.connect(f1.detune);l.start(t);l.stop(stop);sources.push(l);nodes.push(l,g)}
const voice={midi,stop,setRate(mult){if(rateSrc)try{rateSrc.playbackRate.setTargetAtTime(clamp(baseRate*(+mult||1),.25,4),c.currentTime,.025)}catch{}},kill(at){amp.gain.cancelScheduledValues(at);amp.gain.setTargetAtTime(0,at,.008);for(const s of sources)try{s.stop(at+.06)}catch{}},release(at){if(module==='slagverk'||module==='samplepaket')return;at=Math.max(at,c.currentTime);amp.gain.cancelScheduledValues(at);amp.gain.setTargetAtTime(0,at,r/5);for(const s of sources)try{s.stop(at+r+.05)}catch{}}};voices.push(voice);
// Release all node references after audio ends; no per-note timers during offline export.
const cleanup=sources[sources.length-1];if(cleanup)cleanup.onended=()=>{for(const n of [...nodes,amp,f1,f2,vpan])try{n.disconnect()}catch{};const ix=voices.indexOf(voice);if(ix>=0)voices.splice(ix,1)};
return voice;
}
return {noteOn,noteOff(midi,t=c.currentTime){voices.filter(v=>v.midi===midi).forEach(v=>v.release(t))},setParam(k,v){if(k in defaults)p[k]=clamp(v,0,k==='trim'?200:100);sync()},allOff(at=c.currentTime){voices.forEach(v=>v.kill(at));voices.length=0},hamta:()=>({...p}),satt(v){p={...defaults,...v};sync()},stang(){this.allOff();input.disconnect();dry.disconnect();delay.disconnect();feedback.disconnect();wet.disconnect();pan.disconnect();hall.disconnect();rightDelay.disconnect();crossL.disconnect();crossR.disconnect();rightWet.disconnect();rightPan.disconnect();roomNodes.forEach(n=>n.disconnect())}};
}
const trumkit=trumkitModul.presets.map(p=>({...defaults,...p[1],trim:50}));
window.PPSyntLjud={modules,sounds,soundFor,defaults,create,clamp,drumNames,drumShort,drumIndex,arpNotes,trumkit};
})();
