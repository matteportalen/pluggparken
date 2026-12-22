# Pluggparken

Övningar, spel och verktyg för åk 1–6, byggda av en lärare för sin egen klass och andra. Publiceras med GitHub Pages på **pluggparken.se** vid varje push till `main`. All text på sajten och alla svar till läraren är på **svenska**.

`AGENTS.md` är en länk till den här filen. Här står bara det som alltid gäller; resten finns i `docs/`.

## Så arbetar vi

- **En tydlig beställning är ett klartecken: bygg klart, testa, checka in.** Bollar läraren en idé, ställer en fråga eller säger "börja inte": ändra inget, föreslå och vänta på "kör". Har du själv lagt fram ett förslag och svaret är otydligt (t.ex. bara "y"), fråga vad som menas.
- **Checka in och pusha till `origin main` utan att fråga** när det beställda är klart och testat. Ta bara med dina egna filer; ofta ligger annat ofärdigt arbete i mappen. Fråga före force-push och före att något raderas som inte går att få tillbaka.
- **Var kritisk.** Säg ifrån med skäl när en idé, ett faktum eller en design är fel eller sämre än ett alternativ. Var öppen med det du inte har testat, lyssnat på eller är säker på.
- **Hög ribba.** Allt ska kännas genomarbetat; hellre ta bort än behålla något billigt. Titta på skärmbilder efter visuella ändringar och putsa före incheckning.
- **Nya övningar ska vara interaktiva på riktigt** (göra, bygga, hitta, skapa). Inga mallade flervalsfrågor.
- **Förebilder är inspiration.** Egna namn, egen kod, egna bilder och ljud, och inga andras märkesnamn i sajten eller i `docs/`. Bibliotek med fri licens får användas och krediteras.
- **Fria bilder får laddas ner utan att fråga.** Skriv källa och licens där övningens andra bilder redovisas. Gäller inte program eller andra filtyper.
- Korta, tydliga svar. Säg vad som ändrats och vad som inte är provat.

## Teknik

- Ren HTML, CSS och JavaScript, **inga ramverk och inget byggsteg**. En övning är normalt en `index.html` i egen mapp, med bilder i `bilder/`.
- **Delad kod ligger i roten och kopieras aldrig in i sidorna** (`huvud.js`, `ljud.js`, `djur.js`, `klocka.js` med flera). Se `docs/delade-moduler.md`.
- **Framsteg sparas i localStorage. Nycklarna (`mattespel-…`, `matteportalen-…`, `pluggparken-…`) får aldrig byta namn**, och gamla data ska alltid gå att läsa. Eleven kan välja ett molnkonto (Supabase) som synkar nycklarna i `PKEYS`.
- **Dataskydd:** inga externa typsnitt, bibliotek eller CDN; lägg filerna i `fonts/` och `lib/`. Namn, foton, röster och fri text om personer som eleven lägger in sparas inte, och lärarverktygens data läggs aldrig i `PKEYS`. Godkända undantag står i `docs/plattform.md`.
- **Hemliga nycklar** ligger bara i `.env.local`, aldrig i repot eller chatten.
- **Det gamla repot `matteportalen.github.io` rörs inte:** det skickar besökare vidare med sina framsteg. Det får aldrig raderas eller få en egen domän.

### Ny övning

Följ "Ny sida" i `docs/plattform.md` (kort, stjärnor, `PKEYS`, sökning, portal i världen, sitemap). Kör sedan `node skript/kolla-register.js`, som hittar det mesta som glömts. Har övningen nivåer: kör också `node skript/bygg-delar.js`.

### Test

Kör `node --check` på ändrade skript och prova det du ändrat i Playwright, i mobil (390 × 844) och dator. Spela igenom en runda när spel- eller övningslogik är ändrad, även med fel svar och med sparade framsteg. Färdiga tester finns i `skript/test-*.cjs`.

**Matteövningar ska fungera fullt ut på mobil och surfplatta.** Utforskande labb (Rymdlabbet, Kodverkstan med flera) får prioritera dator. Eleverna sitter ofta på delade skol-iPads och Chromebooks, och de yngsta läser inte säkert.

