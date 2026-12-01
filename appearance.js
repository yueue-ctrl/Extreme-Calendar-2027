'use strict';
(()=>{
 const slider=document.querySelector('#background-opacity'),output=document.querySelector('#opacity-value');
 const key='extreme-calendar.background-opacity';let value=65;
 try{const saved=localStorage.getItem(key);if(saved!==null&&Number.isFinite(+saved))value=Math.max(0,Math.min(100,+saved))}catch{}
 function apply(){document.documentElement.style.setProperty('--background-opacity',value/100);slider.value=value;output.value=value+'%';output.textContent=value+'%'}
 slider.oninput=()=>{value=+slider.value;apply();try{localStorage.setItem(key,String(value))}catch{}};
 apply();
})();
