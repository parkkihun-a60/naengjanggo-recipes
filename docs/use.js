// 장보기: 산 것을 어느 날 어느 메뉴에 얼마나 쓰는지. e.us는 logic.js의 shopping()이 채운다
const usAmt=(n,q,u)=>{const g=gramOf(n,q||0,u);if(!g)return q>0?(q<1?"조금":Math.round(q*2)/2+(u||"")):"적당히";const a=amtTxt(n,g),c=CU[bn(n)];if(a==="조금")return gTxt(g<30?Math.max(1,Math.round(g)):Math.round(g/10)*10);return c&&modeOf(n)==="c"&&g>=c[1]*.2?exTxt(n,tidyU(n,g)):c&&!/^(달걀|메추리알)$/.test(bn(n))&&/^(반 |[\d.]+)(개|마리|모|통|포기|송이|대)$/.test(a)?`${a} <small>${gTxt(g<30?Math.max(1,Math.round(g)):Math.round(g/10)*10)}</small>`:a};
const usDay=c=>c===today()?"오늘":c===addDays(today(),1)?"내일":`${W[dow(c)]} ${+c.slice(8)}`;
const usMeal=x=>!x.k?"":DAY(x.k)===x.c?MEALS[MEAL(x.k)]||"간식":"미리";   // 미리: 그날 만들어 두고 다른 날 먹는다
const usRows=e=>{const L=[...(e.us||[])].sort((a,b)=>a.c<b.c?-1:a.c>b.c?1:"bld".indexOf(a.k?.slice(-1))-"bld".indexOf(b.k?.slice(-1))),o=[];for(const x of L){const y=o.find(y=>y.key&&y.key===x.key);if(y)y.q+=x.q;else o.push({...x})}return o};
// 남는 양과 그것을 어떻게 할지
function usLeft(e){
  const p=e.pk;if(!p?.k)return null;const per=p.p[1],L=p.left||0;if(L<=per*.08)return ["","다 씁니다"];
  const d=shelfD(e.name),raw=/고기|해산물/.test(p.cat);return [usAmt(e.name,L,"g"),raw?"산 날 얼리기":d>=21?"오래 두고 씀":FRZ[bn(e.name)]?`${d}일 안에 쓰거나 얼리기`:`${d}일 안에 쓰기`];
}
function useBox(e){
  if(e.ev||!e.us?.length)return "";const R=usRows(e),lf=usLeft(e),tot=e.pk?.k?e.pk.k*e.pk.p[1]:0,G=R.map(x=>gramOf(e.name,x.q,e.u)||0),h=e.part||0,sum=G.reduce((a,b)=>a+b,0);
  const all=Math.max(tot+h,sum),bar=all&&sum?`<div class="ubar" aria-hidden="true">${G.map(g=>`<i style="width:${(g/all*100).toFixed(1)}%"></i>`).join("")}</div>`:"";
  return `<div class="ubox" style="--c:var(--${catVar(e.cat)})">${bar}${R.map(x=>`<div class="ur"><span class="ud">${usDay(x.c)}${usMeal(x)?" "+usMeal(x):""}</span><span class="um">${esc(x.r)}${x.n>1?` <small>${x.n}끼분</small>`:""}</span><b>${x.q>0?usAmt(e.name,x.q,e.u):x.q===0&&x.cut?"빼고 만듦":"적당히"}</b></div>`).join("")}${h?`<div class="ur ux"><span class="ud">집에 있음</span><span class="um">먼저 쓰고 모자란 만큼만 삽니다</span><b>${usAmt(e.name,h,"g")}</b></div>`:""}${lf?`<div class="ur ux"><span class="ud">남음</span><span class="um">${lf[1]}</span><b>${lf[0]||"없음"}</b></div>`:""}</div>`;
}
// 날짜·메뉴별로 보기: 하루에 만들 음식마다 들어가는 재료와 양. 집에 있는 것은 따로 표시한다
function dayUse(s){
  const D={};for(const [L,home] of [[s.buy,0],[s.have,1],[s.old,1],[s.skip,2]])for(const e of L)for(const x of usRows(e)){const d=D[x.c]=D[x.c]||{},m=d[x.key||x.r]=d[x.key||x.r]||{...x,L:[]};m.L.push({e,q:x.q,home})}
  const o="bld";return Object.keys(D).sort().map(c=>`<b class="gh">${c===today()?"오늘 ":""}${W[dow(c)]}요일 <small>${md(c)}</small></b>`+Object.values(D[c]).sort((a,b)=>o.indexOf(a.k?.slice(-1))-o.indexOf(b.k?.slice(-1))).map(m=>`<div class="dm"><div class="dmh"><span class="ud">${m.baby?"아기":usMeal(m)}</span><b>${esc(m.r)}</b>${m.n>1?`<small>${m.n}끼분</small>`:""}</div><div class="dml">${m.L.sort((a,b)=>a.home-b.home).map(({e,q,home})=>`<span class="${home?"hm":""}" style="--c:var(--${catVar(e.cat)})"><i class="dot"></i>${esc(showN(e.name))} <b>${q>0?usAmt(e.name,q,e.u):"적당히"}</b>${home===1?" 집에 있음":home===2?" 안 사도 됨":""}</span>`).join("")}</div></div>`).join("")).join("");
}
// 한 요리 때문에만 사는 것: 대신하거나 빼거나 메뉴를 바꿔 안 살 수 있다. 고기와 생선은 그 요리의 중심이라 뺀다
const soloList=t=>t.each?[]:t.s.buy.filter(e=>!e.ev&&!e.baby&&!e.xs&&e.w&&!S.checks[t.pre+e.name]&&!S.checks["#"+t.pre+e.name]&&!/^(고기|해산물)$/.test(e.cat)&&new Set((e.us||[]).filter(x=>!x.cut).map(x=>x.key)).size===1).sort((a,b)=>b.w[0]-a.w[0]);
const manyN=t=>t.s.buy.filter(e=>new Set((e.us||[]).filter(x=>!x.cut).map(x=>x.key)).size>1).length;
function soloBox(t){
  const L=soloList(t);if(!L.length)return "";
  return `<div class="opt"><b>한 요리 때문에만 사는 것</b><span class="note">${manyN(t)>=t.s.buy.length/2?`살 것 ${t.s.buy.length}가지 가운데 ${manyN(t)}가지는 여러 요리에 나눠 씁니다. 아래는 한 요리에만 씁니다.`:""} 더 줄이고 싶으면 <b style="white-space:nowrap">안 사기</b>를 누르세요.</span>${L.slice(0,5).map(e=>`<div class="row"><span class="grow">${esc(shortN(e.name))} <small class="note">${e.w[0].toLocaleString()}원 · ${esc(e.us.find(x=>!x.cut)?.r||"")}</small></span><button class="mini" data-act="nobuy" data-p="${esc(t.pre)}" data-n="${esc(e.name)}" aria-label="${esc(shortN(e.name))} 안 사기">안 사기</button></div>`).join("")}</div>`;
}
const useTabs=()=>`<div class="chips utab">${chip(S.set.shopBy!=="day","shopby",'data-v=""',"재료별")}${chip(S.set.shopBy==="day","shopby",'data-v="day"',"날짜·메뉴별")}</div>`;
// ───── 기한 챙기기 ─────
// 기한이 다 돼 가는 것마다 언제 어느 요리에 쓸 예정인지, 그때까지 버티는지 보고, 얼렸는지·멀쩡한지·버렸는지를 사람이 눌러 적는다
const duDay=c=>c===today()?"오늘":c===addDays(today(),1)?"내일":`${W[dow(c)]}요일(${md(c)})`;
// 이 물건을 쓰려고 잡아 둔 요리: {ok 기한 안, late 기한 뒤, left 기한 안에 쓰고 남는 양}
function duUse(it){
  const now=today(),P=S.plan;
  if(it.kind==="dish"){const K=Object.keys(P.meals).filter(k=>DAY(k)>=now&&!P.ate[k]&&!lateMeal(k)&&P.meals[k].d.some(e=>isDish(e)&&e.r===it.n&&(e.st==="stock"||P.cooked[bk(e)]))).sort().map(k=>({c:DAY(k),r:MEALS[MEAL(k)]}));return {ok:K.filter(u=>u.c<=it.exp),late:K.filter(u=>u.c>it.exp),left:0,big:!K.some(u=>u.c<=it.exp)}}
  const U=[];for(const b of Object.values(batches(P,S.set))){if(b.c<now||P.cooked[b.key]||b.uses.every(k=>P.ate[k]||lateMeal(k)))continue;const r=recOf(b.r);if(!r||!kindOk(it,r))continue;const g=useOf({...r,ing:ingB(P,b.key,r)},b.amt,P.fit?.[b.key])[it.n];if(g||r.ing.some(([n])=>n===it.n))U.push({c:b.c,r:b.r,g:g||0})}
  U.sort((a,b)=>a.c<b.c?-1:1);
  let ahead=F.filter(i=>i!==it&&raw1(i)&&!isFrz(i)&&i.n===it.n&&ikOf(i)===ikOf(it)&&i.g&&(i.exp<it.exp||i.exp===it.exp&&i.id<it.id)).reduce((a,i)=>a+i.g,0);
  // 다음 장보기 뒤에 쓰는 채소는 새로 사므로 '모자란다'고 하지 않는다. 고기와 생선은 얼려 두었다 쓴다
  const M=U.map(u=>{const t=Math.min(ahead,u.g);ahead-=t;return {...u,g:u.g-t}}).filter(u=>u.g>0||!it.g),ok=M.filter(u=>u.c<=it.exp),nx=nextShop(S.set,addDays(now,1)),late=M.filter(u=>u.c>it.exp&&(!nx||u.c<nx||diff(u.c,now)<=14&&iceTo(it)>=u.c)),left=it.g?Math.max(0,it.g-ok.reduce((a,u)=>a+u.g,0)):0;
  return {ok,late,left,big:it.g?left>Math.max(it.g*.3,crumb(it)*2):!ok.length};
}
const duMeat=it=>it.kind==="dish"||/^(고기|해산물)$/.test(ING[it.n]?.[0]||it.c)||/두부|콩비지|생크림|다짐육/.test(it.n);   // 겉이 멀쩡해도 기한을 넘기면 안 되는 것
const duIce=it=>!isFrz(it)&&!it.thaw&&it.exp>=today()&&canFreeze(it,recs())&&!(it.kind!=="dish"&&noFz(it))&&!isX(it)&&!!firstFreezer(it);
const duHow=it=>it.kind==="dish"?"한 끼씩 나눠 납작하게 담고 날짜를 적어 얼립니다.":FRZ[it.n]?.[1]||"한 번 쓸 만큼 나눠 밀폐해 얼립니다.";
const duList=n=>S.plan?F.filter(i=>!isFrz(i)&&!i.nx&&diff(i.exp,today())<=n).sort((a,b)=>a.exp<b.exp?-1:1).map(it=>{
  const l=diff(it.exp,today()),u=duUse(it),ice=duIce(it),k=l<0?"old":isX(it)?"x":u.late.length&&u.big?"late":!u.ok.length?"none":u.big&&it.g?"left":"fine";return {it,l,u,ice,k}}):[];
