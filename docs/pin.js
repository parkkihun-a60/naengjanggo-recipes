// 고정: 고정한 끼니는 무엇을 다시 짜도 그대로 둔다. 그 끼니를 손으로 직접 고칠 때만 새 메뉴로 다시 고정한다
// S.plan.pin={끼니:{m:그때 메뉴, o:[고정하면서 표시한 요리]}}
const PT=new Set();let ptT=0;
const pinTouch=k=>{if(!k)return;PT.add(String(k).slice(0,11));clearTimeout(ptT);ptT=setTimeout(()=>PT.clear(),60)};
const dishNm=m=>(m?.d||[]).filter(isDish).map(e=>e.r).sort().join("|"),isPin=(k,P=S.plan)=>!!P?.pin?.[k];
const pinDay=(d,P=S.plan)=>{const K=[..."bld"].map(m=>d+m).filter(k=>P.meals[k]&&!P.ate[k]&&!lateMeal(k));return K.length>0&&K.every(k=>isPin(k,P))};
function pinSet(k,on,P=S.plan){
  if(on){if(!P.meals[k]||P.ate[k])return false;if(isPin(k,P))return false;const o=[];P.own=P.own||{};for(const e of P.meals[k].d)if(isDish(e)&&!P.own[k+"|"+e.r]){P.own[k+"|"+e.r]=1;o.push(e.r)}(P.pin=P.pin||{})[k]={m:cp(P.meals[k]),o};return true}
  if(!isPin(k,P))return false;for(const n of P.pin[k].o||[])delete P.own?.[k+"|"+n];delete P.pin[k];if(!Object.keys(P.pin).length)delete P.pin;return true;
}
// 식단이 바뀔 때마다 본다. 저절로 바뀐 것은 되돌리고, 직접 바꾼 것은 새로 고정한다
function pinCheck(P=S.plan){
  const now=today();let n=0;for(const k of Object.keys(P.pin||{})){
    if(DAY(k)<now||P.ate[k]){pinSet(k,false,P);continue}const x=P.pin[k],m=P.meals[k];
    if(m&&dishNm(m)===dishNm(x.m)){x.m=cp(m);for(const e of m.d)if(isDish(e))(P.own=P.own||{})[k+"|"+e.r]=1;continue}
    const gone=x.m.d.some(e=>e.st==="stock"&&!F.some(i=>i.kind==="dish"&&i.n===e.r&&i.exp>=DAY(k)));
    if(PT.has(k)||gone||!eaters(S.set,P,k).length||isOff(S.set,DAY(k))){pinSet(k,false,P);if(m)pinSet(k,true,P);continue}
    P.meals[k]=cp(x.m);n++;for(const e of x.m.d)if(isDish(e))(P.own=P.own||{})[k+"|"+e.r]=1}
  return n;
}
const holdMeals=(P,was,K)=>{for(const k of K)if(was[k]&&dishNm(P.meals[k])!==dishNm(was[k]))P.meals[k]=cp(was[k]);else if(!was[k]&&P.meals[k])delete P.meals[k]};
// ───── 같은 음식이 이틀 연달아 나오지 않게 ─────
// 다른 날 음식과 자리를 바꾸거나, 아직 자리를 못 받은 만들어 둔 음식을 대신 올린다. 새로 할 일이 늘지 않는 것만 한다
function repPairs(P){const by={},now=today();
  for(const k in P.meals)if(DAY(k)>=now)for(const e of P.meals[k].d)if(isDish(e))(by[e.r]=by[e.r]||[]).push(DAY(k));
  const y=addDays(now,-1);for(const m of "bld")for(const n of P.log?.[y+m]?.d||[])if(by[n])by[n].push(y);return by}
