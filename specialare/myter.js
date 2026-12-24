/* Myter i filmernas ruta: MYTER[lektion] = [myten (fortsätter på "Många tror att …"), så är det, källa, prova]. En till tre per film, bara sådant som många verkligen tror och som är kollat mot en källa. */
const MYTER={
hajar:[
 ["en haj känner lukten av en enda droppe blod flera kilometer bort","Hajar har bra luktsinne, men inte så bra. De bästa kan känna en droppe i ungefär så mycket vatten som ryms i en liten pool.","https://www.aip.org/inside-science/shark-smell-myth-found-fishy"],
 ["alla hajar dör om de slutar simma","En del måste simma för att få syre. Andra kan ligga stilla på botten och pumpa vatten genom gälarna.","https://www.amnh.org/explore/news-blogs/sharks-rays-myths"]],
blixt:[
 ["blixten aldrig slår ner två gånger på samma ställe","Höga och spetsiga saker träffas om och om igen. Skyskrapan Empire State Building i New York får många blixtar varje år.","https://www.noaa.gov/stories/5-striking-facts-versus-myths-about-lightning-you-should-know"],
 ["bilens gummidäck skyddar mot blixten","Det är metallen runt om som skyddar. Den leder strömmen förbi dig och ner i marken. Därför ska rutorna vara stängda, och en cabriolet duger inte.","https://www.weather.gov/safety/lightning-cars"],
 ["blixten bara är farlig när det regnar","En blixt kan slå ner över en mil från ovädret. Hör du åskan är den så nära att du ska gå in.","https://www.weather.gov/safety/lightning-myths"]],
hjarnan:[
 ["vi bara använder tio procent av hjärnan","Du använder hela hjärnan, men inte alla delar lika mycket hela tiden. Den jobbar även när du sover.","https://www.scientificamerican.com/article/5-common-myths-about-the-brain/"],
 ["man är antingen vänsterhjärnad eller högerhjärnad","Hjärnans halvor är bra på lite olika saker, men de samarbetar hela tiden. Ingen halva bestämmer vem du är.","https://www.mcgill.ca/oss/article/health/learning-stop-teaching-learning-myths"]],
svartahal:[
 ["svarta hål suger i sig allt som en dammsugare","De drar i saker med tyngdkraft, precis som stjärnor gör. Byttes solen mot ett lika tungt svart hål skulle jorden fortsätta i samma bana, men det skulle bli mörkt och kallt.","https://imagine.gsfc.nasa.gov/educators/blackholes/imagine/page26.html"],
 ["solen blir ett svart hål till slut","Solen är för liten. Om flera miljarder år sväller den i stället upp till en röd jättestjärna.","https://www.nasa.gov/specials/what-is-a-black-hole/"]],
vulkan:[
 ["lavan kommer från jordens mitt","Den kommer inte alls så djupt ifrån. Berget smälter högt upp i manteln eller långt ner i jordskorpan.","https://education.nationalgeographic.org/resource/magma-role-rock-cycle/"],
 ["askan är rester av något som brunnit","Vulkanaska är pyttesmå vassa bitar av sten och glas. De bildas när gas spränger sönder magman.","https://pubs.usgs.gov/fs/fs027-00/"]],
iss:[
 ["det inte finns någon tyngdkraft på rymdstationen","Tyngdkraften där är nästan lika stark som här, ungefär 90 procent. Astronauterna svävar för att de och stationen faller runt jorden tillsammans.","https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-grades-5-8/"],
 ["man lätt ser Kinesiska muren från rymden","Muren är lång men smal, och den har nästan samma färg som marken. Astronauter har letat utan att hitta den med blotta ögat.","https://www.scientificamerican.com/article/is-chinas-great-wall-visible-from-space/"]],
pyramid:[
 ["slavar byggde pyramiderna","Forskare har hittat arbetarnas bagerier och gravar vid Giza. Mycket tyder på att de var egyptiska arbetare som fick mat och lön, och att många var bönder.","https://www.pbs.org/wgbh/nova/article/who-built-the-pyramids/"]],
mars:[
 ["Mars är het eftersom den är röd","Mars är iskall. Det kan bli ner mot 150 minusgrader. Färgen kommer från järn som har rostat i sten och damm.","https://science.nasa.gov/mars/facts/"]],
bin:[
 ["alla bin dör när de sticks","Honungsbiet gör ofta det, för gadden har hullingar och fastnar i huden. Humlor är också bin, men de har slät gadd och överlever.","https://www.westernsydney.edu.au/news-centre/stories/2024/opinion-most-bees-dont-die-after-stinging-and-other-surprising-bee-facts"],
 ["alla bin gör honung och bor i kupor","De flesta sorters bin lever ensamma. Honan bygger ett eget litet bo, till exempel i marken.","https://extension.usu.edu/planthealth/research/beginners-guide-to-common-native-bees"]],
blaval:[
 ["valar sprutar vatten ur hålet på ryggen","Hålet är valens näsa. Det som sprutar upp är mest varm andedräkt som blir till dimma, som när du andas ut på vintern.","https://ocean.si.edu/ocean-life/marine-mammals/humpback-whale-spout"],
 ["valar är fiskar","De är däggdjur, precis som du. De andas luft, föder levande ungar och ger dem mjölk."]],
vikingar:[
 ["vikingarna hade hjälmar med horn","Ingen har hittat en vikingahjälm med horn. Hornen blev populära på 1800-talet, i teater och opera."],
 ["vikingarna aldrig tvättade sig","De hade kammar och badade. Ordet lördag kommer troligen från ett ord som betyder badardag."],
 ["alla vikingar var krigare","De flesta var bönder, fiskare, hantverkare eller handelsmän."]],
dinosaurier:[
 ["alla dinosaurier dog ut","Dagens fåglar är dinosaurier. En höna hör till den gren som överlevde.","https://www.amnh.org/dinosaurs/dinosaur-facts"],
 ["Stegosaurus och T. rex levde samtidigt","Stegosaurus levde många miljoner år innan T. rex dök upp. De kunde aldrig ha träffats.","https://www.amnh.org/dinosaurs/dinosaur-facts"],
 ["flygödlor var dinosaurier","Flygödlorna var en egen grupp kräldjur. De levde samtidigt som dinosaurierna, så det är lätt att blanda ihop dem.","https://www.amnh.org/dinosaurs/types-of-dinosaurs"]],
manen:[
 ["jordens skugga ger månen dess faser","Vi ser olika mycket av månens solbelysta sida när den rör sig runt jorden. Jordens skugga når månen bara vid en månförmörkelse.","https://science.nasa.gov/moon/top-moon-questions/"],
 ["månen bara syns på natten","Månen kan vara uppe samtidigt som solen. Då syns den på den blå himlen, mitt på dagen.","https://science.nasa.gov/moon/top-moon-questions/"],
 ["månens baksida alltid är mörk","Baksidan har också dag och natt. När det är nymåne får den som mest solljus.","https://science.nasa.gov/moon/top-moon-questions/"]],
kroppen:[
 ["blodet i venerna är blått","Blodet är alltid rött. Vener kan se blå ut för att ljuset ändras när det går genom huden.","https://www.nigms.nih.gov/biobeat/2019/02/roses-are-red-and-so-is-blood"],
 ["en vuxen har fler ben än en bebis","Det är tvärtom. När barnet växer växer en del av benen ihop.","https://www.niams.nih.gov/health-topics/educational-resources/health-lesson-learning-about-bones"],
 ["blodet hämtar syre i hjärtat","Hjärtat pumpar blodet till lungorna. Där tar blodet upp syre innan det åker ut i kroppen.","https://www.nhlbi.nih.gov/health/heart/anatomy"]],
smaklokar:[
 ["man bara känner sött längst fram på tungan","Smaklökar som känner sött finns på flera delar av tungan. Det gäller de andra smakerna också.","https://www.nidcd.nih.gov/health/taste-disorders"],
 ["all smak sitter i munnen","När du tuggar kommer dofter upp till näsan inifrån munnen. Därför smakar maten mindre när du är täppt.","https://www.nidcd.nih.gov/health/taste-disorders"]],
regnbage:[
 ["alla ser samma regnbåge","Var du står avgör vilka droppar som skickar ljus till dina ögon. Kompisen bredvid ser ljus från andra droppar.","https://www.nesdis.noaa.gov/about/k-12-education/optical-phenomena/what-causes-rainbow"],
 ["en regnbåge alltid är en halv cirkel","Marken är i vägen för resten. Högt uppifrån kan man ibland se hela cirkeln.","https://www.nesdis.noaa.gov/about/k-12-education/optical-phenomena/what-causes-rainbow"],
 ["en dubbel regnbåge är två likadana bågar","Den yttre bågen har färgerna i omvänd ordning, med rött längst in. Där har ljuset studsat två gånger i dropparna.","https://www.nesdis.noaa.gov/about/k-12-education/optical-phenomena/what-causes-rainbow"]],
himlen:[
 ["himlen är blå för att den speglar havet","Det är luften som gör det. Den sprider blått ljus åt alla håll, mycket mer än rött.","https://spaceplace.nasa.gov/blue-sky/en/"],
 ["solens ljus bara har en färg","I solljuset finns alla regnbågens färger blandade. Ett prisma kan dela upp dem.","https://science.nasa.gov/learn/heat/resource/colors-of-sunlight-mini-experiments/"]],
illusioner:[
 ["ögat ser allt som är framför det","Där synnerven lämnar ögat finns inga celler som känner ljus. Platsen kallas blinda fläcken. Hitta din egen här:","https://www.exploratorium.edu/snacks/blind-spot","blind"],
 ["man skulle se ett svart hål vid blinda fläcken","Hjärnan fyller i det som saknas med det som finns runt omkring. Därför märker du den aldrig.","https://www.exploratorium.edu/snacks/blind-spot"]]
};
