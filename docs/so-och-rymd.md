# SO och Rymdlabbet

_Det som gäller nu för Rymdlabbet, Solsystemet i 3D med resan ut i universum och in till Stockholm, Sverigekartan, Ordgömman, Vikingatiden och Demokrati. Hur varje del byggdes, kameramatematik, bildkällor och röstfiler står i `docs/historik/so-och-rymd.md` (sök där med `grep -n "ord" docs/historik/so-och-rymd.md`, läs inte hela)._

## Var ligger vad

| Mapp | Innehåll | localStorage-nyckel |
| --- | --- | --- |
| `ovriga/rymdlabbet/` | Rymdlabbet: menyn och alla lägen (Dag och natt, Årstiderna, Förmörkelser, Hur stora, Hur långt bort, Ett år, Väg dig och hoppa, Jättarna, Svarta hål, Stjärnhimlen) och filmerna. `hem.css` och `hem3d.js` är startsidan, `jorden.js`, `jorden3d.js` och `jorden.css` är Dag och natt, Årstiderna och Förmörkelser, `sol.js` räknar solens gång, `jattar.js`, `jattar.css` och `jattar3d.js` är Jättarna. Test: `skript/test-rymdhem.cjs`, `skript/test-jattar.cjs`, `skript/test-jorden.cjs`. | – (inga stjärnor) |
| `ovriga/solsystemet/` | Solsystemet i 3D (three.js ur `lib/three/`): översikt, planetvy, jordvy med månens faser, universumresan. `stockholm.js` = kartvyn. `foton/` = landmärkenas bilder. | – |
| `ovriga/vintergatan/` | Bara en omdirigering till `solsystemet/#vintergatan`. | – |
| `ovriga/sverigekartan/` | Sverigekartan: landskap, städer, älvar, Sätt nålen, två prov | `mattespel-sverigekartan-v1` |
| `ovriga/ordgomma/` | Ordgömman (hör till Svenska) | `mattespel-ordgomma-v1` |
| `vikingatiden/` | Vikingaresan (`resa.js` spelet, `varor.js` varor, priser och hamnar, `hamnbild.js` hamnarna och skeppet, `floder.js`, `karta/`) och Runskrivaren (`runor.js`). `sida.js` är startvyn och slutet. Test: `skript/test-vikingaresan.cjs` | `mattespel-vikingatiden-v1` |
| `sammaplats/` | Samma plats, 10 000 år: `tid.js` (tiden och havets nivå), `land.js` (landskapet i 3D, bygger på `labb3d.js`), `fakta.js` (alla texter), `sida.js` (de fyra delarna). Test: `skript/test-sammaplats.cjs` | `mattespel-sammaplats-v1` |
| `kommunen/` | Styr kommunen: `spel.js` (reglerna, utan grafik), `stad.js` (staden i 3D, varje område i tre skick), `sida.js` (de fyra delarna). Husen byggs med `bygge3d.js` i roten, som Samma plats också använder. Test: `skript/test-kommunen.cjs` | `mattespel-kommunen-v1` |
| `kallkollen/` | Källkollen: `fall.js` (allt innehåll), `regler.js` (beskärning och ryktets spridning, går att köra i Node), `sida.js` (de fyra delarna). Bilderna görs i 3D av `skript/kallkollen-bilder.cjs`, som också skriver ut var sakerna syns. Test: `skript/test-kallkollen.cjs` | `mattespel-kallkollen-v1` |
| `religioner/` | Religionernas rum: `rum.js` (de fem rummen i 3D), `texter.js` (allt innehåll), `sida.js` (de fyra delarna). Bilderna av rummen och sakerna görs med `skript/religioner-bilder.cjs`. Test: `skript/test-religioner.cjs` | `mattespel-religioner-v1` |
| `demokrati/` | Demokrati: Klassrådet, Valet, Rättigheter | `mattespel-demokrati-v1` |
| `so/index.html` | Ämnessidan SO, i grupperna Kartor, Historia samt Samhälle och religion. Europa, Världen och Tidslinjen står i `docs/ovriga-amnen.md`. | – |

