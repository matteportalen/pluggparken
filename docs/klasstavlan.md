# Klasstavlan

_Det som gäller nu för `larare/` (visas som **Klasstavlan**; adressen och nycklarna heter kvar larare). Hur varje ruta byggdes, mått, funktionsnamn och ljudsyntes står i `docs/historik/klasstavlan.md` (sök där med `grep -n "ord" docs/historik/klasstavlan.md`, läs inte hela)._

## Vad det är

En interaktiv whiteboard för projektorn i klassrummet, allt i `larare/index.html`. Egen minimal sida utan `huvud.js`. Länken är en smal pillknapp direkt under ämneskorten på första sidan.

- **Ritytan** är oändlig med zoom och flytt, penslar, former, 14 färger och upp till sex lager.
- **Rutor** ovanpå: Du behöver, När du är klar, Timer, Lyckohjul, Post-it, Ljudnivå, Belöningslådan (Squishy, Burk, Safari), Par och grupper, Skrivrad, Textruta, Video.
- **Mina tavlor:** sparade tavlor som går att byta mellan, även av timern när tiden är slut.

localStorage: `pluggparken-larare-v1` (rutor, tavlor, lager, favoriter, Squishy-samling, Safari-fältbok) och `pluggparken-larare-v1-ritning`. **Nycklarna ligger inte i `PKEYS` och synkas aldrig till molnet.**

## Exit tickets (`larare/utgang.html`, lärarens önskan 24 nov 2026)
- Heter **Exit tickets** (lärarens namn) och har en egen pillknapp på första sidan, under Klasstavlan.
- Egen sida för projektorn, länkad från ⚙️ Mer i Klasstavlan och från sökningen. **En fråga i taget dyker upp, eleven svarar högt och går ut, läraren trycker 🚪 Nästa elev** (eller Enter, mellanslag, →). 🔄 Annan fråga byter frågan till samma elev, 👁 Visa svaret när det finns ett svar. Räknaren visar hur många som gått ut; när alla gått: "Alla har gått ut! 👋" och konfetti.
- Tre sorters frågor: **Matte** (nya frågor varje gång, en eller flera sorter blandas: addition och subtraktion 0–10 och över tiotalet, tiokompisar, dubbelt och hälften, talgrannar, tiotal, addition upp till 100, multiplikation och division med valda tabeller, klockan hel/halv/kvart eller femminuter med `klocka.js`), **Egna frågor** (en per rad, svaret efter ett kolon, läraren: många kan inte skriva lodstreck; kolon före frågetecknet räknas inte, så klockslag i frågan går bra; `|` fungerar fortfarande; sparade listor med namn) och **Passar alla ämnen** (25 reflektionsfrågor i fem grupper: Minnas, Förklara, Svårt och lätt, Känsla och stolthet, Framåt; granskade med läraren: borta är frågor om vem som hjälpte vem, misstag, "något du inte förstod", förvånad, och frågor om förra lektionen; "i morse" blev "innan lektionen"; läraren tyckte de första tolv var "jättebra" och ville ha fler utan att det blev urvattnat; läraren kan kryssa ur frågor eller en hel grupp med gruppens ruta, `data.borta`).
- Sparar bara lärarens val och frågelistor i `pluggparken-utgang-v1`. **Inga elevnamn och inga svar sparas.** Inte i `PKEYS`.

## Elevdata

- Namn i lyckohjulet och i Par och grupper är elevdata. De ligger bara i lärarens webbläsare och följer med 💾-filen **bara** om läraren kryssar i "Ta med namnen".
- Ritningen kan innehålla elevnamn: den sparas bara på enheten och ingår inte i 💾-filen.
- **Ljudnivån spelar aldrig in något.** Bara nivån räknas ut i webbläsaren. Mikrofonen frågas först när man trycker Starta.
- Filer som läses in granskas: bara kända rutor, begränsade längder, bilder bara som små jpg-data-adresser.

## Regler