const duHot=n=>duList(n).filter(x=>x.k!=="fine"&&!(x.it.dl===today()&&x.k!=="old")).sort((a,b)=>(a.l<0)-(b.l<0));   // 아직 살릴 수 있는 것부터
const duRe=it=>it.kind==="dish"?esc(it.n):esc(nmI(it));
function duSay({it,l,u,ice,k}){
  const N=duRe(it),f=u.ok[0],t=u.late[0],by=mdL(it.exp);
  if(k==="old")return `기한이 ${-l}일 지났습니다. ${duMeat(it)?"고기, 생선, 두부, 만든 음식은 멀쩡해 보여도 먹지 않는 것이 안전합니다.":"상태를 보고 정해 주세요."}`;
  if(k==="late")return `${f?`${duDay(f.c)} <b>${esc(f.r)}</b>에 쓰고, `:""}${duDay(t.c)} <b>${esc(t.r)}</b>에 ${f?"또 쓸":"쓸"} 예정인데 기한은 ${by}까지라 <b>${diff(t.c,it.exp)}일 모자랍니다.</b> ${ice?`${l?`${by} 전에`:"오늘"} 얼려 두면 그대로 쓸 수 있습니다.`:"얼리기에 맞지 않으니 먼저 드세요."}`;
  if(k==="none"||k==="x")return `${k==="x"?"기한이 가깝습니다.":"기한 안에 쓸 요리가 식단에 없습니다."} ${ice?"얼리거나, 먼저 쓰는 요리로 바꾸세요.":"먼저 드세요."}`;
  if(k==="left")return `${duDay(f.c)} <b>${esc(f.r)}</b>에 쓰고 <b>${amtTxt(it.n,u.left)}</b>쯤 남습니다. ${ice?"남는 것은 얼려 두세요.":""}`;
  return `${duDay(f.c)} <b>${esc(f.r)}</b>에 씁니다. 그대로 두세요.`;
}
let duO=null;   // 상태 보기를 펼친 물건
function duRow(x){
  const {it,l,u,ice,k}=x,o=duO===it.id,bad=it.kind==="dish"?"신 냄새, 끈적임, 거품이나 곰팡이":knowOf(idOf(it))?.b||"",b=(v,t,c)=>`<button class="${c||""}" data-act="due" data-id="${it.id}" data-v="${v}">${t}</button>`,part=k!=="none"&&u.ok.length&&u.left>0&&u.left<it.g*.9,first=ice&&k!=="fine";
  return `<div class="risk due"><div class="row"><b class="grow">${duRe(it)}${it.kind==="dish"?` ${it.por}인분`:it.g!==undefined?` <small class="note">${amtTxt(it.n,it.g)}</small>`:""}</b><span class="pill ${l<=1?"bad":"warn"}">${l<0?-l+"일 지남":l?l===1?"내일까지":l+"일 남음":"오늘까지"}</span></div><p style="margin:0">${duSay(x)}</p>${first?`<p class="note"><b>얼리는 법</b> ${esc(duHow(it))}${it.kind==="dish"?"":" 쓰기 전날 밤에 꺼내라고 알려 드립니다."}</p>`:""}
${o?`<div class="card" style="background:var(--soft)"><p style="margin:0"><b>이러면 버리세요</b><br>${esc(bad||"냄새가 이상하거나, 끈적이거나, 색이 변했거나, 곰팡이가 있을 때")}</p><div class="row">${duMeat(it)?l>=0?b("fine","멀쩡해요"):"":b("fine","멀쩡해요")}${b("bad","상해서 버렸어요")}</div></div>`:""}<div class="row">${first?b("ice",part?`${amtTxt(it.n,u.left)} 얼렸어요`:"냉동실에 넣었어요","primary"):""}${first?b("later","아직 안 넣었어요"):""}${!first&&k!=="fine"&&k!=="old"&&it.kind!=="dish"&&!isX(it)?b("swap","먼저 쓰는 요리로 바꾸기","primary"):""}${k==="old"&&duMeat(it)?b("bad","버렸어요","primary"):o?"":b("look","상태 보기")}${b("ate","다 먹었어요")}${first&&k==="none"&&it.kind!=="dish"?b("swap","먼저 쓰는 요리로 바꾸기"):""}</div></div>`;
}
// 식단 화면 위쪽: 급한 것 둘만
function duTop(){const L=duHot(2);return L.length?`<h3>기한 챙기기</h3>${L.slice(0,2).map(duRow).join("")}${L.length>2?`<button class="mini" data-act="tab" data-i="1">${L.length-2}가지 더 보기</button>`:""}`:""}
// 장보기 화면: 집에 있는 것 가운데 기한이 열흘 안인 것을 언제 어느 요리에 먼저 쓰는지
function duFirst(){
  const L=duList(10).filter(x=>x.l>=0&&x.k!=="x"&&(x.it.g===undefined||x.it.g>crumb(x.it)*2));if(!L.length)return "";const on=L.filter(x=>x.u.ok.length),off=L.filter(x=>!x.u.ok.length),
    row=x=>`<div class="ur"><span class="ud">${mdL(x.it.exp)}까지</span><span class="um"><b style="white-space:normal">${duRe(x.it)}</b> ${x.u.ok.length?[...new Map(x.u.ok.map(u=>[u.c+u.r,u])).values()].slice(0,2).map(u=>`${usDay(u.c)} ${esc(u.r)}`).join(", ")+(x.u.ok.length>2?` 외 ${x.u.ok.length-2}번`:""):"쓸 요리가 아직 없음"}</span>${x.u.ok.length?x.u.big&&x.it.g?`<small>${amtTxt(x.it.n,x.u.left)} 남음</small>`:"":x.it.kind==="dish"?"":`<button class="mini" data-act="due" data-id="${x.it.id}" data-v="swap">요리 넣기</button>`}</div>`;
  return `<div class="card"><h3>집에 있는 것부터 씁니다</h3><p class="note">열흘 안에 기한이 오는 ${L.length}가지 가운데 <b>${on.length}가지</b>를 쓸 요리가 정해져 있습니다. 아래 살 것은 그러고도 모자란 재료입니다.</p>${off.slice(0,4).map(row).join("")}${on.length?`<details><summary>언제 쓰는지 보기</summary><div class="col" style="gap:6px;margin-top:8px">${on.map(row).join("")}</div></details>`:""}</div>`;
}
// 냉장고 화면: 챙길 것, 나중에 하기로 한 것, 그대로 두면 되는 것
function duAll(){
  const A=duList(5),hot=A.filter(x=>x.k!=="fine"&&(x.it.dl!==today()||x.k==="old")),wait=A.filter(x=>x.k!=="fine"&&x.it.dl===today()&&x.k!=="old"),fine=A.filter(x=>x.k==="fine"),ice=hot.filter(x=>x.ice&&x.k!=="left"),old=hot.filter(x=>x.k==="old");
  return `${hot.length?`<h3>기한 챙기기</h3>${hot.map(duRow).join("")}<div class="row">${ice.length>1?`<button data-act="dueice">${ice.length}가지 모두 냉동실에 넣었어요</button>`:""}${old.length>1?`<button data-act="toss">지난 것 ${old.length}가지 모두 버렸어요</button>`:""}</div>`:""}${wait.length?`<h3>아직 안 넣은 것</h3>${wait.map(duRow).join("")}`:""}${fine.length?`<details><summary>그대로 두면 되는 것 ${fine.length}가지</summary>${fine.map(x=>`<p class="note" style="margin:6px 0 0"><b>${duRe(x.it)}</b> ${mdL(x.it.exp)}까지. ${duSay(x)}</p>`).join("")}</details>`:""}${duLoss()}`;
}
// 버린 것을 적어 두고 자주 버리는 것을 알려 준다. 두 달이 지나면 지운다
function duWaste(it){const g=it.kind==="dish"?0:it.g||0;S.set.waste=[...(S.set.waste||[]).filter(x=>diff(today(),x.d)<60),{d:today(),n:it.n,w:it.kind==="dish"?Math.round((recOf(it.n)?dishWon(recOf(it.n))[0]:0)*(it.por||1)):Math.round(PRICE[it.n]?PRICE[it.n][0]*(g||PRICE[it.n][1])/PRICE[it.n][1]:0)}].slice(-60)}
function duLoss(){
  const L=(S.set.waste||[]).filter(x=>diff(today(),x.d)<30);if(!L.length)return "";const c={};for(const x of S.set.waste)c[x.n]=(c[x.n]||0)+1;const m=Object.keys(c).filter(n=>c[n]>1).sort((a,b)=>c[b]-c[a]).slice(0,3),w=L.reduce((a,x)=>a+x.w,0);
  return `<p class="note" style="border-top:1px dashed var(--line);padding-top:8px">한 달 동안 버린 것 <b>${L.length}가지</b>${w?`, 약 ${won(w)}`:""}: ${[...new Set(L.map(x=>x.n))].slice(0,5).map(esc).join(", ")}${m.length?`. <b>${m.map(esc).join(", ")}</b>은 두 번 넘게 버렸습니다. 작은 포장으로 사거나 산 날 나눠 얼리세요.`:""}</p>`;
}
// 녹일 것: 오늘 밤 옮길 것(내일 쓸 것)과, 오늘 써야 하는데 아직 얼어 있는 것
function duThaw(){
  const now=today(),t=addDays(now,1),A={};
  for(const d of [now,t])for(const b of cooksOn(S.plan,S.set,d)){if(S.plan.cooked[b.key]||b.uses.every(k=>S.plan.ate[k]||lateMeal(k)))continue;const r=recOf(b.r);for(const [n] of r?.ing||[]){if(!isRaw(n))continue;const L=F.filter(i=>i.kind!=="dish"&&i.n===n&&kindOk(i,r)&&i.exp>=now);if(L.length&&L.every(isFrz)){const i=L.sort((a,b)=>a.exp<b.exp?-1:1)[0];A[i.id]=A[i.id]||{i,r:b.r,d}}}}
  for(const d of [now,t])for(const m of "bld")for(const e of S.plan.meals[d+m]?.d||[])if(isDish(e)&&(e.st==="freeze"||e.st==="stock")&&!S.plan.ate[d+m]&&!lateMeal(d+m)){const L=F.filter(i=>i.kind==="dish"&&i.n===e.r&&i.exp>=now);if(L.length&&L.every(isFrz)){const i=L[0];A[i.id]=A[i.id]||{i,r:MEALS[m],d}}}
  return Object.values(A).filter(x=>x.i.tl!==now);
}
const duThawTd=()=>duThaw().map(({i,r,d})=>`${d===today()?`오늘 ${esc(r)}에 쓸 <b>${duRe(i)}</b>${jo(nmI(i),"이","가").slice(-1)} 아직 냉동실에 있습니다. 봉지째 찬물에 담가 30분마다 물을 갈거나 전자레인지 해동 뒤 바로 익히세요`:`오늘 밤 냉장실로 옮기기: <b>${duRe(i)}</b> (내일 ${esc(r)})`} <button class="mini" data-act="due" data-id="${i.id}" data-v="thaw">${d===today()?"녹였어요":"옮겼어요"}</button><button class="mini" data-act="due" data-id="${i.id}" data-v="nothaw">안 했어요</button>`);
// 폰 알림에 넣을 한 줄. d: 알림이 울릴 날
function duNote(d){
  const L=duList(14).filter(x=>x.k!=="fine"&&x.k!=="old"&&(g=>g===0||g===1)(diff(x.it.exp,d)));
  return L.slice(0,4).map(({it,u,ice,k})=>`${it.n} ${it.exp===d?"오늘":"내일"}까지${u.late[0]&&k==="late"?`, ${md(u.late[0].c)} ${u.late[0].r}에 쓸 예정`:""}: ${ice?"얼려 두세요":"먼저 드세요"}`).join(" / ")+(L.length>4?` / 외 ${L.length-4}가지`:"");
}
const DUEACT={
  due(e){
    const it=F.find(x=>x.id===e.dataset.id),v=e.dataset.v;if(!it)return render();if(v==="look"){duO=duO===it.id?null:it.id;return render()}
    const undo=keepAll(),n=nmI(it);duO=null;let m="";
    if(v==="ice"){const u=duUse(it),g=it.kind!=="dish"&&u.ok.length&&u.left>0&&u.left<it.g*.9?u.left:0;delete it.dl;const s=doAdvice(it,{a:"frz",g});if(!s)return toast("냉동 칸이 없습니다. 설정에서 추가해 주세요.");const z=F.filter(i=>i.n===it.n&&isFrz(i)).sort((a,b)=>a.exp<b.exp?1:-1)[0];m=`${n} ${g?amtTxt(it.n,g)+" ":""}${s.name}에 넣었습니다. ${mdL((z||it).exp)}까지 둘 수 있습니다.`}
    else if(v==="later"){it.dl=today();saveI(it);m=S.set.noti?.night&&NA&&!NA.web?`오늘 저녁 ${S.set.noti.night}시에 다시 알려 드립니다.`:"냉장고 화면에 남겨 두었습니다. 내일 다시 알려 드립니다."}
    else if(v==="fine"){
      if(duMeat(it)){m="겉이 멀쩡해도 기한은 늘리지 않습니다. 오늘 익히거나 얼리세요.";return toast(`${n}: ${m}`)}
      if((it.okn||0)>=2)return toast(`${n}: 이미 두 번 늘렸습니다. 오늘 안에 드세요.`);it.okn=(it.okn||0)+1;const b=it.exp<today()?today():it.exp;it.exp=addDays(b,2);saveI(it);m=`${n} 기한을 ${mdL(it.exp)}까지 이틀 늘렸습니다.`}
    else if(v==="bad"){duWaste(it);rmItem(it);m=`${n} 버린 것으로 적었습니다. 식단과 장보기도 맞춥니다.`}
    else if(v==="ate"){rmItem(it);m=`${n} 다 먹은 것으로 적었습니다. 식단과 장보기도 맞춥니다.`}
    else if(v==="swap"){const u=useFirst(S.plan,it,S.set,F,recs(),today());if(!u)return toast("기한 전에 요리하는 날이 없거나 맞는 요리가 없습니다. 얼리거나 먼저 드세요.");const o=S.plan.meals[u.k].d[u.i].r;setDish(S.plan,u.k,u.i,u.r.n,S.set,today());ensurePlan();m=`${duDay(DAY(u.k))} ${MEALS[MEAL(u.k)]} ${o} 대신 ${u.r.n}${josaRo(u.r.n)?"으로":"로"} 바꿨습니다.`}
    else if(v==="thaw"){const s=bestShelf(S.set,"냉장",it.kind!=="dish"&&isRaw(it.n),it.n);if(!s)return toast("냉장 칸이 없습니다.");moveItem(S.set,it,s.id,today());saveI(it);m=`${n} 냉장실로 옮겼습니다. ${mdL(it.exp)}까지 쓰고 다시 얼리지 마세요.`}
    else if(v==="nothaw"){it.tl=today();saveI(it);m="아직 냉동실에 있는 것으로 둡니다. 내일 쓰는 것이면 아침에 다시 알려 드립니다."}
    ensurePlan();setSave();render();toast(m,()=>{undo();render()});
  },
  dueice(){const L=duList(5).filter(x=>x.k!=="fine"&&x.k!=="old"&&x.k!=="left"&&x.ice),undo=keepAll();let n=0;for(const x of L)if(doAdvice(x.it,{a:"frz",g:0}))n++;ensurePlan();setSave();render();toast(`${n}가지를 냉동실에 넣은 것으로 적었습니다.`,()=>{undo();render()})},
};
