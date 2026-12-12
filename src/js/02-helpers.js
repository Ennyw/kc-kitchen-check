/* ================= helpers ================= */
// ?test keeps everything in a separate database, so the test suite never touches a kitchen's real records
const TEST=new URLSearchParams(location.search).has('test'),KEY='mise-kitchen-v3'+(TEST?'-test':''), MIN=60000, HOUR=3600000, DAY=86400000;
// problems the tablet hits are kept on it (the last 50), so whoever looks after KC can see what went wrong
const ERR_KEY='kc-errors'+(TEST?'-test':'');
const errorLog=()=>{try{return JSON.parse(localStorage.getItem(ERR_KEY)||'[]')}catch(e){return[]}};
function logError(where,e){try{const a=errorLog();a.push({ts:Date.now(),where,msg:String(e&&e.message||e||'unknown').slice(0,300)});localStorage.setItem(ERR_KEY,JSON.stringify(a.slice(-50)))}catch(_){}}
addEventListener('error',e=>logError('page',e.error||e.message));
addEventListener('unhandledrejection',e=>logError('background',e.reason));
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// ids key each record in the database, so they come from the crypto generator (80 bits): two records never share one
const uid=()=>[...crypto.getRandomValues(new Uint8Array(10))].map(b=>b.toString(16).padStart(2,'0')).join('');
const sum=a=>a.reduce((x,y)=>x+(+y||0),0);
const first=n=>String(n||'').split(/[ (]/)[0];
const initials=n=>String(n||'?').replace(/\(.*\)/,'').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase();
const fmtTime=ts=>new Date(ts).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
const fmtDate=ts=>new Date(ts).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
const longDate=ts=>new Date(ts).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const fmtT=t=>t==null||t===''?'':Number(t).toFixed(1)+'°C';
const sod=(ts=Date.now())=>{const d=new Date(ts);d.setHours(0,0,0,0);return d.getTime()};
const dayKey=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
// a clock time on the day of base. Set on the calendar, not as midnight plus minutes, which is an hour out on
// the two days the clocks change
const hm=(s,base=Date.now())=>{const [h,m]=String(s).split(':').map(Number),d=new Date(base);d.setHours(h,m||0,0,0);return d.getTime()};
// 23:59 on the day d days after base: a use-by time, which must land on the right date whatever the clocks do
const dayEnd=(days,base=Date.now())=>{const d=new Date(base);d.setDate(d.getDate()+days);d.setHours(23,59,0,0);return d.getTime()};
const fmtDur=ms=>{ms=Math.max(0,ms);const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),ss=s%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}`:`${m}:${String(ss).padStart(2,'0')}`};
const fmtLeft=ms=>{const m=Math.round(Math.abs(ms)/MIN);const t=m>=60?`${Math.floor(m/60)}h ${m%60}m`:`${m}m`;return t};
const curSlot=()=>new Date().getHours()<14?'AM':'PM';

