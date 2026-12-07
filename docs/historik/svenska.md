# Svenska

_Det som gäller nu för svenskaövningarna (kort på `svenska/index.html`). Hur varje övning byggdes, ordlistor, tal och alla turer kring skrivstilens bokstäver står i `docs/historik/svenska.md` (sök där med `grep -n "ord" docs/historik/svenska.md`, läs inte hela)._

## Var ligger vad

| Mapp | Övning | localStorage-nyckel |
| --- | --- | --- |
| `ovriga/hogfrekventa/` | Högfrekventa ord (200 ord i 20 paket, plus egna ord). `kbwhisper.js` och `lasfel.js` är lyssnarmotorerna. | `mattespel-hogfrekventa-v1` |
| `ovriga/ordgatan/` | Ordgåtan. Orden i `ord/niva1.json`–`niva3.json`, läraren kan ändra dem utan att röra koden. | `mattespel-ordgatan-v1` |
| `ovriga/lasflyt/` | Läsflyt, upprepad läsning med en vuxen. `texter.js`, bilder i `scener.js`. | `mattespel-lasflyt-v1` |
| `ovriga/bokstaver/` | Bokstäver (samma nivåer och nyckel som Läsflyt) | `mattespel-lasflyt-v1` |
| `handstil/` | Handstil: tryckbokstäver, skrivstil, siffror, ord. Penndragen i `glyfer.js` (`MPGlyfer`), övningsblad i `blad.html`. | `mattespel-handstil-v1` |
| `sagobyggaren/` | Sagobyggaren | `mattespel-sagobyggaren-v1` |
| `meningsbyggaren/`, `vemgorvad/`, `delameningar/` | Meningar | `mattespel-<namn>-v1` |
| `verb/`, `substantiv/`, `adjektiv/`, `ordfargaren/`, `sorteraord/`, `ordregn/` | Ordklasser | `mattespel-<namn>-v1` |
| `ordkedjan/` | Ordkedjan. `ord.txt` = 853 000 ordformer ur SALDO (CC BY 4.0, källan står på sidan). | `mattespel-ordkedjan-v1` |
| `ordgissning/` | Ordgissning | `mattespel-ordgissning-v1` |
| `dubbelteckning/` | Dubbelteckning | `mattespel-dubbelteckning-v1` |
| `knepigaljud/` | Knepiga ljud (ng, tj, sj, ck). Bilder: Noto Emoji (Apache 2.0). | `mattespel-knepigaljud-v1` |

Typsnittet för ord som eleven ska läsa är **Andika** (`var(--ord)`).

## Regler som gäller alla svenskaövningar

- **Uppläsning bara med 🔊.** Enda undantaget är Hitta ordet i Högfrekventa ord.
- **Datorns röst kan inte säga enstaka ljud** (den säger "ess" för s). Barnet eller den vuxne säger ljuden.
- **Ordklassernas färger är fasta på hela sajten:** verb orange, substantiv blått, adjektiv grönt.
- **Inga facktermer i elevens text** utöver verb, substantiv och adjektiv (inte subjekt, predikat). Tips ges som enkla test: "kan man säga *jag* före?".
- **Elever läser inte småtext.** En stor färgad uppmaning, inga hjälptexter under rutan, en kort rad som ledtråd.
- **Bilden får bara kunna betyda ordet** (🔒 betyder "lås", inte "lock"). Felstavningar som alternativ får inte vara riktiga ord.
- **Ett riktigt ord ska aldrig nekas.** Ordkedjan kontrollerar mot egen lista, SALDO, sammansättningar och namn; okända ord som ser ut som ord godtas som gissningar (högst två per runda, då högst två stjärnor). Ordgissning tar vilka bokstäver som helst.
- **Namn som eleven skriver sparas aldrig** (personuppgifter): Ord och namn i Handstil ger inga stjärnor och sparar inget.
- **Missade ord kommer tillbaka** i nästa runda tills de gått rätt två rundor i rad (Dubbelteckning, Knepiga ljud).
- **Flera av sidorna är skapade ur samma mall**, och generatorerna finns inte i repot. Ändra direkt i filerna. Meningsbanken `BANK` är identisk i alla ordklassidor: **ändra alla om en mening ändras.** Nya namn i Meningsbyggaren måste in i `NAMN`.

