# Övriga ämnen

_Det som gäller nu för Kodverkstan, Tangentbordet, Pengar och sparande, Tidslinjen, Europakartan, Världskartan, Draw it! och Extra (Ansiktsloppan, Hörnillusioner). Hur varje del byggdes, datakällor, tal och alla turer kring Ansiktsloppans insida står i `docs/historik/ovriga-amnen.md` (sök där med `grep -n "ord" docs/historik/ovriga-amnen.md`, läs inte hela)._

## Var ligger vad

| Mapp | Övning | localStorage-nyckel |
| --- | --- | --- |
| `ovriga/kodverkstan/` | Kodverkstan: block (Blockly i `lib/blockly/`), egen tolk, 20 uppdrag, 8 exempel, Fri duk | `mattespel-kodverkstan-v1` |
| `ovriga/tangentbord/` | Tangentbordet: tiofingersträning | `mattespel-tangentbord-v1` |
| `ovriga/pengar/` | Pengar och sparande. Kurserna i `kurser.js` (`?v=N`). | `mattespel-pengar-v1` |
| `tidslinjen/` | Tidslinjen (SO): 48 bildkort, fyra lägen | `mattespel-tidslinjen-v1` |
| `ovriga/europa/` | Europakartan: 50 länder, flaggor (flag-icons, MIT) | `mattespel-europa-v1` |
| `ovriga/varlden/` | Världskartan: världsdelar, hav, Lurad av kartan? | `mattespel-varlden-v1` |
| `ovriga/rita/` | Draw it! (engelska). Modellen DoodleNet i `modell/`, TensorFlow.js i `lib/`. | `mattespel-rita-v1` |
| `engelskaord/`, `klockanengelska/` | Engelska ord, Klockan på engelska | `mattespel-<namn>-v1` |
| `extra/index.html` | Ämnet Extra: saker man skapar, skriver ut och bygger | – |
| `ovriga/ansiktsloppan/` | Ansiktsloppan (ligger under Extra, adressen är kvar) | – (sparar inget) |
| `extra/hornillusion/` | Hörnillusioner | – (sparar inget) |
| `extra/trummaskin/` | Musiklabbet (kortet ligger i Fler ämnen under 🎵 Musik sedan 16 nov 2026, adressen är kvar), se `docs/musiklabbet.md` | – |
| `oandliga/` | Oändliga duken: oändligt zoom-ritprogram under 🎨 Bild i Fler ämnen (sparas bara lokalt i IndexedDB `pluggparken-oandliga-v1`, aldrig i `PKEYS`) | – |

**Extra** är bara för udda pyssel och sådant som inte är ett ämne (nu Hörnillusioner och Ansiktsloppan). Allt som hör till ett ämne, som musik, ligger i Fler ämnen (lärarens beslut 16 nov 2026).

Kartorna är gjorda ur Natural Earth (public domain). Europakartan, Världskartan och Sverigekartan delar samma spelskärm.

## Regler som gäller flera

- **Riktiga foton, inga emojis, för djur och föremål** i kartorna och Tidslinjen. Bara fria licenser, med källa och licens under "Bilder och källor".
- **Fri text och uppgifter om personer sparas aldrig** och läggs aldrig i `PKEYS` (Min tidslinje, egna bilder i Kodverkstan, foton i Ansiktsloppan). Den som vill ha kvar något skriver ut eller laddar ner.
- **Dölj aldrig SVG-delar med `.hidden`** (egenskapen finns inte på SVG-element). Använd `style.display`.
- **Drag på pekskärm** kräver `touch-action:none` på ytan, annars skrollar sidan och biten flyttar sig bara lite.
- **Inga nivåer i SO-övningarna** ("även de yngsta är smarta"), och inga flervalsfrågor som enda innehåll.

## Kodverkstan

