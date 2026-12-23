# Plattformen

_Det som gäller nu för startsidan, ämnessidorna, sidhuvudet, profiler och konton, mynt, sökning, tema, publicering och 3D-världen. Hur det byggdes och alla detaljer står i `docs/historik/plattform.md` (sök där med `grep -n "ord" docs/historik/plattform.md`, läs inte hela)._

## Var ligger vad

| Fil eller mapp | Innehåll |
| --- | --- |
| `index.html` | Första sidan: griffeltavlan (går att rita på), sökruta, profilrad, ämneskort med animerade SVG-ikoner. |
| `matte/`, `svenska/`, `so/`, `fler/` | Ämnessidorna med övningskorten. Rymdlabbet och Specialare har ingen ämnessida, korten går direkt dit. `ovriga/index.html` är den gamla Fler ämnen-sidan. |
| `huvud.js` | Sidhuvudet på alla sidor: logga, ☰ Ämnen, ←, sök, tema, ljud, stjärnor och mynt (`MPStjarnor`, `MPStjarnorFor`, `MPMynt`), bakåtknappen (`MPS.visa`), zoomskydd, `amneAv()`, `STJ`. |
| `konto.js` | Molnkonton (`MPKonto`), **`PKEYS`** och sammanslagningen (`merge`, `progressOf`). |
| `sok.js` | Sökningen (`IDX`). Specialares lektioner läggs in av `node skript/bygg-sok.js`. |
| `tema.js` | Ljust och mörkt läge (`MPTema`). Första skriptet i `<head>`. |
| `mittrum/` | Mitt rum: dockhuset i 3D (köp i `matteportalen-mynt`, placering i `matteportalen-hus`). Se "Mitt rum" nedan. |
| `rum.js` | Katalogen för Mitt rum och Mitt hus (`MPRum`): platser, saker, priser, säsong, `las/spara/owned/kanKopa`. Platser med `d3:true` finns bara i huset. |
| `varlden/hus.js` | Mitt hus i världen: huset på huvudön (`byggHusUte`, `husPlats`), rummet inuti (scen `hus`, `byggHusInne`) och butiken 🛒 Inred (`husButik`). |
| `varlden/` | Pluggparken-världen i 3D (three.js ur `lib/three/`). Data i `mattespel-pluggvarlden-v1`. |
| `integritet/` | Integritetspolicyn. |
| `supabase/konton.sql` | Databasen för konton. |
| `.github/workflows/` | `pages.yml` (publicering), `supabase-ping.yml` (håller gratisprojektet vaket). |

## Ny sida: det här måste med

- `tema.js` först i `<head>`, sedan `ljud.js`, `djur.js` vid behov och `huvud.js` (med `data-titel` och `data-ikon`) före sidans skript.
- Skärmbyten anropar `MPS.visa(id)` (hem 0, val 1, spel och resultat 2).
- **Varje skärm har en tillbaka-knapp som matchar `BACK`** (t.ex. `data-home`, `#quit`). Annars lämnar ← sidan, eller ✕ kräver två tryck.
- **Escape stänger varje ny ruta**, utom rutor som kräver ett val.
- Färger via variablerna (`--bg --ink --muted --card --line`) eller med reservvärde, `var(--card,#fff)`. En pastell som inte finns i `tema.js` får ingen mörk variant.
- `description`, `canonical`, Open Graph och en rad i `sitemap.xml`.
- **Ämnessidorna är listor** (Matematik, Svenska, NO, SO, Engelska, Fler ämnen, Extra; lärarens val dec 2026, eftersom korten är så många): ett vitt kort per grupp med övningarna som rader, `lista.css` och `lista.js` i roten. Ny övning: en `<a class="card" data-utan-stj>` i rätt grupp. Text under namnet är högst fem ord och får utelämnas när namnet räcker, och stjärnor bara när det finns några. Har sidan två grupper: `class="lista tva"`. I NO har gruppen Rymden Rymdlabbets bild som smal topp (`.rl`), den stora rutan tog över sidan. De andra grupperna i NO och SO har också en bild överst (`h2.grp.topp`, bilder i `no/bilder/` och `so/bilder/`, tagna ur Brobygget, Sjön, Europakartan och Tidslinjen). De andra ämnena har många små grupper och är utan bild. Engelska ligger bara på sin egen sida, inte i Fler ämnen (läraren, dec 2026). Test: `node skript/test-lista.cjs <mapp>`.
- **Färger och form på menyerna behålls.** Andra former prövades och togs bort, se `docs/historik/plattform.md`. Visa en bild innan en meny görs om.
- Kortet på rätt ämnessida och mappen i `amneAv()` i `huvud.js` om den inte är en matteövning. NO-övningar läggs i `no/index.html`, inte i `fler/`.
- **Ger övningen stjärnor:** nyckeln i `STJ` (`huvud.js`), `PKEYS` (`konto.js`, höj `?v=`) och `snap` och stjärnsumman (`index.html`). Stjärnreglerna i `MPStjarnor` och på startsidan måste vara samma. Saknas en lista syns inga stjärnor, eller så följer framstegen inte med.
- En rad i `sok.js` (`IDX`), med siffran som sökord om övningen hör till ett tal (`100`).
- Portal i `PARKER` i `varlden/index.html` (listan är skriven för hand).
- Kör till sist `node skript/kolla-register.js`, och `node skript/bygg-delar.js` om övningen har nivåer eller delar.

