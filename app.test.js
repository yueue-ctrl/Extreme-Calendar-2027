const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
function app(){
 const context=new Proxy({},{get:()=>()=>{}}),elements={};
 function element(){return {style:{},tagName:'DIV',clientWidth:500,clientHeight:400,scrollTop:0,scrollLeft:0,addEventListener(){},setAttribute(){},getBoundingClientRect:()=>({left:0,top:0}),getContext:()=>context}}
 const sandbox={TimeCapacity:require('./capacity.js'),document:{querySelector:s=>elements[s]??=element(),createElement:element},window:{devicePixelRatio:2,addEventListener(){}},matchMedia:()=>({matches:true,addEventListener(){}}),ResizeObserver:class{observe(){}},setInterval(){},performance:{now:()=>0},requestAnimationFrame(){return 1}};
 vm.createContext(sandbox);vm.runInContext(fs.readFileSync('app.js','utf8'),sandbox);
 return source=>vm.runInContext(source,sandbox);
}
test('all six scales preserve the exact timestamp under the default center',()=>{
 const run=app();
 assert.equal(run(`now=Date.UTC(2026,10,28,17,23,45);year=2026;following=true;focusTime=now;for(let z=0;z<6;z++){setZoom(z,{time:now,following:true});if(hit(center())!==cellIndex(year,z,now))throw Error('Anchor drift at '+z);if(geometry.baseSize!==8)throw Error('Base size changed')}true`),true);
});
test('pointer mode holds a historical timestamp through successive zooms',()=>{
 const run=app();
 assert.equal(run(`anchorMode='pointer';following=false;const historical=Date.UTC(2026,3,10,16,12,34);const point={x:123,y:167};setZoom(2,{time:historical,point,following:false});for(let z=3;z<=5;z++){pointer=point;setZoom(z);if(focusTime!==historical||hit(point)!==cellIndex(year,z,historical))throw Error('Pointer drift')}true`),true);
});
test('single cell inspection magnifies structure without subdividing seconds',()=>{
 const run=app();
 assert.equal(run(`for(let z=6;z<=9;z++){setZoom(z,{time:now,following:true});if(count()!==1||level()!==5||geometry.baseSize!==8||end(0)-start(0)!==1000)throw Error('Inspection time mapping changed')}true`),true);
});
test('resize preserves time anchor and updates capacity',()=>{
 const run=app();
 assert.equal(run(`setZoom(4,{time:now,following:true});const before=geometry.availableCells;view.clientWidth=250;view.clientHeight=200;resized();if(geometry.availableCells>=before||hit(center())!==cellIndex(year,4,now))throw Error('Resize drift');true`),true);
});
