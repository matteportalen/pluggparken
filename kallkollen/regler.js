/* Källkollen: reglerna utan grafik. Beskärningen och ryktets spridning. */
/* hur stor del av saken (x0,y0,x1,y1) syns i ramen (x,y,b,h). Allt i 0–1 av hela bilden */
export const syns=(s,r)=>{const b=Math.max(0,Math.min(s[2],r.x+r.b)-Math.max(s[0],r.x)),h=Math.max(0,Math.min(s[3],r.y+r.h)-Math.max(s[1],r.y));return b*h/((s[2]-s[0])*(s[3]-s[1]))};
/* ger null om ramen är rätt, annars texten som hjälper */
export const kollaRam=(u,mark,r)=>{for(const[n,t]of Object.entries(u.utan))if(syns(mark[n],r)>.08)return t;for(const[n,t]of Object.entries(u.med))if(syns(mark[n],r)<(u.del||.7))return t;return r.b>.72?"Ramen är väldigt stor. Gör den mindre, så att man ser det rubriken handlar om.":null};
/* ryktet: g={n:antal, k:[[i,j]…]}, s=Set som tror på ryktet, v=Set som kollar källan. Ett steg: alla grannar får höra det */
export const grannar=g=>{const a=Array.from({length:g.n},()=>[]);g.k.forEach(([i,j])=>{a[i].push(j);a[j].push(i)});return a};
export const sprid=(a,s,v)=>{const ny=[];for(const i of s)for(const j of a[i])if(!s.has(j)&&!v.has(j)&&!ny.includes(j))ny.push(j);return ny};
/* flest som går att skydda om man väljer en i varje steg. Ger [antal som slipper, valen] */
export function losning(g,start,per=1,tak=200000){const a=grannar(g);let bast=-1,vag=[],nr=0;
  const kvar=(s,v)=>{const S=new Set(s),q=[...s];while(q.length)for(const j of a[q.pop()])if(!S.has(j)&&!v.has(j)){S.add(j);q.push(j)}return g.n-S.size};
  const ga=(s,v,h)=>{if(nr++>tak)return;const nar=sprid(a,s,v);if(!nar.length){const t=g.n-s.size;if(t>bast){bast=t;vag=h}return}
    /* bäst gissning först: de som räddar flest direkt */const kand=[];for(let i=0;i<g.n;i++)if(!s.has(i)&&!v.has(i)){const w=new Set(v);w.add(i);kand.push([kvar(s,w)+(nar.includes(i)?.5:0),i])}kand.sort((x,y)=>y[0]-x[0]);
    for(const[,i]of kand.slice(0,7)){const w=new Set(v);w.add(i);if(per===2){const n2=[];for(let j=0;j<g.n;j++)if(!s.has(j)&&!w.has(j)){const z=new Set(w);z.add(j);n2.push([kvar(s,z)+(nar.includes(j)?.5:0),j])}n2.sort((x,y)=>y[0]-x[0]);for(const[,j]of n2.slice(0,4)){const z=new Set(w);z.add(j);const t=new Set(s);sprid(a,t,z).forEach(q=>t.add(q));ga(t,z,[...h,i,j])}}
      else{const t=new Set(s);sprid(a,t,w).forEach(q=>t.add(q));ga(t,w,[...h,i])}}};
  ga(new Set(start),new Set(),[]);return[bast,vag]}
