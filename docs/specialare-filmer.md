# Specialare och filmerna

_Det som gäller nu för Specialare (minilektioner, quiz, prova själv) och alla filmer med röst. Vad varje film innehåller scen för scen, alla uttalsfynd och hur bilderna hämtades står i `docs/historik/specialare-filmer.md` (sök där med `grep -n "ord" docs/historik/specialare-filmer.md`, läs inte hela)._

## Var ligger vad

| Fil | Innehåll |
| --- | --- |
| `specialare/index.html` + `hem.css` | Startsidan: en ny film varje dag i stora rutan (`HJALTAR`, varannan i 3D), sedan Mysteriet, rader per ämne (`RADER`) och sök. 3D-filmerna (`TREDE`) har en egen knapp men ingen egen rad, eftersom samma film annars syns tre gånger; en rad först vid sex–åtta filmer. `#v/<id>` är filmens ruta (film, bildspel, quiz, prova själv), `#l/<id>` bildspelet från ledtrådarna. Test: `node skript/test-specialare.cjs`. |
| `specialare/omslag/`, `omslag.js` | Omslagen, 800 × 450. Skapas av `skript/specialare-omslag.py` som ger alla samma ljus och färgstyrka. Bilder ur de äldre 2D-filmerna duger inte som omslag, använd ett starkt foto. |
| `specialare/lektioner.js` | `LEKTIONER`: varje bild `[emoji, rubrik, text]`, fälten `film`, `grej`, `lank`. Nya lektioner läggs **sist**. |
| `specialare/bilder.js` | `BILDER[lektion][n]` = fil, källa, licens. Bilderna i `specialare/bilder/<lektion>-<n>.jpg`. |
| `specialare/ledtradar.js` | Tre ledtrådar per lektion, från svår till lätt. |
| `specialare/myter.js` | `MYTER[lektion]`: "Många tror att …" i filmens ruta, en till tre per film. Bara sådant som många verkligen tror fel om, kontrollerat mot en källa, och inte sådant som filmen redan reder ut (därför har Pirater och Bermudatriangeln inga). Ersätter sidan Sant eller myt (dec 2026), som var ett mallat quiz; dess adress skickar vidare. |
| `specialare/quiz.js` | `QUIZ[lektion]` = tre frågor med förklaring. |
| `specialare/grejer.js` | `GREJER`: listan över Prova själv (`#g/<id>`). Varje del ligger i `specialare/grejer/<id>.js` och laddas när den öppnas. `grejer/gx.js` och `gx.css` är gemensamma. Höj `V` i `grejer.js` när en del ändras. Test: `node skript/test-provasjalv.cjs [del]`. |
| `specialare/klippl.js` | `KLIPPL`: kuriosaklipp som läraren själv valt. |
| `specialare/<namn>film.js` | En film per lektion (`MP<Namn>Film.start`). |
| `specialare/filmreg.js` | `MPFilmReg`: lektionens `film` → [fil, global]. Används av startsidan och Biografen i 3D-världen, som båda laddar filmen först när den ska visas. |
| `specialare/fotofilm.js` | Byggsatsen för fotofilmer (se reglerna nedan). |
| `specialare/rosttid.js` | Längden på varje replik. Skapas av `skript/rosttid.py`. |
| `specialare/filmlib.js`, `filmfx.js`, `klot.js` | Delade ritverktyg för filmerna: foton, paneler, kamerarörelse, glöd, klot. |
| `svarthal.js` (roten) | **Filmmotorn** för alla filmer med röst (`MPSvartHal.start(host,{def,extra,onClose})`), och filmen Inuti ett svart hål. |
| `film/film3d.js`, `film/bas3d.js` | **3D-motorn för filmer** (dec 2026). `film3d.js` kopplar 3D-bilden till filmmotorn, `bas3d.js` har ljus, ytor, partiklar och efterbehandling. Varje film har en egen fil: `film/svarthal3d.js`, `film/titanic3d.js`, `film/vulkan3d.js`. |
| `zoomfilm.js`, `stjarnfilm.js` (roten) | Zooma ut i universum, En stjärnas liv (Rymdlabbet). |
| `zoominfilm.js`, `skalresa.js` (roten) | Zooma in (hand till kvarkar, helt animerad) och linjalen som kopplar ihop den med Zooma ut. Se `docs/so-och-rymd.md`. |
| `manus/<film>-manus.txt` | Rösttexten per replik. Raden `VOICE: <id>` överst väljer röst. |
| `ljud/<film>/s<scen>-<replik>.mp3` | Röstfilerna. |
| `skript/elevenlabs.js` | Skapar röstfiler ur ett manus. |
| `skript/bygg-sok.js` | Lägger lektionerna i `sok.js`. |

