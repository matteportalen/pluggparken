/* Solens gång över Sverige och världen. Används av Dag och natt, Årstiderna och Stjärnhimlen.
   lut = jordaxelns lutning i grader (23,44 på riktigt; i Årstiderna kan man ändra den). Dagnummer 172 = 21 juni. */
export const DEG=Math.PI/180,LUT=23.44;
export const CITIES=[{n:'Malmö',lat:55.6,lon:13.0},{n:'Stockholm',lat:59.33,lon:18.07},{n:'Kiruna',lat:67.86,lon:20.23}];
export const now=new Date(),YEAR=now.getFullYear();
export const doyOf=d=>Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,1))/864e5)+1;
const MON=['januari','februari','mars','april','maj','juni','juli','augusti','september','oktober','november','december'];
export const dateOf=doy=>{const d=new Date(Date.UTC(YEAR,0,doy));return{d:d.getUTCDate(),m:d.getUTCMonth()};};
export const dateTxt=doy=>{const x=dateOf(doy);return`${x.d} ${MON[x.m]}`;};
// solens deklination: hur långt norr (+) eller söder (−) om ekvatorn solen står rakt ovanför. Störst vid midsommar.
export const declin=(doy,lut=LUT)=>Math.asin(Math.sin(lut*DEG)*Math.cos(2*Math.PI*(doy-172)/365.25));
// sommartid: sista söndagen i mars till sista söndagen i oktober
function lastSun(m){const d=new Date(Date.UTC(YEAR,m+1,0));d.setUTCDate(d.getUTCDate()-d.getUTCDay());return doyOf(new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));}
const DST=[lastSun(2),lastSun(9)];
export const tzOf=doy=>doy>=DST[0]&&doy<DST[1]?2:1;
export const solarOf=(clock,doy,c)=>clock-tzOf(doy)+c.lon/15; // soltid: kl 12 står solen högst
export const clockOf=(solar,doy,c)=>solar+tzOf(doy)-c.lon/15;
export function sunPos(c,doy,solar,lut){const d=declin(doy,lut),f=c.lat*DEG,H=(solar-12)*15*DEG,cd=Math.cos(d);
  const alt=Math.asin(Math.max(-1,Math.min(1,Math.sin(f)*Math.sin(d)+Math.cos(f)*cd*Math.cos(H))));
  const az=(Math.atan2(Math.sin(H)*cd,Math.cos(H)*Math.sin(f)*cd-Math.sin(d)*Math.cos(f))/DEG+180+360)%360;return{alt:alt/DEG,az};}
// solen räknas som uppe när mitten är 0,83° under horisonten (ljusets brytning), som i almanackan
export function dayInfo(c,doy,lut){const d=declin(doy,lut),f=c.lat*DEG,h0=-.833*DEG,x=(Math.sin(h0)-Math.sin(f)*Math.sin(d))/(Math.cos(f)*Math.cos(d));
  if(x<=-1)return{mid:true,len:24};if(x>=1)return{polar:true,len:0};const H=Math.acos(x)/DEG/15;return{len:2*H,rise:12-H,set:12+H};}
export const hhmm=h=>{h=((h%24)+24)%24;let H=Math.floor(h),M=Math.round((h-H)*60);if(M===60){H=(H+1)%24;M=0;}return`${String(H).padStart(2,'0')}.${String(M).padStart(2,'0')}`;};
export const durTxt=h=>{let H=Math.floor(h),M=Math.round((h-H)*60);if(M===60){H++;M=0;}return M?`${H} timmar och ${M} minuter`:`${H} timmar`;};
export function mix(a,b,k){const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*k)).join(',')})`;}