## Regler

- **Ingen sidledsscroll på mobil**, sidhuvudet ska alltid rymmas (kontrollera 320–390 px med långt profilnamn).
- **Testa startsidan med sparade stjärnor**, inte bara i en tom webbläsare. Skriptet har kraschat för elever med data när ett element saknades.
- **Dagar i rad visas inte.**
- **Minilektionerna i Specialare länkas inte från ämnessidorna.**
- **Loggan är delad:** "Pluggparken" går till startsidan, den gula ☰ Ämnen öppnar menyn. ← går till sidan man kom ifrån, annars till ämnets sida.
- **Mynt:** nya stjärnor ger mynt bara när totalen passerar `hi` (högsta antal som någonsin gett mynt), och `hi` sänks aldrig. Tjänade mynt har ett tak. `MPMynt.kop` drar aldrig mynt två gånger för samma sak.
- **Mörkt läge:** utan sparat val följer sidan enheten. Mörka eller egna sidor (Specialare, Rymdlabbet, Solsystemet, Schack, flytta, 404) laddar inte `tema.js`. Ritade bilder och spelens färgvärldar behåller sina färger. I Nationella prov är provpappret alltid vitt.
- **Första sidan** är upp till 1 400 px bred. Ämneskorten är vita kort med hård skugga. Nytt ämneskort: egen SVG-ikon som rör sig vid hovring och en gång när kortet syns på pekskärm.
- **Teckningen på tavlan sparas inte.**

## Profiler och konton

- Profiler finns på enheten: vid byte sparas alla `PKEYS` i `mp-bundle-<id>`. Övningssidorna märker ingenting.
- **Konton i molnet:** Supabase, gratisnivå, region Stockholm. Påhittat användarnamn (förled + djur), lösenordet är ett ord, ingen e-post. Allt går via funktionerna `pp_skapa`, `pp_hamta`, `pp_spara`, `pp_radera`, `pp_ping`. Den publika nyckeln får ligga i `konto.js`; **den hemliga nyckeln ska aldrig in i repot eller chatten**.
- **Sammanslagning:** per övning behålls datan från den enhet som kommit längst (hela övningen, inte fält för fält). Undantag med egen regel: mynten, Mitt rum (per plats, senast ändrad vinner), Glödväktaren, Racerbanan och världen.
- Startsidan hämtar, slår ihop och skriver. Övriga sidor skickar bara upp efter en runda och när fliken göms.
- **Kom ihåg mig** (`mp-kom`) är förbockad. På delade skoldatorer ska eleverna logga ut eller bocka ur.
- Att radera kontot kräver svaret på en multiplikation.
- Flyttkod och "Ta med min profil" är dolda, men gamla `#flytta=`- och `#kort=`-länkar och QR-kort tas fortfarande emot.

