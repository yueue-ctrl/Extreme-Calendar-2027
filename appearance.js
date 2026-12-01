'use strict';
(()=>{
 function setting(id,outputId,key,fallback,apply){
  const slider=document.querySelector(id),output=document.querySelector(outputId);let value=fallback;
  try{const saved=localStorage.getItem(key);if(saved!==null&&Number.isFinite(+saved))value=Math.max(0,Math.min(100,+saved))}catch{}
  function update(){slider.value=value;output.value=value+'%';output.textContent=value+'%';apply(value)}
  slider.oninput=()=>{value=Math.max(0,Math.min(100,+slider.value));update();try{localStorage.setItem(key,String(value))}catch{}};
  // A real 28px hit area and explicit endpoint mapping avoid WKWebView's tiny
  // native range hitbox: 0 and 100 are reachable with mouse and trackpad alike.
  let dragging=false;
  function point(e){const r=slider.getBoundingClientRect(),half=6;slider.value=Math.round(Math.max(0,Math.min(1,(e.clientX-r.left-half)/Math.max(1,r.width-2*half)))*100);slider.oninput()}
  slider.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();dragging=true;slider.setPointerCapture(e.pointerId);point(e)});
  slider.addEventListener('pointermove',e=>{if(dragging)point(e)});
  slider.addEventListener('pointerup',e=>{if(dragging)point(e);dragging=false});
  slider.addEventListener('pointercancel',()=>{dragging=false});update();
 }
 setting('#background-opacity','#opacity-value','extreme-calendar.background-opacity',65,v=>document.documentElement.style.setProperty('--background-opacity',v/100));
 setting('#star-blur','#star-blur-value','extreme-calendar.star-blur',35,v=>window.dispatchEvent(new CustomEvent('star-blur-change',{detail:v})));
})();