Specialare sparar bara rekordet i Hitta den udda, tummarna (`sp-betyg`) och sedda mysterier (`sp-myst`): inga stjärnor, mynt eller `PKEYS`. Sidan är mörk och laddar inte `huvud.js` eller `tema.js`.

## Regler för minilektioner

- **Kort:** högst sex bilder, en eller två korta meningar per bild. Texten visas som punkter.
- **Alla bilder är riktiga foton** från Wikimedia Commons med fri licens, en per bild, med källa och licens under. Ny lektion: riktig bild till varje bild, på samma sätt.
- **Varje lektion börjar med tre ledtrådar** som inte får innehålla lektionens namn. **Mysteriet** slumpar en ny film varje gång och tar alla innan någon kommer igen (`sp-myst`). Titeln avslöjas inte förrän svaret visas, och känsliga ämnen (`KANSLIGA`) är aldrig med.
- **Ny lektion behöver:** post i `lektioner.js` (sist), `bilder.js`, `ledtradar.js`, `quiz.js` (annars ingen quizknapp), och `node skript/bygg-sok.js`.
- **Quiz:** rätt svar får inte vara längst, svaren slumpas av sidan, varje fråga har en förklaring, en bonusfråga med fakta utöver lektionen.
- **En grej får inte ha samma id som en lektion eller ett klipp.**
- **Bara klipp som läraren själv valt.** YouTube-länkar i `lank` spelas alltid inbäddade, aldrig i ny flik. Klippsamlingen (`klipp.js`) är pausad.
- **Känsliga ämnen görs sakligt och varsamt:** inga upprörande bilder (11 september, Digerdöden, Tjernobyl, orkaner), inga dödstal där uppgifterna går isär.
- Stilen är mörk och museal: serifrubriker, glasknappar, glöd i lektionens färg. Allt stilla vid `prefers-reduced-motion`.
- Minilektionerna länkas inte från ämnessidorna. De visas även i Biografen i 3D-världen, där filmen och quizet spelas direkt på bioduken (se `docs/plattform.md`).

## Regler för Prova själv

- **Eleven gör något och får se något om sig själv eller världen:** ställa in, gissa, mäta, bygga. Text kommer efter försöket. Optiska illusioner är ställ in, mät felet, ta isär.
- **Rätt skala där skala är poängen** (Storleksresan, Pengar i skala). Det som ändå är förstorat står det om bredvid.
- **Reglaget står still när texten ändras.** Därför ligger det först i panelen (`gx-fast`), inte under en rubrik som kan bli två rader.
- **Hitta djuret:** fotona ska vara svåra. Fria licenser, källa under bilden, och en förklaring av knepet djuret använder. Djurets plats kontrolleras i förstoring.
- **Hitta den udda** sparar rekordet i `sp-udda2`. `sp-udda` är den gamla versionens rekord och visas tills man fått ett nytt.

## Regler för filmer med röst

