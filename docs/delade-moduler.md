# Delade moduler

_Filerna i roten som flera sidor använder. **Kopiera dem aldrig in i en sida**: ändra i modulen, sök med `git grep` vilka sidor som laddar den och testa dem._

| Fil | Global | Används till |
| --- | --- | --- |
| `huvud.js` | `MPS`, `MPMynt`, `MPStjarnor` | Sidhuvud, ←, menyn, stjärnor och mynt. Se `docs/plattform.md`. |
| `lista.css`, `lista.js` | `<div class="lista">`, `.lg`, `a.card` | Listade ämnessidor (alla sju): en rad per övning, grupperna i en till tre spalter. |
| `konto.js` | `MPKonto` | Molnkonton och `PKEYS`. Se `docs/plattform.md`. |
| `tema.js`, `sok.js`, `rum.js` | `MPTema`, `MPSok`, `MPRum` | Ljust/mörkt, sökning, katalogen för Mitt rum och Mitt hus. `MPMynt.betala(pris)` i `huvud.js` är för sådant som förbrukas (mat). |
| `delar.js` | `MPDelar` | Övningarnas delar i Uppdrag till klassen. Byggs av `node skript/bygg-delar.js`. |
| `ljud.js` | `Ljud` | Ljudeffekter, laddas av alla sidor. |
| `kartor.js`, `kartor.css` | `<div data-kartor="sverige">`, `<div data-hem="bred">`, `MPKartor` | De tre kartsidorna: raden för att byta karta, startsidan, Öva-motorn och resultatet. |
| `djur.js` | `owlSVG`, `WARD`, `PETNAME`, `lasDjur()` | Elevens djur och Garderobens saker. |
| `illustrationer.js`, `.css` | | Målade föremål ur `bilder/illustrationer/`. Se `docs/design.md`. |
| `film.js` | `MPFilm` | Instruktionsfilmerna "🎬 Se hur man gör". Se `docs/design.md`. |
| `svarthal.js` | `MPSvartHal` | Motorn för filmer med röst. Se `docs/specialare-filmer.md`. |
| `kosmos.js`, `skalresa.js`, `zoomfilm.js`, `zoominfilm.js`, `stjarnfilm.js` | | Rymdfilmerna. Se `docs/so-och-rymd.md`. |
| `engelska.js`, `ord.js` | `MPEngelska`, `MPOrd` | Inspelad röst för engelska och svenska ord. |
| `ovning.js`, `.css` | `Ovning` | Grunden för övningar med nivåer: startskärm, rundor, knappsats, brickor, rättning, stjärnor. Används av Hundratal, tiotal och ental, Huvudräkning, Räknehändelser, Kalendern, Chansen och Kluringar. Uppgiftens fält beskrivs överst i filen. |
| `klossar.js` | `MPKlossar` | Träklossarna i Tiobas, Kort division och Dela upp och dela. |
| `snabbkort.js` | `MPSnabbkort` | Läget Snabbkort i Lilla plus & minus, Tiotalsövergång och Multiplikation. |
| `fackverk.js` | `MPFack` | Kraftmotorn i Brobygget och Tornverkstan. |
| `byggrit.js` | `MPBygg` | Balkar med kraftpilar, lupp, uppläsning och konfetti i Brobygget och Tornverkstan. |
| `klocka.js`, `vag.js`, `brak.js`, `bitar.js`, `spel/plattform.js` | `MPKlocka`, `MPVag`, `MPBrak`, `MPBitar`, `MPPlatt` | Beskrivs nedan. |

## Detaljer