- **För dator och surfplatta.** På mobil visas en vänlig ruta, layouten där är inte prioriterad.
- **Alla rörelser ska synas.** Gå, glid, vrid och storlek sker i små steg per bildruta. Bara `hoppa direkt till x y`, visa/göm och byt bakgrund sker direkt.
- **Egen tolk, ingen `eval` och ingen kodgenerering.** Inga mutatorer i blocken (ska fungera med fingret).
- **Blockmenyns kategorier är färgkodade** och bara de kategorier uppdraget behöver visas.
- Vinstrutan väntar ett par sekunder och är en banner längst ner i scenen, så att man hinner se vad djuret gjorde.
- Varje figur har egna block. Facit finns för alla uppdrag och kan öppnas i Fri duk.
- Figurerna är bilder ur Kenneys bibliotek (CC0), inte emojis.
- Test: kroken `window.__kv` kör alla facit automatiskt.

## Tangentbordet

- Kräver ett riktigt tangentbord. En färg per finger, nästa tangent blinkar.
- **🌠 Ordregnet** (16 nov 2026, lärarens önskan efter ett klipp med ett skriv-och-skjut-spel; egen svensk version med eget namn, tema och kod): femte läget. Ord faller som stjärnfall mot en stad, man börjar skriva ett ord (det lyser guld, rätt bokstäver blir gröna) och trollstaven 🪄 skjuter ner det när det är klart; når ett ord den röda linjen tappar man ett hjärta (tre hjärtan). Nivån stiger var åttonde ord (fortare, tätare), och då firas det (läraren ville ha "större happening"): spelet står still knappt två sekunder, stor skylt "Nivå 3!" med en peppande rad och tre studsande stjärnor, stjärnregn och stjärnfall, fanfar; med minska rörelse bara skylten. Fem ordpaket i stigande svårighet: Hemraden (åk 1), Korta ord (åk 1–2), Vanliga ord (åk 2–3), Långa ord (åk 3–4), Svåra ord (åk 5–6). Stjärnor per paket (`regn1`–`regn5`): 10, 20, 35 nerskjutna ord; rekord i poäng. Backsteg släpper valt ord. Paus, och paus när fliken göms.
- Texten som ska skrivas sitter fast överst på pekskärm.
- Inte åtgärdat: en elev fastnade på iPad efter några bokstäver (troligen engelskt tangentbord eller fält som töms).

## Pengar och sparande

- **Tidsmaskin, inte realtid** (ingen server, och realtid lär ut jakt på snabba vinster). Startåret 2007 är fast och förklaras öppet.
- **Bitcoin och Ethereum beskrivs neutralt:** fakta åt båda hållen, inga råd och ingen moral.
- **Inga vapen-, spel om pengar-, alkohol- eller tobaksbolag.** Inga logotyper.
- **Inforutor ska rymmas i en eller två korta meningar.**
- **Skriv aldrig skatte- eller avgiftssiffror ur minnet.** Kontrollera mot källa. Fondavgiften ingår i kursen, skatt ingår inte.
- Nya bolag ger en notis och stoppar inte tiden. Riktiga stopp bara vid finanskrisen, corona, bitcoins uppgång och fall och inflationen, och där måste eleven välja.
- Spela-knappen ligger direkt under grafen och får inte knuffas av notiser. Två kolumner från 1 000 px.
- Följer sajtens ljusa och mörka läge (ljust är standard).
- Stjärnor ges bara för frågorna. Inget diplom.

## Tidslinjen

- Riktiga bilder från Wikimedia Commons. Elva tider från stenåldern till nutid.
- **Min tidslinje sparas aldrig** (namn och födelseår är personuppgifter): allt ligger i sidans minne och glöms när man lämnar läget. Affischen skrivs ut på liggande A4. Slingrande stig upp till 10 händelser, rak linje upp till 24.
- Frågan visas stort och svaret i en ruta med rubrik före Nästa.

## Kartorna

