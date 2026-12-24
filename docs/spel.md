# Spel

_Det som gäller nu för Spelhörnan och alla spel. Hur varje spel byggdes, alla tal, banlistor och tidigare versioner står i `docs/historik/spel.md` (sök där med `grep -n "ord" docs/historik/spel.md`, läs inte hela)._

## Var ligger vad

| Mapp | Spel | localStorage-nyckel |
| --- | --- | --- |
| `spel/index.html` | Spelhörnan (menyn) och spelen som bor i samma fil: Bubbelskjutaren, Tornbygget, Memory, Dragkampen, Grodhoppet. Gamla Racerbanan (`#car`) leder vidare till `spel/racerbanan/`; gamla Kiosken ligger kvar i filen men nås inte. | `mattespel-spel-v1` |
| `spel/tornbygget/` | Tornbyggets utseende (`grafik.js`, `utseende.css`, bilder, ljud). Spelet självt ligger i `spel/index.html`. | (samma, `data.tower`) |
| `spel/racerbanan/` | Racerbanan, Rallyklubben: lopp och mästerskap, åtta mattecheckar per lopp. `fartkansla.js` är bara presentation. | `mattespel-spel-v1` (`car…`, `carRallyCup`) |
| `spel/skattjakten/` | Skattjakten: slumpad labyrint, affär och nyckel, tre delmål och final. | `mattespel-skattjakten-v1` |
| `rutjakten/` | Rutjakten: Korset, Femhörningarna, Rutnätet. | `mattespel-rutjakten-v1` |
| `spel/kulbanan/` | Kulbanan: åtta banor i två världar. | `mattespel-kulbanan-v1` |
| `spel/sagoriket/` | Sagoriket: plattformsspel, 14 världar med 14 bossar (Sagoskogen, Ökenriket, Isriket, Havsriket, Molnriket, Vulkanriket, Spökriket, Julriket, Rymdriket, Godisriket, Nyårsriket, Djungelriket, Uppfinnarriket, Målarriket). | `mattespel-sagoriket-v1` |
| `spel/sifferslottet/` | Sifferslottet: 24 rum på fyra våningar, ett rum i taget. | `mattespel-sifferslottet-v1` |
| `spel/affaren/` | Affären: kassa, kundärenden, Min affär. | `mattespel-affaren-v1` |
| `spel/slungan/` | Slungan: 36 banor i sex världar. | `mattespel-slungan-v1` |
| `spel/tradgard/` | Trädgårdsvakten: försvarsspel, 18 banor i tre världar. | `mattespel-tradgard-v1` |
| `spel/glodvaktaren/` | Glödväktaren: mörkt riddaräventyr (Gläntan, Bergspasset, Klockstaden, Djupen). | `mattespel-glodvaktaren-v1` |
| `schack/`, `trerirad/`, `sudoku/`, `trafikstockning/` | Logik och strategi. Ligger under **Fler ämnen** (`data-portal="ovriga"`), inte i Spelhörnan. | `mattespel-<namn>-v1` |
| `gissastorlek/`, `fylltillstrecket/` | Hur stor är den? och Fyll till kanten (mappen heter kvar `fylltillstrecket`). Under 🎯 Gissa och uppskatta i Fler ämnen. | `mattespel-<namn>-v1` |

Delad kod: `spel/plattform.js` (`MPPlatt`: fysik, styrning, musik, djuret) används av Sagoriket, Sifferslottet och Glödväktaren. Matter.js ligger i `lib/` (Tornbygget, Slungan). Glödväktaren använder `lib/pixelfx/` (MIT).

## Regler som gäller alla spel