Röst till resorna: `ljud/resa/` (manus `manus/resa-manus.txt`) och `ljud/jattar/` (manus `manus/jattar-manus.txt`), rösten Tommy (samma som i Människokroppens resor, lite piggare; lärarens val dec 2026, Paul Axel lät för nedstämd). Det gäller även alla filmer i Rymdlabbet. Röst och inställningar står överst i varje manus. Filmerna står i `docs/specialare-filmer.md`.

## Rymdlabbet

- **En interaktiv lärmiljö, inga poäng, pass eller stjärnor** (rymdpass valdes bort). Dag och natt, Årstiderna och Förmörkelser har ett läge med korta uppdrag, där eleven löser något genom att ställa jorden eller månen rätt. Inget sparas.
- **Dag och natt, Årstiderna och Förmörkelser** visar alltid två saker samtidigt: rymden i 3D och ett fönster med hur det ser ut hemma. Solen är alltid till vänster. I Årstiderna kan jordaxeln lutas 0–90° (23,44° på riktigt), och kurvan över dagens längd räknas om. I Förmörkelser är månbanans lutning och skuggorna förstorade, annars syns de inte.
- Uppdragen i Dag och natt utgår från den 21 mars, så att solen alltid går upp och ner.
- **Får prioritera dator.** Solsystemet har liggande läge på mobil och ett tips om att vrida mobilen. Jättarna fungerar i båda lägena.
- **Startsidan:** ett levande solsystem överst med knappen till Solsystemet i 3D, sedan Prova själv, Res i rymden och Filmer. Korten har bild och titel under, som i Specialare. Bilderna är tagna ur övningarna med `skript/rymdlabbet-kort.cjs`; gör om dem när en övning byter utseende. Bildkällorna ligger bakom en knapp.
- **Jättarna i rymden** är en sammanhängande flygtur i helskärm med lägena Res, Gissa storleken, Byt ut solen och Jämför. Kort text i bild, fakta bakom en knapp. Röstfilens nummer är inte ordningen (se manuset).
- **Mörk, filmisk och museal stil:** Inter och Source Serif 4 (inte Baloo 2), glasknappar, guldsiffror. Sidan laddar inte `tema.js`.
- Varje läge har en förklaring med 🔊 som ändras efter vad eleven gör.
- **Säg öppet när något inte är i skala eller är en modell** (ℹ️-texterna gör det).
- Fart visas som "1 sekund = 12 dygn", aldrig "Normalt".
- En ny skärm (`.screen` med id) får en djuplänk av sig själv. Lägg också portalen i `PARKER.rymdlabbet` i `varlden/index.html`.
- I canvas: skriv `"Baloo 2"` med citattecken i `ctx.font`, annars ignoreras hela inställningen.

## Solsystemet i 3D och resan

- **Allt hänger ihop sömlöst:** jordvyn ↔ kartan över Stockholm, översikten ↔ universumresan. Ett extra scrollsteg eller nyp förbi gränsen tar en vidare. Inga hopp.
- **Mät kameran efter varje ändring av kameralogiken:** en simulerad svepning ska ge högst några procent av kameraavståndet per bildruta. Kamerans mål är en viktad blandning av landmärken i närheten, inte "närmast vinner".
- **Guidad resa: man väljer Zooma in eller Zooma ut** (lärarens önskan 14 nov 2026, rutan `#resaVal`, `valjResa()` i `ovriga/solsystemet/index.html`). **Zooma in:** kartan öppnas vid Smedslättsskolan, förstoras och tonas bort, och filmen Zooma in tar vid på handen (`zoomaIn()`, laddar `svarthal.js`, `zoominfilm.js`, `skalresa.js` först då). Filmens sista scen landar då på en ritad skolgård (`hem:"skola"`), och "🚀 Fortsätt ut i universum" startar Zooma ut-berättelsen (`startStory`). Utan karta (inget nät) eller med minskade rörelser startar filmen direkt på handen. Kortet i Rymdlabbet börjar fortfarande på handen (lärarens val). `window.MPStory` = `{start:valjResa, ut, in}`.
- **Zooma ut** börjar vid Smedslättsskolan i Alvik och berättar sig utåt till universums kant. Den startar alltid från början; prickarna på reglaget startar från vald station. Pausa, ⏭ Nästa del och hastighet (delas med filmerna, `pluggparken-resa-fart`).
- Är sajtens ljud av går resan på timer. Saknas en röstfil blir det tystnad vid det steget.
- **Byts en röstfil: höj `?v=`** i `tourVoice` (index.html), `tAudio` (stockholm.js) eller `ljud/jattar` i `jattar.js` (Jättarna). Höj också `?v=` på `stockholm.js` när den filen ändras.
- **Solen ska försvinna i Vintergatan**, bara "Du är här" visar var den är.
- Landmärken visas diskret: en mjuk glöd och ett glaskort med foto, ingen ring eller pil över bilden. Knappen Namn stänger av både namn och foton.
- **Bara fria bildlicenser som också tillåter betalande sajt** (PD, CC BY, CC BY-SA; aldrig CC BY-NC). Bilder som inte är foton märks "konstnärlig bild" eller "beräknad karta".
- **Kartan över Stockholm** (MapLibre, satellitbilder från EOX 2016, karta från OpenFreeMap) hämtas externt med flit. Använd bara EOX-året 2016 (senare år är CC BY-NC-SA). Källorna står synligt i vyn.
- Reglagen går åt samma håll överallt: inzoomat till vänster, utzoomat till höger.
- Faktakort har ✕ och stängs med Escape utan att kameran flyttas.