## Dataskydd

Sajten loggar inget och har ingen analys eller kakor. Inga externa typsnitt eller bibliotek (se `CLAUDE.md`). Godkända undantag, de enda externa anropen: Supabase (konton), Stockholmskartans kartplattor, Hugging Face om läraren väljer den motorn, och Chromes taligenkänning i Högfrekventa ord (skickar ljud till Google). Kvar för läraren: databehandlaravtal med Supabase, och en beskrivning till skolans dataskyddsombud om konton används i klassen.

## Publicering (GitHub Pages)

- `.nojekyll` i roten: allt i repot publiceras som det är.
- **Pusha inte flera gånger medan en publicering pågår.** Kolla `gh run list --repo matteportalen/pluggparken`.
- Hänger en publicering: starta en ny en stund senare med `gh workflow run "Publicera Pluggparken" --repo matteportalen/pluggparken --ref main`. Orsaken är en gammal deployment som GitHub fortfarande räknar som pågående; `pages.yml` avbryter sådana före varje försök.
- Kontrollera att en ändring är ute: jämför `curl -s https://pluggparken.se/<sida> | md5` med `md5 -q <fil>`.
- Håll sajten liten: talfiler 64 kbps mono (`lame --mp3input -b 64 -m m`), stora bilder som WebP. JPG-bilderna i `specialare/bilder/` vinner inget på omkodning.

## Pluggparken-världen (`varlden/`)

- **Bonusläge, inte en ersättning för startsidan.** Huvudön är en hub med fontäntorg, lundar, fyr och utsiktsbrygga; varje ämne har en egen ö (`PARKER`): Matte, Svenska, Spel, SO, Rymdlabbet (ett klot med högre hopp), NO-parken, Kroppen, Biografen (Specialare), Fler ämnen och Musikön.
- **Varje övning och verktyg på ämnessidorna har en portal** (lärarens beslut 16 nov 2026). Ny övning: lägg portalen på rätt ö. NO-övningar står i **NO-parken** (`PARKER.no`: Vattnet, Teknik, Jorden); Rymdlabbet och Kroppen har kvar egna öar.
- **Musikön** är den gamla Extra-ön (scen-id `extra` är kvar, så sparad data följer med) och har bara Musiklabbet. Extra-sidans övningar (Hörnillusioner, Ansiktsloppan) står på Fler ämnen-öns sjätte arm **Extra ✨**. Musiklabbet ligger på Fler ämnen-sidan men har sin portal på Musikön (lärarens val).
- **Varje ö ska ha en egen form eller byggnad, en egen sak man gör och egen natur och egna uppdrag.** Öarna får inte likna varandra eller huvudön. Sakerna man samlar ser ut som ämnet, inte bara bollar.
- **Belöningar stannar i världen** (prydnader på huvudön). Mynt och riktiga stjärnor rörs inte. Biljetter som krav för åkturer valdes bort.
- Epoker och platser som inte är övningar är skyltar, inte portaler.
- Platsen sparas vid varje portal (`mp-varlden-pos`), så man kommer tillbaka framför samma portal. Sidhuvudet visar 🏝️ Världen när man kommit därifrån.
- "🐢 Lågt läge" slås på av sig självt på svaga enheter. Inga realtidsskuggor; billiga instansierade kontaktskuggor används under fasta föremål.
- **Stjärnor på portalerna:** varje portal till en övning som ger stjärnor visar elevens stjärnor ("⭐ 5", grå "☆ 0"), och portalerna till öarna visar öns summa. Världen laddar `huvud.js` med `data-bara="stjarnor"` (bara räkningen, inget sidhuvud, inga mynt) och frågar `MPStjarnorFor`; höj `?v=` på den raden om stjärnreglerna ändras.
- **Liv på öarna** (`byggLiv`, `LIVD` per ö): fjärilar, fåglar som lyfter när man kommer nära, smådjur som skuttar undan och en fisk som hoppar i havet. Djuret lämnar fotspår och damm, plaskar i dammar och snurrar när det hittar något. Allt är avstängt vid `prefers-reduced-motion`, färre i Lågt läge, och finns inte på månen (Rymdlabbet). Ny ö: lägg en post i `LIVD`.
- **Inget får stå på en stig eller framför en portal.** På huvudön står allt som inte är portaler i gluggarna mellan stigarna (`glugg(k,r)` i `byggHub`): hopptrappan mellan Kroppen och Biografen, ljusbrädet mellan Biografen och Fler ämnen (rakt mot −z, rutorna är axelriktade), klossarna mellan Fler ämnen och Musikön. Läggs en ö till i `HUB` flyttas alla portaler: kontrollera trappan, klossarna och ljusbrädet igen. `S.stigPkt` (stigarnas punkter) finns för att kunna testa det.
- **Biografen: filmerna och quizet visas på bioduken, man lämnar inte världen** (lärarens önskan nov 2026). OK på en film ställer kameran rakt framför duken och lägger filmmotorn i rutan `#bioFilm` exakt över duken (`bfRuta`); på smal skärm fyller rutan hela fönstret. Inga ledtrådar före filmen i bion. Quizet (`bioQuiz`, `specialare/quiz.js`) nås från filmens slutruta och från knappen 🧠 Quiz. Bara den valda filmens fil laddas (`specialare/filmreg.js`). Prova själv-sakerna och "Alla specialare" länkar fortfarande ut.
- Test: `__varlden` och `window.__oversikt=true` ger översiktskamera. Kontrollera att portaler och föremål ligger innanför kusten.

