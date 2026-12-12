/* ================= cooling: anything cooked to be chilled gets a 90-minute check ================= */
const COOL_MINS=90;
function coolInfo(c){const due=c.startTs+COOL_MINS*MIN;return{due,left:due-Date.now(),late:Date.now()>due}}