- **Upplägg:** ledtrådarna och svaret först, sedan knappen "🎬 Starta filmen" (lektionsfältet `film:"<id>"` plus en rad i registret). Slutrutan får lektionens länkar, Prova själv och quiz av sig själv.
- **Längd ca 2 minuter**, med några kontrollerade fakta utöver lektionstexten.
- **Realistiskt och med wow-känsla:** riktiga foton som huvudbild med kamerarörelse, ljus och glöd, partiklar, simulering där det går. Rita bara enkla diagram, ikoner och symboler. **Ritade figurer av sådant som ska se riktigt ut ser billiga ut** (ananasen, mammuten): använd foton.
- **Samma bild visas inte stort i flera scener.** Stående foton visas hela, inte beskurna.
- **Prestanda:** ingen `ctx.filter`, ingen `createRadialGradient` per partikel (använd `glow()`), inga stora bilder med `shadowBlur` varje bildruta (baka dem en gång), räkna inte om klot varje bildruta. Jag kan inte mäta bildtid i förhandsvisningen: be läraren kontrollera att det flyter.
- **Röster (läraren, dec 2026):** två röster. **Tommy** (`6eknYWL7D5Z4nRkDy15t`) i rymd och natur (raderna Rymden, Djur och växter, Jorden och vädret) och i hela Rymdlabbet. **Malin** (`zyfJspwEDo0sxPeFmtsn`) i historia, kroppen och teknik. Paul Axel är borta ur alla filmer och ska inte användas igen (läraren: "deprimerad"). Bertil är bortvald. Aldrig två röster i samma film. Människokroppens resor har lärarens egen röst och rörs inte.
- **Tempo och entusiasm:** Tommy `speed 1.15`, Malin `speed 0.98`, båda `stability .35, similarity .75, style .35`. Det ger ungefär 15–16 tecken i sekunden. Känsliga filmer (Digerdöden, Tjernobyl, 11 september) lugnare: `stability .5, style .15, speed .94`.
- **Rösttider:** `specialare/rosttid.js` säger hur lång varje replik är. Filmmotorn lägger text, bild och scenlängd efter den, så rösten kan bytas utan att tiderna i filmen skrivs om. Kör `python3 skript/rosttid.py <film>` när röstfiler byts, och höj `VOICE_VER` i `svarthal.js`.
- **Fotofilmer:** nya och omgjorda 2D-filmer byggs med `specialare/fotofilm.js`: riktiga foton över hela skärmen, kamera som rör sig, ljus och partiklar, stora tal, mätlinjer och pekare som sitter fast i fotot. En film är en lista med scener (se `blavalfilm.js`). Omgjorda så: Blåvalen, Hajarna, Månen, Everest, Bläckfisken, Vasa, Pyramiderna, ISS, Bin, Digerdöden, Vikingar, Pirater, Antarktis, Snabbaste djuren, Dinosaurier, Tjernobyl, Orkan, Blixt, Marianergraven, Regnbågen, Norrskenet, Krakatau, Bermudatriangeln, Leonardo, Svampar, Marie Curie, Penicillinet, Vaccin, Hjärnan, Nobelpriset, Himlen, Dygnet, Snabbfakta om kroppen, Därför spinner katter, Ananasen, Jäst, Sjökablar, Smaklökarna, Så vet mobilen var du är, Mikrochipet, Dans, Petrikor, Strålningsbältena, Atomer, 11 september, Hjärnan luras, Mörk materia, Kvantfysik, Bitcoin, Stora tal. `luta` låter fotot kränga (Vasa). All kod i en filmfil ligger inne i `(function(){ … })()`: filmerna laddas i samma sida och namnen krockar annars (`kolla-register.js` kontrollerar det). Kartor görs av NASA:s Blue Marble, beskuren till Mercator, så att städer och rutter kan ritas efter longitud och latitud (`PK` i `digerfilm.js` och `vikingfilm.js`). Kolla på bildens källsida vad fotot verkligen föreställer innan en etikett skrivs. `nm` byter foto på stående skärm; pekare gäller det foto som visas. Planetklot ritas med `MPKlot.planet(namn,rot,ljus,storlek)` i `klot.js`; på Dygnet snurrar de i rätt inbördes fart. Alla är omgjorda. **Bitcoin ska aldrig kännas som reklam** (lärarens önskan): inga glänsande mynt, rasen syns lika tydligt som uppgångarna, inga ord om att det är värt mycket. Foton utan namngiven fotograf på källsidan används inte om licensen kräver namn.
- **Skapa röst:** `node skript/elevenlabs.js manus/X-manus.txt ljud/X` (`--om s3-2` gör om en replik, `--torrt` visar bara). Nyckeln ligger i `.env.local`, aldrig i chatten eller repot. En replik i taget.
- **Uttal:** skriv tal och svåra ord som de ska låta i manuset ("åtta tuusen", "nitton-hundra-sextio-nio", "Moona Liisa", "Nobell", "gäst" för jäst, "Kirrunna", "magg-ma" för magma (kort a), "heeet" för het (långt e)). Provlyssna två eller tre varianter av meningar med tal och låt läraren välja. **Undertexten i `SC` ska ha siffror och rätt stavning.**
- **Byts en röstfil: höj `VOICE_VER` i `svarthal.js`.** Nya talfiler kodas 64 kbps mono.
- Texterna tajmas efter rösten (mät med `afinfo`). Filmen väntar in rösten och har en reservutgång så att den aldrig hänger. Saknas en fil visas bara texten.
- **Ljudmatta** väljs med `meta.mat`: `rymd` (standard), `vagor`, `havet`, `vulkan`, `djungel`, `tradgarden`, `klockor`, `slott`. Den sänks medan rösten talar.
- Hastighetsknappen (1× till 2×) delar sparat val med resorna i Människokroppen.
- **Ny film ska in i `specialare/filmreg.js`.** Ny lektion: lägg också till den i `RADER` i `specialare/index.html` (annars hamnar den i raden Mer att upptäcka) och ge den ett omslag i `VAL` i `skript/specialare-omslag.py`. Känsliga ämnen (11 september, Tjernobyl, digerdöden) visas aldrig i stora rutan överst.
- Ny film laddar `filmlib.js` (och `filmfx.js`) före sin egen fil. Testkrokar: `root.__seek(scen,tid)`, `root.__slut()`.