- **Gjord för projektorn:** rutorna ligger i en yta som är 1 920 enheter bred och skalas till fönstret, så att layouten ser likadan ut överallt.
- **Rutorna ligger fast på skärmen, ritningen och textrutorna ligger i världen** och följer zoomen. De är inte låsta till varandra.
- **Inget får hamna utanför bilden:** menyer rullar inom fönstret, rutor hålls helt inom tavlan (utom textrutor).
- **Inga varningsrutor för sådant som går att ångra.** Ny lektion, mallar, byte av tavla och Sudda hela ritningen visar i stället "↩ Ångra" i nio sekunder. Fråga bara vid Ladda från fil och Grundlistan.
- **Låsta rutor och post-it med text ligger kvar** vid Ny lektion, mallar och byte av tavla.
- **Ritlås 🔓/🔒** överst bland ritknapparna (nov 2026, lärarens önskan: barnen ska inte kunna rita när läraren inte vill). Ett tryck låser: pennan, suddet, ångra och sudda allt slutar fungera (knapparna tonas ned, även Ctrl+Z). **Upplåsning kräver att man håller in knappen en sekund**, så att barnen inte råkar låsa upp. Låset sparas i webbläsaren (`pluggparken-larare-v1-ritlas`) och överlever omladdning. Zoom, flytt och rutorna (timer, post-it, textrutor) påverkas inte.
- **Verktygsfält och högerklick (dec 2026, lärarens önskan):** bantat från 19 permanenta knappar till en smal flytande kapsel med **4 knappar** (`Ritverktyg`, `Lägg till`, `Ritlås`, `Meny`) med tunna monokroma SVG-ikoner (lärarens okej för just UI-kontrollerna i Klasstavlan; elevinnehållet behåller bilder/emojis). **Ritverktygen** (`Penna`, `Sudd`, `Hand`, `Färg/tjocklek`, `Lager`, `Ångra`, `Sudda ritning`) fälls bara ut som en tillfällig remsa (`#ritbar`) vid klick på pennan eller `P`/`E`/`H`. **Högerklick på tom yta** öppnar samma meny vid muspekaren (inkl. direktval av bakgrund, ordna/fyll, Mina tavlor, presentationsläge, helskärm, ljud, fil, Exit tickets, Uppdrag med QR-kod och Tillbaka). **Högerklick på en ruta** ger snabbval för rutan (utanför textfält/contenteditable). **Zoomraden** göms vid `1 ×` och visas först när man zoomar eller flyttar tavlan.
- **Design och fönster (dec 2026):** professionell, lugn look med lokalt laddat **Inter** (ur `/fonts/fonts.css`), ljusa frostade kort med tunn neutral ram och bara en liten färgprick i rubriken i stället för tunga färgblock, samt fönsterknappar och `+ Välj saker` dolda i viloläge (visas vid hover/fokus). Mörk glasanpassning på Griffeltavla (`body.mork-tavla`). På mobil (`≤ 700 px`) ligger kapseln centrerad längst ner.
- Storlek ändras med handtaget i hörnet (+ och − togs bort: lätta att trycka på av misstag).
- Rutor snappar mot varandra och mot marginalerna. Alt slår av snappningen. En ny ruta hamnar på första lediga plats uppifrån.
- Namn och bild som läraren ändrar på en sak sparas och används nästa gång.
- **Timern** visar minuthjulet tills man trycker Start, sedan bara nedräkningen. Hjulet har fart när man kastar det, även när Windows har animationer avstängda (det är en reaktion på användarens drag, inte dekoration). Timern går att dra i hela kroppen utan att text markeras.
- **Timerns slutljud är egna** (Klockspel, Sångskål, Marimba), inte samma som övningarnas.
- **Belöningslådan** (`typ:"squishy"`): samlar **🎁 Squishy**, **🍯 Burk** och **🦁 Safari** i samma ruta med flikväxling och **fokusläge (`⛶`)** som visar bara belöningen och ljudmätaren stort över hela skärmen (`Esc` för att stänga). Gamla sparade `typ:"burk"`-rutor fungerar fortfarande. Vertikal ljudnivåmätare med dragbar tystnadsgräns ("Mjuka röster"), vinylskive-trögt tidshjul (`30 s` samt `1–40 min` med klickljud + snabbval) och **bara positiv** belöning. Squishy har **94 unika squishies** (52 vanliga, 27 sällsynta, 15 glittriga inkl. 7 guldmotiv) och en randig blind bag-påse i `larare/bilder/squishy/` (SVG kvar som reserv) som **prasslar vid hover**, öppnas med **klipp- och rivanimation längs saxraden**, samt stöder **passintervall** (`Påse varje: Hela tiden / 1–15 min`, t.ex. 40 min med 1 påse per 5 min) där tjänade påsar flyger upp till en klickbar **påshög i övre högra hörnet** med dovt pling för att öppnas på slutet (eller i förtid), **Klassens Squishy-samling**, samt **utskriftsbara färgläggningsbilder som A4-PDF** (`🖍️ Färglägg (A4)` vid vinst och `🖍️` på varje upplåst kort i samlingen, svarta konturbilder i `larare/bilder/squishy-farg/`, byggda i webbläsaren utan externa bibliotek); Burk funkar både manuellt och med tystnadstimer; Safari har två valbara miljöer (**🦁 Savann** och **🌿 Regnskog**, växlas direkt i scenen eller i `⚙️`) med **48 unika pappersklippsdjur** (24 på savannen + 24 i regnskogen) som smyger fram vid tystnad, blir skygga vid prat, fotas med kameraklick och sparas i **Klassens fältbok** (`S.safari`, uppdelad i Savannen och Regnskogen). Både samlingen och fältboken överlever **Ny lektion**.
- **Safari i fokusläge:** savannen fyller den tillgängliga skärmytan, med ljudmätaren ovanpå scenen och kompakta reglage nedanför. Tidshjulet (`30 s – 40 min`) styr hela **safaripasset**, medan en **vandrande sol** rör sig i en båge från vänster till höger (och blir varm kvällssol mot slutet av passet). Djur dyker upp löpande under passet (standard var 2:a minut, valbart `30 s – 5 min` i `⚙️`) från sex gömställen (vänster buske, höger klippa, mittengräs, hängande under akaciagrenen, gående på grenen eller ner från himlen). Blir det stökigt spritter det aktuella djuret tillbaka medan passklockan pausar. Använder utklippta pappersklippsbilder i `larare/bilder/safari/`.
- **Ljudnivån** räknar bara röstljud (250–3400 Hz) över rummets egen tystnad, med **knäppfilter** (45:e percentilen över 18 bildrutor, ~300 ms, och mjukare attack) så korta knäpp/tappade pennor filtreras bort, samt 15:e percentilen som tystnadsgolv. Har fyra lägen med färg på hela rutan plus ikon och ord. Reglagen Gräns och Känslighet ligger framme på rutan. Delar mätmotor (`MAT`) med Hemlig Squishy.
- **Par och grupper:** namnen skrivs på en rad (mellanslag, komma eller radbrytning; understreck i tvåordsnamn). Byter man läge slumpas det om direkt.
- Videorutan bäddar in via `youtube-nocookie.com`. YouTubes sökning går inte att bädda in.
- Designen: frostat glas, runda hörn, diskreta skuggor, lokalt laddat `Inter` och tunna monokroma SVG-ikoner i verktygsfält/fönsterknappar.

