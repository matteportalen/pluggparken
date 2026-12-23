/* Färdigheter: vilka uppgiftssorter som övar samma sak. Tipset "Öva mer på" bygger på dem.
   Varje sort i uppgifter.js ska stå i precis en färdighet (skript/test-np3.cjs kollar det).
   Namnet ska passa både i "Öva mer på: Talföljder" och "Nu går det bra med talföljder!".
   Ändra aldrig ett id: det är sparat hos eleverna (np3-omraden, "f:id"). */
"use strict";
const FARD=Object.fromEntries(Object.entries({
  tallinje:["Tallinjen","tal:pilen tal:linje"],
  storlek:["Talens storlek","tal:ordna tal:kort tal:siffror tal:narmast"],
  position:["Hundratal, tiotal och ental","tal:plats tal:grannar tal:stenar tal:lasstenar tal:byt tal:talkort"],
  avrunda:["Avrundning och överslag","tal:avrunda huvud:ungefar huvud:overslag"],
  rhaddsub:["Räknehändelser med addition och subtraktion","rakna:tillsammans rakna:resten rakna:langre rakna:borjan rakna:farre"],
  rhmuldiv:["Räknehändelser med multiplikation och division","rakna:grupper rakna:ganger rakna:dela rakna:rutor"],
  uttryck:["Att välja rätt uträkning","rakna:uttryck rakna:para"],
  hadd:["Addition i huvudet","huvud:addera"],
  hsub:["Subtraktion i huvudet","huvud:subtrahera"],
  mult:["Multiplikation","huvud:multiplicera"],
  div:["Division","huvud:dividera"],
  dubbla:["Dubbelt och hälften","huvud:dubbla"],
  saknas:["Tal som saknas","huvud:saknas huvud:till100"],
  likhet:["Likhetstecknet","huvud:likheter huvud:jamfor huvud:tecken huvud:skriv"],
  uppadd:["Uppställning med minnessiffra","stall:add2 stall:add3 stall:jamnt stall:addtext"],
  uppsub:["Uppställning med växling","stall:sub2 stall:subtio stall:subhundra stall:sub3 stall:subtext"],
  klocka:["Klockan","tid:klockan"],
  tidrakna:["Att räkna med tid","tid:framme tid:kvart tid:taget tid:kvar tid:hurlange tid:entimme tid:varv"],
  tidord:["Minuter, dagar och månader","tid:ungefar tid:fakta tid:manader tid:almanacka"],
  former:["Geometriska former","geo:formnamn geo:pastaende geo:beskriv geo:bygga"],
  omkrets:["Omkrets","geo:omkrets geo:likaomkrets"],
  area:["Area","geo:area geo:likaarea"],
  symmetri:["Symmetri","geo:spegla geo:symlinje"],
  volym:["Liter och deciliter","geo:liter geo:hinkar geo:halvliter"],
  langd:["Längd","geo:linjalen geo:skala geo:langdordning"],
  enhet:["Rätt enhet","geo:enhet geo:matord"],
  kod:["Koder och kartor","monst:kod monst:hemligt monst:karta geo:skattkarta geo:ritakarta"],
  monster:["Mönster","monst:upprepa monst:bokstaver monst:ring monst:torn monst:upprepning"],
  talfoljd:["Talföljder","monst:talfoljd monst:gomda monst:regel monst:stege"],
  bildtal:["Att räkna ut vad bilden är värd","monst:varde monst:kottar geo:vagen"],
  diagram:["Tabeller och diagram","data:strecktabell data:bygg data:las data:hopp data:cirkel"],
  chans:["Chans","data:chans data:pasen data:hjulet"],
  del:["Delar och bråk","prob:andel prob:fjardedelar prob:markera prob:delfarg"],
  pdubbelt:["Problem med dubbelt och hälften","prob:dubbelt prob:faren prob:tretal prob:saknas prob:lador prob:recept"],
  pmuldiv:["Problem med multiplikation och division","prob:sorter prob:hoppen prob:pasar prob:racker prob:lag prob:rad"],
  pengar:["Problem med pengar","prob:affaren prob:tillbaka prob:mjolk prob:franborjan"],
  flera:["Problem med flera svar","prob:treolika prob:muffins prob:ben prob:askar data:kombinera"],
  ledtrad:["Kluriga ledtrådar","prob:sant prob:lopp prob:aldrar prob:jamna"]
}).map(([id,[namn,s]])=>[id,{namn,sorter:s.split(" ")}]));
/* Övningar på resten av sajten som tränar samma sak. ?del= öppnar rätt nivå (samma nycklar som delar.js). */
const FARDLANK={
  tallinje:["prickatalet/","📍","Pricka talet"],storlek:["talverkstan/?del=l:3","🛠️","Sifferkort"],position:["talverkstan/?del=l:2","🛠️","Hundratal, tiotal och ental"],avrunda:["talverkstan/?del=l:5","🛠️","Avrunda"],
  rhaddsub:["raknehandelser/?del=l:1","💬","Räknehändelser"],rhmuldiv:["raknehandelser/?del=l:3","💬","Räknehändelser"],uttryck:["raknehandelser/?del=l:4","💬","Räknehändelser"],
  hadd:["talverkstan/?del=l:7","🛠️","Addera i huvudet"],hsub:["talverkstan/?del=l:8","🛠️","Subtrahera i huvudet"],mult:["multiplikation/","✖️","Multiplikation"],div:["division/","➗","Division"],dubbla:["talverkstan/?del=l:6","🛠️","Dubbelt och hälften"],
  saknas:["vagen/?del=l:2","⚖️","Vågen"],likhet:["vagen/?del=l:3","⚖️","Vågen"],
  uppadd:["uppstallning/?del=l:2","🧮","Uppställning"],uppsub:["uppstallning/?del=l:4","🧮","Uppställning"],
  klocka:["klockan/","🕒","Klockan"],tidrakna:["klockan/?del=l:mata","🕒","Mäta tid"],tidord:["kalendern/","📅","Kalendern"],
  former:["geometri/?del=a:former","📐","Former"],omkrets:["geometri/?del=a:matt","📐","Omkrets och area"],area:["geometri/?del=a:matt","📐","Omkrets och area"],symmetri:["geometri/?del=a:symmetri","📐","Symmetri"],
  volym:["matning/?del=l:4","📏","Volym"],langd:["matning/?del=l:2","📏","Längd"],enhet:["matning/?del=l:5","📏","Vilken enhet?"],kod:["rutnat/","🗺️","Rutnät och koordinater"],
  monster:["talfoljd/?del=l:8","🐸","Bygg mönstret"],talfoljd:["talfoljd/","🐸","Talföljder"],bildtal:["gomda/?del=l:1","🕵️","Gömda tal"],diagram:["diagram/?del=l:3","📊","Läs av diagrammet"],chans:["chansen/","🎲","Chansen"],
  del:["brak/?del=a:antal","🍕","Del av antal"],pdubbelt:["raknehandelser/?del=l:5","💬","Dubbelt så många"],pmuldiv:["raknehandelser/?del=l:6","💬","Två steg"],pengar:["spel/affaren/","🛒","Affären"],
  flera:["kluringar/?del=l:3","🧠","Hitta alla sätt"],ledtrad:["kluringar/?del=l:1","🧠","Djuren i kö"]
};
const FARDAV=Object.fromEntries(Object.entries(FARD).flatMap(([id,f])=>f.sorter.map(s=>[s,id])));