## Sverigekartan

- **Hemmet (dec 2026, läraren: "svårnavigerad, inte pang på"):** en stor knapp, Öva, och kartan är menyn. Allt viktigt ryms på första skärmen, även 360 × 640. Kort utan ramar och skuggor där det går. Europa och Världen har samma upplägg, och det delade ligger i `kartor.js` och `kartor.css`.
- **Öva** (`startOva`) blandar "vad heter det?" och "var ligger det?", fyra nya i taget. Missade kommer tillbaka. Två rätt i rad = sitter (grönt). När hela landsdelen sitter får man stjärnorna för de två spelen.
- `kartor.js` i roten ritar raden Sverige, Europa, Världen på alla tre sidorna. Test: `node skript/test-sverigekartan.cjs`.
- Målningar för djur och blommor (inte emojis eller foton), källförteckning på sidan.
- **Sätt nålen:** inom 80 km är bra (lärarens gräns).
- Proven: alla landskap eller alla städer en gång, stjärna vid minst 90 %.
- Ett landskap färgas efter två rätt i rad och kan blekna igen vid fel.
- Frågan står stor överst och sitter kvar när man skrollar. Kartan till vänster, panelen till höger. Hela Sverige ska synas utan att skrolla på mobil. **Hela Sverige ska också synas på bred pc-skärm** (nov 2026: i Hitta landskapet klipptes Skåne av vid 1200 × 760, eftersom `fitBox` krympte vyn när den blev bredare än naturkartan). Vyn krymps aldrig; bildens högerkant ligger kvar mot kanten och havet till vänster förlängs med en spegling av bilden i `drawMap`. Kontrollerat i 130 kombinationer av skärmstorlek, landsdel och spelläge.
- Uppläsning bara med 🔊.

