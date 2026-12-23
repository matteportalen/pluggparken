/* Sökning på hela Pluggparken. Laddas först när man trycker på 🔍 i sidhuvudet (huvud.js) eller på ett sökfält.
   IDX = [adress från roten, namn, kort text, ikon, sökord, plats]. Ny övning: lägg en rad här. Specialares lektioner
   skapas av `node skript/bygg-sok.js` (raderna mellan LEKTIONER-START och LEKTIONER-SLUT). */
(function(){
"use strict";
const ROT=new URL('.',document.currentScript.src).href;
const IDX=[
 ['tiointe/','10 eller inte 10?','En bild blinkar fram. Var det tio?','🔟','tio tiokompisar subitisering snabbseende tärning tioram fingrar prickar blink','Matte'],
 ['lillaplus/','Lilla plus & minus','Huvudräkning med tal upp till 10','➕','addition subtraktion plus minus räkna snabbkort flash cards helklass','Matte'],
 ['tiotal/','Tiotalsövergång','Räkna via tiotalet med tioram och tallinje','🔟','tiotalsövergång 10 addition subtraktion plus minus över tio tiokompisar tioram hundraruta snabbkort flash cards helklass','Matte'],
 ['uppstallning/','Uppställning','Addition och subtraktion som i boken, med minnessiffra och växling','📝','uppställning minnessiffra växling skriftlig addition subtraktion plus minus låna','Matte'],
 ['multiplikation/','Multiplikation','Tabellerna 1–10 med film, dagens pass och medaljer','✖️','gånger tabeller multiplikationstabellen medaljer dagens pass knep film','Matte'],
 ['division/','Division','Dela lika, med och utan rest','➗','dividera dela lika rest grupper','Matte'],
 ['delaupp/','Dela upp och dela','Dela upp täljaren i delar som är lätta att dela','🧱','division uppdelning täljare nämnare klossar','Matte'],
 ['kortdivision/','Kort division','Dela siffra för siffra med rest','➗','liggande stolen trappan division siffra för siffra rest decimaler','Matte'],
 ['hundraruta/','Hundrarutan','Steg åt sidan är ett, steg upp och ner är tio','💯','hundra ruta 100 tal hoppa tiohopp trasig hundrarutan','Matte'],
 ['prickatalet/','Pricka talet','Var på tallinjen ligger talet? Ställ ditt djur på rätt plats.','📍','tallinje tallinjen taluppfattning uppskatta placera tal storleksordning hundra tusen tom tallinje','Matte'],
 ['diagram/','Diagramverkstan','Bygg dina egna stapeldiagram och läs av dem','📊','diagram stapeldiagram statistik tabell räkna bilder måla rutor sortera läsa av staplar diagrammaskin eget diagram gör diagram rita diagram stapeldiagrammaskin','Matte'],
 ['talfoljd/','Talföljder','Hitta mönstret och hjälp grodan över bäcken','🐸','mönster talmönster tal grodan regel ökar minskar bygg figur växer hitta felet','Matte'],
 ['talverkstan/','Hundratal, tiotal och ental','Bygg tal, siffrornas värde och ordna tal','🔢','talverkstan hundratal tiotal ental positionssystem platsvärde siffra siffrans värde storleksordning ordna största minsta 100 1000','Matte'],
 ['huvudrakning/','Huvudräkning','Addera, subtrahera, dubbelt, hälften och avrunda','💭','huvudräkning räkna i huvudet addition subtraktion avrunda avrundning överslag ungefär dubbelt hälften dubblor','Matte'],
 ['raknehandelser/','Räknehändelser','Bygg mattetalet och räkna','💬','textuppgifter problemlösning räknesaga addition subtraktion multiplikation division räknesätt fler färre skillnad dubbelt','Matte'],
 ['kalendern/','Kalendern','Månader, veckodagar och datum','📅','almanacka månad vecka dag år dygn timme minut sekund tid datum','Matte'],
 ['chansen/','Chansen','Säkert, möjligt eller omöjligt?','🎲','sannolikhet slump chans risk lyckohjul påse kulor','Matte'],
 ['kluringar/','Kluringar','Ledtrådar och problem att klura på','🧠','problemlösning kluriga ledtrådar logik kombinationer hemliga talet','Matte'],
 ['vagen/','Vågen','Likhetstecknet: lika mycket på båda sidor','⚖️','likhetstecken balans lika mycket ekvation våg större än mindre än tecken okänt tal talet som saknas fattas','Matte'],
 ['gomda/','Gömda tal','Djur och bokstäver har gömt tal. Åk 1–6','🎁','ekvation ekvationer okänt tal djur gåta lista ut x y algebra obekant parentes mellanstadiet','Matte'],
 ['brak/','Bråk','Halvor, fjärdedelar och andra delar','🍕','halva halvor fjärdedel tredjedel pizza tårta chokladkaka delar jämför','Matte'],
 ['brakbitar/','Bråkbitarna','Bygg med bråkbitar','🧩','bråk bygga lika stora addition subtraktion decimal procent','Matte'],
 ['klockan/','Klockan','Analog och digital tid, och att mäta tid','🕒','tid analog digital kvart halv över i minuter timmar','Matte'],
 ['matning/','Mätning','Mät med linjalen, väg och häll','📏','längd vikt volym linjal centimeter kilo liter dl hg massa','Matte'],
 ['geometri/','Geometri','Former, kroppar, symmetri, area och tangram','🔷','former kroppar symmetri area omkrets tangram hörn vinklar sträcka mönster fjäril spegel','Matte'],
 ['taluppfattning/','Bedömningsstöd i taluppfattning','Åk 1 och 2, för lärare','📋','diagnos bedömning lärare åk 1 åk 2 tallinje','Matte'],
 ['np3/','Nationella prov','Övningsprov, blandade prov och nya uppgifter','📝','nationella prov åk 3 np prov övningsprov gamla prov delprov blandat prov','Matte'],
 ['mittrum/','Mitt rum','Bygg och inred ett hus','🏠','rum hus veranda trädgård stjärnkikare stjärnbilder måla tavla piano möbler inredning djur mynt sängen','Matte'],
 ['index.html#garderob','Garderoben','Köp kläder och saker till ditt djur','👗','kläder hatt djur mynt klistermärken stjärnor','Matte'],
 ['spel/','Spelhörnan','Spel där man räknar för att vinna','🎮','spel alla spel','Matte'],
 ['verktyg/','Verktygslådan','Verktyg att räkna och visa med','🧰','verktyg material laborativt','Matte'],
 ['spel/skattjakten/','Skattjakten','3D-äventyr med runlås, tre världar och skatter','🗺️','labyrint skatt kista affär nyckel 3d runlås','Spelhörnan'],
 ['rutjakten/','Rutjakten','Hitta de tre talen som hör ihop i varje ruta','🟩','kors ruta addition multiplikation tid femhörning rutnät','Spelhörnan'],
 ['spel/kulbanan/','Kulbanan','Skjut svaret dit där tre kulor blir samma tal','🔺','kulor pyramid skjuta tabeller zuma','Spelhörnan'],
 ['spel/tradgard/','Trädgårdsvakten','Placera djur i trädgården och stoppa slemmen: räkna ut skada, hälsa och omgångar','🌻','plants vs zombies försvar strategi multiplikation division uttryck skada tabeller','Spelhörnan'],
 ['spel/slungan/','Slungan','Slunga ditt djur mot slemmen: räkna ut hur många steg','🎯','slunga katapult slangbella fysik steg multiplikation tabeller faktorer uttryck murar','Spelhörnan'],
 ['spel/sagoriket/','Sagoriket','Spring och hoppa med ditt djur och svara vid portarna','🏰','plattformsspel hoppa trollstav boss världar sagoskogen ökenriket isriket havsriket molnriket vulkanriket spökriket julriket rymdriket godisriket nyårsriket djungelriket uppfinnarriket målarriket drake lava dinosaurie','Spelhörnan'],
 ['spel/glodvaktaren/','Glödväktaren','Ett riddaräventyr där rätt mattesvar bryter fiendens runsköld','⚔️','riddare rpg matte plus minus multiplikation runor boss lägereld glödväktaren','Spelhörnan'],
 ['spel/sifferslottet/','Sifferslottet','Hämta talen i rätt ordning innan tiden tar slut','🏰','slott rum tal ordning ekvation tid nyckel','Spelhörnan'],
 ['spel/affaren/','Affären','Stå i kassan, räkna ihop och ge växel','🏪','butik kiosk kassa växel pengar handla priser','Spelhörnan'],
 ['spel/#bub','Bubbelskjutaren','Skjut bubblor med rätt svar','🫧','bubblor poppa skjuta världar havet','Spelhörnan'],
 ['spel/#tower','Tornbygget','Svara rätt och bygg tornet mot månen','🏗️','torn kran balk bygga','Spelhörnan'],
 ['spel/#mem','Memory','Hitta paren, själv eller mot en vän','🃏','minnesspel par två spelare kort','Spelhörnan'],
 ['spel/#tug','Dragkampen','Räkna snabbast och dra repet','🪢','rep dra två spelare robot','Spelhörnan'],
 ['spel/racerbanan/','Racerbanan','Kör rally, lös matte och tävla i mästerskapet','🏎️','bil race garage tävling','Spelhörnan'],
 ['spel/#frog','Grodhoppet','Hoppa med grodan','🐸','groda hopp tallinje','Spelhörnan'],
 ['hundraruta/#verktyg','Hundrarutan (verktyg)','Markera tal och hoppa','💯','hundra ruta verktyg hoppa','Verktygslådan'],
 ['verktyg/tallinjen/','Tallinjen','Hoppa fram och tillbaka på en tallinje','📏','tallinje hoppa addition subtraktion','Verktygslådan'],
 ['verktyg/kulramen/','Kulramen','Räkna med röda och vita kulor','🔴','kulram räknehjälp kulor tio tiokompisar','Verktygslådan'],
 ['verktyg/brakvaggen/','Bråkväggen','Bråkstavar från en hel till tolftedelar','🧱','bråk vägg stavar procent decimal linjal','Verktygslådan'],
 ['verktyg/klockan/','Klockan (verktyg)','Dra i visarna och mät tid','🕒','klocka visare mäta tid tidsblock','Verktygslådan'],
 ['tiobas/','Tiobas','Träklossar: ental, tiostavar, hundraplattor och tusenkuber','🧱','tiobasmaterial klossar ental tiotal hundratal tusental växla','Verktygslådan'],
 ['geometri/#spegel','Spegelmåla','Rita, och spegeln ritar andra halvan','🪞','symmetri rita kalejdoskop spegel måla','Verktygslådan'],
 ['matte/','Matematik','Alla matteövningar, spel och verktyg','🔢','matte matematik räkna tal ämne','Ämnen'],
 ['svenska/','Svenska','Ord, stavning, läsning och sagor','📖','svenska ord stavning läsa skriva ämne','Ämnen'],
 ['ovriga/rymdlabbet/','Rymdlabbet','Planeterna, stjärnorna, årstiderna och svarta hål','🔭','rymd rymden planeter stjärnor solen månen svarta hål ämne','Ämnen'],
 ['no/','NO','Rymden, kroppen, naturen och tekniken','🔬','no naturorienterande ämnen fysik biologi kemi natur teknik rymden kroppen vatten el','Ämnen'],
 ['so/','SO','Kartor, historia, samhälle och religion','🗺️','so samhälle kartor länder geografi ämne','Ämnen'],
 ['specialare/','Specialare','Minilektioner om spännande ämnen','🎁','specialare minilektioner filmer mysterier','Ämnen'],
 ['fler/','Fler ämnen','Logik, kod, pengar och musik','🧩','ämnen andra ämnen logik digitalt pengar musik bild','Ämnen'],
 ['extra/','Extra','Saker att göra själv: optiska illusioner, pyssel och mer','✨','extra pyssel illusion skriva ut göra själv bonus','Ämnen'],
 ['ovriga/ordgomma/','Ordgömman','Hitta de gömda orden i tio teman','🔤','ordsök ord gömda bokstäver tema','Svenska'],
 ['skriv-ut/klockan.html','Klockan: skriv och rita (utskrift)','Skriv ut nya klockblad: läs av och rita visarna, med facit och QR-kod','🖨️','klockan klocka skriva ut utskrift blad arbetsblad rita visarna digital tid facit generator','Matte'],
 ['skriv-ut/mattelabyrint.html','Mattelabyrint (utskrift)','Träna multiplikationstabellerna: skriv ut en labyrint där man går genom tal i en tabell','🖨️','mattelabyrint labyrint tabell multiplikation skriva ut utskrift blad arbetsblad facit generator','Matte'],
 ['sagobyggaren/#skrivblad','Skrivblad till Sagobyggaren (utskrift)','Tjugofem bildserier att skriva ut med skrivrader bredvid bilderna','🖨️','skrivblad sagobyggaren saga berättelse bildserie skriva ut utskrift blad skrivrader','Svenska'],
 ['skriv-ut/seriesidor.pdf','Seriesidor (utskrift)','Tjugofem A4-sidor med serierutor, pratbubblor, tankebubblor och skrivrader','🖨️','serie serier seriesida serieruta seriemall serietidning pratbubbla tankebubbla rita skriva ut utskrift blad','Svenska'],
 ['skriv-ut/ordjakt.html','Ordjakt med egna ord (utskrift)','Skriv in veckans ord och skriv ut en ordjakt med facit','🖨️','ordjakt ordletare bokstavsruta ord egna ord veckans ord skriva ut utskrift blad arbetsblad facit generator','Svenska'],
 ['skriv-ut/multiplikation.html','Multiplikationsprov och tabellhäfte (utskrift)','Skriv ut veckans prov på tid eller ett tabellhäfte med facit','🖨️','multiplikation prov veckans prov tabeller tabellhäfte gångertabellen multiplikationstabellen skriva ut utskrift facit på tid mängdträning','Matte'],
 ['skriv-ut/arshjul.html','Årshjulet (utskrift)','Skriv ut ett runt årshjul med veckonummer, röda dagar, högtider, månens faser och egna händelser','🗓️','årshjul kalender år läsår planering runt cirkel veckonummer röda dagar högtider månens faser fullmåne skriva ut utskrift affisch','Skriv ut'],
 ['uppdrag/#skapa','Uppdrag till klassen','Välj övningar i ordning och visa en QR-kod. Eleverna skannar och får sina uppdrag','📋','uppdrag läxa lista spellista qr qr-kod kod skanna klassen elever välja övningar ordning dagens pass veckans lärare tavla projektor','Lärare'],
 ['larare/utgang.html','Exit tickets','En fråga i taget på tavlan: eleven svarar och går ut, sedan nästa','🚪','utgångsbiljett exit ticket exit tickets lektionsslut avslut fråga projektor tavla klassen egna frågor reflektion lärare','Lärare'],
 ['skriv-ut/talmaskin.html','Talmaskinen (utskrift)','Skriv ut tallinjer, talrutor och tiorutor som du själv ställer in','📏','tallinje tallinjer talruta hundraruta tioruta tiorutor skriva ut utskrift blad mall tom tallinje steg negativa tal tejpa ihop','Matte'],
 ['skriv-ut/raknekort.html','Räknekort (utskrift)','Skriv ut dubbelsidiga räknekort att klippa ut: addition, subtraktion, multiplikation och division','🃏','räknekort kort klippkort flashcards snabbkort addition subtraktion multiplikation division tabeller dubbelsidig skriva ut utskrift a4 generator','Matte'],
 ['skriv-ut/hundraruta.html','Hundrarutan med hål (utskrift)','Skriv ut en ny hundraruta med slumpade hål, med facit','🖨️','hundraruta hål skriva ut utskrift blad arbetsblad facit slumpa tal 100 saknade tal','Matte'],
 ['handstil/blad.html','Övningsblad för handstil','Skriv ut blad med bokstäver, siffror, ord och namn att öva handstil','🖨️','handstil övningsblad skriva ut utskrift blad skrivövning bokstäver namn siffror skrivstil tryckbokstäver','Svenska'],
 ['handstil/','Handstil','Öva att skriva bokstäver med fingret eller pennan: tryckbokstäver och skrivstil','✏️','handstil skriva skrivstil tryckbokstäver bokstäver alfabetet penna spåra följa stigen skrivövning svenska','Svenska'],
 ['meningsbyggaren/','Meningsbyggaren','Sätt orden i rätt ordning, stor bokstav och skiljetecken','🧩','mening meningar ord ordning stor bokstav punkt frågetecken utropstecken skiljetecken grammatik skriva svenska','Svenska'],
 ['verb/','Verb','Hitta orden som säger vad någon gör','🏃','verb görord handling springa äta ordklass ordklasser grammatik svenska','Svenska'],
 ['substantiv/','Substantiv','Hitta orden för saker, djur och människor','🐕','substantiv namnord ordklass ordklasser grammatik svenska','Svenska'],
 ['adjektiv/','Adjektiv','Hitta orden som berättar hur något är','🌈','adjektiv beskrivande ord ordklass ordklasser grammatik svenska','Svenska'],
 ['ordfargaren/','Ordfärgaren','Färga verb, substantiv och adjektiv','🎨','ordfärgaren ordklasser verb substantiv adjektiv färga grammatik svenska','Svenska'],
 ['sorteraord/','Sortera orden','Sortera orden i lådor: verb, substantiv eller adjektiv','🧺','sortera orden lådor verb substantiv adjektiv ordklass ordklasser grammatik svenska','Svenska'],
 ['ordregn/','Ordregn','Ord faller från himlen: fånga dem i rätt låda på 60 sekunder','🌧️','ordregn spel fånga ord verb substantiv adjektiv ordklass ordklasser grammatik svenska','Svenska'],
 ['vemgorvad/','Vem gör vad?','Hitta den som gör något i meningen och ordet som säger vad som händer','🔎','mening meningar subjekt verb vem vad gör gör vad ordklass grammatik svenska','Svenska'],
 ['delameningar/','Dela upp i meningar','En text utan punkter: hitta var varje mening slutar','✂️','mening meningar dela upp punkt frågetecken utropstecken stor bokstav text skiljetecken svenska','Svenska'],
 ['ordkedjan/','Ordkedjan','Skriv ett ord som börjar på sista bokstaven i förra ordet','⛓️','ordkedja ord bokstav kedja katt tak kaka ordlek svenska stava','Svenska'],
 ['ordgissning/','Ordgissning','Gissa det hemliga ordet, grönt gult grått, som Wordle','🔤','wordle gissa ord bokstäver ordlek ledtråd svenska stava','Svenska'],
 ['dubbelteckning/','Dubbelteckning','Katt eller kat? Dra rätt bokstäver till bilden','✍️','dubbelteckning stavning dubbla konsonanter katt kat ck k stava svenska kort vokal lång vokal bild','Svenska'],
 ['sagobyggaren/','Sagobyggaren','tjugo bildserier om vardag, fabler och fantasi – skriv din egen saga','📖','saga berättelse skriva bok bildserie vardag fabler fantasi mysterier kompisar vänskap sagobok','Svenska'],
 ['knepigaljud/','Knepiga ljud','ng, tj, sj och ck: välj rätt bokstäver till bilden','🔊','stavning ljud ng tj sj ck kiwi kyss skjorta stjärna nyckel stava','Svenska'],
 ['ovriga/ordgatan/','Ordgåtan','Läs ledtråden och gissa ordet','❓','ordgåta ledtråd gissa ord krysslösning','Svenska'],
 ['ovriga/hogfrekventa/','Högfrekventa ord','De 200 vanligaste orden, blixtläs och hitta ordet','📖','läsa ord blixtläsning helordsläsning ord på en minut läsfel mikrofon','Svenska'],
 ['ovriga/bokstaver/','Bokstäver','Kolla av vilka bokstäver man kan','🔤','bokstäver ljud abc läsinlärning','Svenska'],
 ['ovriga/lasflyt/','Läsflyt','Läs en kort text flera gånger med en vuxen','📖','läsa text flyt upprepad läsning','Svenska'],
 ['ovriga/rita/','Draw it!','Rita ordet på engelska så gissar datorn','🎨','engelska rita gissa quick draw glosor','Engelska'],
 ['oandliga/','Oändliga duken','Rita oändliga zoom-bilder med penslar, fyllpensel, lager, opacitet, lasso och zoom-film','🎨','oändliga duken infinite zoom rita måla bild konst pensel lager opacitet lasso film video skapa','Bild'],
 ['ovriga/rymdlabbet/#film-zoomin','Zooma in (film)','Animerad film från handen in till cellen, DNA, atomen och kvarkarna','🔬','zooma in film cell hud dna atom atomkärna proton neutron kvark kvarkar storlek skala liten mikroskop kropp','NO'],
 ['ovriga/rymdlabbet/#film-zoom','Zooma ut i universum (film)','Film från jorden ut till Vintergatan, galaxerna och det kosmiska nätet','🔭','zooma ut film universum jorden månen solsystemet vintergatan galax laniakea kosmiska nätet ljusår storlek skala','NO'],
 ['ovriga/rymdlabbet/','Rymdlabbet','Solsystemet, dag och natt, månens faser och mer','🔭','rymden planeter måne stjärnor svarta hål årstider förmörkelse universum galax jättar','NO'],
 ['engelska/','Engelska','Ämnet engelska: lyssna, prata och bygg monster','🇬🇧','engelska english ämne språk','Engelska'],
 ['hello/','Hello!','Prata engelska med ditt djur: lyssna på frågan och välj rätt svar','👋','hello hej engelska english prata samtal fråga svar how are you how old nice to meet you hälsa dialog','Engelska'],
 ['varkatten/','Var är katten?','Lyssna på engelska och flytta katten: in, on, under, behind, between','🐱','var är katten where is the cat engelska english prepositioner lägesord in on under behind between next to in front of lyssna','Engelska'],
 ['monsterfabriken/','Monsterfabriken','Lyssna på engelska och bygg monstret: ögon, armar, färger','👾','monster monsterfabriken engelska english lyssna färger siffror kroppsdelar body eyes arms legs colours','Engelska'],
 ['tornverkstan/','Tornverkstan','Bygg ett torn av trä, stål och rep: så högt som möjligt, en vattentank på toppen och storm.','🗼','torn tornbygge bygga kraft krafter tyngd triangel fackverk vind storm stag rep vattentorn kikärtor tandpetare konstruktion teknik hållfasthet','NO'],
 ['brobygget/','Brobygget','Bygg en bro av väg, trä, stål och stålvajer och testa hur tunga fordon den bär.','🌉','bro broar bygga brobygge kraft krafter tyngd balans triangel fackverk hängbro snedkabelbro valv konstruktion teknik hållfasthet lastbil','NO'],
 ['flytasjunka/','Lasta båten','Få järn att flyta, lasta ett fartyg så att det klarar vågorna och bygg ett eget skrov.','🚢','lasta båten flyta sjunka flyter sjunker lyftkraft arkimedes densitet täthet vatten båt fartyg skrov fysik teknik NO balans tyngdpunkt','NO'],
 ['vattenkretslopp/','Vattnets kretslopp','Följ en droppe, styr sol, vind och kyla och gräv en brunn ner till grundvattnet.','💧','vattnets kretslopp avdunstning moln regn flod hav snö vatten sol nederbörd grundvatten brunn bäck vind vårflod växter väder','NO'],
 ['kontinentdrift/','Kontinentaldrift','Res 500 miljoner år bakåt på en 3D-glob, följ Sverige och pussla ihop Pangaea.','🌍','kontinentaldrift plattektonik pangaea kontinenter jordskorpan wegener indien himalaya atlanten geografi NO SO','NO'],
 ['elkrets/','Elkretsen','Koppla lampor, brytare och motor, följ strömmen och läs kopplingsscheman.','💡','el elektricitet krets ström lampa batteri brytare serie parallell kortslutning motstånd motor kopplingsschema symboler natur fysik NO','NO'],
 ['sjon/','Sjön','Bygg en näringskedja och rädda en sjö där något har gått fel.','🌊','sjö näringskedja näringsväv ekosystem alger vattenloppor mört gädda fiskgjuse kretslopp nedbrytare natur biologi simulering','NO'],
 ['anatomi/','Människokroppen i 3D','Skelett, muskler, organ, blodkärl och nerver','🫀','kroppen anatomi skelett muskler hjärta lungor tarmar hjärnan nerver blodkärl ben organ njurar ögon','NO'],
 ['varlden/','Pluggparken-världen','Gå runt på en ö i 3D med ditt djur, hoppa in i portaler, ta uppdrag och besök Matte-parken','🏝️','värld ö 3d portal hoppa spel öppen värld djur utforska uppdrag park matte-parken prydnader stjärnor','Utforska'],
 ['sammaplats/','Samma plats, 10 000 år','Dra i tiden: isen smälter, landet höjer sig och en by blir stad','🏞️','istiden inlandsis landhöjning stenåldern bronsåldern järnåldern vikingatiden medeltiden 1600-talet 1800-talet historia forntid arkeolog gräva fynd röse gravhög sågverk hav strand norrland','SO'],
 ['kommunen/','Styr kommunen','Fördela skattepengarna i en stad i 3D och se om du blir omvald','🏛️','kommun region stat skatt budget politik val samhälle samhällskunskap kommunfullmäktige skola omsorg demokrati rösta staden bygga','SO'],
 ['kallkollen/','Källkollen','Var källdetektiv: beskurna bilder, avsändare, falska nyheter och rykten','🔎','källkritik källa nyheter fake falsk fejk reklam bluff rykte internet nätet bild beskära tidning medier media sant sanning detektiv ai','SO'],
 ['religioner/','Religionernas rum','Stig in i kyrka, moské, synagoga, hindutempel och buddhistiskt tempel i 3D','🕊️','religion religioner kristendom islam judendom hinduism buddhism kyrka moské synagoga tempel bibel koranen tora gud altare mihrab menora ganesha buddha världsreligioner tro','SO'],
 ['vikingatiden/','Vikingaresan','Styr ett vikingaskepp från Birka till Island eller Miklagård. Köp, sälj och rista en runsten','⚓','vikingaresan vikingar vikingatiden handel birka hedeby miklagård island gotland runsten karta segla handelsresa skepp långskepp runor tor odin historia sverige','SO'],
 ['rutnat/','Rutnät och koordinater','Gräv efter skatten på kartan. Tryck på rätt ruta, läs av och gå rätt väg.','🗺️','rutnät koordinater karta bokstav siffra skattkarta geometri','Matte'],
 ['demokrati/','Demokrati','Led klassrådet, räkna rösterna och se vad som fick majoritet. Val och rättigheter.','🗳️','demokrati rösta röstning klassråd majoritet val riksdag regeringen lag rättigheter barnkonventionen samhälle','SO'],
 ['engelskaord/','Engelska ord','Lyssna och tryck på rätt bild, bygg ordet och para ihop.','🇬🇧','engelska english ord glosor lyssna stava djur färger tal kroppen hello thank you fraser','Engelska'],
 ['klockanengelska/','Klockan på engelska','Ställ klockan på half past three och bygg klockslaget av engelska ord.','⏰','klockan engelska time clock oclock half past quarter','Engelska'],
 ['ovriga/solsystemet/','Solsystemet i 3D','Res bland planeterna och ut i universum','🪐','planeter solen jorden månen vintergatan resa stockholm','NO'],
 ['larare/','Klasstavlan','Interaktiv whiteboard för klassrummet: Du behöver, timer, lyckohjul, post-it, ljudnivå och video','🍎','klasstavlan lärare lärarsida tavla whiteboard projektor timer lyckohjul post-it ljudnivå instruktioner lektion klassrum','Lärare'],
 ['tidslinjen/','Tidslinjen','Sätt bilder i rätt tid, känn hur länge sedan det var och lös ledtrådar','⏳','historia tid tidslinje stenåldern vikingatiden medeltiden vasa årtal förr ledtrådar detektiv släkt släktträd mitt liv generation','SO'],
 ['ovriga/sverigekartan/','Sverigekartan','Landskap, städer och älvar','🗺️','landskap städer älvar djur blommor vapen karta sverige','SO'],
 ['ovriga/europa/','Europakartan','Europas länder, huvudstäder och flaggor','🌍','länder huvudstäder flaggor karta europa','SO'],
 ['ovriga/varlden/','Världskartan','Världsdelar, världshav och var djuren bor','🌐','världsdelar hav djur karta världen mercator storlek','SO'],
 ['ovriga/pengar/','Pengar och sparande','Spargris, sparkonto eller fond? Tidsmaskinen','💰','sparande aktier fonder bitcoin ränta ekonomi privatekonomi','Privatekonomi'],
 ['schack/','Schack','Lär dig pjäserna, hitta matt och spela mot datorn','♟️','pjäser matt matt i ett drag matt i två drag mattmönster parti slutspel äventyr ö kung dam torn springare löpare bonde klocka två spelare','Logik och strategi'],
 ['gissastorlek/','Hur stor är den?','Gissa storleken: dra i den röda tills den är lika stor som den blå','📏','gissa storlek uppskatta skala djur dinosaurier byggnader planeter jämföra längd höjd','Spel'],
 ['fylltillstrecket/','Fyll till kanten','Fyll till kanten, men inte mer: släpp när du tror att glaset är fullt','🥛','hälla fylla glas volym deciliter dl uppskatta känsla mätglas gardin pourly','Spel'],
 ['trerirad/','Tre i rad','Få tre i rad före datorn eller en kompis','⭕','kryss och ring luffarschack fyra i rad två spelare','Logik och strategi'],
 ['ovriga/ansiktsloppan/','Ansiktsloppan','Gör en loppa med ett ansikte på: ta ett foto, skriv ut och vik. Munnen öppnas och stängs','👄','loppa himmel och helvete pyssel vika papper ansikte foto skriv ut mun','Extra · Pyssel'],
 ['rostlabbet/','Röstlabbet','Forma en röst, sjung på pianot, beatboxa och lyssna på djurens röster','🎙️','chimera röst ljud vokaler tunga käke läppar synt viska sjunga tonhöjd experiment piano sång blinka lilla karaoke beatbox trummor djur elefant säl alligator fågel infraljud','Extra · Ljudexperiment'],
 ['extra/trummaskin/','Musiklabbet','Gör en egen låt med trummaskin, melodi, loopstation, röster och effekter, och spara den som mp3 eller dela med en länk','🥁','trummaskin musik rytm trummor trumma beat sequencer stegsekvenser samples synt tempo dj gamla inspelningar library loop loopstation mikrofon melodi bas mp3 låt sample pads röster effekter slicer of congress','Fler ämnen · Musik'],
 ['extra/hornillusion/','Hörnillusioner','Skriv ut tre blad, tejpa dem i ett hörn och se en kub sväva ut ur väggen. Bara rätt från en plats','👁️','optisk illusion hörn kub 3d perspektiv anamorfos skriva ut tejpa vägg tak golv pdf','Extra · Optiska illusioner'],
 ['sudoku/','Sudoku','Fyll rutnätet så att varje siffra eller djur finns en gång i varje rad, kolumn och ruta','🔢','sudoku siffror djur rutnät logik pussel 4x4 6x6 9x9','Logik och strategi'],
 ['trafikstockning/','Trafikstockning','Skjut bilarna ur vägen och släpp ut den röda bilen: 40 pussel','🚗','rush hour bilar parkering skjutpussel logik trafik väg','Logik och strategi'],
 ['ovriga/tangentbord/','Tangentbordet','Lär dig skriva med rätt fingrar','⌨️','skriva tangenter tiofingersystemet alfabetet ordregnet spel skjuta ord','Digitalt'],
 ['ovriga/kodverkstan/','Kodverkstan','Bygg program med block och styr ditt djur','🧩','kodning kod programmera programmering scratch block algoritm spel klon kloner kostym exempel remixa film bilder egen bild','Digitalt'],
 ['specialare/','Specialare','Minilektioner om coola saker','🎁','lektioner filmer fakta mysterium ledtrådar','Utforska']
];
/*LEKTIONER-START*/
const LEK=[
 ["specialare/#v/titanic","Titanic","Minilektion · Historia","🚢","Historia lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/bermuda","Bermudatriangeln","Minilektion · Historia","🔺","Historia lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/himlen","Varför är himlen blå?","Minilektion · Natur","🌤️","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/marianer","Det djupaste stället","Minilektion · Natur","🌊","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/vulkan","Så fungerar en vulkan","Minilektion · Natur","🌋","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/svartahal","Svarta hål","Minilektion · Rymden","🕳️","Rymden lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/dinosaurier","Dinosaurierna","Minilektion · Natur","🦖","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/pyramid","Pyramiderna i Egypten","Minilektion · Historia","🏜️","Historia lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/blaval","Blåvalen","Minilektion · Natur","🐋","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/manen","Månen","Minilektion · Rymden","🌙","Rymden lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/regnbage","Så blir en regnbåge","Minilektion · Natur","🌈","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/bin","Bin och honung","Minilektion · Natur","🐝","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/vasa","Regalskeppet Vasa","Minilektion · Historia","⚓","Historia lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/everest","Mount Everest","Minilektion · Natur","🏔️","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/illusioner","Hjärnan luras","Minilektion · Hjärnan","👁️","Hjärnan lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/dygn","Dygnet på andra planeter","Minilektion · Rymden","🪐","Rymden lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/antarktis","Antarktis","Minilektion · Natur","🐧","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/snabbast","De snabbaste djuren","Minilektion · Natur","🦅","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/hjarnan","Din hjärna","Minilektion · Kroppen","🧠","Kroppen lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/kroppen","Snabbfakta om kroppen","Minilektion · Kroppen","🫀","Kroppen lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/blixt","Åska och blixt","Minilektion · Natur","⚡","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/stora-tal","Miljon, miljard och biljon","Minilektion · Tal","🔢","Tal lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/kontinenter","Kontinenterna rör sig","Minilektion · Natur","🗺️","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/norrsken","Norrsken","Minilektion · Rymden","🌌","Rymden lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/atom","Allt är gjort av atomer","Minilektion · Tal","⚛️","Tal lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/nobel","Nobelpriset","Minilektion · Historia","🏅","Historia lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/bitcoin","Bitcoin","Minilektion · Samhälle","🪙","Samhälle lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/digerdoden","Digerdöden","Minilektion · Historia","🐀","Historia lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/elfte","11 september 2001","Minilektion · Historia","🕊️","Historia lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/vanallen","Strålningsbältena runt jorden","Minilektion · Rymden","🛰️","Rymden lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/kvant","Kvantfysik","Minilektion · Fysik","⚛️","Fysik lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/pirater","Pirater","Minilektion · Historia","🏴‍☠️","Historia lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/petrichor","Varför luktar det så speciellt när det regnar?","Minilektion · Natur","🌧️","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/hajar","Hajar","Minilektion · Natur","🦈","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/morkmateria","Mörk materia","Minilektion · Rymden","🌌","Rymden lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/vikingar","Vikingarna","Minilektion · Historia","⚔️","Historia lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/blackfisk","Bläckfisken","Minilektion · Natur","🐙","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/iss","Rymdstationen ISS","Minilektion · Rymden","🧑‍🚀","Rymden lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/mammutar","Ullhårsmammuten","Minilektion · Natur","🦣","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/penicillin","Penicillinet","Minilektion · Kroppen","💊","Kroppen lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/jast","Så jäser brödet","Minilektion · Natur","🍞","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/dans","Dans genom tiderna","Minilektion · Historia","💃","Historia lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/webb","James Webb-teleskopet","Minilektion · Rymden","🔭","Rymden lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/sjokablar","Internet ligger på havsbotten","Minilektion · Tal","🌐","Tal lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/chip","Mikrochipet","Minilektion · Tal","🖥️","Tal lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/mars","Robotar på Mars","Minilektion · Rymden","🤖","Rymden lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/gps","Så vet mobilen var du är","Minilektion · Tal","📍","Tal lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/vaccin","Hur vaccin fungerar","Minilektion · Kroppen","💉","Kroppen lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/leonardo","Leonardo da Vinci","Minilektion · Historia","🎨","Historia lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/ananas","Ananasen äter tillbaka","Minilektion · Natur","🍍","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/smaklokar","Smaklökarna","Minilektion · Kroppen","👅","Kroppen lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/orkan","Orkaner","Minilektion · Natur","🌀","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/krakatau","Krakatau 1883","Minilektion · Historia","🌋","Historia lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/tjernobyl","Tjernobyl","Minilektion · Historia","☢️","Historia lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/svampar","Svampar","Minilektion · Natur","🍄","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/spinnande","Därför spinner katter","Minilektion · Natur","🐱","Natur lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/raket","Hur fungerar en raket?","Minilektion · Rymden","🚀","Rymden lektion bildspel film mysterium","Specialare"],
 ["specialare/#v/curie","Marie Curie","Minilektion · Historia","👩‍🔬","Historia lektion bildspel film mysterium","Specialare"],
 ["specialare/#g/storlek","Storleksresan","Prova själv · Zooma steglöst från en atom till hela universum.","🔭","Rymden prova själv interaktiv","Specialare"],
 ["specialare/#g/optiska","Optiska illusioner","Prova själv · Ställ in, mät hur fel du hade och ta isär illusionen.","👁️","Hjärnan prova själv interaktiv","Specialare"],
 ["specialare/#g/svarthal","Inuti ett svart hål","Prova själv · En film i sju steg: flykthastighet, händelsehorisonten och vad som händer med den som faller in.","🕳️","Rymden prova själv interaktiv","Specialare"],
 ["specialare/#g/pengar","Pengar i skala","Prova själv · Hur hög blir en stapel med en miljard kronor? Gissa och bygg den i 3D.","💰","Tal prova själv interaktiv","Specialare"],
 ["specialare/#g/ritloop","Oändlig ritloop","Prova själv · Rulla kugghjul som ritar mönster, eller rita med speglar.","🌀","Skapa prova själv interaktiv","Specialare"],
 ["specialare/#g/udda","Hitta den udda","Prova själv · Alla är lika utom en. Hur liten skillnad kan du se?","🔍","Hjärnan prova själv interaktiv","Specialare"],
 ["specialare/#g/djuret","Hitta djuret","Prova själv · Mästare på att gömma sig. Zooma in och leta, och se knepet de använder.","🐆","Hjärnan prova själv interaktiv","Specialare"],
 ["specialare/#g/tid","Hur lång är 10 sekunder?","Prova själv · Prova din inre klocka i lugn, i stress och med en uppgift.","⏱️","Hjärnan prova själv interaktiv","Specialare"]
];
/*LEKTIONER-SLUT*/
LEK.forEach(l=>IDX.push(l));
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const E=IDX.map(r=>({u:r[0],n:r[1],t:r[2],i:r[3],p:r[5]||'',nn:norm(r[1]),nw:norm(r[1]).split(' '),kw:norm(r[4]||'').split(' ').filter(Boolean),tw:norm(r[2]+' '+(r[5]||'')).split(' ').filter(Boolean)}));
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;const m=[];for(let i=0;i<=a.length;i++){m[i]=[i];}for(let j=1;j<=b.length;j++)m[0][j]=j;
  for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return m[a.length][b.length];}
/* siffror i sökningen: 100 hittar Hundrarutan, 10 hittar tiokompisar och tiotal osv. */
const NUM={'1':['ett'],'2':['tva'],'3':['tre'],'4':['fyra'],'5':['fem'],'6':['sex'],'7':['sju'],'8':['atta'],'9':['nio'],
 '10':['tio','tiokompisar','tiotal'],'20':['tjugo'],'50':['femtio'],'100':['hundra','hundrarutan'],'1000':['tusen','tusental'],'1000000':['miljon']};
function tokScore(t,e){
  let b=tokScore1(t,e);
  if(NUM[t])for(const sy of NUM[t])b=Math.max(b,Math.round(tokScore1(sy,e)*.95));
  return b;
}
function tokScore1(t,e){
  if(/^\d+$/.test(t)){if(e.kw.includes(t))return 120;if(e.nw.includes(t))return 90;return e.tw.includes(t)?14:0;}
  if(e.nn.startsWith(t))return 100;
  let best=0;
  for(const w of e.nw){if(w===t)best=Math.max(best,90);else if(w.startsWith(t))best=Math.max(best,80);else if(t.length>=3&&w.includes(t))best=Math.max(best,40);}
  for(const w of e.kw){if(w===t)best=Math.max(best,70);else if(w.startsWith(t))best=Math.max(best,55);else if(t.length>=4&&w.includes(t))best=Math.max(best,30);}
  for(const w of e.tw){if(w===t)best=Math.max(best,14);else if(w.startsWith(t))best=Math.max(best,10);}
  if(!best&&t.length>=5){const mx=t.length>=7?2:1;
    for(const w of e.nw.concat(e.kw)){if(lev(w.slice(0,t.length),t)<=mx){best=Math.max(best,18);break;}}}
  return best;
}
function sok(q){
  const ts=norm(q).split(' ').filter(x=>x.length>1||/\d/.test(x));if(!ts.length)return [];
  const out=[];
  for(const e of E){let s=0,ok=true;for(const t of ts){const x=tokScore(t,e);if(!x){ok=false;break;}s+=x;}
    if(ok)out.push([s,e]);}
  out.sort((a,b)=>b[0]-a[0]||a[1].n.localeCompare(b[1].n,'sv'));
  return out.slice(0,14).map(x=>x[1]);
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const SNABB=['klockan/','multiplikation/','schack/','ovriga/rymdlabbet/','spel/','specialare/'];
let ov=null,sel=0,res=[];
function css(){if(document.getElementById('sok-css'))return;const s=document.createElement('style');s.id='sok-css';s.textContent=`
.sok-ov{position:fixed;inset:0;z-index:100000;background:rgba(8,12,24,.72);backdrop-filter:blur(5px);display:flex;justify-content:center;align-items:flex-start;padding:max(8vh,16px) 14px 14px;font-family:"Baloo 2","Trebuchet MS",system-ui,sans-serif}
.sok-box{width:100%;max-width:560px;background:#fff;color:#1D2B53;border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.5);overflow:hidden;display:flex;flex-direction:column;max-height:84vh}
.sok-in{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:2px solid #E6EDFB}
.sok-in span{font-size:1.4rem}.sok-in input{flex:1;border:0;outline:0;font:inherit;font-size:1.2rem;color:inherit;background:none;min-width:0}
.sok-in button{border:0;background:#EAF3FF;color:#1D2B53;border-radius:999px;width:34px;height:34px;font-size:1rem;cursor:pointer}
.sok-list{overflow:auto;padding:8px;margin:0;list-style:none}
.sok-list a{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:14px;text-decoration:none;color:inherit}
.sok-list a:hover,.sok-list a.on{background:#EAF3FF}
.sok-list .ic{flex:none;width:44px;height:44px;border-radius:12px;background:#F3F6FD;display:grid;place-items:center;font-size:1.6rem}
.sok-list .tx{display:flex;flex-direction:column;min-width:0}.sok-list b{font-size:1.05rem;line-height:1.15}.sok-list small{color:#5E6A85;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sok-list .pl{margin-left:auto;flex:none;font-size:.72rem;font-weight:700;color:#3D5AFE;background:#E8EDFF;border-radius:999px;padding:1px 9px}
.sok-hint{padding:14px 18px;color:#5E6A85}
.sok-chips{display:flex;flex-wrap:wrap;gap:8px;padding:0 16px 14px}.sok-chips button{border:0;background:#EAF3FF;color:#1D2B53;border-radius:999px;padding:6px 14px;font:inherit;font-weight:700;cursor:pointer}
html[data-tema="mork"] .sok-box{background:#1C2540;color:#EEF2FA}html[data-tema="mork"] .sok-in{border-color:#2D3A5E}html[data-tema="mork"] .sok-in button,html[data-tema="mork"] .sok-chips button{background:#2A3658;color:#EEF2FA}
html[data-tema="mork"] .sok-list a:hover,html[data-tema="mork"] .sok-list a.on{background:#2A3658}html[data-tema="mork"] .sok-list .ic{background:#2A3658}html[data-tema="mork"] .sok-list small,html[data-tema="mork"] .sok-hint{color:#9FAECB}html[data-tema="mork"] .sok-list .pl{background:#2A3658;color:#9DB8FF}
`;document.head.appendChild(s);}
function rita(){
  const q=ov.querySelector('input').value,list=ov.querySelector('.sok-list'),hint=ov.querySelector('.sok-extra');
  res=q.trim()?sok(q):[];sel=0;
  if(!q.trim()){list.innerHTML='';hint.innerHTML='<div class="sok-hint">Skriv vad du letar efter, till exempel <i>klockan</i>, <i>gånger</i> eller <i>schack</i>.</div><div class="sok-chips">'+SNABB.map(u=>{const e=E.find(x=>x.u===u);return `<button data-u="${esc(u)}">${e.i} ${esc(e.n)}</button>`;}).join('')+'</div>';return;}
  if(!res.length){list.innerHTML='';hint.innerHTML='<div class="sok-hint">Hittade ingenting. Prova ett annat ord, till exempel namnet på ämnet.</div>';return;}
  hint.innerHTML='';
  list.innerHTML=res.map((e,i)=>`<li><a href="${ROT+e.u}" class="${i?'':'on'}" data-i="${i}"><span class="ic">${e.i}</span><span class="tx"><b>${esc(e.n)}</b><small>${esc(e.t)}</small></span><span class="pl">${esc(e.p)}</span></a></li>`).join('');
}
function mark(){ov.querySelectorAll('.sok-list a').forEach((a,i)=>{a.classList.toggle('on',i===sel);if(i===sel)a.scrollIntoView({block:'nearest'});});}
function close(){if(ov){ov.remove();ov=null;document.removeEventListener('keydown',key,true);}}
function key(e){
  if(!ov)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}
  else if(e.key==='ArrowDown'){e.preventDefault();if(res.length){sel=(sel+1)%res.length;mark();}}
  else if(e.key==='ArrowUp'){e.preventDefault();if(res.length){sel=(sel-1+res.length)%res.length;mark();}}
  else if(e.key==='Enter'){const e0=res[sel];if(e0){e.preventDefault();location.href=ROT+e0.u;}}
}
function open(){
  if(ov)return;css();
  ov=document.createElement('div');ov.className='sok-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Sök');
  ov.innerHTML='<div class="sok-box"><div class="sok-in"><span aria-hidden="true">🔍</span><input type="search" placeholder="Sök övning, spel eller ämne …" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Sök"><button aria-label="Stäng">✕</button></div><div class="sok-extra"></div><ul class="sok-list"></ul></div>';
  document.body.appendChild(ov);
  const inp=ov.querySelector('input');inp.oninput=rita;
  ov.querySelector('button').onclick=close;
  ov.addEventListener('mousedown',e=>{if(e.target===ov)close();});
  ov.addEventListener('click',e=>{const b=e.target.closest('[data-u]');if(b)location.href=ROT+b.dataset.u;});
  document.addEventListener('keydown',key,true);
  rita();setTimeout(()=>inp.focus(),30);
}
window.MPSok={open,close,sok,IDX};
})();
