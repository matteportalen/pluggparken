# Lasta båten (NO)

Ersatte *Flyta eller sjunka* i december 2026 (läraren ville ta bort den gamla om det inte fanns en stark idé). Mappen heter fortfarande `flytasjunka/` och nyckeln `mattespel-flytasjunka-v1` = {stars:{1,2,3}}.

## Filer
`index.html` (skal), `lasta.js` (delar och uppdrag), `flyt.js` (fysik utan grafik), `modell.js` (skrov, lådor, material), `lasta.css`. Gemensamt för NO-labben: `labb.css`, `labb.js`, `labb3d.js` i roten (se `delade-moduler.md`).

## Delar
1. **Gröp ur blocket** (dm och kg): få järn att flyta, halvt under ytan, gissa isbergets vattenlinje, bära kulor, sjö mot Döda havet (1,24).
2. **Lasta fartyget** (m och ton): sex uppdrag i `LAST`, var och en med en kontrollerad lösning (`los`). Fartyget får luta högst 2,2° åt sidan och 0,95° i längdled innan det kastar loss.
3. **Bygg skrovet**: fyra uppdrag i `SKR`. Stål = plåtyta · 0,13 ton.

Tre fel visar en lösning och uppdraget kommer tillbaka sist. Stjärnor: alla utom högst ett på första försöket = 3, hälften = 2.

## Fysiken
- Arkimedes på ett rutnät av pelare: varje pelare lyfts av vattnet den tränger undan, och krafter och vridmoment räknas i tre rörelser (upp och ner, åt sidan, i längdled). Rinner vatten över kanten räknas det med, och fartyget kan sjunka eller välta.
- Ändra aldrig vikter, vågor (`VAG2`, `vag`) eller tyngdpunkt (`SK.ty`) utan `node skript/test-lastabaten.cjs fysik`. Testet visar både att lösningen håller och att startläget eller fel stapling inte gör det.
- Ligger tyngdpunkten för högt puttas fartyget lite extra i vågorna, så att det välter inom rimlig tid även när datorn är långsam.

## Inte provat
Riktig iPad och Chromebook. Texterna är inte granskade av en fysiker.
