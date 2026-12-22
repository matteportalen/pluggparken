# Matematik

_Det som gäller nu för matteövningarna, verktygen och Nationella prov. Orden vi använder (addition, tiokompisar, klockans uttryck) står i `CLAUDE.md`. Hur varje övning byggdes, alla nivåer och tal står i `docs/historik/matematik.md` (sök där med `grep -n "ord" docs/historik/matematik.md`, läs inte hela)._

## Var ligger vad

| Mapp | Övning | localStorage-nyckel |
| --- | --- | --- |
| `lillaplus/` | Lilla plus & minus (0–10), Hönsgården | `mattespel-lillaplus-v1` |
| `tiointe/` | 10 eller inte 10? (snabbseende av tiokompisar) | `mattespel-tiointe-v1` |
| `tiotal/` | Tiotalsövergång, Bussen | `mattespel-tiotal-v1` |
| `uppstallning/` | Uppställning, addition och subtraktion med växling | `mattespel-uppstallning-v1` |
| `multiplikation/` | Tabellerna, Bageriet | `mattespel-multiplikation-v1` |
| `division/` | Division, Kalaset | `mattespel-division-v1` |
| `delaupp/` | Dela upp och dela (uppdelningsstrategin med klossar) | `mattespel-delaupp-v1` |
| `kortdivision/` | Kort division | `mattespel-kortdivision-v1` |
| `hundraruta/` | Hundrarutan: verktyget (`#verktyg`), Tio hopp, Trasig hundraruta | `mattespel-hundraruta-v1` |
| `talfoljd/` | Talföljder, grodan | `mattespel-talfoljd-v1` |
| `prickatalet/` | Pricka talet (placera tal på tallinjen, uppskatta) | `mattespel-prickatalet-v1` |
| `diagram/` | Diagramverkstan (sortera, bygg och läs av stapeldiagram) | `mattespel-diagram-v1` |
| `vagen/` | Vågen (likhetstecknets betydelse) | `mattespel-vagen-v1` |
| `gomda/` | Gömda tal | `mattespel-gomda-v1` |
| `brak/` | Bråk med pizza, chokladkaka och rulltårta | `mattespel-brak-v1` |
| `brakbitar/` | Bråkbitarna | `mattespel-brakbitar-v1` |
| `klockan/` | Klockan, Stationen | `mattespel-klockan-v1` |
| `matning/` | Mätning: längd, vikt, volym | `mattespel-matning-v1` |
| `geometri/` | Geometri, Tangram, Spegelmåla (galleri i `matteportalen-galleri`) | `mattespel-geometri-v1` |
| `rutnat/` | Rutnät och koordinater (skattkartan) | `mattespel-rutnat-v1` |
| `verktyg/` | Verktygslådan: Klockan, Kulramen, Bråkväggen, Tallinjen, länkar till Hundrarutan, Tiobas och Spegelmåla. Inga stjärnor, sparar inget. | – |
| `tiobas/` | Tiobas (nås bara via Verktygslådan) | – |
| `taluppfattning/` | Bedömningsstöd åk 1 och 2 | `mattespel-taluppfattning-v1` |
| `np3/` | Nationella prov åk 3 | `np3-resultat`, `np3-omraden` (synkas), `np3-pagar`, `np3-sedda`, `np3-lage`; läses bara: `np3-svar`, `np3-rit` |

Delade ritningar (`klocka.js`, `vag.js`, `brak.js`, `klossar.js`, `bitar.js`) beskrivs i `docs/delade-moduler.md`.

## Regler som gäller alla matteövningar

