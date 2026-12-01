'use strict';
(()=>{
const {defaults,validate,lines,duration,timestamp}=LifeStages,key='extreme-calendar.life.v1';
const dialog=document.querySelector('#life-dialog'),list=document.querySelector('#stages'),status=document.querySelector('#life-status');
let scrollTimer=0;
dialog.addEventListener('scroll',()=>{dialog.dataset.scrolling='true';clearTimeout(scrollTimer);scrollTimer=setTimeout(()=>{dialog.dataset.scrolling='false'},900)},{passive:true});
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
let data=defaults();
try{const saved=localStorage.getItem(key);if(saved)data=validate(JSON.parse(saved))}catch{status.textContent='Could not read saved data. Demo loaded.'}
function message(text){status.textContent=text}
function svg(order){const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');s.setAttribute('viewBox','0 0 64 64');s.setAttribute('role','img');s.setAttribute('aria-label',order+'-line asterisk');for(const coords of lines(order)){const l=document.createElementNS(ns,'line');for(const [k,v]of Object.entries(coords))l.setAttribute(k,v);l.setAttribute('stroke','white');l.setAttribute('stroke-width','1.5');l.setAttribute('stroke-linecap','round');s.append(l)}return s}
function mutate(fn){const next=structuredClone(data);fn(next);try{validate(next);data=next;window.dispatchEvent(new CustomEvent('life-stages-change',{detail:structuredClone(data)}));render();message('Unsaved changes')}catch(e){message(e.message);render()}}
function input(label,value,type,onchange){const wrap=document.createElement('label');wrap.textContent=label;const el=document.createElement('input');el.type=type;el.value=value||'';el.setAttribute('aria-label',label);el.addEventListener('change',()=>onchange(el.value));wrap.append(el);return wrap}
function refreshPreview(row,i){const s=data.stages[i],end=data.stages[i+1]?.start??data.end;row.querySelector('.stage-name-preview').textContent=s.name||'Untitled';row.querySelector('.stage-range').textContent=`${s.start.replaceAll('-','.')} — ${end?end.replaceAll('-','.'):s.start>today()?'Open-ended':'Present'}`;row.querySelector('.stage-duration').textContent=s.start>today()?`${end?duration(s.start,end,today()).toLocaleString()+' days · ':''}Future stage`:`${duration(s.start,end,today()).toLocaleString()} days`}
function render(){document.querySelector('#dob').value=data.dob;list.replaceChildren();data.stages.forEach((s,i)=>{
 const row=document.createElement('article');row.className='stage';
 const preview=document.createElement('div');preview.className='asterisk';preview.append(svg(i+1));row.append(preview);
 const fields=document.createElement('div');fields.className='stage-fields';
 const title=document.createElement('strong');title.className='stage-name-preview';fields.append(title);
 const range=document.createElement('div');range.className='stage-range';fields.append(range);
 const days=document.createElement('div');days.className='stage-duration';fields.append(days);
 const edits=document.createElement('div');edits.className='stage-edits';
 const name=input('Stage '+(i+1)+' name',s.name,'text',v=>mutate(d=>d.stages[i].name=v));
 name.querySelector('input').addEventListener('input',e=>{data.stages[i].name=e.target.value;refreshPreview(row,i);message('Unsaved changes')});edits.append(name);
 const start=input('Stage '+(i+1)+' start',s.start,'date',v=>mutate(d=>{d.stages[i].start=v;if(i===0)d.dob=v}));edits.append(start);
 const end=data.stages[i+1]?.start??data.end;
 const endInput=input('Stage '+(i+1)+' end',end,'date',v=>mutate(d=>{if(i<data.stages.length-1)d.stages[i+1].start=v;else d.end=v||null}));edits.append(endInput);
 if(i===data.stages.length-1){const open=document.createElement('button');open.type='button';open.textContent='Ongoing';open.onclick=()=>mutate(d=>d.end=null);edits.append(open)}
 fields.append(edits);row.append(fields);
 const del=document.createElement('button');del.type='button';del.className='delete-stage';del.textContent='×';del.setAttribute('aria-label','Delete stage '+(i+1));del.onclick=()=>mutate(d=>{d.stages.splice(i,1);if(d.stages.length)d.stages[0].start=d.dob;if(i===d.stages.length)d.end=null});row.append(del);list.append(row);refreshPreview(row,i);
})}
document.querySelector('#life-open').onclick=()=>{render();dialog.showModal()};
document.querySelector('#life-close').onclick=()=>dialog.close();
document.querySelector('#dob').onchange=e=>mutate(d=>{d.dob=e.target.value;if(d.stages.length)d.stages[0].start=d.dob});
document.querySelector('#stage-add').onclick=()=>mutate(d=>{const last=d.stages.at(-1);let date=d.end;if(!date){date=today();if(last&&date<=last.start){const n=new Date(timestamp(last.start));n.setUTCFullYear(n.getUTCFullYear()+1);date=n.toISOString().slice(0,10)}}d.stages.push({name:'New Stage',start:last?date:d.dob});d.end=null});
document.querySelector('#life-save').onclick=()=>{try{validate(data);localStorage.setItem(key,JSON.stringify(data));message('Saved locally')}catch(e){message(e.message)}};
setInterval(()=>{if(dialog.open)list.querySelectorAll('.stage').forEach((row,i)=>refreshPreview(row,i))},60000);
render();
})();
