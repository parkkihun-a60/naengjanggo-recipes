// 재료의 남은 양. it.g: 남은 무게(g, ml), it.g0: 처음 양. g가 없으면 양을 모르는 것이고, 예전처럼 '있음'으로만 센다
const CU=(()=>{const o={},P=["개","마리","모","통","포기","송이","대","캔","봉","단","줄기","장","쪽","알","컵"];
  for(const k in UNIT)for(const u of P)if(k.endsWith(u)&&k.length>u.length){const n=k.slice(0,-u.length),x=o[n];if(!x||P.indexOf(u)<P.indexOf(x[0]))o[n]=[u,UNIT[k]];break}return o})();
const perOf=n=>priceOf(n)?.[1]||0;
const LIQ=/우유|두유|육수|주스|요구르트|생크림/;
// 재료마다 단위는 하나: 개수로 세는 것(c)과 무게로 재는 것(g). 사용자가 바꾼 것은 UMODE(set.um)
let UMODE={};const GDEF=new Set(["상추","오트밀"]);
// 한 개 무게가 그 재료와 다른 종류는 무게로만 센다. 방울토마토 500g이 "토마토 2.5개"로 나오지 않게
const GKIND=/^(토마토#방울|배추#(알배기|봄동|얼갈이)|햄#(소시지|스팸)|치즈#(피자|파마산|크림)|스파게티면#.+|김#(가루|조미)|상추#(양상추|쌈|샐러드)|만두#물|새우#마른)$/;
const modeOf=n=>{if(GKIND.test(n))return "g";n=bn(n);const c=CU[n];return c?UMODE[n]||(GDEF.has(n)?"g":"c"):"g"};
const unU=n=>modeOf(n)==="c"?CU[bn(n)][0]:LIQ.test(bn(n))?"ml":"g";
// 개수의 가장 작은 칸: 달걀·캔·장은 하나씩, 감자는 반 개, 양파·무·두부는 4분의 1
const qMin=n=>{const c=CU[bn(n)];return modeOf(n)!=="c"?1:/^(장|쪽|캔|봉|알)$/.test(c[0])&&c[1]<250||c[1]<=100?1:c[1]<=160?.5:.25};
const toU=(n,g)=>modeOf(n)==="c"?Math.round(g/CU[bn(n)][1]*100)/100:Math.round(g),toG=(n,v)=>modeOf(n)==="c"?v*CU[bn(n)][1]:v;
// 있는 그대로 적는 양. 어림하지 않는다: 2.25개, 1/4개, 385g
function exTxt(n,g){let v=toU(n,g);const u=unU(n);if(modeOf(n)==="c"&&Math.abs(v*4-Math.round(v*4))>.09)v=Math.max(.1,Math.round(v*10)/10);else if(modeOf(n)==="c")v=Math.round(v*4)/4;if(modeOf(n)==="c")return ({.25:"1/4",.5:"반 ",.75:"3/4"}[v]||String(v))+u;return v>=1000&&v%100===0?v/1000+(u==="ml"?"L":"kg"):v+u}
// 요리에 쓴 양을 그 재료를 세는 칸에 맞춘다. 0.3개 썼다고 적으면 남은 것도 지저분해진다
const tidyU=(n,g)=>{if(modeOf(n)==="c"){const m=qMin(n),p=CU[bn(n)][1];return Math.max(m,Math.round(g/p/m)*m)*p}return g<30?Math.max(1,Math.round(g)):g<200?Math.round(g/5)*5:Math.round(g/10)*10};
// 사람이 읽는 양: 낱개로 세는 것은 '3개', 나머지는 '300g'
function amtTxt(n,g){
  n=bn(n);  const c=CU[n],w=v=>v>=1000&&v%100===0?v/1000+(LIQ.test(n)?"L":"kg"):v+(LIQ.test(n)?"ml":"g"),r=v=>v<100?Math.max(10,Math.round(v/10)*10):Math.round(v/50)*50;
  if(!c||modeOf(n)==="g"||c[1]<5&&g/c[1]>30)return w(r(g));const k=g/c[1];if(k<.3)return "조금";if(k<.8)return "반 "+c[0];return (k>=4?Math.round(k):Math.round(k*2)/2)+c[0];
}
const stepG=n=>{const c=CU[n];return c&&c[1]>=30?c[1]*(c[1]>=300?.25:.5):c?c[1]*Math.max(1,Math.round(30/c[1])):Math.max(20,Math.round((perOf(n)||200)/8/10)*10)};
const known=i=>i.kind!=="dish"&&i.g!==undefined;
// 그날 쓸 수 있는 양을 모두 더한다. 하나도 없으면 null, 양을 모르는 것이 있으면 Infinity
function leftG(F,name,date,wait){
  let s=null;for(const i of F)if(isIt(i,name)){if(i.from>date){if(!wait)continue}else if(i.exp<date)continue;s=(s||0)+(i.g===undefined?Infinity:i.g)}return s;
}
// 요리마다 그날 아직 기한이 남은 것으로만 채워 본다. B=[{c:날, g:쓸 양}], had: 앞에서 이미 쓰기로 한 양
function coverG(F,name,B,had=0,wait){
  const P=F.filter(i=>isIt(i,name)).sort((a,b)=>a.exp<b.exp?-1:1).map(i=>({e:i.exp,f:i.from,g:i.g===undefined?Infinity:i.g}));let s=0;
  for(const p of P){const t=Math.min(had,p.g);p.g-=t;had-=t;if(!had)break}
  for(const b of [...B].sort((a,b)=>a.c<b.c?-1:1)){let n=b.g;for(const p of P)if(p.f&&p.f>b.c?wait:p.e>=b.c){const t=Math.min(n,p.g);p.g-=t;n-=t;if(!n)break}s+=b.g-n}
  return s;
}
// 요리 한 번에 쓰는 재료와 양. ft: 포장에 맞춰 조절한 배수(0이면 빼고 만듦)
const useOf=(r,amt,ft={})=>{const o={};for(const [n,q,u] of r?.ing||[]){const g=gramOf(n,q||0,u)*amt/(r.y||2)*(ft[n]??1);if(g>0)o[n]=(o[n]||0)+g}return o};
// 쓰고 나서 이만큼 남으면 다 쓴 것으로 본다
const crumb=i=>Math.max(3,Math.min((i.g0||i.g)*.07,CU[i.n]?CU[i.n][1]*.3:30));
// 냉장실 것, 기한이 가까운 것부터 줄인다. 바꾼 결과만 돌려준다: [물건, 남는 양]
function drawG(F,set,name,g,ex){   // ex: 이만큼 이하로 남으면 버린다. 적힌 양 그대로 뺄 때 쓴다
  const out=[];for(const i of F.filter(i=>known(i)&&isIt(i,name)).sort((a,b)=>(typeOf(set,a)==="냉동")-(typeOf(set,b)==="냉동")||(a.exp<b.exp?-1:1))){if(g<=0)break;const t=Math.min(g,i.g);g-=t;const l=i.g-t;out.push([i,l<=(ex||crumb(i))?0:Math.round(l)])}return out;
}
// ───── 맛 평가 ───── set.rate[요리]={v:2 맛있었다|1 보통|0 별로, d:날, n:몇 번, tag:[…], note}
const RTAG={salt:"짰어요",bland:"싱거웠어요",hot:"매웠어요",sweet:"달았어요",dry:"질기거나 퍽퍽했어요",work:"손이 많이 갔어요",left:"식구가 안 먹었어요"};
const rateOf=(set,n)=>set.rate&&Object.hasOwn(set.rate,n)?set.rate[n]:null;
function rateScore(r,set,dt){const x=rateOf(set,r.n);if(!x)return 0;let s=x.v===2?1.8:x.v===0?-6:0;if(x.tag?.includes("left"))s-=2.5;if(dt==="wd"&&x.tag?.includes("work"))s-=1.5;return s}
// 다음에 만들 때 알려 줄 말
function rateTips(r,set){
  const x=rateOf(set,r?.n);if(!x)return [];const T=x.tag||[],o=[];
  if(T.includes("salt"))o.push("지난번에 짰습니다. 간장·소금·된장·액젓은 적힌 양의 3분의 2만 넣고 간을 보세요.");
  if(T.includes("bland"))o.push("지난번에 싱거웠습니다. 마지막에 간장이나 소금을 조금씩 더하며 간을 보세요.");
  if(T.includes("hot"))o.push("지난번에 매웠습니다. 고춧가루·고추장·고추를 절반으로 줄이세요.");
  if(T.includes("sweet"))o.push("지난번에 달았습니다. 설탕·올리고당·맛술을 절반으로 줄이세요.");
  if(T.includes("dry"))o.push("지난번에 질기거나 퍽퍽했습니다. 센 불에서 오래 익히지 말고, 익는 대로 바로 불을 끄세요.");
  if(x.note)o.push("메모: "+x.note);return o;
}
if(typeof module!=="undefined")module.exports={GKIND,modeOf,exTxt,tidyU,CU,amtTxt,leftG,coverG,useOf,drawG,crumb,rateOf,rateScore,rateTips};