- **Europakartan:** 50 länder inklusive småstaterna. Små länder har en vit ring, och vid gränser vinner det mindre landet.
- **Hemmet (dec 2026)** har samma upplägg som Sverigekartan: kartan, delarna och en stor knapp, Öva, på första skärmen. Skalet, Öva-motorn och resultatet delas i `kartor.js` och `kartor.css`. Test: `node skript/test-europa-varlden.cjs`.
- **Europa:** Länder, Huvudstäder och Flaggor övas var för sig och har egna räknare (`kan`, `hs`, `fl`). Gamla `kan` räknas som Länder. När en region sitter ges stjärnorna för den.
- **Världen:** Världsdelar, Hav och Djur. Djuren räknas i `dj`. Norra ishavet är smalt på mobil, så där räcker det att fingret nuddar havet när det är rätt svar.
- **Världskartan:** Oceanien (inte Australien) som världsdel, fem världshav. Inget spel om havsdjur. Lurad av kartan? har valet "Som Google Maps" eller "Rätt storlekar".

## Draw it!

- Datorn säger sina gissningar högt på engelska (lärarens undantag från 🔊-regeln).
- Den svenska översättningen är dold tills eleven trycker.
- Rätt kräver förstahandsgissning, minst 35 %, två kontroller i rad och minst 2 sekunders ritande. Trösklarna är justerade tre gånger mot riktiga teckningar: ändra dem inte utan att mäta. Inga gissningar på ett ensamt streck.
- 20 sekunder per ord, 6 ord per runda. Teckningarna skickas ingenstans.

## Engelska som eget ämne (24 nov 2026)
- Läraren: engelska behövde fler övningar och ett eget kort, och får gälla upp till åk 6. **Eget ämneskort på första sidan** (`amnek en`, pratbubbla "Hi!") och **ämnessidan `engelska/`** (samma mall som `fler/`). `huvud.js`: `engelska` i `NYMENY` och `amneAv` (engelskaord, klockanengelska, monsterfabriken och Draw it! hör till Engelska), 🏝️ leder till Fler ämnen-ön. Övningarna ligger kvar i Fler ämnen också.
- **Planerade övningar** (läraren gillade alla sex): Monsterfabriken (byggd), Var är katten? (in/on/under), Hello! (prata med djuret, spela in sig själv), Måla efter röst, Shopping, Morning routine (på tavlan).

## Monsterfabriken (`monsterfabriken/`, `mattespel-monsterfabriken-v1`)
- Lyssna och bygg monstret: kroppsfärg (7), kroppsform (rund/lång/fyrkantig), mönster (slät/prickar/ränder), ögon 1–6, armar 0/2/4/6, ben 0/2/3/4, horn 0–3, öron 0/2, vingar 0/2, svans 0/1, mun (stor/liten/ledsen/förvånad), huvudbonad (hatt/krona), glasögon och fluga. Dellådan har två flikar (**Kropp & delar** och **Saker & mun**) med engelska namn och svenska under, samt röd prick på den andra fliken om något är fel där.
- **Fyra nivåer + Fri monsterverkstad** (12 stjärnor totalt): **Nivå 1** en sak i taget (åk 1–3, 8 uppgifter), **Nivå 2** tre saker i rad (åk 3–4, 5), **Nivå 3** läs en beskrivning i löpande text och bygg allt (åk 5–6, 5), **Nivå 4: Fixa felet!** (åk 4–6, 5; ett färdigt slumpat monster med 3 fel som ska rättas). **Fri monsterverkstad** låter eleven bygga fritt, slumpa monster, höra engelsk beskrivning live och spara upp till 12 monster i **Mina monster** (`data.galleri` i samma sparnyckel). Nivåkorten 1–4 har varsin målad kortbild (`niv1.webp`–`niv4.webp`).
- 🔊 bara när man trycker. Riktig röst Philippa (`IbXTsH7MlHi5GQco8zZH`), 49 inspelade meningar i `ljud/monster/` (`m1`–`m49`, varje mening inspelad för sig, 64 kbps mono; `m29`–`m49` med `speed: 0.85` för lugnt barntempo, `LJUD_V = 4`, manus i `manus/monster-manus.txt` och `manus/monster-manus-nytt.txt`). Är sajtens ljud av visas meningen som text i stället.
- Monstret byggs av 15 målade rasterbilder med transparens i `monsterfabriken/bilder/` (bildgenererade i enhetlig gouache/plysch-stil; promptar i `PROMPTS.md`). `monsterbygge.js` och `.css` sköter fri dragning, tryck-välj/placera, piltangenter, borttagning, ångra, CSS-färgning och maskade mönster (`spots`/`stripes`). Rättning jämför egenskaper, aldrig placering. Klistermärke 👾 Monstermakaren (tre stjärnor på nivå 3).