- **Upptäckter och miljöputs:** `varlden/upptackter.js` är en lokal ES-modul. Återspelbara aktiviteter: bråkbro (Matte), ordros och studssvampar (Svenska), kulkedja och studssvampar (Spel), ljusspegel (SO), vattenhjul/hiss/rutschkana (NO), puls (Kroppen), låda/tryckplatta (Fler ämnen) och tonminne (Musikön). Uppdrag visar vägen med en gul pil. De tidigare små experimenten med halvor och additiv ljusblandning finns kvar.
- **Egen glänta:** bänk, blomma och två prydnadssocklar på huvudön. Valen sparas som `SV.glanta` i befintliga `mattespel-pluggvarlden-v1`. Fynd har id `lek-…` i `SV.seen` och belönas högst en gång med världens vanliga prydnader.
- **Placering:** nya lekplatser väljs på plana, lediga ytor innanför kusten; hela åkbanan reserveras mot växtlighet. Trädkronor, portaler, gångvägar och samlarföremål ska ha marginal. Huvudöns större entréer har färgkodade skyltar och ämnessymboler.
- **Test:** `skript/test-varlden-upptackter.cjs` kör Playwright mot lokal server (`WORLD_URL`, normalt port 8765; `PLAYWRIGHT_PATH` vid en separat installation). Kontrollerar öar, placering, aktiviteter, pek/tangentbord, åkavbrott, sparning och reducerad rörelse/lågt läge.

- **Mitt rum (`mittrum/`, dec 2026):** ett dockhus med öppen framsida som ersätter det gamla 2D-rummet. `hus.js` (rum, tak, veranda, trädgård, årstid, dygn), `mobler.js` (alla saker i 3D och vad man kan göra med dem), `figur.js` (djuret med alla kläder), `liv.js` (djuret och kompisarna går, sitter, sover, äter, leker), `aktivitet.js` (stjärnkikaren och staffliet), `sida.js` (knappar, inredning, butik, instrument). Test: `skript/test-mittrum.cjs`. Prova med `?tid=22` och `?arstid=sommar`.
  - Man bygger till för mynt (`rum:bygge:<id>`): kök, lekrum, extrarum, vind, veranda, trädgård. Den som redan köpt till exempel kylskåp eller piano får rummet på köpet.
  - Sakerna provas gratis i rummet och betalas med Köp. Inga slumplådor och inga besök hos varandra. Djuret blir aldrig sjukt eller ledset av att man varit borta. Maten kostar 0–10 mynt.
  - `matteportalen-hus` läser in det gamla `matteportalen-rum` första gången och slås ihop sak för sak mellan enheter. Världens hus använder fortfarande det gamla; köpen delas.
  - Målningarna ligger bara på enheten (`pluggparken-tavlor`), aldrig i kontot: eleven kan ha skrivit namn i dem.
  - Stjärnkikaren visar stjärnornas riktiga lägen (J2000), norr uppåt.
