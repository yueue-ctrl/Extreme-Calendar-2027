'use strict';
const {UNITS,layout,yearRange,cellCount,cellStart,cellIndex}=TimeCapacity;
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false});
const view=document.querySelector('#view'),surface=document.querySelector('#surface'),slider=document.querySelector('#scale');
const formatter=new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const formatTime=time=>{const p=Object.fromEntries(formatter.formatToParts(time).map(p=>[p.type,p.value]));return `${p.year}.${p.month}.${p.day} ${p.hour}:${p.minute}:${p.second}`};
let now=Date.now(),year=+formatter.formatToParts(now).find(p=>p.type==='year').value===2027?2027:2026;
let zoom=2,geometry=null,cellSize=8,anchorMode='now',following=true,focusTime=now,pointer=null;
let originX=0,originY=0,scrollScale=1,transition=null,frame=0,wheelAmount=0,lastWheel=0;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const level=()=>Math.min(5,zoom);
const magnification=()=>zoom<=5?1:2**(zoom-4);
const count=()=>zoom<=5?cellCount(year,level()):1;
const activeTime=()=>following?now:focusTime;
const currentIndex=()=>zoom>5?0:cellIndex(year,level(),activeTime());
const start=i=>zoom>5?Math.floor(activeTime()/1000)*1000:cellStart(year,level(),i);
const end=i=>zoom>5?start(i)+1000:cellStart(year,level(),i+1);
const offsetX=()=>Math.round(view.scrollLeft*geometry.dpr);
const offsetY=()=>Math.round(view.scrollTop*scrollScale*geometry.dpr);
function center(){return {x:view.clientWidth/2,y:view.clientHeight/2}}
function measure(){
 const dpr=window.devicePixelRatio,rect=view.getBoundingClientRect();
 const insetX=(Math.ceil(rect.left*dpr)-rect.left*dpr)/dpr,insetY=(Math.ceil(rect.top*dpr)-rect.top*dpr)/dpr;
 geometry=layout(Math.max(0,view.clientWidth-insetX),Math.max(0,view.clientHeight-insetY),dpr,count(),cellSize,magnification());
 canvas.style.transform=`translate(${insetX}px,${insetY}px)`;
 canvas.width=geometry.physicalWidth;canvas.height=geometry.physicalHeight;
 canvas.style.width=geometry.physicalWidth/dpr+'px';canvas.style.height=geometry.physicalHeight/dpr+'px';
 updateMetrics();
 if(zoom>5)geometry.columns=Math.max(1,geometry.columns);
}
function updateMetrics(){
 const unit=UNITS[level()].name,amount=geometry.availableCells;
 document.querySelector('#resolution').textContent=`Resolution: 1 Cell (${cellSize} × ${cellSize} px) = 1 ${unit}${zoom>5?' · '+magnification()+'×':''}`;
 document.querySelector('#available').textContent=`Available Pixels: ${geometry.availablePixels.toLocaleString('en-US')}`;
 document.querySelector('#capacity').textContent=`Time Capacity: ${amount.toLocaleString('en-US')} ${unit}${amount===1?'':'s'}`;
 document.querySelector('#unit').textContent=`1 Cell = 1 ${unit}`;
 document.querySelector('#year').value=year;slider.value=zoom;
 document.querySelector('#in').disabled=zoom===9;document.querySelector('#out').disabled=zoom===0;
}
// Add only the blank margin needed to keep the chosen time under its anchor.
// Very long years use a virtual scrollbar; cells themselves are never scaled to fit.
function place(time,point=center()){
 if(!geometry.columns){surface.style.height=view.clientHeight+'px';return}
 const index=zoom>5?0:cellIndex(year,level(),time),g=geometry;
 const x=index%g.columns*g.pitch+g.cellSize/2,y=Math.floor(index/g.columns)*g.pitch+g.cellSize/2;
 const ax=Math.round(point.x*g.dpr),ay=Math.round(point.y*g.dpr);
 originX=Math.max(0,ax-x);originY=Math.max(0,ay-y);
 const sx=Math.max(0,originX+x-ax),sy=Math.max(0,originY+y-ay);
 const rows=Math.ceil(count()/g.columns);
 const worldWidth=Math.max(g.physicalWidth,originX+Math.min(count(),g.columns)*g.pitch-4,sx+g.physicalWidth);
 const worldHeight=Math.max(g.physicalHeight,originY+rows*g.pitch-4,sy+g.physicalHeight);
 surface.style.width=worldWidth/g.dpr+'px';
 const cssHeight=worldHeight/g.dpr,capped=Math.min(8000000,cssHeight);
 surface.style.height=capped+'px';
 scrollScale=cssHeight>view.clientHeight?(cssHeight-view.clientHeight)/Math.max(1,capped-view.clientHeight):1;
 view.scrollLeft=sx/g.dpr;view.scrollTop=sy/g.dpr/scrollScale;
}
function hit(point){
 if(!geometry?.columns)return -1;
 const x=Math.floor(point.x*geometry.dpr)+offsetX()-originX,y=Math.floor(point.y*geometry.dpr)+offsetY()-originY;
 if(x<0||y<0||x%geometry.pitch>=geometry.cellSize||y%geometry.pitch>=geometry.cellSize)return -1;
 const col=Math.floor(x/geometry.pitch),i=Math.floor(y/geometry.pitch)*geometry.columns+col;
 return col<geometry.columns&&i<count()?i:-1;
}
function pointerAnchor(point){
 const i=hit(point);if(i<0)return focusTime;
 const a=start(i),b=end(i);
 return now>=a&&now<b?now:focusTime>=a&&focusTime<b?focusTime:a+Math.floor((b-a)/2);
}
function stopFollowing(){following=false;focusTime=Math.max(yearRange(year).start,Math.min(yearRange(year).end-1,focusTime))}
function setZoom(next,explicit){
 next=Math.max(0,Math.min(9,Math.round(next)));if(next===zoom&&!explicit)return;
 const point=explicit?.point??(anchorMode==='pointer'&&pointer?pointer:center());
 let time=explicit?.time??(anchorMode==='now'?now:pointer?pointerAnchor(pointer):focusTime);
 const r=yearRange(year);time=Math.max(r.start,Math.min(r.end-1,time));
 const old=document.createElement('canvas');old.width=canvas.width;old.height=canvas.height;old.getContext('2d').drawImage(canvas,0,0);
 focusTime=time;following=explicit?.following??(anchorMode==='now'&&now>=r.start&&now<r.end);
 const direction=next>=zoom?1:-1;zoom=next;
 measure();place(time,point);
 transition=reducedMotion.matches?null:{image:old,start:performance.now(),point:{x:point.x*geometry.dpr,y:point.y*geometry.dpr},direction};
 draw();
}
function paint(){
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
 const g=geometry;if(!g.columns)return;
 const ox=offsetX(),oy=offsetY(),firstRow=Math.max(0,Math.floor((oy-originY)/g.pitch));
 const lastRow=Math.ceil((oy+g.physicalHeight-originY)/g.pitch);
 const firstCol=Math.max(0,Math.floor((ox-originX)/g.pitch));
 const lastCol=Math.min(g.columns,Math.ceil((ox+g.physicalWidth-originX)/g.pitch));
 const current=now>=yearRange(year).start&&now<yearRange(year).end?cellIndex(year,level(),now):-1;
 for(let row=firstRow;row<lastRow;row++)for(let col=firstCol;col<lastCol;col++){
 const i=row*g.columns+col;if(i>=count())break;
 const x=originX+col*g.pitch-ox,y=originY+row*g.pitch-oy;
 const completed=now>=end(i),isNow=zoom>5?now>=start(i)&&now<end(i):i===current;
 const color=completed?'#b8b8b8':'#e4e4e4';
 ctx.fillStyle=color;
 if(zoom>5){
 // Inspect the existing dot's raster structure. Each tile is one base pixel,
 // not a smaller unit of time; no Life Asterisk shape is introduced here.
 const scale=magnification();
 for(let py=0;py<cellSize;py++)for(let px=0;px<cellSize;px++){
  const dx=px+.5-cellSize/2,dy=py+.5-cellSize/2;
  const inside=dx*dx+dy*dy<=(cellSize/2)**2;
  ctx.fillStyle=inside?color:'#fafafa';ctx.fillRect(x+px*scale,y+py*scale,scale-1,scale-1);
 }
 }else{ctx.beginPath();ctx.arc(x+g.cellSize/2,y+g.cellSize/2,g.cellSize/2,0,Math.PI*2);ctx.fill()}
 if(isNow){ctx.strokeStyle='#333';ctx.lineWidth=1;ctx.strokeRect(x-.5,y-.5,g.cellSize+1,g.cellSize+1)}
 }
}
function draw(){
 if(!geometry)return;
 document.querySelector('#clock').textContent=formatTime(now);
 document.querySelector('#now').setAttribute('aria-pressed',String(following));
 document.querySelector('#context').textContent=zoom>5?'Cell · '+magnification()+'×':'';
 const r=yearRange(year),current=now>=r.start&&now<r.end?cellIndex(year,level(),now)+1:0;
 document.querySelector('#position').textContent=`Now: ${current?current.toLocaleString('en-US')+' / '+cellCount(year,level()).toLocaleString('en-US'):'—'} · Focus: ${formatTime(activeTime())}`;
 paint();
 if(transition){
 const t=Math.min(1,(performance.now()-transition.start)/220),ease=1-(1-t)**3;
 // Blend two fixed-size grid states around the selected anchor. Temporal units
 // remain discrete; the interpolated transform exists only during the transition.
 const fresh=document.createElement('canvas');fresh.width=canvas.width;fresh.height=canvas.height;fresh.getContext('2d').drawImage(canvas,0,0);
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
 const {point,direction,image}=transition;
 for(const [img,alpha,scale] of [[image,1-ease,1+direction*.18*ease],[fresh,ease,1-direction*.18*(1-ease)]]){
 ctx.save();ctx.globalAlpha=alpha;ctx.translate(point.x,point.y);ctx.scale(scale,scale);ctx.translate(-point.x,-point.y);ctx.drawImage(img,0,0);ctx.restore();
 }
 if(t>=1)transition=null;
 }
 if(transition&&!frame)frame=requestAnimationFrame(()=>{frame=0;draw()});
}
slider.oninput=()=>setZoom(+slider.value);
document.querySelector('#in').onclick=()=>setZoom(zoom+1);
document.querySelector('#out').onclick=()=>setZoom(zoom-1);
document.querySelector('#anchor').onchange=e=>{anchorMode=e.target.value;following=anchorMode==='now';if(following)setZoom(zoom,{time:now,following:true});else draw()};
document.querySelector('#cell-size').onchange=e=>{cellSize=+e.target.value;measure();place(activeTime());transition=null;draw()};
document.querySelector('#year').onchange=e=>{year=+e.target.value;focusTime=yearRange(year).start;following=false;setZoom(Math.min(zoom,5),{time:focusTime,following:false})};
document.querySelector('#now').onclick=()=>{now=Date.now();const y=+formatter.formatToParts(now).find(p=>p.type==='year').value;year=y===2027?2027:2026;anchorMode='now';document.querySelector('#anchor').value='now';setZoom(5,{time:now,following:true})};
view.addEventListener('scroll',()=>{draw()},{passive:true});
view.addEventListener('wheel',e=>{
 if(e.shiftKey){stopFollowing();return}
 e.preventDefault();const rect=canvas.getBoundingClientRect();pointer={x:e.clientX-rect.left,y:e.clientY-rect.top};
 const time=performance.now();if(time-lastWheel>180||Math.sign(e.deltaY)!==Math.sign(wheelAmount))wheelAmount=0;lastWheel=time;
 const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?view.clientHeight:1);
 wheelAmount+=delta;
 const threshold=e.ctrlKey?24:90;
 if(Math.abs(wheelAmount)>=threshold){const direction=wheelAmount<0?1:-1;wheelAmount=0;setZoom(zoom+direction)}
},{passive:false});
canvas.addEventListener('pointermove',e=>{const rect=canvas.getBoundingClientRect();pointer={x:e.clientX-rect.left,y:e.clientY-rect.top}});
let press=null;
canvas.addEventListener('pointerdown',e=>{press={x:e.clientX,y:e.clientY,scroll:view.scrollTop}});
canvas.addEventListener('pointerup',e=>{
 if(!press||Math.hypot(e.clientX-press.x,e.clientY-press.y)>5||Math.abs(view.scrollTop-press.scroll)>1){press=null;return}
 press=null;const rect=canvas.getBoundingClientRect(),point={x:e.clientX-rect.left,y:e.clientY-rect.top};
 if(hit(point)<0)return;setZoom(zoom+1,{time:pointerAnchor(point),point,following:false});
});
view.addEventListener('pointerdown',e=>{if(e.target!==canvas)stopFollowing()});
view.addEventListener('touchstart',stopFollowing,{passive:true});view.tabIndex=0;
window.addEventListener('keydown',e=>{
 if(e.target===slider||e.target.tagName==='SELECT')return;
 if(e.key==='+'||e.key==='='){e.preventDefault();setZoom(zoom+1)}
 if(e.key==='-'||e.key==='Escape'){e.preventDefault();setZoom(zoom-1)}
 if(['PageUp','PageDown','ArrowUp','ArrowDown','Home','End'].includes(e.key))stopFollowing();
});
function resized(){transition=null;measure();place(activeTime());draw()}
new ResizeObserver(resized).observe(view);
function watchDensity(){matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`).addEventListener('change',()=>{resized();watchDensity()},{once:true})}
watchDensity();measure();place(now);draw();
setInterval(()=>{now=Date.now();if(following&&!transition){const y=+formatter.formatToParts(now).find(p=>p.type==='year').value;if((y===2026||y===2027)&&year!==y){year=y;measure()}focusTime=now;place(now)}draw()},250);