const repN=P=>{const by=repPairs(P);let s=0;for(const n in by){const A=by[n].sort();for(let i=1;i<A.length;i++){const g=diff(A[i],A[i-1]);s+=g<1?3:g<2?1:0}}return s};
function spread(o={}){return withRecs(()=>spread0(o))}
function spread0({lock,only}={}){
  const tried=new Set(),P=S.plan,set=S.set,now=today(),L=new Set(lock||[]),O=only&&new Set(only);let moved=0;if(!P?.meals)return 0;
  const ok=k=>freeMeal(k)&&DAY(k)>now&&!P.meals[k].ev&&!isPin(k,P)&&!L.has(k)&&(!O||O.has(k)),mine=(k,e)=>isOwn(k,e.r)||e.x;
  const seg=d=>nextShop(set,addDays(d,1))||"",one=e=>e.st==="fresh"&&!P.cooked[bk(e)]&&usesOf(P,e).length===1&&!P.sub?.[bk(e)];
  const can=(k,e)=>isDish(e)&&!mine(k,e)&&(e.st!=="fresh"||one(e));
  const at=(e,k0,k)=>{const d=DAY(k);if(e.st==="stock")return e.c<=d&&F.some(i=>i.kind==="dish"&&i.n===e.r&&i.exp>=d)?{...e}:null;
    if(e.st==="fresh")return MEAL(k)===MEAL(k0)&&isCook(set,d)&&seg(d)===seg(DAY(k0))&&e.c===DAY(k0)&&dayType(d)===dayType(DAY(k0))?{...e,c:d}:null;
    const r=findRec(e.r),st=e.c<d&&r.ing&&stOf(r,e.c,d,set);return st?{...e,st}:null};
  const fits1=(k,i,n)=>{const ml=P.meals[k],r=findRec(n),R=roleIn(ml,ml.d[i]),ro=stockRole(n);return (ml.t==="T"?(R==="S"?ro.includes("S"):!/S/.test(ro)&&/[BPA]/.test(ro)):ml.t==="P"&&!i?/P/.test(ro):ml.t==="E"&&!i?ro.includes("E")&&(!r.m||r.m.includes(MEAL(k))):ro.includes(R))&&!(r.ing&&(offT(ml.t,r)||ml.t==="T"&&trait(r).k==="한그릇"&&trait(findRec(ml.d[i].r)).k!=="한그릇"))};
  const enoughStock=()=>{const A={};for(const i of F)if(i.kind==="dish"&&i.exp>=now)A[i.n]=(A[i.n]||0)+i.por;for(const k of Object.keys(P.meals).sort())if(!P.ate[k]&&DAY(k)>=now)for(const e of P.meals[k].d)if(e.st==="stock"&&!e.x){const w=weight(set,P,k)*mul(P.meals[k],e);if((A[e.r]||0)<w*.45)return false;A[e.r]-=w}return true};
  const bad=k=>tableBad(P,set,k).length*2+(P.meals[k].d.some(e=>isDish(e)&&heatOf(findRec(e.r))>capOf(set,P,k))?1:0)+dishesAt(P,k).reduce((s,r,i,D)=>s+(i&&clash(r,D.slice(0,i))>=HARDC?3:0),0);
  const mv=(a,b)=>{for(const f of ["fit","kd"])for(const q of Object.keys(P[f]||{})){if(q===a)P[f][b]=P[f][a];else if(q.startsWith(a+"|"))P[f][b+q.slice(a.length)]=P[f][q];else continue;delete P[f][q]}};
  for(let g=0;g<14;g++){
    const s0=repN(P);if(!s0)break;const by=repPairs(P),dup=n=>{const A=by[n].sort();return A.some((d,i)=>i&&diff(d,A[i-1])<2)},E=[];
    for(const k of Object.keys(P.meals).sort())if(ok(k))P.meals[k].d.forEach((e,i)=>{if(can(k,e))E.push([k,i,e])});
    let best=null;const seen=([k1,i1,e1],[k2,i2],go)=>{const b0=bad(k1)+(k2?bad(k2):0),x1=P.meals[k1].d[i1],x2=k2&&P.meals[k2].d[i2];go();const s=repN(P),b1=bad(k1)+(k2?bad(k2):0);if(s<s0&&b1<=b0&&enoughStock()){const v=(s0-s)*10-(b1-b0)-(k2?Math.abs(diff(DAY(k2),DAY(k1)))*.1:0);if(!best||v>best.v)best={v,go}}P.meals[k1].d[i1]=x1;if(k2)P.meals[k2].d[i2]=x2};
    for(const a of E.filter(x=>dup(x[2].r))){const [k1,i1,e1]=a;
      for(const x of freeStock(P,set,F,now)){if(x.n===e1.r||e1.st==="fresh"||x.exp<DAY(k1)||x.por<weight(set,P,k1)*.6||!fits1(k1,i1,x.n)||P.meals[k1].d.some(e=>e.r===x.n))continue;const r=findRec(x.n);if(r.ing&&(!dietOK(r,set)||heatOf(r)>capOf(set,P,k1)))continue;seen(a,[],()=>{P.meals[k1].d[i1]={r:x.n,c:x.c,st:"stock"}})}
      for(const b of E){const [k2,i2,e2]=b;if(k1===k2||e1.r===e2.r||DAY(k1)===DAY(k2)&&MEAL(k1)===MEAL(k2))continue;const n1=at(e2,k2,k1),n2=n1&&at(e1,k1,k2);if(!n2||!fits1(k1,i1,e2.r)||!fits1(k2,i2,e1.r))continue;
        // 만든 날 먹고 남긴 것을 뒤에 먹는 요리는 만든 날을 옮기지 않는다
        seen(a,b,()=>{P.meals[k1].d[i1]=n1;P.meals[k2].d[i2]=n2})}}
    if(!best)break;const old=Object.values(P.meals).flatMap(m=>m.d);best.go();
    for(const m of Object.values(P.meals))for(const e of m.d)if(!old.includes(e)&&e.st==="fresh"){const q=old.find(o=>o.r===e.r&&o.st==="fresh"&&o.c!==e.c);if(q)mv(bk(q),bk(e))}
    moved++}
  // 그래도 남은 것: 얼려도 되는 음식이면 한 번은 빼고(냉동실로 옮기라고 알려 준다), 상이 허전하면 집에 있는 재료로 다른 것을 놓는다
  for(let g=0;g<10;g++){let hit=null;for(const k of Object.keys(P.meals).sort()){if(!ok(k)||hit)continue;const d=DAY(k);P.meals[k].d.forEach((e,i)=>{if(hit||!isDish(e)||mine(k,e)||e.st==="fresh"&&!one(e)||P.cooked[bk(e)]||tried.has(k+e.r))return;const nx=x=>[..."bld"].some(m=>P.meals[addDays(d,x)+m]?.d.some(y=>y.r===e.r)),prev=nx(-1);if(!(prev||nx(1)&&[..."bld"].some(m=>{const q=addDays(d,1)+m;return P.meals[q]?.d.some(y=>y.r===e.r)&&(!ok(q)||isOwn(q,e.r))})))return;if(e.st==="stock"&&!iceDish(e.r))return;hit=[k,i,e.r]})}
    if(!hit)break;const [k,i,n]=hit,ml=P.meals[k];tried.add(k+n);if(ml.d.filter(isDish).length>=4||!isCook(set,DAY(k))&&ml.d.filter(isDish).length>1)ml.d.splice(i,1);else reseat(k,i);moved++}
  return moved;
}
// ───── 만들어 둔 음식으로 식단 짜기 ─────
function madePlan(K){
  const P=S.plan,now=today(),was=cp(P.meals),keep=Object.keys(P.meals).filter(k=>!K.includes(k)),lk=[];P.own=P.own||{};
  for(const k of keep)for(const e of P.meals[k].d)if(isDish(e)&&!P.own[k+"|"+e.r]){P.own[k+"|"+e.r]=1;lk.push(k+"|"+e.r)}
  try{
    // 다른 날에 잡혀 있던 만들어 둔 음식은 그대로 두고, 남은 것을 고른 날에 나눈다
    for(const k of K)if(P.meals[k]){for(const e of P.meals[k].d)delete P.own[k+"|"+e.r];dropMeal(P,k,now)}
    withRecs(()=>{const sd=S.seed*97+7;fillPlan(P,S.set,FS(),recs(),now,sd);for(let g=0;g<2;g++){const u=useMade();fillPlan(P,S.set,FS(),recs(),now,sd+g);if(!spread0({only:K})&&!u.put.length)break}fitTo(P,spanEnd());polish(now);unmix();spread0({only:K})});
    holdMeals(P,was,keep);
  }finally{for(const q of lk)delete P.own[q]}
  const N={};for(const k of K)for(const e of P.meals[k]?.d||[])if(e.st==="stock")N[e.r]=(N[e.r]||0)+1;return N;
}
const dayKeys=(D,m)=>D.flatMap(d=>[...(m||"bld")].map(x=>d+x));
AGTOOL.keep=['그 날이나 끼니의 식단을 고정하거나 풀기. 고정한 끼니는 식단을 다시 짜도 안 바뀐다 {d:[날짜], m:"b|l|d"(하루 전부면 ""), on:true|false}',o=>{
  const K=agDays(o).filter(k=>S.plan.meals[k]&&DAY(k)>=today()),on=o.on!==false;if(!K.length)return {no:"그날에는 고정할 식단이 없습니다"};const n=K.filter(k=>pinSet(k,on)).length;return `${agK(K)} 식단을 ${on?n?"고정했습니다":"이미 고정해 두었습니다":"고정에서 풀었습니다"}`}];
