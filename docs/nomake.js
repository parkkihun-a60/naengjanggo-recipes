// 만들기로 한 것을 못 만들었을 때. 뒤에 먹기로 한 끼니까지 함께 맞춘다.
// 1) 먹는 날 전에 요리할 수 있는 날이 있으면 그날로 옮기고 2) 없으면 먹는 날 바로 만들고 3) 그날 만들기에 시간이 모자라면 집에 있는 재료로 되는 빠른 요리로 바꾼다
const NMX=d=>Math.max(2,dayType(d)==="we"?weN(S.set,d)+1:S.set.wd.n||0);
const usesAt=(key,x)=>S.plan.meals[x]?.d.findIndex(e=>isDish(e)&&e.st!=="stock"&&bk(e)===key)??-1;
function moveTo(key,day){const mv={[key]:day};moveUses(S.plan,S.set,mv);moveKeys(S.plan,mv);batC=null;return day+key.slice(10)}
// keys: 못 만든 묶음들, from: 이날부터 만들 수 있다. 바뀐 내용을 [{n 요리, t 무엇이 어떻게}]로 돌려준다
function notMade(keys,from){
  const P=S.plan,set=S.set,now=today(),out=[];
  for(const key of keys){
    if(P.cooked[key])continue;const n=key.slice(11),all=()=>Object.keys(P.meals).filter(x=>usesAt(key,x)>=0&&!P.ate[x]).sort(),r=findRec(n);let U=all();if(!U.length)continue;let gone="",sl="";
    // 오늘 상에 올리기로 한 몫: 다른 요리가 있으면 이것만 빼고, 이것뿐이던 끼니는 통째로 뒤로 미룬다
    for(const x of U.filter(x=>DAY(x)<from)){const ml=P.meals[x];if(!ml||usesAt(key,x)<0)continue;
      if(ml.d.filter(isDish).length>1){ml.d.splice(usesAt(key,x),1);gone=x}else if(DAY(x)>=now){batC=null;sl=offMeals(()=>{for(const p of eaters(set,P,x))setEat(set,P,x,p.id,false)});gone=x}}
    batC=null;if(sl){out.push({n,k:"slide",t:sl});continue}
    U=all().filter(x=>DAY(x)>=from);if(!U.length){out.push({n,k:"drop",t:gone?`${dn(DAY(gone))} ${MEALS[MEAL(gone)]}에서 뺐습니다. 재료는 그대로 있습니다.`:"뺐습니다."});continue}
    const f=U[0],fd=DAY(f),keepsAll=d=>U.every(x=>stOf(r,d,DAY(x),set)),B=()=>Object.values(batches(P,set)),wh=U.map(x=>`${dn(DAY(x))} ${MEALS[MEAL(x)]}`).join(", ");
    let day="";for(let d=from;d<fd;d=addDays(d,1)){if(!prepDay(set,d)||isOff(set,d)||d===now&&hourNow()>=20||dayType(d)==="wd"&&!inTime(r,set,d)||!keepsAll(d))continue;if(B().filter(b=>b.c===d&&!P.cooked[b.key]&&!b.uses.some(x=>DAY(x)===d)).length>=NMX(d))continue;day=d;break}
    if(day){moveTo(key,day);out.push({n,k:"move",d:day,t:`${dn(day)}(${md(day)})에 만드는 것으로 옮겼습니다. ${wh} 메뉴는 그대로입니다.`});continue}
    const L=dishesAt(P,f).filter(o=>o.n!==n&&P.meals[f].d.some(e=>e.r===o.n&&e.st==="fresh")),v=mtOf(set,f),fit=isCook(set,fd)&&(inTime(r,set,fd)||isFree(set,fd))&&(!v||!L.length||handOf([...L,r])<=v+10);
    const nk=moveTo(key,fd);
    if(fit||isOwn(f,n)){out.push({n,k:"fresh",d:fd,t:`${dn(fd)}(${md(fd)}) ${MEALS[MEAL(f)]}에 바로 만들어 먹는 것으로 바꿨습니다. 약 ${lvTime(r,cookLv(set,dayType(fd)))}분 걸립니다.`});continue}
    // 그날 만들기에 버거우면 빠른 요리로. 남겨 먹기로 한 뒤 끼니도 같이 바뀐다
    const i=usesAt(nk,f);let to="";
    if(i>=0){const ml=P.meals[f],oth=dishesAt(P,f).filter(o=>o.n!==n),nb=nearOf(P,f),hc=homeCan(fd,MEAL(f)),ok=o=>inTime(o,set,fd)&&!offT(ml.t,o)&&seatOK(o,oth,nb)&&(!v||handOf([...L,o])<=v+5),C=candidates(P,f,i,set,FS(),recs(),now,undefined,400).filter(o=>o.n!==n&&ok(o)),q=(hc&&C.find(o=>hc(o)))||C[0];
      if(q){setDish(P,f,i,q.n,set,now);to=q.n}else if(ml.d.filter(isDish).length>1&&!isCook(set,fd)){ml.d.splice(i,1);to="-"}}
    batC=null;out.push(to&&to!=="-"?{n,k:"swap",t:`${dn(fd)}(${md(fd)}) ${MEALS[MEAL(f)]}에 새로 만들기에는 시간이 모자라 ${roJ(to)} 바꿨습니다.`,to}:to==="-"?{n,k:"drop",t:`${dn(fd)} 상에서 뺐습니다.`}:{n,k:"fresh",d:fd,t:`${dn(fd)}(${md(fd)}) ${MEALS[MEAL(f)]}에 만들어 먹는 것으로 바꿨습니다. 시간이 조금 더 걸립니다.`});
  }
  return out;
}
// 바꾸고, 무엇이 바뀌었는지 한 장으로 보여 준다
function notMadeGo(keys,from,back){const L=withRecs(()=>notMade(keys,from));ensurePlan();fitSoon();setSave();if(!L.length)return toast("만들지 않은 것으로 적었습니다.",back);openSheet({t:"nomake",L,back});return L}
// 만들었는지 답을 못 들은 음식이 앞으로 언제 상에 오르는지. 없으면 빈 글
const nextUse=key=>Object.keys(S.plan.meals).sort().find(x=>!S.plan.ate[x]&&usesAt(key,x)>=0)||"";
// 이 끼니에 오를 '만들어 둔 것' 가운데 정말 만들었는지 모르는 것
const unsure=k=>(S.plan.meals[k]?.d||[]).filter(e=>isDish(e)&&e.st!=="stock"&&e.c<today()&&!S.plan.cooked[bk(e)]&&S.plan.ask?.[bk(e)]&&!S.plan.ask[bk(e)].x&&!S.plan.ask[bk(e)].m);
const unsureBox=k=>S.plan.ate[k]||diff(DAY(k),today())>1?"":unsure(k).map(e=>`<div class="tips"><span><b>${esc(e.r)}</b> ${md(e.c)}에 만들어 두셨나요?</span></div><div class="row"><button class="grow" data-act="ask" data-k="${esc(bk(e))}" data-v="made">만들어 뒀어요</button><button class="grow" data-act="ask" data-k="${esc(bk(e))}" data-v="no">못 만들었어요</button></div>`).join("");
// ───── 다 먹음 ───── 같은 재료가 냉동실 등에 따로 적혀 있으면 그것도 썼는지 묻는다. 앱이 한 봉지를 냉장 몫과 냉동 몫으로 나눠 적기 때문이다
const outSib=it=>it.kind==="dish"||isX(it)?[]:F.filter(i=>i!==it&&i.kind!=="dish"&&i.n===it.n&&(!it.kd||!i.kd||i.kd===it.kd)&&(i.nx||i.exp>=today()));
function usedUp(it){
  if(!it)return;const u=keepAll(),L=outSib(it),from=SH;rmItem(it);const t=it.kind==="dish"?"":outFit([it.n]),back=()=>{u();if(SH)keepTop()};saveS();render();if(SH)keepTop();
  if(L.length)return openSheet({t:"outmore",nm:nmI(it),n:it.n,ids:L.map(i=>i.id),say:t,u,from});
  toast(`${jo(nmI(it),"을","를")} 다 먹은 것으로 뺐습니다. ${t}`.trim(),back);
}
// 남은 것으로 하려는 메뉴
const outUse=(n,L)=>Object.keys(S.plan.meals).filter(k=>DAY(k)>=today()&&!S.plan.ate[k]&&!lateMeal(k)&&DAY(k)<(nextShop(S.set,addDays(today(),1))||addDays(today(),7))).sort().flatMap(k=>S.plan.meals[k].d.filter(e=>isDish(e)&&e.st==="fresh"&&!S.plan.cooked[bk(e)]&&recOf(e.r)?.ing?.some(x=>x[0]===n)&&L.some(i=>kindOk(i,recOf(e.r)))).map(e=>`${kNm(k)} ${e.r}`)).slice(0,3);
const outBack=o=>{if(o.from){SH=o.from;drawSheet()}else closeSheet()};
const NOSHEET={outmore(){const L=F.filter(i=>SH.ids.includes(i.id)),U=outUse(SH.n,L);return `<div class="row"><h2 class="grow">${esc(SH.nm)}, 이것도 다 쓰셨나요?</h2></div><p class="note">방금 뺀 것 말고도 같은 재료가 따로 적혀 있습니다.</p><div class="card">${L.map(i=>`<div class="mrow"><span class="grow"><b>${esc(shN(i))}</b> ${amtOf1(i)}</span><span class="note">${ansExp(i)}</span></div>`).join("")}</div>${U.length?`<p class="note">남아 있으면 ${esc(U.join(", "))}에 씁니다.</p>`:""}<button class="primary" data-act="outall">네, 모두 다 썼어요</button><button data-act="outkeep">아니요, 남아 있어요</button>`},nomake(){return `<div class="row"><h2 class="grow">식단을 이렇게 바꿨습니다</h2><button data-act="close">닫기</button></div>${SH.L.map(x=>`<div class="card"><b>${esc(x.n)}</b><p class="note" style="margin:0">${esc(x.t)}</p></div>`).join("")}<p class="note">장볼 것과 재료 양도 여기에 맞췄습니다.</p><button data-act="nmundo">되돌리기</button>`}};
const NOACT={
  outall(){const o=SH;for(const i of F.filter(i=>o.ids.includes(i.id)))rmItem(i);const t=outFit([o.n]);saveS();render();outBack(o);toast(`${jo(o.nm,"을","를")} 모두 뺐습니다. ${t}`.trim(),()=>{o.u();if(SH)keepTop()})},
  outkeep(){const o=SH;outBack(o);toast(`${jo(o.nm,"은","는")} 남은 것만 적어 두었습니다. ${o.say}`.trim(),()=>{o.u();if(SH)keepTop()})},
  nomake(e){notMadeGo([e.dataset.b],addDays(today(),1),keepAll())},
  nomakeall(){const n=today();notMadeGo(cooksOn(S.plan,S.set,n).filter(b=>!S.plan.cooked[b.key]&&kindOfB(b,n)===2).map(b=>b.key),addDays(n,1),keepAll())},
  nmundo(){const b=SH.back;closeSheet();b?.();toast("되돌렸습니다.")}
};
