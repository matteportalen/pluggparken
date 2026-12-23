# Brobygget (NO/teknik, flaggskepp)

_Det som gäller nu för `brobygget/`. Hur det byggdes och alla mätvärden står i `docs/historik/brobygget.md` (sök där, läs inte hela)._

## Beslut (lärarens, 13 nov 2026)
- Läraren valde bort att putsa Flyta eller sjunka och ville ha ett bygglabb: **bygga broar som ska tåla så mycket vikt som möjligt**. Byggt direkt på "kör".
- Eget namn och egen kod. Genren (brobyggarspel) är inspiration, inget är kopierat.
- Fordonen är emojis (speglade så att de kör åt höger). Landskapet målas en gång per storlek (`landskap`, duken `BAK`); balkar, moln och vatten med spegling ritas varje bildruta. Vägen har djup, och i provet kör fordonet mellan bortre och närmaste sidan av bron.
- Sparnyckel `mattespel-brobygget-v1` = `{stars:{1..10}, rek:{nivå: fordonsindex}, bro:{nivå: [[x1,y1,x2,y2,material], ...]}, billig:{nivå: lägsta kr}, snal:{nivå: 1}}`. Bron sparas vid varje ändring.
- **Sparsam-medalj och prisrekord (2 dec 2026):** varje bro har en tydlig **snålgräns (`snal`)** markerad som ett gult streck på pengastapeln (`🏅 Sparsam ≤ … kr`). Klarar eleven 3 stjärnor under snålgränsen delas en **🏅 Sparsam-medalj** ut på brokortet, och lägsta kostnad för en godkänd bro sparas som **`💰 Billigast: … kr`**. Den större maxbudgeten ligger kvar så att man ändå kan bygga tyngre broar för att jaga 🦕 40 ton.

- Klistermärke 🌉 **Brobyggaren** (`brobyggare` i `STICKERS` på startsidan): tre stjärnor på någon bro.

## Så fungerar det
- **Bygga:** dra från en fästpunkt eller led till en rutpunkt (1 m rutnät). **Balkar sitter bara ihop i leder.** Hamnar en ny balks ände mitt på en annan balk delas den balken där, och går en ny balk över en befintlig led delas den nya (`MPFack.foga`, 24 nov 2026; läraren förstod inte hur asfalten fäste i plankorna: en stötta mitt på en lång vägbit satt förut inte fast men såg ut att göra det). Gäller även Tornverkstan och äldre sparade bygg. Material: väg (enda man kan köra på), trä, stål, **stålvajer** (nyckel `"rep"` kvar för sparade bygg; bara drag, får vara lång). Längsta balk 3,2 m, stålvajer 5,2 m. Varje nivå har en budget som inte går att överskrida. Sudda, Ångra, Rensa allt (två tryck). **Byta material:** dra ett annat material rakt över balken, eller tryck på den. **Spegla** bygger andra halvan likadan (inte på Backbron). Vid pekskärm visas en lupp så att fingret inte skymmer punkten.
- **Testa:** bron sätter sig, sedan kör uppdragets fordon, och därefter **tyngre och tyngre** tills något brister: 🚲 100 kg, 🛵 300 kg, 🚗 1,5 t, 🚐 3 t, 🐘 5 t, 🚚 9 t, 🚌 14 t, 🚛 25 t, 🦕 40 t. **Orange balk trycks ihop, blå dras ut** (dec 2026), med pilar när kraften är stor och starkare färg ju närmare gränsen. Första brottet visas i ultrarapid och nära (inte vid `prefers-reduced-motion`). ⏩ fyrdubblar farten.
- **Stjärnor:** 1 = uppdragets fordon kom över, 2 = nästa tyngre också, 3 = två steg tyngre. Rekordet (tyngsta fordon) visas på nivåkortet.
- **Efter provet:** balken som brast först är markerad med rött kryss, och tipset säger om den drogs isär eller trycktes ihop och vad som hjälper. Krafterna som visas är de som gällde när första balken brast. Vid godkänd bro visas en kort fakta om riktiga broar (`fakta` i `NIV`).
- **Startsidan** visar varje bros plats med elevens sparade bro i bilden (`mini`). 🔊 läser uppgiften, tipset eller resultatet.

