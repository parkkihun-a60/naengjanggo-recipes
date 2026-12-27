// 식구마다 다른 간과 맵기. 한 냄비는 가장 싱겁고 안 맵게 먹는 사람에 맞추고, 더 원하는 사람은 자기 그릇에서 더한다
// p.sa: 0 싱겁게, 1 적당, 2 짭짤. 안 고르면 열두 살 아래는 싱겁게(2025 한국인 영양소 섭취기준: 나트륨을 이 선 아래로 줄이라는 양이 3~5세 1,500mg, 어른 2,300mg)
if(typeof require!=="undefined"&&typeof HP==="undefined")Object.assign(globalThis,require("./data.js"),require("./food.js"),require("./health.js"));
const SALT=["싱겁게","적당히","짭짤하게"],TGT=[.67,1,1.15];
const lowNa=p=>!!p.h?.some(x=>x==="bp"||x==="ckd");
const saltOf=p=>lowNa(p)?0:p.sa??(+p.age<12?0:1);
const tgtOf=p=>lowNa(p)?.5:TGT[saltOf(p)];
// 고춧가루나 고추만 빼면 순해지는 요리. 고추장·김치로 맛을 내거나 매운맛이 본색인 요리는 아니다
const MILD=new Map(),HOTN=/매운|매콤|얼큰|겉절이|김치|육개장|파개장|무생채|초무침|양념 ?꼬막|어향|떡볶이|비빔(?!밥)|칠리|핫/,HOTK=/고추장|김치|깍두기|두반장|카레|칠리|쌈장|핫소스|고추기름/,HOTX=/고춧가루|청양고추|홍고추|풋고추|페페론치노|고추(?!장|기름|냉이)/g;
const seasTxt=r0=>{const r=oR(r0);return (r.s||"")+" "+(r.steps||[]).join(" ")+" "+(r.ing||[]).map(x=>x[0]).join(" ")};
function mildable(r){if(!r||r.h!==1||r.q)return "";if(MILD.has(r))return MILD.get(r);const t=seasTxt(r),x=HOTN.test(r.n)||HOTK.test(t)?[]:[...new Set(t.match(HOTX)||[])],v=(x.length>1?x.filter(w=>w!=="고추"):x).join("·");MILD.set(r,v);return v}
// ───── 맵기 0~10 ───── 고추가 든 양념의 양으로 한 사람 몫의 매운 정도를 어림한다. 숫자는 1작은술(또는 1개, 1g)에 든 매운 성분(mg)
const HOTTS=[[/청양 ?고춧가루|매운 ?고춧가루/,2.3],[/고춧가루/,.92],[/초고추장/,.25],[/고추장/,.39],[/쌈장/,.08],[/두반장/,.35],[/고추기름/,.45],[/스리라차/,.6],[/핫소스|타바스코/,.7],[/칠리플레이크|페페론치노/,1.2],[/칠리소스/,.2],[/칠리가루|칠리파우더/,.6],[/카레가루|고형 ?카레/,.05]];
const HOTCUT=[0,.15,.35,.6,1,1.6,2.4,3.5,5,7.5],lvOfMg=m=>{let i=0;while(i<10&&m>HOTCUT[i]+1e-6)i++;return i};
const HOTM=new Map();
// {full: 적힌 대로, base: 고춧가루나 생고추를 뺐을 때, w: 뺄 수 있는 것, mf·mb: mg}
function hotInfo(r){
  if(!r||r.q)return {full:r?.h===2?7:r?.h?4:0,base:r?.h===2?7:r?.h?4:0,w:"",mf:0,mb:0};
  let o=HOTM.get(r);if(o)return o;let mf=0,cut=0;const y=r.y||2,add=(m,c)=>{mf+=m;if(c)cut+=m};
  try{for(const e of (typeof seaMap==="function"?seaMap(r,1):new Map()).values()){const h=HOTTS.find(x=>x[0].test(e.n));if(!h)continue;const ts=(e.ts||0)+(e.g||0)/(/가루/.test(e.n)?2.4:6)+(e.ml||0)/5;add(h[1]*ts,/고춧가루|페페론치노|칠리플레이크/.test(e.n))}}catch(e){}
  for(const [n,q,u] of r.ing||[]){const g=typeof gramOf==="function"?gramOf(n,q||0,u)/y:0;if(/^(김치|깍두기|총각김치|열무김치|파김치|갓김치)$/.test(n))add(g*.011);else if(n==="청양고추")add((u==="개"?q/y:g/10)*2.4,1);else if(/^(고추|홍고추|풋고추)$/.test(n))add((u==="개"?q/y:g/12)*.4,1)}
  const h=r.h||0,t=seasTxt(r),kid=/(?:덜고|덜어 두고|덜어 둔 뒤|덜어 낸 뒤|덜어 둔 다음|몫을 덜)[^/.]{0,24}고춧가루|고춧가루[^/.]{0,16}(?:빼|넣기 전에 (?:먼저 )?덜)/.test(t),nm=!kid&&/매운|매콤|얼큰|겉절이|육개장|파개장|무생채|초무침|양념 ?꼬막|어향|떡볶이|비빔(?!밥)|칠리|핫/.test(r.n)?"":[...new Set(t.match(HOTX)||[])].filter((w,i,a)=>a.length<2||w!=="고추").join("·"),lo=h===2?6:h?1:0,hi=h===2?10:h?6:4;
  let full=Math.max(lo,Math.min(hi,lvOfMg(mf)));if(h===1&&!mf)full=2;const m=mildable(r),w=m||nm,mb=Math.max(0,mf-cut);
  const base=m?0:w&&cut>0?Math.min(full,kid?lvOfMg(mb):Math.max(h===2?3:h?1:0,lvOfMg(mb))):full;o={full,base,w:base<full?w:"",mf,mb};HOTM.set(r,o);return o;
}
const hotLv=r=>hotInfo(r).full,heatOf=r=>hotInfo(r).base;
const HOTSAY=["전혀 안 매운 맛. 된장국, 간장불고기","매운 기운만 스친 맛. 물에 헹군 김치","살짝 매운 맛. 고춧가루를 조금 뿌린 콩나물국","순한 매운맛. 순한 카레, 케첩을 섞은 떡볶이","조금 매운 맛. 김치볶음밥, 순한맛 라면","어른에게 약간 매운 맛. 갓 담근 배추김치","매콤한 맛. 제육볶음, 김치찌개","얼큰한 맛. 닭볶음탕, 매운맛 라면","매운 맛. 청양고추를 넣은 찌개","아주 매운 맛. 매운 낙지볶음","가장 매운 맛. 불닭볶음면"];
const HOTNM=["안 매움","기운만","살짝","순하게","조금","약간","매콤","얼큰","매움","아주 매움","가장 매움"];
const hotTxt=n=>n?`맵기 ${n}`:"안 매움";
// 이번 냄비의 맵기: 가장 안 맵게 먹는 사람에 맞춰, 뺄 수 있는 만큼만 줄인다. f: 고춧가루를 적힌 양의 몇으로
function hotMade(r,P,set){
  const o=hotInfo(r);if(!P.length||!o.w)return {lv:o.full,f:1,w:"",o};const cap=Math.min(...P.map(p=>spOf(p,set))),lv=Math.max(o.base,Math.min(o.full,cap));if(lv>=o.full)return {lv,f:1,w:"",o};
  const c=o.mf-o.mb,f=lv<=o.base||c<=0?0:Math.max(0,Math.min(1,(HOTCUT[lv]-o.mb)/c));return f>.88?{lv:o.full,f:1,w:"",o}:{lv:f<.2?o.base:lv,f:f<.2?0:f,w:o.w,o};
}
const HFR=f=>f<=.42?"3분의 1":f<=.58?"절반":f<=.72?"3분의 2":"4분의 3";
const SALTY=/간장|소금|된장|액젓|새우젓|고추장|굴소스|쯔유|참치액|쌈장|춘장|치킨스톡|다시다|혼다시/,NOCUT=/소금물|절이|절여|절인|해감|삶|데치|데친/;
// 냄비에 넣을 간: 적힌 양에 곱할 값. 지난번 맛 평가도 같이 본다
function potSalt(r,P,set){const x=typeof rateOf==="function"?rateOf(set,r.n)?.tag||[]:[],t=x.includes("salt")?.75:x.includes("bland")?1.2:1;const b=typeof saltCut==="function"?saltCut(r):1;return {t,b,f:Math.min(1.2,(P.length?Math.min(1,...P.map(tgtOf)):1)*t*b),low:P.filter(p=>tgtOf(p)<1)}}
const FR=f=>f<=.42?"3분의 1":f<=.58?"절반":f<=.7?"3분의 2":f<=.85?"4분의 3":"";
const TSP=v=>v>=2.8?(q=>(Math.floor(q)||"")+(Math.floor(q)?"큰술":"")+(q%1?Math.floor(q)?" 반":"반 큰술":""))(Math.max(1,Math.round(v/3*2)/2)):v<.18?"몇 방울":v<.38?"4분의 1작은술":v<.63?"반 작은술":v<.88?"4분의 3작은술":(q=>Math.floor(q)+"작은술"+(q%1?" 반":""))(Math.min(2.5,Math.round(v*2)/2));
const PIN=v=>v<.7?"아주 조금":Math.min(6,Math.round(v))+"꼬집";
// 모자란 나트륨(mg)을 무엇으로 얼마나 채울지. 1작은술: 국간장 400mg, 간장 310mg. 소금 한 꼬집 165mg
function saltBy(r,mg){
  const s=seasTxt(r);if(HP(r).soup&&r.cu!=="양")return "국간장 "+TSP(mg/400);
  if(r.cu==="양"||!/간장|된장|굴소스|쯔유|액젓/.test(s))return "소금 "+PIN(mg/165);return "간장 "+TSP(mg/310);
}
const NOHOT=/미역국|샐러드|죽$|죽 |요거트|토스트|샌드위치|팬케이크|핫케이크|시금치|과일|타락|스무디|수란|프렌치|양갱|식혜|케이크/;
function hotBy(r,sp,made,M){   // made: 이번에 낸 맵기
  if(sp<=made||r.q||NOHOT.test(r.n))return "";const o=hotInfo(r),end=HP(r).soup||/조림|찌개|탕|찜/.test(r.n)?"(넣고 한 번 더 데우기)":"";
  if(M?.w){const to=Math.min(sp,o.full),mg=(to>=o.full?o.mf:HOTCUT[to])-(o.mb+(o.mf-o.mb)*M.f);if(/고춧가루/.test(M.w))return mg<.08?"":"고춧가루 "+(mg/.92<.18?"한 꼬집":TSP(mg/.92))+end;return M.w.replace("·","나 ")+(to>made+3?" 넉넉히":" 조금")+end}
  if(sp<5||sp-made<2)return "";
  return r.cu==="양"?/파스타|스파게티|피자|리조또|토마토|수프|스튜|스테이크/.test(r.n)?"후추나 칠리플레이크 조금":"":r.cu==="일"?"시치미나 고춧가루 조금":r.cu==="중"?"고추기름 조금":HP(r).soup?"고춧가루 반 작은술이나 썬 청양고추":/볶음밥|덮밥|국수|볶음|조림|찜|불고기|구이|전$|부침/.test(r.n)?"썬 청양고추나 고춧가루 조금":"";
}
// 한 사람이 자기 몫에 더할 것. q: 1인분에 곱할 값
function addOn(p,r,P,set,q=1){
  if(!r||r.q)return {};const {f,t,b}=potSalt(r,P,set),mg=lowNa(p)?0:(tgtOf(p)*t*b-f)*(HP(r).sn||0)*share(p)*q,M=hotMade(r,P,set);
  return {mg,salt:mg>=70?saltBy(r,Math.min(mg,620)):"",hot:hotBy(r,spOf(p,set),M.lv,M)};
}
const names=L=>L.map(p=>p.name).join(", ");
// 따라하기에 보여 줄 말. n: 만들 인분
function tasteCook(r,P,set,n){
  if(!r||r.q||!P.length)return [];const o=[],{t,b,f,low}=potSalt(r,P,set),sn=HP(r).sn||0,HM=hotMade(r,P,set),m=HM.w,mild=m?P.filter(p=>spOf(p,set)<HM.o.full):[],salty=sn>=150,cut=FR(f);
  if(salty&&cut)o.push(`간장·소금·장 같은 짠 양념은 적힌 양의 <b>${cut}</b>만 넣으세요. ${[low.length?esc1(names(low))+(low.length>1?" 모두":"")+" 싱겁게 먹습니다":"",t<1?"지난번에 짰습니다":"",b<.95?"영상대로 넣으면 한 끼에 너무 짭니다":""].filter(Boolean).join(". ")}.`);
  else if(salty&&t>1)o.push("지난번에 싱거웠습니다. 짠 양념을 조금 더 넣고 간을 보세요.");
  if(m)o.push((HM.f?`<b>${m}</b>는 적힌 양의 <b>${HFR(HM.f)}</b>만 넣으세요. 맵기 ${HM.o.full}에서 ${HM.lv}쯤으로 순해집니다. ${esc1(names(mild))}에 맞춘 양입니다.`:`<b>${m}</b>는 빼고 만드세요. ${HM.lv?`맵기 ${HM.o.full}에서 ${HM.lv}쯤으로 순해집니다. `:""}${esc1(names(mild))}도 먹습니다.`).replace(/([가-힣])<\/b>는/,(x,c)=>c+"</b>"+((c.charCodeAt(0)-44032)%28?"은":"는")));
  const G={};for(const p of P){const a=addOn(p,r,P,set),k=[a.salt,a.hot].filter(Boolean).join(", ");if(k)(G[k]=G[k]||[]).push(p)}
  for(const k in G)o.push(`<b>${esc1(names(G[k]))}</b> 그릇에 더하기: ${k}`);
  const all=P.reduce((s,p)=>s+share(p),0),more=P.filter(p=>addOn(p,r,P,set).salt&&tgtOf(p)>f),ms=more.reduce((s,p)=>s+share(p),0),lo=P.filter(p=>!more.includes(p));
  if(more.length&&lo.length&&!/구이$|튀김|전$|샐러드|김밥|주먹밥/.test(r.n)){const mg=more.reduce((s,p)=>s+(tgtOf(p)*t*b-f)*share(p),0)/all*n*sn;if(mg>=120)o.push(`냄비에서 나누려면 ${esc1(names(lo))} 몫 ${Math.round(n*(all-ms)/all*2)/2||.5}인분을 먼저 덜고, 남은 데에 ${saltBy(r,mg)} 더 넣어 1분 익히세요.${m&&more.every(p=>spOf(p,set)>HM.lv)?` ${HM.f?"남은 ":""}${m.replace("·","나 ")}도 이때 넣습니다.`:""}`)}
  if(Object.keys(G).some(k=>/간장|소금/.test(k)))o.push("더할 때는 절반만 먼저 넣고 맛본 뒤 채우세요.");
  return o;
}
const esc1=s=>typeof esc==="function"?esc(s):s;
// 지금 단계에 짠 양념이나 고추가 있으면 한 줄로 다시 알린다
function tasteStep(s,r,P,set){
  if(!P.length||r.q)return "";if(r.dt)s=posT(s);const {f}=potSalt(r,P,set),cut=FR(f),a=[],HM=hotMade(r,P,set),m=HM.w;
  if(cut&&SALTY.test(s)&&!NOCUT.test(s)&&(HP(r).sn||0)>=150)a.push(`짠 양념은 ${cut}만`);if(m&&/고춧가루|고추|페페론치노/.test(s))a.push(HM.f?`${m} ${HFR(HM.f)}만`:m+" 빼기");return a.join(", ");
}
if(typeof module!=="undefined")module.exports={SALT,saltOf,tgtOf,lowNa,mildable,heatOf,hotLv,hotInfo,hotMade,potSalt,addOn,tasteCook,tasteStep,saltBy,hotBy};
