/* Nationella prov: kollar generatorerna, övningsproven, de gamla proven i gamla-prov/ och sammanslagningen i konto.js. Kör: node skript/test-np3.cjs */
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");process.chdir(path.join(__dirname,".."));
const las=n=>fs.readFileSync(n,"utf8").replace(/"use strict";/,"");
const fel=[];
const hjalp=`
const e=(id,m)=>fel.push(id+": "+m);
const losa=f=>({num:()=>String(f.a),col:()=>String(f.a),txt:()=>f.a[0],time:()=>fmtT(Math.floor(f.a/60),f.a%60),mc:()=>f.a,sel:()=>f.a,multi:()=>f.a,slots:()=>f.a,line:()=>f.tal,stap:()=>f.a,sten:()=>f.a,kval:()=>["0,2","2,2"],rut:()=>f.a,vrid:()=>f.a[0],par:()=>f.items.map((_,j)=>{const x=f.a.find(x=>x.includes(j));return x[0]===j?x[1]:x[0]})}[f.k]||(()=>null))();
const fri=f=>["free","self"].includes(f.k)||f.k==="sel"&&f.a<0||f.k==="multi"&&!f.a.length;
function prova(id,q){
  const u=[...q.html.matchAll(/@@(\\d+)@@/g)].map(m=>+m[1]);if(u.length!==q.fields.length||new Set(u).size!==u.length)e(id,"fälten stämmer inte med texten");
  if(/undefined|NaN|\\[object|\\{\\d+\\}/.test(q.html+q.facit))e(id,"trasig text");if(!q.facit)e(id,"facit saknas");
  const g=gradeQ(q,q.fields.map(losa));q.fields.forEach((f,j)=>{if(!fri(f)&&g[j]!==true)e(id,"facit rättas som fel, fält "+j);if(f.k==="num"&&!(f.a>=0&&Number.isInteger(f.a)))e(id,"svaret är inget helt tal");if(["mc","multi"].includes(f.k)&&!(f.k==="multi"&&!f.a.length)&&new Set(f.opts).size!==f.opts.length)e(id,"två likadana val")});
  if(gradeQ(q,q.fields.map(()=>null)).some(x=>x))e(id,"tomt svar blir rätt");
}
`;
const kor=(filer,fore,kod)=>{const box={fs,fel,console};vm.createContext(box);vm.runInContext(fore+filer.map(n=>las("np3/"+n+".js")).join("\n")+hjalp+kod,box)};
/* den nya sidan: generatorerna och övningsproven */
kor(["karna","uppgifter","prov","fardigheter"],"",`
const fs2=Object.values(FARD).flatMap(f=>f.sorter);for(const o of OMRN)for(const s in OMR[o][3])if(fs2.filter(x=>x===o+":"+s).length!==1)e(o+":"+s,"ska stå i precis en färdighet i fardigheter.js");for(const x of fs2){const[o,s]=x.split(":");if(!OMR[o]||!OMR[o][3][s])e(x,"färdigheten har en sort som inte finns")}for(const k in FARDLANK)if(!FARD[k])e(k,"länken har en färdighet som inte finns");for(const k in FARD)if(!FARDLANK[k]||!fs.existsSync(FARDLANK[k][0].split("?")[0]+"index.html"))e(k,"färdigheten saknar länk till en övning");
let m=0,n=0;const bilder=new Set();for(const o of OMRN)for(const s in OMR[o][3])for(let i=0;i<150;i++){m++;const fr=i*7919+m,q=nyUppgift(o,s,fr);if(q.html!==nyUppgift(o,s,fr).html)e(q.id,"samma frö ger olika uppgift");if(/Nova|Troj/.test(q.html))e(q.id,"namn ur proven");(q.html+JSON.stringify(q.fields)).replace(/\\.\\.\\/(bilder\\/[\\w/]+\\.webp)/g,(_,b)=>bilder.add(b));prova(o+"."+s+" ("+fr+")",q)}
bilder.forEach(b=>{if(!fs.existsSync(b))e(b,"bilden saknas")});
for(const y in PROV)for(const b in PROV[y])if(!EXAMS["prov"+y+"-"+b])e(y+b,"delprov saknas");
const sedda=new Set();for(const k in EXAMS)for(const x of EXAMS[k]){n++;const[,o,s,f]=x.id.split(":");if(!OMR[o]||!OMR[o][3][s]){e(x.id,"sorten finns inte");continue}const q=nyUppgift(o,s,+f),h=s+q.html+JSON.stringify(q.fields);if(sedda.has(h))e(k+" "+x.id,"samma uppgift två gånger");sedda.add(h)}
console.log(m+" nya uppgifter och "+n+" i övningsproven provade, "+OMRN.reduce((a,o)=>a+Object.keys(OMR[o][3]).length,0)+" sorter");`);
/* den dolda sidan med gamla prov */
kor(["karna","gamla-prov/gamla","uppgifter"],'const NP3_GAMLA=true,NP3_ROT="../../";',`
let n=0;for(const k in EXAMS)for(const q of EXAMS[k]){n++;prova(q.id,q);if(!fs.existsSync("np3/gamla-prov/sidor/"+k+"-"+q.sida+".jpg"))e(q.id,"sidbild saknas")}
for(const k in EXAMS)if(!fs.existsSync("np3/gamla-prov/prov/"+k+".pdf"))e(k,"pdf saknas");
new Set(JSON.stringify(EXAMS).match(/bilder\\/\\w+\\.webp/g)).forEach(f=>{if(!fs.existsSync("np3/gamla-prov/"+f))e(f,"bilden saknas")});
console.log(n+" gamla provuppgifter provade");`);
const src=las("konto.js"),b2={};vm.createContext(b2);vm.runInContext(src.slice(src.indexOf("function progressOf"),src.indexOf("const snap="))+";this.f=merge;",b2);
const sl=(k,a,b)=>JSON.parse(b2.f({[k]:JSON.stringify(a)},{[k]:JSON.stringify(b)})[k]);
const r=sl("np3-resultat",{x:{r:1,t:2,d:5},y:{r:1,t:2,d:1}},{y:{r:2,t:2,d:9},z:{r:1,t:1,d:1}});if(r.x.d!==5||r.y.d!==9||!r.z)fel.push("np3-resultat slås ihop fel");
const o=sl("np3-omraden",{tid:{r:1,t:9,s:[]}},{tid:{r:1,t:3,s:[]},tal:{r:1,t:1,s:[]}});if(o.tid.t!==9||!o.tal)fel.push("np3-omraden slås ihop fel");
if(fel.length){console.log(fel.slice(0,30).join("\n"));process.exit(1)}console.log("Allt stämmer");
