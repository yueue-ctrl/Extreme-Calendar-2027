const test=require('node:test');
const assert=require('node:assert/strict');
const {UNITS,CELL_SIZES,GAP,layout,indexAt,yearRange,cellCount,cellStart,cellIndex,midnight}=require('./capacity.js');
test('only exact standard units are allowed',()=>{
 assert.deepEqual(UNITS.map(u=>u.name),['Year','Month','Day','Hour','Minute','Second']);
});
test('physical dimensions and spacing determine capacity, independent of dataset size',()=>{
 for(const size of CELL_SIZES)for(const dpr of [1,1.25,1.5,1.8,2,3]){
  for(const [w,h] of [[350,600],[1000,650],[101.3,99.7],[0,0],[1,1]]){
   const g=layout(w,h,dpr,31536000,size);
   assert.equal(g.physicalWidth,Math.floor(w*dpr));
   assert.equal(g.physicalHeight,Math.floor(h*dpr));
   assert.equal(g.availablePixels,Math.floor((g.physicalWidth+GAP)/g.pitch)*Math.floor((g.physicalHeight+GAP)/g.pitch)*size*size);
   assert.equal(g.availablePixels,layout(w,h,dpr,365,size).availablePixels);
   if(g.columns)assert.ok((g.columns-1)*g.pitch+size<=g.physicalWidth);
   if(g.rows)assert.ok((g.rows-1)*g.pitch+size<=g.physicalHeight);
  }
 }
});
test('resize changes capacity, never the pixel area per time unit',()=>{
 const small=layout(100,100,2,31536000),large=layout(200,200,2,31536000);
 assert.ok(large.availableCells>small.availableCells);
 assert.equal(large.cellSize,small.cellSize);
 assert.ok(small.contentHeight>small.physicalHeight);
 assert.equal(layout(1000,650,2,365).contentHeight,1300);
});
test('gaps and blank space are not time; scrolled pixels keep their index',()=>{
 const g=layout(40,30,2,100,8);
 assert.equal(indexAt(0,0,0,g,100),0);
 assert.equal(indexAt(4,0,0,g,100),-1);
 assert.equal(indexAt(0,4,0,g,100),-1);
 assert.equal(indexAt(0,0,6,g,100),7);
 assert.equal(indexAt(0,0,120,g,100),-1);
 assert.equal(indexAt(40,0,0,g,100),-1);
});
test('year dataset has consistent elapsed seconds including a leap year',()=>{
 for(const [year,days] of [[2026,365],[2027,365],[2028,366]]){
  const r=yearRange(year);
  assert.equal((r.end-r.start)/1000,days*86400);
  for(const u of UNITS.filter(u=>u.seconds))assert.equal((r.end-r.start)/(u.seconds*1000),days*86400/u.seconds);
 }
});

test('cell size changes capacity but never the standard time unit',()=>{
 const capacities=CELL_SIZES.map(size=>layout(500,400,2,365,size).availableCells);
 assert.ok(capacities.every((n,i)=>i===0||n<capacities[i-1]));
 assert.throws(()=>layout(500,400,2,365,7),RangeError);
 for(const size of CELL_SIZES){const g=layout(500,400,2,365,size);assert.equal(g.pitch-size,4);assert.equal(g.availablePixels,g.availableCells*size*size)}
});

test('calendar units respect real month lengths, leap years and New York DST',()=>{
 assert.equal(cellCount(2026,0),1);assert.equal(cellCount(2026,1),12);assert.equal(cellCount(2026,2),365);assert.equal(cellCount(2028,2),366);
 assert.equal((cellStart(2026,1,2)-cellStart(2026,1,1))/86400000,28);
 assert.equal((cellStart(2028,1,2)-cellStart(2028,1,1))/86400000,29);
 assert.equal((midnight(2026,2,9)-midnight(2026,2,8))/3600000,23);
 assert.equal((midnight(2026,10,2)-midnight(2026,10,1))/3600000,25);
});
test('zoom anchor timestamp round trips through all six units',()=>{
 for(const year of [2026,2027,2028])for(let level=0;level<6;level++){
 const r=yearRange(year);
 for(const time of [r.start,r.start+123456789,r.end-1]){
 const i=cellIndex(year,level,time);assert.ok(i>=0&&i<cellCount(year,level));
 assert.ok(cellStart(year,level,i)<=time);assert.ok(cellStart(year,level,i+1)>time);
 }
 }
});
test('cell inspection magnifies geometry while keeping the same base cell',()=>{
 for(const size of CELL_SIZES)for(const factor of [4,8,16,32]){
 const g=layout(500,400,2,1,size,factor);assert.equal(g.baseSize,size);assert.equal(g.cellSize,size*factor);assert.equal(g.magnification,factor);
 }
});
