// 재료 찾기. 이름, 다른 이름(쪽파→대파), 종류(조미김), 첫소리(ㅅㄱㅊ)로 찾고, 치는 도중의 글자(시그→시금치)도 알아듣는다
// 없는 재료는 새 재료로 등록해(set.cus) 냉장고, 레시피, 장보기에서 다른 재료처럼 쓴다
const CHO="ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const sJam=s=>jamo(String(s).toLowerCase().replace(/[\s·()]/g,"")).map(x=>{const i=CHO.indexOf(x);return i>=0&&x?"i"+i:x}).join(",")+",";
const sCho=s=>[...String(s).replace(/[\s·()]/g,"")].map(c=>{const k=c.charCodeAt(0)-44032;return k<0||k>11171?c:CHO[k/588|0]}).join("");
let SEEKL=null;
// 한 줄: {id 넣을 이름, l 보이는 이름, c 갈래, x 양념·음료·간식, to 무엇으로 세나, k [찾는 말]}
function seekAll(){
  if(SEEKL)return SEEKL;const L=[],seen=new Map(),add=(id,l,c,o={})=>{const f=l.replace(/\s/g,"");if(!f||seen.has(f)){const e=seen.get(f);if(e&&o.w)e.k.push(...o.w);return}const e={id,l,c,x:o.x||"",to:o.to||"",r:o.r||0,k:[l,...(o.w||[])]};seen.set(f,e);L.push(e)};
  for(const n of Object.keys(ING))add(n,n,ING[n][0],{r:CUSN.has(n)?0:1});
  for(const n of Object.keys(KIND))for(const k of Object.keys(KIND[n])){const l=shortN(n+"#"+k);if(l&&l!==n)add(n+"#"+k,l,ING[n]?.[0]||"",{to:n,r:2,w:String(KIND[n][k][1]||"").length>1?[KIND[n][k][1]]:[]})}
  for(const n of recs().flatMap(r=>(r.ing||[]).map(x=>x[0])))if(!ING[n])add(n,n,careOf(n)?.cat||"",{r:2});
  for(const n in ALIAS)for(const w of ALIAS[n].split(" "))if(w.length>1&&w!=="고추"&&w!=="돼지")add(w,w,ING[n]?.[0]||"",{to:n,r:3});
  for(const a in NFA)if(a.length>1&&NFA[a].n!==a)add(a,a,NEWF[NFA[a].n]||ING[NFA[a].n]?.[0]||"",{to:NFA[a].n,r:3});
  for(const b in VAR)for(const v of VSOFT(b))add(v.n,v.n,ING[b]?.[0]||MART[b]?.cat||"",{to:b,x:MART[b]?.k&&!ING[b]?MART[b].k:"",r:3,w:v.al});
  for(const n in MART){const m=MART[n];if(!m.l)add(n,n,m.cat,{x:m.k,r:2})}
  for(const c in XLIST)for(const n of XLIST[c])add(n,n,c,{x:c,r:2});
  for(const [w,n,top] of MWORD)if(!top&&/^[가-힣]{2,}$/.test(w)&&MART[n]&&!MART[n].l)add(w,w,MART[n].cat,{x:MART[n].k,to:GROUP.has(n)?"":n,r:4});
  for(const e of L){e.j=[...new Set(e.k)].map(sJam);e.h=sCho(e.l)}
  return SEEKL=L;
}
function seekIng(q,o={}){
  q=String(q||"").trim();const f=q.replace(/\s/g,"").toLowerCase();if(!f)return [];
  const cho=/^[ㄱ-ㅎ]+$/.test(f),j=sJam(f),R=[];
  for(const e of seekAll()){
    if(o.food&&e.x)continue;let s=9;
    if(cho){if(e.h.startsWith(f))s=2;else if(f.length>1&&e.h.includes(f))s=4}
    else e.j.forEach((t,i)=>{const p=i?.5:0;if(t===j)s=Math.min(s,p);else if(t.startsWith(j))s=Math.min(s,1+p);else if(t.includes(","+j))s=Math.min(s,3+p)});
    if(s<9)R.push([s,e]);
  }
  if(!R.length&&!cho&&f.length>=2)for(const e of seekAll()){if(o.food&&e.x)continue;const a=e.j[0].split(","),b=j.split(","),m=f.length>3?2:1,d=dist(a,b,m);if(d<=m)R.push([5+d,e])}   // 오타
  return R.sort((a,b)=>a[0]-b[0]||a[1].r-b[1].r||a[1].l.length-b[1].l.length||a[1].l.localeCompare(b[1].l,"ko")).slice(0,o.n||10).map(x=>x[1]);
}
// ───── 새 재료 ─────
const CUSN=new Set();let cusL=null;
const cleanN=s=>String(s||"").replace(/[^가-힣ㄱ-ㅎa-zA-Z0-9 .%-]/g," ").replace(/\s+/g," ").trim().slice(0,16);
const CUSG=[[/버섯|나물|상추|채소|싹|순$|잎$|배추|무$|고추|호박|오이|콩나물|허브|쑥|냉이|달래|케일|파$|채$|초$/,"채소"],[/치즈|우유|요거트|요구르트|크림|버터|달걀|계란|알$/,"달걀·유제품"],[/두부|콩|템페|비지/,"두부·콩"],[/새우|조개|생선|오징어|문어|낙지|주꾸미|전복|굴|게$|어$|치$|미역|다시마|톳|해물|회$/,"해산물"],[/고기|살$|갈비|등심|안심|삼겹|곱창|막창|족발|오리|양고기|소시지/,"고기"],[/사과|배$|귤|감$|베리|포도|복숭아|멜론|참외|수박|망고|자두|살구|키위|오렌지|레몬|라임|과일/,"과일"],[/쌀|면$|국수|가루|보리|귀리|퀴노아|수수|조$|떡|빵|파스타/,"곡류·면"]];
const guessCat=n=>(CUSG.find(([re])=>re.test(n))||[])[1]||"가공·반찬";
const mid=a=>{a=a.filter(x=>x>0).sort((x,y)=>x-y);return a[a.length>>1]||0};
let CDEF=null;
// 갈래마다 비슷한 재료들의 가운데 값: 냉장일, 냉동일, 둘 곳, 한 번에 사는 양, 값
function catDef(c){
  if(!CDEF){CDEF={};for(const k of Object.keys(CATS)){const N=Object.keys(ING).filter(n=>ING[n][0]===k&&!CUSN.has(n)),pl={};N.forEach(n=>pl[placeOf(n)]=(pl[placeOf(n)]||0)+1);const p=Object.keys(pl).sort((a,b)=>pl[b]-pl[a])[0]||"냉장",P=N.map(n=>PRICE[n]).filter(Boolean);
    CDEF[k]={d:mid(N.filter(n=>placeOf(n)===p).map(n=>ING[n][1]))||7,z:mid(N.map(n=>FRZ[n]?.[0]))||30,p,g:Math.round((mid(P.map(x=>x[1]))||300)/50)*50||50,w:mid(P.map(x=>x[0]/x[1]))||10}}}
  return CDEF[c]||CDEF["가공·반찬"];
}
const CUSU=["개","봉","팩","캔","장","병"];
function regCus(){
  const o=S.set.cus||null;if(o===cusL)return;cusL=o;
  for(const n of CUSN)if(!o?.[n]){delete ING[n];delete FRZ[n];delete PRICE[n];if(CU[n]){delete UNIT[n+CU[n][0]];delete CU[n]}CUSN.delete(n);for(const L of [TERMS,TJ]){const i=L.findIndex(x=>x[1]===n);if(i>=0)L.splice(i,1)}}
  for(const n in o||{}){
    const x=o[n];if(!x||typeof x!=="object"||n!==cleanN(n)||!n||ING[n]&&!CUSN.has(n))continue;const c=CATS[x.c]?x.c:"가공·반찬",D=catDef(c),p=["냉장","실온","냉동"].includes(x.p)?x.p:D.p,num=(v,a,b,d)=>v>=a&&v<=b?+v:d,g=num(x.g,1,5000,D.g),u=CUSU.includes(x.u)?x.u:"",ug=num(x.ug,1,5000,100);
    if(CU[n]){delete UNIT[n+CU[n][0]];delete CU[n]}
    ING[n]=[c,num(x.d,1,1000,D.d),p==="냉동"?"냉장":p,"내가 넣은 재료입니다. 기한은 "+(x.ds?"직접 정한 값":"비슷한 재료의 보통 값")+"입니다."];FRZ[n]=[D.z,"한 번 쓸 만큼 나눠 밀폐해 얼리기."];
    if(u){CU[n]=[u,ug];UNIT[n+u]=ug}
    PRICE[n]=[num(x.w,1,1000000,Math.round(D.w*g/100)*100||1000),g,u?Math.max(1,Math.round(g/ug))+u:gTxt(g),0];
    if(!CUSN.has(n)){CUSN.add(n);const t=n.replace(/\s/g,"");if(t.length>1){TERMS.push([t,n]);TERMS.sort((a,b)=>b[0].length-a[0].length);if(/^[가-힣]+$/.test(t))TJ.push([t,n,jamo(t)])}}
  }
  SEEKL=null;gotNames=null;
}
// ───── 화면 ─────
const seekBox=(ctx,ph)=>`<input class="field" id="seek-q" data-ctx="${ctx}" placeholder="${ph||"재료 찾기 (예: 시금치, ㅅㄱㅊ)"}" autocomplete="off" aria-label="재료 찾기" maxlength="20" value="${esc(SH?.sq||"")}"><div id="seek-out" aria-live="polite">${seekOut(ctx)}</div>`;
function seekOut(ctx){
  const q=(SH?.sq||"").trim();if(!q)return "";const L=seekIng(q,{food:ctx==="my"}),nm=cleanN(q),has=L.some(e=>e.l.replace(/\s/g,"")===nm.replace(/\s/g,"")),chk=id=>ctx==="my"?SH.ing.some(x=>x.n===bn(id)):F.some(i=>i.kind!=="dish"&&(idOf(i)===id||i.al===id||i.n===id&&!i.kd));
  const dn=ctx!=="my"&&nm.length>1&&!ING[nm]&&mealLike(nm);
  return `<div class="card klist">${dn?`<button class="krow newi" data-act="seekdish" data-n="${esc(nm)}"><b>"${esc(nm)}" 만들어 둔 음식으로 넣기</b><span>식단에 올려 먼저 먹습니다</span></button>`:""}${L.map(e=>`<button class="krow" data-act="seekadd" data-n="${esc(e.id)}" data-x="${esc(e.x)}"><b>${esc(e.l)}${chk(e.id)?" ✓":""}</b><span>${esc(e.to&&e.to!==e.l?e.to+"의 한 가지":e.c)}</span></button>`).join("")}${has||!/[가-힣a-zA-Z]{1}/.test(nm)||/^[ㄱ-ㅎ ]+$/.test(nm)?(L.length?"":'<p class="note">찾는 재료가 없습니다. 이름을 끝까지 적으면 새 재료로 넣을 수 있습니다.</p>'):`<button class="krow newi" data-act="newing" data-n="${esc(nm)}"><b>+ "${esc(nm)}" 새 재료로 넣기</b><span>목록에 없을 때</span></button>`}</div>`;
}
document.addEventListener("input",e=>{if(e.target.id!=="seek-q"||!SH)return;SH.sq=e.target.value;$("seek-out").innerHTML=seekOut(e.target.dataset.ctx);const c=$("seek-cat");if(c)c.hidden=!!SH.sq.trim()});
const seekFocus=()=>{const q=$("seek-q");if(q){q.focus({preventScroll:true})}};
// 고른 재료를 부른 화면에 넣는다
function seekPut(id,x){
  if(SH.t==="myr"){const n=bn(id).slice(0,20),k=kn(id);if(!ING[n]&&!KIND[n]){const g=gotId(n);if(g&&bn(g)!==n)return seekPut(g,x)}if(SH.ing.some(y=>y.n===n))return toast(jo(n,"은","는")+" 이미 있습니다. 양을 고쳐 주세요.");const c=CU[n]&&!GKIND.test(id);SH.ing.push({n,k,q:c?1:100,u:c?CU[n][0]:LIQ.test(n)?"ml":"g"});SH.sq="";keepTop();return}
  const o={shelf:SH.s||undefined};if(x)o.cat=x;if(!SH.s&&S.set.cus?.[id]?.p==="냉동")o.shelf=bestShelf(S.set,"냉동",false,id)?.id;if(!SH.s)o.place=1;const it=id.includes("#")||CUSN.has(id)?made0(id,o):made1(id,o);
  addItem(fresh1(it));(SH.add=SH.add||[]).push(it.id);SH.sq="";render();if(needKind(it))return askCut(it);drawSheet();seekFocus();toast(`${nmI(it)} · ${shelf(S.set,it)?.name||""}에 넣음${it.nx?"":" · "+mdL(it.exp)+"까지"}`,()=>{rmItem(it);SH&&(SH.add=(SH.add||[]).filter(i=>i!==it.id));render();if(SH)drawSheet()});
}
const cusWho=()=>Object.keys(S.set.cus||{});
const SEEKSHEET={
  seek(){const L=newOnes().filter(i=>SH.add?.includes(i.id)).reverse(),C=cusWho();return `<div class="row"><h2 class="grow">재료 넣기</h2><button data-act="close">닫기</button></div><p class="note">이름을 몇 글자만 적고 고르면 알맞은 칸에 바로 들어갑니다.</p>${seekBox("fr")}
${L.length?`<div class="card tidy"><h3>방금 넣은 것 ${L.length}가지</h3>${L.map(i=>`<b>${esc(nmI(i))}</b>${kindAsk(i)}${varAsk(i)}${amtRow(i)}`).join("")}<button class="primary" data-act="tidy">다 넣었어요. 쓸 곳과 보관법 보기</button></div>`:""}${C.length?`<details class="card more"><summary>내가 만든 재료 ${C.length}가지</summary>${C.map(n=>`<div class="row"><b class="grow">${esc(n)}</b><button class="mini" data-act="newing" data-n="${esc(n)}" data-ed="1">고치기</button><button class="mini" data-act="cusdel" data-n="${esc(n)}">지우기</button></div>`).join("")}</details>`:""}`},
  newing(){const o=SH,D=catDef(o.c),L=o.ed?[]:seekIng(o.n,{n:3,food:o.from.t==="myr"}).filter(e=>e.l!==o.n);
    return `<div class="row"><h2 class="grow">${o.ed?esc(o.n)+" 고치기":"새 재료"}</h2><button data-act="newback">뒤로</button></div><p style="margin:0"><b>${esc(o.n)}</b></p>${L.length?`<div class="tips"><span>혹시 이건가요? 아는 재료로 넣으면 레시피와 더 잘 맞습니다.</span></div><div class="chips">${L.map(e=>chip(false,"newpick",`data-n="${esc(e.id)}" data-x="${esc(e.x)}"`,e.l)).join("")}</div>`:""}
<div class="card"><h3>어떤 재료인가요</h3><div class="chips">${Object.keys(CATS).map(c=>chip(c===o.c,"newc",`data-c="${c}"`,c,catVar(c))).join("")}</div>
<h3>어디에 두나요</h3><div class="chips">${["냉장","냉동","실온"].map(p=>chip(p===o.p,"newp",`data-p="${p}"`,p)).join("")}</div>
${o.p==="냉동"?"":`<div class="row"><span class="grow">먹을 기한<br><span class="note">${o.ds?"직접 고름":"비슷한 재료의 보통 값"}</span></span>${stepper("newd","",o.d,"기한","일")}</div>`}
<h3>세는 법</h3><div class="chips">${chip(!o.u,"newu",'data-u=""',"그램")}${CUSU.map(u=>chip(o.u===u,"newu",`data-u="${u}"`,u)).join("")}</div>
${o.u?`<div class="row"><span class="grow">1${o.u} 무게</span>${stepper("newug","",o.ug,"무게","g")}</div><div class="row"><span class="grow">한 번에 사는 양</span>${stepper("newk","",o.k,"사는 양",o.u)}</div>`:`<div class="row"><span class="grow">한 번에 사는 양</span>${stepper("newg","",o.g,"사는 양","g")}</div>`}</div>
<button class="primary" data-act="newok">${o.ed?"저장":"이대로 넣기"}</button><p class="note">미리 맞춰 둔 값이라 다르지 않으면 그대로 누르시면 됩니다.</p>`}};
const gStepN=(v,d)=>{const s=v>=1000&&(d>0||v>1000)?100:v>=200&&(d>0||v>200)?50:v>=50&&(d>0||v>50)?10:5;return Math.max(5,Math.min(5000,Math.round((v+s*d)/s)*s))};
const SEEKACT={
  seek(){openSheet({t:"seek",sq:""});seekFocus()},seekadd(e){seekPut(e.dataset.n,e.dataset.x)},
  seekdish(e){const n=e.dataset.n,s=SH.s||bestShelf(S.set,"냉장",false)?.id;if(!s)return;const it=newItem(S.set,n,near(),{kind:"dish",shelf:s,por:4});addItem(it);ensurePlan();saveS();openSheet({t:"item",id:it.id});render();toast(`${n} 4인분, ${mdL(it.exp)}까지로 넣었습니다. 분량이 다르면 고쳐 주세요.`)},
  newing(e){const n=e.dataset.n,x=e.dataset.ed&&S.set.cus?.[n],c=x?.c||guessCat(n),D=catDef(c),g=x?.g||D.g,ug=x?.ug||100;SH={t:"newing",n,ed:x?1:0,from:SH,c,p:x?.p||(SH.s&&typeOf(S.set,{shelf:SH.s})==="냉동"?"냉동":D.p),d:x?.d||D.d,ds:x?.ds||0,u:x?.u||"",ug,g,k:Math.max(1,Math.round(g/ug))};drawSheet();$("sheet").scrollTop=0;document.activeElement?.blur?.()},
  newback(){SH=SH.from;drawSheet()},newpick(e){SH=SH.from;seekPut(e.dataset.n,e.dataset.x)},
  newc(e){const D=catDef(SH.c=e.dataset.c);if(!SH.ds){SH.d=D.d;if(SH.p!=="냉동")SH.p=D.p}SH.g=D.g;keepTop()},newp(e){SH.p=e.dataset.p;keepTop()},newu(e){SH.u=e.dataset.u;keepTop()},
  newd(e){const s=SH.d>=60?30:SH.d>=14?7:1;SH.d=Math.max(1,Math.min(720,SH.d+s*e.dataset.d));SH.ds=1;keepTop()},newug(e){SH.ug=gStepN(SH.ug,+e.dataset.d);keepTop()},newk(e){SH.k=Math.max(1,Math.min(50,SH.k+ +e.dataset.d));keepTop()},newg(e){SH.g=gStepN(SH.g,+e.dataset.d);keepTop()},
  newok(){const o=SH,x={c:o.c,p:o.p,d:o.d,g:o.u?o.ug*o.k:o.g};if(o.ds)x.ds=1;if(o.u){x.u=o.u;x.ug=o.ug}S.set.cus={...S.set.cus,[o.n]:x};regCus();setSave();SH=o.from;if(o.ed){ensurePlan();render();drawSheet();return toast(o.n+" 고쳤습니다.")}seekPut(o.n,"")},
  cusdel(e){const n=e.dataset.n,u=S.set.cus,x={...u},r=recs().find(r=>r.my&&r.ing.some(y=>y[0]===n));if(r)return toast(`${r.n} 레시피에 쓰고 있어 지울 수 없습니다.`);if(F.some(i=>i.n===n&&i.kind!=="dish"))return toast("냉장고에 남아 있어 지울 수 없습니다. 다 먹은 뒤 지워 주세요.");delete x[n];S.set.cus=x;regCus();setSave();drawSheet();toast(n+" 지웠습니다.",()=>{S.set.cus=u;regCus();setSave();if(SH)drawSheet()})}
};
