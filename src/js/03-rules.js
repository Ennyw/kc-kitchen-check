/* ================= food-safety limits, one set per country =================
   Every number cites the official source it comes from (src). Where a country's source gives no figure, the set
   says so in `gaps` and KC uses the UK figure for that check instead, so nothing is guessed and nothing gets looser.
   UK limits are the default and must not be loosened (see CONTRIBUTING.md). */
const UK_SFBB={name:'FSA, Safer Food, Better Business for caterers',url:'https://www.food.gov.uk/sites/default/files/media/document/sfbb-caterers-pack-fixed_0_3.pdf'};
const UK_LAW={name:'Food Safety and Hygiene (England) Regulations 2013, Schedule 4',url:'https://www.legislation.gov.uk/uksi/2013/2996/schedule/4'};
const IE_FSAI={name:'FSAI, Temperature control for caterers',url:'https://www.fsai.ie/Business-Advice/Running-a-Food-Business/Caterers/Temperature-Control'};
const AU_STD={name:'FSANZ Standard 3.2.2, Food Safety Practices and General Requirements',url:'https://www.legislation.gov.au/F2008B00576/latest/text'};
const AU_COOK={name:'FSANZ, Processing food safely',url:'https://www.foodstandards.gov.au/business/food-safety/processing-food-safely'};
const LIMIT_SETS={
  uk:{name:'United Kingdom',by:'FSA',
    chill:{target:5,max:8},freeze:{target:-18,warn:-15},cook:75,reheat:75,reheatOnce:true,hold:63,
    cool:[{t:8,mins:90}],chilledIn:{target:5,max:8},cal:1,rinse:82,
    src:[['Chilled food 8°C or below; hot food 63°C or above (the law in England)',UK_LAW],['Fridges at 5°C or below; cooking, cooling and hot holding',UK_SFBB]],
    gaps:[]},
  ie:{name:'Ireland',by:'FSAI',
    chill:{target:5,max:5},freeze:{target:-18},cook:75,reheat:70,reheatOnce:true,hold:63,holdAbove:true,
    cool:[{t:8,mins:90}],chilledIn:{target:5,max:5},cal:.5,rinse:82,
    src:[['Fridges 0–5°C; freezers −18°C or colder; cook to 75°C; reheat once to 70°C or above; hot hold above 63°C; thermometers accurate to ±0.5°C',IE_FSAI]],
    gaps:['Cooling: FSAI says to refrigerate cooked food within two hours but gives no temperature to probe for, so KC uses the UK check (8°C or below within 90 minutes).',
      'Deliveries: FSAI gives no delivery figure, so KC applies its storage limits (5°C chilled, −18°C frozen).',
      'Dishwasher rinse: KC uses its UK figure of 82°C.']},
  au:{name:'Australia',by:'FSANZ',
    chill:{target:5,max:5},freeze:{target:-18,warn:-15},cook:75,reheat:60,hold:60,
    cool:[{t:21,mins:120},{t:5,mins:360}],chilledIn:{target:5,max:5},cal:1,rinse:82,
    src:[['Cold food 5°C or below, hot food 60°C or above (clause 1, 6 and 8); deliveries 5°C or below, frozen food must arrive frozen (clause 5); cool from 60°C to 21°C within 2 hours and to 5°C within a further 4 hours, reheat rapidly to 60°C or above (clause 7); thermometers accurate to ±1°C (clause 22)',AU_STD],
      ['Cook chicken and mince to 75°C or above',AU_COOK]],
    gaps:['Freezers and frozen deliveries: Standard 3.2.2 says food must stay frozen but gives no figure, so KC uses the UK check (−18°C, investigate above −15°C).',
      'Dishwasher rinse: KC uses its UK figure of 82°C.']}
};
// the limits this site uses; with no site loaded (unit tests) it is the UK set
const limId=()=>{try{const k=state.settings.limits;return LIMIT_SETS[k]?k:'uk'}catch(e){return 'uk'}};
const LIM=()=>LIMIT_SETS[limId()];
const deg=n=>(n<0?'−'+(-n):n)+'°C';
const coolFinal=(L=LIM())=>L.cool[L.cool.length-1];
function judge(kind,t,L=LIM()){
  const band=(b,x)=>x<=b.target?'pass':x<=b.max?'warn':'fail';
  const frz=x=>x<=L.freeze.target?'pass':L.freeze.warn!=null&&x<=L.freeze.warn?'warn':'fail';
  switch(kind){
    case 'fridge': case 'display': return band(L.chill,t);
    case 'chilled-in': return band(L.chilledIn,t);
    case 'freezer': case 'frozen-in': return frz(t);
    case 'cook': return t>=L.cook?'pass':'fail';
    case 'reheat': return t>=L.reheat?'pass':'fail';
    case 'hold': return (L.holdAbove?t>L.hold:t>=L.hold)?'pass':'fail';
    case 'cool': return t<=coolFinal(L).t?'pass':'fail';
    case 'cal-ice': return Math.abs(t)<=L.cal?'pass':'fail';
    case 'cal-boil': return Math.abs(t-100)<=L.cal?'pass':'fail';
    case 'rinse': return t>=L.rinse?'pass':'fail';
  }
  return 'info';
}
const holdText=(L=LIM())=>L.holdAbove?`above ${deg(L.hold)}`:`${deg(L.hold)} or above`;
const chillText=(b=LIM().chill)=>b.max>b.target?`Target 0–${deg(b.target)} · legal maximum ${deg(b.max)}`:`Keep at ${deg(b.max)} or below`;
const freezeText=(F=LIM().freeze)=>`Target ${deg(F.target)} or colder${F.warn!=null?` · investigate above ${deg(F.warn)}`:''}`;
function coolText(L=LIM()){const c=L.cool;
  return c.length===1?`Must be ${deg(c[0].t)} or below within ${c[0].mins} minutes of cooking`
    :c.map((s,i)=>`${i?`then ${deg(s.t)} or below within ${(s.mins-c[i-1].mins)/60} more hours`:`${deg(s.t)} or below within ${s.mins/60} hours`}`).join(', ').replace(/^./,x=>x.toUpperCase())}
