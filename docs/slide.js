// 안 먹은 끼니의 메뉴를 뒤로 미루기. 뒤 메뉴도 하루씩 밀리고, 아직 재료를 안 산 첫 끼니에서 멈춘다.
// 그래야 사 둔 재료를 다 쓰고, 새로 살 것은 그만큼 줄어든다. 기한이 급한 재료의 메뉴는 앞으로 당긴다
const roJ=w=>w+(josaRo(w)?"으로":"로");
const MEND={b:10,l:15,d:21};
// 이 끼니에서 새로 만들 요리의 꼭 필요한 재료가 언제까지 가는지. 얼려 둔 것은 길게, 집에 없는 것은 따지지 않는다
function mealDue(ml,plan,F,now){
  let t="9999";for(const e of ml.d){if(!isDish(e)||e.st!=="fresh"||plan.cooked[bk(e)])continue;const r=findRec(e.r);if(!r?.ing?.length)continue;
    for(const g of essOf(r)){const L=g.map(n=>leftOn(F,n,now,1,r)).filter(x=>x!==null);if(!L.length)continue;const x=addDays(now,Math.max(...L));if(x<t)t=x}}
  return t;
}
// 만드는 날이 바뀐 음식(mv: 예전 이름표 → 새 날)을 남겨 먹는 끼니에 맞춘다
function moveUses(plan,set,mv){const M=plan.meals;
  for(const x of Object.keys(M)){if(plan.ate[x]||!M[x].d.some(e=>isDish(e)&&e.st!=="stock"&&mv[bk(e)]))continue;
    M[x].d=M[x].d.map(e=>isDish(e)&&e.st!=="stock"&&mv[bk(e)]?(c=>c>DAY(x)?null:(st=>st?{r:e.r,c,st}:null)(stOf(findRec(e.r),c,DAY(x),set)))(mv[bk(e)]):e).filter(Boolean);if(!M[x].d.some(isDish))delete M[x]}
}
function moveKeys(plan,mv){
  // 정해 둔 양, 산 종류, 바꾼 재료도 같이 옮긴다
  for(const f of ["fit","sub"]){const Z=plan[f];if(!Z)continue;const s={};for(const k in mv)if(Z[k]){s[mv[k]+k.slice(10)]=Z[k];delete Z[k]}Object.assign(Z,s)}
  if(plan.kd){const s={};for(const k of Object.keys(plan.kd)){const b=k.slice(0,k.lastIndexOf("|"));if(mv[b]){s[mv[b]+k.slice(10)]=plan.kd[k];delete plan.kd[k]}}Object.assign(plan.kd,s)}
}
// 미리 만들기로 했는데 안 만든 반찬은 처음 먹는 날 새로 만든다
function remake(key){const k=Object.keys(S.plan.meals).sort().find(k=>!S.plan.ate[k]&&S.plan.meals[k].d.some(e=>isDish(e)&&e.st!=="stock"&&bk(e)===key));if(!k)return "";const mv={[key]:DAY(k)};moveUses(S.plan,S.set,mv);moveKeys(S.plan,mv);return k}
function slideMeals(plan,set,F,k0,ml0,now,hr,to){
  const M=plan.meals,m=MEAL(k0),S1=[];let free=false;
  for(let d=addDays(DAY(k0),1)>now?addDays(DAY(k0),1):now,i=0;i<21&&d<=plan.end;d=addDays(d,1),i++){
    const x=d+m,y=M[x];if(!isCook(set,d)||!eaters(set,plan,x).length||plan.ate[x]||plan.force?.[x]||plan.pin?.[x]||d===now&&hr>=MEND[m])continue;
    if(y&&(y.ev||y.ez||y.d.some(e=>isDish(e)&&e.st==="fresh"&&plan.cooked[bk(e)])))continue;
    S1.push(x);if(!y||d>to){free=true;break}
  }
  if(!S1.length||!ml0.d.some(isDish))return null;
  const Q=[{k:k0,ml:ml0},...S1.slice(0,free?-1:undefined).map(k=>({k,ml:M[k]}))],n=S1.length,put=[];Q.forEach(q=>q.due=mealDue(q.ml,plan,F,now));
  const okAt=(q,x)=>q.ml.d.every(e=>!isDish(e)||e.st!=="fresh"||inTime(findRec(e.r),set,DAY(x))||dayType(DAY(x))===dayType(DAY(q.k)));
  for(let i=0;i<n;i++){
    const day=DAY(S1[i]),C=Q.filter(q=>okAt(q,S1[i]));if(!C.length)continue;
    // q를 여기 두어도 나머지가 기한 안에 다 들어가는지
    const D1=j=>j<n?DAY(S1[j]):"9999",safe=q=>{const R=Q.filter(x=>x!==q);if(i+1<n&&R.some(x=>x.due>=day&&x.due<D1(i+1)))return false;
      for(let j=i+1;j<n-1;j++)if(R.filter(x=>x.due>=D1(i+1)&&x.due<D1(j+1)).length>j-i)return false;return true};
    const q=C.find(safe)||[...C].sort((a,b)=>(a.due<day)-(b.due<day)||(a.due<b.due?-1:a.due>b.due?1:0))[0];
    put.push([q,S1[i]]);Q.splice(Q.indexOf(q),1);
  }
  if(!put.some(([q])=>q.k===k0)&&!put.some(([q,x])=>q.k!==x))return null;
  if(free&&M[S1[n-1]])dropMeal(plan,S1[n-1],now);
  const out=Q.map(q=>q.ml),mv={};for(const x of S1)delete M[x];if(M[k0])delete M[k0];
  for(const [q,x] of put)for(const e of q.ml.d)if(isDish(e)&&e.st==="fresh"&&!plan.cooked[bk(e)])mv[bk(e)]=DAY(x);
  const fix=(e,x)=>{   // 만드는 날이 밀렸으면 남겨 먹는 끼니의 보관도 다시 정한다
    if(!isDish(e)||e.st==="stock")return {...e};const r=findRec(e.r);let c=mv[bk(e)]||e.c;if(!mv[bk(e)]&&c<now&&!plan.cooked[bk(e)]&&plan.ask?.[bk(e)]?.x)c=DAY(x);   // 안 만들었다고 답한 것만 새로 만든다
    const st=c>DAY(x)?"":stOf(r,c,DAY(x),set);return st?{r:e.r,c,st}:plan.cooked[bk(e)]?null:{r:e.r,c:DAY(x),st:"fresh"};
  };
  moveUses(plan,set,mv);
  for(const [q,x] of put){const d=q.ml.d.map(e=>fix(e,x)).filter(Boolean);if(d.some(isDish))M[x]={...q.ml,d}}
  moveKeys(plan,mv);
  return {put:put.map(([q,x])=>[q.k,x]),to:put.find(([q])=>q.k===k0)?.[1]||"",out};
}
// 재료를 사 둔 마지막 날
function boughtTo(){const now=today(),nx=nextShop(S.set,addDays(now,1)),e=nx?addDays(nx,-1):addDays(now,2),g=gotEnd();return g>e?g:e}
const slideK=(k,ml=S.plan.meals[k])=>ml&&!ml.ev?slideMeals(S.plan,S.set,FSA(),k,ml,today(),hourNow(),boughtTo()):null;
const slideSay=(k,r)=>{const n=r.put.filter(([a,b])=>a!==k&&a!==b).length,d=diff(DAY(k),today()),w=d===-1?"어제":d<-1?md(DAY(k)):dn(DAY(k));return `${w} ${MEALS[MEAL(k)]} 메뉴를 ${r.to?roJ(`${dn(DAY(r.to))} ${MEALS[MEAL(r.to)]}`)+" 미뤘습니다.":"뒤에 넣을 자리가 없어 뺐습니다."}${n?` 뒤 ${n}끼도 차례로 밀렸습니다.`:""}`};
// fn이 끼니를 비우면(외출, 약속) 그 끼니의 메뉴를 뒤로 민다. 다시 켜면 되돌리도록 바뀌기 전 식단을 담아 둔다
function offMeals(fn,d0){
  const now=today(),P=S.plan,was=JSON.parse(JSON.stringify(P.meals)),old=JSON.stringify({fit:P.fit||{},kd:P.kd||{},sub:P.sub||{}}),on=Object.keys(was).filter(k=>DAY(k)>=now&&!P.ate[k]&&!(DAY(k)===now&&hourNow()>=MEND[MEAL(k)])&&eaters(S.set,P,k).length).sort();
  fn();const off=on.filter(k=>!eaters(S.set,P,k).length&&!was[k].d.some(e=>isDish(e)&&e.st==="fresh"&&P.cooked[bk(e)])),say=[];if(!off.length)return "";
  if(d0)for(const k in was)if(!P.meals[k]&&DAY(k)>=now)P.meals[k]=JSON.parse(JSON.stringify(was[k]));
  for(const k of off){const r=DAY(k)<=boughtTo()&&slideK(k);if(r)say.push([k,r]);else if(P.meals[k])dropMeal(P,k,now)}
  if(d0&&isOff(S.set,d0)){const z={};for(const k in was)if(DAY(k)>=now&&JSON.stringify(was[k])!==JSON.stringify(P.meals[k]))z[k]=was[k];P.offm[d0]=z;(P.offk=P.offk||{})[d0]=JSON.parse(old)}
  const x=say.find(([k])=>MEAL(k)==="d")||say[0];return x?slideSay(...x):"";
}
// 물어보지 못하고 지나간 끼니: 그날 새로 만들기로 했던 음식이 모두 아직 답이 없는 것
function missed(){const G={};for(const [key,q] of asks()){if(q.m||!recOf(q.r))continue;for(const m of "bld"){const k=q.c+m;if(S.plan.log?.[k]?.d.includes(q.r)){(G[k]=G[k]||[]).push([key,q]);break}}}return Object.keys(G).sort().reverse().map(k=>[k,G[k]])}
const missBox=()=>{const o="bld",L=missed().sort((a,b)=>DAY(a[0])<DAY(b[0])?1:DAY(a[0])>DAY(b[0])?-1:o.indexOf(MEAL(a[0]))-o.indexOf(MEAL(b[0]))).filter(x=>diff(today(),DAY(x[0]))<=2);return L.length?`<div class="ask"><b>식단과 다르게 드신 끼니가 있나요?</b>${L.map(([k])=>`<div class="row"><span class="grow">${diff(today(),DAY(k))===1?"어제":"그제"} ${MEALS[MEAL(k)]}</span><button class="mini" data-act="missed" data-k="${k}">안 먹었어요</button><button class="mini" data-act="real" data-k="${k}">다르게 먹었어요</button></div>`).join("")}</div>`:""};
const SLIDEACT={
  missed(e){const k=e.dataset.k,g=missed().find(x=>x[0]===k)?.[1];if(!g)return;const back=keepAll(),ml={t:S.plan.log[k].t,d:[...g.map(([,q])=>({r:q.r,c:q.c,st:"fresh"})),...(S.plan.log[k].d.includes("김치")?[{r:"김치",st:"base"}]:[])]};
    for(const [key] of g)answer(key,"no");const r=slideK(k,ml);ensurePlan();fitSoon();setSave();toast(r?slideSay(k,r):"안 먹은 것으로 적었습니다. 재료는 그대로 있습니다.",back)},
  skipmeal(e){const k=e.dataset.k||SH.k,back=keepAll(),t=offMeals(()=>{for(const p of eaters(S.set,S.plan,k))setEat(S.set,S.plan,k,p.id,false)});closeSheet();ensurePlan();fitSoon();setSave();toast(t||`${dn(DAY(k))} ${MEALS[MEAL(k)]}을 뺐습니다.`,back)}
};