## Motorn (`fackverk.js` i roten, `MPFack`; delas med Tornverkstan sedan 24 nov 2026)
- Leder är punkter med massa, balkar håller avstånd (XPBD, 16 delsteg per bild, fast tidssteg 1/60 s, alltså samma resultat varje gång). Kraften i balken läses ur lösaren, jämnas ut och jämförs med `styrka`; över 1 brister balken.
- Fordon = två hjul med stel axel; hjulen ligger an mot vägbalkar och fördelar trycket på balkens två leder. `prov(niv,bal,från)` kör ett helt prov utan att rita och används av testet.
- Förenkling som står på sidan: balkar kan dras och tryckas men inte böjas. En ensam rak balk mellan två stöd är därför stel; en kedja av vägbitar hänger som en lina.
- **Fysik och budget (2 dec 2026):** rätt styvhets- och styrkeordning (**Stål > Trä > Väg**, så asfalt aldrig slår trä som stöttepelare), **knäckning i tryck** för långa balkar (`> 2,1 m`), extra försvagning för branta vägbalkar (`|dy|/L > 0,35`), **Stålvajer** (`16 kr/m`, bara drag) i stället för Rep, samt lugnare drivgrepp i branta backar. **Tio broar** (tre nya 2 dec 2026: **Backbron** med 2 m höjdskillnad `hy:-2`, **Tvåöbron** med två stenar i 12 m flod, och **Snedkabelbron** med högt mittorn mitt i 14 m flod). Budgetarna på träbroarna (1–4) är strama med lagom marginal för tre stjärnor (`240 / 380 / 700 / 900 kr`), medan **alla sex stålbroarna (5–10)** har budget som räcker ända upp till **dinosaurien (40 ton)**: Stålbron 1900, Hängbron 2500, Rekordbron 1800, Backbron 1650, Tvåöbron 1500, Snedkabelbron 2800 kr.
- **Rör inte materialvärdena utan att köra testet**: nivåerna är kalibrerade mot referensbroar (bara väg bär bilen men inte minibussen; trä slår asfalt som stötta; varje nivå har en verifierad trestjärnig lösning inom budget, liksom Tornverkstan).

## Delat med Tornverkstan
`fackverk.js` (motorn, `foga`, `medBalk`, `speglad`) och `byggrit.js` (`MPBygg`: balkar med kraftpilar, lupp, uppläsning, konfetti). Ändra där, inte i sidorna.

## Testning
`NODE_PATH=/opt/homebrew/lib/node_modules node skript/test-brobygget.cjs` (server på 8765). `window.__bro` ger `prov`, `satt(bal)`, `G`, `V`, `X`, `Y`.

## Inkopplingar
`no/index.html` (kort), `sok.js`, `sitemap.xml`, `konto.js` (`PKEYS`), `huvud.js` (`STJ` + NO-regex), `index.html` (stjärnor + `snap`), `docs/lgr22.md`.

## Inte gjort
- Ingen instruktionsfilm (nivå 1 visar en hand som drar).
- Inte provat på riktig pekskärm. På mobil i stående läge är de breda broarna fortfarande små; luppen hjälper och sidan tipsar om att vända mobilen.
- Idéer: gungbräda och ramp (resten av bygglabbet), vind, flera fordon samtidigt, dela sin bro med länk.

## Tornverkstan (`tornverkstan/`, lärarens önskan 24 nov 2026)
- Läraren ville ha "alla tre varianter" av ett tornspel med brofysiken: **så högt som möjligt** (höjd), **bär lasten** (vattentank på toppen) och **vind**. Bilden med kikärtor och tandpetare ur lärarens NO-bok var inspiration: torn 1 ritar trä som tandpetare och lederna som kikärtor (`kik:true`, samma fysik som trä).
- Sex torn: Kikärtstornet (höjd 3/4/5 m), Vattentornet (last, tre fästpunkter: fler ben delar på tyngden), Blåsiga berget (vind, fyra fästpunkter för stöttor), Masten (vind, rep till fästpunkter ute på marken), Höga vattentornet (last, stål), Rekordtornet (höjd 7/8/9 m i kuling). Vatten: 2, 5, 10, 15, 20, 30, 45, 70 ton. Vind: bris, frisk vind, kuling, storm, orkan.
- **Lyftet dec 2026:** samma sätt att bygga som i Brobygget (byta material, Spegla, lupp, tryck i orange och drag i blått, ultrarapid vid första brottet, uppläsning, fakta). Varje torn har en egen plats (`tema`, målas i `landskap`): klassrum, by, fjäll, kust, stad och skärgård. Vindstruten och löven visar vinden, och flaggan hissas när ett högt torn står.
- Välter tornet målas **fyrkanter utan snett stag rosa** (`fyrkanter`), så att eleven ser var trianglarna saknas. Det som faller hamnar på marken.
- Liggande skärm (minst 740 px): tornet till vänster i hela höjden, verktygen till höger.
- Tornet har **vält** om en led flyttat sig mer än 1 m; en pinne rakt upp och en stege utan sneda stag välter (en svag bris under "sätter sig" puttar till). Last och vind kräver minst `hmin` meters höjd innan provet. Tanken ställs på de högsta lederna.
- Klistermärke 🗼 **Tornbyggaren** (`tornbyggare` i `STICKERS` på startsidan): tre stjärnor på något torn.
- Sparnyckel `mattespel-tornverkstan-v1` = `{stars, rek, torn}` (rek: meter för höjd, index i listan annars). Inkopplad som Brobygget (NO-sidan, sök, sitemap, `PKEYS`, `huvud.js`, startsidans stjärnor och `snap`, Världens teknikplats, `docs/lgr22.md`).
- **Budgeten har ca 30 % marginal** över referenstornet för tre stjärnor, som i Brobygget (läraren 24 nov 2026): Kikärtstornet 300, Vattentornet 450, Blåsiga berget 650, Masten 600, Höga vattentornet 1150, Rekordtornet 700 kr.
- **Kalibrerad:** `node skript/test-tornverkstan.cjs` (server på 8765) kontrollerar att varje torn har en enkel lösning med färre än tre stjärnor och en referenslösning med tre stjärnor inom budgeten. Ändra inte `KV`, `LAST`, `VIND` eller budgetarna utan att köra testet.