- **Matten ska vara själva valet i spelet**, inte en fråga som klistrats på. Läraren har underkänt "arbetsblad i kostym".
- **Eget namn, egen grafik, egna regler.** Förebilder nämns inte vid namn i spelet, och inget kopieras.
- **Fel svar:** inget straffljud och aldrig bara "Fel". Visa en ledtråd eller uträkningen. I Skattjakten visas svaret aldrig, bara tipset.
- **Färg får aldrig avslöja svaret** (skjutbubblan och skjutkulan är vita tills de skjutits).
- **Världsstjärnor:** i spel med många banor ger en värld, våning eller ett paket lika många stjärnor som det lägsta betyget bland sina banor, och 0 tills alla är klara (högst 3). Så hålls Garderobens ekonomi i schack. Betyg per bana sparas separat i `betyg`.
- **Mynt:** 2 riktiga mynt per klarad bana via resultatskärmen i `huvud.js`. Mynt som plockas på banan är bara poäng.
- **Nytt spel ska registreras** på alla ställen: kortet i Spelhörnan eller `fler/index.html`, `STJ` och `SPELHORNAN` i `huvud.js`, `PKEYS` i `konto.js`, `snap` och stjärnsumman i `index.html`, `sok.js`, `sitemap.xml`.
- **Sparnycklar byter aldrig namn.** Nya fält läggs till i samma nyckel, gamla stjärnor räknas alltid vidare, även för borttagna spel.
- **Zoomskydd:** nyp-zoom och dubbeltryckszoom är avstängda på alla sidor under `spel/` och `rutjakten/`, och på spel- och resultatskärmar i övrigt (`huvud.js`).
- **Håll inne en knapp på mobil** får aldrig ge textmarkering eller kopiera-meny i spelytan.
- **Tryck som börjar före en ruta öppnas får inte svara i rutan.** Ignorera tryck de första ca 0,6 s, eller kräv att trycket började inne i rutan (buggar i Skattjakten och Trädgårdsvakten).
- **Nya djur, krafter och hinder förklaras första gången de dyker upp**, en sak per bana i stället för allt från början.
- **Ljud och musik** följer sidhuvudets ljudknapp, tystnar vid paus och när fliken göms. Rörelse i bakgrunden stillas vid `prefers-reduced-motion`.
- **Bilder till spel:** WebP (kör `python3 skript/till-webp.py <mapp>`), licens i `LICENS.txt` eller `PRODUKTION.md` i spelets bildmapp. Kenney-paketen är CC0.

## Testning

- Spel med fysik eller banor testas med en robot som spelar med spelets egen fysik: alla banor ska gå att klara. Slungan har testkroken `window.__sl`, Glödväktaren `MPGlod`.
- Testskripten ligger i `skript/test-*.cjs` och körs ett i taget mot lokal server på port 8765: `NODE_PATH=/opt/homebrew/lib/node_modules node skript/test-<namn>.cjs` (`BASE_URL` byter adress).
- **Testa alltid stående mobil (390 × 800) för spel med verktygsrad**, och liggande mobil för plattformsspelen.
- Förhandsfönstret kör inte `requestAnimationFrame` när det är dolt. Driv spelet med en timer vid skärmbilder.
- Fel som bara syns på den publicerade sajten finns (filer som börjar med `_` föll bort före `.nojekyll`). `skript/test-glodvaktaren-start.cjs` kan köras mot `https://pluggparken.se`.
- Två Glödväktartester föll redan före WebP-bytet och är inte åtgärdade: `test-glodvaktaren-pratbubblor.cjs` och `test-glodvaktaren-varld.cjs`.
- Nästan inget är provat på riktig pekskärm eller med barn. Skriv det i svaret när det gäller.

## Beslut per spel

- **Spelhörnan:** ordningen på korten är lärarens val. På dator vita kort i rutnät, på mobil breda färgglada kort. Memory och Dragkampen är vanliga breda kort (inte halva).
- **Bubbelskjutaren:** en ny värld per bana, ingen väljare. Siktlinjen visar bara ca 60 % av vägen (det ska vara lite svårt att sikta). Bara fel kostar "missar kvar". Grafikputsen ligger i `spel/bubbelgrafik.js` och `spel/bubbelutseende.css` (bara `#bub`). Menyn, räknevalen, spelmåtten och reglerna ska vara oförändrade. Skjutbubblan och nästa uppgift är fortsatt vita. `skript/test-bubbel-grafik.cjs` jämför spelregler, skottbanor och poäng mot versionen före grafikputsen.
- **Tornbygget:** ska vara svårt (läraren tyckte första versionen var "sjukt lätt"): gungning i världsenheter, smalnande balkar, vind från våning 10. Stjärnor bara vid månen.
- **Skattjakten:** isometrisk 3D-dungeon (`skatt3d.js`, three.js; 2D-canvas som reserv) med fri 360°-rörelse och en ny slumpad bana varje spel genom tre biom: Skogsruinen, Frostborgen och Fackelgrottan.
  - Hindren är visuella äventyrsuppgifter (runlås, skattlådor, balansvåg, dela lika), inga långa textuppgifter.
  - Utgången kräver nyckeln, som köps i en handelsvagn, och alla tre delar, en per biom. Eleven räknar själv vid köp och sälj. Mynten sparas inte mellan rundorna.
  - Väktare fryser under dialog och backar undan vid "Gå tillbaka".
