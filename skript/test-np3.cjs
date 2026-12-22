/* Nationella prov: kollar de riktiga uppgifterna, generatorerna och sammanslagningen i konto.js. Kör: node skript/test-np3.cjs */
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");process.chdir(path.join(__dirname,".."));
const las=n=>fs.readFileSync(n,"utf8").replace(/"use strict";/,"");
const box={fs,fel:[],console};vm.createContext(box);
vm.runInContext(["karna","gamla","uppgifter"].map(n=>las(`np3/${n}.js`)).join("\n")+`
const e=(id,m)=>fel.push(id+": "+m);
const losa=f=>({num:()=>String(f.a),col:()=>String(f.a),txt:()=>f.a[0],time:()=>fmtT(Math.floor(f.a/60),f.a%60),mc:()=>f.a,sel:()=>f.a,multi:()=>f.a,slots:()=>f.a,line:()=>f.tal,stap:()=>f.a,sten:()=>f.a,kval:()=>["0,2","2,2"],rut:()=>f.a,vrid:()=>f.a[0],par:()=>f.items.map((_,j)=>{const x=f.a.find(x=>x.includes(j));return x[0]===j?x[1]:x[0]})}[f.k]||(()=>null))();
const fri=f=>["free","self"].includes(f.k)||f.k==="sel"&&f.a<0||f.k==="multi"&&!f.a.length;
function prova(id,q){
  const u=[...q.html.matchAll(/@@(\\d+)@@/g)].map(m=>+m[1]);if(u.length!==q.fields.length||new Set(u).size!==u.length)e(id,"fälten stämmer inte med texten");
  if(/undefined|NaN|\\[object|\\{\\d+\\}/.test(q.html+q.facit))e(id,"trasig text");if(!q.facit)e(id,"facit saknas");
  const g=gradeQ(q,q.fields.map(losa));q.fields.forEach((f,j)=>{if(!fri(f)&&g[j]!==true)e(id,"facit rättas som fel, fält "+j);if(f.k==="num"&&!(f.a>=0&&Number.isInteger(f.a)))e(id,"svaret är inget helt tal");if(["mc","multi"].includes(f.k)&&!(f.k==="multi"&&!f.a.length)&&new Set(f.opts).size!==f.opts.length)e(id,"två likadana val")});
  if(gradeQ(q,q.fields.map(()=>null)).some(x=>x))e(id,"tomt svar blir rätt");
}
let n=0;for(const k in EXAMS)for(const q of EXAMS[k]){n++;prova(q.id,q);if(!fs.existsSync("np3/sidor/"+k+"-"+q.sida+".jpg"))e(q.id,"sidbild saknas")}
for(const k in EXAMS)if(!fs.existsSync("np3/prov/"+k+".pdf"))e(k,"pdf saknas");
new Set(JSON.stringify(EXAMS).match(/bilder\\/\\w+\\.webp/g)).forEach(f=>{if(!fs.existsSync("np3/"+f))e(f,"bilden saknas")});
let m=0;for(const o of OMRN)for(const s in OMR[o][3])for(let i=0;i<150;i++){m++;const fr=i*7919+m,q=nyUppgift(o,s,fr);if(q.html!==nyUppgift(o,s,fr).html)e(q.id,"samma frö ger olika uppgift");prova(o+"."+s+" ("+fr+")",q)}
console.log(n+" riktiga och "+m+" nya uppgifter provade");`,box);
const src=las("konto.js"),b2={};vm.createContext(b2);vm.runInContext(src.slice(src.indexOf("function progressOf"),src.indexOf("const snap="))+";this.f=merge;",b2);
const sl=(k,a,b)=>JSON.parse(b2.f({[k]:JSON.stringify(a)},{[k]:JSON.stringify(b)})[k]);
const r=sl("np3-resultat",{x:{r:1,t:2,d:5},y:{r:1,t:2,d:1}},{y:{r:2,t:2,d:9},z:{r:1,t:1,d:1}});if(r.x.d!==5||r.y.d!==9||!r.z)box.fel.push("np3-resultat slås ihop fel");
const o=sl("np3-omraden",{tid:{r:1,t:9,s:[]}},{tid:{r:1,t:3,s:[]},tal:{r:1,t:1,s:[]}});if(o.tid.t!==9||!o.tal)box.fel.push("np3-omraden slås ihop fel");
if(box.fel.length){console.log(box.fel.slice(0,30).join("\n"));process.exit(1)}console.log("Allt stämmer");
