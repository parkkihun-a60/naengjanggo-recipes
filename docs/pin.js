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
AGTOOL.made=['냉장고에 만들어 둔 음식 위주로 그 날들의 식단을 다시 짜기. 같은 음식이 이틀 연달아 나오지 않게 나눈다. 고정한 끼니와 말하지 않은 날은 그대로. 날짜를 말하지 않고 "만들어 둔 음식 최대한 써줘"라고 하면 d를 비운다. 그러면 다 떨어질 때까지 계속 따른다 {d:[날짜]}',o=>{
  const now=today(),H=F.filter(i=>i.kind==="dish"&&i.exp>=now&&mealLike(i.n));if(!H.length)return {no:"냉장고에 만들어 둔 음식이 없습니다"};
  const last=H.map(i=>i.exp).sort().at(-1),all=!(Array.isArray(o.d)&&o.d.length),D=(!all?o.d:Array.from({length:8},(_,i)=>addDays(now,i)).filter(d=>d<=last)).filter(d=>d>=now&&d<=addDays(now,14)),K=dayKeys(D).filter(k=>!isPin(k)&&!S.plan.ate[k]&&!lateMeal(k)&&eaters(S.set,S.plan,k).length&&!S.plan.meals[k]?.ev&&!(all&&S.plan.meals[k]?.d.some(e=>isDish(e)&&isOwn(k,e.r)))&&!S.plan.meals[k]?.d.some(e=>isDish(e)&&e.st==="fresh"&&S.plan.cooked[bk(e)]));
  if(all){const w=wishOn(),x={k:"tag",v:"made",l:WTAG.made[0],d:[],m:"",hold:1,at:now};S.plan.wish={txt:w?.txt||"",to:[last,w?.to||"",spanEnd()].sort().at(-1),c:wStack(w?.c||[],[x])}}
  if(!K.length)return {no:"그날들은 고정했거나 이미 드신 끼니라 바꾸지 않았습니다"};const N=madePlan(K),L=Object.keys(N),fx=[...new Set(dayKeys(D).filter(k=>isPin(k)).map(DAY))];
  return (L.length?`만들어 둔 ${L.slice(0,5).join(", ")}${L.length>5?" 등":""}으로 ${[...new Set(K.map(DAY))].length}일치를 짰습니다`.replace(/([가-힣])으로 (\d)/,(m,a,b)=>jo(a,"으로","로")+" "+b):"기한 안에 맞는 끼니가 없어 만들어 둔 음식을 올리지 못했습니다")+(fx.length?`. 고정한 ${fx.map(d=>dn(d)).join(", ")}은 그대로입니다`:"")}];
const KEEPRE=/고정|건드리지마|건들지마|손대지마|바꾸지(?:마|말)|그대로(?:둬|두|놔|유지|해|가)/,MADERE=/(만들어(?:진|둔|놓은|논|놨)|만든|해(?:둔|놓은|논|놨)|있는)(?:던)?(?:음식|반찬|요리|것|거|걸)/;
function pinOp(c){
  const w=wWhen(c),t=c.replace(/\s/g,"");
  if(KEEPRE.test(t)&&(w.d.length||w.m))return [{t:"keep",d:w.d.length?w.d:[today()],m:w.m,on:!/풀|해제|취소/.test(t)}];
  if(MADERE.test(t)&&!w.m&&!/빼|말고|없이|안먹|버렸|다먹|뭐|있어|있나|싫/.test(t)&&(/식단|메뉴|짜|차려|구성/.test(t)&&/짜|만들어줘|차려|구성|바꿔|채워|해줘/.test(t)||/최대한|먼저|우선|위주|소진|얼른|빨리|부터|써|쓰|활용|없애|비우|처리/.test(t)))return [{t:"made",d:w.d}];
  return null;
}
const PINACT={
  pinmeal(e){const k=e.dataset.k,on=!isPin(k),u=keepAll();pinSet(k,on);setSave();toast(on?`${kNm(k)} 식단을 고정했습니다. 다시 짜도 바뀌지 않습니다.`:`${kNm(k)} 고정을 풀었습니다.`,u)},
  pinday(e){const d=e.dataset.d,on=!pinDay(d),u=keepAll();for(const m of "bld")if(!lateMeal(d+m)||!on)pinSet(d+m,on);setSave();toast(on?`${dn(d)} 식단을 고정했습니다. 다시 짜도 바뀌지 않습니다.`:`${dn(d)} 고정을 풀었습니다.`,u)}
};
const pinPill=k=>isPin(k)?'<span class="pill pinp">고정</span>':"";
// ───── 끼니에 음식을 콕 집어 정하기 ─────
// "오늘 아침 만들어둔 짜장밥이랑 계란국, 점심은 볶음밥"처럼 끼니와 음식 이름을 말하면, 여러 가지여도 말한 그대로 놓고 고정한다
const mNorm=s=>String(s||"").replace(/\s/g,"").replace(/계란/g,"달걀").replace(/오뎅/g,"어묵").replace(/돈까스/g,"돈가스").replace(/스프/g,"수프").replace(/쇠고기/g,"소고기").replace(/자장/g,"짜장"),mStem=s=>mNorm(s).replace(/(소스|덮밥|밥|면)$/,"");
// 냉장고의 만들어 둔 음식. 짜장밥이라고 해도 "짜장"이나 "짜장소스"를 찾는다
function homeDish(n,d){const s=mNorm(n),t=mStem(n),now=today(),L=F.filter(i=>i.kind==="dish"&&i.exp>=now).sort((a,b)=>(b.exp>=d)-(a.exp>=d)||(a.exp<b.exp?-1:1)),nm=i=>mNorm(i.n);
  return L.find(i=>nm(i)===s)||t.length>1&&L.find(i=>mStem(i.n)===t)||s.length>2&&L.find(i=>nm(i).endsWith(s)||nm(i).length>2&&s.endsWith(nm(i)))||null}