## Rymdlyftet (pågår, nov 2026): filmen och 3D-modellen efter Vintergatan
Lärarens önskan: "flaggskepp" av **filmen Zooma ut** (scenerna 6–9: Vintergatan, Andromeda, Laniakea, det kosmiska nätet) och av **3D-modellens yttre del** (Vintergatan → Lokala gruppen → Laniakea → nätet → universums kant). Förut: 2D-canvas med några hundra prickar och streck.
- **Plan:** en gemensam fil `kosmos.js` (`MPKosmos`) med generatorer (spiralgalax med 3D-skiva och spiralarmar, kosmiskt nät av noder och trådar, Laniakea med strömlinjer mot den stora attraktorn) och en liten WebGL-motor (punktsprites med additiv blandning, pulser som rör sig längs trådar och strömlinjer i shadern). Filmens scener 6–9 ritar ur den och lägger sina etiketter ovanpå (`proj()` ger skärmpositioner). 3D-modellen (three.js) återanvänder generatorerna för sina yttre nivåer.
- **Rör inte** undertexternas tider, scenernas längd (17 s) eller texterna: röstfilerna i `ljud/zoom/` hör ihop med dem.
- Allt efter Vintergatan är **beräknade modeller, inte foton**. Det ska synas.
- **Väg dig och hoppa:** en astronaut (`ASTRO` i `index.html`) som är likadan för alla hoppar, inte elevens djur. Läraren ville det.
- **Svarta hål (dec 2026):** den lysande ringen är händelsehorisonten och ska alltid synas (gropen är 2,5 djup just där). Bara det som når ringen slukas. Rita ingen annan ring: en streckad vid 3 horisontradier (innersta hållbara banan) togs bort, för läraren uppfattade den som horisonten. Var tredje planet kommer därför med hög fart, vänder nära hålet och kommer undan (`hForbi`). Medan man drar visas banan (`hSikt`): grön går runt, orange dras in, blå far iväg. Dragningen är Paczyński–Wiita och ljuset följer den riktiga ekvationen. Läraren påpekade att planeter förut verkade sugas ner i hålet och slungas ut igen. Test: `node skript/test-svarthal.cjs`.
- Testa med `__seek(scen, sekund)` på filmens rot (`svarthal.js`) och skärmbilder i 390 × 844 och 1200 × 760. Håll punktantalet nere (skol-Chromebooks): det finns en `kvalitet`-nivå i `kosmos.js`.
- **Status (12 nov 2026): gjort.** Filmens scener 6–9 ritas ur `kosmos.js` (WebGL, 120 000–170 000 punkter per scen, spiralgalaxer med rosa stjärnbildningsområden, Andromeda och grannar, Laniakea med strömlinjer och ljuspulser mot Den stora attraktorn, nätet med böjda trådar). Zoomövergångarna är kamerarörelser, inte uppskalade sprites; etiketter visas först när kameran är framme. Utan WebGL används de gamla 2D-ritningarna (`LVold`). 3D-modellens Laniakea och kosmiska nät (`buildGalaxy` i `ovriga/solsystemet/index.html`) använder samma generatorer via `MPKosmos.data()`; äldre enkla versionen ligger kvar som reserv om `kosmos.js` saknas. `kosmos.kvalitet = .5` på svaga enheter (`low`).
- **Inte gjort / inte provat:** Vintergatan, Lokala gruppen och universums kant i 3D-modellen är orörda (de var redan bra). Inte provat på gammal iPad eller Chromebook (punktantal och tid per bildruta), inte lyssnat på rösten mot de nya bilderna. Strömlinjerna i 3D-modellen syns svagt; pulsstyrkan i shadern (`PULS`) kan höjas.
- Skärmbildstest: `__seek(scen, sekund)` på filmens rot, `#gZoom` (0–1000) i 3D-modellen.

## 3D-resan i ny stil (dec 2026)
Lärarens önskan: samma "extrema visuella stil" som nya Zooma in, men **fortfarande vridbar**. Gäller `ovriga/solsystemet/index.html`. (Det gamla beslutet att Zooma ut inte får röras är upphävt av läraren.)
- **Vintergatan, Andromeda och Triangulum** är lysande volymer (strålföljare i shadern, `VG`, `granne()`), ritade ur kartor i `ovriga/solsystemet/bilder/`. Kartorna räknas fram av `skript/galax3d/karta.py` (Vintergatan) och `bilder.py` (allt annat). **Uträknade modeller, inga foton.**
- **Orionnebulosan, dimman runt Sjustjärnorna och Magellanska molnen är riktiga 3D-moln** (`nebulosor.js`, kopplas in av `moln3d()`): de ser olika ut från alla håll och stjärnorna ligger inne i gasen. Formen är inspirerad av foton, djupet är påhittat. De platta bilderna ligger kvar som reserv när WebGL2 saknas eller farten inte räcker (`SOL.MOLN.aktiv=false` visar reserven).
- Små galaxer och universums kant är uträknade bilder. Galaxpunkter som blir stora på skärmen visas som små galaxer och glesas ut (`GAL` i `gMat`), annars blir hoparna vita klumpar.
- Solen, planeterna, jorden och Saturnus ringar har egna shaders (korona, luft, solglitter, skuggor). Kameran landar på planetens dagsida.
- **Svaga enheter:** färre steg och punkter (`low`), och gasens upplösning sänks av sig själv om det går trögt (`VG.sk`). Inte provat på skol-iPad eller Chromebook.
- `?gammal` i adressen visar den tidigare galaxversionen (för jämförelse, och den används när WebGL2 saknas).

