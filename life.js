(function(root){
'use strict';
const DAY=86400000;
const defaults=()=>({dob:'2002-10-18',stages:[['Childhood','2002-10-18'],['Primary School','2009-09-01'],['Middle School','2015-09-01'],['High School','2018-09-01'],['Undergraduate','2021-09-01'],['Graduate School','2025-09-01']].map(([name,start])=>({name,start})),end:'2027-06-30'});
function timestamp(date){if(!/^\d{4}-\d{2}-\d{2}$/.test(date||''))return NaN;const n=Date.parse(date+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===date?n:NaN}
function validate(data){
 if(!Number.isFinite(timestamp(data.dob)))throw Error('Enter a valid date of birth.');
 if(!Array.isArray(data.stages))throw Error('Invalid stage data.');
 data.stages.forEach((s,i)=>{if(typeof s.name!=='string'||!s.name.trim())throw Error('Enter a stage name.');if(!Number.isFinite(timestamp(s.start)))throw Error('Enter a valid stage date.');if(i===0&&s.start!==data.dob)throw Error('The first stage starts on your date of birth.');if(i&&s.start<=data.stages[i-1].start)throw Error('Stage dates must be in chronological order.')});
 if(data.end!==null&&(!data.stages.length||!Number.isFinite(timestamp(data.end))||data.end<=data.stages.at(-1).start))throw Error('The end date must follow the last stage start.');
 return data;
}
function lines(order){return Array.from({length:order},(_,i)=>{const a=Math.PI/4+i*Math.PI/order;return {x1:32-23*Math.cos(a),y1:32-23*Math.sin(a),x2:32+23*Math.cos(a),y2:32+23*Math.sin(a)}})}
function duration(start,end,today){return Math.max(0,Math.round((timestamp(end||today)-timestamp(start))/DAY))}
const api={defaults,timestamp,validate,lines,duration};if(typeof module!=='undefined')module.exports=api;else root.LifeStages=api;
})(globalThis);