- **Mitt hus:** dörren på huvudön leder till ett rum (scen `hus`) och ett lekrum (scen `lekrum`) som man inreder för mynt.
  - **Köp och val delades med det gamla Mitt rum**, man ska aldrig behöva köpa samma sak två gånger: `rum:plats:id` i myntkassan och `matteportalen-rum`. Saker bara för huset har `d3:true` i `rum.js`.
  - Möblerna flyttas fritt (`pos` i `matteportalen-rum`; i molnet vinner den senast flyttade per möbel). De stannar i rummet och får aldrig ställas framför dörren. Fönster, tavla, gardiner och tak sitter fast.
  - **Troféerna går inte att köpa**, de förtjänas. Bokhyllan öppnar minilektioner, och ✕ leder tillbaka till huset.

## Väntar

- Egna 3D-modeller (Blender, `.glb`), riktiga organmodeller i Kroppen-ön.
- Bildkort-rader på första sidan (Fortsätt där du var, Prova något nytt).

## NO som eget ämne (12 nov 2026, lärarens beslut)
- Startsidan har kortet **NO** (`no/`), som samlar allt om naturvetenskap: Rymden och jorden, Kroppen, Natur och teknik. Ny NO-övning: kortet i `no/index.html` och mappen i NO-regexen i `amneAv()` i `huvud.js`.
- Rymdlabbets adress `ovriga/rymdlabbet/` är oförändrad (länkar, portalen i världen och sök bryts inte). I menyn och brödsmulan hör Rymdlabbet, Solsystemet, Vintergatan, Människokroppen och NO-övningarna till ämnet `no`.

## Utskriftsgeneratorerna (Skriv ut)
- **Talmaskinen** (`skriv-ut/talmaskin.html`, lärarens önskan 24 nov 2026: "tallinje, hundraruta etc sånt vill man alltid ha"): mallarna Tallinje (från, till, steg 1–1000, tal vid alla/var femte/var tionde/början och slut/inga, 1–8 per blad, en lång linje över 2–4 blad att tejpa ihop, tiotalen i färg, negativa tal), Talruta (valfri start, 5/10/12/20 rader, alla tal/tom/första kolumnen/diagonalen, 1/2/4 per blad, färglägg en tabell, tonade rader) och Tiorutor (enkel eller dubbel, tomma/slumpat/i ordning, ruta att skriva talet i). Stående eller liggande A4, färg eller svartvitt, namnrad, egen rubrik. Lärarens val sparas i `pluggparken-talmaskin-v1` (inga elevdata, inte i `PKEYS`).

