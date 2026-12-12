/* ================= numbered migrations =================
   Saved data carries the number of the last migration it has been through (state.schema). On opening, KC runs each
   later one in order, once. To change the shape of saved data: add the next number here, with a unit test in
   tests/unit/migrations.test.mjs that starts from data as the last version saved it. Never edit a migration that has
   shipped, and never change how a saved record is fingerprinted here (see CONTRIBUTING.md).
   Filling in a setting that is simply missing doesn't need a migration: migrate() in 07-state.js does that every time. */
const MIGRATIONS=[
  // 1: data from before the seals existed gets sealed; the earlier default colours become the current default (once)
  [1,s=>{if(!s.chainV)sealAll(s);const S=s.settings;if(!S.look3){S.look3=1;if(['#1b6a4d','#6e56cf'].includes(S.accent))S.accent='#c96442'}}],
  // 2: lists that later code expects are always arrays, so a hand-edited or very old file can't stop KC opening
  [2,s=>{for(const k of ['records','suppliers','stock','batches','cooling'])if(!Array.isArray(s[k]))s[k]=[];s.records=s.records.filter(r=>r&&typeof r==='object')}],
];
const SCHEMA=MIGRATIONS.at(-1)[0];
// returns the numbers it ran; data saved by a newer KC is left as it is (an older copy must not undo what it can't read)
function runMigrations(s){
  const from=Number.isInteger(s.schema)?s.schema:0,ran=[];
  if(from>SCHEMA)return{ran,newer:true};
  for(const [n,f] of MIGRATIONS)if(n>from){f(s);s.schema=n;ran.push(n)}
  return{ran,newer:false}}