// the rule shown to staff beside each kind of check
function rule(kind,L=LIM()){const ci=L.chilledIn,F=L.freeze;
  switch(kind){
    case 'fridge': case 'display': return chillText(L.chill);
    case 'freezer': return freezeText(F);
    case 'cook': return `Core temperature must reach ${deg(L.cook)} or above`;
    case 'reheat': return L.reheatOnce?`Reheat once only, to ${deg(L.reheat)} or above`:`Reheat quickly to ${deg(L.reheat)} or above`;
    case 'hold': return `Hot-held food must stay at ${holdText(L)}`;
    case 'cool': return coolText(L);
    case 'chilled-in': return `Chilled deliveries ${deg(ci.max)} or below${ci.max>ci.target?` (target ${deg(ci.target)})`:''}`;
    case 'frozen-in': return F.warn!=null?`Frozen deliveries ${deg(F.warn)} or colder (target ${deg(F.target)})`:`Frozen deliveries ${deg(F.target)} or colder`;
    case 'cal-ice': return `Iced water should read 0°C ±${L.cal}°C`;
    case 'cal-boil': return `Boiling water should read 100°C ±${L.cal}°C`;
    case 'rinse': return `Dishwasher final rinse ${deg(L.rinse)} or above`;
  }
  return ''}
