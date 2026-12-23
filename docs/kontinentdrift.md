# Kontinentaldrift (NO)

Ombyggd från grunden i december 2026 (läraren: den gamla var "totalt katastrof"). `kontinentdrift/`: `index.html` (skal), `drift.css`, `drift.js` (delarna), `glob.js` (globen), `data/`. Test: `node skript/test-kontinentdrift.cjs`.

## Delarna
1. **Tidsresan** (inga stjärnor): dra i tiden 500 miljoner år bakåt, spela upp, följ Sverige eller en egen plats på land, visa plattgränser. **▶ Berätta** läser upp resan från 250 miljoner år sedan.
2. **Uppdrag** (stjärnor under nyckel `2`, samma som gamla Bevisen): sex uppdrag som löses på globen. Efter tre fel visas facit, och missade uppdrag kommer tillbaka sist. 5–6 rätt på första försöket ger tre stjärnor.
3. **Pussla Pangaea** (nyckel `3`): dra sex kontinenter till Afrika, som står still. Snäpper när biten är inom 9° och 26° vridning. Fossil och bergskedja kan visas som spår (kostar inget). Högst en hjälp ger tre stjärnor.

## Data
- Rörelserna är **forskarnas plattmodell, Merdith m.fl. 2021** (CC BY 4.0, doi 10.5281/zenodo.10346399), inte handpassade. `skript/bygg-kontinentdrift.py` räknar fram allt i `data/`: vilken bit varje plats hör till, varje bits vridning var femte miljon år och plattgränserna var tionde. **Ändra aldrig lägen för hand.** Höj `V` i `start()` och `?v=` när data byts.
- Kartans färger är dagens (Solar System Scope, CC BY 4.0). Isen på Antarktis och Grönland tonas bort före ungefär 30 miljoner år sedan. Det turkosa är grunt hav av i dag, inte dåtidens kustlinje. Sidan säger att färgerna är dagens och att det blir osäkrare längre bak.
- Farten i uppdraget om Atlanten räknas ur modellen.
- Kända förenklingar: bitarna är stela, så mellanrum och överlapp syns i bergskedjor. Texterna är inte granskade av en geolog.

## Rösten
- **Malin** (`zyfJspwEDo0sxPeFmtsn`), **inte Paul Axel** (läraren: för trött). Manus `manus/kontinentdrift-manus.txt` (godkänt av läraren), filer `ljud/kontinentdrift/s0-1 … s6-2.mp3`. Byts en fil: höj `BER_V` i `drift.js`.
- Startar bara vid tryck. Rör eleven tiden slutar berättelsen. Med ljudet av går den på timer med undertexten.
- Framtiden spolas inte fram på globen, det vore gissade rörelser. Den visas med pilar, och rösten säger att forskarna gissar olika.
