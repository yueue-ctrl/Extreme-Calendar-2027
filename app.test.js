const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
function app(){
 const clock={time:0},arcs=[],markers=[],elements={};
 const context=new Proxy({createRadialGradient(){return {isMarker:true,addColorStop(){}}},arc(...args){arcs.push(args)},fill(){if((this.fillStyle==='#333'||this.fillStyle?.isMarker))markers.push(arcs.at(-1))}},{get:(o,k)=>o[k]??(()=>{})});
 function element(){return {style:{},dataset:{},tagName:'DIV',clientWidth:500,clientHeight:400,scrollTop:0,scrollLeft:0,listeners:{},addEventListener(type,handler){this.listeners[type]=handler},setAttribute(){},getBoundingClientRect:()=>({left:0,top:0}),getContext:()=>context}}
 const sandbox={clock,StarBreathing:require('./breathing.js'),LifeStages:require('./life.js'),LifeTimeline:require('./timeline.js'),localStorage:{getItem(){return null}},TimeCapacity:require('./capacity.js'),document:{documentElement:{dataset:{}},addEventListener(){},body:{dataset:{}},createElement:element,querySelector:s=>elements[s]??=element()},window:{devicePixelRatio:2,addEventListener(){}},matchMedia:()=>({matches:false,addEventListener(){}}),ResizeObserver:class{observe(){}},setInterval(){},setTimeout(){return 1},clearTimeout(){},performance:{now:()=>clock.time},requestAnimationFrame(){return 1}};
 vm.createContext(sandbox);vm.runInContext(fs.readFileSync('app.js','utf8'),sandbox);
 return {run:source=>vm.runInContext(source,sandbox),clock,arcs,markers};
}
test('unit switches keep exact grid geometry, origin and canvas dimensions',()=>{
 const {run}=app();
 assert.equal(run(`const original=geometry,dimensions=[canvas.width,canvas.height],transform=canvas.style.transform;for(let z=0;z<6;z++){setZoom(z);if(geometry!==original||canvas.width!==dimensions[0]||canvas.height!==dimensions[1]||canvas.style.transform!==transform||surface.style.width!=='100%')throw Error('Grid moved')}true`),true);
});
test('finer units advance one scalar fill boundary over 380ms',()=>{
 const {run,clock}=app();
 run('setZoom(1);clock.time=380;draw();setZoom(2)');
 const from=run('transition.from'),to=run('transition.to');assert.ok(to>from);
 let previous=from;
 for(const t of [380,475,570,665,760]){clock.time=t;const b=run('boundary()');assert.ok(b>=previous&&b<=to);previous=b}
 assert.equal(previous,to);run('draw()');assert.equal(run('transition'),null);
});
test('coarser units recede and interrupted animation starts at current boundary',()=>{
 const {run,clock}=app();run('setZoom(5)');clock.time=190;
 const mid=run('visualBoundary(boundary())');run('setZoom(0)');assert.equal(run('transition.from'),mid);
 const to=run('transition.to');assert.ok(mid>to);
 let previous=mid;for(const t of [190,285,380,475,570]){clock.time=t;const value=run('boundary()');assert.ok(value<=previous&&value>=to);previous=value}
 assert.equal(previous,to);
});
test('seconds are the finest scale and now scrolls without changing scale',()=>{
 const {run}=app();
 assert.equal(run(`setZoom(99);if(zoom!==5)throw Error('Second limit');setZoom(3);document.querySelector('#now').onclick();if(zoom!==3||view.scrollTop<=0)throw Error('Now navigation');true`),true);
});
test('window size affects capacity but never cell size or gap',()=>{
 const {run}=app();
 assert.equal(run(`const before=geometry.availableCells,pitch=geometry.pitch;view.clientWidth=250;view.clientHeight=200;resized();if(geometry.availableCells>=before||geometry.cellSize!==48||geometry.pitch!==pitch)throw Error('Resize altered cell size');true`),true);
});

test('large offscreen changes still sweep visible cells over the full duration',()=>{
 const {run,clock}=app();run('setZoom(5)');clock.time=190;
 const visual=run('visualBoundary(boundary())');
 const first=run('rowOffset()*geometry.columns'),last=run('(rowOffset()+geometry.rows)*geometry.columns-1');
 assert.ok(visual>first&&visual<last);assert.notEqual(visual,run('boundary()'));
});

test('grid wheel uses native scrolling and only slider input switches units',()=>{
 const {run}=app();
 assert.equal(run(`const original=zoom;if(view.listeners.wheel||view.listeners.keydown)throw Error('Grid consumes browsing gestures');view.scrollTop=100;view.listeners.scroll();if(zoom!==original||+slider.value!==original)throw Error('Scroll changed unit');slider.value='4';slider.oninput();if(zoom!==4)throw Error('Slider failed');const before=zoom;slider.listeners.wheel({deltaY:100,deltaMode:0,preventDefault(){}});if(zoom!==before)throw Error('Wheel changed range');true`),true);
});

test('current marker stays visible throughout every scale transition',()=>{
 const {run,clock,markers}=app();
 for(const z of [5,0,4,1,3,2,5]){
  run(`setZoom(${z})`);
  for(const offset of [0,95,190,285,380]){
   const start=run('transition?transition.start:clock.time');clock.time=start+offset;
   markers.length=0;run('draw()');assert.ok(markers.length,'Current marker must be painted');
   const [x,y,r]=markers.at(-1),width=run('geometry.physicalWidth'),height=run('geometry.physicalHeight');
   assert.ok(x>=0&&x<=width&&y>=0&&y<=height,'Whole marker must be inside viewport');
  }
 }
});