## Hello! (`hello/`, `mattespel-hello-v1`)
- Samtal på engelska med elevens eget djur (`owlSVG(lasDjur())`), **utformat som en mobiltelefon** (lärarens önskan): telefonram, statusrad, djurets namn och "online"/"skriver …" överst, pratbubblor med svansar (djuret vitt till vänster, eleven blå till höger, "Läst ✓✓"), svarsförslagen nere vid en låtsas-skrivruta. På dator är telefonen så hög som fönstret och text och knappar växer med (`--h`, `em`), så att allt får plats. Djuret frågar (🔊 i bubblan, "Vad betyder det?" under), eleven väljer sitt svar av tre. Hela samtalet ligger kvar och kan bläddras.
- Banken (`SAMTAL`, nov 2026 dubblerad på lärarens önskan): **nivå 1** 11 repliker (åk 1–3; varje runda hello först, goodbye sist och fyra slumpade emellan), **nivå 2** 13 (åk 3–4), svaren har 🔊; fel svar är svar på andra frågor (`inte` hindrar svar som nästan passar). **Nivå 3** 11 (åk 5–6): i affären, på gatan, i skolan; svaren **läses** (inget ljud, annars avslöjas felet), ett av dem är nästan rätt med ett grammatikfel och en svensk förklaring. Varje runda är 6 repliker (`RUNDA`).
- Fel: bubblan skakar, blir rosa och en förklaring visas; eleven försöker igen. Efter rätt svar: "🎤 Säg det själv" (spelar in 3 s och spelar upp, inget sparas) och Nästa. Klistermärke 💬 Pratkvarnen (tre stjärnor på nivå 3).
- **Ljudnivå:** alla klipp ljudnormaliseras till -18 LUFS (ffmpeg loudnorm), annars låter rösterna olika starka (Lauras var nästan ohörbara). Höj `LJUD_V` när filerna byts.
- **Hela övningen i mobilen** (dec 2026, lärarens önskan): startsidan är en SMS-inkorg ("Meddelanden") inuti `.tel > .skarm`, med elevens djur fäst överst (Nivå 1–3) och de sex chattarna under (med oläst-prick tills 3 stjärnor). `‹`-knappen i chattens toppbar (och sidhuvudets `←`) går tillbaka till inkorgen; resultatet visas som ett kort inuti chatten med "Ny berättelse / Spela igen" och "Chattar". På mobil (≤520 px) visas appen kant-till-kant utan extra telefonram. Stöd för mörkt läge i mobilen.
- **Chattar** (nov 2026, lärarens önskan "öka olika chattar"): sex berättelser i sex steg med fast ordning och egen person, emoji och röst: 🧒 Leo (ny kompis, åk 1–3), ☕ Kaféet, 🩺 Doktorn, 🎂 Mia (kalas) (åk 3–4, svaren har 🔊), 🗺️ Vilse i London och 🏫 Nya skolan (åk 5–6, läs själv, ett svar med grammatikfel). Fel alternativ tas ur samma chatt (`inte` hindrar svar som nästan passar). Stjärnor per chatt sparas som `c-<id>` i samma nyckel.
- **Fyra berättelser per person** (nov 2026, lärarens önskan om omspelbarhet): `FLER[id]` = tre extra berättelser utöver `rep`. Varje gång chatten öppnas slumpas en berättelse, aldrig samma som förra gången (`data.senast[id]`). Stjärnorna gäller personen, inte berättelsen.
- Rösten Philippa, 59 meningar för nivåerna och 240 för chattarna (personerna: Peter, Freya, Daniel, Nella, Jack Anthony, Laura) i `ljud/hello/` (`q-<id>`, `a-<id>`, manus `manus/hello-manus.txt`), varje mening inspelad för sig. Innehållet ligger i `SAMTAL` överst i skriptet.