## Beslut per övning

- **Högfrekventa ord:** listan bygger på barnböckerna i LäSBarT och är godkänd av läraren. Väljaren Ljud, Stavelser, Hela ordet. Ingen markering av ord som inte låter som de stavas. Ett ord räknas som "kan" när det lästs rätt två olika dagar. Ord på en minut har inga normer. 🎤 Lyssna på mig är ett tillval, av från början, och kan **bara ge grönt, aldrig rött**; inget pling. **Riktig röst (17 nov 2026):** 🔊 spelar mp3 med rösten Evelina (ElevenLabs, `kPdGSxhZAqy4bmPAf9iJ`, valdes av läraren efter prov med Malin och sju andra) ur `ljud/ord/` via `ord.js` (`MPOrd.tala`, datorrösten som reserv om fil saknas eller inte kan spelas); `karta.json` ord -> fil. Alla 200 ord. Egna ord läses av datorrösten. Malin gav konstiga enstaka ord. Nya ord: `node skript/bygg-ord-ljud.js <mapp>` och sedan `ELEVEN_SETTINGS='{"stability":0.5,"similarity_boost":0.75,"speed":0.9}' node skript/elevenlabs.js <mapp>/ord-manus.txt ljud/ord`. Uttalsfel rättas genom att ändra stavningen i manuset och göra om filen (`--om`). Uttal i manuset: "deht" för det (så att t:et hörs) och "ock" för och (läraren valde efter flera prov; deet och okk lät sämst). Stavelser och bokstavsljud är inte inspelade. `skript/ord-klipp.js` (klipper ord ur en mening) gav inte bättre resultat. Två motorer: Webbläsaren (skickar ljud till Google eller Apple) eller I enheten (KB-Whisper, inget ljud lämnar enheten).
- **Läsflyt:** alltid med en vuxen. Ingen tid, inga ord per minut, inga felmarkeringar, bara "Läs igen tills det flyter". Bilden visas först efter elevens första egna läsning. Texterna får bara innehålla nivåns bokstäver plus högst två helord. Bilderna är ritade i kod, inga emojis. Stjärnor för att man övat, inte för fart.
- **Bokstäver:** inga stjärnor, inga ljudfiler.
- **Ordgåtan:** två eller tre ledtrådar per ord, ledtråden får inte innehålla svaret. Inget eget tangentbord ritas. Ett ord kommer inte igen förrän alla har kommit.
- **Sagobyggaren:** ”Tre bilder – din berättelse”. Tio fristående bildserier med olika barn, djur och fantasifigurer, tre synliga skrivfält (början/problem/slut) och en hjälpknapp med meningsstart för aktiv bild. Nya genererade bilderboksillustrationer i `sagobyggaren/bilder/sagor/` (tre rutor per fil); Pluggparkens knappar och kortstil behålls. Tidigare CC0-bilder används bara för äldre sparade sagor. Inga nivåval, förberedande temaval, ordlistor eller idéknappar. Utkast sparas automatiskt i `data.utkast`; nya sagor har `version:2` och `series`. Gamla fyrdelade sagor och stjärnor bevaras. Nya stjärnor i `stars.bilder` efter 1/3/6 färdiga sagor, utan kvalitetsbedömning av texten. Sista bilden lämnar en öppen situation för barnets eget slut. Slutblad med tre bilder och barnets text, uppläsning och utskrift.
- **Dubbelteckning:** "Tänk först, stava sen": först kort eller lång vokal, sedan stavningen. ck hör till kort vokal och finns på alla nivåer; ng och nk hör inte hit.
- **Vem gör vad?:** frågan innehåller meningens eget ord ("Vem eller vad **äter**?").
- **Dela upp i meningar:** man trycker på sista ordet i varje mening, orden färgas per mening.
- **Ordregn:** 60 sekunder, ingen game over. I Fånga-lägena en korg som bara rör sig i sidled.

## Handstil