- **Fullt ut på mobil och surfplatta.** Sifferknappsats med 1 2 3 överst.
- **Rundor om 6–10 uppgifter.** Stjärnor: 3 utan fel, 2 vid högst 2 fel, annars 1.
- **Fel svar:** en ledtråd först, andra felet visar svaret med förklaring, och uppgiften kommer tillbaka i slutet av rundan (högst 3).
- **Uppgifterna genereras och kontrolleras i mängd** (tusentals) så att varje uppgift har exakt ett svar. Svarsalternativ är aldrig likvärdiga (inte både 3/6 och 1/2).
- **Inget i bilden eller ordningen får avslöja svaret:** svarsrutor i blandad ordning, rest-rutor ovanför alla siffror, frågan "Blir det något över?" ställs alltid.
- **Öva blandar in öppna utsagor** (`__ + 4 = 9`) och "Stämmer det?", som inte räknas till medaljerna.
- **Verktyg sparar inget och ger inga stjärnor.** På dator ska verktyget och knapparna synas i samma bild utan att skrolla.
- **Genomgångar ligger bakom den lilla knappen "🎬 Se hur man gör"** ovanför rubriken, aldrig öppet överst. Filmerna följer mallen i `film.js` (se `docs/design.md`).
- **Startskärmar ska vara korta:** nivåer som kompakta kort eller listor (exempel, namn, stjärnor), beskrivningen först på lägesskärmen.
- **Kortbilder är en miniatyr av övningen**, aldrig en generisk bild.
- **Gamla stjärnor räknas alltid vidare** när en nivå tas bort eller slås ihop.
- **Mynt:** ny stjärna 20, avklarad runda 6, dagens första runda +10.

## Beslut per övning

