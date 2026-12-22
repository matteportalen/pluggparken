# Arbete i Glödväktaren

Läs `KVALITET.md` före ändringar i spelet. Dokumentet samlar lärarens tidigare rättningar och gäller även nya kapitel. Håll rumsgraf, ledtrådar, lokal artwork och sparformat dokumenterade i `../../docs/spel.md` och bildmanifesten.

Bevara riddaren, verkliga portalpositioner och tidigare kampanjer. Provspela ändrade resvägar och pussel med riktiga inmatningar, även mobil; kontrollera fel svar och återupptagning. Förklara skillnaden mellan push och lyckad Pages-publicering i leveransen.

Touchstyrningen är lokal i `mobilkontroller.js`: separata pointer-ID:n, glidning över vänster/höger, hopp till höger och inga dubbla syntetiska klick. Rensa pekinmatning vid paus/resväxling. Behåll fysikens befintliga hoppbuffert och coyote time i gemensamma plattformsmotorn; ändra inte andra spel för lokal kontrollayout. Situationsetiketter ska följa samma avstånd/höjd som verklig interaktion, även i Djupen. Landskapshöjden räknar bort verklig sidtopprad och safe-area.

**Pekknapparna får aldrig ligga över Canvas.** Hela spelbilden och alla kontroller ska rymmas samtidigt i dynamisk viewport:

- Stående: egen kontrollremsa under Canvas.
- Liggande: knapparna i sidofälten till vänster och höger, så att Canvas behåller full höjd och vägen framför riddaren syns. Ingen undre remsa.

Knapparna är kompakta men minst 44 px, utan breda hoppplattor. Dölj den vanliga kontrollgruppen under mattestrid och använd stridens egna svarsval. Prova rotation, in- och utgång ur strid och klockstadens motattack när layouten ändras.

Långtryck på spelknappar får aldrig markera etiketter eller öppna native meny. Sätt även WebKit-prefix och regler på knappens barn (text/SVG), och blockera selectstart/contextmenu/dragstart avgränsat till knappar. Bevara inmatningsfält och pekstyrning.
