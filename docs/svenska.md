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
| `lasdetektiven/` | Läsdetektiven, läsförståelse. 32 egna texter och 116 uppgifter i `texter.js` (formatet står överst i filen). | `mattespel-lasdetektiven-v1` |
| `ordklasser/` | Hitta ordklassen: verb, substantiv och adjektiv på en sida, tre nivåer var. `verb/`, `substantiv/` och `adjektiv/` är omdirigeringar | `mattespel-verb-v1`, `-substantiv-v1`, `-adjektiv-v1` (var sin, byts aldrig) |
| `ordfargaren/`, `sorteraord/`, `ordregn/` | Ordklasser | `mattespel-<namn>-v1` |
| `ordkedjan/` | Ordkedjan. `ord.txt` = 853 000 ordformer ur SALDO (CC BY 4.0, källan står på sidan). | `mattespel-ordkedjan-v1` |
| `ordgissning/` | Ordgissning | `mattespel-ordgissning-v1` |
| `dubbelteckning/` | Dubbelteckning. 52 egna illustrationer i Diagramverkstans stil; källa `skript/rita-ordbilder.cjs`. | `mattespel-dubbelteckning-v1` |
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
- **Flera av sidorna är skapade ur samma mall**, och generatorerna finns inte i repot. Ändra direkt i filerna. Meningarna till Hitta ordklassen och Ordfärgaren ligger i **en** fil, `ordklasser/meningar.js`. Nya namn i Meningsbyggaren måste in i `NAMN`.

## Beslut per övning