AGTOOL.made=['냉장고에 만들어 둔 음식 위주로 그 날들의 식단을 다시 짜기. 같은 음식이 이틀 연달아 나오지 않게 나눈다. 고정한 끼니와 말하지 않은 날은 그대로 {d:[날짜]}',o=>{
  const now=today(),H=F.filter(i=>i.kind==="dish"&&i.exp>=now&&mealLike(i.n));if(!H.length)return {no:"냉장고에 만들어 둔 음식이 없습니다"};
  const last=H.map(i=>i.exp).sort().at(-1),D=(Array.isArray(o.d)&&o.d.length?o.d:Array.from({length:7},(_,i)=>addDays(now,i+1)).filter(d=>d<=last)).filter(d=>d>=now&&d<=addDays(now,14)),K=dayKeys(D).filter(k=>!isPin(k)&&!S.plan.ate[k]&&!lateMeal(k)&&eaters(S.set,S.plan,k).length&&!S.plan.meals[k]?.ev&&!S.plan.meals[k]?.d.some(e=>isDish(e)&&e.st==="fresh"&&S.plan.cooked[bk(e)]));
  if(!K.length)return {no:"그날들은 고정했거나 이미 드신 끼니라 바꾸지 않았습니다"};const N=madePlan(K),L=Object.keys(N),fx=[...new Set(dayKeys(D).filter(k=>isPin(k)).map(DAY))];
  return (L.length?`만들어 둔 ${L.slice(0,5).join(", ")}${L.length>5?" 등":""}으로 ${[...new Set(K.map(DAY))].length}일치를 짰습니다`.replace(/([가-힣])으로 (\d)/,(m,a,b)=>jo(a,"으로","로")+" "+b):"기한 안에 맞는 끼니가 없어 만들어 둔 음식을 올리지 못했습니다")+(fx.length?`. 고정한 ${fx.map(d=>dn(d)).join(", ")}은 그대로입니다`:"")}];