## Var är katten? (`varkatten/`, `mattespel-varkatten-v1`)
- Lägesord på engelska. Ett rum med en låda, en stol och en säng med egna målade rasterbilder och fyra saker (cat, dog, ball, teddy). **Nivå 1** (åk 1–3, 8 uppgifter): in, on, under, next to, en sak i taget. **Nivå 2** (åk 3–4, 6): två meningar i rad, också behind, in front of och between. **Nivå 3** (åk 5–6, 6): alla saker står i rummet, "Where is the dog?", välj rätt mening av tre (🔊 vid varje).
- Medan man drar visas saken på den närmaste platsen med rätt djup (bakom stolsryggen, i lådan, under sängen) innan man släpper (lärarens önskan). "Behind the chair" = saken tittar upp över stolsryggen.
- Dra saken till rätt plats (streckade ringar visas medan man drar) eller tryck på saken och sedan på ringen. "Next to" godtas på båda sidor, och mellan två möbler räknas också som bredvid. Fel: andra försöket visar en grön ring där saken ska stå. Efter rätt svar visas meningen på engelska och svenska.
- Rösten Philippa, 21 delar i `ljud/katten/` (manus `manus/katten-manus.txt`): "Put the cat," + "under the chair." spelas direkt efter varandra. Är ljudet av visas meningen som text.

- Illustrationerna finns i `varkatten/bilder/`, promptar i `PROMPTS.md`. Katten är en grå brittisk korthår och hunden en strävhårig terrier med naturliga ögon. Bildlagren visar saker inuti lådan och bakom/under möblerna; `bilder.css` sköter rummets bildstil. Nivåer, röst och sparnyckel är oförändrade.

## Engelska ord

- Omgjord nov 2026: inga "välj rätt ord av fyra". Uppgifter: **lyssna** (🔊 säger ordet, tryck på rätt bild av sex), **läs** (ordet står, tryck på bilden), **bygg** (stava ordet med bokstavsbrickor) och på nivå 3 **para ihop** (fyra engelska och fyra svenska fraser), **hör** (lyssna, välj betydelsen) och bygg frasen av ordbrickor.
- **Bilderna byts i listan `ORD`** överst i skriptet: `[engelska, svenska, bild]`. Bilden är en emoji, `färg:#hex`, `tal:7` eller en bildfil (`bilder/cat.webp`). Läraren gör om bilderna själv; byt bara tredje värdet.
- Efter första felet i en lyssna-uppgift visas ordet i text, så att ingen fastnar utan ljud. Finns ingen röst i enheten visas ordet direkt.
- Bilden får bara kunna betyda ordet.

- **Riktig röst (17 nov 2026):** 🔊 spelar mp3-filer med rösten Philippa (ElevenLabs, brittisk) ur `ljud/engelska/` via `engelska.js` (`MPEngelska.tala(text, reserv)`); `karta.json` kopplar text (gemener) till filnamn. Saknas filen används webbläsarens röst. 202 uttryck: alla ord och fraser i `ORD`/`FRASER` samt alla klockfraser (12 timmar × femminuterstider). **Lägger du till ord eller fraser: kör `node skript/bygg-engelska-ljud.js <mapp>` (skriver `<mapp>/en-manus.txt` och `ljud/engelska/karta.json`), sedan `ELEVEN_SETTINGS='{"stability":0.5,"similarity_boost":0.75,"speed":0.9}' node skript/elevenlabs.js <mapp>/en-manus.txt ljud/engelska`** (hoppar över filer som finns). Gäller även Klockan på engelska. Draw it! har kvar datorrösten.

## Klockan på engelska

