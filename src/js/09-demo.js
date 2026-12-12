/* ================= demo data ================= */
function seed(st=defaults()){
  const R=[], staff=st.settings.staff, now=Date.now(), M=k=>st.settings.modules?.[k]!==false, O=s2m(st.settings.schedule?.openAt||"07:00");
  const rnd=(a,b)=>a+Math.random()*(b-a), r1=x=>Math.round(x*10)/10, pick=a=>a[Math.floor(Math.random()*a.length)];
  for(let d=6;d>=0;d--){
    const base=sod(now)-d*DAY;
    const push=(h,m,o)=>{const ts=base+Math.round((h*60+m)*MIN);if(ts<=now)R.push({id:uid(),ts,user:pick(staff),...o})};
    const cl=(l,fails=0)=>{const items=CHECKLISTS[l].items.map((it,i)=>({t:it.t,ok:!(fails&&i===2),note:fails&&i===2?'Soap dispenser empty — refilled':'',val:it.temp?r1(rnd(82.5,86)):undefined}));return {kind:'checklist',list:l,items,fails:items.filter(x=>!x.ok).length,result:items.every(x=>x.ok)?'pass':'warn'}};
    push(0,O+10+rnd(0,30),{...cl('opening',d===4?1:0),user:staff[0]});
    // wastage: a few food and bar entries a day
    for(const area of (M('bar')?['food','bar']:['food'])){const W=st.settings.waste[area],RS=WASTE_REASONS[area];if(!W.length)continue;
      for(let j=0,n=area==='food'?2+Math.floor(rnd(0,3)):1+Math.floor(rnd(0,3));j<n;j++){const w=pick(W),qty=1+Math.floor(rnd(0,area==='food'?4:3)),reason=pick(RS.slice(0,area==='food'?5:4));
        push(12+rnd(0,10),rnd(0,59),{kind:'waste',area,item:w.name,unit:w.unit,qty,reason,note:'',each:w.cost,cost:Math.round(w.cost*qty*100)/100,result:'info'})}}
    // goods in
    if(st.suppliers[0].days.includes(new Date(base).getDay())&&d>0)push(0,O+60+rnd(0,40),{kind:'goodsin',supplier:st.suppliers[0].name,ref:'INV-'+(48000+Math.floor(rnd(0,999))),chilled:r1(rnd(2,4.6)),frozen:r1(rnd(-21,-18.2)),checks:{pack:true,date:true,van:true,qty:true,sep:true},outcome:'accepted',result:'pass'});
    for(const slot of ['AM','PM']){
      const h=slot==='AM'?(O+20)/60:16;
      st.settings.units.forEach((u,i)=>{
        let t=u.type==='freezer'?rnd(-22,-18.6):rnd(1.4,4.7),action;
        if(d===3&&u.id==='u3'&&slot==='PM'){t=7.2;action='Re-checked in 30 min (door open / recent delivery)'}
        if(d===5&&u.id==='u2'&&slot==='AM'){t=9.4;action='Moved food to another unit · Called engineer'}
        t=r1(t);
        push(h,5+i*2,{kind:'temp',unitId:u.id,unitName:u.name,unitType:u.type,slot,temp:t,result:judge(u.type,t),action});
      });
    }
    push(14,20,{...cl('cleaning')});
    if(d>0) push(23,10,{...cl('closing'),user:staff[0]});
    // rotisserie history
    if(d>0&&M('rotis'))[[11,15],[13,0],[15,30],[18,0]].forEach(([h,m],i)=>{
      const spit=i%4+1,qty=10,id=uid(),wasteRun=(d+i)%5===0;
      push(h,m,{kind:'rotis',batchId:id,spit,event:'load',qty,result:'info'});
      const ct=r1(rnd(78,86));push(h,m+80,{kind:'rotis',batchId:id,spit,event:'cook',temp:ct,result:'pass'});
      push(h,m+110,{kind:'rotis',batchId:id,spit,event:'hold',temp:r1(rnd(66,72)),result:'pass'});
      if(wasteRun){push(h,m+140,{kind:'rotis',batchId:id,spit,event:'hold',temp:r1(rnd(64,68)),result:'pass'});push(h,m+170,{kind:'rotis',batchId:id,spit,event:'discard',qty:3,note:'Hold time reached',result:'warn'})}
      else push(h,m+125,{kind:'rotis',batchId:id,spit,event:'sold',result:'info'});
    });
    // grill probes: every grill item, every service (one gap on day 4 dinner, one fail on day 1)
    if(M('grill'))st.settings.grillItems.forEach((g,gi)=>{
      push(11,45+gi*12+rnd(0,8),{kind:'probe',item:g.name,check:'cook',target:g.target,temp:r1(rnd(76,84)),result:'pass'});
      if(d===4&&gi===5)return;
      if(d===1&&gi===4){push(17,20+gi*12,{kind:'probe',item:g.name,check:'cook',target:g.target,temp:71.4,result:'fail',action:'Continued cooking and re-probed'});
        push(17,26+gi*12,{kind:'probe',item:g.name,check:'cook',target:g.target,temp:78.2,result:'pass'});return}
      push(17,15+gi*14+rnd(0,8),{kind:'probe',item:g.name,check:'cook',target:g.target,temp:r1(rnd(76,84)),result:'pass'});
    });
    // salad bar items, before lunch and before dinner
    if(M('salad'))for(const [slot,h] of [['AM',11],['PM',17]]) st.settings.saladItems.forEach((it,i)=>{
      let t=r1(rnd(1.8,4.9)),action;
      if(d===2&&slot==='PM'&&i===3){t=8.6;action='Removed and discarded the item · Replaced with fresh chilled stock'}
      push(h,30+i,{kind:'salad',item:it,slot,temp:t,result:judge('display',t),action});
    });
    push(17,55,{kind:'probe',item:'Gravy',check:'hold',temp:r1(rnd(66,74)),result:'pass'});
    if(d===2)push(19,10,{kind:'probe',item:'Soup',check:'hold',temp:58.5,result:'fail',action:'Reheated to 75°C+ (once only)'});
  }
  // weekly calibration 8 days ago, order due today
  R.push({id:uid(),ts:sod(now)-8*DAY+11*HOUR,user:staff[0],kind:'calibration',probe:'Probe 1',ice:0.3,boil:99.6,result:'pass'});
  // the last Brakes order, placed on the most recent delivery day before today, for the delivery after it
  {const days=st.suppliers[0].days;let od=null;for(let i=1;i<=7;i++){const t=sod(now)-i*DAY;if(days.includes(new Date(t).getDay())){od=t;break}}
   if(od){let dl=od;for(let i=1;i<=7;i++){const t=sod(od+i*DAY+2*HOUR);if(days.includes(new Date(t).getDay())){dl=t;break}}
     R.push({id:uid(),ts:od+15*HOUR+20*MIN,user:staff[0],kind:'order',supplier:st.suppliers[0].name,deliveryTs:dl+7*HOUR,result:'info',
       lines:st.stock.filter((k,i)=>i%3===0).map(k=>({name:k.name,cat:k.cat,unit:k.unit,qty:Math.max(1,k.par-k.onHand)}))})}}
  // live rotisserie batches
  const b1={id:uid(),spit:1,qty:10,loadTs:now-106*MIN,loadUser:staff[1],status:'holding',cookTemp:81.2,cookTs:now-26*MIN,holdStart:now-26*MIN,checks:[],reheated:false};
  const b2={id:uid(),spit:2,qty:10,loadTs:now-63*MIN,loadUser:staff[2],status:'cooking',checks:[],reheated:false};
  if(M('rotis')&&new Date().getHours()>=12){st.batches=[b1,b2];
  R.push({id:uid(),ts:b1.loadTs,user:b1.loadUser,kind:'rotis',batchId:b1.id,spit:1,event:'load',qty:10,result:'info'});
  R.push({id:uid(),ts:b1.cookTs,user:b1.loadUser,kind:'rotis',batchId:b1.id,spit:1,event:'cook',temp:81.2,result:'pass'});
  R.push({id:uid(),ts:b2.loadTs,user:b2.loadUser,kind:'rotis',batchId:b2.id,spit:2,event:'load',qty:10,result:'info'})}
  // training history (one certificate run out, one missing) and a plan review, so the Food safety pages have something to show
  const C=Object.fromEntries((st.settings.courses||[]).map(c=>[c.id,c])),addM=(t,m)=>{const d=new Date(t);d.setMonth(d.getMonth()+m);return d.getTime()};
  staff.forEach((p,i)=>{const tr=(c,ago)=>{if(!c)return;const done=sod(now)-ago*DAY;R.push({id:uid(),ts:done+10*HOUR,user:staff[0],kind:'training',person:p,course:c.id,courseName:c.name,done,expires:c.months?addM(done,c.months):null,ref:'',result:'info'})};
    tr(C.l2,200+i*170);tr(C.ind,300+i*60);if(i!==3)tr(C.alg,i===1?375:40+i*70)});
  st.settings.haccp={owner:staff[0]};
  R.push({id:uid(),ts:sod(now)-40*DAY+15*HOUR,user:staff[0],kind:'review',what:'haccp',planKey:planKeyOf(st),owner:staff[0],result:'info'});
  // contractor visits and certificates (one running out soon), a fault fixed, and a 4-weekly review three weeks ago
  [['pest','Pest control visit',45,2,'Pestguard Ltd'],['gas','Gas safety check (Gas Safe engineer)',200,12,'Northside Gas'],['extract','Extraction and ductwork deep clean',170,6,'DuctClean UK'],['fridge','Fridge and freezer service',300,12,'CoolServ']].forEach(([typeId,name,ago,m,contractor])=>{
    const done=sod(now)-ago*DAY+11*HOUR,d=new Date(done);d.setMonth(d.getMonth()+m);
    R.push({id:uid(),ts:done+HOUR,user:staff[0],kind:'upkeep',typeId,name,done,nextDue:d.getTime(),contractor,ref:'',outcome:'ok',result:'info'})});
  R.push({id:uid(),ts:sod(now)-5*DAY+9*HOUR,user:staff[1]||staff[0],kind:'fault',item:'Walk-in fridge',problem:'Door seal split at the bottom',result:'info',action:'Engineer replaced the seal',actionBy:staff[0],actionTs:sod(now)-3*DAY+14*HOUR});
  R.push({id:uid(),ts:sod(now)-21*DAY+16*HOUR,user:staff[0],kind:'fourweek',from:sod(now)-49*DAY,answers:[],notes:'Two warm readings on the walk-in: seal reported. New fish supplier added to the plan.',flags:[],stats:{},result:'info'});
  st.records=R.sort((a,b)=>a.ts-b.ts);sealAll(st);
  return st;
}

