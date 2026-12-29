export const alphabet="0123456789ABCDEF";
export const initial={base:10,a:"987",b:"76"};
export const presets=[initial,{base:2,a:"1111",b:"1"},{base:16,a:"FFFF",b:"FFFF"},
 {base:8,a:"0",b:"0"},{base:12,a:"AB",b:"1"}];
export function digits(s,base){
 if(!Number.isInteger(base)||base<2||base>16||typeof s!=="string"||
  !/^(?:0|[1-9A-F][0-9A-F]{0,3})$/.test(s))
  throw new RangeError("Use 1–4 uppercase digits, no leading zero except zero");
 const d=[...s].map(c=>alphabet.indexOf(c));
 if(d.some(v=>v>=base))throw new RangeError("Digit not available in selected base");
 return d;
}
export function value(d,base){
 return d.reduce((v,x)=>v*base+x,0);
}
export function add(state){
 const {base,a,b}=state,A=digits(a,base),B=digits(b,base);
 const columns=[];
 let carry=0;
 for(let i=0;i<Math.max(A.length,B.length)||carry;i++){
  const x=A[A.length-1-i]??0,y=B[B.length-1-i]??0;
  const input=carry,total=x+y+input;
  carry=Math.floor(total/base);
  columns.push({place:i,a:x,b:y,input,total,digit:total%base,output:carry});
 }
 const result=[...columns].reverse().map(c=>alphabet[c.digit]).join("");
 return {columns,result,decimalA:value(A,base),decimalB:value(B,base),
  decimalSum:value(A,base)+value(B,base)};
}
export const equal=(a,b)=>a.base===b.base&&a.a===b.a&&a.b===b.b;
export function commit(applied,draft,history){
 add(draft);
 return equal(applied,draft)?{applied,history}:
  {applied:{...draft},history:[...history,applied].slice(-32)};
}
export function undo(applied,history){
 return history.length?{applied:history.at(-1),history:history.slice(0,-1)}:
  {applied,history};
}
