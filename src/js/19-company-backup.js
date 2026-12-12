/* ================= company backup =================
   When the tablet is online, KC sends the records to a receiver the company owns (for example the Google Apps Script
   in docs/email-backup.gs), which emails them to the records address and can file a copy. Each send holds every record
   added since the last one, plus older records that gained a corrective action or a void since then, so the emails
   together make a complete copy. If a send fails (no Wi-Fi), KC keeps the records and tries again later. */
let bkBusy=false,bkCheckAt=0,bkFailAt=0;
// one day's diary for head office: what was done, what was missed, and failures still without a corrective action
function daySummary(d0){
  const S=state.settings,off=l=>S.lists?.[l]===false,rs=since(d0).filter(r=>!r.void&&r.ts<d0+DAY),n=S.units.length;
  const cl=l=>off(l)?'not used':rs.some(r=>r.kind==='checklist'&&r.list===l)?'done':'missed';
  const sl=s=>new Set(rs.filter(r=>r.kind==='temp'&&r.slot===s).map(r=>r.unitId)).size;
  const fails=rs.filter(r=>r.result==='fail'||r.result==='warn'),noAct=fails.filter(r=>!noteOf(r));
  const partial=d0===sod()&&Date.now()<hm(S.schedule.closeBy||'23:30');
  const lists={opening:cl('opening'),cleaning:cl('cleaning'),closing:cl('closing')};
  const missed=[sl('AM')<n&&`AM temps ${sl('AM')}/${n}`,!partial&&sl('PM')<n&&`PM temps ${sl('PM')}/${n}`,
    ...Object.entries(lists).filter(([l,v])=>v==='missed'&&!(partial&&l!=='opening')).map(([l])=>CHECKLISTS[l].name)].filter(Boolean);
  return{day:dayKey(d0),partial,amTemps:`${sl('AM')}/${n}`,pmTemps:`${sl('PM')}/${n}`,...lists,
    probes:rs.filter(r=>r.kind==='probe').length,deliveries:rs.filter(r=>r.kind==='goodsin').length,fails:fails.length,failsNoAction:noAct.length,
    noAction:noAct.slice(0,10).map(r=>{const[k,d,v]=describe(r);return`${fmtTime(r.ts)} ${k}: ${d} ${v}`.trim()}),
    wastage:Math.round(rs.filter(r=>r.kind==='waste').reduce((a,r)=>a+(+r.cost||0),0)*100)/100,missed,sealOk:verifyChain().ok}}
function bkDue(){const B=state.settings.backup,L=state.backupLog||{};if(!B?.url)return false;
  const now=Date.now();let due;
  if(B.every==='hour')due=now-HOUR;
  else{const close=hm(state.settings.schedule.closeBy||'23:30');due=now>=close?close:close-DAY}
  return!L.lastOk||L.lastOk<due}
async function sendBackup(mode='new'){
  const B=state.settings.backup,L=state.backupLog||(state.backupLog={});
  if(!B?.url||bkBusy)return null;if(navigator.onLine===false){L.err='Offline';return false}
  const from=L.upTo||0,to=Date.now(),changed=r=>(r.actionTs||0)>from||(r.void?.ts||0)>from;
  const recs=mode==='test'?[]:mode==='all'?state.records.slice():state.records.filter(r=>r.ts>=from&&r.ts<to||r.ts<from&&changed(r));
  const label=mode==='test'?'test':mode==='all'?'full history to '+dayKey(to):(from?fmtDate(from)+' '+fmtTime(from)+' to ':'all records to ')+fmtDate(to)+' '+fmtTime(to);
  // the diary for each day this send covers (up to a week), so head office sees missed checks, not just records
  const days=[];if(mode!=='test')for(let d=Math.max(sod(from||to),sod()-6*DAY);d<=sod();d+=DAY)days.push(daySummary(d));
  const body=JSON.stringify({kc:'records-backup',v:2,site:state.settings.site,label,key:B.key||'',count:recs.length,from,to,sealHead:verifyChain().head,anchor:anchorOut(),days,csv:csvOf(recs),records:recs,problems:errorLog().filter(e=>e.ts>from).slice(-20)});
  bkBusy=true;let ok=false,confirmed=false;
  try{
    try{const r=await fetch(B.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body});ok=r.ok;confirmed=r.ok;if(!r.ok)L.err='The receiver answered '+r.status;
      // the receiver answers 200 even when it refuses a send (a wrong key, say), so read what it said
      else{let j=null;try{j=await r.json()}catch(_){}if(j&&j.ok===false){ok=confirmed=false;L.err='The receiver refused it: '+String(j.error||'no reason given').slice(0,80)}}}
    // some receivers don't allow the browser to read their answer; the send still goes through, it just can't be confirmed
    catch(e){await fetch(B.url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body});ok=true}
  }catch(e){ok=false;L.err='Could not reach the receiver'}
  bkBusy=false;
  if(ok){L.err=null;L.confirmed=confirmed;if(mode!=='test'){L.lastOk=to;L.count=recs.length;if(mode==='new'||!L.upTo)L.upTo=to;state.lastBackup=to}else L.testOk=to}
  else{bkFailAt=Date.now();logError('backup',L.err)}
  save();return ok}
