# Vattnets kretslopp (NO, från åk 1)

Ombyggd i 3D i december 2026. Nyckel `mattespel-vattenkretslopp-v1` = {stars:{1,2,3}}. Gamla stjärnor för nivå 3 (Gissa först) räknas nu till Gräv en brunn.

## Filer
`index.html` (skal), `kretslopp.js` (delar och uppdrag), `vader.js` (väder och grundvatten utan grafik), `land.js` (landskapet i 3D), `kretslopp.css`. Bygger på `labb.css`, `labb.js` och `labb3d.js` i roten.

## Delar
1. **Följ droppen:** eleven väljer vad som händer med droppen på varje plats (`PL`). Fyra resor (`RES`): ett varv, till brunnen, som snö, genom ett träd. `kort` = kortaste vägen, högst ett steg till räknas som första försöket. För de yngsta: ikon, kort text och 🔊.
2. **Styr vädret:** fem uppdrag (`VAD`) med sol, vind och värme. Eleven ställer in och kör 20 dagar.
3. **Gräv en brunn:** fyra uppdrag (`BRU`) i genomskärningen: nå vattnet, klara torr sommar, undvika läckande tank, pumpa lagom.
4. **Fritt landskap:** inga stjärnor.

## Modellen
- Luften är 32 rutor från havet till berget. Avdunstning efter sol och värme, vinden flyttar luften, och det regnar när luften håller mer än den rymmer. Kall luft rymmer mindre, därför regnar det på bergssidan mot havet. Allt vatten bevaras (summan är alltid 100, testat).
- 2,2 grader kallare per ruta uppåt är överdrivet, för att det låga berget ska få snö. Luft som blåser ut till höger kommer in från havet igen. Båda sakerna står på sidan.
- Grundvattnet i del 3 är en egen modell i framkanten: det rinner mot havet, fylls på av regn och sänks av pumpning. En ruta är tre meter.
- Ändra inte siffrorna i `vader.js`, `VAD` eller `BRU` utan `node skript/test-vattenkretslopp.cjs modell`.

## Inte provat
Riktig iPad och Chromebook. Texterna är inte granskade av en ämneskunnig.
