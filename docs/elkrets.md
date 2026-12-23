# Elkretsen (NO)

Byggdes om i december 2026: riktiga delar på en kopplingsplatta i 3D i stället för symboler på en ritbräda. Nyckel `mattespel-elkrets-v1` = {stars:{1,3,4}}. Nivå 2 ger inga stjärnor.

## Filer
`index.html` (skal), `elkrets.js` (delar och styrning), `krets.js` (simulator och uppdrag, går att köra i Node), `bord.js` (plattan, delarna och schemat), `elkrets.css`. Bygger på `labb.css`, `labb.js` och `labb3d.js` i roten.

## Beslut
- **Riktiga delar först, symboler som läge.** Knappen "Visa som schema" ritar samma krets med symboler. Nivå 4 går åt andra hållet: läs ett schema och bygg det.
- Strömmen visas som gula punkter från plus till minus. Punkternas fart följer strömmen, men är inte elektronernas fart.
- Sladdar dras från knapp till knapp. Andra delar läggs med ett tryck. Tryck på brytaren öppnar och stänger, tryck på batteriet vänder det, och tryck med Lampa på en lampa skruvar ur eller i den.
- Använder eleven tips i nivå 1 kommer uppdraget tillbaka sist.

## Modellen
- 7 × 5 knutpunkter. Varje *kant* rymmer en del: sladd och stängd brytare 0,02 Ω, batteri 3 V med 0,2 Ω inre resistans, lampa 10 Ω, motstånd 20 Ω, motor 12 Ω. Nodanalys med Gauss.
- Lampans styrka = effekt / 0,9 W, högst 1. Mer än 3 A ur batteriet = kortslutning. Motorn vänder när strömmen vänder.
- **Förenklat:** lampans resistans ändras inte med värmen, motorn har ingen startström.
- Facit i Gissa först räknas ur simuleringen (`sant`).
- Nivå 4 jämför hur kretsarna *fungerar* för varje läge på brytarna (`signatur`), så eleven får placera delarna fritt. Därför godkänns en brytare på båda sidor om lampan.

Testa med `node skript/test-elkrets.cjs`.

## Inte provat
Riktig iPad och Chromebook. Texterna är inte granskade av en fysiklärare.
