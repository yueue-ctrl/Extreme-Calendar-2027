/* Integer physical-pixel geometry shared by rendering and capacity reporting. */
(function(root){
'use strict';
const UNITS=[{name:'Year'},{name:'Month'},{name:'Day'},{name:'Hour',seconds:3600},{name:'Minute',seconds:60},{name:'Second',seconds:1}];
const GAP=4;
const CELL_SIZES=[4,8,12,16];
function layout(width,height,dpr,count,cellSize=8,magnification=1){
 if(!CELL_SIZES.includes(cellSize))throw new RangeError("Unsupported Time Cell size");
 if(![1,4,8,16,32].includes(magnification))throw new RangeError("Unsupported magnification");
 const baseSize=cellSize;cellSize*=magnification;
 const pitch=cellSize+GAP;
 const ratio=Number.isFinite(dpr)&&dpr>0?dpr:1;
 const physicalWidth=Math.max(0,Math.floor(width*ratio));
 const physicalHeight=Math.max(0,Math.floor(height*ratio));
 const columns=Math.floor((physicalWidth+GAP)/pitch);
 const rows=Math.floor((physicalHeight+GAP)/pitch);
 const contentRows=columns?Math.ceil(count/columns):0;
 return {dpr:ratio,physicalWidth,physicalHeight,columns,rows,baseSize,magnification,cellSize,pitch,availableCells:columns*rows,availablePixels:columns*rows*cellSize*cellSize,
 contentHeight:Math.max(physicalHeight,contentRows?contentRows*pitch-GAP:0)};
}
const zoneFormatter=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function midnight(year,month,day){
 const target=Date.UTC(year,month,day);let time=target+5*3600000;
 for(let i=0;i<3;i++){const p=Object.fromEntries(zoneFormatter.formatToParts(time).map(p=>[p.type,p.value]));const delta=target-Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);time+=delta;if(!delta)break}
 return time;
}
const yearCache=new Map();
function yearRange(year){if(!yearCache.has(year))yearCache.set(year,{start:midnight(year,0,1),end:midnight(year+1,0,1)});return yearCache.get(year)}
const boundaryCache=new Map();
function boundaries(year,level){
 const key=year+':'+level;if(boundaryCache.has(key))return boundaryCache.get(key);
 let values;
 if(level===0){const r=yearRange(year);values=[r.start,r.end]}
 else if(level===1)values=Array.from({length:13},(_,m)=>midnight(year,m,1));
 else{const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;values=Array.from({length:days+1},(_,n)=>midnight(year,0,n+1))}
 boundaryCache.set(key,values);return values;
}
function cellCount(year,level){return level<=2?boundaries(year,level).length-1:(yearRange(year).end-yearRange(year).start)/(UNITS[level].seconds*1000)}
function cellStart(year,level,index){return level<=2?boundaries(year,level)[Math.max(0,Math.min(boundaries(year,level).length-1,index))]:yearRange(year).start+index*UNITS[level].seconds*1000}
function cellIndex(year,level,time){
 const count=cellCount(year,level);
 if(level>2)return Math.max(0,Math.min(count-1,Math.floor((time-yearRange(year).start)/(UNITS[level].seconds*1000))));
 const values=boundaries(year,level);let lo=0,hi=count;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(values[mid]<=time)lo=mid;else hi=mid-1}return Math.min(count-1,lo);
}
function indexAt(x,y,scrollTop,geometry,count){
 const px=Math.floor(x*geometry.dpr),py=Math.floor(y*geometry.dpr)+Math.floor(scrollTop*geometry.dpr/geometry.pitch)*geometry.pitch;
 if(px<0||py<0||px>=geometry.physicalWidth||px%geometry.pitch>=geometry.cellSize||py%geometry.pitch>=geometry.cellSize)return -1;
 const column=Math.floor(px/geometry.pitch),index=Math.floor(py/geometry.pitch)*geometry.columns+column;
 return column<geometry.columns&&index<count?index:-1;
}
const api={UNITS,GAP,CELL_SIZES,layout,yearRange,indexAt,midnight,cellCount,cellStart,cellIndex};
if(typeof module!=='undefined')module.exports=api;else root.TimeCapacity=api;
})(globalThis);
