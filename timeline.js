(function(root){
'use strict';
function create(dob,midnight){
 const [y,m,d]=dob.split('-').map(Number),birth=midnight(y,m-1,d),cache=new Map();
 const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'});
 function start(level,index){
  if(level>2)return birth+index*[0,0,0,3600000,60000,1000][level];
  const key=level+':'+index;if(cache.has(key))return cache.get(key);
  let yy=y,mm=m-1,dd=d;
  if(level===0)yy+=index;
  if(level===1){yy+=Math.floor((mm+index)/12);mm=(mm+index)%12}
  if(level<2)dd=Math.min(dd,new Date(Date.UTC(yy,mm+1,0)).getUTCDate());else dd+=index;
  const date=new Date(Date.UTC(yy,mm,dd)),time=midnight(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate());cache.set(key,time);return time;
 }
 function index(level,time){
  if(time<birth)return 0;
  if(level>2)return Math.floor((time-birth)/[0,0,0,3600000,60000,1000][level]);
  const p=Object.fromEntries(formatter.formatToParts(time).map(p=>[p.type,+p.value]));
  let n=level===0?p.year-y:level===1?(p.year-y)*12+p.month-m:Math.round((Date.UTC(p.year,p.month-1,p.day)-Date.UTC(y,m-1,d))/86400000);
  if(start(level,n)>time)n--;return Math.max(0,n);
 }
 return {birth,start,index};
}
if(typeof module!=='undefined')module.exports={create};else root.LifeTimeline={create};
})(globalThis);
