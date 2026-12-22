# Människokroppen i 3D

_Det som gäller nu för `anatomi/`: modellen, lagren, infokortet och resorna. Hur det byggdes, Blender-stegen och röstfilernas längder står i `docs/historik/kroppen.md` (sök där med `grep -n "ord" docs/historik/kroppen.md`, läs inte hela)._

## Var ligger vad

| Fil | Innehåll |
| --- | --- |
| `anatomi/index.html` | Sidan: three.js ur `lib/three/`, lagerknappar, områdesknappar, infokort med ledlinje. Eget enkelt sidhuvud, ingen `huvud.js`. |
| `anatomi/modell/*.glb`, `grupper.json` | Modellen per lager (hud, skelett, muskler, organ, organ2, karl, ven, nerver), ca 60 grupper. |
| `anatomi/ytor.js` | Ytorna (`YtaMat`): fibrer, senor, ben, organ, hår, ögon, blodflöde och djupskuggor, allt i shadern. `typFor()` väljer yta per del. |
| `skript/anatomi/ytor.py` | Lagar modellerna och räknar ut djupskuggor, fiberriktning och senor (se nedan). |
| `anatomi/resa.js` | Motorn för resorna (`STORIES`). Matens resa ligger här, vägen i `modell/vag.json`. |
| `anatomi/syre.js`, `anatomi/nerv.js` | Syrets resa, Hjärnan och nerverna. |
| `skript/anatomi/` | Blender-skripten som gör modellen (`spec.py`, `exp2b.py` m.fl.). Källan Z-Anatomy.zip ligger inte i repot. |
| `manus/matensresa-manus.txt`, `syretsresa-`, `nervresan-` | Rösttexterna. Röstfiler i `ljud/matensresa/`, `ljud/syretsresa/`, `ljud/nervresan/`. |

Inga stjärnor, inget sparas (utom `pluggparken-anatomi-open` för mobilmenyn och resornas fart och röst). Kortet ligger i `no/index.html`.

## Regler

- **Modellen är Z-Anatomy (CC BY-SA 4.0), byggd på BodyParts3D.** Filerna i `anatomi/modell/` måste förbli CC BY-SA och källan stå längst ner på sidan.
- **Njurarna i Z-Anatomy har NC-licens och får inte användas.** Njurar och urinledare ritas i kod.
- **Starkt förenklad för skolan** (lärarens beslut): ca 60 grupper i stället för tusentals delar.
- **Utelämnat med flit:** könsorgan och könsområdet (därför ett litet hål i ljumsken; ett hål är bättre än en klump), stora nätet, små ansiktsmuskler, inre örat.
- **Texterna är skrivna av mig och inte granskade av någon med medicinsk kunskap.** Säg det när texter läggs till eller ändras.
- **Mörk, modern medicinsk glas-stil (uppgraderad 10 dec 2026):** mörk nattblå bakgrund, frostade glaskapslar (`Inter`), egen PMREM studio-IBL med vävnadsanpassade PBR-material (`ACESFilmicToneMapping`). Sidan laddar inte `tema.js`.
- **Verklighetstrogna ytor (22 dec 2026, lärarens önskan: samma stil som Zooma in och 3D-resan).** Inga bildtexturer: allt räknas ut ur en liten 3D-brusbild. Djupskuggor ligger per punkt i `.glb`-filerna (`_ao`, `_aom`), delade per lager, så att skuggan från ett lager försvinner när lagret släcks. I resorna och röntgenläget är de svagare.
- **Pulsådrorna** har en ljusvåg från hjärtat i takt med pulsreglaget, venerna strömmar jämnt, nerverna har små signaler. Stilla vid `prefers-reduced-motion` eller paus.
- **Ljuset följer kameran** (`rigg`), så att ryggen är lika tydlig som framsidan. Hackar det sänks upplösningen av sig själv (`anpassaSkarpa`).
- **Göra om modellerna:** `ytor.py` ska läsa de *gamla* filerna (`git show 55cefa19:anatomi/modell/<lager>.glb`), aldrig sina egna. Höj sedan `?v=` vid `gl.load`.
- **Levande kropp:** mjukt bultande hjärta (dubbel-puls) och lugn andning i lungorna (pausas vid `prefers-reduced-motion` eller med reglaget). Pulsreglage **Vila ↔ Springa (55–165 bpm)** med snabbval (Sova, Vila, Springa) och live-visning av slag/min och andetag/min.
- **Sök & hoppa direkt (`/`):** sök bland alla ca 60 kroppsdelar; klick tänder lagret automatiskt, flyger kameran dit och öppnar infokortet.
- **Infokortet** hamnar bredvid kroppen med ledlinje och har **🔊 Läs upp** (svensk röst, bara vid tryck), **🩻 Isolera** (röntgen-läge som tonar ner resten av kroppen till svag genomskinlig skugga) och **🔍 Gå nära**.
- **Genomskärning (skiktröntgen):** realtidsskärning med `THREE.Plane` (Uppifrån eller Framifrån) + skjutreglage.
- **🎯 Hitta i kroppen:** interaktiv 3D-utmaning (Lätt 12 delar eller Alla 24 delar, 8 uppdrag per runda) med 🔊-uppläsning, grön bekräftelse, mjukt pling och smarta 3D-riktningsledtrådar beräknade ur modellens verkliga koordinater.
- **Startbilden:** allt på utom Huden och Musklerna. Musklerna är alltid täta (man stänger av det som är i vägen). Huden blir nästan genomskinlig när ett inre lager är på och markeras inte vid tryck.
- **Blodkärl som i läroböcker:** pulsådror röda och vener blå, men lungartärerna blå och lungvenerna röda.
- **Infokortet** hamnar bredvid kroppen på den sida delen ligger, 40 px utanför kroppens kant, med en lysande ledlinje från punkten man tryckte på.
- **På mobil** ligger lagren bakom knappen "Lager" som viks upp, områdesraden ligger alltid längst ner, och resorna under knappen "Resor".
- **Webbläsaren cachar modellfilerna:** byt filnamn eller lägg `?v=` när en `.glb` ändras.
- **Nya kort läggs bara i de nya ämnessidorna** (`fler/`, `matte/`, `svenska/`, `so/`, `extra/`), aldrig i `ovriga/index.html`.