## Filmer i 3D

- **3D-bilden räknas ut i webbläsaren** ur filmens klocka, så att röst, paus och scenknappar fungerar som i alla filmer. Man kan dra i bilden för att titta runt. Text och mått ritas ovanpå (`over`), de gamla ritade scenerna är reserv (`reserv`) när grafikkort saknas eller datorn inte hinner.
- Skärpan sänks av sig själv på långsamma datorer. **Bildtakten går inte att mäta i testmiljön**, så prova på en riktig Chromebook och iPad.
- Prova med `?film3d=ja` (3D utan grafikkort, för skärmbilder) och `?film3d=nej` (reserven). `__seek(scen, sekund)` fungerar som vanligt.
- Ändras en 3D-fil: höj `v` där filmen startas, och `?v=` på `film3d.js` i `svarthal.js` eller `bas3d.js` i 3D-filerna.
- **Inuti ett svart hål:** ljusets väg runt hålet är uträknad (Schwarzschild), även strålarna från lampan och fallet innanför sista stabila banan. Astronauten delas i lysande snitt, aldrig blodigt.
- **Titanic:** skeppet är i riktiga mått (269 m) men förenklat i detaljerna. Två riktiga foton visas inramade i 3D-bilden, så att eleverna ser det verkliga skeppet och vraket. Inga människor visas i nöd, och livbåtarna visas som en jämförelse (20 som fanns, 18 till som hade behövts).
- **I Biografen** (3D-världen) ritas världen bara var tolfte bildruta medan en film går, så att filmen får datorns kraft.
- **Vulkanen:** berget är en höjdfunktion som både landskapet och genomskärningen använder. Avstånd, färger och jordskorpans tjocklek är förenklade (står på slutbilden). Tre foton visas inramade: lava, Fuji och området vid Geysir.

## Instruktionsfilmer utan röst

De korta "🎬 Se hur man gör" i övningarna använder `film.js` (`MPFilm`) och en annan mall: se `docs/design.md`.

## Läget

Alla lektioner har film utom Svarta hål, som har sin egen i Rymdlabbet.

## Borttaget med flit (bygg inte igen)

Alla filmklipp som jag valt utan att någon sett dem. Webbläsarens röst och Pipers röst som berättarröst. Det gamla Zooma ut-läget och En stjärnas liv-läget i Rymdlabbet. Sex foton i Hitta djuret (för lätta). Texten om förebilden på svarta hål-filmens slutbild.
