'use strict';
const {UNITS,layout,midnight,GAP}=TimeCapacity;
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:true});
const view=document.querySelector('#view'),surface=document.querySelector('#surface'),slider=document.querySelector('#scale');
const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const formatTime=time=>{const p=Object.fromEntries(formatter.formatToParts(time).map(p=>[p.type,p.value]));return `${p.year}.${p.month}.${p.day} ${p.hour}:${p.minute}:${p.second}`};
let now=Date.now(),timeline;
let zoom=2,geometry=null,cellSize=48,scrollScale=1,transition=null,frame=0;
let stageIconOrder=1;
let starBlur=35;
try{const savedBlur=localStorage.getItem('extreme-calendar.star-blur');if(savedBlur!==null&&Number.isFinite(+savedBlur))starBlur=Math.max(0,Math.min(100,+savedBlur))}catch{}
let theme='light',lifeData=LifeStages.defaults(),stageBounds=[],starCache=new Map();
try{theme=localStorage.getItem('extreme-calendar.theme')==='dark'?'dark':'light';const saved=localStorage.getItem('extreme-calendar.life.v1');if(saved)lifeData=LifeStages.validate(JSON.parse(saved))}catch{}
function refreshStages(data){
 lifeData=data;timeline=LifeTimeline.create(data.dob,midnight);stageBounds=data.stages.map(s=>{const [y,m,d]=s.start.split('-').map(Number);return midnight(y,m-1,d)});
 if(data.end){const [y,m,d]=data.end.split('-').map(Number);stageBounds.push(midnight(y,m-1,d))}
}
function stageOrder(time){let order=0;for(let i=0;i<lifeData.stages.length;i++){if(time<stageBounds[i])break;order=i+1}if(lifeData.end&&time>=stageBounds.at(-1))return 0;return order}
// Each cached beam has the same luminance. Compositing beams independently
// naturally builds density at their intersections; stage order never boosts alpha.
const beamCache=new Map();
function beamTexture(){
 const key=cellSize+':'+theme+':'+starBlur;if(beamCache.has(key))return beamCache.get(key);
 const radius=cellSize*23/64,blur=starBlur===0?0:Math.max(.5,cellSize*.08*starBlur/100),padding=Math.ceil(blur*5+2);
 const texture=document.createElement('canvas');texture.width=Math.ceil(radius*2+padding*2);texture.height=Math.ceil(blur*12+6);
 const c=texture.getContext('2d'),cy=texture.height/2,color=theme==='dark'?'255,255,255':'0,0,0';
 // Bake diffuse light once. Equal per-line intensity accumulates naturally at
 // crossings; the bright geometric core is never blurred away.
 if(blur>0){
 c.shadowColor=`rgba(${color},.6)`;c.shadowBlur=blur*2;
 for(const [width,alpha]of [[blur*5,.09],[blur*2.8,.16],[blur*1.3,.28]]){
 c.strokeStyle=`rgba(${color},${alpha})`;c.lineWidth=width;c.lineCap='round';
 c.beginPath();c.moveTo(padding,cy);c.lineTo(padding+radius*2,cy);c.stroke();
 }
 }
 c.shadowBlur=0;c.shadowColor='transparent';c.strokeStyle=`rgba(${color},.92)`;c.lineWidth=1;c.lineCap='round';c.beginPath();c.moveTo(padding,cy);c.lineTo(padding+radius*2,cy);c.stroke();
 const result={texture,padding,radius,cy};beamCache.set(key,result);return result;
}
function star(x,y,order){
 const key=order+':'+cellSize;
 if(!starCache.has(key))starCache.set(key,LifeStages.lines(order).map(l=>{const dx=l.x2-32,dy=l.y2-32;return {cos:dx/23,sin:dy/23}}));
 const {texture,padding,radius,cy}=beamTexture();
 for(const {cos,sin}of starCache.get(key)){
 ctx.setTransform(cos,sin,-sin,cos,x,y);
 ctx.drawImage(texture,-padding-radius,-cy);
 }
 ctx.setTransform(1,0,0,1,0,0);
}
function stageIcon(){
 const icon=document.querySelector('#life-open .stage-live');
 if(icon)icon.innerHTML=LifeStages.lines(stageIconOrder).map(l=>`<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}"/>`).join('');
}
function applyTheme(){try{window.webkit?.messageHandlers?.preferences?.postMessage({key:'extreme-calendar.theme',value:theme})}catch{}document.documentElement.dataset.theme=theme;document.body.dataset.theme=theme;document.querySelector('#theme').value=theme;stageIcon();if(geometry)draw()}
refreshStages(lifeData);
window.addEventListener('life-stages-change',e=>{refreshStages(e.detail);stageRevision++;transition=null;filled=elapsed();view.scrollTop=0;measure();ensureNowVisible();draw()});
const DURATION=380;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const level=()=>zoom;
const horizon=()=>Math.max(now,...stageBounds, timeline.birth);
const count=()=>timeline.index(zoom,horizon())+1;
function elapsed(){return now<timeline.birth?0:timeline.index(zoom,now)}
let filled=elapsed();
function ease(t){return t*t*(3-2*t)}
function boundary(time=performance.now()){
 if(!transition)return filled;
 const t=Math.max(0,Math.min(1,(time-transition.start)/DURATION));
 return transition.from+(transition.to-transition.from)*ease(t);
}
let scrollAnchor=null,scrollMaxRow=0;
function maxScrollTop(){
 const height=Number.isFinite(view.scrollHeight)?view.scrollHeight:parseFloat(surface.style.height)||view.clientHeight;
 return Math.max(0,height-view.clientHeight);
}
function rowOffset(){
 if(!geometry)return 0;
 if(scrollAnchor&&Math.abs(view.scrollTop-scrollAnchor.actual)<.01)return scrollAnchor.row;
 scrollAnchor=null;
 const max=maxScrollTop();
 return max?Math.min(scrollMaxRow,Math.floor(view.scrollTop/max*scrollMaxRow+1e-6)):0;
}
function scrollToRow(row){
 row=Math.max(0,Math.min(scrollMaxRow,Math.floor(row)));
 view.scrollTop=scrollMaxRow?row/scrollMaxRow*maxScrollTop():0;
 // Preserve logical precision after the browser rounds a huge compressed offset.
 scrollAnchor={row,actual:view.scrollTop};
}
const scrollRail=document.querySelector('#time-scrollbar'),scrollThumb=document.querySelector('.time-scroll-thumb'),scrollNow=document.querySelector('.time-scroll-now');
let railTimer=0,railDragging=false;
function updateScrollRail(){
 if(!geometry||!geometry.columns)return;
 const height=view.clientHeight,totalRows=Math.max(1,Math.ceil(count()/geometry.columns));
 const viewportRows=Math.max(1,geometry.rows),travelRows=scrollMaxRow;
 const thumbHeight=Math.min(height,Math.max(18,height*viewportRows/totalRows));
 scrollRail.style.top=view.getBoundingClientRect().top+'px';scrollRail.style.height=height+'px';
 scrollThumb.style.height=thumbHeight+'px';
 const progress=scrollAnchor&&Math.abs(view.scrollTop-scrollAnchor.actual)<.01?(travelRows?scrollAnchor.row/travelRows:0):(maxScrollTop()?view.scrollTop/maxScrollTop():0);
 scrollThumb.style.top=(Math.max(0,Math.min(1,progress))*(height-thumbHeight))+'px';
 const nowRow=Math.floor(elapsed()/geometry.columns);
 scrollNow.style.top=Math.max(0,Math.min(height-1,(nowRow+.5)/totalRows*height))+'px';
 scrollRail.style.display=travelRows?'block':'none';
}
function showScrollRail(){
 scrollRail.dataset.visible='true';clearTimeout(railTimer);
 railTimer=setTimeout(()=>{if(!railDragging)scrollRail.dataset.visible='false'},900);
}
scrollRail.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;e.preventDefault();railDragging=true;scrollRail.setPointerCapture(e.pointerId);showScrollRail();
 const thumbHeight=parseFloat(scrollThumb.style.height)||18;
 const travelPixels=Math.max(1,view.clientHeight-thumbHeight);
 const railTop=scrollRail.getBoundingClientRect().top;
 const thumbTop=parseFloat(scrollThumb.style.top)||0;
 const y=e.clientY-railTop;
 const grab=y>=thumbTop&&y<=thumbTop+thumbHeight?y-thumbTop:thumbHeight/2;
 function move(clientY){
  const ratio=Math.max(0,Math.min(1,(clientY-railTop-grab)/travelPixels));
  scrollToRow(Math.round(ratio*scrollMaxRow));draw();
 }
 move(e.clientY);scrollRail.onpointermove=e=>move(e.clientY);
});
function finishRailDrag(){railDragging=false;scrollRail.onpointermove=null;showScrollRail()}
scrollRail.addEventListener('pointerup',finishRailDrag);scrollRail.addEventListener('pointercancel',finishRailDrag);
function updateExtent(total=count()){
 const g=geometry,rows=g.columns?Math.ceil(total/g.columns):0;
 scrollMaxRow=Math.max(0,rows-g.rows);
 const cssHeight=Math.max(g.physicalHeight,rows*(g.rowPitch||g.pitch)-((g.rowPitch||g.pitch)-g.cellSize))/g.dpr;
 const capped=Math.min(8000000,cssHeight);
 surface.style.width='100%';surface.style.height=capped+'px';
 scrollScale=cssHeight>view.clientHeight?(cssHeight-view.clientHeight)/Math.max(1,capped-view.clientHeight):1;
}
function measure(){
 const dpr=window.devicePixelRatio,rect=view.getBoundingClientRect();
 const insetX=(Math.ceil(rect.left*dpr)-rect.left*dpr)/dpr,insetY=(Math.ceil(rect.top*dpr)-rect.top*dpr)/dpr;
 geometry=layout(Math.max(0,view.clientWidth-insetX),Math.max(0,view.clientHeight-insetY),dpr,count(),cellSize);
 canvas.style.transform=`translate(${insetX}px,${insetY}px)`;
 canvas.width=geometry.physicalWidth;canvas.height=geometry.physicalHeight;
 canvas.style.width=geometry.physicalWidth/dpr+'px';canvas.style.height=geometry.physicalHeight/dpr+'px';
 geometry.insetX=0;
 geometry.columnPitch=geometry.columns>1?(geometry.physicalWidth-cellSize)/(geometry.columns-1):geometry.pitch;
 geometry.rowPitch=geometry.rows>1?(geometry.physicalHeight-cellSize)/(geometry.rows-1):geometry.pitch;
 document.querySelector('header').style.width='100%';
 document.querySelector('header').style.marginLeft='0';
 updateExtent();updateMetrics();
}
function updateMetrics(){
 const unit=UNITS[zoom].name,amount=geometry.availableCells;
 document.querySelector('#resolution').textContent=`Resolution: 1 Cell (${cellSize} × ${cellSize} px) = 1 ${unit}`;
 document.querySelector('#unit').textContent=`1 Cell = 1 ${['Yr','Mo','Day','Hr','Min','Sec'][zoom]}`;
 slider.value=zoom;
}
function ensureNowVisible(force=false){
 const g=geometry;
 if(!g.columns||now<timeline.birth)return;
 const row=Math.floor(elapsed()/g.columns),top=rowOffset(),rows=Math.max(1,g.rows);
 if(!force&&row>=top&&row<top+rows)return;
 const next=Math.max(0,row-Math.floor(rows/2));
 scrollToRow(next);
}
function setZoom(next){
 next=Math.max(0,Math.min(5,Math.round(next)));if(next===zoom)return;
 const from=visualBoundary(boundary()),oldCount=count(),topRow=rowOffset();
 zoom=next;filled=elapsed();
 // Geometry and canvas are intentionally untouched when only the unit changes.
 updateMetrics();
 transition=reducedMotion.matches?null:{from,to:filled,start:performance.now()};
 updateExtent(Math.max(oldCount,count()));
 scrollToRow(topRow);
 ensureNowVisible();
 draw();
}
function dot(x,y,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,geometry.cellSize*.36,0,Math.PI*2);ctx.fill()}
function glowDot(x,y){
 dot(x,y,theme==='dark'?'#fff':'#333');
}
function visualBoundary(value){
 if(!transition||!geometry.columns)return value;
 const first=rowOffset()*geometry.columns;
 const last=first+Math.max(1,geometry.rows)*geometry.columns-1;
 const clamp=n=>Math.max(first,Math.min(last,n));
 const from=clamp(transition.from),to=clamp(transition.to);
 if(from===to)return value;
 // Batch offscreen changes, allowing the visible lattice the full transition
 // duration even when the year contains tens of millions of second cells.
 const t=Math.max(0,Math.min(1,(performance.now()-transition.start)/DURATION));
 return from+(to-from)*ease(t);
}
let visibleCache={key:'',cells:[]},stageRevision=0;
function visibleCells(){
 const g=geometry,first=rowOffset(),total=count();
 const key=[zoom,cellSize,g.physicalWidth,g.physicalHeight,first,total,stageRevision].join(':');
 if(key===visibleCache.key)return visibleCache.cells;
 const cells=[];
 for(let row=0;row<g.rows;row++)for(let col=0;col<g.columns;col++){
 const i=(first+row)*g.columns+col;if(i>=total)break;
 cells.push({i,x:g.insetX+col*(g.columnPitch||g.pitch)+g.cellSize/2,y:row*(g.rowPitch||g.pitch)+g.cellSize/2,order:stageOrder(timeline.start(zoom,i))});
 }
 visibleCache={key,cells};return cells;
}
function paint(value){
 ctx.clearRect(0,0,canvas.width,canvas.height);
 const g=geometry;if(!g.columns)return;
 const firstRow=rowOffset(),visibleRows=g.rows;
 // One scalar boundary drives all particles; only viewport cells are rendered.
 // The empty lattice is fixed even when the time dataset is smaller than it.
 const cutoff=Math.floor(value);
 for(const {i,x,y,order}of visibleCells()){
 if(i<cutoff&&order)star(x,y,order);else if(i!==cutoff||now<timeline.birth)dot(x,y,theme==='dark'?'#222':'#ededed');
 }
 const active=now>=timeline.birth;
 if(!active&&!transition)return;
 // Follow the same advancing/receding boundary, including its within-row travel.
 const index=Math.max(0,value);
 const whole=Math.floor(index),fraction=index-whole;
 const row=Math.floor(whole/g.columns),col=whole%g.columns;
 const nextCol=(col+1)%g.columns,nextRow=row+(nextCol===0?1:0);
 const x=g.insetX+(col+(nextCol-col)*fraction)*(g.columnPitch||g.pitch)+g.cellSize/2;
 const y=(row-firstRow+(nextRow-row)*fraction)*(g.rowPitch||g.pitch)+g.cellSize/2;
 if(y>=0&&y<=g.physicalHeight&&x<=g.physicalWidth)glowDot(x,y);
}
let lastPaint=0;
function scheduleFrame(){
 if(frame||document.hidden||document.querySelector('#life-dialog').open)return;
 frame=requestAnimationFrame(time=>{frame=0;if(document.hidden||document.querySelector('#life-dialog').open)return;if(time-lastPaint>=1000/30){lastPaint=time;draw()}else scheduleFrame()});
}
function draw(preview=false){
 if(!geometry||document.hidden||(!preview&&document.querySelector('#life-dialog').open))return;
 if(transition&&performance.now()-transition.start>=DURATION){
 const top=rowOffset();transition=null;updateExtent();
 scrollToRow(top);
 ensureNowVisible();
 }
 document.querySelector('#context').textContent='';
 const active=now>=timeline.birth;
 const label=`${active?(elapsed()+1).toLocaleString('en-US'):'0'} / ${count().toLocaleString('en-US')} ${UNITS[zoom].name}${count()===1?'':'s'}`;
 const position=document.querySelector('#position');if(position.textContent!==label)position.textContent=label;
 const value=visualBoundary(boundary());paint(value);updateScrollRail();
 if(transition)scheduleFrame();
}
slider.oninput=()=>setZoom(+slider.value);
document.querySelector('#cell-size').onchange=e=>{cellSize=+e.target.value;measure();draw()};
// Explicit navigation and unit switches keep now in the visible lattice.
document.querySelector('#now').onclick=()=>{
 now=Date.now();transition=null;filled=elapsed();updateMetrics();updateExtent();
 ensureNowVisible(true);
 draw();
};
view.addEventListener('scroll',()=>{draw();showScrollRail()},{passive:true});
// Wheel and touch gestures keep native scrolling; unit changes belong to the slider.
view.tabIndex=0;
// A focused range input can consume wheel gestures in some browsers. Let those
// gestures browse the grid without changing its value.
slider.addEventListener('wheel',e=>{e.preventDefault();view.scrollTop+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?view.clientHeight:1)},{passive:false});
function resized(){const row=rowOffset();measure();scrollToRow(row);draw()}
new ResizeObserver(resized).observe(view);
function watchDensity(){matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener('change',()=>{resized();watchDensity()},{once:true})}
document.querySelector('#theme').onchange=e=>{theme=e.target.value;applyTheme();try{localStorage.setItem('extreme-calendar.theme',theme)}catch{}};
document.querySelector('#theme').onclick=()=>{const control=document.querySelector('#theme');control.value=theme==='dark'?'light':'dark';control.onchange({target:control})};
watchDensity();measure();applyTheme();draw();
setInterval(()=>{
 if(document.hidden||document.querySelector('#life-dialog').open)return;
 now=Date.now();const target=elapsed();
 if(!transition){
 const row=geometry.columns?Math.floor(filled/geometry.columns):0,top=rowOffset();
 const visible=row>=top&&row<top+geometry.rows;
 if(target!==filled){filled=target;updateExtent();scrollToRow(top);if(visible)ensureNowVisible()}
 }
 else transition.to=target;
 draw();
},100);

document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
reducedMotion.addEventListener('change',draw);

document.querySelector('#life-dialog').addEventListener('close',()=>{now=Date.now();draw()});

setInterval(()=>{if(document.hidden||reducedMotion.matches)return;stageIconOrder=stageIconOrder%8+1;stageIcon()},650);

window.addEventListener('star-blur-change',e=>{starBlur=Math.max(0,Math.min(100,+e.detail));beamCache.clear();draw(true)});
