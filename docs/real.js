// 끼니 기록. 식단대로 먹음, 안 먹음(외식), 다르게 먹음(여러 요리)을 적고, 재료와 만들어 둔 음식을 그에 맞게 줄이거나 되돌린다
// S.plan.rec[k]={w:"ate"|"skip"|"real", ml:원래 식단, made:[이때 만든 것으로 적은 요리], tk:[[음식, 먹은 양]], ex:원래 누가 먹기로 했나}
// 요리 찾기: 이름이 조금 달라도(오븐치킨 → 로스트 치킨) 재료와 조리법으로 찾는다
const DSYN=[[/통닭/,r=>/로스트|백숙|삼계/.test(r.n)],[/치킨|통닭|닭/,r=>r.ing?.some(x=>x[0]==="닭고기")],[/오븐|로스트|에어프라이어|에프/,r=>/오븐|에어프라이어/.test((r.steps||[]).join())],[/스테이크/,r=>/스테이크/.test(r.n)],[/삼겹|목살|돼지|제육/,r=>r.ing?.some(x=>x[0]==="돼지고기")],[/소고기|한우|불고기/,r=>r.ing?.some(x=>x[0]==="소고기")],[/생선|고등어|갈치|삼치|연어|조기/,r=>r.ing?.some(x=>/고등어|갈치|삼치|연어|조기|가자미/.test(x[0]))],[/계란|달걀/,r=>r.ing?.some(x=>x[0]==="달걀")],
[/찌개/,r=>/찌개/.test(r.n)],[/국|탕/,r=>/국$|탕$|찌개/.test(r.n)],[/볶음밥/,r=>/볶음밥/.test(r.n)],[/볶음|볶은/,r=>/볶/.test(r.n)],[/조림/,r=>/조림/.test(r.n)],[/찜/,r=>/찜/.test(r.n)],[/구이|구운/,r=>/구이|구운|로스트/.test(r.n)],[/튀김|강정|가스|까스|커틀릿/,r=>/튀|강정|돈가스|카츠|가라아게/.test(r.n)],[/파스타|스파게티/,r=>/파스타|스파게티|알리오|까르보/.test(r.n)],[/국수|면/,r=>/국수|면$|우동|소바/.test(r.n)],[/카레/,r=>/카레/.test(r.n)],[/밥$|덮밥/,r=>/밥$/.test(r.n)],[/전$|부침/,r=>/전$|부침/.test(r.n)],[/샐러드/,r=>/샐러드/.test(r.n)]];
function seekDish(q,ok,n=8){
  q=String(q||"").trim();if(!q)return [];const f=q.replace(/\s/g,""),j=sJam(q),cho=/^[ㄱ-ㅎ]+$/.test(f),W=DSYN.filter(([re])=>re.test(f)).map(x=>x[1]),N=Object.keys(ING).filter(x=>x.length>1&&f.includes(x)),R=[];
  for(const r of recs()){if(r.q||ok&&!ok(r))continue;const t=sJam(r.n);let s=0;
    if(cho)s=sCho(r.n).includes(f)?9:0;else if(t===j)s=20;else if(t.startsWith(j))s=12;else if(t.includes(","+j))s=10;else if(q.includes(" ")&&q.split(/\s+/).every(w=>t.includes(","+sJam(w))))s=9;
    if(!s&&!cho&&f.length>1){const a=W.filter(g=>g(r)).length,b=N.filter(x=>r.ing?.some(y=>y[0]===x)).length;if(W.length+N.length&&a===W.length&&b===N.length)s=3+a+b+(r.n.length<8?.3:0)}
    if(s>=9&&s<20&&porOf(r.n)>0)s=19;   // 만들어 둔 음식이 있으면 맨 위
    if(s)R.push([s,r])}
  const top=Math.max(0,...R.map(x=>x[0]));if(top>=9)for(let i=R.length;i--;)if(R[i][0]<5)R.splice(i,1);   // 이름이 맞는 것이 있으면 조리법만 비슷한 것은 뺀다
  return R.sort((a,b)=>b[0]-a[0]||a[1].n.length-b[1].n.length).slice(0,n).map(x=>x[1]);
}
const dishRows=(L,act)=>L.map(r=>`<button class="krow" data-act="${act}" data-n="${esc(r.n)}"><b>${esc(r.n)}</b><span>${porOf(r.n)>0?"만들어 둔 것 있음":tTxt(r)}${learned(r)||S.set.did?.[r.n]?"":r.lib?" · 공공 레시피":" · 앱 기본 요리"}</span></button>`).join("");
const cp=x=>JSON.parse(JSON.stringify(x)),dNm=d=>({0:"오늘",1:"어제",2:"그제"})[diff(today(),d)]||dn(d),kNm=k=>dNm(DAY(k))+" "+MEALS[MEAL(k)],recAt=k=>S.plan.rec?.[k],hours=k=>DAY(k)<=today();
const porOf=n=>F.reduce((a,i)=>a+(i.kind==="dish"&&i.n===n?i.por:0),0);
// 만들어 둔 음식에서 먹은 만큼 줄이고, 되돌릴 수 있게 얼마나 줄었는지 돌려준다
function takeL(k){const ml=S.plan.meals[k];if(!ml)return [];const N=[...new Set(ml.d.filter(e=>isDish(e)&&e.st!=="fresh").map(e=>e.r))],a=N.map(porOf);eatMeal(k);return N.map((n,i)=>[n,Math.round((a[i]-porOf(n))*10)/10]).filter(x=>x[1]>0)}
function giveBack(n,q){if(!(q>0))return;const d=F.find(i=>i.kind==="dish"&&i.n===n&&i.exp>=today());if(d){d.por=Math.round((d.por+q)*10)/10;return saveI(d)}const s=bestShelf(S.set,"냉장",false);if(s)addItem(newItem(S.set,n,today(),{kind:"dish",shelf:s.id,por:half(q),days:dishLife(findRec(n),S.set).f}))}
// "만들었어요"로 줄인 재료를 되돌린다. 그때 넣어 둔 남은 음식도 뺀다
function unmake(key){
  const g=S.plan.ulog?.[key];if(g?.I){for(const [id,u,p] of [...g.I].reverse()){const it=F.find(i=>i.id===id),x=(g.gone||[]).find(i=>i.id===id);if(it){it.g=Math.round((it.g+u)*10)/10;saveI(it)}else addItem(x?{...x}:{...p,g:u})}delete S.plan.ulog[key]}
  else if(g){const back=new Set();for(const x of g.gone||[]){if(!F.some(i=>i.id===x.id)){addItem({...x});g.U[x.n]=Math.max(0,(g.U[x.n]||0)-(x.g||0))}back.add(x.n)}
    for(const n in g.U)if(g.U[n]>.5){const L=F.filter(i=>i.n===n&&known(i)),it=L.find(i=>i.g0>i.g)||L[0];if(it){it.g=Math.round(it.g+g.U[n]);if(it.g>(it.g0||0))it.g0=it.g;saveI(it)}else addItem(newItem(S.set,n,today(),{g:Math.round(g.U[n])}))}delete S.plan.ulog[key]}
  for(const i of F.filter(i=>i.kind==="dish"&&i.n===key.slice(11)&&i.buy===key.slice(0,10)))rmItem(i);delete S.plan.cooked[key];
}
// 못 먹은 원래 메뉴. 중심 재료가 집에 넉넉하고 이번에 쓴 요리와 겹치지 않으면 뒤로 미루고, 아니면 뺀다. 재료도 없는 메뉴를 미루면 살 것만 늘어난다
function pushOut(k,out,was,names=[]){
  const P=S.plan,now=today(),X=FS(),used=new Set(names.flatMap(n=>(recOf(n)?.ing||[]).map(y=>y[0])));let say="";
  const good=out.filter(e=>{const r=recOf(e.r);return r?.ing?.length&&essOf(r).every(g=>g.some(n=>enough(X,r,n,now)&&!used.has(n)))});
  if(good.length&&(good.includes(out[0])||was.t==="T")){const r=slideMeals(P,S.set,FSA(),k,{t:was.t,d:good.map(e=>({...e}))},now,hourNow(),boughtTo());if(r?.to)say=slideSay(k,r)}
  // 같이 만들어 두기로 했던 뒤 끼니는 그날 새로 만드는 것으로 둔다
  const O=new Set(out.map(bk)),mv={};for(const x of Object.keys(P.meals).sort())if(x>k&&!P.ate[x])for(const e of P.meals[x].d)if(isDish(e)&&e.st!=="stock"&&O.has(bk(e))){const c=mv[bk(e)]=mv[bk(e)]||DAY(x);e.st=c===DAY(x)?"fresh":stOf(findRec(e.r),c,DAY(x),S.set)||"fresh";e.c=e.st==="fresh"?DAY(x):c}
  return say;
}
// 뒤에 만들기로 한 요리를 당겨 먹었으면 그 자리에서 뺀다. 끼니가 비면 다시 짠다
function pullLater(k,names){
  const P=S.plan,o=[];for(const x of Object.keys(P.meals).sort()){if(x<=k||P.ate[x]||!P.meals[x])continue;const ml=P.meals[x],hit=ml.d.filter(e=>isDish(e)&&e.st!=="stock"&&names.includes(e.r)&&e.c>=DAY(k)&&!P.cooked[bk(e)]);if(!hit.length)continue;
    o.push(kNm(x)==="오늘 "+MEALS[MEAL(x)]?kNm(x):`${dn(DAY(x))} ${MEALS[MEAL(x)]}`);if(ml.t!=="T"&&hit.includes(ml.d[0])||ml.d.filter(isDish).length===hit.length)dropMeal(P,x,today());else ml.d=ml.d.filter(e=>!hit.includes(e))}
  return o.length?`${[...new Set(o)].slice(0,2).join(", ")}에 있던 같은 요리는 뺐습니다.`:"";
}
const setAll=(k,on)=>{for(const p of S.set.people)if(eaters(S.set,S.plan,k).includes(p)!==on)setEat(S.set,S.plan,k,p.id,on)};
const newRec=(k,w,ml)=>(S.plan.rec=S.plan.rec||{})[k]={w,ml:ml?cp(ml):null,made:[],tk:[],ex:cp(S.plan.ex[k]||[])};
// 적은 것을 지우고 적기 전으로
function unRec(k){
  const P=S.plan,r=recAt(k);if(!r)return null;for(const n of [...r.made].reverse())unmake(DAY(k)+"|"+n);for(const [n,q] of r.put||[])take(n,q);for(const [n,q] of r.tk)giveBack(n,q);
  if(r.ex.length)P.ex[k]=[...r.ex];else delete P.ex[k];delete P.ate[k];delete P.rec[k];
  // 그사이 뒤로 미룬 요리는 뒤 끼니에 그대로 둔다
  const L=new Set(Object.keys(P.meals).filter(x=>x>k).flatMap(x=>P.meals[x].d.filter(e=>isDish(e)&&e.st==="fresh").map(e=>e.r))),d=(r.ml?.d||[]).filter(e=>r.w==="ate"||!isDish(e)||e.st!=="fresh"||!L.has(e.r));
  if(d.some(isDish))P.meals[k]={...r.ml,d};else delete P.meals[k];return r;
}
const after=()=>{const r=fitSoon();ensurePlan();setSave();return r?.chg?.length?` 뒤 메뉴 ${r.chg.length}개는 있는 재료에 맞춰 바꿨습니다.`:""};
// 식단대로 먹음: 그날 만들기로 한 요리는 만든 것으로 적고 쓴 재료도 줄인다
function recAte(k){
  if(recAt(k)||S.plan.ate[k])return;const P=S.plan,ml=P.meals[k];if(!ml)return;const back=keepAll(),r=newRec(k,"ate",ml),d=DAY(k);
  for(const e of ml.d)if(isDish(e)&&e.st==="fresh"&&e.c===d&&!P.cooked[bk(e)]&&recOf(e.r)){storeMade(madeOf(d,e.r));r.made.push(e.r)}
  r.tk=takeL(k);P.ate[k]=1;ensurePlan();setSave();toast(r.made.length?`${kNm(k)}을 먹은 것으로 적고 쓴 재료를 줄였습니다.`:`${kNm(k)}을 먹은 것으로 적었습니다.`,back);
}
// 안 먹음(외식 포함). 이미 만든 요리는 냉장고에 넣고, 안 만든 요리는 미루거나 뺀다
function recSkip(k){
  if(DAY(k)<today())return pastSave(k,[]);const back=keepAll();unRec(k);const P=S.plan,ml=P.meals[k],d=DAY(k),w=weight(S.set,P,k),r=newRec(k,"skip",ml);let say="",kept=[];
  if(ml){const L=ml.d.filter(e=>isDish(e)&&e.st==="fresh"&&e.c===d);r.put=[];for(const e of L)if(P.cooked[bk(e)]){const q=half(w*mul(ml,e));giveBack(e.r,q);r.put.push([e.r,q]);kept.push(e.r)}say=pushOut(k,L.filter(e=>!P.cooked[bk(e)]),ml)}
  setAll(k,false);delete P.meals[k];delete P.force?.[k];const z=after();
  toast(`${kNm(k)}은 안 먹은 것으로 적었습니다.${kept.length?` 만들어 둔 ${kept.join(", ")}은 냉장고에 넣었습니다.`:""}${say?" "+say:""}${z}`,back);
}
// ───── 다르게 먹음 ───── SH={t:"real",k,past,ml,O:[원래 요리],sel:[{n,st,o:쓴 재료}],dq}
const pastMl=k=>{const l=S.plan.log?.[k];return l?{t:l.t,d:l.d.map(n=>{const q=S.plan.ask?.[DAY(k)+"|"+n];return n==="김치"||n==="김"?{r:n,st:"base"}:q?{r:n,c:DAY(k),st:"fresh"}:{r:n,c:DAY(k),st:"stock"}})}:null};
function openReal(k){
  const past=DAY(k)<today(),back=keepAll(),had=!past&&(S.plan.ate[k]||recAt(k)?.w==="real")?S.plan.meals[k]?.d.filter(isDish).map(e=>e.r):null,old=past?null:unRec(k);if(!past&&!eaters(S.set,S.plan,k).length)setAll(k,true);
  const ml=past?pastMl(k):S.plan.meals[k]||null;SH=null;openSheet({t:"real",k,past,ml:ml?cp(ml):null,O:(ml?.d||[]).filter(isDish),sel:[],dq:"",und:back});if(had)for(const n of had)if(!SH.sel.some(x=>x.n===n))realAdd(n);drawSheet();
}
// 고른 요리 하나의 쓴 재료를 미리 채운다. 부위가 다르면(닭다리 대신 닭가슴살) 집에 있는 것으로 채운다
function realDraft(n,k,past){
  const d=DAY(k),q=past&&S.plan.ask?.[d+"|"+n],r=recOf(n),ml=S.plan.meals[k],w=!past&&weight(S.set,S.plan,k)||people1(),o=q&&!q.x?madeOf(d,n,q):madeOf(d,n);if(!q&&!batches(S.plan,S.set)[d+"|"+n]){o.amt=half(w);scaleU(o)}
  if(r?.ing)for(const [x,y,u] of r.ing)if(!o.has.includes(x)&&hvG(x)>0){o.U[x]=Math.min(hvG(x),Math.round(gramOf(x,y||0,u)*o.amt/(r.y||2)));o.ex[x]=2;o.has.push(x)}
  if(!r)o.more=true;return o;
}
// 두 요리가 같은 재료를 쓰면 앞 요리가 쓰고 남은 만큼만 잡는다
function realBal(){const L={};for(const x of SH.sel)if(x.o)for(const n in x.o.U){L[n]=L[n]??hvG(n);if(!x.fix)x.o.U[n]=Math.min(x.o.U[n],Math.max(0,Math.round(L[n])));L[n]-=x.o.U[n]}}
function realAdd(n){
  if(SH.sel.some(x=>x.n===n))return;const e=SH.O.find(x=>x.r===n),r=recOf(n),st=e&&e.st!=="fresh"||!e&&porOf(n)>0?"stock":"fresh",ck=!SH.past&&S.plan.cooked[DAY(SH.k)+"|"+n];
  SH.sel.push({n,st,e:e?cp(e):null,ck,x:!r&&st==="fresh"?1:0,o:st==="fresh"&&!ck?realDraft(n,SH.k,SH.past):null});realBal();
}
const usedTxt=o=>{const L=Object.entries(o.U).filter(([n,g])=>g>.5);return L.length||o.used.length?[...L.map(([n,g])=>`${shortN(uidOf(n,o.r))} ${exTxt(haveId(n,recOf(o.r)||undefined),g)}`),...o.used.map(n=>n+" 다 씀")].join(", "):"집에 적어 둔 재료 중 쓴 것 없음"},uidOf=(n,r)=>haveId(n,recOf(r)||undefined);
function realTips(k){
  const M=new Set([...SH.O.map(e=>e.r),...SH.sel.map(x=>x.n)]),ev=eventsOn(S.set,DAY(k)).flatMap(e=>[e.feast,e.first,e.both]).filter(Boolean).flatMap(g=>g.slice(1).flat()),hc=homeCan(DAY(k),MEAL(k)),L=[...ev,...(S.set.fav||[])].map(recOf).filter(r=>r&&!r.q),U=[];
  for(const r of L)if(!M.has(r.n)&&!U.includes(r)&&(!hc||hc(r)))U.push(r);return U.slice(0,4);
}
const REALSHEET={real(){
  const k=SH.k,T=realTips(k),on=n=>SH.sel.some(x=>x.n===n),H=[...new Set(F.filter(i=>i.kind==="dish"&&i.exp>=today()&&mealLike(i.n)).map(i=>i.n))].filter(n=>!SH.O.some(e=>e.r===n)).slice(0,12);
  return `<div class="row"><h2 class="grow">${kNm(k)}에 드신 것</h2><button data-act="close">닫기</button></div><p class="note">여러 가지를 고를 수 있습니다.</p>
${SH.O.length?`<h3>원래 메뉴 가운데 드신 것</h3><div class="chips">${SH.O.map(e=>chip(on(e.r),"realtog",`data-n="${esc(e.r)}"`,esc(e.r))).join("")}</div>`:""}
${H.length?`<h3>만들어 둔 음식</h3><div class="chips">${H.map(n=>chip(on(n),"realtog",`data-n="${esc(n)}"`,esc(n))).join("")}</div>`:""}
<h3>다른 요리</h3><input class="field" id="dish-q" placeholder="요리 찾기 (예: 오븐치킨, 라면)" autocomplete="off" aria-label="요리 찾기" maxlength="30" value="${esc(SH.dq||"")}"><div id="dish-out" aria-live="polite">${dishOut()}</div>
${T.length?`<div id="dish-tip" ${SH.dq?"hidden":""}><div class="chips">${T.map(r=>chip(false,"realset",`data-n="${esc(r.n)}"`,"+ "+esc(r.n))).join("")}</div></div>`:""}
${SH.sel.length?`<div class="card"><h3>드신 것 ${SH.sel.length}가지</h3>${SH.sel.map((x,i)=>`<div class="urow"><div class="row"><b class="grow">${esc(x.n)}</b><button class="mini" data-act="realdel" data-i="${i}">빼기</button></div>${x.o?`${recOf(x.n)?.ing?`<div class="row"><span class="grow">만든 양</span>${stepper("realamt",`data-i="${i}"`,x.o.amt,"만든 양","인분")}</div>`:""}<div class="row"><span class="grow note">쓴 재료: ${esc(usedTxt(x.o))}</span><button class="mini" data-act="realed" data-i="${i}">고치기</button></div>${x.o.fr||x.o.fz?`<span class="note">남겨 둘 것: ${[x.o.fr?`냉장 ${x.o.fr}인분`:"",x.o.fz?`냉동 ${x.o.fz}인분`:""].filter(Boolean).join(", ")}</span>`:""}`:`<span class="note">${x.ck?"이미 만든 것으로 적혀 있어 재료는 그대로 둡니다.":"만들어 둔 음식에서 먹은 만큼 줄입니다."}</span>${!x.ck&&!x.e&&recOf(x.n)?.ing?.length?`<button class="mini" data-act="realfresh" data-i="${i}">새로 만들었어요</button>`:""}`}</div>`).join("")}</div>`:""}
<button class="primary" data-act="realok" ${SH.sel.length?"":"disabled"}>${SH.sel.length?`${SH.sel.length}가지로 저장`:"드신 것을 골라 주세요"}</button>${SH.O.some(e=>e.st==="fresh"&&!on(e.r))&&SH.sel.length?'<p class="note">고르지 않은 원래 메뉴는 재료가 집에 넉넉하면 뒤로 미루고, 아니면 뺍니다.</p>':""}`;
}};
function dishOut(){
  const q=(SH?.dq||"").trim();if(!q)return "";if(SH.t==="swap"){const L=seekDish(q,r=>r.ro&&fits(r,S.set)&&!S.plan.meals[SH.k].d.some(e=>e.r===r.n));return `<div class="card klist">${dishRows(L,"setrec")||'<p class="note">찾는 요리가 없거나 피할 음식이 들어 있습니다.</p>'}</div>`}
  if(SH.t==="addm"){const L=seekDish(q,r=>r.ro&&fits(r,S.set)),nm=cleanDish(q);return `<div class="card klist">${dishRows(L,"addpick")}${nm.length>1&&!L.some(r=>mNorm(r.n)===mNorm(nm))&&!/^[ㄱ-ㅎ ]+$/.test(nm)?`<button class="krow newi" data-act="addpick" data-x="1" data-n="${esc(nm)}"><b>+ "${esc(nm)}" 이름 그대로 넣기</b><span>만들어 두었거나 산 음식</span></button>`:L.length?"":'<p class="note">찾는 요리가 없거나 피할 음식이 들어 있습니다.</p>'}</div>`}
  const L=seekDish(q),nm=q.replace(/[<>&"'|#]/g," ").replace(/\s+/g," ").trim();return `<div class="card klist">${dishRows(L,"realset")}${nm.length>1&&!L.some(r=>r.n.replace(/\s/g,"")===nm.replace(/\s/g,""))&&!/^[ㄱ-ㅎ ]+$/.test(nm)?`<button class="krow newi" data-act="realset" data-n="${esc(nm)}"><b>+ "${esc(nm)}" 이름 그대로 적기</b><span>목록에 없을 때</span></button>`:""}</div>`;
}
document.addEventListener("input",e=>{if(e.target.id!=="dish-q"||!SH)return;SH.dq=e.target.value;$("dish-out").innerHTML=dishOut();for(const id of ["dish-tip","dish-more"]){const c=$(id);if(c)c.hidden=!!SH.dq.trim()}});
const didIt=n=>{const r=recOf(n);if(r&&!learned(r)&&!r.q)S.set.did={...S.set.did,[n]:today()}};
function realSave(){
  const o=SH,k=o.k,P=S.plan,d=DAY(k),back=o.und,N=o.sel.map(x=>x.n);if(o.past)return pastSave(k,o.sel,back,o);
  o.done=1;closeSheet();const ml=o.ml||{t:"P",d:[]},r=newRec(k,"real",o.ml),fr=ml.d.filter(e=>isDish(e)&&e.st==="fresh"&&e.c===d&&!N.includes(e.r));let miss=false,kept=[];
  // 이미 만들었는데 안 먹은 원래 요리는 냉장고에 남긴다
  const w=weight(S.set,P,k);r.put=[];for(const e of fr)if(P.cooked[bk(e)]){const q=half(w*mul(ml,e));giveBack(e.r,q);r.put.push([e.r,q]);kept.push(e.r)}
  const pull=pullLater(k,o.sel.filter(x=>x.st==="fresh"&&!x.ck).map(x=>x.n)),say=pushOut(k,fr.filter(e=>!P.cooked[bk(e)]),ml,N);
  const main=o.sel.find(x=>recOf(x.n)?.ro?.includes("P")),one=o.sel.length===1&&recOf(N[0])?.ro,t=main?"P":one&&one.includes("E")&&!/[BS]/.test(one)?"E":o.sel.length>1||one?"T":"P",S1=[...o.sel].sort((a,b)=>(b===main)-(a===main));
  P.meals[k]={t,d:[...S1.map(x=>x.e&&(x.st!=="fresh"||x.ck)?x.e:x.st==="stock"||x.x?{r:x.n,c:d,st:"stock",x:1}:{r:x.n,c:d,st:"fresh"}),...ml.d.filter(e=>!isDish(e))]};(P.force=P.force||{})[k]=t;
  for(const x of o.sel)if(x.o){miss=storeMade({...x.o,c:d})||miss;r.made.push(x.n);didIt(x.n)}
  r.tk=takeL(k);P.ate[k]=1;restock();const z=after();
  toast(`${N.slice(0,3).join(", ")}${N.length>3?" 등 "+N.length+"가지":""}, 드신 것으로 적고 쓴 재료를 줄였습니다.${kept.length?` 만들어 둔 ${kept.join(", ")}은 냉장고에 넣었습니다.`:""}${pull?" "+pull:""}${say?" "+say:""}${z}${miss?" 냉동 칸이 없어 냉동분은 넣지 못했습니다.":""}`,back);
}
// 어제, 그제 끼니. 이미 기록으로 넘어갔으므로 물어볼 것(ask)과 기록(log)을 고친다. sel이 비면 안 먹은 것
function pastSave(k,sel,back=keepAll(),o){
  if(o){o.done=1;closeSheet()}const P=S.plan,d=DAY(k),ml=pastMl(k)||{t:"P",d:[]},N=sel.map(x=>x.n),out=[];
  for(const e of ml.d){if(!isDish(e)||N.includes(e.r))continue;const q=P.ask?.[d+"|"+e.r];if(q&&!q.x){if(q.m)giveBack(e.r,half(people1()));else out.push(e);P.ask[d+"|"+e.r]={x:1}}}
  for(const [n,q] of P.tk?.[k]||[])if(!N.includes(n))giveBack(n,q);if(P.tk)delete P.tk[k];
  const say=pushOut(k,out,ml,N);
  for(const x of sel){if(x.o){storeMade({...x.o,c:d,on:d});didIt(x.n);const q=P.ask?.[d+"|"+x.n];if(q&&!q.x)q.m=1}else if(!x.e)take(x.n,people1());P.hist[x.n]=d}
  if(N.length)P.log[k]={t:ml.t,d:[...N,...ml.d.filter(e=>!isDish(e)).map(e=>e.r)]};else delete P.log[k];const z=after();
  toast((N.length?`${kNm(k)}을 ${N.slice(0,3).join(", ")}${N.length>3?" 등":""}로 고쳐 적었습니다.`:`${kNm(k)}은 안 먹은 것으로 적었습니다. 재료는 그대로 있습니다.`)+(say?" "+say:"")+z,back);
}
// 끼니 카드 아래 단추
function mealBtns(k){
  const P=S.plan,r=recAt(k),b=(a,t,c="")=>`<button class="grow ${c}" data-act="${a}" data-k="${k}">${t}</button>`,more=`<button class="grow" data-act="mmore" data-k="${k}" aria-expanded="${isOC("m"+k)}">${isOC("m"+k)?"닫기":"바꾸기"}</button>`;
  if(P.ate[k])return hours(k)?`<div class="row">${b("recundo","표시 지우기")}${b("real","고쳐 적기")}</div>`:"";
  return hours(k)?`<div class="row">${b("ate","먹었어요","primary")}${b("recskip","안 먹었어요")}</div><div class="row">${b("real","다르게 먹었어요")}${more}${b("adddishto","추가")}</div>`:`<div class="row">${b("recskip","안 먹어요")}${more}${b("adddishto","추가")}</div>`;
}
const skipCard=k=>`<div class="card"><div class="row"><span class="mealtag grow">${MEALS[MEAL(k)]}</span><span class="pill plain">${hours(k)?"안 먹음":"안 먹기로 함"}</span></div><div class="row"><button class="grow" data-act="recundo" data-k="${k}">되돌리기</button>${hours(k)?`<button class="grow" data-act="real" data-k="${k}">먹은 것 적기</button>`:""}</div></div>`;
const REALACT={
  real(e){openReal(e.dataset.k)},recskip(e){recSkip(e.dataset.k)},
  recundo(e){const k=e.dataset.k,back=keepAll(),r=unRec(k);if(!r){delete S.plan.ate[k]}ensurePlan();setSave();toast(kNm(k)+" 표시를 지우고 재료를 되돌렸습니다.",back)},
  realtog(e){const n=e.dataset.n,i=SH.sel.findIndex(x=>x.n===n);i<0?realAdd(n):SH.sel.splice(i,1);keepTop()},
  realset(e){realAdd(e.dataset.n);SH.dq="";keepTop()},realdel(e){SH.sel.splice(+e.dataset.i,1);keepTop()},
  realfresh(e){const x=SH.sel[+e.dataset.i];x.st="fresh";x.o=realDraft(x.n,SH.k,SH.past);realBal();keepTop()},
  realamt(e){const x=SH.sel[+e.dataset.i],o=x.o,a=Math.max(.5,Math.min(40,o.amt+.5*e.dataset.d));o.fr=Math.max(0,o.fr+(o.fr?a-o.amt:0));o.amt=a;x.fix=0;scaleU(o);realBal();keepTop()},
  realed(e){const h=SH,x=h.sel[+e.dataset.i];SH={...x.o,ex:{...x.o.ex},U:{...x.o.U},used:[...x.o.used],rb:h,rx:x};drawSheet();$("sheet").scrollTop=0}
};
Object.assign(REALACT,{realok:realSave});