- **Penndragen följer lärarens skola.** Bokstäver skrivs med så få drag som i riktig handstil (lilla m i ett drag). Enskilda bokstäver som läraren har rättat (E, K, k, M, 4, 6, 9, och i skrivstil a, b, c, d, r) ska inte ritas om utan att fråga. Skrivstilens versaler följer lärarens blad `skrivstil-2.jpg`.
- **Skrivstil är sammanhängande:** ett ord är ett långt penndrag, prickar och tvärstreck kommer sist. Kopplingarna har inga vågor nere vid raden.
- **Byt `?v=` för `glyfer.js` i både `index.html` och `blad.html` varje gång filen ändras** (GitHub Pages cachar).
- **Se-animationen är tidsstyrd efter streckets längd** och påverkas inte av `prefers-reduced-motion` (den rusade annars på PC). ⏩ x2 är förinställd.
- **"Ta det här näst"** ger en blandad omgång: 2 uppvärmningar ur olika grupper och 4 bokstavspar ur olika grupper, sist ett kort ord med bokstäver man klarat. Aldrig en hel grupp av samma sort. Uppvärmning högst en gång per dag. I en omgång går det vidare av sig självt efter en lyckad skrivning.
- Startsidan är ett dragspel med en grupp öppen i taget (färre val samtidigt).
- Penna går före finger, handflatan ignoreras.
- Tester: `skript/test-handstil-versaler.cjs`, `-bindningar.cjs`, `-animation.cjs`. Testa även förövningarna, inte bara bokstäverna.
- Inte utskrivet på papper och inte provat med riktig penna.

## Borttaget med flit (bygg inte igen)

Rimmaskinen och andra snabba frågeövningar ur en gemensam mall. **Stavningsjakten** (välj rätt stavning av fyra, påhittade felstavningar; `stavningsjakten/` är bara en omdirigering till Svenska-sidan, nyckeln `mattespel-stavningsjakten-v1` ligger kvar i stjärnräkningen och `PKEYS`). Testsidorna Läsfelslabbet och Mikrofonlabbet. Markeringen 👂 "låter som" i Högfrekventa ord. Tid, ord per minut och felmarkeringar i Läsflyt. De rena ck-, ng- och nk-orden i Dubbelteckning.

## Väntar

- Bokstäver: hittepåord och fonologi (lärarens beslut: vänta).

- Ordklasser: fyll i luckan med rätt sort, hitta det som inte passar, bygg ut meningen med adjektiv.
- Handstil: diktamen, tre rutor på samma sida.
- Engelska ord: läraren gör om bilderna själv (byts i listan `ORD`, se `docs/ovriga-amnen.md`).

## Utskrivbart (Skriv ut)

- **Ordjakt med egna ord** (`skriv-ut/ordjakt.html`, lärarens önskan 14 nov 2026): läraren skriver veckans ord (3–14 bokstäver, ett per rad eller med mellanslag/komma), väljer ruta 10, 12, 14 eller 16. **Rutstorleken väljs automatiskt** (standard, knappen ✨ Automatiskt visar vald storlek): minsta ruta där orden ryms och längsta ordet får plats; handval 10/12/14/16 finns kvar. **Antal ord följer rutan** (`MAXORD`: 10 → 16, 12 → 22, 14 → 28, 16 → 36; mätt med 50 slumpade blad per storlek, alla ord fick plats); sidan räknar "12 av högst 22 ord" och föreslår en större ruta om orden är för många. Rutan har **rundad ram** och åt vilka håll orden får stå (höger, nedåt, snett, baklänges). Ny ruta varje gång, 1/2/5/10 blad med samma ord men olika placering, bladnummer som på hundrarutan. Orden som skrivs in sparas inte. Facit sist (fyra mini-rutor per sida, orden i svart). Ord som inte får plats visas som en varning.
- **Ordjakt: orden korsar varandra** (14 nov 2026): ett nytt ord prefererar en plats där det delar bokstav med ett ord som redan ligger (85 % av gångerna, `kors` i `blad()`), aldrig i samma riktning som ordet det korsar, högst tre delade bokstäver per ord. Mätt: 8–29 delade bokstäver per blad beroende på ruta och riktningar, aldrig noll, och alla ord får fortfarande plats. Nackdel: i facit kan ihopkopplade ord flyta ihop till en svart klump.
- **Seriesidor** (`skriv-ut/seriesidor.pdf`, lärarens önskan 18 nov 2026, efter lärarens egna mallar): tjugo A4-sidor med rutor (titelruta, prat-, tanke- och textbubblor, skrivrader under rutorna, omslag med "av", actionsida med sneda rutor) och en namnrad. Görs om med `node skript/seriesidor.cjs` (sidorna står i listan `SIDOR`); ändra där, inte i PDF:en. **Sidorna 1–5 är lärarens egna A4-mallar** (först i dokumentet, lärarens önskan; mina sidor är 6–25, **sida 6 är omslaget**, lärarens önskan) (`skript/mallar/seriemallar-a4.pdf`, 18 nov 2026; den första versionen var A5 och blev för tjock uppskalad). PDF:en görs i två steg: `node skript/seriesidor.cjs` (de 20 egna sidorna) och sedan `python3 skript/seriesidor-lagg-till-mallar.py` (kräver PyMuPDF). Körs bara det första försvinner mallarna.