- Omgjord nov 2026: inga svarsalternativ. Två sorters uppgifter: **ställ klockan** efter frasen ("Set the clock to half past three", visarna dras med `klocka.js`) och **bygg klockslaget** av ordbrickor efter en klocka.
- 🔊 läser frasen på engelska (en-GB), bara vid tryck. I bygg-uppgifter finns 🔊 först efter svaret, annars avslöjas det.
- Förklaringen visar alltid det svenska klockslaget ("half past three = halv fyra"), eftersom det är just där svenskan och engelskan skiljer sig.
- Ett klockslag där samma ord behövs två gånger (five past five) kommer aldrig.

## Extra

- **Extra är för sådant man skapar, skriver ut och bygger.** Specialare är minilektioner.
- Utskrifter har "pluggparken.se" litet och grått i hörnet.
- **Hörnillusioner:** `engine.js` och `pdf.js` ska inte ändras utan anledning. Kräver http (Web Workers). Läraren ska skriva ut och testa; bygg ingen marginal före det.

### Ansiktsloppan

- **Geometrin får inte ändras:** `EXT`, `INT`, `renderInto`, `paint` och `compose`. Alla rättningar görs på bilden före vikningen (`composeUt`).
- Tre perspektiv: utsidan (ansiktet), öppningen A–D (din egen mun) och öppningen E–H (den färdiga bilden med hjärna, tänder och tunga). "Byt plats" byter öppning.
- Utsidan speglas per kvadrant före vikningen (rättat efter lärarens vikta testark).
- Testark: `ovriga/ansiktsloppan/?test`. **Vikningen går inte att bedöma på skärmen:** be läraren skriva ut, vika och fota innan något ändras i placeringen.
- Standard är ett stort ansikte (`ABST` 0,32), reglagen **Huvud**, **Dockstil** (standard 55 %: lätt horisontell breddning + lokal mjuk förstoring av ögon, näsa och mun runt de tre utpekade punkterna i `renderExt`, utan skarvar och utan att röra vikgeometrin) och **Fisheye**. Kameraguiden lägger munnen nära mitten (`y = 54`) så fotot räcker under hakan. Editorn visar en ren gul mittlinje för munnen (40 %, utan ändstreck/text) på utsidan och romb-kontur på insidan. Tomma kanter fylls med en utvidgning av fotot.
- Standardbilderna på insidan är fotorealistiska rasterbilder (1024 × 1024): **Fin** (`mun.jpg`) är alltid standard av de sex valbara färdiga munnarna på fliken Insida (`mun.jpg` Fin, `mun-tokig.jpg` Tokig, `mun-sliten.jpg` Sliten, `mun-vampyr.jpg` Vampyr, `mun-monster.jpg` Monster, `mun-robot.jpg` Robot) för A–D samt sex matchande "inne i huvudet"-bilder (`insida.jpg`, `insida-tokig.jpg`, `insida-sliten.jpg`, `insida-vampyr.jpg`, `insida-monster.jpg`, `insida-robot.jpg` med 3D-hjärna/CPU-kärna och förkompenserade raka tänder) för E–H som växlar automatiskt med vald mun (eget munfoto använder `insida.jpg`). `sample('int')` och `hjarna.png` ligger kvar som snabb reserv medan bilderna laddar.
- Allt sker i webbläsaren, inget laddas upp, inget sparas. Exporterar som A4-PDF (`ansiktsloppa.pdf`, 300 dpi, minimal inbyggd PDF 1.4-skrivare utan externa bibliotek; reservbild i `<details>` om surfplatta blockerar nedladdning). Sidan har `data-nav="av"` så att ← lämnar med ett tryck.

## Väntar

- Tidslinjen: paket med Sveriges kungar och USA:s presidenter (pausat).
- Kodverkstan: dela projekt via länk, fler uppdrag, matteblock.
- SO: fler övningar (inte minilektioner).

## Röstlabbet