## Resorna

- Tre resor i menyn Resor: **Matens resa**, **Syrets resa**, **Hjärnan och nerverna** (åk 4–6). De har djuplänkar: `anatomi/#resa-mat`, `#resa-syre`, `#resa-nerv`. Dessutom ligger filmen **Cell & atomer** (Zooma in: hand, cell, DNA och kvark) som en fjärde rad i Resor-menyn; den laddar `svarthal.js` och `zoominfilm.js` först vid klick och pausar 3D-loopen medan den är öppen, med en knapp på slutskärmen vidare till `ovriga/rymdlabbet/#film-zoom`.
- **Rösten spelar läraren in själv** i ElevenLabs (Tommy Thunström). Jag skriver manuset; filerna paras ihop efter ordning och längd.
- **Stegens längd (`dur`) sätts efter röstfilerna**, så att rörelsen pågår medan rösten pratar. Bygg inte filmen klar före filerna finns.
- **Byts en röstfil: höj `VER` i `resa.js`** och `?v=` på importen i `index.html`.
- Saknas en röstfil visas bara texten (404 i konsolen är då väntat). Resan väntar in rösten.
- Vägarna är ritade ur modellens egna mittlinjer.
- **Alla tre resorna går in i kroppen.** Varje steg börjar på utsidan (så att man ser var man är), kameran dyker in och kommer ut igen i slutet. Ändtarmen visas bara utifrån. Medan man är inne kan man dra för att titta runt.
- Insidorna ritas direkt i webbläsaren: `inuti.js` är motorn (material, former, övergång, etiketter), `inuti-mat.js`, `inuti-syre.js` och `inuti-nerv.js` har en funktion per värld. `inne:[[värld, från, till]]` på steget i `resa.js`/`syre.js`/`nerv.js` styr när. Allt i en värld räknas ur tiden `t`, så att paus, reglage och fart fungerar; lägg inget som minns förra bilden.
- `ytor.js` måste importeras med samma `?v=` i `index.html` och `inuti.js`, annars laddas den två gånger.
- **Hjärnan och nerverna inifrån:** nervändar i huden, nerven med myelin (signalen hoppar mellan mellanrummen), synapsen i ryggmärgen, nervändarna på muskeln, nervnätet, hjärnbarkens veck, lillhjärnans nervceller. Hjärnstammen visas bara utifrån. Signalen är alltid guldgul; nervcellernas blå, lila och rosa är valda för tydlighet.
- Färger: syre ljusblått, kväve grått, koldioxid lila, blod klarrött med syre och mörkrött utan. Insidorna är förenklade och storlekarna inte skalenliga.
- Börja med helheten: kameran visar kroppen först och zoomar in när det behövs (läraren: för inzoomat i början).
- Fart och röst av/på delas med filmerna (`pluggparken-resa-fart`, `pluggparken-resa-rost`).
- Hjärnan är en enda del i modellen: hjärnbarken, lillhjärnan och hjärnstammen visas som glödande områden på ungefärliga platser.

## Inte testat

Resornas insidor på skolans iPads och Chromebooks (farten är bara mätt på lärarens M1). Riktig telefon och pekskärm (dubbeltryck med finger, hur mobilmenyns animation känns), rösterna är inte avlyssnade av mig, ingen medicinsk granskning.

## Borttaget med flit (bygg inte igen)

Sinnena och Tänderna som frågeövningar. Den vita, kliniska designen. Genomskinliga muskler. Försöken att täcka hålet i ljumsken.

## Väntar

- Tänderna som interaktiv 3D-modell inne i Människokroppen (hur en tand är byggd, hål, borstning).
- Finare ansikte (munnen är enkel, frisyren lite kantig). Modellen är en man; ingen kvinnokropp finns.
- Genomskinlighetsreglage.
