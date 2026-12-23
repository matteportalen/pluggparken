# Sjön (ekosystemet, NO)

Världen byggdes om i december 2026: en levande sjö i 3D i stället för kort och rutor. Modellen är oförändrad. Nyckel `mattespel-sjon-v1` = {stars:{1,2,3}}.

## Filer
`index.html` (skal), `sjon.js` (delar), `modell.js` (ekosystemet och alla uppdrag, går att köra i Node), `varld.js` (vattnet och djuren), `sjon.css`. Bygger på `labb.css`, `labb.js` och `labb3d.js` i roten.

## Beslut
- **Figurerna är lärarens godkända rasterbilder** i `sjon/bilder/` (mörka konturer, rena färgfält). De böjs och simmar i `varld.js`, men ritas aldrig om utan att fråga.
- **Statusorden (utdöd, för få, lagom, för många) ska stanna** (lärarens ord). Nivå 2 heter Laborera i sjön.
- Det som syns följer modellen: blir en art färre simmar någon som äter den fram och tar den. Finns ingen som äter den dör den av svält och sjunker.
- Vattnet blir grönt och mörkare när algerna är för många.

## Delar
1. **Vem äter vem?** Eleven trycker på djuren i sjön: hitta sex pilar, följ energin från solen till fiskgjusen, och vad som händer med en död fisk. Varje fel har en egen förklaring (`NEJ`). Går även att göra med knappar.
2. **Laborera i sjön:** fyra uppdrag (`UPPDRAG`). Klart när alla fem arter är mellan 0,5 och 1,8 × jämvikt i 15 tidsenheter. På första försöket = högst ett ingrepp över par.
3. **Gissa först:** fem experiment (`EXP`). Fler ≥ 1,25 ×, färre ≤ 0,75 ×. Arterna är valda för att svaret är samma efter 50, 80 och 110 enheter.
4. **Fri sjö:** inga stjärnor, reglage för näring.

Bygg ingen utmaning där minus är svaret: modellen löser algblomning av sig själv.
Testa med `node skript/test-sjon.cjs` (`modell` räknar om uppdrag och facit).

## Modellen (färdig och verifierad, byt inte utan ny sökning)
Funna med slumpsökning (konstruerade kring en vald jämvikt, sedan testade: stabil, tål −70 % och +100 % av varje art, kaskad utan gädda och utan fiskgjuse, minst 25 tidsenheter innan gäddan svälter när mörten saknas). Trängsel (kvadratisk dödlighet) behövdes för att sjön ska tåla ingrepp; `iA`/`iV` är en äggbank för alger och vattenloppor (de kan inte dö ut helt). Mört, gädda och fiskgjuse dör ut under 3 % av jämvikten.

`deriv`: A' = rA·A·(1−A/KA) − sAV·V·A/(kAV+A) − sAM·M·A/(kAM+A) + iA; V' = eAV·fAV − fVM − dV·V − qV·V² + iV; M' = eAM·fAM + eVM·fVM − fMG − fMF − dM·M − qM·M²; G' = eMG·fMG − fGF − dG·G − qG·G²; F' = eMF·fMF + eGF·fGF − dF·F − qF·F². Matning typ II: f = s·rovdjur·byte/(k+byte). RK4, h = 0,05.

Parametrar: `{"rA":0.5126,"KA":22.13,"sAV":0.7755,"kAV":3.938,"eAV":0.6861,"sAM":0.4488,"kAM":2.766,"eAM":0.3991,"sVM":0.3637,"kVM":3.685,"eVM":0.4256,"dV":0.1246,"qV":0.04177,"sMG":1.366,"kMG":3.129,"eMG":0.3264,"dM":0.03954,"qM":0.02698,"sMF":0.8063,"kMF":2.581,"eMF":0.5616,"sGF":1.427,"kGF":1.674,"eGF":0.2791,"dG":0.03021,"qG":0.1043,"dF":0.1154,"qF":1.052,"iA":0.01,"iV":0.01}`
Jämvikt (A,V,M,G,F): `[9.428,3.891,1.89,0.3745,0.1416]`

Provat med bot (tid till klart, alla 0,5–1,8 × jämvikt i 15 enheter): uppdrag 1 (gädda borta efter 60 enheter: V nästan borta, M 2×, A 1,9×) löses med 1 gädda på ~43 enheter; uppdrag 2 (fiskgjuse borta) 1 fiskgjuse ~34; uppdrag 3 (mört 0) 1 mört direkt ~16, utan åtgärd dör gäddor och fiskgjusar; uppdrag 4 (bara A och V) mört, gädda, fiskgjuse i ordning ~130–140. Par: 1, 1, 1, 3.

## Inte provat
Riktig iPad och Chromebook. Texterna är inte granskade av en biolog.