- **Högfrekventa ord:** listan bygger på barnböckerna i LäSBarT och är godkänd av läraren. Väljaren Ljud, Stavelser, Hela ordet. Ingen markering av ord som inte låter som de stavas. Ett ord räknas som "kan" när det lästs rätt två olika dagar. Ord på en minut har inga normer. 🎤 Lyssna på mig är ett tillval, av från början, och kan **bara ge grönt, aldrig rött**; inget pling. **Riktig röst (17 nov 2026):** 🔊 spelar mp3 med rösten Evelina (ElevenLabs, `kPdGSxhZAqy4bmPAf9iJ`, valdes av läraren efter prov med Malin och sju andra) ur `ljud/ord/` via `ord.js` (`MPOrd.tala`, datorrösten som reserv om fil saknas eller inte kan spelas); `karta.json` ord -> fil. Alla 200 ord. Egna ord läses av datorrösten. Malin gav konstiga enstaka ord. Nya ord: `node skript/bygg-ord-ljud.js <mapp>` och sedan `ELEVEN_SETTINGS='{"stability":0.5,"similarity_boost":0.75,"speed":0.9}' node skript/elevenlabs.js <mapp>/ord-manus.txt ljud/ord`. Uttalsfel rättas genom att ändra stavningen i manuset och göra om filen (`--om`). Uttal i manuset: "deht" för det (så att t:et hörs) och "ock" för och (läraren valde efter flera prov; deet och okk lät sämst). Stavelser och bokstavsljud är inte inspelade. `skript/ord-klipp.js` (klipper ord ur en mening) gav inte bättre resultat. Två motorer: Webbläsaren (skickar ljud till Google eller Apple) eller I enheten (KB-Whisper, inget ljud lämnar enheten).
- **Läsflyt:** alltid med en vuxen. Ingen tid, inga ord per minut, inga felmarkeringar, bara "Läs igen tills det flyter". Bilden visas först efter elevens första egna läsning. Texterna får bara innehålla nivåns bokstäver plus högst två helord. Bilderna är ritade i kod, inga emojis. Stjärnor för att man övat, inte för fart.
- **Bokstäver:** inga stjärnor, inga ljudfiler.
- **Ordgåtan:** två eller tre ledtrådar per ord, ledtråden får inte innehålla svaret. Inget eget tangentbord ritas. Ett ord kommer inte igen förrän alla har kommit. **Ingen klocka och inga poäng** (24 dec 2026): tre stjärnor = alla tio ord, minst sex utan hjälp.
- **Knepiga ljud:** kiwi hör inte till tj-ljudet (uttalas med vanligt k), kex uttalas olika i landet och cykel är ett undantag från ck-regeln (kort vokal men k). Fel svar ger en ledtråd om vad man ska titta eller lyssna efter.
- **Sagobyggaren:** Tjugofem fristående bildserier i samma övning: sju Vardag och åtta Fabler med fyra bilder, samt tio Fantasi och mysterier med tre. De fem senast tillagda fablerna är Kråkan och krukan, Räven och druvorna, Myran och gräshoppan, Hunden och spegelbilden samt Nordvinden och solen. Myran och gräshoppan har ett vänligt slut där myran delar med sig. Olika barn, djur och fantasifigurer; barnnära vänskap, ansvar och dilemman samt fabler. Målhistorien valdes bort av läraren och ersattes med Haren och sköldpaddan. Målade originalillustrationer i `sagobyggaren/bilder/sagor/`; vardagsserierna har 2×2 rutor per fil, fantasiserierna tre i rad. Skrivfält till varje bild och hjälpknapp med meningsstart för aktiv bild. Fyra bilder visas två per rad på dator, en per rad på mobil. Pluggparkens knappar och kortstil behålls. Inga nivåval, förberedande temaval, ordlistor eller idéknappar. Utkast sparas automatiskt i `data.utkast`; nya sagor har `version:2` och `series`. Gamla sagor, utkast och stjärnor bevaras. Nya stjärnor i `stars.bilder` efter 1/3/6 färdiga sagor, utan kvalitetsbedömning. Både avslutade bildförlopp och öppna slut ger stöd för barnets egen berättelse. Slutblad med alla bilder och barnets text, uppläsning och utskrift. ”Skriv ut skrivblad” ger även ett tomt A4 med seriens bilder i ramar till vänster och fem skrivlinjer till höger per bild, med 10 mm radavstånd. Fungerar utan ifyllda skrivfält. Skrivbladen har även ett eget kort på Skriv ut-sidan, som öppnar `sagobyggaren/#skrivblad`: där skriver ett tryck på en bildserie ut skrivbladet direkt (knappen ”Skriv på skärmen i stället” går tillbaka till vanligt läge). Kortet har `data-utan-stj`, så att `huvud.js` inte sätter en stjärnlapp på det. Alla utskriftssidor har Pluggparken.se i sidfoten.
- **Dubbelteckning (lärarens önskan 24 nov 2026):** en bild och ordet med en lucka (ka__), eleven drar eller trycker en av två brickor: en eller två konsonanter (t/tt, k/ck). En bokstav alltid till vänster. Efter svaret: "Vokalen a är kort, så vi skriver två t." Vid fel: "Lyssna på ordet: är vokalen kort eller lång?" och man försöker igen. Den gamla frågan "kort eller lång vokal?" före stavningen är borttagen. Den andra stavningen får vara ett riktigt ord (tak/tack), bilden avgör. Bara ord som har en tydlig bild (sallad, smör och kaka valdes bort). ck hör till kort vokal och finns på alla nivåer; ng och nk hör inte hit. Rättarrundan med meningar ligger kvar sist i varje runda.
- **Vem gör vad?:** frågan innehåller meningens eget ord ("Vem eller vad **äter**?").
- **Dela upp i meningar:** man trycker på sista ordet i varje mening, orden färgas per mening.
- **Läsdetektiven:** eleven svarar och trycker sedan på meningen som bevisar svaret. Alla meningar som rimligen är bevis ska stå i `bevis`. Blanda uppgiftstyper (svar med bevis, hitta ordet, ordning), aldrig bara svarsalternativ. Nivå 1 har svaret rakt ut i texten, nivå 2 kräver slutsatser, nivå 3 även ordförståelse, syfte och argument. Hela texten kan läsas upp med 🔊, så att elever med lässvårigheter kan vara med.
- **Ordkedjan:** Tips ger aldrig färdiga ord utan en ledtråd ("Ett djur på E"), sedan de första bokstäverna. Ledtrådarna ligger i `BANK` i sidan.
- **Meningsbyggaren:** alla rimliga ordföljder ska godtas. I `D` skiljs de med `|` och varje form har sitt eget skiljetecken; på nivå 1 finns frågeformen bara med för förklaringen.
- **Mörkt läge:** vita brickor har fast mörk text (`#1D2B53`), aldrig `var(--ink)`.
- **Ordregn:** 60 sekunder i tre vågor à 20 s som blir snabbare ("Våg 2!"), ingen game over. Flätade korgar i ordklassens färg ritas i kod (`korgHtml`), orden man fångat sticker upp. I Fånga-lägena en korg som bara rör sig i sidled (flyttas med `translate`, studsen får aldrig flytta den). Vid fel och miss en kort lapp som förklarar ordklassen (aldrig bara "fel"). Rekord per läge (`data.rekord`), slutskärmen visar fångade och missade ord med 🔊. Ett ord som tryckts fel i Alla tre ger inga poäng när det sedan sorteras rätt.

