// 상차림 보기. 요리를 하나씩 고르지 않고 한 상, 하루, 앞뒤 날을 함께 본다
// 식약처 어린이 급식관리지침서: 같은 재료로 두 가지 이상 만들지 않고, 조리법과 색을 되풀이하지 않는다
const MGRP=[[/^(두부|순두부|연두부|유부|건두부|콩|콩비지|청국장)$/,"두부·콩"],[/^(달걀|메추리알)$/,"달걀"],[/^닭/,"닭고기"],[/^(돼지|햄|베이컨|소시지|스팸)/,"돼지고기"],[/^(소고기|소갈비)/,"소고기"],[/^다짐육/,"다짐육"],[/오리/,"오리고기"],[/버섯$|^버섯/,"버섯"],[/^(새우|오징어|낙지|주꾸미|문어|꽃게|맛살)/,"새우·오징어"],[/^(바지락|굴|꼬막|홍합|전복|조개|가리비)/,"조개"],[/^(고등어|갈치|삼치|가자미|연어|대구|동태|명태|코다리|조기|참치|꽁치|북어|장어|임연수|아귀)/,"생선"],[/^(배추|김치|봄동|얼갈이)$/,"배추"],[/^(감자)$/,"감자"],[/^(고구마)$/,"고구마"],[/^(어묵)$/,"어묵"]];
const grpOf=n=>(MGRP.find(([re])=>re.test(n))||[0,n])[1];
const menuM=new WeakMap();
// 요리의 됨됨이: 중심 재료 무리, 조리법, 맛, 손이 가는 시간
function trait(r){
  if(!r)return {g:[],k:"",f:"",hand:0,all:0};let o=menuM.get(r);if(o)return o;const R0=oR(r).steps||[],st=R0.join(" "),n=r.n,E=r.ing?.length?essOf(r):[],G=new Set();
  for(const g of E)if(g.length<3)for(const x of g)G.add(grpOf(x));
  const sum=(r.ing||[]).reduce((a,[x,q,u])=>a+gramOf(x,q||0,u),0)||1;for(const [x,q,u] of r.ing||[]){const g=grpOf(x);if(gramOf(x,q||0,u)/sum>=.28||/두부·콩|달걀|고기|생선|조개|오징어|다짐육/.test(g)&&gramOf(x,q||0,u)/(r.y||2)>=(g==="달걀"?45:40))G.add(g)}
  for(const [re,g] of [[/두부/,"두부·콩"],[/달걀|계란|프리타타|오믈렛|수란/,"달걀"],[/버섯|양송이|팽이|느타리|표고/,"버섯"],[/감자/,"감자"],[/고구마/,"고구마"],[/김치|배추|봄동/,"배추"],[/어묵/,"어묵"]])if(re.test(n))G.add(g);
  const k=/조림|장조림|졸임/.test(n)?"조림":/찌개|국$|국밥|탕$|전골|수프|스튜|죽$|나베|미즈타키|샤부|스키야키/.test(n)?"국물":/찜$|찜 |찜닭/.test(n)?"찜":/전$|부침|동그랑땡|오코노미/.test(n)?"부침":/무침|나물|겉절이|생채|냉채|샐러드|김치$/.test(n)?"무침":/튀김|강정|탕수|가스|카츠|가라아게|깐풍/.test(n)?"튀김":/구이|구운|로스트|스테이크|데리야키/.test(n)?"구이":/볶음밥|덮밥|비빔밥|밥$|김밥|버거|샌드위치|토스트|국수|면$|파스타|스파게티|우동|피자|타코/.test(n)?"한그릇":/볶|제육|불고기|두루치기|잡채/.test(n)?"볶음":/조린다|조려|졸인/.test(st)?"조림":/볶/.test(st)?"볶음":/굽는다|굽고|구워/.test(st)?"구이":/무친|버무/.test(st)?"무침":"기타";
  const s=r.s||"",f=/고추장|고춧가루|두반장/.test(s)&&r.h>0?"매콤":/크림|우유|치즈/.test((r.ing||[]).map(x=>x[0]).join())&&r.cu==="양"?"크림":/된장|청국장/.test(s)?"된장":/간장|굴소스/.test(s)?"간장":"순한";
  // 손이 가는 시간과 다 걸리는 시간은 timeOf가 순서 글에서 센다
  const {hand,all}=timeOf(r);
  o={g:[...G],k,f,hand,all};menuM.set(r,o);return o;
}
// 요리 시간을 셋으로: 손질(썰고 재고 섞기) · 불 앞(지켜보며 볶고 굽기) · 기다림(끓이거나 굽거나 재우며 손을 놓는 시간). 미리(pre)는 한 시간 넘게 불리거나 재우는 시간이라 따로 둔다
const tmM=new WeakMap();
function tmParse(t){const o=[];for(const m of t.matchAll(/(?:(\d+(?:\.\d+)?)\s*[~∼-]\s*)?(\d+(?:\.\d+)?)\s*(분|시간|초)(\s*반)?(?!\s*(?:전|안에|이내|마다|간격|의|에서|이나|뒤|후|으로 맞))/g)){const a=+(m[1]||m[2]),b=+m[2],k=m[3]==="시간"?60:m[3]==="초"?1/60:1;o.push({m:((a+b)/2+(m[4]?.5:0))*k,i:m.index})}return o}
const TOFF=/재우|재운|재워|불리|불린|불려|담가|담근|담갔|절이|절인|절여|해감|숙성|식히|식혀|식힌|굳히|굳힌|발효|냉장고|냉장실|냉동실|냉동고|두었|두었다가|둔다|둬|물기를 빼|밭쳐/;
const THAND=/볶|저으|저어|젓는|뒤집|앞뒤|굴려|굴리|부치|부친|지지|지진|튀기|튀긴|데치|데친|데쳐|반죽|치댄|치대|버무|무친|끼얹/;
const TWAIT=/끓|삶|찌|찐|쪄|졸|조리|조린|고아|뜸|오븐|에어프라이|밥솥|취사|전자레인지|뚜껑|굽|구워|구운|익/;
function timeOf(r){
  if(!r)return {prep:0,fire:0,wait:0,pre:0,all:0,hand:0};let o=tmM.get(r);if(o)return o;
  const S=(typeof oR==="function"?oR(r):r).steps||[],t=r.t||20;let fire=0,wait=0,off=0,pre=0,cut=0,big=0,nt=0;
  for(let i=0;i<S.length;i++)for(const s0 of S[i].replace(/\([^)]*\)/g,"").split(/(?<!\d)\.\s*|\.(?!\d)\s*/)){const s=s0.trim();if(!s)continue;
    if(/썬다|썰|다진다|다져|채친|채썬|깐다|벗긴|벗겨|씻|손질|갈아|간다|섞/.test(s))cut++;
    for(const {m,i:p} of tmParse(s)){const a=s.slice(Math.max(0,p-26),p),z=s.slice(p,p+26);if(/(?:이면|라면|없으면|으로 하면|묻으면|덜 익었으면|모자라면|단단하면|설익었으면)[^.]{0,12}$/.test(a)&&/^\S+\s*(?:\.|더|$)/.test(z))continue;if(/동안은|지나면|넘게는|이틀|하루/.test(z)&&m>60)continue;
      nt++;const x=a+z,isOff=TOFF.test(x)&&!(TWAIT.test(z)&&!TOFF.test(z.slice(0,14)))&&!/볶|튀기|튀긴/.test(z.slice(0,12)),two=/씩/.test(z.slice(0,6))?2:1;
      if(isOff){if(m>=45)pre=Math.max(pre,m);else{off+=m;big=Math.max(big,m)}}
      else if(/오븐|에어프라이|밥솥|취사|뜸|전자레인지|만능찜|돌린다|돌려/.test(s))wait+=m*(/앞뒤|뒤집어/.test(s)&&two===2?2:1);
      else if(m>=7&&TWAIT.test(x)&&!/볶|튀기|튀긴|부치|부친|저으며|저어 가며/.test(z.slice(0,14)))wait+=m-1,fire+=1;
      else fire+=Math.min(m*two,30)}}
  if(/밥솥/.test(r.n)&&wait<20){wait=Math.max(wait,Math.min(35,t*.6))}
  // 순서에 시간이 하나도 없으면 재료와 조리법으로 어림한다
  if(!nt&&typeof stepHow==="function")for(let i=0;i<(r.steps||[]).length;i++){const m=stepHow(r,i)?.m||0,q=r.steps[i];if(m>=6&&/끓|삶|찌|찐|쪄|졸|조리|조린|오븐|밥솥/.test(q))wait+=m-1,fire+=1;else fire+=m}
  let need=3+Math.min(12,cut*1.2)+(r.ing?.length||0)*.5;
  if(!nt){const v=t-need*.8,f=fire+wait;if(f>v&&f>0){const k=Math.max(.3,v/f);fire*=k;wait*=k}}
  // 재우는 동안 다른 손질을 한다. 짧게 담가 두는 것은 손질과 겹친다
  // 넘칠 만큼 오래 불리거나 재우면 미리 하는 일로 뺀다
  if(big>=15&&need+fire+wait+off>t+5){pre=Math.max(pre,big);off-=big}
  const lap=Math.min(off,need*.6);off-=lap;
  let sum=need+fire+wait+off,all=t;
  if(sum>t+5)all=Math.round(sum/5)*5;           // 순서에 적힌 시간을 더하면 적힌 시간보다 길다
  const rest=all-fire-wait-off;let prep=rest;
  if(prep>need*1.6){const v=prep-need*1.6;prep-=v;if(S.some(s=>THAND.test(s)||TWAIT.test(s)))fire+=v;else prep+=v}
  const r5=v=>Math.max(0,Math.round(v));o={prep:r5(Math.max(2,prep)),wait:r5(wait+off),pre:Math.round(pre),all,est:nt?0:1};o.fire=Math.max(0,all-o.prep-o.wait);o.hand=o.prep+o.fire;tmM.set(r,o);return o;
}
// 짧게 적는 말. 손을 놓는 시간이 8분을 넘으면 손 가는 시간도 함께 적는다
const mTxt=m=>m>=60?`${Math.floor(m/60)}시간${m%60?" "+m%60+"분":""}`:m+"분";
const tTxt=(r,lv)=>{const o=timeOf(r),k=typeof LVK!=="undefined"&&LVK[lv]||1,h=Math.round(o.hand*k);return mTxt(h+o.wait)+(o.wait>=8?`(손 ${h}분)`:"")};
// 시간을 셋으로 나눠 보여 주는 막대
function tBox(r,lv){
  const o=timeOf(r),k=typeof LVK!=="undefined"&&LVK[lv]||1,P=[["손질",Math.round(o.prep*k),"var(--accent)","썰고 재고 섞는 시간"],["불 앞",Math.round(o.fire*k),"var(--warn)","지켜보며 볶고 굽는 시간"],["기다림",o.wait,"var(--ice-ink)","끓거나 구워지는 동안 다른 일을 해도 되는 시간"]].filter(x=>x[1]>0),all=P.reduce((a,x)=>a+x[1],0)||1;
  return `<div class="tbox"><b>모두 ${mTxt(all)}</b>${o.est?' <small class="note">대략</small>':""}<div class="tbar" role="img" aria-label="${P.map(x=>x[0]+" "+mTxt(x[1])).join(", ")}">${P.map(x=>`<i style="flex:${x[1]};background:${x[2]}"></i>`).join("")}</div><div class="tleg">${P.map(x=>`<span title="${x[3]}"><i style="background:${x[2]}"></i>${x[0]} <b>${mTxt(x[1])}</b></span>`).join("")}</div>${o.pre?`<p class="note">이 밖에 미리 ${mTxt(o.pre)} 불리거나 재워 두어야 합니다.</p>`:""}</div>`;
}
// 시간대로 고르기
const TBAND=[["10분 이내",r=>timeOf(r).all<=10],["11~15분",r=>(t=>t>10&&t<=15)(timeOf(r).all)],["16~20분",r=>(t=>t>15&&t<=20)(timeOf(r).all)],["21~30분",r=>(t=>t>20&&t<=30)(timeOf(r).all)],["31~45분",r=>(t=>t>30&&t<=45)(timeOf(r).all)],["46분~1시간",r=>(t=>t>45&&t<=60)(timeOf(r).all)],["1시간 넘게",r=>timeOf(r).all>60],["손 10분 이내",r=>timeOf(r).hand<=10],["손 15분 이내",r=>timeOf(r).hand<=15]];
const HARDC=20;
// 양식 느낌이 뚜렷한 요리(크림, 수프, 파스타, 빵)와 밥 반찬은 한 상에 놓지 않는다
const westy=r=>!!r?.ing&&(r.cu==="양"||r.cu==="기타"&&/수프|스튜/.test(r.n))&&(trait(r).f==="크림"||/수프|스튜|파스타|스파게티|리조또|리소토|그라탕|라자냐|토스트|샌드위치|버거|피자|차우더|브루스케타|뇨끼|발사믹|바질|페스토|버터|렌틸|포타주|파르미자나|라타투이|라따뚜이|마늘빵|홍합탕|샥슈카/.test(r.n));
const offT=(t,r)=>t==="T"&&westy(r);   // 밥과 김치가 놓이는 상에는 양식 느낌이 뚜렷한 요리를 올리지 않는다
const ricey=r=>!!r?.ing&&!!r.cu&&r.cu!=="양"&&(!!r.rc||/무침|나물|김치|찌개|국$|탕$|조림|장아찌|겉절이|볶음|구이/.test(r.n));
const mixBad=(a,b)=>westy(a)&&ricey(b)||westy(b)&&ricey(a);
// 한 상에 같이 놓기 나쁜 정도. 20이 넘으면 같이 놓지 않는다
function clash(r,L){
  let s=0;const a=trait(r);for(const o of L){if(!o||o===r)continue;if(o.n===r.n){s+=50;continue}const b=trait(o);
    const same=a.g.filter(x=>b.g.includes(x));if(same.length)s+=same.some(x=>/두부|달걀|고기|생선|조개|오징어|다짐육|버섯|감자|고구마|어묵/.test(x))?26:/배추/.test(same[0])?9:12;
    else if(/고기|다짐육/.test(a.g.join())&&/고기|다짐육/.test(b.g.join()))s+=5;
    if(a.k===b.k&&a.k!=="기타")s+=a.k==="국물"?24:a.k==="한그릇"?10:a.k==="무침"?3:7;
    if(a.f==="매콤"&&b.f==="매콤")s+=4;else if(a.f===b.f&&a.f==="간장"&&a.k!=="국물"&&b.k!=="국물")s+=1.5;
    if(mixBad(r,o))s+=22;else if((r.cu==="양")!==(o.cu==="양")&&r.cu&&o.cu)s+=7}
  return s;
}
const dishesAt=(plan,k,f=findRec)=>(plan.meals[k]?.d||[]).filter(isDish).map(e=>f(e.r)).filter(r=>r?.n);
// 하루 안과 앞뒤 날에 같은 재료가 되풀이되는 정도. near: 이 끼니 앞뒤 이틀의 요리들
function nearOf(plan,k){const d=DAY(k),o=[];for(let i=-2;i<=2;i++)for(const m of "bld"){const x=addDays(d,i)+m;if(x===k)continue;const N=plan.meals[x]?dishesAt(plan,x):plan.log?.[x]?.d?plan.log[x].d.map(findRec):[];for(const r of N)if(r?.n)o.push([i,r,trait(r)])}return o}
// 앞뒤 엿새 안에 먹었거나 먹기로 한 요리 이름(이 끼니와 같은 묶음은 빼고)
function weekOf(plan,c,not=""){const o=new Set();for(const M of [plan.meals,plan.log||{}])for(const k in M)if(Math.abs(diff(DAY(k),c))<=6)for(const e of M[k].d||[]){const n=e.r||e;if(typeof n==="string"&&e.st!=="base"&&n!==not)o.add(n)}return o}
function repeat(r,near){
  let s=0;const a=trait(r);for(const [i,o,b] of near){const j=Math.abs(i);if(o.n===r.n){s+=j===0?40:j===1?5:2;continue}let c=0;for(const y of a.g)if(b.g.includes(y))c++;if(c)s+=j===0?5:j===1?1.8:.7;if(!j&&a.k===b.k&&!/국물|기타/.test(a.k))s+=1.2;if(j<2&&POTR.test(r.n)&&POTR.test(o.n))s+=j?4:10}
  return s;
}
// ───── 끼니마다 쓸 시간 ───── 손이 가는 시간으로 센다. 쉬는 날은 1.5배. 0이면 넉넉히
const MTD={b:15,l:30,d:50};
const mtOf=(set,k)=>{const v=set.mt?.[MEAL(k)]??MTD[MEAL(k)];return !v?0:Math.round(v*(dayType(DAY(k))==="we"?1.5:1))};
const handOf=L=>{const h=L.map(r=>trait(r).hand).sort((a,b)=>b-a);return Math.round(h.reduce((a,x,i)=>a+x*(i?.75:1),0))};   // 여러 가지를 함께 하면 조금 준다
const spanOf=L=>L.length?Math.round(Math.max(...L.map(r=>trait(r).all),handOf(L))):0;
// 상에서 끓여 먹는 전골은 점심과 저녁에 올린다
const POTR=/전골|미즈타키|샤부|샤브|스키야키|나베(?!우동)|부대찌개|밀푀유/,mornPen=(r,k)=>MEAL(k)==="b"&&!r.m?.includes("b")?(POTR.test(r.n)?10:1):0;
function timePen(r,L,set,k){const v=mtOf(set,k),z=mornPen(r,k);if(!v)return z;const m=MEAL(k),t=handOf([...L,r]);let s=z+Math.max(0,t-v)*(m==="b"?.7:.25);if(m==="b")s+=Math.max(0,trait(r).all-v*1.6)*.35;return Math.min(s,18)}
// ───── 끼니 열량 ───── 하루 필요량에서 아침 25, 점심 35, 저녁 40쯤
const KSH={b:.25,l:.35,d:.4};
function kcalPen(r,set,k,t){
  const n=dishNut(r);if(!n)return 0;const m=MEAL(k),want=2100*KSH[m];if(t!=="E"&&t!=="P")return 0;const kc=n[0]+(r.rc?310:0);
  return kc<want*.6?(want*.6-kc)/45:kc>want*1.35?(kc-want*1.35)/90:0;
}
// 밥상 하나의 열량(밥 한 공기 포함)이 그 끼니 몫보다 얼마나 넘치나
const tkSum=L=>L.reduce((a,r)=>a+(dishNut(r)?.[0]||0),0)+(L.some(r=>r.rc)?310:0),tkOver=(L,m,x)=>tkSum(L)-2100*KSH[m]*x;
function tkPen(r,L,k){const m=MEAL(k),A=[...L,r],b=m==="b";let s=Math.max(0,tkOver(A,m,b?1.2:1.4))/(b?20:55);if(b&&/고기|다짐육/.test(trait(r).g.join())&&/볶음|튀김|구이|찜/.test(trait(r).k)&&(dishNut(r)?.[0]||0)>230)s+=4;return Math.min(s,16)}
// 요리 하나를 이 끼니에 놓을 때의 감점
const tablePen=(r,L,near,set,k,t,fresh=1)=>clash(r,L)+repeat(r,near)+(fresh?timePen(r,L,set,k):0)+kcalPen(r,set,k,t)+(t==="T"?nutPen(r,L,k)+tkPen(r,L,k):0);
// 이 상에 놓을 수 있나: 같은 재료 요리가 둘이거나, 그날 이미 먹는 요리면 안 됨
const seatOK=(r,L,near)=>!(clash(r,L)>=HARDC)&&!near.some(([i,o])=>!i&&o.n===r.n);
// 이 상의 잘못된 점. 다듬기와 시험에서 같이 쓴다
function tableBad(plan,set,k,rec=findRec){
  const ml=plan.meals[k];if(!ml)return [];const D=ml.d.map((e,i)=>({e,i,r:isDish(e)?rec(e.r):null})).filter(x=>x.r?.n&&x.r.ing?.length),o=[];
  D.forEach((x,a)=>{const L=D.slice(0,a).map(y=>y.r);for(const y of L){const A=trait(x.r),B=trait(y),g=A.g.filter(z=>B.g.includes(z)&&!/배추/.test(z));if(y.n===x.r.n)o.push([x.i,"같은 요리"]);else if(mixBad(x.r,y))o.push([x.e.st==="stock"?D[D.findIndex(z=>z.r===y)].i:x.i,"양식과 밥 반찬이 한 상"]);else if(g.length&&clash(x.r,[y])>=HARDC)o.push([x.i,g[0]+" 요리가 둘"]);else if(A.k===B.k&&/조림|볶음|부침|튀김|찜|국물/.test(A.k))o.push([x.i,A.k+"이 둘"])}});
  const d=DAY(k);for(const m of "bld"){const q=d+m;if(q===k)continue;const N=new Set((plan.meals[q]?.d||[]).filter(isDish).map(e=>e.r));for(const x of D)if(N.has(x.r.n)&&"bld".indexOf(m)<"bld".indexOf(MEAL(k)))o.push([x.i,"하루에 두 번"]);if("bld".indexOf(m)<"bld".indexOf(MEAL(k))&&[...N].some(n=>POTR.test(n)))for(const x of D)if(POTR.test(x.r.n)&&!N.has(x.r.n))o.push([x.i,"하루에 전골 둘"])}
  if(MEAL(k)==="b"&&mtOf(set,k)){const L=D.filter(x=>x.e.st==="fresh"&&x.e.c===d);if(L.length&&handOf(L.map(x=>x.r))>mtOf(set,k)+5)o.push([L[0].i,"아침에 오래 걸림"])}
  if(MEAL(k)==="b"&&ml.t==="T"&&tkOver(D.map(x=>x.r),"b",1.45)>0){const L=D.filter(x=>x.e.st==="fresh"&&!plan.cooked[bk(x.e)]).sort((a,b)=>(dishNut(b.r)?.[0]||0)-(dishNut(a.r)?.[0]||0));if(L.length&&D.length>1)o.push([L[0].i,"아침에 무거움"])}
  return o;
}
// 채소와 나트륨: 점심 저녁 상에 채소가 모자라면 채소 많은 요리를, 이미 짜면 덜 짠 요리를
function nutPen(r,L,k){
  if(MEAL(k)==="b")return 0;const v=L.reduce((a,o)=>a+(dishNut(o)?.[4]||0),0),g=dishNut(r)?.[4]||0,na=L.reduce((a,o)=>a+(HP(o).na||0),0)+(HP(r).na||0);
  return Math.max(0,130-v-g)/28+Math.max(0,na-1150)/260;
}
// ───── 손으로 바꾼 뒤 정리 ─────
// 만들어 둔 음식을 다른 끼니로 옮기면 원래 자리에서는 빼고, 같은 날 같은 요리도 하나만 남긴다
const ownKey=(k,n)=>k+"|"+n,markOwn=(k,n)=>{(S.plan.own=S.plan.own||{})[ownKey(k,n)]=1},isOwn=(k,n)=>!!S.plan.own?.[ownKey(k,n)];
const freeMeal=k=>{const ml=S.plan.meals[k];return ml&&!S.plan.ate[k]&&DAY(k)>=today()&&!ml.ez};
// 그 자리를 다른 요리로. 다음 장보기 전이면 집에 있는 재료로 되는 것만. 마땅한 것이 없으면 빼고, 하나뿐이던 상은 새로 짠다
function reseat(k,i){
  const P=S.plan,ml=P.meals[k],e=ml?.d[i];if(!e)return "";const hc=homeCan(DAY(k),MEAL(k)),L=dishesAt(P,k).filter(r=>r.n!==e.r),NB=nearOf(P,k),wk=weekOf(P,DAY(k),""),HK=heldKin(P,S.set,F,today()),C=candidates(P,k,i,S.set,FS(),recs(),today(),undefined,hc?400:60).filter(r=>r.n!==e.r&&!heldAt(HK,r.n,DAY(k))&&!offT(ml.t,r)&&seatOK(r,L,NB)&&(!hc||hc(r))&&(MEAL(k)!=="b"||!mtOf(S.set,k)||trait(r).hand<=mtOf(S.set,k)+3)),sk=r=>L.some(o=>trait(o).k===trait(r).k&&/조림|볶음|부침|튀김|찜|국물/.test(trait(r).k)),R=C.find(r=>!wk.has(r.n)&&!sk(r))||C.find(r=>!sk(r))||C.find(r=>!wk.has(r.n))||C[0];
  if(R){setDish(P,k,i,R.n,S.set,today());return R.n}
  if(ml.d.filter(isDish).length>1){ml.d.splice(i,1);return ""}dropMeal(P,k,today());return "";
}
// 만들어 둔 음식의 남은 양을 끼니 차례로 나눠 보고, 모자란 끼니의 자리를 바꾼다. k0은 방금 고른 끼니라 먼저 준다
function restock(k0=""){
  const P=S.plan,A={},out=[];for(const i of F)if(i.kind==="dish"&&i.exp>=today())A[i.n]=(A[i.n]||0)+i.por;
  const K=Object.keys(P.meals).filter(freeMeal).sort((a,b)=>(b===k0)-(a===k0)||!!P.pin?.[b]-!!P.pin?.[a]||(a<b?-1:1));
  for(const k of K)for(let i=(P.meals[k]?.d.length||0)-1;i>=0;i--){const e=P.meals[k]?.d[i];if(!e||e.st!=="stock"||e.x)continue;const w=weight(S.set,P,k)*mul(P.meals[k],e),h=A[e.r]||0;if(h>=w*.45){A[e.r]=h-w;continue}const n=e.r;reseat(k,i);out.push([k,n])}
  return out;
}
function settle(k,names=[]){
  const P=S.plan,ml=P.meals[k],d=DAY(k),say=[];if(!ml)return "";const w=weight(S.set,P,k);
  for(const n of names)markOwn(k,n);
  // 냉장고에 만들어 둔 것이 있으면 새로 만들지 않고 그것을 먹는다
  for(const e of ml.d)if(names.includes(e.r)&&e.st==="fresh"&&!P.cooked[bk(e)]&&F.reduce((a,i)=>a+(i.kind==="dish"&&i.n===e.r&&i.exp>=d?i.por:0),0)>=w*.6){e.st="stock";say.push(`만들어 둔 ${jo(e.r,"을","를")} 먹는 것으로 했습니다.`)}
  const ch=[];
  for(const m of "bld"){const x=d+m;if(x===k||!freeMeal(x))continue;for(let i=(P.meals[x]?.d.length||0)-1;i>=0;i--){const e=P.meals[x]?.d[i];if(e&&isDish(e)&&names.includes(e.r)&&!P.cooked[bk(e)]&&!(e.st!=="fresh"&&e.st!=="stock")){const n=e.r,c0=e.c,mine=ml.d.filter(y=>isDish(y)&&y.c===e.c&&y.r===n);mine.forEach(y=>y.c=addDays(e.c,-1));   // 같은 날 같은 요리는 한 묶음이라, 떼어 놓지 않으면 방금 고른 것까지 함께 바뀐다
    let r;try{r=reseat(x,i)}finally{mine.forEach(y=>y.c=c0)}ch.push([x,n,r])}}}
  for(const [x,n] of restock(k))ch.push([x,n]);
  // 방금 바꾼 상에서 같은 재료 요리가 둘이 되면, 고르지 않은 쪽을 바꾼다
  for(let g=0;g<3;g++){const b=tableBad(P,S.set,k).find(([i,t])=>/둘$/.test(t));if(!b)break;const D=P.meals[k].d,A0=D.map((e,i)=>i).filter(i=>isDish(D[i])&&!isOwn(k,D[i].r)&&!P.cooked[bk(D[i])]&&D[i].st==="fresh"&&(i===b[0]||clash(findRec(D[i].r),[findRec(D[b[0]].r)])>=7));if(!A0.length)break;const n=D[A0[0]].r;reseat(k,A0[0]);ch.push([k,n])}
  {const old={};for(const m of "bld")old[m]=(P.meals[d+m]?.d||[]).map(e=>e.r);if(polish(d,6,d))for(const m of "bld"){const now1=(P.meals[d+m]?.d||[]).map(e=>e.r);for(const n of old[m])if(!now1.includes(n))ch.push([d+m,n])}}
  const fl=flowOn(k,names);
  if(ch.length)say.push([...new Set(ch.map(([x,n])=>`${kNm(x)}의 ${n}`))].slice(0,2).join(", ")+(ch.length>2?" 등":"")+"은 다른 메뉴로 바꿨습니다.");
  if(fl)say.push(fl);
  return say.join(" ");
}
// 마지막 확인: 양식과 밥 반찬이 한 상에 남아 있으면 곁들이 쪽을 바꾸고, 마땅한 것이 없으면 뺀다. 직접 고른 것은 둔다
function unmix(from=today(),to="9999"){
  const P=S.plan;let n=0;for(const k of Object.keys(P.meals)){if(DAY(k)<from||DAY(k)>to||!freeMeal(k)||lateMeal(k)||P.meals[k].ev)continue;
    for(let g=0;g<4&&P.meals[k];g++){const d=P.meals[k].d,R=d.map(e=>isDish(e)?findRec(e.r):null),bad=i=>R[i]?.ing&&offT(P.meals[k].t,R[i])||R[i]?.ing&&R.some((o,j)=>j!==i&&o?.ing&&mixBad(R[i],o)),I=d.map((e,i)=>i).filter(i=>bad(i)&&d[i].st!=="stock"&&!isOwn(k,d[i].r)&&!P.cooked[bk(d[i])]);if(!I.length)break;
      const i=I.sort((a,b)=>/[PE]/.test(R[a].ro)-/[PE]/.test(R[b].ro)||b-a)[0],o=d[i].r;if(!g)reseat(k,i);else if(d.filter(isDish).length>1)d.splice(i,1);else break;n++;if(g===0&&P.meals[k]?.d[i]?.r===o&&P.meals[k].d.filter(isDish).length>1)P.meals[k].d.splice(i,1)}}
  return n;
}
// 짜 둔 식단에서 한 상에 같은 재료가 둘이거나, 하루에 두 번 나오거나, 아침에 오래 걸리는 것을 고친다
function polish(from=today(),max=40,to="9999"){
  const P=S.plan;let n=0;
  // 같은 날 한 끼는 새로 만들고 다른 끼니는 만들어 둔 것을 먹기로 했으면, 앞 끼니에 만들어 둔 것을 먹고 뒤 끼니는 다른 메뉴로
  for(const d of new Set(Object.keys(P.meals).map(DAY))){if(d<from||d>to)continue;const seen={};
    for(const m of "bld"){const k=d+m;if(!freeMeal(k))continue;for(let i=P.meals[k].d.length-1;i>=0;i--){const e=P.meals[k]?.d[i];if(!e||!isDish(e)||P.cooked[bk(e)])continue;const a=seen[e.r];if(!a){seen[e.r]=[k,e];continue}
      const f=a[1],have=F.reduce((s,x)=>s+(x.kind==="dish"&&x.n===e.r&&x.exp>=d?x.por:0),0);if(f.st==="fresh"&&have>=weight(S.set,P,a[0])*.6)f.st="stock";reseat(k,i);n++}}}
  for(const k of Object.keys(P.meals).sort()){if(DAY(k)<from||DAY(k)>to||!freeMeal(k))continue;
    for(let g=0;g<4&&n<max&&P.meals[k];g++){const ml=P.meals[k],b=tableBad(P,S.set,k).map(([i,t])=>{if(!/둘$/.test(t)||!isOwn(k,ml.d[i].r))return [i,t];const o=ml.d.findIndex((e,j)=>j!==i&&isDish(e)&&!isOwn(k,e.r)&&(trait(findRec(e.r)).k===trait(findRec(ml.d[i].r)).k||clash(findRec(ml.d[i].r),[findRec(e.r)])>=HARDC));return [o<0?i:o,t]}).filter(([i,t])=>!isOwn(k,ml.d[i].r)&&!P.cooked[bk(ml.d[i])]&&ml.d[i].st!=="stock"&&!(ml.ev&&!i));if(!b.length)break;
      const i=b[0][0],o=ml.d[i].r;reseat(k,i);n++;if(P.meals[k]?.d[i]?.r===o)break}}
  return n;
}
// 가벼운 끼니에 곁들일 것. 집에 있는 것만
const LITE=/^(우유|두유|식빵|요거트|사과|귤|바나나|배|감|딸기|포도|키위|토마토|달걀|치즈|고구마|견과류|블루베리|오렌지|시리얼|오트밀)$/;
function liteTip(k,u){
  const ml=S.plan.meals[k];if(!ml||u.n[0]>=260||S.plan.ate[k])return "";const on=new Set(ml.d.flatMap(e=>(findRec(e.r).ing||[]).map(x=>x[0]))),H=[...new Set(F.filter(i=>i.kind!=="dish"&&LITE.test(i.n)&&i.exp>=DAY(k)&&!on.has(i.n)).sort((a,b)=>a.exp<b.exp?-1:1).map(i=>i.n))].slice(0,3);
  return `가벼운 끼니입니다. ${H.length?`집에 있는 ${jo(H.map(n=>n==="달걀"?"삶은 달걀":n).join(", "),"을","를")} 곁들이세요.`:"밥이나 빵, 과일을 곁들이세요."}`;
}
function timeTxt(k){const ml=S.plan.meals[k],L=ml.d.filter(e=>isDish(e)&&e.st==="fresh"&&e.c===DAY(k)&&!S.plan.cooked[bk(e)]).map(e=>recOf(e.r)).filter(r=>r?.steps);if(!L.length)return "데우거나 꺼내기만";return `손 가는 시간 약 ${handOf(L)}분${spanOf(L)>handOf(L)+8?`, 다 되기까지 ${spanOf(L)}분`:""}`}
const MTO={b:[[10,"10분"],[15,"15분"],[25,"25분"],[0,"넉넉히"]],l:[[20,"20분"],[30,"30분"],[45,"45분"],[0,"넉넉히"]],d:[[30,"30분"],[50,"50분"],[70,"70분"],[0,"넉넉히"]]};
const mtCard=(more="")=>`<div class="card"><p class="note">아침·점심·저녁은 <b>그 끼니에 손이 가는 시간</b>입니다. 끓이거나 굽는 동안은 빼고 셉니다. 쉬는 날은 1.5배까지 씁니다.</p>${[..."bld"].map(m=>{const v=S.set.mt?.[m]??MTD[m];return `<div class="opt"><b>${MEALS[m]}</b><div class="chips">${MTO[m].map(([x,t])=>chip(v===x,"mtset",`data-m="${m}" data-v="${x}"`,t)).join("")}</div></div>`}).join("")}${more}</div>`;
const MENUACT={mtset(e){const {m,v}=e.dataset;S.set.mt={...MTD,...S.set.mt,[m]:+v};replan(`${MEALS[m]} 시간을 ${+v?v+"분에":"넉넉하게"} 맞춰 식단을 다시 짰습니다.`)}};