## Design

- Vita kort med hård skugga (`0 4px 0 var(--line)`) som trycks ner vid tryck. Typsnitt Baloo 2. Färger via variablerna, så att mörkt läge fungerar: `--bg #EAF3FF`, `--ink #1D2B53`, `--muted #56668F`, `--card #FFFFFF`, `--line #C6D6F2`, `--good #1E9E5E`, `--good-dark #157548`, `--bad #E5484D`, `--accent #3D5AFE`, `--gold #F2B707`.
- Tryckytor på minst 48 px. Sifferknappsats med **1 2 3 överst** och ⌫ 0 OK nederst.
- **Uppläsning bara när man trycker på 🔊**, aldrig automatiskt. Undantag: Hitta ordet i Högfrekventa ord och Draw it!.
- Rätt: grönt och pling. Fel: mjukt rosa med en förklaring, aldrig bara "Fel", och uppgiften kommer tillbaka senare i rundan.
- Konfetti vid alla rätt eller nytt rekord. Respektera `prefers-reduced-motion`.
- **Emojis är ikoner i menyer och knappar.** Föremål i uppgifter använder bilderna i `bilder/illustrationer/`. Fråga innan du inför nya ritade figurer eller en ny bildstil.
- Inga popuprutor när startsidan öppnas och inga "Nytt!"-lappar på övningskorten.

## Språk i matten

- Räknesätten heter **addition och subtraktion** (inte plus och minus), och det heter **tiokompisar**. "Lilla plus & minus" är ett namn och får stå kvar.
- Multiplikation skrivs med **·**, division med **bråkstreck**.
- Klockan: :20 är "tjugo över", :25 "fem i halv", :35 "fem över halv", :40 "tjugo i".
- Fler pedagogiska beslut, bland annat uppställning med växling, står i `docs/matematik.md`. Läs dem innan du ändrar en matteövning.

## Dokumentation

Läs filen för området du arbetar i, inte alla. `docs/<område>.md` säger vad som gäller nu. `docs/historik/<område>.md` är långa arkiv: sök med `grep`, läs dem inte hela. Säger de olika gäller den korta filen.

| Fil i `docs/` | Område |
| --- | --- |
| `plattform.md` | Startsidan, ämnessidor, sidhuvud, konton, mynt, sök, publicering, 3D-världen, Uppdrag, Skriv ut |
| `delade-moduler.md`, `design.md` | Gemensam kod. Bildstil, kortbilder, instruktionsfilmer, djuret och Garderoben |
| `matematik.md`, `svenska.md` | Övningarna i matematik och svenska |
| `spel.md` | Spelhörnan, alla spel och brädspelen. Vissa spel har även en egen `AGENTS.md` i sin mapp |
| `ovriga-amnen.md` | Engelska, Kodverkstan, Tangentbordet, Pengar, Tidslinjen, Europa och Världen, Draw it!, Extra, Oändliga duken |
| `so-och-rymd.md` | Rymdlabbet, Solsystemet, Sverigekartan, Ordgömman, Vikingatiden, Demokrati |
| `brobygget.md`, `elkrets.md`, `flytasjunka.md`, `kontinentdrift.md`, `kroppen.md`, `sjon.md`, `vattenkretslopp.md` | NO, en fil per övning (Tornverkstan står i `brobygget.md`) |
| `specialare-filmer.md` | Minilektioner och filmer med röst |
| `musiklabbet.md`, `klasstavlan.md` | Musiklabbet. Klasstavlan och Exit tickets |
| `lgr22.md`, `ideer.md`, `instagram.md` | Lgr22-koppling, sparade idéer, Instagram |

Vid ett nytt beslut: skriv en kort rad i rätt fil och ta bort det som slutat gälla. Det behöver du inte fråga om. I historiken skrivs bara sådant som inte syns i koden eller git: förkastade försök, mätvärden, källor. Lägg inget om enskilda övningar i den här filen.
