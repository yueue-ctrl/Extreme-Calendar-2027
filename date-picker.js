'use strict';
(()=>{
 const host=document.querySelector('#life-dialog');let popup=null,anchor=null,month=0,year=2000;
 const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
 function close(){popup?.remove();popup=null;anchor=null}
 function draw(){
 popup.replaceChildren();
 const head=document.createElement('div');head.className='calendar-head';
 function nav(label,delta){const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-label',delta<0?'Previous month':'Next month');b.onclick=()=>{month+=delta;if(month<0){month=11;year--}if(month>11){month=0;year++}draw()};return b}
 head.append(nav('‹',-1));
 for(const type of ['month','year']){const s=document.createElement('select');s.setAttribute('aria-label',type==='month'?'Calendar month':'Calendar year');const values=type==='month'?months:Array.from({length:251},(_,i)=>1900+i);values.forEach((value,i)=>{const o=document.createElement('option');o.value=type==='month'?i:value;o.textContent=value;s.append(o)});s.value=type==='month'?month:year;s.onchange=()=>{if(type==='month')month=+s.value;else year=+s.value;draw()};head.append(s)}head.append(nav('›',1));popup.append(head);
 const grid=document.createElement('div');grid.className='calendar-grid';['S','M','T','W','T','F','S'].forEach(day=>{const el=document.createElement('span');el.textContent=day;grid.append(el)});
 const offset=new Date(Date.UTC(year,month,1)).getUTCDay(),days=new Date(Date.UTC(year,month+1,0)).getUTCDate();
 for(let i=0;i<offset;i++)grid.append(document.createElement('span'));
 for(let d=1;d<=days;d++){const date=`${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`,b=document.createElement('button');b.type='button';b.textContent=d;b.setAttribute('aria-label',date);if(anchor.value===date)b.className='selected';b.onclick=()=>{const target=anchor;close();target.value=date;target.dispatchEvent(new Event('input',{bubbles:true}));target.dispatchEvent(new Event('change',{bubbles:true}))};grid.append(b)}popup.append(grid);
 }
 function open(input){close();anchor=input;const date=input.value||new Date().toISOString().slice(0,10);[year,month]=date.split('-').map(Number);month--;popup=document.createElement('div');popup.className='calendar-popup';popup.setAttribute('role','dialog');popup.setAttribute('aria-label','Choose date');host.append(popup);draw();const r=input.getBoundingClientRect();const container=host.getBoundingClientRect();popup.style.left=(Math.max(12,Math.min(r.left,innerWidth-292))-container.left)+'px';popup.style.top=(Math.max(12,Math.min(r.bottom+8,innerHeight-popup.offsetHeight-12))-container.top+host.scrollTop)+'px';
 }
 function attach(){host.querySelectorAll('input[type="date"]').forEach(input=>{if(input.dataset.calendar)return;input.dataset.calendar='true';const b=document.createElement('button');b.type='button';b.className='date-trigger';b.setAttribute('aria-label','Choose '+(input.getAttribute('aria-label')||'date of birth'));b.innerHTML='<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M4 10h16M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.4"/></svg>';b.onclick=()=>open(input);input.parentElement.classList.add('date-field');const wrap=document.createElement('span');wrap.className='date-input';input.before(wrap);wrap.append(input,b)})}
 new MutationObserver(attach).observe(document.querySelector('#stages'),{childList:true,subtree:true});attach();
 host.addEventListener('click',e=>{if(popup&&!popup.contains(e.target)&&!e.target.closest('.date-trigger'))close()});
 host.addEventListener('keydown',e=>{if(e.key==='Escape'&&popup){e.preventDefault();e.stopPropagation();close()}},true);
 host.addEventListener('close',close);host.addEventListener('wheel',close,{passive:true});
})();