- **Tiotalsövergång:** följer bokens steg, inga blandade uppgifter. 💯 Hundrarutan finns alltid som hjälp, visar aldrig svaret och påverkar inte stjärnorna.
- **Hundrarutan:** alltid 1 överst. Styrkors för hoppen, gröna pilar för plus och röda för minus.
- **Tallinjen:** 0–10, 0–20 eller 0–100, inte 1000 och ingen tom tallinje. Alla bågar ovanför linjen.
- **Pricka talet** (nov 2026, utökad dec 2026): eleven ställer sitt djur på tallinjen och trycker Klar, eller läser av talet i en ring under linjen ("Vilket tal ska stå i ringen?", knappsats som skriver direkt i ringen). Talet där djuret står visas aldrig medan man drar. Åtta nivåer (fasta id:n så gamla stjärnor på 1–6 alltid bevaras): 0–10 och 0–20 (alla streck, exakt), **Vilket tal? 0–20** (id 7, 1 per streck, längre streck vid 5/15, pil ner till ring), **Två per streck** (id 8, varje streck = 2 steg, 4 uppgifter på 0–20 och 4 på högre 20-intervall, ledtråd "Titta mellan X och Y – det är 5 steg. Varje streck är 2!"), 0–100 (tiotalsstreck, ±3), Vilket tal? 0–100 (id 4, inzoomade 20-bitar + 0–100 med 5 per streck), Tom tallinje 0–100 (±6) och 0–1000 (±30). Första felet visar var man hamnade och åt vilket håll talet ligger, andra felet visar svaret med hjälptal utskrivna. Heter inte Tallinjen, eftersom verktyget heter så. Verktygets regel "ingen tom tallinje" gäller verktyget, inte den här övningen.
- **Diagramverkstan** (nov 2026): en runda är tre undersökningar med tre moment var (bygg + två frågor, eller tre frågor på Läs av). Blev något fel kommer en fjärde undersökning "för att öva" som inte räknas. Staplarnas värden är alltid olika, så att flest och minst har ett svar. Talen står aldrig på staplarna förrän i förklaringen. Varje tema har egna frågemeningar (`TEMAN`), så att svenskan blir rätt.
- **Diagramverkstan nivå 2 = Räkna och måla** (18 nov 2026, lärarens önskan efter Favorit matematik 1A: inga streck; senare samma dag: **räkna och måla på samma bild**, bildfältet bredvid diagrammet på dator, ovanför på mobil; **inget separat moment för att skriva antalet**, det kändes onödigt): bilderna ligger huller om buller (4 sorter, 2–12 av varje, högst 30), ett tryck bockar av en bild om man vill, eleven målar rutorna i ett rutdiagram 0–12 (tryck på rutan där stapeln ska sluta, samma ruta igen suddar) och trycker Klar. Första felet: fel sorter bockas ur, "Räkna X en gång till". Andra felet: facit visas och bilderna av fel sort lyser. Sedan en fråga. Bara teman med saker (`saker:true`). **Strecken och det skrivna antalet är borta med flit.** Stjärnorna för nivå 2 ligger kvar. Sidan blir bredare (`body.bred`, 1040 px) bara på dator när bildfältet visas.
- **Diagramverkstan, 🛠️ Gör ditt eget diagram** (diagrammaskinen, 18 nov 2026, lärarens önskan): kort under nivåerna, inga stjärnor. Rubrik och 1–6 rader (bild ur en lista, namn, antal 0–999), staplar eller rutor (rutor bara upp till 20), stående eller liggande, Visa talen (av från början, så att klassen kan läsa av själv), helskärm och utskrift (bara diagrammet skrivs ut). Sparas i `data.egen` i samma nyckel. Axeln väljs själv (10, 12, 20, sedan jämna steg). **Cirkel** (18 nov 2026, lärarens önskan): tredje valet vid Staplar och Rutor; en tårtbit per rad medurs från toppen (nollor får ingen bit, en enda bit blir en hel cirkel), bilden i biten och förklaring under; Visa talen skriver talen i bitarna och i förklaringen. Stående/liggande döljs.
- **Kulramen:** noll = alla kulor till vänster, de röda flyttas först (lärarens val, tvärtom mot vanliga kulramar).
- **Tiotalsövergång, ord:** "Addera först tiokompisen. Addera sedan resten." och "Subtrahera först ner till tio. Subtrahera sedan resten." Korta instruktioner, siffrorna visas i bilden.
- **Uppställning, subtraktion med växling (svenskt sätt):** siffran man växlar från **stryks bara över**, inget nytt tal skrivs ovanför (det hålls i minnet). En liten **10** skrivs ovanför kolumnen som får, och eleven räknar *10 + 2 − 7*. Vid växling över noll (402 − 157) skrivs 10 ovanför nollan och stryks sedan över när man växlar vidare. En liten bildruta visar att man trycker på siffran till vänster.
- **Uppställning, addition:** eleven skriver alltid själv minnessiffran. Rutorna för minnessiffror och växling finns ovanför alla kolumner i alla uppgifter, så att de inte avslöjar något.
- **Uppställning, Själv-läget** ger inga tips under räknandet. Tips finns bara i Steg för steg.
- **Samlingarna** (Godisskålen, Receptboken, Hönsgårdens djur) visar vad eleven kan *nu* och kan därför krympa. Läraren har valt det. Busslinjen bygger på stjärnor och krymper aldrig.
- **Lilla plus & minus och Multiplikation, Öva:** en rad överst fylls med ett ägg (äggkartong) eller en kaka (plåt) för varje avklarad uppgift. Raden visar bara hur långt man kommit, aldrig svaret. Uppgiftens ägg visas efter ett fel, eller när eleven själv trycker på **🥚 Visa med ägg** (lärarens ja nov 2026; bara i Öva, inte på "Stämmer det?"). Har man tittat på äggen räknas uppgiften inte som "kan".
- **⭐ Stjärnor i Lilla plus & minus** (18 nov 2026, lärarens önskan): upp till tre per räknesätt (Addition, Subtraktion, Blandat), efter hur många uppgifter man *kan* (rätt två gånger i rad, samma räkning som Hönsgården): en tredjedel = ⭐, två tredjedelar = ⭐⭐, 90 % = ⭐⭐⭐ (`giveStars()`, `data.stars` {plus,minus,mix}). Stjärnorna **sparas och försvinner aldrig**, även om man senare svarar fel (till skillnad från Hönsgården, som kan krympa). De visas överst i rutan Hönsgården med en rad om nästa mål, en toast och konfetti när en ny kommer, och räknas i totalen (`STJ` i huvud.js, startsidans summa). Snabbkort ger inga stjärnor (lärarens beslut).
- **🃏 Snabbkort i Lilla plus & minus och Tiotalsövergång** (`snabbkort.js`, `MPSnabbkort`; inga kopior i sidorna; 18 nov 2026, lärarens idé och namn; Tiotalsövergång följer valt talområde och räknesätt med nivå 3:s uppgifter, alltid med tiotalsövergång; "flash cards" valdes bort för att sajten är på svenska): uppgiften blinkar fram 1, 2, 3 eller 5 s (förval 2, sparas som `skTid`), klassen säger tal och svar, Visa svaret, Nästa. Tio kort per runda. Ingen inmatning, inga stjärnor och ingen statistik (ingen svarar i appen). 👀 Visa igen räknas inte. Helskärm (⛶) och mellanslag/Enter/→/PageDown för helklass och klicker. Ingen uppläsning.
- **🃏 Snabbkort i Multiplikation** (19 nov 2026, lärarens önskan; samma `snabbkort.js`): knappen på startsidan väljer tabeller (samma chips som Blanda egen tabell) och startar direkt; finns också som läge i Välj läge. En tabell = uppgifterna i ordning "k · T", flera tabeller = slumpad vändning. Ingen statistik, inga stjärnor. Sparas som `skTid`/`skSvar` i `mattespel-multiplikation-v1`.
  - **Färg och paus** (18 nov 2026, lärarens önskan): varje uppgift har en egen färg ur samma palett och med samma uträkning som orden i Högfrekventa ord, aldrig samma färg två kort i rad; svaret behåller uppgiftens färg. I rull-läget försvinner kortet i 0,3 s innan nästa kommer.
  - **Visa svaret** (kryssruta, på från början, sparas i `data.skSvar`): av = korten rullar på av sig själva (talet ligger framme hela den valda tiden och byts direkt mot nästa; inget Titta! och inget frågetecken, lärarens val; pausen behåller talet); knappen och mellanslag pausar och fortsätter. Lärarens idé 18 nov 2026.
