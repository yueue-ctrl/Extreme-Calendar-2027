'use strict';
const {UNITS,layout,midnight}=TimeCapacity;
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
const view=document.querySelector('#view'),surface=document.querySelector('#surface'),slider=document.querySelector('#scale');
const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const formatTime=time=>{const p=Object.fromEntries(formatter.formatToParts(time).map(p=>[p.type,p.value]));return `${p.year}.${p.month}.${p.day} ${p.hour}:${p.minute}:${p.second}`};
let now=Date.now(),timeline;
let zoom=2,geometry=null,cellSize=12,scrollScale=1,transition=null,frame=0;
let theme='light',lifeData=LifeStages.defaults(),stageBounds=[],starCache=new Map();
try{theme=localStorage.getItem('extreme-calendar.theme')==='dark'?'dark':'light';const saved=localStorage.getItem('extreme-calendar.life.v1');if(saved)lifeData=LifeStages.validate(JSON.parse(saved))}catch{}
function refreshStages(data){
 lifeData=data;timeline=LifeTimeline.create(data.dob,midnight);stageBounds=data.stages.map(s=>{const [y,m,d]=s.start.split('-').map(Number);return midnight(y,m-1,d)});
 if(data.end){const [y,m,d]=data.end.split('-').map(Number);stageBounds.push(midnight(y,m-1,d))}
}
function stageOrder(time){let order=0;for(let i=0;i<lifeData.stages.length;i++){if(time<stageBounds[i])break;order=i+1}if(lifeData.end&&time>=stageBounds.at(-1))return 0;return order}
function star(x,y,order,index){
 const key=order+':'+cellSize;
 if(!starCache.has(key))starCache.set(key,LifeStages.lines(order).map(l=>[(l.x1-32)*cellSize/64,(l.y1-32)*cellSize/64,(l.x2-32)*cellSize/64,(l.y2-32)*cellSize/64]));
 ctx.strokeStyle=theme==='dark'?'#fff':'#000';ctx.lineWidth=1;ctx.lineCap='round';ctx.beginPath();
 const seconds=performance.now()/1000;
 let line=0;
 for(const [x1,y1,x2,y2]of starCache.get(key)){
 const a=reducedMotion.matches?1:StarBreathing.factor(index,line,0,seconds);
 const b=reducedMotion.matches?1:StarBreathing.factor(index,line,1,seconds);
 ctx.moveTo(x+x1*a,y+y1*a);ctx.lineTo(x+x2*b,y+y2*b);line++;
 }ctx.stroke();
}
function applyTheme(){document.body.dataset.theme=theme;document.querySelector('#theme').value=theme;if(geometry)draw()}
refreshStages(lifeData);
window.addEventListener('life-stages-change',e=>{refreshStages(e.detail);transition=null;filled=elapsed();view.scrollTop=0;measure();ensureNowVisible();draw()});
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
function rowOffset(){return geometry?Math.floor(view.scrollTop*scrollScale*geometry.dpr/geometry.pitch):0}
function updateExtent(total=count()){
 const g=geometry,rows=g.columns?Math.ceil(total/g.columns):0;
 const cssHeight=Math.max(g.physicalHeight,rows*g.pitch-4)/g.dpr;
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
 updateExtent();updateMetrics();
}
function updateMetrics(){
 const unit=UNITS[zoom].name,amount=geometry.availableCells;
 document.querySelector('#resolution').textContent=`Resolution: 1 Cell (${cellSize} × ${cellSize} px) = 1 ${unit}`;
 document.querySelector('#available').textContent=`Available Pixels: ${geometry.availablePixels.toLocaleString('en-US')}`;
 document.querySelector('#capacity').textContent=`Time Capacity: ${amount.toLocaleString('en-US')} ${unit}${amount===1?'':'s'}`;
 document.querySelector('#unit').textContent=`1 Cell = 1 ${unit}`;
 slider.value=zoom;
}
function ensureNowVisible(force=false){
 const g=geometry;
 if(!g.columns||now<timeline.birth)return;
 const row=Math.floor(elapsed()/g.columns),top=rowOffset(),rows=Math.max(1,g.rows);
 if(!force&&row>=top&&row<top+rows)return;
 const next=Math.max(0,row-Math.floor(rows/2));
 view.scrollTop=next*g.pitch/g.dpr/scrollScale;
}
function setZoom(next){
 next=Math.max(0,Math.min(5,Math.round(next)));if(next===zoom)return;
 const from=visualBoundary(boundary()),oldCount=count(),topRow=rowOffset();
 zoom=next;filled=elapsed();
 // Geometry and canvas are intentionally untouched when only the unit changes.
 updateMetrics();
 transition=reducedMotion.matches?null:{from,to:filled,start:performance.now()};
 updateExtent(Math.max(oldCount,count()));
 view.scrollTop=topRow*geometry.pitch/geometry.dpr/scrollScale;
 ensureNowVisible();
 draw();
}
function dot(x,y,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,geometry.cellSize/2,0,Math.PI*2);ctx.fill()}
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
function paint(value){
 ctx.fillStyle=theme==='dark'?'#000':'#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
 const g=geometry;if(!g.columns)return;
 const firstRow=rowOffset(),visibleRows=g.rows;
 // One scalar boundary drives all particles; only viewport cells are rendered.
 // The empty lattice is fixed even when the time dataset is smaller than it.
 for(let row=0;row<visibleRows;row++)for(let col=0;col<g.columns;col++){
 const i=(firstRow+row)*g.columns+col;
 if(i>=count())break;
 const x=col*g.pitch+g.cellSize/2,y=row*g.pitch+g.cellSize/2;
 const order=i<Math.floor(value)&&i<count()?stageOrder(timeline.start(zoom,i)):0;
 if(order)star(x,y,order,i);else dot(x,y,theme==='dark'?'#222':'#ededed');
 }
 const active=now>=timeline.birth;
 if(!active&&!transition)return;
 // Follow the same advancing/receding boundary, including its within-row travel.
 const index=Math.max(0,value);
 const whole=Math.floor(index),fraction=index-whole;
 const row=Math.floor(whole/g.columns),col=whole%g.columns;
 const nextCol=(col+1)%g.columns,nextRow=row+(nextCol===0?1:0);
 const x=(col+(nextCol-col)*fraction)*g.pitch+g.cellSize/2;
 const y=(row-firstRow+(nextRow-row)*fraction)*g.pitch+g.cellSize/2;
 if(y>=0&&y<=g.physicalHeight&&x<=g.physicalWidth)dot(x,y,theme==='dark'?'#fff':'#333');
}
let lastPaint=0;
function scheduleFrame(){
 if(frame||document.hidden)return;
 frame=requestAnimationFrame(time=>{frame=0;if(time-lastPaint>=1000/30){lastPaint=time;draw()}else scheduleFrame()});
}
function draw(){
 if(!geometry)return;
 if(transition&&performance.now()-transition.start>=DURATION){
 const top=rowOffset();transition=null;updateExtent();
 view.scrollTop=top*geometry.pitch/geometry.dpr/scrollScale;
 ensureNowVisible();
 }
 document.querySelector('#clock').textContent=formatTime(now);
 document.querySelector('#context').textContent='';
 const active=now>=timeline.birth;
 document.querySelector('#position').textContent=`Now: ${active?(elapsed()+1).toLocaleString('en-US')+' / '+count().toLocaleString('en-US'):'—'}`;
 const value=visualBoundary(boundary());paint(value);
 if(transition||!reducedMotion.matches)scheduleFrame();
}
slider.oninput=()=>setZoom(+slider.value);
document.querySelector('#cell-size').onchange=e=>{cellSize=+e.target.value;measure();draw()};
// Explicit navigation and unit switches keep now in the visible lattice.
document.querySelector('#now').onclick=()=>{
 now=Date.now();transition=null;filled=elapsed();updateMetrics();updateExtent();
 ensureNowVisible(true);
 draw();
};
view.addEventListener('scroll',draw,{passive:true});
// Wheel and touch gestures keep native scrolling; unit changes belong to the slider.
view.tabIndex=0;
// A focused range input can consume wheel gestures in some browsers. Let those
// gestures browse the grid without changing its value.
slider.addEventListener('wheel',e=>{e.preventDefault();view.scrollTop+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?view.clientHeight:1)},{passive:false});
function resized(){const row=rowOffset();measure();view.scrollTop=row*geometry.pitch/geometry.dpr/scrollScale;draw()}
new ResizeObserver(resized).observe(view);
function watchDensity(){matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener('change',()=>{resized();watchDensity()},{once:true})}
document.querySelector('#theme').onchange=e=>{theme=e.target.value;applyTheme();try{localStorage.setItem('extreme-calendar.theme',theme)}catch{}};
watchDensity();measure();applyTheme();draw();
setInterval(()=>{
 now=Date.now();const target=elapsed();
 if(!transition){
 const row=geometry.columns?Math.floor(filled/geometry.columns):0,top=rowOffset();
 const visible=row>=top&&row<top+geometry.rows;
 if(target!==filled){filled=target;updateExtent();view.scrollTop=top*geometry.pitch/geometry.dpr/scrollScale;if(visible)ensureNowVisible()}
 }
 else transition.to=target;
 draw();
},100);

document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
reducedMotion.addEventListener('change',draw);