- **Alla generatorer** (`skriv-ut/hundraruta.html`, `multiplikation.html`, `klockan.html`, `mattelabyrint.html`, `ordjakt.html`) följer samma modell: ny slumpad blad varje gång, bladnummer (samma nummer + samma inställningar = samma blad), 1/2/5/10 blad, facit valbart, A4 med `@page` och samma förhandsvisning (`.stage`/`fit()`) som `handstil/blad.html`. Nya generatorer ska följa det.
- **Alla utskrifter är svartvita.** Färg provades och togs bort; lägg inte tillbaka den utan att läraren ber om det (undantag: Årshjulet och Talmaskinen har färg som val). Valbart: **Mitt djur på bladet**. En berömruta står längst ner på övnings- och provblad, inte på facit, och utan “Mitt mål nästa gång”.
- **Luftigare uppgifter:** svar skrivs i rundade rutor (inte på linjer) och rader har mellanrum. Test av nya blad: kontrollera att inget hamnar över sidfoten (36 uppgifter, 36 ord på 16 × 16, 11:an/12:an i multiplikation) och att allt ryms i både färg och svartvitt.
- **Årshjulet** (`skriv-ut/arshjul.html`): runt årshjul, kalenderår eller läsår, i stilen Linjer (standard) eller Färgband. Från A4 till 6 × A3 som affisch i bitar. Lärarens beslut:
  - Alla dagar har datum och veckodag på alla storlekar.
  - Ingen förklaringsrad och inga instruktioner på själva bladen. Klipp- och klistermärken sitter bara i remsor som klipps bort eller hamnar under.
  - Veckorna är egna rutor måndag–söndag enligt ISO 8601, och månadslinjerna går inte igenom veckoringen.
  - "Pluggparken.se" är en knappt synlig vattenstämpel.
  - Sparas i `pluggparken-arshjul-v1`, aldrig i `PKEYS` (kan innehålla elevnamn).

- **Pluggparken-världen** (24 nov 2026): en liten grön rund 🏝️-knapp i sidhuvudet uppe till höger, före 🔍 (`.mph-ö` i `huvud.js`), på första sidan och på varje ämnessida (inte i övningarna, och inte när 🏝️ Världen-tillbakaknappen redan visas). **Från en ämnessida leder den till ämnets ö:** `varlden/#matte`, `#svenska`, `#so`, `#no`, `#fler`, `#extra` (Musikön), och Specialare (eget sidhuvud, knappen ligger i `.topp`) till `#bio` (Biografen). `startVarlden` läser hashen, börjar vid öns startplats och tar bort hashen ur adressen. Pillknapparna under ämnena är Klasstavlan, Exit tickets och Skriv ut.
- **Fritidsparken är en extern sajt och ska synas som en** (24 nov 2026, lärarens val): en egen knapp i profilraden (`.fritidmini`, på mobil hela bredden under de andra), orange streckad kant och ljus bakgrund, loggan, "fritidsparken.se ↗" och ↗ i en ring. Den ligger inte bland ämnena. **Varje** tryck visar rutan "🧭 Nu lämnar du Pluggparken … öppnas i en ny flik" med "Ja, gå dit ↗" och "Stanna kvar" (`#mUt`). Ingen rubrik "Mer från Pluggparken" (det är ett externt projekt).