- **Rutjakten:** Korset har ingen klocka och inget slut. På tid (Femhörningarna, Rutnätet) syns klockan alltid och varje fel ger 3 s straff. Inga rullistor.
- **Kulbanan:** ormen har svaren, skjutkulan uttrycket. På pekskärm: fingret ner siktar, lyft skjuter.
- **Sagoriket:** en ny sak per bana. 3–4 svarsportar per bana, fel svar ger ny uppgift utan att banan spelas om. Mellanslag är trollstaven.
- **Sagoriket, upplåsning** (18 nov 2026, lärarens val): bana 1 i **varje** värld är öppen från början; resten av banorna och bossen låses upp i ordning inom världen.
- **Sagoriket, jaktbanorna** (nov 2026, lärarens fynd: barnen tyckte att stenen och flodvågen var för svåra): stenen (Sagoskogen bana 7) och flodvågen (Isriket bana 2) jagar bara en bit och **ramlar ner i första avgrunden efter första svarsporten**; resten av banan är lugn. De går aldrig fortare än djuret springer (högst 310 mot 330) och väntar 4 s i början.
- **Sagoriket, världar:** varje värld har **ett eget sätt att spela**, inte bara ny färg, och en egen varelse, en egen boss, en egen melodi (`MUSIK`) och en egen Önskekristall.
  - Bilderna följer bildpaketets platta stil (Kenney, CC0). **Inga AI-målade bilder**; det som saknas ritas i kod.
  - Alla världar visas under varandra, med en hopp-rad överst. Världskarta med filter och boss-rush valdes bort.
  - Bana 1 i Sagoskogen hålls enkel för nybörjare.