// checked once a minute from the clock; after a failure, waits 15 minutes before trying again
// with KC open in two windows, only one sends (the browser's lock), and it checks again once it holds the lock
function bkTick(){const now=Date.now();if(now-bkCheckAt<MIN||practice||TEST||DB.stale)return;bkCheckAt=now;
  if(!bkDue()||now-bkFailAt<=15*MIN)return;
  const go=()=>bkDue()&&!DB.stale?sendBackup('new').then(ok=>{if(ok&&curView()==='settings'&&!modalOpen())render()}):null;
  if(navigator.locks)navigator.locks.request('kc-backup',{ifAvailable:true},l=>l?go():null);else go()}
addEventListener('online',()=>{bkFailAt=0;bkCheckAt=0});
A.backupTest=async()=>{if(!state.settings.backup?.url){toast('Add the receiver address first','warn');return}
  toast('Sending a test…');const ok=await sendBackup('test');render();
  toast(ok?(state.backupLog.confirmed?'Test received. Check the records inbox.':'Test sent. Check the records inbox to confirm it arrived.'):`Test failed: ${state.backupLog.err||'no connection'}`,ok?'':'fail')};
A.backupAll=async()=>{if(!await askConfirm('Send the full history now?',`All ${state.records.length.toLocaleString()} records go to the company receiver in one file.`,'Send'))return;
  toast('Sending…');const ok=await sendBackup('all');render();toast(ok?'Full history sent':`Not sent: ${state.backupLog.err||'no connection'}`,ok?'':'fail')};
// hand the full history to the tablet's share sheet (email, Drive, Teams…) where the browser supports sharing files
A.shareAll=async()=>{const name=`kitchen-records-full-history-${dayKey(Date.now())}.csv`,f=new File([csvOf(state.records)],name,{type:'text/csv'}),
    fb=new File([await fullBackup()],backupName(),{type:'application/json'}),files=navigator.canShare?.({files:[fb,f]})?[fb,f]:[fb];
  if(navigator.canShare?.({files})){try{await navigator.share({files,title:`${state.settings.site} records`,text:`Full kitchen records from ${state.settings.site}`});state.lastBackup=Date.now();save();render()}catch(e){if(e.name!=='AbortError')toast('Could not share from here','warn')}}
  else A.downloadBackup()};
A.exportCsv=d=>{
  const day=new Date(ui.recDate+'T00:00').getTime(),from=d.v==='day'?day:sod()-29*DAY,to=d.v==='day'?day+DAY:Date.now()+DAY;
  const rows=d.v==='all'?state.records:state.records.filter(r=>r.ts>=from&&r.ts<to);
  download(`kitchen-records-${d.v==='day'?ui.recDate:d.v==='all'?'full-history-'+dayKey(Date.now()):'last-30-days'}.csv`,csvOf(rows)).then(ok=>{if(ok!==false)toast(`Exported ${rows.length} records`)});
};
// a value that starts like a formula (=, +, -, @, tab) would run when the file is opened in Excel or Sheets;
// a leading apostrophe makes it text. Plain numbers and readings such as -18.0°C are left as they are.
const csvSafe=s=>{s=String(s??'');return /^[=+\-@\t\r]/.test(s)&&!/^[+-]?\d+(\.\d+)?(°C)?$/.test(s)?"'"+s:s};
function csvOf(rows){
  const q=s=>`"${csvSafe(s).replace(/"/g,'""')}"`;
  return '\uFEFF'+['Date,Time,Staff,Type,Detail,Reading,Result,Corrective action / notes,Seal',...rows.map(r=>{const [k,dd,v]=describe(r);return [dayKey(r.ts),fmtTime(r.ts),r.user+(r.pin?' (PIN)':''),k,dd,v,r.void?'Voided':(RES[r.result]||r.result),r.void?'VOIDED by '+r.void.by+': '+r.void.reason:noteOf(r),r.h||''].map(q).join(',')})].join('\r\n');
}
