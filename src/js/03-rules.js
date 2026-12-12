/* ================= food-safety rules (FSA SFBB / HACCP) ================= */
function judge(kind,t){
  switch(kind){
    case 'fridge': case 'display': case 'chilled-in': return t<=5?'pass':t<=8?'warn':'fail';
    case 'freezer': case 'frozen-in': return t<=-18?'pass':t<=-15?'warn':'fail';
    case 'cook': case 'reheat': return t>=75?'pass':'fail';
    case 'hold': return t>=63?'pass':'fail';
    case 'cool': return t<=8?'pass':'fail';
    case 'cal-ice': return Math.abs(t)<=1?'pass':'fail';
    case 'cal-boil': return Math.abs(t-100)<=1?'pass':'fail';
    case 'rinse': return t>=82?'pass':'fail';
  }
  return 'info';
}
const RULE={
  fridge:'Target 0–5°C · legal maximum 8°C', display:'Target 0–5°C · legal maximum 8°C', freezer:'Target −18°C or colder · investigate above −15°C',
  cook:'Core temperature must reach 75°C or above', reheat:'Reheat once only, to 75°C or above', hold:'Hot-held food must stay at 63°C or above',
  cool:'Must be 8°C or below within 90 minutes of cooking', 'chilled-in':'Chilled deliveries 8°C or below (target 5°C)', 'frozen-in':'Frozen deliveries −15°C or colder (target −18°C)',
  'cal-ice':'Iced water should read 0°C ±1°C', 'cal-boil':'Boiling water should read 100°C ±1°C', rinse:'Dishwasher final rinse 82°C or above'
};
const RES={pass:'Pass',warn:'Borderline',fail:'Fail',info:'Logged'};
const chip=r=>`<span class="chip ${r}">${RES[r]||r}</span>`;
const UTYPE={fridge:'Fridge / chiller',display:'Chilled display',freezer:'Freezer'};
const CHECK={cook:'Cooking',reheat:'Reheating',hold:'Hot holding',cool:'Cooling'};
const ACTIONS={
  unit:['Re-checked in 30 min (door open / recent delivery)','Adjusted thermostat','Moved food to another unit','Discarded high-risk food','Called engineer','Reported to manager'],
  cook:['Continued cooking and re-probed','Discarded'],
  reheat:['Continued reheating and re-probed','Discarded'],
  hold:['Reheated to 75°C+ (once only)','Discarded','Reported to manager'],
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

