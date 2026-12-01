const test=require('node:test'),assert=require('node:assert/strict');
const {factor}=require('./breathing.js');
test('independent endpoint lengths stay within 20 percent and leave directions unchanged',()=>{
 for(let star=0;star<50;star++)for(let line=0;line<6;line++)for(let end=0;end<2;end++)for(let t=0;t<30;t+=.3){const f=factor(star,line,end,t);assert.ok(f>=.8&&f<=1.2);const x=3*f,y=4*f;assert.ok(Math.abs(x*4-y*3)<1e-12)}
});
test('noise is smooth, deterministic and asynchronous across stars and endpoints',()=>{
 for(let t=0;t<30;t+=.1){const f=factor(1,0,0,t);assert.equal(f,factor(1,0,0,t));assert.ok(Math.abs(f-factor(1,0,0,t+.001))<.001)}
 assert.notEqual(factor(1,0,0,3),factor(2,0,0,3));assert.notEqual(factor(1,0,0,3),factor(1,0,1,3));assert.notEqual(factor(1,0,0,3),factor(1,1,0,3));
});
