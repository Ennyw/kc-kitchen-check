// storage: browsers give a site roughly 5 MB; localStorage keeps text as UTF-16 (2 bytes a character)
const STORE_LIMIT=5*1024*1024;
let siCache=null;
function storeInfo(){const recs=state.records,oldest=recs.length?recs[0].ts:Infinity,e=DB.db&&DB.est;
  if(e&&e.quota){const limit=Math.min(e.quota,2*1024*1024*1024);return{used:e.usage||0,limit,pct:Math.min(100,Math.round((e.usage||0)/limit*100)),count:recs.length,oldest,db:true}}
  if(!siCache||siCache.v!==recVer)siCache={v:recVer,used:JSON.stringify(state).length*2};
  return{used:siCache.used,limit:STORE_LIMIT,pct:Math.min(100,Math.round(siCache.used/STORE_LIMIT*100)),count:recs.length,oldest,db:false}}
const mb=b=>(b/1024/1024).toFixed(b<1024*1024?2:1)+' MB';
A.archiveOld=async()=>{if(!await managerOk())return;
  // archive the oldest run of records, so the sealed chain on the tablet still starts cleanly after them
  const cut=sod()-90*DAY;let n=0;while(n<state.records.length&&state.records[n].ts<cut)n++;const old=state.records.slice(0,n);
  if(!old.length){toast('Nothing older than 90 days to archive');return}
  // a full backup first, taken before anything is removed: it is the copy that can be restored into KC
  if(await download(backupName('full-backup-before-archive'),await fullBackup(),'application/json')===false)return;
  if(!await askConfirm(`Remove ${old.length} archived records from this tablet?`,'A full backup of everything, including these records, has just been saved. Only go on once it is somewhere safe (email it to the manager or copy it to the office PC): it is the file that brings them back. KC also saves a CSV of the archived records to read in Excel.','Remove from tablet',true))return;
  if(await download(`kitchen-archive-to-${dayKey(cut-DAY)}.csv`,csvOf(old))===false)return;
  const last=old.at(-1);if(last&&last.h)state.chainAnchor=last.h;state.records=state.records.slice(old.length);phDel(old.filter(r=>r.kind==='photo').map(r=>r.id)).catch(()=>{});save();render();toast(`Archived ${old.length} records`);
};
A.printReport=()=>printEl($('#report'));