`rostlabbet/`, under Extra → Ljudexperiment. Lokal Chimera-motor (WASM/AudioWorklet) och två synkroniserade canvasvyer (genomskärning och förenklat ansikte framifrån): dra tunga, käke och läppar eller använd reglagen. Nio vokaler (A/E/I/O/U/Y/Å/Ä/Ö), vanlig röst, viskning, sång, tonhöjd och tre experiment. Ingen mikrofon, uppladdning, sparad progression eller stjärnor. Ljud kräver Starta och stoppas vid Tyst, flikbyte, fokusförlust och gemensam ljudavstängning. Utforskande ljudmodell, inte svensk uttalsbedömning. Meningsrutan (max 200 tecken) använder samma Chimera-motor: `svenska-ljud.js` gör en enkel svensk ljudtolkning, motorns planPhrases skapar artikulationsgester och workletens verkliga telemetri driver munbilden. Ingen Web Speech eller separat uppläsare. Uttalet är experimentellt (svenska U, sj/tj och prosodi approximeras). Manuell röst och textläge stoppar varandra. U-knappen är en approximation mellan Y- och O-positionerna. Ursprung, låst version och MIT-licens i `rostlabbet/chimera/SOURCE.md` och `LICENSE.txt`. Webbläsartest: `skript/test-rostlabbet.cjs` (PLAYWRIGHT_PATH kan anges).
- **Sjung och spela, Beatbox, Djurens röster** (lärarens önskan nov 2026 efter en video på originalet; `rostlabbet/scen.js`, flikar under huvudet, samma motor via `window.__rostApi` i `rostlabbet.js`). Sjung: Blinka lilla (svenska stavelser ur `svenska-ljud.js`, Twinkle-melodin), Twinkle, Daisy Bell, Made of air och Egen text; ▶ Låt huvudet sjunga (`planSong`, karaoke) eller pianot där varje tangent sjunger nästa stavelse (`planNoteOn/Off`), nästa ton lyser gul, svenska tonnamn (H). Beatbox: motorns sju takter (svenska namn), tempo, tio ljud som knappar med förklaring av hur munnen gör, egen takt genom att välja ljud och trycka på stegen, förstärkt tre gånger. Djur: sångfågel, weddellsäl, alligator, elefant med motorns läten; de lägsta (infraljud) spelas fyra gånger högre när "Gör de lägsta ljuden hörbara" är ikryssad, och texten förklarar varför. Röstval Barn / Ljus vuxen / Mörk vuxen. Små munnar framifrån (`canvas.mun`) i flikarna eftersom genomskärningen ligger långt upp på mobil. Tyst stoppar allt.
- **Instrumentpanel** (lärarens önskan: "allt får plats på samma sida som på originalet"): ingen stor rubrikruta; huvudet (genomskärning och framifrån) till vänster, flikfältet Forma · Prata · Sjung · Beatbox · Djur · Ljudskola till höger (`#lagen`, styrs av `visaFlik` i `scen.js`). På dator (från 900 px) fyller panelen fönstret och sidan scrollar inte, bara högerpanelen om ett läge är långt. I Djur ritas djurets genomskärning där huvudet annars är (`#djurcanvas` i `.visual`). Experimenten och Om Röstlabbet ligger i Forma. På mobil kommer huvudet först och flikarna under; de små munnarna visas bara där.
- **Version 2 (lärarens "bygg alla coola grejer" efter chimera.audio):** egen text sjungs till sex melodier (Drömsk, Glad, Sorgsen, Lekfull, Mjuk vals, Blinka lilla), varje mening blir en rad (originalets fit-regler); **tonrulle** (grönt = det du spelar, gult = sången); **🎬 Spela in film** (huvudet, munnen och texten i en stående film 540×960 med ljudet, MediaRecorder, mp4 där det går annars webm, sparas bara på enheten, "💾 Spara filmen"); **beatbox-rutnät** (ett ljud per rad, ett steg per ruta, Töm takten); **djurens genomskärningar** (`djurbild.js`, luftvägarna lyser av ljudtrycket, ljudkällorna pulserar); fliken **🔤 Ljudskola** (`skola.js`): vokalkarta där man drar fram vokalen (svenska bokstäver där de finns) och konsonanter i grupper efter var i munnen de görs, sägs mellan två a. Inte med: spektrum, spektrogram, stämband i slowmotion, mätvärden och 3D (läraren fick välja; för avancerat).

