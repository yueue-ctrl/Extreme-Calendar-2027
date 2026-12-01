/* Integer physical-pixel geometry shared by rendering and capacity reporting. */
(function(root){
'use strict';
const UNITS=[{name:'Day',seconds:86400},{name:'Hour',seconds:3600},{name:'Minute',seconds:60},{name:'Second',seconds:1}];
const GAP=1;
function layout(width,height,dpr,count){
 const ratio=Number.isFinite(dpr)&&dpr>0?dpr:1;
 const physicalWidth=Math.max(0,Math.floor(width*ratio));
 const physicalHeight=Math.max(0,Math.floor(height*ratio));
 const columns=Math.floor((physicalWidth+GAP)/(1+GAP));
 const rows=Math.floor((physicalHeight+GAP)/(1+GAP));
 const contentRows=columns?Math.ceil(count/columns):0;
 return {dpr:ratio,physicalWidth,physicalHeight,columns,rows,availablePixels:columns*rows,
 contentHeight:Math.max(physicalHeight,contentRows?contentRows*(1+GAP)-GAP:0)};
}
function yearRange(year){
 // New York is UTC-05:00 at both January boundaries. Units are elapsed SI seconds;
 // one Day is exactly 24 hours, including across daylight-saving transitions.
 return {start:Date.UTC(year,0,1,5),end:Date.UTC(year+1,0,1,5)};
}
function indexAt(x,y,scrollTop,geometry,count){
 const px=Math.floor(x*geometry.dpr),py=Math.floor(y*geometry.dpr)+Math.floor(scrollTop*geometry.dpr/2)*2;
 if(px<0||py<0||px>=geometry.physicalWidth||px%2||py%2)return -1;
 const column=Math.floor(px/2),index=Math.floor(py/2)*geometry.columns+column;
 return column<geometry.columns&&index<count?index:-1;
}
const api={UNITS,GAP,layout,yearRange,indexAt};
if(typeof module!=='undefined')module.exports=api;else root.TimeCapacity=api;
})(globalThis);