- **Rutnät och koordinater** (omgjord nov 2026): inga svarsalternativ. Eleven trycker på kartan (kryss, sedan Klar), läser av med bokstavs- och sifferknappar, eller går en väg med sitt djur. Nivå 3 är ett riktigt koordinatsystem: punkterna ligger där linjerna korsas och axlarna börjar på 0. Målet har aldrig samma värde åt båda håll, så att "du bytte plats på dem" alltid går att upptäcka.
- **Multiplikation:** överst en stor "▶ Fortsätt" som startar Öva direkt, i den föreslagna ordningen 2, 5, 10, 3, 4, 9, 6, 7, 8, 1 (inget låses). Tabellkorten öppnar Öva direkt. **Inga knep per tabell** i filmen. Uppgiften och svaret står på samma rad och plåten är högst ca 150 px, så att knappsatsen alltid syns utan att skrolla.
- **Dela upp och dela:** täljaren delas upp, aldrig nämnaren. Alltid två delar. Alla uppdelningar som går godtas. Nivån utan klossar är borttagen (det steget är Kort division).
- **Kort division:** uppställningen som i lärarens bok: svaret efter likhetstecknet, resten som en liten siffra snett ovanför nästa siffra, rest i svaret skrivs "rest". Är första siffran för liten tar man de två första direkt. Inga figurer, ingen scroll, spelet fyller fönstret.
- **Vågen:** rutan visar "?" och vågen står still tills eleven svarar; elevens tal läggs på vågen så att ett fel syns som en våg som tippar.
- **Gömda tal:** ingen våg. **Sex nivåer, åk 1–6** (lärarens beslut 25 nov 2026, ersätter "inga nivåer"): nivåerna heter efter innehållet, "Passar åk N" står i liten text (en trea som behöver börja lätt ska inte trycka på "Åk 1"). 1–3 med djur och bara addition (nivå 3 = den gamla övningen, stjärnorna i `stars.mix`), 4–6 med bokstäver x, y, z: 4 skriver ut `3 · x`, 5 kortformen `3x`, 6 x på båda sidor, parenteser och division med bråkstreck. "Samma djur/bokstav är alltid samma tal" (inte "väger"). Kända saker får ingen siffra i raderna. Varje rad har exakt en ny okänd, raderna blandas; inga riktiga ekvationssystem (högstadiet).
- **Bråk:** Bråkväggen och Bråkbitarna länkas inte från Bråk (rörigt och dubbelt). Bråkbitarnas fria bygge ligger i Bråkväggens Bygg-flik.
- **Klockan:** den rena vita urtavlan (en träram valdes bort). Man tar den visare man trycker närmast. Blanda allt har bara femminuterstider. Lokstallet krymper aldrig.
- **Mätning:** uppgifterna ska kräva tanke (rimligt eller orimligt, enhet saknas, sortera, räcker det), inte bara avläsning. Linjalen visar cm men är inte 1:1 med verkligheten. Vardagsfrågor om rimlighet, uppskattning och enhet samt sortering har målade rasterbilder via `matning/bildstod.js` och `bildstod.css`. Saftuppgiften visar en kanna och rätt antal glas med uppgiftens mängder; uträkning och rest/brist visas först efter svar. Bilderna avslöjar inga rätta mått före svaret. Original och promptar finns i `matning/bilder/`.
- **Geometri:** Tangram har en nivå (silhuetten utan linjer). 💡 Tips påverkar stjärnorna. Spegelmåla är ett vanligt kort, ingen banner.
- **Geometri, Kroppar:** Vardagssakerna har egna SVG-illustrationer i `geometri/bilder/saker/`, även i svarsalternativ och hjälp. Återskapas med `skript/rita-ordbilder.cjs`.
- **Geometri, Kroppar (24 nov 2026, efter lärarens mattebok):** sju sorters uppgifter blandas i rundan: namnge kroppen, sak ↔ kropp, ringa in kropparna bland platta former, vilken hör inte till gruppen, ärtor och pinnar (hörn och kanter), tryck på alla cylindrar (eller koner …) på hyllan, de lyser upp (lärarens önskan: roligare än "hur många"), vilken kropp blir mönstret (nät) och tärningens motsatta sidor (summa 7, mer sällan; instruktionen säger "tänk dig att du viker ihop den". En vikbar 3D-tärning provades och togs bort, läraren: "kaos"). Kub och rätblock ställs aldrig mot varandra i "hör inte till" och "räkna" (en kub är ett rätblock). Kub och klot sträcks aldrig ut. Mönstret med att fortsätta rita kroppar på prickpapper är inte med.
- **10 eller inte 10?:** bilderna är alltid i mönster, aldrig huller om buller. Efter svaret visas bilden igen med förklaring.
- **Tiobas:** ett verktyg, inte ett spel. Lådan har 10 av varje sort, eleven växlar alltid själv, sidan växlar aldrig automatiskt. Liggande läge först på mobil.
- **Nationella prov** (dec 2026, egen form med lärarens ok): tre vägar: övningsprov (fyra egna prov, delprov B–G som i de riktiga), blandat prov (egna uppgifter, aldrig samma sort två gånger) och öva på ett område (nio områden). En uppgift i taget. **Öva** rättar direkt med ett extra försök, och det som blev fel kommer tillbaka sist. **Som på riktigt** rättas vid inlämning. Resultatet räknas i uppgifter, inte rutor, och bara rätt på första försöket ger rätt. Förklaringar i fri text rättas och sparas inte, de jämförs med ett exempel.
- **Nationella prov, egna uppgifter:** så nära de riktiga proven som det går i uppgiftstyp, matematik, svårighet, svarssätt och standardfraser ("Gör en beräkning och skriv svar."), men berättelser, tal och bilder är våra. Personerna är Alma, Sam och Noor, i listor med fyra barn även Elis eller Vera. Skriv aldrig av en berättelse eller bild ur proven.
- **Nationella prov, gamla prov:** de riktiga proven 2016–2023 ligger på en egen sida, `np3/gamla-prov/`, utan knapp, sökträff eller plats i sitemap (noindex). Läraren bestämmer senare vad som ska hända med dem. Länka inte dit.
- **Nationella prov, knappsatsen på mobil:** sidans luft nederst (`--botten`) mäts efter knappsatsens höjd, och hela uppställningen skrollas fram ovanför den. På skärmar lägre än 680 px göms Rätta tills eleven tryckt OK. Prova 375 × 553 (liten mobil med webbläsarens fält) efter ändringar. Övning och blandat prov tar de sorter eleven inte sett på längst tid först (`np3-sedda`).
- **Nationella prov, filer:** `karna.js` (fält, rättning, figurer), `uppgifter.js` (generatorerna), `prov.js` (övningsproven, som `område:sort:frö`; ändras en generator ändras uppgiften även där), `falt.js` (rita fälten, även för papper), `app.js` (sidor och provmotor). `gamla-prov/index.html` kör samma motor med `NP3_GAMLA` och `gamla.js` (`lik` = samma fråga mellan åren). Nytt år: PDF i `gamla-prov/prov/`, sidbilder 900 px i `gamla-prov/sidor/`, bilder med `skript/np3-bilder.py`, uppgifter i `gamla.js`. Kör alltid `node skript/test-np3.cjs`.