- **Klockan: `klocka.js`** i roten (`MPKlocka`), används av Klockan och Verktygslådans klocka. **Inga kopior** i sidorna. Innehåller: `phrase(h,m)` (alla minuter: femminuterstiderna som i Pedagogiska beslut; övriga 1–24 över ("tjugotvå minuter över fyra", **inte** "åtta minuter i halv", lärarens regel), 26–29 i halv ("två minuter i halv fem"), 31–34 över halv, 36–59 i ("sju minuter i nio")), `fmtDur`, `short`, `clockSVG(h,m,o)` (o: `small`, `halves` = fyra fält: 0–25 **över** (grön), 25–30 **i halv** (ljust orange), 30–35 **över halv** (ljust grön), 35–60 **i** (orange), eftersom det är tvärtom runt halv och det är svårt att lära sig (lärarens önskan; syns i verktygets "Över / i" och i hjälpbilderna i Klockan), `ring`, `wedge`, `wide` = större viewBox för blockringar, `mark` = röd slutmarkering på en minut), `setHands`, `setWedge(svg,start,T)` (orange tårtbit från start till minutvisaren; varje helt varv gör urtavlan svagt orange), `drag(svg,{get,set,step,mod})` (man tar visaren man trycker närmast, steg 1 eller 5 min), `blocks(host,{svg,start,end,base,showSum,onChange})` (**tidsblock** 1 tim, 30, 15, 10, 5, 1 i färg: knappar, tidslinje med linjal och Start/Slut, och ringbitar runt klockan, ett varv per ring; tryck på ett block tar bort det).
- **Balansvågen: `vag.js`** i roten (`MPVag`): ritar vågen i SVG (`svg(L,R,{th,lock,u,top,sums})`, `fit(pans)` = samma klossstorlek och beskuren topp, `tilt(l,r)`, `spring(draw)` = vågen gungar som en fjäder). Klossgrupper: tal (staplar om fem, tiotal som stavar, streckade vid subtraktion, emoji ovanför), grupper för multiplikation, ?-ruta och en gömd sak (ruta med emoji). Används av Vågen. **Inga kopior** i sidorna.
- **Bråk: `brak.js`** i roten (`MPBrak`): färgerna per nämnare (`COL`: 1 röd, ½ rosa, ⅓ orange, ¼ gul, ⅕ grön, ⅙ turkos, ⅛ blå, 1/10 lila, 1/12 grå), `DEN`, och bråkräkning med **heltalspar [täljare, nämnare]** (`red`, `add`, `sub`, `cmp`, `eq`, `sum`, `gcd`, `lcm`), text `html` (staplat bråk), `dec` (komma, ≈ om det inte går jämnt ut), `pct`, `label(n,d,läge)` för Bråk/Decimal/Procent/Ingen, `ink(d)` (mörk text på den gula biten). Används av Bråkväggen, Bråkbitarna och Rutjaktens bråkvariant, så att färgerna alltid är samma. **Inga kopior** i sidorna.
- **Tangram: `bitar.js`** i roten (`MPBitar`; filnamnet är kvar från mönsterbitarna, som togs bort helt: Bygg bilden ur Geometri och fritt bygge ur Verktygslådan, läraren tyckte att fritt bygge var clutter). Sju bitar (`tL`, `tL2`, `tM`, `tS`, `tS2`, `tQ`, `tP`) ur en kvadrat 4×4, vrids i steg om 45°, parallellogrammet vänds med ⇋ (`flip`). `TANGRAM` = 29 figurer `{id,n,k,p}`, `k` = kategori (`TANGRAM_KAT`: Former, Djur, Saker och människor), `p` = [bit, vridning, vänd, dx, dy], alltid alla sju bitar (yta 16, kontrollerat utan överlapp). Figurerna är klassiska tangrambilder ritade fritt efter förebilder (inga bilder kopierade) eller framräknade med en lösare; Segelbåten togs bort och huset ritades om (gick inte att känna igen). `MPBitar.spel(host,{bild,tray,unik,tips,onDone})`: bitlåda (varje bit en gång, grå när den ligger ute), dra, **fri vridning med snäpp** (gult handtag, två fingrar, scrollhjul, två tryck, ↻), snäpp till andra bitars och silhuettens hörn, släpp på lådan = ta bort, Ångra, Börja om, **💡 Tips** (varje tryck visar en streckad kontur i bitens färg för nästa bit i lösningen som inte ligger rätt, stora bitar först; konturen ligger kvar tills biten ligger där; de två stora och de två små trianglarna räknas som samma). Klar = silhuetten täckt (pixelkontroll: ≥97 % täckt, inget utanför, inget överlapp). Silhuetten ritas som **en enda path** så att inga skarvar avslöjar lösningen. Används bara av Geometri.
- **Plattformsspelen: `spel/plattform.js`** (`MPPlatt`), används av Sagoriket och Sifferslottet: fysiken (`steg`: spring, hopp, dubbelhopp som aldrig bromsar, studsfjädrar, rörliga plankor), styrningen (`styrning`: tangenter och pekknappar; varje nytt tryck sätter även `IN.uT`/`IN.mT` så att snabba tryck mellan två bilder inte missas), musikmotorn (`musik`, Web Audio, slingor med 32 åttondelar) och djuret med trollstaven (`djur`). Banor, rum, kamera och bossar ligger kvar i spelen. **Inga kopior** i sidorna.

## NO-labben: `labb.css`, `labb.js`, `labb3d.js`
Används av Kontinentaldrift, Lasta båten, Vattnets kretslopp, Sjön och Elkretsen, och ska användas av nya NO-övningar.
- `labb.css`: startsida med toppbild och kort, scen + panel, reglage, knappar, meddelanden.
- `labb.js`: `labb({nyckel,niv,starta,stopp})` sköter skärmar, stjärnor och sparande. `runda({P,upp,slut})` sköter uppdrag: fel förklaras, facit efter tre fel, missade uppdrag kommer tillbaka.
- `labb3d.js`: `scen()` (three.js med kamera, sol och skärpa som sänks om enheten är långsam) och `hav()` (vattenblock i genomskärning med vågor).
- `ansikten.js`: `ansikte(person, humör)` ger ett litet ansikte som svg (Styr kommunen, Källkollen).
- `bygge3d.js`: `by(b=>b.kub(…).tak(…)).klar()` slår ihop färgade former till en enda geometri. Små hus, träd och människor i 3D (Samma plats, Styr kommunen, Källkollen, Religionernas rum).