const RES={pass:'Pass',warn:'Borderline',fail:'Fail',info:'Logged'};
const chip=r=>`<span class="chip ${r}">${RES[r]||r}</span>`;
const UTYPE={fridge:'Fridge / chiller',display:'Chilled display',freezer:'Freezer'};
const CHECK={cook:'Cooking',reheat:'Reheating',hold:'Hot holding',cool:'Cooling'};
const ACTIONS={
  unit:['Re-checked in 30 min (door open / recent delivery)','Adjusted thermostat','Moved food to another unit','Discarded high-risk food','Called engineer','Reported to manager'],
  cook:['Continued cooking and re-probed','Discarded'],
  reheat:['Continued reheating and re-probed','Discarded'],
  get hold(){return [`Reheated to ${deg(LIM().reheat)}+${LIM().reheatOnce?' (once only)':''}`,'Discarded','Reported to manager']},
  cool:['Moved to blast chiller','Divided into smaller portions','Discarded'],
  goods:['Rejected item(s) back to driver','Credit note requested','Reported to manager','Accepted after manager check'],
  salad:['Removed and discarded the item','Replaced with fresh chilled stock','Checked the salad bar unit temperature','Reduced the amount put out at once','Reported to manager']
};
const judgeCook=(t,target)=>t>=target?'pass':'fail';
const grillItem=name=>state.settings.grillItems.find(g=>g.name.toLowerCase()===String(name).trim().toLowerCase());
const CHECKLISTS={
  opening:{name:'Opening checks',due:'openBy',items:[
    {t:'Fridges, chillers & freezers running at correct temperature'},
    {t:'Cooking & hot-holding equipment working (grill, fryers, ovens, hot cupboards)'},
    {t:'Hand-wash basins stocked: hot water, soap, paper towels'},
    {t:'Sanitiser in date and made up to the right dilution'},
    {t:'Probe thermometer present, clean & working; probe wipes stocked'},
    {t:'Prep areas, boards & utensils clean; colour-coded boards in place'},
    {t:'No signs of pests (droppings, gnaw marks, insects)'},
    {t:'All staff fit for work (no sickness or diarrhoea in last 48h) and in clean uniform'},
    {t:"Allergen information up to date for today's menu & specials"},
    {t:'Dishwasher final rinse temperature',temp:'rinse'}]},
  cleaning:{name:'Daily cleaning',due:'cleanBy',items:[
    {t:'Grill & flat-top degreased'},{t:'Fryer oil checked; filtered or changed as needed'},
    {t:'Extraction canopy filters wiped'},{t:'Microwave & combi oven interiors cleaned'},
    {t:'Sinks & taps cleaned and descaled'},{t:'Fridge door seals & handles sanitised'},
    {t:'Rotisserie spits, glass & drip trays cleaned'}]},
  closing:{name:'Closing checks',due:'closeBy',items:[
    {t:'Food past use-by or unlabelled removed and discarded'},
    {t:'All food covered, labelled (day dots) and stored correctly'},
    {t:'Raw meat stored below ready-to-eat food'},
    {t:'Hot-held food discarded or cooled within 90 minutes'},
    {t:'Rotisserie emptied, cleaned & drip trays emptied'},
    {t:'Work surfaces & equipment cleaned and sanitised'},
    {t:'Floors swept & mopped; bins emptied'},
    {t:'Dirty cloths sent to laundry; fresh cloths stocked'},
    {t:'Fridge & freezer doors closed and sealed'},
    {t:'Waste recorded'}]},
  weekly:{name:'Weekly deep clean',due:null,items:[
    {t:'Walk-in chiller shelving & floor deep cleaned'},{t:'Freezers checked for ice build-up'},
    {t:'Ovens deep cleaned'},{t:'Fryers fully cleaned & oil changed'},
    {t:'Dry store floor & shelves cleaned'},{t:'Pest-control bait points checked'},
    {t:'Probe thermometer batteries checked'}]}
};
const ALLERGENS=['Celery','Gluten','Crustaceans','Eggs','Fish','Lupin','Milk','Molluscs','Mustard','Tree nuts','Peanuts','Sesame','Soya','Sulphites'];
const LABEL_PRESETS=[
  {n:'Cooked meat (chilled)',d:3},{n:'Opened sauce / dressing',d:3},{n:'Prepared salad & veg',d:2},
  {n:'Defrosted raw meat / poultry',d:1},{n:'Cooked rice / grains',d:1},{n:'Prepared dessert',d:2},{n:'Grated cheese',d:3},{n:'Custom (5 days)',d:5}];
const DOTS=[['Sun','#111827'],['Mon','#2563eb'],['Tue','#eab308'],['Wed','#dc2626'],['Thu','#16a34a'],['Fri','#7c4a1e'],['Sat','#f97316']];
const PROBE_EXTRAS=['Soup','Gravy','Beans','Rice','Mac & cheese'];
const EMBED=!!(window.claude&&window.claude.use);

const displayText=(b=LIM().chill)=>b.max>b.target?`${deg(b.target)} or below, off the bar above ${deg(b.max)}`:`${deg(b.max)} or below, off the bar above that`;