## Ordgömman

- Varje ordgömma genereras, aldrig samma. **Inga ord baklänges**, ingen nivåväljare.
- Kontroll: varje ord finns exakt en gång, inga ord inuti andra, inga fula ord i utfyllnaden.
- Stjärna per tema bara utan tips.

## Religionernas rum

- Fem rum: kyrka, moské, synagoga, hindutempel, buddhisttempel. Fyra delar: Stig in (upptäck 36 saker, en stjärna per tredjedel, fynden sparas i `funna`), Guiden (besökare frågar, eleven hittar saken), Packa upp (vad hör hemma här?), Samma men olika (jämför).
- **Respekt och balans:** skriv "kristna tror", "många hinduer", aldrig att något är sant eller falskt. Varje rum säger att det kan se annorlunda ut på riktigt. Inga bilder av Gud eller profeten Muhammed, inga påhittade människor som ber, inga skämt i rummen.
- **Packa upp får bara ha säkra fel.** En sak som kan finnas i flera religioner (klocka, rökelse, blommor, Ganesha i ett thailändskt tempel) står inte som fel i det rummet. Se `FELPACK`.
- Ny sak: lägg den i `rum.js` och `texter.js`, rendera bilden och lägg den i `bilder/s-<rum>-<sak>.webp`. `m` flyttar pricken om den täcker en annan sak.

## Källkollen

- Fyra delar: Rama in (beskär en bild så att rubriken ser sann ut), Vem ligger bakom? (tre ledtrådar och syfte), Detektiven (undersök, bestäm, peka ut beviset), Stoppa ryktet (nätverk där en källkollare stoppar spridningen).
- **Allt är påhittat:** nyheter, namn och orter. Adresserna slutar på `.exempel` så att de aldrig leder någonstans. Inga riktiga tidningar, företag eller personer.
- **Målet är inte att misstro allt.** Varje runda i Detektiven har två nyheter som stämmer, två som inte gör det, en reklam och en som ingen kan veta. Rätt svar räcker inte, eleven ska visa hur den vet.
- Vi lär inte ut att leta fel i AI-bilder, för det går snart inte att se. Rådet är att kolla vem som säger det och vad andra säger.
- Nya rykteskartor: ta fram ett mål med `losning()` i `regler.js`. Den som väljer på måfå ska i snitt hamna under målet.

## Styr kommunen

- Fyra delar: Vem bestämmer? (samtal till kommun, region eller stat), Ditt första år, Fyra år vid makten (händelser och val), Tuffa tider. Pågående spel sparas i `spel` i nyckeln.
- Ett mynt är ungefär fem kronor av varje hundralapp. Behoven (skola 8, omsorg 6, gator 2, övriga 1) är förenklade men skola och omsorg tar mest, som i verkligheten. Sidan säger att siffrorna är förenklade och att många politiker röstar tillsammans på riktigt.
- **Alla tre skattenivåerna ska gå att vinna med** så att spelet inte tar ställning. Den som fördelar på måfå ska nästan aldrig vinna. Ändras `spel.js`: låt några hundra påhittade omgångar köra och kontrollera båda.
- Kommunen, invånarna och händelserna är påhittade. Inga partier nämns. Elsa, 10 år, får inte rösta.

## Samma plats, 10 000 år

- En påhittad vik på södra Norrlands kust, i nio tider från istiden till i dag. Havet sjunker på riktigt när eleven drar i tiden. Fyra delar: Res i tiden (27 fynd), Hitta ändringen, Ställ tiden och Arkeologen. Stjärnor `1`–`4`, funna saker i `fynd`.
- **Allt som ligger vid vattnet placeras efter havets nivå** (`vid()` och `niva()`), aldrig med fasta tal. Ändras nivåerna i `tid.js` flyttar platserna med. Kör då testet.
- Höjderna är hoptryckta och husen för stora, och det står på startvyn.
- Medvetna val: husen på 1600-talet är omålade och kyrkan får sitt torn först senare. Det stämmer bättre med Norrland än röda stugor och kyrktorn från början.

