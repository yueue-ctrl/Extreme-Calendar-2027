const test=require('node:test');
const assert=require('node:assert/strict');
const {UNITS,layout,indexAt,yearRange}=require('./capacity.js');
test('only exact standard units are allowed',()=>{
 assert.deepEqual(UNITS.map(u=>u.seconds),[86400,3600,60,1]);
});
test('physical dimensions and spacing determine capacity, independent of dataset size',()=>{
 for(const dpr of [1,1.25,1.5,1.8,2,3]){
  for(const [w,h] of [[350,600],[1000,650],[101.3,99.7],[0,0],[1,1]]){
   const g=layout(w,h,dpr,31536000);
   assert.equal(g.physicalWidth,Math.floor(w*dpr));
   assert.equal(g.physicalHeight,Math.floor(h*dpr));
   assert.equal(g.availablePixels,Math.ceil(g.physicalWidth/2)*Math.ceil(g.physicalHeight/2));
   assert.equal(g.availablePixels,layout(w,h,dpr,365).availablePixels);
   if(g.columns)assert.ok((g.columns-1)*2+1<=g.physicalWidth);
   if(g.rows)assert.ok((g.rows-1)*2+1<=g.physicalHeight);
  }
 }
});
test('resize changes capacity, never the pixel area per time unit',()=>{
 const small=layout(100,100,2,31536000),large=layout(200,200,2,31536000);
 assert.equal(large.availablePixels,small.availablePixels*4);
 assert.ok(small.contentHeight>small.physicalHeight);
 assert.equal(layout(1000,650,2,365).contentHeight,1300);
});
test('gaps and blank space are not time; scrolled pixels keep their index',()=>{
 const g=layout(10,6,2,100);
 assert.equal(indexAt(0,0,0,g,100),0);
 assert.equal(indexAt(.5,0,0,g,100),-1);
 assert.equal(indexAt(0,.5,0,g,100),-1);
 assert.equal(indexAt(0,0,1,g,100),10);
 assert.equal(indexAt(0,0,20,g,100),-1);
 assert.equal(indexAt(10,0,0,g,100),-1);
});
test('year dataset has consistent elapsed seconds including a leap year',()=>{
 for(const [year,days] of [[2026,365],[2027,365],[2028,366]]){
  const r=yearRange(year);
  assert.equal((r.end-r.start)/1000,days*86400);
  for(const u of UNITS)assert.equal((r.end-r.start)/(u.seconds*1000),days*86400/u.seconds);
 }
});
