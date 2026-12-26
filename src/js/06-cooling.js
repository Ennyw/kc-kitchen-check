/* ================= cooling: anything cooked to be chilled gets a timed check =================
   The site's limits give one or more stages (UK: 8°C within 90 minutes; Australia: 21°C within 2 hours, then 5°C
   within 6 hours of the start). A cooling batch keeps the stages it started with, so changing the limits mid-way
   doesn't move its deadline. */
const coolStages=c=>c.stages||LIM().cool;
function coolInfo(c){const S=coolStages(c),n=Math.min(c.stage||0,S.length-1),st=S[n],due=c.startTs+st.mins*MIN;
  return{due,left:due-Date.now(),late:Date.now()>due,target:st.t,stage:n,last:n===S.length-1,mins:st.mins}}