## Borttaget med flit (bygg inte igen)

**Spegelbilder** (välj rätt bild av fyra; Symmetri och Spegelmåla i Geometri gör samma sak bättre; `spegelbilder/` är bara en omdirigering till Geometri och nyckeln `mattespel-spegelbilder-v1` ligger kvar i stjärnräkningen och `PKEYS`), Bygg bilden i Geometri, Lätt-nivån i Tangram, mönsterbitar och fritt tangram i Verktygslådan, "Rita ovanpå", nivå 3 i Dela upp och dela, knappen "＋ Ny del", Lär-steget i Multiplikation, den stora Spegelmåla-bannern, kortet för Tiobas på startsidan, 100 överst i Hundrarutan. **Tänk addition** som strategi för subtraktion (kan förvirra), **Känguruhoppet**, **Grannar** och pilar i Trasig hundraruta, **Lägesord** i Geometri.

## Väntar

- Äldre mått i Mätning (tum, fot, aln, famn).
- En uppgift om hur mönsterbitarna hänger ihop, kanske i Bråk.
- Rest i Dela upp och dela, bara efter lärarens ok.
- Bredare layout på dator för matteövningarna, en i taget om det behövs.

## Utskrivbara blad som genereras (Skriv ut)

- **Hundrarutan med hål** (`skriv-ut/hundraruta.html`, lärarens önskan 14 nov 2026): en ny hundraruta med slumpade hål varje gång. Svårighet Lätt (15 hål, aldrig två intill varandra), Medel (30), Svår (50). 1, 2, 5 eller 10 blad, alla olika. **Facit sist** (4 blad per facitsida, de saknade talen i ruta). Varje blad har ett **bladnummer** (femsiffrigt) längst ner; samma nummer och svårighet ger samma blad igen (`blad(nr,svar)`, seedad slump). Svartvitt, A4, grå rutor att skriva i. Mönstret (stage + `fit()` + print-CSS) är lånat från `handstil/blad.html`: nya generatorer ska följa det.
- **Multiplikationsprov och tabellhäfte** (`skriv-ut/multiplikation.html`, lärarens önskan 14 nov 2026): *Veckans prov* (blandade uppgifter ur valda tabeller 2–12, tre kolumner, 20/30/36 eller eget antal 6–36, plats för Tid och Rätt, avsett att göras på tid) och *Tabellhäfte* (ett blad per vald tabell, båda ordningarna 7 · 6 och 6 · 7). 1, 2, 5 eller 10 blad, alla olika, bladnummer som på hundrarutan. **Facit på baksidan** (kryssruta, på som standard): baksidan har **bara facit** (lärarens regel), längst ner under en streckad viklinje och **vänt upp och ner** (`.vand`, `rotate(180deg)`), så att det blir rättvänt när remsan vikts upp över framsidan; eleven skriver ut dubbelsidigt (vänd på långsidan), viker upp och rättar själv. Utan facit blir det bara framsidor. Uppgifterna läses nedåt i kolumnerna. I provet räknas 3 · 2 och 2 · 3 som samma uppgift (ingen dubblett). Division finns inte (inte beställd).
- **Klockan: skriv och rita** (`skriv-ut/klockan.html`, 14 nov 2026): åtta klockor per blad, nivåer hela timmar / hel och halv / hel, halv och kvart / femminuterstider / alla minuter; läsa av, rita visarna eller blandat (varannan). Läsuppgiften har **först en rad för tiden med ord, sedan en mindre rad för digital tid** (lärarens önskan; ingen etikett "med ord", det är underförstått). **Tid på dygnet står alltid i uppgiften** ("på eftermiddagen") och digital tid skrivs i 24 timmar (15.30), så att klockslaget blir entydigt. Dygnsdelar: natten 00–05, morgonen 06–08, förmiddagen 09–11, eftermiddagen 12–17, kvällen 18–23. Tider med ord kommer från `MPKlocka.phrase` (lärarens regler för över/i/halv gäller). **QR-kod** längst ner (`lib/qrcodejs`, bild genererad i sidan) till `pluggparken.se/verktyg/klockan/` för dem som behöver praktiskt material. Facit sist med små klockor (två blad per sida).
- **Mattelabyrint** (`skriv-ut/mattelabyrint.html`): eleven går från START till MÅL genom rutor med tal i vald tabell (2–12). Storlek 6 × 8, 7 × 10 eller 8 × 12; Lätt (raka vägen), Medel (slingrig), Svår (slingrig, återvändsgränder och "nästan-rätt" tal som 23 och 25 för 6:ans). **Vägen är alltid entydig:** rutor med tal i tabellen bildar ett träd (vägen rör aldrig vid sig själv, återvändsgränderna rör bara vid en tabellruta). Facit sist (fyra mini-labyrinter per sida, rätta vägen svart).
- **Räknekort** (`skriv-ut/raknekort.html`, lärarens önskan dec 2026): dubbelsidiga klippkort på A4 (vänd på långsidan) med uppgiften på framsidan och **bara svaret i svagare grå ton** på baksidan (valbar svärta mot genomlysning: `#9A9A9A`, `#6E6E6E` förval, `#222222`). Addition, subtraktion, multiplikation (`·`) och division (bråkstreck), ett eller flera blandade, med nivåer (0–10, tiokompisar, 0–20 med/utan tiotalsövergång, dubbelt, hela tiotal, 0–100 med/utan växling, samt tabeller 1–12). Komplett kortlek (alla unika uppgifter, max 10 ark) eller 1/2/3/5 slumpade ark. 8, 12 eller 18 kort per A4 kant i kant i symmetriskt rutnät (189 × 270 mm, 13,5 × 10,5 mm marginal) med skärmärken och tunna klipplinjer på framsidan, inga linjer på baksidan och spegelvänd kolumnordning per rad. Valbar liten etikett i hörnet. Sparar lärarens val i `pluggparken-raknekort-v1` (inte i `PKEYS`).