const KEEPRE=/고정|건드리지마|건들지마|손대지마|바꾸지(?:마|말)|그대로(?:둬|두|놔|유지|해|가)/,MADERE=/(만들어(?:진|둔|놓은|논|놨)|만든|해(?:둔|놓은|논|놨)|있는)(?:던)?(?:음식|반찬|요리|것|거|걸)/;
function pinOp(c){
  const w=wWhen(c),t=c.replace(/\s/g,"");
  if(KEEPRE.test(t)&&(w.d.length||w.m))return [{t:"keep",d:w.d.length?w.d:[today()],m:w.m,on:!/풀|해제|취소/.test(t)}];
  if(MADERE.test(t)&&/식단|메뉴|짜|차려|구성/.test(t)&&/짜|만들어줘|차려|구성|바꿔|채워|해줘/.test(t))return [{t:"made",d:w.d}];
  return null;
}
const PINACT={
  pinmeal(e){const k=e.dataset.k,on=!isPin(k),u=keepAll();pinSet(k,on);setSave();toast(on?`${kNm(k)} 식단을 고정했습니다. 다시 짜도 바뀌지 않습니다.`:`${kNm(k)} 고정을 풀었습니다.`,u)},
  pinday(e){const d=e.dataset.d,on=!pinDay(d),u=keepAll();for(const m of "bld")if(!lateMeal(d+m)||!on)pinSet(d+m,on);setSave();toast(on?`${dn(d)} 식단을 고정했습니다. 다시 짜도 바뀌지 않습니다.`:`${dn(d)} 고정을 풀었습니다.`,u)}
};
const pinPill=k=>isPin(k)?'<span class="pill pinp">고정</span>':"";
