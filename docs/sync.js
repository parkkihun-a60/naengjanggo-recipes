// 두 폰이 같은 냉장고를 쓰게 맞추기. 잠그고 보내는 일은 폰 쪽(Share.java)이 하고, 여기서는 무엇이 언제 바뀌었는지만 센다
// 자료를 '줄 이름 → 값'으로 펴고, 줄마다 바꾼 때를 적는다. 두 폰의 줄을 견줘 나중 것을 남긴다
const SY={meta:null,top:0,auto:0,last:0,err:"",wait:null,busy:"",code:"",pushT:0,autoAt:0,old:[]};
const SYV=1,TB="\t";
const MINE=/^(me|st|hi|noti|ssgWeb|nt|ntf|ai|aim|aimax|auto|v14|v18)$/;   // 폰마다 따로 두는 설정
const EACH=["rate","price","psize","paid","life","evoff","ownr","cus","did","xbuy","sea"],PEACH=["cooked","ate","fit","offm","log","ask","sub","out","pk","ulog"];   // 한 줄씩 나눠 견주는 것
const isO=o=>o&&typeof o==="object"&&!Array.isArray(o);
function hash(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}return ((a^b>>>16)>>>0).toString(36)+((b^a>>>13)>>>0).toString(36)}
function flat(S,F,RC){
  const o={},p=(k,v)=>{if(v!==undefined)o[k]=JSON.stringify(v)};
  for(const k in S.set){if(MINE.test(k))continue;if(EACH.includes(k)&&isO(S.set[k]))for(const n in S.set[k])p("e"+TB+k+TB+n,S.set[k][n]);else p("s"+TB+k,S.set[k])}
  if(S.plan){const g={seed:S.seed};for(const k in S.plan){if(PEACH.includes(k)){for(const n in S.plan[k]||{})p("p"+TB+k+TB+n,S.plan[k][n])}else g[k]=S.plan[k]}p("g",g)}
  for(const k in S.checks)p("c"+TB+k,S.checks[k]);for(const x of S.orders||[])p("o"+TB+x.id,x);
  p("x"+TB+"chans",(S.chans||[]).map(({busy,...c})=>c));p("x"+TB+"packOn",S.packOn||[]);p("x"+TB+"packOff",S.packOff||[]);
  for(const i of F)p("f"+TB+i.id,i);for(const x of RC)if(!x.pack&&x.status!=="load")p("r"+TB+x.id,x);return o;
}
function unflat(o,S,F,RC){
  const T={...S,set:{},checks:{},orders:[],plan:null},nF={},nR={},pl={},V=k=>JSON.parse(o[k]);for(const k in S.set)if(MINE.test(k))T.set[k]=S.set[k];
  for(const k in o){const [t,a,...z]=k.split(TB),b=z.join(TB),v=V(k);if(a==="__proto__"||b==="__proto__")continue;
    if(t==="s"&&!MINE.test(a))T.set[a]=v;else if(t==="e")(T.set[a]=T.set[a]||{})[b]=v;else if(t==="g"){const {seed,...r}=v;T.seed=seed||1;T.plan=r}else if(t==="p")(pl[a]=pl[a]||{})[b]=v;
    else if(t==="c")T.checks[a+(b?TB+b:"")]=v;else if(t==="o")T.orders.push(v);else if(t==="x"&&["chans","packOn","packOff"].includes(a))T[a]=v;else if(t==="f")nF[a]=v;else if(t==="r")nR[a]=v}
  if(T.plan)for(const k of PEACH)T.plan[k]=pl[k]||{};
  const ord=(L,N)=>{const out=[];for(const x of L){if(N[x.id]){out.push(N[x.id]);delete N[x.id]}}return out.concat(Object.values(N))};
  T.orders.sort((a,b)=>a.id<b.id?-1:1);return {S:T,F:ord(F,nF),RC:ord(RC.filter(x=>!x.pack),nR)};
}
// 지금 상태를 앞서 적어 둔 것과 견줘 바뀐 줄에 때를 적는다. auto: 앱이 저절로 바꾼 것. 사람이 바꾼 것을 덮지 않게 앞 때에 1만 더한다
function stamp(meta,o,auto,now){
  let n=0;const top=()=>SY.top=Math.max(now,SY.top+1),at=l=>auto?(l?l[0]+1:1):top();let t=0;
  for(const k in o){const h=hash(o[k]),l=meta[k];if(l&&l[1]===h)continue;meta[k]=[auto?at(l):t||(t=top()),h];n++}
  for(const k in meta)if(!(k in o)&&meta[k][1]!==0){meta[k]=[auto?at(meta[k]):t||(t=top()),0];n++}
  for(const k in meta)if(meta[k][1]===0&&meta[k][0]<now-6e9)delete meta[k];   // 지운 표시는 두 달쯤 둔다
  return n;
}
// 다른 폰의 줄 가운데 더 나중 것만 고른다
function newer(meta,m){const out={};for(const k in m){const r=m[k];if(!Array.isArray(r)||!(r[0]>=0))continue;const l=meta[k],h=r.length>1?hash(r[1]):0;if(l&&l[1]===h){if(r[0]>l[0])l[0]=r[0];continue}if(l?r[0]>l[0]||r[0]===l[0]&&String(h)>String(l[1]):h!==0)out[k]=[r[0],h,r[1]]}return out}
if(typeof module!=="undefined")module.exports={SY,flat,unflat,stamp,newer,hash,MINE};