## 2026-11-19 – Vardagsberättelser och fabler i Sagobyggaren

Utökade samma övning från tio till tjugo bildserier. Nya gruppen Vardag och fabler: Guldringen, Ingen passar till Sam, Bollen genom rutan, Platsen vid bordet, Den trasiga modellen, Vem får vara med?, Haren och sköldpaddan, Den borttappade hunden, Räven och den lilla musen samt Två ekorrar och sista nöten. Läraren valde bort Det orättvisa målet under arbetet; den finns inte bland valen. Fantasiserierna ligger kvar i gruppen Fantasi och mysterier.

Tio nya målade JPG-atlaser med fyra bilder vardera, 2×2 rutor och konsekventa huvudpersoner inom varje berättelse. Original genererade med inbyggda bildverktyget, promptuppsättning och proveniens i bildmappen. Sam-bilden korrigerades så att bollen spelas med fötterna. Två stora skrivkort per rad på dator, ett på mobil. Panelposition, antal skrivfält och hjälptext följer bildserien, vilket bevarar äldre trebildssagor. Alla fyra fält måste vara ifyllda innan fyrbildssagan kan avslutas. Samma knappar, automatisk sparning, stjärnor, redigering, uppläsning och utskrift.

Verifierat med node --check och skript/test-sagobyggaren.cjs i Chrome vid 1440×844 och 390×844: alla 20 val, samtliga bildfiler och panelpositioner, tre/fyra skrivfält, tomma fält, hjälp för aktiv bild, utkast efter omladdning, färdigställande, redigering utan dubblett, sparad saga efter omladdning, utskriftsknapp och utskriftslayout, ingen horisontell överströmning. Äldre fyrdelad saga, CC0-utkast och befintliga stjärnor bevaras. Bilderna och skriv-/utskriftsvyerna granskade visuellt.

### Skrivblad samma dag

Alla bildserier kan skrivas ut som tomma arbetsblad direkt från skrivsidan. Fyra bilder lodrätt till vänster för vardag/fabler, tre för fantasi; 44 mm stora rundade bildramar, fem linjer à 10 mm per bild till höger, titel samt namn/datum. Läraren betonade att raderna inte får bli för smala; fem rymliga rader fick plats på ett stående A4 med 14 mm marginal. Separat utskriftsläge för arbetsblad, återställs efter utskrift; den färdiga elevsagans utskrift behålls.

Verifierat med `skript/test-sagobyggaren-skrivblad.cjs` på 1440 och 390 px: tomma skrivfält tillåtna, rätt bild-/radantal, 10 mm radavstånd, återgång till övningen. Riktiga A4-PDF:er för Guldringen, Haren och sköldpaddan samt Månen kontrollerade med pdfinfo (en sida vardera); Guldringens PDF rasteriserad och visuellt granskad.

### Sidfot på utskrifter

Lade till Pluggparken.se centrerat i nedre marginalen på varje utskriftssida, både arbetsblad och färdiga elevsagor. Fast utskriftssidfot upprepas på flersidiga utskrifter och påverkar inte bildstorlek eller 10 mm radavstånd. Verifierat i renderad A4-PDF.

## 2026-11-20 – Fem ytterligare fabler

Lade till Kråkan och krukan, Räven och druvorna, Myran och gräshoppan, Hunden och spegelbilden samt Nordvinden och solen. Fem nya originalillustrationer som 2×2-atlaser ger tjugo nya bildrutor, med alttexter och meningsstarter. Fabler har nu åtta val och övningen totalt 25; den befintliga kategoriindelningen Vardag / Fabler / Fantasi och mysterier behålls. Myran och gräshoppan slutar med att myran delar mat, så eleven kan skriva om både förberedelser och omtanke. Bildprompter och proveniens sparade i bildmappen.

