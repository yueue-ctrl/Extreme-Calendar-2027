(function(root){
'use strict';
function hash(n){n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967295}
function noise(seed,t){const i=Math.floor(t),f=t-i,s=f*f*f*(f*(f*6-15)+10);return (hash(seed^Math.imul(i,374761393))*(1-s)+hash(seed^Math.imul(i+1,374761393))*s)*2-1}
function factor(index,line,end,seconds){
 const starSeed=Math.imul(index+1,1597334677),seed=starSeed^Math.imul(line+1,381201581)^Math.imul(end+1,958282739);
 const amplitude=.14+.06*hash(starSeed),speed=.28+.22*hash(seed^12345),phase=hash(seed^54321)*1000;
 return 1+amplitude*noise(seed,seconds*speed+phase);
}
const api={noise,factor};if(typeof module!=='undefined')module.exports=api;else root.StarBreathing=api;
})(globalThis);