- **Engelska ord (26 nov 2026):** djur, föremål, kroppsdelar och mat använder `illustrationer.js` med det gemensamma rasterbiblioteket. Färger och siffror visas fortfarande direkt. Orduppgifter, uppläsning och rättning är oförändrade.

## Oändliga duken (`oandliga/`)
- Fristående fullskärms-ritprogram för **oändliga zoom-bilder** under ämnet **🎨 Bild** i Fler ämnen (`fler/index.html`, `ovriga/index.html`) och i `sok.js`.
- **Zoom-motor:** hierarkiskt zoom-träd (`NODE_F = 256`, upp till 28 nivåer) med kamerarelativ skärmprojicering och polygon-/linjeklippning i JS, så ritandet aldrig tappar precision eller darrar vid djup zoom.
- **UI & verktyg:** samma frostade glas-stil som Klasstavlan (`Inter`), med snabbfärger direkt framme i toppen, inbyggd HSB-färgväljare (skugga/blänk-rad + 5 paletter: Bas, Natur, Pastell, Neon, Jord + senast använda + pipett/långtryck), 8 proffspenslar med live-streckförhandsvisning (Bläckpensel, Fineliner, Blyerts, Airbrush, Akvarell, Kalligrafi, Glöd/Neon, Krita), **Utjämning (StreamLine 0–88 %)**, **QuickShape** (håll still för rak linje/cirkel/ellips), Fyllpensel, Former, Sudd (mask + streck), Lasso, **Symmetri & kalejdoskop** (2–24 delar, spegling eller rotation, centrerbar på valfritt djup), storleksreglage, upp till 12 lager med opacitet, **blandningslägen** (Normal, Multiplicera, Ljus/Glöd, Kontrast) och **Alpha Lock** (`◫`), valbar bakgrund (vitt, varmt papper, skiffer, rymdsvart, egen färg + rutnät), samt **Helskärm** (`#btnFull`) och **Ren duk** (`#btnRen` / `Tab`, gömmer verktygen helt så man har 100 % rityta även på iPad/mobil).
- **Egna foton:** bildknapp (`#btnBild`) som skalar ner valda foton direkt vid import till max 2 048 px (WebP/JPEG via `createImageBitmap`), lagrar dem i en delad bildtabell (`doc.bilder`, kopieras inte in i Ångra-historiken) och placerar fotot på aktuellt zoom-djup. Stöder flytta/skala/rotera via Lasso, **egen foto-opacitet (10–100 %)** för enkel inpassning, **mjukt fjädrat sudd** samt kantformerna **Rektangel**, **Cirkel** och **Mjuk kant**.
- **Levande penslar (animerade):** 6 animerade vektorpenslar under egen rubrik i penselmenyn (**Skiss-animation / line boil**, **Glitter / Stjärnor**, **Blixt / Energi**, **Eld / Glöd**, **Bubblor / Snö**, **Flödande ljus**). Drivs bara när minst ett animerat streck syns (0 % bakgrundslast annars) och spelas in i Zoom-filmen.
- **Zoom-resa & film:** bokmärken på olika djup (inkl. **kameravinkel** via `↻` / reglage / `Q` & `W`), val av **Konstant jämn zoom** eller **Stanna till vid varje vy**, **Kamerasnurr** (*Följ vyernas vinkel*, *Mjuk sväng ±22°*, *Spiral 360°*, *Dubbel spiral 720°*), format (**16:9**, **9:16**, **1:1**, **Som skärmen**) samt inspelning via `MediaRecorder` (`mp4` där webbläsaren stöder det, annars `webm`).
- **Lagring:** lokalt i **IndexedDB** (`pluggparken-oandliga-v1`, aldrig i `PKEYS` eller molnet), plus fil-export/import (`.zoom.json`) och PNG-export.