Verifierat med syntaxkontroll samt båda Playwright-skripten vid 1440 och 390 px: samtliga 25 bildserier laddas, panelpositioner och fält stämmer, utkast/sparning/redigering/äldre sagor fungerar. Alla fem nya skrivblad exporterade till PDF och kontrollerade med pdfinfo: en A4-sida vardera, fem linjer med 10 mm avstånd. Nordvindens skrivblad visuellt granskat. Sidfotens position inom utskriftsytan hindrar att Chrome skapar en extra sida.

### Skrivblad till Sagobyggaren på Skriv ut-sidan (nov 2026)
- Nytt kort ”Skrivblad till Sagobyggaren” under Svenska på `skriv-ut/` (efter Seriesidor) med förhandsbild `skriv-ut/sagobyggaren-skrivblad.png` (351×497, Haren och sköldpaddan). Länkar till `../sagobyggaren/#skrivblad`.
- `sagor.js`: `skrivlage` (från hash `#skrivblad`), gul ruta `#skrivInfo` överst, korten visar ”🖨️ Skriv ut skrivblad”, Mina sagor och Fortsätt döljs. Tryck på en serie anropar `printWorksheet(id)` (utbruten ur knappen ”Skriv ut skrivblad”) och sidan stannar kvar på listan. `#skrivAv` tar bort hashen och går till vanligt läge.
- `huvud.js`: kort med `data-utan-stj` får ingen stjärnlapp. Rad i `sok.js`.
- Testat med Playwright i 1366 och 390: kortet öppnar läget, utskrift av Månen ger tre rader, vanligt läge efter knappen, ingen sidscroll, inga fel.

## 2026-11-24 – Dubbelteckning med bilder och dragbrickor

Lärarens önskan: "en bild på ett tak, ta__, och man drar k eller ck till luckan". Spelets frågedel byggdes om efter Knepiga ljuds mönster (`bildrad`, `ordrad`, `tile`, samma drag-kod: 8 px rörelse = drag, annars tryck, släpp inom 24 px från luckan). Två listor i `dubbelteckning/index.html`: `K` (23 ord med kort vokal: två konsonanter eller ck) och `L` (29 ord med lång vokal), format `[ord, bild, före, rätt, efter, fel]`. Nivå 1 = K plus två ur L, nivå 2 = L plus två ur K, nivå 3 = hälften av varje. `regelTxt` bygger förklaringen ur sista vokalen före luckan. Fyllda dubbla bokstäver visas röda (som `dubb()`), en bokstav grön. Gamla missade meningar i `data.svara` städas bort vid laddning (nycklarna var meningar, nu är de ord). Stjärnorna per nivå ligger kvar. Rättarrundan använder fortfarande meningsbanken `D`. Bilderna: 45 Noto Emoji-SVG ur npm-paketet `@social-mail/noto-emoji-svg` (identiska med googlefonts/noto-emoji, Apache 2.0) plus sju kopierade från `knepigaljud/bilder/`, i `dubbelteckning/bilder/` (360 kB). Tak finns inte som emoji och är inte med. Testat i Playwright 390 × 844 och 1280 × 900: alla tre nivåer, drag av fel och rätt bricka, rättarrunda, resultat, inga fel i konsolen.

- **Egna bilder, 24 nov 2026:** 52 Noto-bilder i Dubbelteckning ersatta med egna konsekventa illustrationer. Filnamn, ordlistor, rättning och sparnycklar behållna. Kattminiatyren använder samma nya bild. Alla filer har laddningstestats och övningen testats med riktiga knapptryck på mobil/dator. Redigerbar källa i `skript/rita-ordbilder.cjs`, befintliga egna motiv från `diagram/bilder.js`.

