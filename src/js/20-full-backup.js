/* ================= full backup and restore =================
   A CSV is for people to read; it can't be loaded back. The full backup is the whole kitchen (set-up, staff,
   suppliers, stock and every sealed record) in one file that KC can restore, seals and all, on any device. */
const backupName=(what='full-backup')=>`${(state.settings.site||'kitchen').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'kitchen'}-${what}-${dayKey(Date.now())}.json`;
async function fullBackup(){return JSON.stringify({kc:'kitchen-backup',v:1,made:new Date().toISOString(),site:state.settings.site,count:state.records.length,problems:errorLog(),state:{...state,user:null},photos:await photosForBackup()})}
// check a backup file before anything on the tablet is touched; the seals are checked against the file's own chain
function readBackup(text){let j;try{j=JSON.parse(text)}catch(e){throw new Error("That file isn't a KC backup",{cause:e})}
  const s=j&&j.state;if(!j||j.kc!=='kitchen-backup'||!s||s.v!==3||!s.settings||typeof s.settings!=='object'||!Array.isArray(s.records))throw new Error("That file isn't a KC backup");
  if(!Array.isArray(s.settings.staff)||!Array.isArray(s.settings.units||[])||!Array.isArray(s.suppliers||[])||!Array.isArray(s.stock||[]))throw new Error('That backup is damaged');
  s.records=s.records.filter(r=>r&&typeof r==='object'&&typeof r.id==='string'&&r.id&&Number.isFinite(r.ts));
  s.suppliers=s.suppliers||[];s.stock=s.stock||[];s.batches=Array.isArray(s.batches)?s.batches:[];s.user=null;
  // values that send data somewhere or that the page shows as colours or times follow the same rules as a set-up file
  cleanSetup({settings:s.settings,suppliers:s.suppliers});cleanSigning(s);j.photos=cleanPhotos(j.photos,s.records);
  let prev=s.chainAnchor||'',bad=0;for(const r of s.records){if(!r.h)continue;if(sha256(prev+canon(r))!==r.h)bad++;prev=r.h}
  return{j,s,bad}}
function pickFile(accept){return new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept=accept;i.onchange=async()=>{const f=i.files[0];res(f?await f.text():null)};i.click()})}
A.copyProblems=async()=>{try{await navigator.clipboard.writeText(JSON.stringify({app:'KC',ua:navigator.userAgent,problems:errorLog()},null,1));toast('Copied. Paste it into an email or issue.')}catch(e){toast('Could not copy here','warn')}};
A.clearProblems=()=>{try{localStorage.removeItem(ERR_KEY)}catch(e){}render()};
A.downloadBackup=async()=>{if(await download(backupName(),await fullBackup(),'application/json')!==false){state.lastBackup=Date.now();save();render();toast('Full backup saved. Keep it somewhere off this tablet.')}};
A.restoreBackup=async(d={})=>{if(!d.fresh&&!await managerOk())return;const text=await pickFile('.json,application/json');if(text==null)return;
  let b;try{b=readBackup(text)}catch(e){toast(e.message,'warn');if(d.fresh)setupWizard();return}
  const {j,s,bad}=b,url=s.settings.backup?.url,sg=await verifyCheckpoints(s);
  if(!await askConfirm(`Restore ${s.records.length.toLocaleString()} records from ${j.site||'this backup'}?`,
    `Made ${j.made?fmtDate(Date.parse(j.made)):'on an unknown date'}. `+(bad?`${bad} record(s) in it don't match their seal, and will show as changed on the Records page. `:'Every seal in it checks out. ')+(sg.bad.length?`${sg.bad.length} signed checkpoint(s) in it don't match: it was changed after it was saved. `:sg.good?`Its device signatures check out. `:'')+
    `Everything on this tablet is replaced by the backup. KC first saves a backup of what is here now (${state.records.length.toLocaleString()} records), in case you need it back.`+(url?` Records will be backed up to ${new URL(url).host}.`:''),'Restore',true)){if(d.fresh)setupWizard();return}
  // keep what is here now, unless it's empty or the example kitchen
  if(!d.fresh&&state.records.length&&await download(backupName('before-restore'),await fullBackup(),'application/json')===false)return;
  await restorePhotos(j.photos);
  const user=state.user;state=s;migrate(state);state.user=state.settings.staff.includes(user)?user:null;firstRun=false;
  chainCache=null;SIGN.res=null;applyChecklists();applyTheme();save();render();checkSignatures();toast(`Restored ${state.records.length.toLocaleString()} records`);if(!state.user)chooseUser()};

