import test from "node:test";
import assert from "node:assert/strict";
import {initial,add,commit,undo} from "../site/model.mjs";
const repr=(n,base)=>BigInt(n).toString(base).toUpperCase();
function oracle(r,a,b,base){
 assert.equal(r.result,repr(BigInt(a)+BigInt(b),base));
 assert.equal(r.decimalSum,a+b);
 let weight=1n,reconstructed=0n,prior=0;
 for(const c of r.columns){
  assert.equal(c.input,prior);
  assert.equal(c.a+c.b+c.input,c.digit+c.output*base);
  assert.ok(c.digit>=0&&c.digit<base);
  reconstructed+=BigInt(c.digit)*weight;
  weight*=BigInt(base);prior=c.output;
 }
 assert.equal(prior,0);assert.equal(reconstructed,BigInt(a)+BigInt(b));
}
test("All two-digit operand pairs in every radix against independent BigInt",()=>{
 let cases=0;
 for(let base=2;base<=16;base++){
  for(let a=0;a<base*base;a++)for(let b=0;b<base*base;b++){
   const r=add({base,a:repr(a,base),b:repr(b,base)});
   oracle(r,a,b,base);cases++;
  }
 }
 assert.equal(cases,243847);
});
test("Four-digit extremes, unequal length, no truncated carry",()=>{
 for(let base=2;base<=16;base++){
  const max=base**4-1;
  for(const [a,b] of [[max,max],[max,1],[0,max],[base**3,base-1],[0,0]]){
   const r=add({base,a:repr(a,base),b:repr(b,base)});
   oracle(r,a,b,base);
  }
 }
 assert.equal(add({base:16,a:"FFFF",b:"FFFF"}).result,"1FFFE");
 assert.deepEqual(add(initial).columns.map(c=>c.digit),[3,6,0,1]);
 for(const bad of [{...initial,a:"00"},{...initial,a:"1a"},{...initial,a:""},
  {...initial,base:2},{...initial,b:"10000"},{...initial,base:17}])
  assert.throws(()=>add(bad),RangeError);
});
test("Distinct applied state, undo and capped history",()=>{
 let applied={...initial},history=[],draft={base:2,a:"1111",b:"1"};
 ({applied,history}=commit(applied,draft,history));assert.equal(history.length,1);
 ({applied,history}=commit(applied,draft,history));assert.equal(history.length,1);
 ({applied,history}=undo(applied,history));assert.deepEqual(applied,initial);
 for(let i=0;i<40;i++)({applied,history}=commit(applied,{base:10,a:String(i),b:"1"},history));
 assert.equal(history.length,32);
});
