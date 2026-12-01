/* Integer physical-pixel geometry shared by rendering and capacity reporting. */
(function(root){
'use strict';
const UNITS=[{name:'Day',seconds:86400},{name:'Hour',seconds:3600},{name:'Minute',seconds:60},{name:'Second',seconds:1}];
const GAP=4;
const CELL_SIZES=[4,8,12,16];
function layout(width,height,dpr,count,cellSize=8){
 if(!CELL_SIZES.includes(cellSize))throw new RangeError("Unsupported Time Cell size");
 const pitch=cellSize+GAP;
 const ratio=Number.isFinite(dpr)&&dpr>0?dpr:1;
 const physicalWidth=Math.max(0,Math.floor(width*ratio));
 const physicalHeight=Math.max(0,Math.floor(height*ratio));
 const columns=Math.floor((physicalWidth+GAP)/pitch);
 const rows=Math.floor((physicalHeight+GAP)/pitch);
 const contentRows=columns?Math.ceil(count/columns):0;
 return {dpr:ratio,physicalWidth,physicalHeight,columns,rows,cellSize,pitch,availableCells:columns*rows,availablePixels:columns*rows*cellSize*cellSize,
 contentHeight:Math.max(physicalHeight,contentRows?contentRows*pitch-GAP:0)};
}
function yearRange(year){
 // New York is UTC-05:00 at both January boundaries. Units are elapsed SI seconds;
 // one Day is exactly 24 hours, including across daylight-saving transitions.
 return {start:Date.UTC(year,0,1,5),end:Date.UTC(year+1,0,1,5)};
}
function indexAt(x,y,scrollTop,geometry,count){
 const px=Math.floor(x*geometry.dpr),py=Math.floor(y*geometry.dpr)+Math.floor(scrollTop*geometry.dpr/geometry.pitch)*geometry.pitch;
 if(px<0||py<0||px>=geometry.physicalWidth||px%geometry.pitch>=geometry.cellSize||py%geometry.pitch>=geometry.cellSize)return -1;
 const column=Math.floor(px/geometry.pitch),index=Math.floor(py/geometry.pitch)*geometry.columns+column;
 return column<geometry.columns&&index<count?index:-1;
}
const api={UNITS,GAP,CELL_SIZES,layout,yearRange,indexAt};
if(typeof module!=='undefined')module.exports=api;else root.TimeCapacity=api;
})(globalThis);