- **Sagoriket, krafter och märken:** fyra krafter låses upp med klarade banor (Stjärnstav 0, Froststav 3, Vindkappa 8, Magnetamulett 14). Varje bana har tre märken, och bonuskistan är frivillig. Automatiska studsar använder `studsFri` i `plattform.js`, så att de inte kapas av bromsen för korta hopp.
- **Sagoriket, svarssätt** (`svaraBlock`): stampa på stenplatta i Djungelriket (så att man inte svarar i förbifarten), skjut måltavla i Uppfinnarriket, hoppa in i färgportal i Målarriket. I Molnriket tänder rätt svar en regnbågsbro, i Vulkanriket öppnas en lucka i taket.
- **Sagoriket, Vulkanriket:** banor på höjden (`VANING`): högst två rutor upp till nästa häll och högst en ruta i sidled, aldrig en häll rakt under fast berg med bara en ruta luft, och fast golv i svarsrummet. Lavan börjar stiga först när man klättrar och väntar medan man räknar.
- **Sagoriket, test:** kör alla `skript/test-sagoriket-*.cjs` efter varje ändring. En robot spelar igenom banorna.
- **Sifferslottet:** inga rum med en enda uppgift och ett tal. Talplatserna slumpas, nyckelkista i varje rum, rummet är suddigt tills man rör sig, alltid klocka. Fel tal startar om rummet med samma ekvationer. Ändras rum måste en planerare visa att alla ordningar går att klara.
- **Affären:** uppgifterna var bra, det läraren ville ha var liv runt dem (stamkunder, kundärenden, inredning). Pengarna har egen design, inte kopior av riktiga. Allt köpt ska ta ungefär 15 speldagar. Inredningen är målade bilder i `bilder/inredning/` (Kenneys möbler valdes bort). Knappsats 1 2 3 överst.
- **Slungan:** skylten visar avståndet, aldrig faktorerna. Division passar inte i spelet: Vulkanön har enheter i stället. Banor från 13 ska inte gå att "dundra igenom" med ett platt skott. Flera mål per bana (läraren: en sak att träffa per bana känns tomt).
- **Trädgårdsvakten:** spelet startar direkt, bana 1 är en handledning steg för steg som visas varje gång. Skadetal visas som uträkningar ("15 − 3 = 12") och ligger kvar i 2,2 s.
- **Racerbanan:** arkadkänsla, men faktisk fart, avstånd och svarstid får inte ändras av presentationen. Deterministiska körningar jämförs mot en baseline (`test-racerbanan-fart.cjs`).
- **Glödväktaren, vägvisaren** (nov 2026, lärarens fynd: eleverna förstod inte vad de skulle göra, t.ex. sparka ner bron på första banan): i Gläntan och Bergspasset leder ett glödljus till nästa mål, en ljuspelare med romb och namnskylt står över målet, en pil i bildkanten visar hållet, och framme visas knappen (E, eller pulsande Använd-knapp på pekskärm). Måltexten har "Mål 2 av 6" och en skylt NYTT MÅL när målet byts. Bron vid bäcken **sparkas ner** (ordet "fälla" används inte) och faller synligt; utan stövlar står "SITTER FAST · BEHÖVER GLÖDSTÖVLAR" på den. Var målet ligger bestäms i `guideTarget()` i `index.html`, ritningen ligger i `vagvisare.js`. Nya uppdrag i de två områdena ska läggas in i `guideTarget()`. Klockstaden och Djupen har inte vägvisaren än.
- **Glödväktaren, kartan i Djupen** (nov 2026, lärarens fynd: dörrarna i sista banan är en labyrint): journalen ("Din resa") visar överst en karta över de nio rummen när man har varit i Djupen. Rum man inte har hittat visas som "?", låsta gångar är streckade, rummet man står i är markerat "DU ÄR HÄR", och under kartan står vart rummets dörrar leder och vad som låser dem. Kartan ritas av `depthMap` i `djupen.js` ur samma `ROOMS` som spelet, så den kan inte bli fel när rum ändras. Vägvisaren i Gläntan och Bergspasset ska vara kvar som den är, utan avstängningsknapp (lärarens val).
- **Glödväktaren, Djupens uppgifter och vägledning** (nov 2026, lärarens fynd: för många och för svåra uppgifter, flerledsuppgifterna i "Multiplikation 2–5" var för svåra, och eleverna behövde vägledning): **en uppgift per mekanism och ett räknesteg per uppgift** i alla fyra lägen (8 uppgifter i stället för 14; inga uttryck med två räknetecken, kontrolleras i `test-glodvaktaren-djupen-data.mjs`). Ett sigill bryter alla tre kedjorna, Hjärtvalvet har två ventiler (A och B) i stället för tre villkor. Multiplikation skrivs med **·** i hela Glödväktaren (strider, klockverket och Djupen), aldrig ×. Fel svar ger alltid ett konkret tips direkt. Vägvisaren (glödljuset) finns nu även i Djupen: den leder till nästa mekanism eller rätt dörr, måltexten säger "Mål n av 7 · …" och skylten NYTT MÅL visas när målet byts. Stegen står i `DEPTH_STEPS` i `djupen.js`. Förrådet i Bostäderna är fortfarande valfritt och ingår inte i målen.
- **Glödväktaren, provversionen `spel/glodvaktaren/ny/`** (dec 2026, lärarens dom över spelet: jobbigt, svårt att förstå, fult): Gläntan ombyggd som tre korta banor, olänkad och `noindex` tills läraren har provat. Det gamla spelet är orört. Gäller i provversionen:
  - **Smid ditt hugg** i stället för tre svarsalternativ: eleven bygger sköldens tal av runor, det finns flera rätta svar, och en stapel visar vad som fattas eller blev för mycket. Subtraktion: svärdet har för mycket och ska tömmas. Multiplikation: två faktorer, i gruvan delas `7 · 6` upp i `5 · 6 + 2 · 6`. Bron lagas på samma sätt. Stenväktaren kräver två olika uppdelningar av samma tal och befrias, han besegras inte.
  - Tryck dit riddaren ska gå, han hoppar själv. Ett mål i taget, överst. Hela världen ritas i ett pixelrutnät (`varld.js`), även de målade bilderna.
  - **Smedjan** (`smedja.js`, lärarens ja): gnistorna är valuta. Kraftrunorna Dubbelt, Hälften (bara jämna tal) och En till ändrar en vald runa, en gång var per sköld, och ger en extra gnista vid rätt på första försöket. Runan visar sitt gamla tal med en lapp, så att eleven räknar själv. Glödsvärdet och Stjärnsvärdet ger 1 och 2 extra gnistor vid rätt på första försöket och syns på riddaren. Priser 6, 12, 15, 18 och 20; första banan räcker till den första runan.
  - **Fiendernas knep** (från bana 1:s krabba, aldrig första fienden): krabban håller en runa och släpper den efter två missar, larven kräver exakt tre runor eller låser en faktor, mossglimten delar talet i två sköldar. Alltid lösbart utan kraftrunor. Förklaras första gången (`sett` i sparningen).
  - **Fynd och liv** (`liv.js`): två valfria fynd per bana, högst 4 gnistor. Djur, löv, droppar och damm.
  - Beslut efter granskning: `→` visas före måltalet tills hugget är rätt, först då `=`. Antalet tomma rutor är den kortaste lösningen. Gruvans tabellsköld visar produkten (42), inte 7 · 6. Upprepade tryck på 💡 kostar högst en miss per uppgift. Läraren vill inte lägga mycket mer arbete på spelet.
  - Matten ligger i `smid.js` utan DOM. Egen nyckel `pluggparken-glodvaktaren-ny-v1`, inte i `PKEYS`; stjärnorna räknas inte på sajten. Blir den godkänd: registrera nyckeln och bygg resten av områdena likadant.
  - Tester: `test-glodvaktaren-ny-data.mjs`, `test-glodvaktaren-ny.cjs [mobil|liggande|dator] [räknesätt]`, `test-glodvaktaren-ny-smedja.cjs [mobil|liggande|dator]`, `test-glodvaktaren-ny-knep.cjs [form] [räknesätt]`, `test-glodvaktaren-ny-fynd.cjs [mobil|liggande|dator|stilla]`.
