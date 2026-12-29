import {alphabet,initial,presets,add,equal,commit,undo} from "./model.mjs";
const $=id=>document.getElementById(id);
let applied={...initial},draft={...initial},history=[];
const text=(id,s)=>{$(id).textContent=s};
for(let base=2;base<=16;base++){
 const o=document.createElement("option");o.value=String(base);o.textContent="Base "+base;
 $("base").append(o);
}
function element(tag,content){
 const el=document.createElement(tag);el.textContent=content;return el;
}
function columns(prefix,r){
 const heading=$(prefix+"heading"),rows=$(prefix+"rows");
 heading.replaceChildren();rows.replaceChildren();
 const ordered=[...r.columns].reverse(),head=document.createElement("tr");
 head.append(element("th","Place"));
 ordered.forEach(c=>{
  const th=element("th",c.place);th.scope="col";th.dataset.place=c.place;head.append(th);
 });
 heading.append(head);
 for(const [key,label] of [["input","Carry in"],["a","Operand A"],["b","Operand B"],
  ["total","Total (decimal)"],["digit","Result digit"],["output","Carry out"]]){
  const tr=document.createElement("tr");tr.dataset.row=key;
  const th=element("th",label);th.scope="row";tr.append(th);
  ordered.forEach(c=>{
   const val=["a","b","digit"].includes(key)?alphabet[c[key]]:c[key];
   const td=element("td",val);td.dataset.place=c.place;
   if((key==="input"||key==="output")&&val===1)td.className="carry";
   tr.append(td);
  });
  rows.append(tr);
 }
}
function receipt(s,r){return s.a+" + "+s.b+" = "+r.result+" · base "+s.base;}
function sync(){
 for(const k of ["base","a","b"])$(k).value=String(draft[k]);
}
function refresh(message){
 const a=add(applied);columns("",a);text("applied-receipt",receipt(applied,a));
 text("decimal-receipt","Decimal: "+a.decimalA+" + "+a.decimalB+" = "+a.decimalSum);
 text("alphabet","Allowed digits: "+alphabet.slice(0,draft.base));
 try{
  const d=add(draft);columns("draft-",d);text("draft-receipt",receipt(draft,d));
  $("apply").disabled=equal(applied,draft);text("status",message);
 }catch(e){
  $("draft-heading").replaceChildren();$("draft-rows").replaceChildren();
  text("draft-receipt","Invalid draft");$("apply").disabled=true;text("status",e.message);
 }
 $("undo").disabled=history.length===0;text("history",history.length);
}
for(const key of ["base","a","b"]){
 $(key).addEventListener("input",()=>{
  draft[key]=key==="base"?Number($(key).value):$(key).value;refresh("Draft changed");
 });
}
for(const [i,p] of presets.entries()){
 const b=document.createElement("button");b.id="preset-"+i;
 b.textContent="Base "+p.base+": "+p.a+" + "+p.b;
 b.addEventListener("click",()=>{draft={...p};sync();refresh("Preset drafted");});
 $("presets").append(b);
}
$("apply").addEventListener("click",()=>{
 ({applied,history}=commit(applied,draft,history));refresh("Applied");
});
$("undo").addEventListener("click",()=>{
 ({applied,history}=undo(applied,history));draft={...applied};sync();refresh("Undone");
});
$("reset").addEventListener("click",()=>{
 applied={...initial};draft={...initial};history=[];sync();refresh("Reset");
});
sync();refresh("Ready");