test('stage boundaries assign correct asterisk orders and exclude time outside life',()=>{
 const {run}=app();
 assert.equal(run(`stageOrder(midnight(2002,9,17))`),0);
 assert.equal(run(`stageOrder(midnight(2002,9,18))`),1);
 assert.equal(run(`stageOrder(midnight(2009,8,1)-1)`),1);
 assert.equal(run(`stageOrder(midnight(2009,8,1))`),2);
 assert.equal(run(`stageOrder(midnight(2026,10,30))`),6);
 assert.equal(run(`const d=LifeStages.defaults();d.end='2026-01-01';refreshStages(d);stageOrder(midnight(2026,0,1))`),0);
});
test('theme changes repaint without altering temporal geometry or fill',()=>{
 const {run}=app();
 assert.equal(run(`const g=geometry,b=filled;theme='dark';applyTheme();if(document.body.dataset.theme!=='dark'||geometry!==g||filled!==b)throw Error('Theme changed grid');theme='light';applyTheme();geometry.cellSize===48&&document.body.dataset.theme==='light'`),true);
});

test('soft beam texture is reused across stages with equal per-line luminance',()=>{
 const {run}=app();
 assert.equal(run(`const texture=beamTexture();star(20,20,1,0,1);star(40,20,6,1,1);if(beamTexture()!==texture)throw Error('Per-stage brightness texture');theme='dark';const dark=beamTexture();if(dark===texture||beamTexture()!==dark)throw Error('Theme cache');true`),true);
});

test('visible life-cell geometry is cached across breathing frames',()=>{const {run}=app();assert.equal(run(`const a=visibleCells();paint(boundary());paint(boundary());if(visibleCells()!==a)throw Error('Rebuilt cache');view.scrollTop+=100;visibleCells()!==a`),true)});
test('settings dialog pauses the animated renderer',()=>{const {run,arcs}=app();run(`document.querySelector('#life-dialog').open=true`);arcs.length=0;run('draw()');assert.equal(arcs.length,0)});

test('theme is synchronized at document and body for startup-safe icons',()=>{const {run}=app();assert.equal(run(`theme='dark';applyTheme();if(document.documentElement.dataset.theme!=='dark'||document.body.dataset.theme!=='dark')throw Error('Theme mismatch');theme='light';applyTheme();document.documentElement.dataset.theme===document.body.dataset.theme`),true)});

test('zero star blur uses a separate crisp texture without changing cell geometry',()=>{const {run}=app();assert.equal(run(`const g=geometry;starBlur=35;const soft=beamTexture();starBlur=0;const crisp=beamTexture();if(soft===crisp||crisp.texture.height>=soft.texture.height||geometry!==g)throw Error('Crisp mode invalid');true`),true)});

test('glow preview repaints the grid while settings remain open without resuming animation',()=>{const {run}=app();run(`document.querySelector('#life-dialog').open=true;frame=0;let previewPaints=0;const originalPaint=paint;paint=value=>{previewPaints++;originalPaint(value)}`);run('starBlur=70;beamCache.clear();draw(true)');assert.equal(run('previewPaints'),1);assert.equal(run('frame'),0)});

test('asterisks stay static over time and idle draws do not schedule animation',()=>{const {run,clock}=app();run(`let transforms=[];ctx.setTransform=(...args)=>transforms.push(args);star(20,30,6);let initial=JSON.stringify(transforms);transforms=[]`);clock.time=9000;run('star(20,30,6)');assert.equal(run('JSON.stringify(transforms)===initial'),true);run('transition=null;frame=0;draw()');assert.equal(run('frame'),0)});

test('compressed second timeline preserves exact logical row despite browser scroll rounding',()=>{const {run}=app();assert.equal(run(`setZoom(5);transition=null;let storedTop=0;Object.defineProperty(view,'scrollTop',{get:()=>storedTop,set:v=>{storedTop=Math.round(v)}});updateExtent();const expected=Math.floor(elapsed()/geometry.columns)-2;scrollToRow(expected);if(rowOffset()!==expected)throw Error('Lost logical row');for(let n=1;n<=5;n++){now+=1000;filled=elapsed();updateExtent();scrollToRow(expected);if(rowOffset()!==expected)throw Error('Grid jumped')}true`),true)});

test('scroll overlay marks now within the full timeline without changing grid geometry',()=>{const {run}=app();assert.equal(run(`const original=geometry;updateScrollRail();const y=parseFloat(scrollNow.style.top);if(y<0||y>=view.clientHeight||geometry!==original)throw Error('Invalid scroll marker');showScrollRail();scrollRail.dataset.visible==='true'`),true)});

test('scroll thumb follows browser scrolling and compressed timelines reach the final row',()=>{
 const {run}=app();
 assert.equal(run(`setZoom(5);transition=null;Object.defineProperty(view,'scrollHeight',{get:()=>8000000});view.scrollTop=maxScrollTop()/2;scrollAnchor=null;updateScrollRail();const middle=parseFloat(scrollThumb.style.top);if(middle<=0)throw Error('Thumb did not move');scrollToRow(scrollMaxRow+100);if(view.scrollTop!==maxScrollTop()||rowOffset()!==scrollMaxRow)throw Error('Cannot reach end');updateScrollRail();if(Math.abs(parseFloat(scrollThumb.style.top)+parseFloat(scrollThumb.style.height)-view.clientHeight)>.01)throw Error('Thumb misses end');scrollToRow(0);rowOffset()===0&&view.scrollTop===0`),true);
});