- **Diagramverkstans bilder** (18 nov 2026): egna vektorillustrationer i `diagram/bilder.js` ersätter kategoriemojis i övningarna, frågor, räkningsfält, diagram och bildväljaren för egna diagram. Samma motiv återanvänds överallt och fungerar i utskrift. Emoji finns kvar som interna nycklar för kompatibilitet med sparade diagram; verktygsikoner är oförändrade. Användaren bad uttryckligen om egna ritade bilder för den här övningen.

- **Egna diagram: bildväljare och standard** (18 nov 2026): responsiv panel med sex kolumner på dator/fyra på mobil, rullning inom panelen, bildnamn, kategorifilter och stängknapp. 79 motiv, inklusive träsläde med medar. Nya diagram börjar med blå/orange/grön kategori som matchar stapelfärgerna; tillagda rader föreslår motsvarande färg. Sparade egna diagram behålls.

- **Bråk, Del av antal (26 nov 2026):** de åtta sorterna saker använder det gemensamma rasterbiblioteket i `bilder/illustrationer/`, både för utdelning och hjälptallrikar. Tryck, dragning, antal och facit fungerar som tidigare.

- **Division och Geometri, area (27 nov 2026):** godsaker i uppgifter, hjälppåsar, tabellkort, godisskål och blixtrunda samt växter i odlingsrutor använder gemensamma rasterbilder i `bilder/illustrationer/`. Samma sorter, antal och facit. Geometrins rutnät och hjälpsiffror är kvar.