- **Glödväktaren:** mörkt men inte läskigt, inget blod. Att dö kostar ingenting. Känslan kommer från pixelfx-riggen (silvergrå riddare); PatchPixel-typsnittet får inte användas (inte MIT). Frågor väntar alltid, ingen tidspress medan man tänker. Text i världen visas som mörka pixelbubblor, inga ljusa rutor ("Word-dokument"). Inga knappar får ligga över spelvärlden på pekskärm: stående har en remsa under bilden, liggande har fält vid sidorna. Bildmanifest och kvalitetskrav ligger som `*.md` i spelets mapp.
- **Schack:** pjäserna är Cburnetts set (CC BY-SA 3.0, källan står på sidan). Regelmotorn `schack/motor.js` är kontrollerad med perft. I jaktläget går bara en bonde åt gången, bönder står aldrig på första eller sista raden. Schackklocka bara i Två spelare.
- **Sudoku:** bara siffror. Lätt och Mellan ska gå att lösa utan gissning.
- **Trafikstockning:** bana 1 i varje paket är alltid öppen.
- **Hur stor är den?:** siluetterna är riktiga former (PhyloPic, Commons; CC BY-upphov står på sidan). Storleken ändras med fyra små hörnpunkter. Varje runda har byggnader, rymd och djur.
- **Fyll till kanten:** målet är alltid kärlets kant, ingen kantlinje ritas.

## Borttaget med flit (bygg inte igen)

Asteroidstormen, Ugglans flygtur, Skattkartan och Kiosken (ersatt av Affären). Djur-läget i Sudoku. Division på skyltarna i Slungan. Kojan i Slungan. Iglo, stora flaggor och lila stenbitar i Bubbelskjutaren. Stjärnor från borttagna spel räknas fortfarande på startsidan.

## Väntar

- Glödväktaren: gruvan och ruinerna har inga extra rum, balansen är inte provad med elever.
- Slungan om det känns tomt: fler material och former, sprängkistor, djurens olika krafter.
- Bredare sidor på dator är inte gjort för matteövningarna, Hundrarutan, Tallinjen och Tidslinjen.

## Borttaget

Talkross togs bort på användarens begäran 17 november 2026. Att leta efter tal som hör ihop blev för svårt och matchningsidén passade inte den önskade spelkänslan.
