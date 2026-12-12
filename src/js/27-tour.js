/* ================= guided first use: a practice run on the real app, rolled back at the end ================= */
let practice=false,tour=null;
const TOUR=[
  {title:'A practice run',body:'Two minutes to see how a day works. You will do real checks, but everything you enter now is thrown away when the tour ends, so nothing reaches your records.',center:true,cta:'Start'},
  {route:'today',sel:'.next',title:'The next job is always here',body:'KC works out what is due, in order. When something is overdue, this panel turns it red and the tablet chimes. Tap Start to do the job.'},
  {route:'today',sel:'.qt[data-act="roundFridge"]',title:'Do a fridge round',body:'Tap Fridge round and type a reading for each fridge. Try 9 for one of them to see what happens with a fail. You can stop the round at any point with ×.',wait:n=>n.some(r=>r.kind==='temp'),doneText:'Readings saved'},
  {route:'today',sel:'.attention',optional:true,title:'Fails need an action',body:'A reading that fails asks what you did about it. If nobody says, it stays here, at the top of Today, until someone does. That record of what was done is what an inspector looks for.'},
  {route:'today',sel:'.tell-btn',title:'Or just tell it',body:'Tap Tell KC and say or type what happened, for example: "walk-in 3 degrees, binned 2 burgers because they were dropped". KC shows what it understood before saving anything.',wait:n=>n.some(r=>r.kind!=='temp'),doneText:'Logged'},
  {route:'records',sel:'.seal',title:'Every record is sealed',body:'Each entry carries your name and the time, and is fingerprinted with the one before it. If a saved record were ever changed or deleted, it would show here.'},
  {route:'records',sel:'[data-act="inspectorPack"]',title:'When the inspector calls',body:'Inspector pack builds a printable summary for the last 7, 30 or 90 days: the diary, every fail and what was done, fridge ranges, deliveries and calibration.'},
  {route:'settings',sel:'#view .card',title:'Make it fit your kitchen',body:'Change the kind of kitchen, switch parts on or off, rename checks, edit checklists, and add fridges, staff and suppliers. You can run this tour again from the sidebar or Settings.'},
  {title:'That’s the day',body:'Your practice entries have been cleared. Start with the job at the top of Today.',center:true,cta:'Finish'}
];
function startTour(){
  if(tour)return;closeModal();
  tour={i:0,snap:JSON.stringify(state),base:state.records.length,timer:null,done:false};practice=true;
  const root=document.createElement('div');root.id='tour';root.innerHTML='<div class="tour-dim"></div><div class="tour-hl"></div><div class="tour-card" role="dialog" aria-live="polite"></div>';document.body.appendChild(root);
  root.addEventListener('click',e=>{const k=e.target.closest('[data-tk]')?.dataset.tk;if(k==='next')tourStep(tour.i+1);if(k==='back')tourStep(tour.i-1);if(k==='skip')endTour(true)});
  tour.timer=setInterval(tourTick,250);tourStep(0);
}
function tourStep(i){
  if(!tour)return;
  if(modalOpen())closeModal();
  const dir=i>=tour.i?1:-1;
  for(;;){if(i<0)i=0;if(i>=TOUR.length){endTour(false);return}
    const t=TOUR[i];if(t.route&&curView()!==t.route)go(t.route);
    if(t.optional&&!$(t.sel)){i+=dir;continue}break}
  const s=TOUR[i];tour.i=i;tour.base=state.records.length;tour.done=false;
  const el=s.sel&&$(s.sel);if(el)el.scrollIntoView({block:'center',behavior:'smooth'});
  const last=tour.i===TOUR.length-1,n=TOUR.length-2;
  $('#tour .tour-card').innerHTML=`${s.center?'':`<small class="tour-n">${tour.i} of ${n}</small>`}<b>${esc(s.title)}</b><p>${esc(s.body)}</p><div class="tour-st" hidden></div>
    <div class="tour-b">${last?'':`<button data-tk="skip" class="tour-skip">${tour.i===0?'Not now':'End tour'}</button>`}<span style="flex:1"></span>${tour.i>1&&!last?'<button class="btn sm" data-tk="back">Back</button>':''}<button class="btn sm primary" data-tk="next">${esc(s.cta||(s.wait?'Skip this step':'Next'))}</button></div>`;
  tourTick();
}
function tourTick(){
  if(!tour)return;const s=TOUR[tour.i],root=$('#tour');if(!root)return;
  const card=$('.tour-card',root),hl=$('.tour-hl',root),dim=$('.tour-dim',root),m=modalOpen(),el=!s.center&&s.sel?$(s.sel):null;
  root.classList.toggle('in-modal',m);dim.hidden=!s.center;
  if(el&&!m){const r=el.getBoundingClientRect(),p=6;Object.assign(hl.style,{display:'block',left:r.left-p+'px',top:r.top-p+'px',width:r.width+p*2+'px',height:r.height+p*2+'px'});
    if(innerWidth>820){const cw=340,below=r.bottom+14+card.offsetHeight<innerHeight;card.style.left=Math.max(16,Math.min(innerWidth-cw-16,r.left))+'px';card.style.top=(below?r.bottom+14:Math.max(16,r.top-card.offsetHeight-14))+'px'}
    else{card.style.left='';card.style.top=''}}
  else{hl.style.display='none';if(innerWidth>820&&!s.center&&!m){card.style.left='';card.style.top=''}}
  if(s.wait&&!tour.done){const added=state.records.slice(tour.base);if(added.length&&s.wait(added)){tour.done=true;const st=$('.tour-st',card);st.hidden=false;st.textContent='✓ '+(s.doneText||'Done');const b=$('[data-tk=next]',card);if(b)b.textContent='Next'}}
}
function endTour(early){
  if(!tour)return;clearInterval(tour.timer);const snap=tour.snap;tour=null;$('#tour')?.remove();closeModal();
  state=JSON.parse(snap);practice=false;chainCache=null;applyChecklists();applyTheme();save();go('today');render();
  toast(early?'Tour ended. Practice entries cleared.':'Practice entries cleared. You’re ready to go.');
}
A.tour=()=>{if(!state.user){chooseUser(false,startTour);return}startTour()};
addEventListener('keydown',e=>{if(tour&&e.key==='Escape'&&!modalOpen())endTour(true)});

