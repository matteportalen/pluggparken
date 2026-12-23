# Gemensam design

_Bildstil, kortbilder, instruktionsfilmer, djuret, mynt och Garderoben. Grundreglerna (färger, knappar, uppläsning) står i `CLAUDE.md`. Detaljer: sök i `docs/historik/design.md`._

## Bilder

- **Föremål i uppgifter** (nov 2026): tydlig mörk kontur, enkla former, rena färgfält. Ingen penseltextur, gulaktig sagobokspalett, stora blanka maskotögon eller pynt; läraren avvisade akvarell- och gouachestilen. Biblioteket ligger i `bilder/illustrationer/` (promptar i `PROMPTS.md`), bildvalet i `illustrationer.js` och måtten i `illustrationer.css`.
- Vissa övningar och spel har en egen godkänd bildstil (Affären, Sagobyggaren, Monsterfabriken, Var är katten?, Diagramverkstan, Sjön). Behåll den när du ändrar där.
- **Övningskortens bild visar hur övningen ser ut**, aldrig en generisk emoji eller ikon. Räkneövningar och verktyg har en ritad SVG-miniatyr. Spel och kartor har en liten riktig skärmbild (192 × 192, i `spel/bilder/kort/` och `ovriga/bilder/kort/`), som tas om när utseendet ändras.
- Rymdlabbet och Specialare är medvetet mörka och filmiska. Övriga sidor följer den ljusa stilen.

## Sifferknappsatsen

Tre kolumner, 1 2 3 överst och **⌫ 0 OK** längst ner. Extra knappar ("Ingen rest", ",") ligger på en egen rad eller på OK-platsen. Undantag: Hundrarutans kompakta mobilläge och Skattjaktens liggande mobil har sex kolumner. Knappsatsen ska synas utan att man skrollar; mät i 375 × 667 och 1200 × 760 efter layoutändringar.

## Instruktionsfilmer (🎬 Se hur man gör)

- Mallen är filmen i `delaupp/index.html`. Motorn är `film.js` (`MPFilm.make`); skriv bara scenerna i övningen.
- Animerad scen på 360 × 560, **ingen röst**, korta undertexter med 🔊, ljudeffekter ur `ljud.js`, ⏮ ⏸ ⏭ och en slutscen med en knapp som startar övningen. Elevens djur är med bara i övningar för de yngsta.
- Spelas bara när man trycker, aldrig automatiskt.
- Knappen (`.filmpill` i `.filmrow`) är liten och ser likadan ut överallt, på en egen rad ovanför rubriken till höger. Samma knapp används när den öppnar en genomgång i stället för en film.

## Mitt djur

Figuren heter "Mitt djur"; ugglan är förvald men bara ett av djuren. Alla djur ritas med samma mall (`owlSVG` i `djur.js`) så att kläderna passar alla. Grodhoppet visar alltid grodan.

## Stjärnor, mynt och Garderoben

- **⭐ Stjärnor** visar vad man kan, samlas för alltid och ger titlar. **🪙 Mynt** tjänas och spenderas: 20 per ny stjärna, 6 per avklarad runda, 10 extra för dagens första (`MPMynt` i `huvud.js`).
- Köpta saker behålls för alltid. Låsta saker syns i färg med pris, köp kräver två tryck.
- **Säsonger:** jul, Alla hjärtans dag, sportlov, påsk, midsommar, sommarlov och Halloween. Flera kan pågå samtidigt (`sasongerNu()`). Nya djur och kläder ritas både i `djur.js` (2D) och `mittrum/figur.js` (3D).
- **Säsongssaker** (`s:"jul"` osv. i `djur.js` och `rum.js`) går bara att köpa under säsongen, som räknas ut i `djur.js`. Prova med `?sasong=jul` i adressen, `?sasong=av` tar bort.
