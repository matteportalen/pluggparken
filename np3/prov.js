/* Fyra egna övningsprov med samma upplägg som de riktiga delproven B–G. Varje uppgift är område:sort:frö ur uppgifter.js.
   Samma frö ger alltid samma uppgift. Ändras en sort i uppgifter.js ändras den alltså även här: titta igenom provet då. */
"use strict";
const PROV={
  1:{B:"Tal och tallinjer",C:"Räknehändelser",D:"Tid och volym",E:"Problemlösning",F:"Uppställning",G:"Mönster och huvudräkning"},
  2:{B:"Tabeller och diagram",C:"Räknehändelser",D:"Former, omkrets och area",E:"Problemlösning",F:"Tal och uppställning",G:"Delar och huvudräkning"},
  3:{B:"Mönster och koder",C:"Räknehändelser",D:"Symmetri, vikt och läge",E:"Problemlösning",F:"Uppställning",G:"Ordning och huvudräkning"},
  4:{B:"Chans, mönster och likheter",C:"Räknehändelser",D:"Tid och mätning",E:"Problemlösning",F:"Uppställning",G:"Tal och huvudräkning"}
};
const BANK={},EXAMS=Object.fromEntries(Object.entries({
  "prov1-B":"tal:ordna:16600 tal:plats:16607 tal:grannar:16614 tal:linje:16621 tal:linje:16628 tal:pilen:16635 tal:pilen:16694 rakna:para:16649 tal:kort:16656",
  "prov1-C":"rakna:tillsammans:16700 rakna:resten:16707 rakna:langre:16714 rakna:borjan:16721 rakna:farre:16728 rakna:grupper:16735 rakna:ganger:16742 rakna:dela:16749",
  "prov1-D":"tid:framme:16800 tid:kvart:16807 tid:ungefar:16814 tid:fakta:16821 tid:manader:16828 geo:halvliter:16835 geo:enhet:16868 geo:liter:16849 geo:hinkar:16856",
  "prov1-E":"prob:sorter:16900 prob:treolika:16907 prob:pasar:16914 prob:franborjan:16921 prob:hoppen:16928 prob:affaren:16935 prob:tretal:16942",
  "prov1-F":"stall:add2:17000 stall:add3:17007 stall:jamnt:17014 stall:add3:17021 stall:addtext:17028 stall:subtio:17035 stall:sub2:17042 stall:subhundra:17049 stall:sub3:17056 stall:subtext:17063",
  "prov1-G":"monst:upprepa:17100 monst:upprepa:17107 monst:kod:17114 monst:bokstaver:17121 monst:ring:17128 monst:varde:17135 monst:kottar:17142 huvud:addera:17149 huvud:dividera:17156 huvud:saknas:17163",
  "prov2-B":"data:strecktabell:26600 data:bygg:26607 data:hopp:26614 data:las:26621 data:chans:26628 data:cirkel:26635",
  "prov2-C":"rakna:tillsammans:26700 rakna:resten:26707 rakna:langre:26727 rakna:borjan:26721 rakna:farre:26728 rakna:grupper:26748 rakna:ganger:26755 rakna:dela:26749",
  "prov2-D":"geo:formnamn:26800 geo:pastaende:26807 geo:beskriv:26814 geo:omkrets:26821 geo:omkrets:26841 geo:likaomkrets:26835 geo:area:26842 geo:likaarea:26849 geo:bygga:26856",
  "prov2-E":"prob:sorter:26913 prob:faren:26907 prob:andel:26914 prob:andel:26921 prob:muffins:26928 prob:racker:26935 prob:sant:26942 prob:saknas:26949",
  "prov2-F":"tal:lasstenar:27000 tal:stenar:27007 tal:talkort:27014 tal:byt:27021 tal:siffror:27028 stall:add2:27035 stall:add3:27042 stall:addtext:27088 stall:subtio:27056 stall:sub3:27063 stall:subhundra:27070",
  "prov2-G":"huvud:ungefar:27100 prob:lag:27107 prob:markera:27114 prob:delfarg:27121 prob:fjardedelar:27128 huvud:overslag:27135 huvud:addera:27142 huvud:subtrahera:27149 huvud:saknas:27156",
  "prov3-B":"monst:upprepa:36600 monst:bokstaver:36607 monst:ring:36614 monst:hemligt:36621 monst:karta:36628 monst:kottar:36635 monst:upprepning:36642 huvud:likheter:36649",
  "prov3-C":"rakna:tillsammans:36817 rakna:resten:36707 rakna:langre:36727 rakna:uttryck:36721 rakna:uttryck:36728 huvud:skriv:36735 huvud:tecken:36742 rakna:farre:36749",
  "prov3-D":"geo:skattkarta:36800 geo:ritakarta:36807 geo:symlinje:36814 geo:spegla:36821 geo:spegla:36828 geo:matord:36861 geo:enhet:36842 geo:vagen:36849",
  "prov3-E":"prob:recept:36900 prob:lador:36907 prob:aldrar:36914 prob:mjolk:36921 prob:jamna:36928 prob:rad:36935 prob:ben:36942",
  "prov3-F":"stall:add2:37000 stall:add3:37007 stall:jamnt:37014 stall:addtext:37060 stall:subtio:37028 stall:sub2:37035 stall:subhundra:37042 stall:sub3:37049 stall:subtext:37069",
  "prov3-G":"tal:narmast:37100 prob:lopp:37107 huvud:till100:37114 tal:avrunda:37121 huvud:dubbla:37128 huvud:multiplicera:37135 huvud:subtrahera:37142 huvud:saknas:37149",
  "prov4-B":"data:hjulet:46600 data:pasen:46607 data:kombinera:46614 monst:torn:46621 monst:torn:46628 monst:regel:46635 monst:talfoljd:46642 monst:gomda:46649 huvud:jamfor:46656",
  "prov4-C":"rakna:borjan:46700 rakna:grupper:46720 rakna:ganger:46714 rakna:rutor:46721 rakna:farre:46728 rakna:para:46735 huvud:skriv:46742 rakna:dela:46762",
  "prov4-D":"tid:klockan:46800 tid:taget:46807 tid:kvar:46814 tid:hurlange:46821 tid:varv:46828 tid:almanacka:46835 tid:entimme:46842 geo:linjalen:46849 geo:skala:46856 geo:langdordning:46863",
  "prov4-E":"prob:sorter:46900 prob:dubbelt:46907 prob:askar:46914 prob:tillbaka:46921 prob:andel:46941 prob:racker:46935 prob:tretal:46942",
  "prov4-F":"stall:add2:47000 stall:add3:47007 stall:addtext:47014 stall:subtio:47021 stall:subtext:47054 stall:subhundra:47035 stall:sub3:47042",
  "prov4-G":"tal:ordna:47100 tal:grannar:47107 tal:pilen:47114 tal:kort:47121 monst:stege:47128 huvud:multiplicera:47135 huvud:dividera:47142 huvud:saknas:47149",
}).map(([k,s])=>[k,s.split(" ").map(x=>({id:"g:"+x,omr:x.split(":")[0]}))]));