## Handstil

- **Penndragen följer lärarens skola.** Tryckbokstäverna (A–Ö, a–ö) följer lärarens alfabetsplansch (dec 2026: bl.a. G i 2 drag med `┐`, M och N i 2 drag uppifrån, T stammen först, W/w hög mittspets, X/x `/` först sedan `\`, Y V-et först sedan stammen). Enskilda rättade tecken (E, G, K, k, M, N, T, W, w, X, x, Y, 4, 5, 6, 9, och i skrivstil a, b, c, d, r) ska inte ritas om utan att fråga. Skrivstilens versaler följer lärarens blad `skrivstil-2.jpg`.
- **Skrivstil är sammanhängande:** ett ord är ett långt penndrag, prickar och tvärstreck kommer sist. Klassisk högerlutning (`SK = 0.24`), rundade gemener (`s, v, w, m, n, p, q, k, x, z, h, u, y` putsade dec 2026 efter lärarens förlagor) och egen flik **Slingor & flow** (rytmslingor, lätta bindningar, höga bindningar, korta meningar) samt 4 flikar per bokstavspar (`Liten l | Slinga: lll | Ord: lalla | Stor L`). Kopplingarna har inga vågor nere vid raden.
- **Byt `?v=` för `glyfer.js` i både `index.html` och `blad.html` varje gång filen ändras** (GitHub Pages cachar).
- **Se-animationen är tidsstyrd efter streckets längd** och påverkas inte av `prefers-reduced-motion` (den rusade annars på PC). Lagom (`fart = 2`) är förinställd, med växlare till Långsam (`fart = 1`).
- **Tre rutor på samma sida (lärarens önskan dec 2026):** 1. Se hur den skrivs (överst), 2. Följ stigen (mitten, med riktningspil, skärpt känslighet på korta/slutna drag och mjuk vink om man åker utanför), 3. Skriv själv (nederst, med 3-stegs övningsrad med avtagande stöd för bokstäver och siffror: svag skugga → bara startprick → helt själv, plus Ångra, Sudda, Klar och `En rad till`). För bokstavspar finns en 3-flikars växlare överst: `Stor B | Liten b | Ord: bil`.
- **"Ta det här näst"** ger en blandad omgång: 2 uppvärmningar ur olika grupper och 4 bokstavspar ur olika grupper, sist ett kort ord med bokstäver man klarat. Aldrig en hel grupp av samma sort. Uppvärmning högst en gång per dag. I en omgång går det vidare av sig självt efter en lyckad skrivning.
- Startsidan har fyra tydliga kategori-flikar (Bokstäver, Förövningar, Siffror, Ord & namn) i stället för dubbla dragspel, så att alla bokstäver i vald kategori syns direkt. `🖨️ Skriv ut blad` ligger kompakt i hero-rutan.
- Handflatsskydd vid penna: finger ignoreras i 4 sekunder efter penndrag (låser inte längre ut fingret permanent på delade iPads).
- Tester: `skript/test-handstil-versaler.cjs`, `-bindningar.cjs`, `-animation.cjs`. Testa även förövningarna, inte bara bokstäverna.
- Inte utskrivet på papper och inte provat med riktig penna.

## Borttaget med flit (bygg inte igen)

Rimmaskinen och andra snabba frågeövningar ur en gemensam mall. **Stavningsjakten** (välj rätt stavning av fyra, påhittade felstavningar; `stavningsjakten/` är bara en omdirigering till Svenska-sidan, nyckeln `mattespel-stavningsjakten-v1` ligger kvar i stjärnräkningen och `PKEYS`). Testsidorna Läsfelslabbet och Mikrofonlabbet. Markeringen 👂 "låter som" i Högfrekventa ord. Tid, ord per minut och felmarkeringar i Läsflyt. De rena ck-, ng- och nk-orden i Dubbelteckning.

## Väntar

- Bokstäver: hittepåord och fonologi (lärarens beslut: vänta).

- Ordklasser: fyll i luckan med rätt sort, hitta det som inte passar, bygg ut meningen med adjektiv.
- Handstil: diktamen.
- Engelska ord: läraren gör om bilderna själv (byts i listan `ORD`, se `docs/ovriga-amnen.md`).

## Utskrivbart (Skriv ut)

- **Ordjakt med egna ord** (`skriv-ut/ordjakt.html`, lärarens önskan 14 nov 2026): läraren skriver veckans ord (3–14 bokstäver, ett per rad eller med mellanslag/komma), väljer ruta 10, 12, 14 eller 16. **Rutstorleken väljs automatiskt** (standard, knappen ✨ Automatiskt visar vald storlek): minsta ruta där orden ryms och längsta ordet får plats; handval 10/12/14/16 finns kvar. **Antal ord följer rutan** (`MAXORD`: 10 → 16, 12 → 22, 14 → 28, 16 → 36; mätt med 50 slumpade blad per storlek, alla ord fick plats); sidan räknar "12 av högst 22 ord" och föreslår en större ruta om orden är för många. Rutan har **rundad ram** och åt vilka håll orden får stå (höger, nedåt, snett, baklänges). Ny ruta varje gång, 1/2/5/10 blad med samma ord men olika placering, bladnummer som på hundrarutan. Orden som skrivs in sparas inte. Facit sist (fyra mini-rutor per sida, orden i svart). Ord som inte får plats visas som en varning.
- **Ordjakt: orden korsar varandra** (14 nov 2026): ett nytt ord prefererar en plats där det delar bokstav med ett ord som redan ligger (85 % av gångerna, `kors` i `blad()`), aldrig i samma riktning som ordet det korsar, högst tre delade bokstäver per ord. Mätt: 8–29 delade bokstäver per blad beroende på ruta och riktningar, aldrig noll, och alla ord får fortfarande plats. Nackdel: i facit kan ihopkopplade ord flyta ihop till en svart klump.
- **Seriesidor** (`skriv-ut/seriesidor.pdf`, lärarens önskan 18 nov 2026, efter lärarens egna mallar): tjugo A4-sidor med rutor (titelruta, prat-, tanke- och textbubblor, skrivrader under rutorna, omslag med "av", actionsida med sneda rutor) och en namnrad. Görs om med `node skript/seriesidor.cjs` (sidorna står i listan `SIDOR`); ändra där, inte i PDF:en. **Sidorna 1–5 är lärarens egna A4-mallar** (först i dokumentet, lärarens önskan; mina sidor är 6–25, **sida 6 är omslaget**, lärarens önskan) (`skript/mallar/seriemallar-a4.pdf`, 18 nov 2026; den första versionen var A5 och blev för tjock uppskalad). PDF:en görs i två steg: `node skript/seriesidor.cjs` (de 20 egna sidorna) och sedan `python3 skript/seriesidor-lagg-till-mallar.py` (kräver PyMuPDF). Körs bara det första försvinner mallarna.
