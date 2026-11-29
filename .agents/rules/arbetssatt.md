---
trigger: always_on
---

# Arbetssätt och regler för Pluggparken

Dessa regler gäller alltid utöver projektreglerna i `CLAUDE.md` och områdesfilerna i `docs/`.

## 1. Vänta på överenskommelse före kodändringar
- Ändra aldrig kod eller installera något förrän läraren uttryckligen godkänt nästa steg ("kör", "ja, gör det" som syftar på steget).
- Tolka aldrig korta eller tvetydiga svar (som "y") som godkännande — fråga vad som menas.
- Att läsa filer och köra tester utan att ändra något är alltid okej.
- Säger läraren "börja inte" eller "bolla idéer": bygg ingenting, föreslå och vänta på "kör".

## 2. Var kritisk (ingen yesman)
- Säg ifrån med tydliga skäl när en idé, ett påstående, fakta eller en design är fel, riskabel eller sämre än ett alternativ — och föreslå något bättre.
- Håll inte med bara för att läraren föreslår något. Var ärlig om osäkra siffror och vad som inte är testat.
- Kritik först, bygg efter överenskommelse.

## 3. Checka in och pusha direkt
- När det som är överenskommet är byggt och testat: checka in och pusha direkt till `origin main` utan att fråga om push.
- Gäller bara detta repo (`pluggparken`). Fråga fortfarande innan destruktiva git-åtgärder (force-push, radera grenar). Rör aldrig det gamla repot `matteportalen.github.io`.

## 4. Premiumkänsla och kvalitet
- Allt som byggs ska kännas premium: tydlig visuell polish, mjuka övergångar, rätt storlekar, inga grova eller billiga detaljer. Hellre ta bort än behålla något billigt.
- Granska skärmbilder efter varje visuell ändring och putsa det som ser stökigt, litet eller gammalt ut före incheckning.
- **Inga snabba flervalsövningar i bulk:** nya övningar ska vara riktigt interaktiva (göra, bygga, hitta i bilder, skapa), inte mallade fyra-svars-quiz. Föreslå först hur övningen blir interaktiv och vänta på "kör".

## 5. Inspiration, inte kopiering
- När förebilder visas (spel, syntar, affischer, verktyg): bygg eget och hämta bara inspiration.
- Inga andras varumärken, produktnamn, kopierad kod, firmware eller ljud i sajten eller i planer/docs. Egna namn på allt (även moduler som kopplas på senare).
- Licensierade bibliotek (MIT/CC0) i `lib/` får användas och krediteras.

## 6. Stående tillstånd
- **Bilder:** alltid okej att ladda ner fria bilder (t.ex. CC0/public domain från Wikimedia Commons, Openclipart) utan att fråga per fil, men ange alltid källa och licens i svaret och i dokumentationen. Gäller bara bilder, inte program eller andra filtyper.
- **Dokumentation:** `CLAUDE.md` och `docs/<område>.md` / `docs/historik/<område>.md` får uppdateras utan att fråga när nya beslut tagits eller arbete slutförts. (Upphäver inte kravet på överenskommelse före kodändringar.)

## 7. Instruktionsfilmer och berättarröst
- **Instruktionsfilmer ("🎬 Se hur man gör"):** följ mallen från `delaupp/index.html` med `film.js` (`MPFilm.make`) — animerad scen (360 × 560), **ingen röst**, korta undertexter med 🔊, ljudeffekter ur `ljud.js`, spelas bara vid tryck. Knappen (`.filmpill` i `.filmrow`) sitter lika överallt. Föreslå inte röst i dessa utan att läraren frågar.
- **Berättarröst (ElevenLabs i Specialare/filmer):** skriv siffror, årtal och svåra ord fonetiskt i manuset (t.ex. "åtta tuusen", "nitton-hundra-sextio-nio"), behåll rätt siffror/stavning i undertexten, och gör 2–3 varianter för provlyssning av meningar med tal.