## Vikingatiden och Demokrati

- **Vikingaresan** (dec 2026) ersätter Myt eller sant. Eleven styr fritt på en riktig karta, köper och säljer i 14 hamnar och ska hem före vintern. Tre resor med mål och stjärnor (`r1` Hedeby, `r2` Island, `r3` Miklagård) och en fri resa med rekord. Varje pågående resa sparas för sig (`resa` i nyckeln). Gamla stjärnor (`1`) ligger kvar.
- Kartan görs av `skript/vikingakarta.py`. `vatten.png` säger var man kan segla: små öar är borttagna och vattnet är en ruta bredare än på bilden, annars fastnar skeppet. Ändras hamnar, floder eller fart: kör testet, som seglar alla sträckor.
- **Priserna är påhittade, men var varorna fanns och var dyra ska stämma.** Det står på startvyn, liksom att vikingarna också plundrade och sålde människor. Trälar är aldrig en vara i spelet.
- **Runskrivaren** ger inga stjärnor. Namn som skrivs sparas inte. Runstenen används också när en resa är slut. `pastaenden.js` används av Sant eller myt i Specialare.
- **Demokrati** (omgjord nov 2026, lärarens krav: bättre men fortfarande individuell, man ska kunna jobba själv). Frågeövningen är borta. Tre nivåer: **Klassrådet** (eleven röstar själv med sitt djur, räknar klassens röster, pekar ut vinnaren och avgör om det blev majoritet), **Valet** (stegen i vallokalen i rätt ordning, vem som får rösta, dela ut tio platser efter rösterna, nästa valår, vem gör vad) och **Rättigheter** (rättighet eller önskan, demokrati eller inte, para ihop begrepp).
- Vinnaren i klassrådet leder alltid med minst två röster, så att elevens egen röst aldrig ger oavgjort. Majoritet räknas efter elevens röst; "precis hälften" är inte majoritet och förklaras så.
- Partierna är påhittade (Äppelpartiet, Bollpartiet, Stjärnpartiet). **Inga riktiga partier eller politiker.** Fakta som används: rösträtt vid 18 år senast på valdagen, val vart fjärde år, riksdagen bestämmer lagarna, regeringen styr landet, statsministern leder regeringen, kungen är statschef.
- Fler frågeövningar ur den gamla frågemotorn byggs inte.

## Borttaget med flit (bygg inte igen)

Sveriges landskap (frågeövning), Raketbygget och Månbasen. Det gamla Zooma ut-läget och En stjärnas liv-läget (ersatta av filmer). Kortet "Från solsystemet till Vintergatan" i Rymdlabbet. Supernovans ljud. Gamla stan som start för resan. Lund bland städerna.

## Väntar

- Inte testat: mobil och äldre Chromebooks för universumresan och Jättarna i 3D, riktig röst i resorna.

## Zooma in och skalresan (14 nov 2026, lärarens önskan)