const bookOf=n=>{const s=mNorm(n);return recs().find(r=>r.ro&&!r.q&&mNorm(r.n)===s)||null};
const bookLike=n=>{const s=mNorm(n);if(s.length<2)return null;const L=recs().filter(r=>r.ro&&!r.q&&r.ing?.length&&mNorm(r.n).endsWith(s)&&fits(r,S.set)),hc=homeCan(today());return L.sort((a,b)=>(!!learned(b)-!!learned(a))*2+(hc?(hc(b)-hc(a))*3:0)||a.n.length-b.n.length)[0]||null};
const cleanDish=n=>String(n||"").replace(/[<>&"'|#]/g," ").replace(/\s+/g," ").trim().slice(0,30);
// 음식 여러 가지를 그 끼니에 놓는다. more면 있던 것에 더한다. 냉장고에도 레시피에도 없으면 만들어 둔 음식으로 적는다
function mealSet(k,N,{made,more}={}){
  const P=S.plan,d=DAY(k),now=today(),note=[],put=[];pinSet(k,false,P);
  if(isOff(S.set,d))S.set.off=S.set.off.filter(x=>x!==d);if(P.rec?.[k])delete P.rec[k];if(!eaters(S.set,P,k).length)for(const p of S.set.people)setEat(S.set,P,k,p.id,true);
  const old=P.meals[k]&&cp(P.meals[k]);if(old&&!more)dropMeal(P,k,now);
  const D=more&&old?old.d.filter(isDish):[],w=weight(S.set,P,k);
  for(const x of N){const n=cleanDish(x.n||x),mk=x.made??made,h=homeDish(n,d),r=h?null:!mk&&(bookOf(n)||bookLike(n));if(!n)continue;let e;
    if(h)e={r:h.n,c:h.buy&&h.buy<=now?h.buy:now,st:"stock"};
    else if(r){e={r:r.n,c:d,st:"fresh"};if(d<=spanEnd()&&homeCan(d)&&!homeCan(d)(r))note.push(`${r.n}: 지금 집에 없는 재료가 있습니다`)}
    else{const id=bestShelf(S.set,"냉장",false)?.id;if(id)addItem(newItem(S.set,n,now,{kind:"dish",shelf:id,por:half(w)}));e={r:n,c:now,st:"stock"};note.push(`${n}: 냉장고에 적혀 있지 않아 ${half(w)}인분 있는 것으로 함께 적었습니다`)}
    if(D.some(y=>y.r===e.r))continue;D.push(e);put.push(e.r)}
  const R=D.map(e=>stockRole(e.r)),pi=R.findIndex((r,i)=>/P/.test(r)&&recOf(D[i].r)),bowl=D.length===1&&/밥$|죽$|국밥|카레|짜장|짬뽕|라면|국수|우동|냉면|파스타|스파게티|피자|샌드위치|토스트|버거|떡볶이/.test(mNorm(D[0].r)),t=bowl?"E":pi>=0?"P":D.length===1&&/E/.test(R[0])&&!/[BS]/.test(R[0])?"E":D.length>1||!/E/.test(R[0]||"")?"T":"E";if(pi>0)D.unshift(D.splice(pi,1)[0]);
  const base=(old?.d||[]).filter(e=>!isDish(e)&&e.st==="base");P.meals[k]={t,d:[...D,...(t==="T"?base.length?base:[{r:"김치",st:"base"}]:more?base:[])]};(P.force=P.force||{})[k]=t;
  // 국이나 반찬 하나만 말했으면 그것은 지키고 나머지는 앱이 어울리게 채운다. 그 밖에는 말한 그대로 고정한다
  const solo=t==="T"&&D.length===1;if(solo)(P.own=P.own||{})[k+"|"+D[0].r]=1;else pinSet(k,true,P);
  return {put,note,solo};
}
AGTOOL.meal=['그 끼니를 사용자가 말한 음식으로 정하고 고정하기. 음식은 여러 가지여도 모두 적는다. 냉장고에 만들어 둔 음식도, 앱에 없는 음식 이름도 된다. 끼니마다 한 번씩 쓴다 {d:"날짜", m:"b|l|d", n:["음식 이름"], made:만들어 두었거나 산 음식이면 true, more:지금 메뉴에 더하기만 하면 true}',o=>{
  const N=(Array.isArray(o.n)?o.n:[o.n]).map(x=>typeof x==="object"&&x?x:cleanDish(x)).filter(Boolean).slice(0,6),K=agDays(o).filter(k=>DAY(k)>=today());if(!N.length)return {no:"음식 이름이 없습니다"};if(!/^[bld]$/.test(o.m)||!K.length)return {no:"어느 끼니인지 모르겠습니다"};if(K.every(k=>S.plan.ate[k]))return {no:`${agK(K)}은 이미 드신 것으로 적혀 있습니다`};
  let r;for(const k of K)if(!S.plan.ate[k])r=mealSet(k,N,{made:!!o.made,more:!!o.more});return `${agK(K)}: ${r.put.join(", ")||"그대로"}${o.more?" 더함":"(으)로 정함"}. ${r.solo?"나머지는 어울리는 것으로 채웁니다":"다시 짜도 안 바뀝니다"}${r.note.length?`. ${r.note.join(". ")}`:""}`.replace(/(.)\(으\)로/,(m,a)=>a+(josaRo(a)?"으로":"로"))}];
// 글에서 "끼니 + 음식 이름들"만 떼어 낸다. 나머지 글은 그대로 돌려준다
const MNOT=/빼|싫|말고|없이|안먹|못먹|외식|약속|간단|가볍|고정|뭐|무엇|추천|다른|바꾸지|질려|질렸|취소|건너|패스|굶|짜줘|짜자|짜봐|차려진|먼저|샀|사왔|얼려|녹여|넣어놨|넣어뒀|버렸|떨어졌|남았/,MMADE=/(?:이미\s*)?(?:만들어|해|끓여|볶아|구워|무쳐|부쳐|조려|재워|삶아|얼려|사|시켜|포장해|받아)\s*(?:둔|두었던|뒀던|놓은|논|놨던|온|왔던)\s*(?:거|것)?|남은|남아\s*있는|먹던|집에\s*있는|냉장고에\s*있는|있는/g;
const MEND0=/\s*(?:으로|로)?\s*(?:좀\s*)?(?:먹을래요?|먹을게요?|먹을께요?|먹을거야|먹을꺼야|먹을거예요|먹을거|먹을꺼|먹을\s*거야|먹을\s*거|먹을\s*예정\S*|먹자|먹고싶\S*|먹고\s*싶\S*|먹는다|먹어요?|먹기로\S*|먹기|먹었어요?|먹었다|먹었음|먹음|할래요?|할게요?|할거야|하자|할\s*거야|해줘요?|해\s*줘요?|해주세요|차려줘|정해줘|지정해줘|지정|바꿔줘요?|바꿔|변경해줘|변경|넣어줘요?|넣어|올려줘|추가해줘요?|추가해|추가|더해줘|하나\s*더|부탁해?|줘|이야|예요|이에요|임)\s*$/;
function mealFoods(s){
  const made=MMADE.test(s);MMADE.lastIndex=0;let x=" "+s.replace(MMADE," ").replace(/\s+/g," ").trim();for(let i=0;i<3;i++)x=x.replace(MEND0,"");
  x=x.replace(/^\s*(?:에는|에|은|는|엔|메뉴는|메뉴|식단은|식단)(?=\s|$)/," ");
  const know=n=>!!bookOf(n)||!!homeDish(n,today()),gen=/^(만든|만들어둔)?(음식|반찬|요리|메뉴|거|것|걸|국|밥|찌개)(으로|로)?$/,good=n=>!gen.test(n)&&(!!bookOf(n)||F.some(i=>i.kind==="dish"&&mNorm(i.n)===n)||n.length>1&&n.length<15&&!ING[n]&&!agId0(n)&&(ISMEAL.test(n)||made)),L=[];
  // 조사 떼기. "구이, 말이, 떡볶이"의 이는 조사가 아니다
  const cut=z=>{const a=z.replace(/(?:으로|을|를|은|는|가|도|만|에|로)$|(?<!구|말|볶)이$/,"");return a!==z&&good(mNorm(a))?a:z};
  for(let q of x.split(/\s*[,+&·]\s*|(?<=[가-힣])랑(?=\s|$)|(?<=[가-힣])\s*하고(?=\s|$)|(?<=[가-힣])(?:와|과)\s|\s및\s|\s그리고\s/)){q=q.trim().replace(/^(?:그리고|또|좀|저는|나는|우리는?)\s+/,"");if(!q)continue;q=cut(q);
    const W=q.split(" ").filter(Boolean).map(cut),all=W.length>1&&W.every(z=>good(mNorm(z)));
    if(all&&!bookOf(q)){L.push(...W);continue}if(!good(mNorm(q)))return null;L.push(q)}
  return L.length?{L:[...new Set(L)],made,know:n=>know(n)}:null;
}
const agId0=n=>!!(ING[bn(n)]||F.some(i=>i.kind!=="dish"&&mNorm(i.n)===mNorm(n)));
function mealLines(txt){
  const ops=[],rest=[],SEG=String(txt||"").replace(/([^\s,.!;\n])\s+(?=(?:(?:오늘|내일|모레|[월화수목금토일]요일|\d{1,2}일)\s*(?:은|는|에)?\s*)?(?:아침|점심|저녁)(?:은|는|에는|에|엔|으로|메뉴|\s|$))/g,"$1\n").split(/[.!;\n]+|,\s*(?=(?:오늘|내일|모레|[월화수목금토일]요일|\d{1,2}일|아침|점심|저녁))/).map(x=>x.trim()).filter(Boolean);
  let day=null,pre="";const X=[];
  for(const c0 of SEG){const c=pre?pre+" "+c0:c0;pre="";const w=wWhen(c),t=mNorm(c);
    // "오늘" 다음 줄에 "아침 짜장밥"이 오는 꼴
    if(w.d.length&&!w.m&&!mNorm(w.rest).replace(/^[은는에]$/,"")){pre=c;continue}
    const f=w.m&&!MNOT.test(t)&&!isQ(c)&&!S.set.people.some(p=>p.name.length>1&&t.includes(p.name))?mealFoods(w.rest):null,a=f?.L[0];
    X.push({c,w,t,f,go:!!f&&(f.made||f.L.length>1||!!homeDish(a,today())||!bookOf(a)&&!bookLike(a))})}
  // 한 끼라도 콕 집어 말했으면 같은 글의 다른 끼니도 똑같이 정한다
  const any=X.some(x=>x.go);
  for(const {c,w,t,f} of X){if(!any||!f){rest.push(c);if(w.d.length)day=w.d;continue}
    const ate=/먹었|먹음/.test(t),d=w.d.length?w.d:day||[lateMeal(today()+w.m)&&!ate?addDays(today(),1):today()];day=d;
    ops.push({t:"meal",d,m:w.m,n:f.L,made:f.made,more:/추가|하나더|더해/.test(t)});if(ate)ops.push({t:"ate",d:d[0],m:w.m,how:"ate"})}
  if(pre)rest.push(pre);return {ops,rest:rest.join(", ")};
}