## Uppdrag till klassen (`uppdrag/`, lärarens önskan 25 nov 2026)
- Läraren väljer övningar i ordning på `uppdrag/#skapa` (pillknapp "Uppdrag till klassen" på första sidan under Exit tickets, ⚙️ Mer i Klasstavlan, sökningen) och visar en **QR-kod** på tavlan. Eleverna skannar och får listan på `uppdrag/#n=…&o=…`.
- **Ingen server:** uppdraget står i själva länken (`n` = namn, `o` = adresser ur sökningens lista `MPSok.IDX`, åtskilda med `~`). Elevsidan visar bara adresser som finns i `IDX` (inga andra länkar går att smyga in), högst 12. Läraren ser inte elevernas resultat (sagt på sidan).
- Tabeller går att välja för Multiplikation och Division (`?t=5`, `TABELL`).
- **Delar** (lärarens önskan: "expandera geometri och välja kroppar"): under varje vald övning finns knappar Hela övningen + delarna (nivåer, områden, Hellos chattar). **Flera delar kan grönmarkeras** på samma övning (lärarens önskan); i länken blir varje del ett eget uppdrag i övningens ordning, högst 12 uppdrag (annars en röd rad och QR-knappen låst). Adressen blir `geometri/?del=a:kroppar`; **`huvud.js` trycker på sidans egen startknapp** `[data-l|a|c="…"]` (l = nivå, a = område, c = chatt) och tar bort `del` ur adressen. Listan står i `delar.js` (`MPDelar`), som **byggs av `node skript/bygg-delar.js`** (Playwright, öppnar varje övning i en tom webbläsare och läser startknapparna; låsta knappar tas inte med). **Kör skriptet när en övning får nya nivåer eller en ny övning läggs till.** Eleven trycker ← två gånger för att komma tillbaka till listan (delen, sedan övningens start).
- **Bocken:** när eleven öppnar en övning sparas en ögonblicksbild av alla `mattespel-`-nycklar; har någon ändrats när eleven kommer tillbaka bockas uppdraget av. Övningar som inte sparar något (filmer, verktyg) får knappen "✓ Jag är klar med den här". Alla klara: konfetti en gång.
- **📋 Mina uppdrag-knappen** (lärarens önskan: tydlig väg tillbaka): elevsidan sparar sin adress i `sessionStorage` `mp-uppdrag`; då lägger `huvud.js` en lila knapp i sidhuvudet på alla sidor (även under räknandet, i stället för sidans namn; under 430 px göms djuret och stjärnorna, under 340 px bara 📋). Den följer fliken, inte enheten.
- **Klart = gjort, inte en knapp** (lärarens önskan): `huvud.js` räknar en runda varje gång övningen visar sin resultatskärm `#result` (`MPS.visa('result')`, i `sessionStorage` `mp-upp-runda`). Läraren väljer **antal gånger 1, 2, 3 eller 5** per övning (`g` i länken); uppdraget bockas av när så många rundor är gjorda ("1 av 2 gånger"). Övningar utan `#result` (Brobygget, Tornverkstan, Bråkbitarna, Tangram …) räknas som en gång när övningen har sparat något nytt efter starten (baslinjen nedan). Knappen "✓ Jag har tittat klart" finns bara för filmer, verktyg och Specialare (`titta`), och där finns inget antal gånger.
- Bocken jämförs mot en **baslinje som `huvud.js` sparar 2,5 s efter att övningen startat** (`mp-upp-bas`), så att det övningen sparar vid starten (t.ex. Hellos senaste berättelse) inte räknas som gjort.
- **Sparas till** (lärarens önskan): läraren väljer sista dagen (standard en vecka, snabbval I dag / 1 / 2 / 4 veckor), `s=ÅÅÅÅMMDD` i länken. Eleven får uppdraget i **Mina uppdrag** till och med den dagen; sedan rensas det bort. En länk som gått ut går att öva med men sparas inte.
- **Myntbonus (+15 🪙):** när alla uppdrag i listan är avbockade får eleven +15 mynt en gång per uppdrag (`MPMynt.bonus`). (Låst belöningskort i uppdragslistan togs bort: eleven kan ändå navigera fritt.)
- **Profilraden är en enda rad med tre lika stora knappar** (konto, Garderoben, Mitt rum), även på mobil (lärarens val dec 2026). Ingen utfällbar meny: då syns inte det eleverna använder sina mynt till. Namnet ska synas, för iPadsen är delade. På mobil heter Garderoben Kläder. En röd prick betyder nytt i butiken.
- **Klistermärkena är borttagna** (lärarens beslut nov 2026). Belöningarna är stjärnor och mynt till Garderoben och Mitt rum.
- **Registerkontroll:** `node skript/kolla-register.js` kontrollerar att alla `mattespel-`-nycklar finns i `PKEYS`/`snap`, att `STJ` saknar dubbletter och att `sok.js`/`delar.js` stämmer mot filsystemet.
- Elevens bockar: `matteportalen-uppdrag` (i `PKEYS`, högst 30 aktiva uppdrag) och följer därför med **molnkontot**: egen sammanslagning i `konto.js` (uppdragen från båda enheterna, bockarna läggs ihop, utgångna tas bort). Elevsidan säger "☁️ Sparas också på ditt konto" när profilen har ett konto. Första sidan visar rutan **📋 Mina uppdrag** med alla aktiva uppdrag (högst fem, ej klara först, ✅ och "Klart!" på de klara). Lärarens sparade uppdrag ("Mina uppdrag", högst 20): `pluggparken-uppdrag-v1`, synkas inte.