- **Filmen Zooma in** (`zoominfilm.js`, `MPZoomInFilm`): åtta steg från handen till kvarkarna och en nionde scen där kameran backar ut till jorden. **Dec 2026 först en renderad 3D-film, nu reserv** (lärarens önskan: "extrem visuell stil"): `film/zoomin.mp4` (1280 × 720, utan ljud), gjord i Blender med skripten i `skript/zoomin3d/`. Videon ritas på filmmotorns duk och följer filmens klocka, så röst, undertexter, hastighet, scenknappar och linjalen fungerar som förut. Etiketternas punkter och bildens verkliga bredd ligger i `film/zoomin-data.json`. Allt är modeller, inga foton (kvarkscenen märks "Modell · ingen har sett en kvark"). Går videon inte att spela ritas den gamla 2D-versionen, som ligger kvar i samma fil. Byts videon eller datafilen: höj `FILMVER`. Manus: `manus/zoomin-manus.txt` (med faktalista), röst i `ljud/zoomin/`.
- **Göra om en tagning i reservfilmen:** ändra `skript/zoomin3d/t<nr>_*.py`, ta bort den tagningens bilder, kör `rendera.sh` (fortsätter där den slutade, hela filmen ca 9 timmar på lärarens M1), sedan `montera.py` och `koda.py` (kommandona står i filerna). Handen kommer ur Human Base Meshes (Blender Studio, Dan Ulrich, CC0), resten är byggt med kod.
- **Zooma in är en enda obruten kamerarörelse** (lärarens önskan 17 nov 2026: "sömlös, inte olika scener som tar ut varandra"). Tio tagningar, var och en i sin verkliga skala: hand, hudens yta, hornlager, cell, cellkärna, tråden rullas upp, DNA i atomer, atom, atomkärna, proton. Nästa nivå växer fram ur bildens mitt medan båda zoomar lika fort (`OV` i `montera.py`). Kamerans väg: `BR` (bildens bredd) i varje tagning. Förstoringen och en skalstock visas i hörnet. Den ritade reservens väg ligger i `ZF`, `LINK`, `IN`/`UT`.
- **Skalresan** (`skalresa.js`, `MPSkalresa.start("in"|"ut")`): kopplar ihop Zooma in och Zooma ut. En linjal överst i filmen visar alla 17 stegen (kvark till vänster, kosmiska nätet till höger) och är samtidigt reglaget: tryck eller dra för att hoppa till ett steg, även över till den andra filmen. Slutrutan har "🚀 Fortsätt ut i universum" respektive "🔬 Zooma in till atomen". Filmen Zooma ut är inte omgjord än: linjalen läser scenen ur filmens egna prickar (`.sh-dot.done`) och byter scen genom att trycka på dem.
- Reglaget är **stegvist, inte en obruten zoom** (annars måste filmen Zooma ut byggas om). En egen reglagesida valdes bort: linjalen i filmen gör samma sak.
- Rymdlabbet startar båda filmerna genom `MPSkalresa` (kort "Zooma in" med egen bild `ovriga/rymdlabbet/zoomin-kort.jpg`, gjord ur filmen). Djuplänkar: `#film-zoomin`, `#film-zoom`. Genväg på NO-sidan och två rader i `sok.js`.
- **Filmen ritas i 3D direkt i webbläsaren** (22 dec 2026, lärarens val efter provet: den renderade filmen flimrade och hade 24 bilder/s). `film/zoomin3d/`: `motor.js` (kamera, ljus, oskärpa, övergångar), `hand.js`, `cell.js`, `trad.js`, `atom.js` (tio världar i verklig skala), laddade i en ram bakom filmens duk av `zoominfilm.js`. Allt räknas ut ur filmens tid, så paus, fart och linjalen fungerar som förut. Man kan **dra i bilden för att titta runt**, blicken glider sedan tillbaka.
  - **Så lite scenbyte som möjligt** (lärarens önskan): nästa nivå växer ur bildens mitt i samma takt som kameran närmar sig (`OV`, `mk`), och början av varje nivå har samma färg som slutet av den förra. Molnen i atomen ligger där DNA:ts kulor låg (`grannar()`), och kvarkarnas skal är samma proton. Kameran saktar in men stannar aldrig.
  - Varje nivå har egen skärpa (`QV`) som sänks om datorn inte hinner. **Reserv:** `film/zoomin.mp4` utan WebGL 2 eller när det går för långsamt, därefter de ritade 2D-nivåerna. Prova med `?film=video` och `?film=2d`.
  - Ändras något i `film/zoomin3d/`: höj `VER3` i `zoominfilm.js`. Handens fil görs om med `python3 skript/zoomin3d/exportera_hand.py`.
- **Väntar:** röstfilerna (läraren), Zooma in i Biografen i 3D-världen (kräver en rad för rymdfilmerna där), prov på riktig iPad/Chromebook.


- **Ordgömman (26 nov 2026):** teman Djur, Frukt och grönsaker samt Kroppen använder gemensamma rasterbilder med tydliga konturer. Några återkommande föremål används även i andra teman. Ordlister och generering är oförändrade.
