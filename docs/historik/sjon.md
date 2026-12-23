

## 2026-11-27 – Illustrationer i Sjön

Ersatte symbolernas tidigare SVG-teckningar med åtta transparenta WebP-illustrationer: alger, vattenloppa, mört, gädda, fiskgjuse, död fisk, bakterier och näring. Solen återanvänder den gemensamma illustrationen. Symbol-ID:n och animationernas behållare är kvar, så samtliga lägen använder samma bilder utan ändrad simuleringslogik. NO-menyns befintliga kort har en ny miniatyr från övningen. Bildprompter finns i sjon/bilder/PROMPTS.md.

Kontrollerat i Chrome vid 390 och 1200 px: samtliga nio bildfiler laddar, näringskedjans fem kort visas, simuleringens organismer rör sig, inga sidfel eller horisontell överströmning. Skärmbilder granskade.


# Den gamla sjön (nov 2026, ersatt december 2026)

## Nivå 1: Bygg (tre uppgifter)
1. **Kedjan:** ☀️ → alger → vattenloppa → mört → gädda → fiskgjuse. Tryck på kort för att fylla platserna (som bricker i Engelska ord), Klar kontrollerar. Pilen visar vart energin går.
2. **Väven:** tryck på arten som äts, sedan på den som äter, så ritas en pil (energin går mot den som äter). Rätta pilar (6): alger→vattenloppa, alger→mört, vattenloppa→mört, mört→gädda, mört→fiskgjuse, gädda→fiskgjuse. Tryck på en pil för att ta bort den. Särskild text om en pil pekar fel håll.
3. **Kretsloppet:** ordna: död fisk → bakterier bryter ner → näring i vattnet → algerna växer.
Fel: första felet markerar fel och ger en ledtråd, andra felet visar svaret.

## Nivå 2: Sjön lever (uppdrag)
- Modell: `kor/deriv` (rk4) i `sjon/index.html`, fem arter A V M G F, samma sex ätrelationer som väven. Jämvikten räknas ut när sidan laddas (körs 800 tidsenheter) och allt visas i förhållande till den. 1 tidsenhet = 1 sekund vid fart ×1.
- Eleven kan **släppa ut** (+0,5 × jämvikt) och **fånga** (−0,5 × jämvikt) varje art. En art under 3 % av jämvikten dör ut och kommer bara tillbaka om eleven släpper ut den.
- Uppdragen (en runda = fyra, i ordning): 1 Gäddorna är borta, 2 Fiskgjusen har flyttat, 3 Utsläpp: nästan ingen mört, 4 Bygg upp sjön (bara alger).
- Klart när alla fem arter lever och är mellan 0,5 och 1,8 × jämvikt i 15 tidsenheter i rad.
- Stjärnor per runda: 3 om högst 1 ingrepp över "par", 2 om högst 4 över, annars 1. Par = antalet ingrepp som löser uppdraget.
- Syn: sjö i SVG (himmel, vatten, botten, vass), en figur per ~enhet art som rör sig, vattnet blir grönare när algerna blommar, kurvor per art (Många / Lagom / Få), fart ×1 ×2 ×4 och paus.
- `prefers-reduced-motion`: figurerna står stilla, kurvorna går som vanligt.

## Nivå 3: Gissa först (byggd 12 nov 2026, lärarens prioritet)
- Fem experiment i slumpad ordning (`EXP` i skriptet), 14 gissningar. Eleven väljer ▲ Fler / ▬ Lika / ▼ Färre för 2–3 arter, trycker Kör, och sjön körs i 80 tidsenheter (fart ×5, ⏩ hoppar fram). Sedan visas rätt/fel per art och en förklaring av orsakskedjan.
- Klasser mot start: fler ≥ 1,25 ×, färre ≤ 0,75 ×, annars ungefär lika. **Arterna är valda för att svaret är robust** (samma klass efter 50, 80 och 110 enheter och långt från gränsen). Verifierat i `t-sjon5`-testet: Gäddorna fångas (V▼ M▲ F=), Fiskgjusen flyttar (M▼ V=), Mörten försvinner (A▼ G▼ F▼), Mer näring KA×1,8 (A▲ V▲ F▲), Mindre näring KA×0,5 (A▼ M▼ F▼). Ändras modellen måste detta köras om (`node gissa.js`-liknande sökning) innan frågorna ändras.
- Stjärnor: högst 2 fel = 3, högst 5 = 2, annars 1. Nivå 3 är sista nivån, `stars[3]`.
- Fiskgjusen som "oförändrad" när gäddorna fångas är en medveten överraskning (den äter mört i stället).

## Nivå 2 och Fri sjö (klart 12 nov 2026)
- Nivå 2 heter **Laborera i sjön** och uppdragen heter **utmaningar**. Läraren tycker att nivå 2 är bra som laboratorium; **statusorden (utdöd, för få, lagom) ska stanna** (hans ord).
- Läraren undrade om en utmaning där minus är svaret. **Modellen stöder det inte:** vid algblomning (A 3×, V 0,1×, M 2,2×) löser sig sjön på ~36 enheter av sig själv, att släppa ut vattenloppor är snabbast (~21) och att fånga mört är långsammast (~33). Bygg inte en sådan utmaning utan ny modell.
- **Fri sjö** (nivå 4, inga stjärnor, ingen introruta): samma sjö utan mål, plus reglaget *Näring i vattnet* (×0,4–×2,2, ändrar `KA`) och ↺ som återställer. Samma sak som experimenten i nivå 3, men fritt.
- **Fiskgjusen dyker:** med några sekunders mellanrum flyger den mot en fisk, plaskar vid ytan och flyger iväg med en liten fisk (`dyk()` i skriptet). Bara utseende. Ingen dykning vid `prefers-reduced-motion`.

## Tekniska regler
- `sjon/index.html` med lokala bilder i `sjon/bilder/`, inga bibliotek. localStorage `mattespel-sjon-v1` = {stars:{1,2}}.
- Inkopplingen följer "Ny sida" i `docs/plattform.md`. Kortet ligger i `no/index.html`.
- Testa med Playwright i 390 × 844, 375 × 667 och 1200 × 760 (utan scroll). Kör `node --check` på skriptet.

## Status
- [x] Modellparametrar hittade och verifierade
- [x] SVG-figurer och sjöscen (`sjon/index.html`)
- [x] Nivå 1 (kedjan, väven, kretsloppet), testad
- [x] Nivå 2 (uppdragen), botten löser alla fyra uppdrag i tre skärmstorlekar (par 1,1,1,3)
- [x] Inkopplingar: kort i `fler/index.html` (NO), `sok.js`, `sitemap.xml`, `PKEYS`, `STJ`, stjärnor och `snap` på startsidan, rad i `CLAUDE.md`
- [x] Nivå 3 (gissa först) byggd och testad i tre skärmstorlekar (375 × 667 skrollar ca 160 px, godtaget: NO får prioritera dator)
- [x] Portal i världen: hörnet Vattnet 💧 i NO-parken (lärarens val 16 nov 2026: NO fick en egen ö)
- Inte provat: pekskärm, riktig telefon, lärarens åsikt om texterna. Texterna är inte granskade av en biolog.