## Fällor i koden

- **Testa alltid att pennan ritar efter ändringar i `larare/index.html`.** En ny funktion med samma namn som en befintlig (`storlek`, `fyll`) har slagit ut ritandet förut. Kontrollera att namnet är ledigt.
- **Skriv aldrig `//`-kommentarer i de långa ihopklistrade kodraderna.** Använd `/* */`. En sådan kommentar stängde av resten av raden, och `node --check` såg inget fel.
- Fältet `ly` på ett streck är lagret. Använd inte korta fältnamn som redan finns.
- Webbläsaren pausar ljudsystemet tills man trycker någonstans. Mätaren försöker återuppta det och säger till annars.

## Inte testat

Riktig projektor, pekskärm och iPad, pekpenna med tryck, riktig mikrofon i klassrum (siffrorna för golv och känslighet är rimliga gissningar som ska finjusteras), mycket gamla Chromebooks med tunga penslar. Ljuden är verifierade tekniskt, inte avlyssnade.

## Väntar

- Rutor som följer med i världen, flera sidor.
- Att tavlan rätar upp en ritad linje eller cirkel av sig själv.
- Par och grupper: undvik samma par som förra gången, bestämda par.
- Att en tavla startar sin egen timer, och att en dold ruta visas när timern är slut.
- Fler rutor (schema, dagens datum), spara tavlan som bild.