## Ordregn: fart, storlek, vågor, förklaringar, rekord och ordlista (25 nov 2026)
Lärarens önskan: för långsamt, korgen for till vänster och tillbaka vid fångst, rutan för liten, mer engagerande.
- Felet: korgen låg med `transform:translateX` och studsen (`@keyframes ja`) skrev över transform. Nu `style.translate`, studs `jaK` (scale) och skakning `skakaK` (transform). Testat: korgens mitt står still under hela studsen.
- Vågor (`VAGOR`, `VAGLEN=20`): Fånga fall 5,2/4,1/3,3 s, nytt ord 1,35/1,05/0,85 s, max 3/4/4. Alla tre fall 5,4/4,5/3,7, int 2/1,6/1,25, max 3/3/4. Meningar fall 9/7,6/6,4, int 4,2/3,6/3,1, max 2. Förut 7,4→5,2 s och 2,3→1,6 s.
- Storlek: spelet upp till 1000 px brett (`body.spelar`), himlen `calc(100svh - 250px)` (370 px med tre lådor), 340–860 px. Orden clamp 1,55–2,05rem. Korgen 64 px hög, bredd 28 % (110–250 px).
- Lappar: fel fångst "katt är ett substantiv, inte ett verb.", miss "Du missade hoppar. Det är ett verb, något man gör.", Alla tre fel låda "simmar är inte ett substantiv. Prova en annan låda!" (svaret avslöjas inte).
- Rekord `data.rekord[läge]`, 🏆 i HUD, "Nytt rekord!" (bara om det fanns ett förut) med konfetti. Slutskärm: Rätt fångade / Öva på de här, ordbrickor i ordklassens färg, tryck = uppläsning.
- Testat med Playwright 1280×800 och 390×844: fångst, fel, miss, våg 2, resultat, Alla tre, Meningar; inga sidfel.

## Handstil: tre rutor på samma sida och renare startsida (7 dec 2026)
Lärarens önskan: göra Handstil mer användarvänlig med ”videon” överst, följ-stigen i mitten och skriv-själv längst ner på samma sida så man slipper klicka mellan tre vyer.
- `handstil/index.html` byggdes om:
  - **Skrivvyn (`#game`):** tre kort på samma sida (`#cardSe`, `#cardFolj`, `#cardSjalv`): på mobil staplade 1–2–3, på dator/liggande surfplatta (≥ 860 px) ligger `1. Se` överst i full bredd och `2. Följ stigen` + `3. Skriv själv` stora bredvid varandra under, med avvägda `clamp()`-höjder så allt ryms utan scroll (0 px scroll i både 1280×800 och 390×844). `toSvgFor` använder `getScreenCTM().inverse()` plus explicit CSS-bredd (`calc(var(--h)*VW/VH)`) så pekkoordinaterna stämmer på pixeln även i Safari/WebKit. Överst finns `Stor A | Liten a`-växlare (med ✓ när klar) och 🔊.
  - **Se:** spelas upp en gång vid start; knapparna `↻ Se igen` och `▶ Lagom`/`🐢 Långsam` ligger alltid kvar bredvid.
  - **Följ stigen:** riktningspil vid startpricken (`drawArrow`), något generösare pek-tolerans, och mjuk visuell puls + textvink (`nudgeStart`) om man nuddar utanför startpricken.
  - **Skriv själv:** ny `↩ Ångra`-knapp (senaste strecket), `🧽 Sudda`, `✓ Klar`; vid fel sätts `game.needsClear = true` så gamla streck rensas automatiskt när eleven börjar skriva igen, och svag hjälpskugga visas. Rätt benämning för bokstav/siffra/ord/mönster (`objNamn`).
  - **Penna/finger:** `lastPen` ignorerar finger i 4 s efter pennanvändning i stället för att låsa ut fingret för hela sessionen.
  - **Startsidan:** dubbla dragspel ersatta med 4 kategori-flikar (Bokstäver, Förövningar, Siffror, Ord & namn) så alla bokstäver syns direkt; kompakt `🖨️ Skriv ut blad`-knapp i hero-rutan; kursiv antydan på bokstavsrutorna i Skrivstil.
  - **Sparnyckel och tester:** `mattespel-handstil-v1` oförändrad; `B.prog` och `B.svg` behålls kompatibla.
- Testat: `skript/test-handstil-animation.cjs`, `skript/test-handstil-versaler.cjs` (29 versaler) och `skript/test-handstil-bindningar.cjs` (153 ord/par) samt eget Playwright-test i 1280×800 och 390×844 (nudge, följ, fel+auto-rensning, ångra, godkänt, ord, förövning, skärmbilder granskade, 0 sidfel).
