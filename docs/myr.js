// 내 방식으로 고친 레시피. 원래 요리는 그대로 두고 고친 것만 set.myr[요리]에 적어 덮어쓴다
// {ing:[[재료,양,단위]], s:양념, steps:[…], memo, mk:{재료:종류}, rm:[뺀 재료], rp:{원래 재료: 대신 쓰는 재료}, d:고친 날}. 양은 그 요리의 y인분 기준
const myC=new Map();
function mineRec(r){
  const o=S.set.ownr?.[r?.n];if(!o||!r.ing||!Array.isArray(o.ing)||!Array.isArray(o.steps)||!o.ing.length||!o.steps.length)return r;
  const c=myC.get(r.n);if(c&&c.r===r&&c.o===o)return c.m;
  const ing=o.ing.filter(x=>Array.isArray(x)&&typeof x[0]==="string"&&x[0]&&x[1]>=0).map(x=>[x[0].slice(0,20),+x[1]||0,String(x[2]||"g").slice(0,6)]);if(!ing.length)return r;
  const m={...r,src:r.src||r,ing,s:String(o.s??r.s??""),steps:o.steps.map(String).filter(Boolean),memo:String(o.memo||""),mk:o.mk||{},rm:Array.isArray(o.rm)?o.rm:[],rp:o.rp||{},nut:undefined,my:1,sc:o.sc?1:0};if(!m.steps.length)return r;
  myC.set(r.n,{r,o,m});return m;
}
const orgRec=n=>{const x=RC.find(x=>x.status==="ok"&&x.r.n===n)?.r||REC.find(x=>x.n===n);return x?prepRec(x):null};
function putMy(n,o){S.set.ownr={...S.set.ownr,[n]:{...o,d:today()}};myDone()}
function myDone(){gotNames=null;ensurePlan();setSave();if(CK&&$("cookm").open){CK.i=Math.min(CK.i,recOf(CK.n).steps.length-1);if(CK.b)CK.ft=fitOf(S.plan,S.set,F,recs(),today(),CK.b);drawCook()}}
const baseMy=r=>({ing:r.ing.map(x=>[...x]),s:r.s||"",steps:[...r.steps],memo:r.memo||"",mk:{...r.mk},rm:[...(r.rm||[])],rp:{...r.rp},sc:r.my?r.sc:1});

// ───── 고치는 화면 ─────
const rq=(q,u)=>/^(g|ml)$/i.test(u)?Math.round(q):Math.round(q*100)/100;
function openMy(n){
  const r=recOf(n);if(!r?.steps||r.q)return toast("이 음식은 고칠 레시피가 없습니다.");const k=servOf(r)/(r.y||2);
  openSheet({t:"myr",n,sv:r.sv||r.y||2,k,ing:r.ing.map(([m,q,u])=>({n:m,k:r.mk?.[m]||"",q:rq((q||0)*k,u),q0:q||0,u,s0:rq((q||0)*k,u)})),s:r.s||"",steps:[...r.steps],memo:r.memo||"",add:""});
}
const myNm=(r,x)=>x.k?shortN(x.n+"#"+x.k):r.ing.some(y=>y[0]===x.n)?nameIn({...r,mk:{}},x.n).o.replace(/^원래 /,"")||nameIn(r,x.n).s:x.n;
const MYSHEET={myr(){
  const r=recOf(SH.n);
  return `<div class="row"><h2 class="grow">${esc(SH.n)} 고치기</h2><button data-act="close">닫기</button></div><p class="note">저장하면 다음부터 식단, 장보기, 따라하기에 고친 대로 나옵니다. 양은 ${SH.sv}인분 기준입니다.</p>
<div class="card"><h3>재료</h3>${SH.ing.map((x,i)=>`<div class="mye"><b class="grow">${esc(myNm(r,x))}</b><label><input type="text" inputmode="decimal" data-my="q" data-i="${i}" value="${x.q}" aria-label="${esc(x.n)} 양"></label>${CU[x.n]&&!GKIND.test(x.n+"#"+(x.k||kindsOf(r,x.n)?.[0]||""))?`<button class="mini" data-act="myu" data-i="${i}" aria-label="단위 바꾸기">${esc(x.u)}</button>`:`<span class="myu">${esc(x.u)}</span>`}<button class="mini" data-act="mydel" data-i="${i}">빼기</button></div>`).join("")}
${seekBox("my","넣을 재료 찾기 (예: 애호박, ㅇㅎㅂ)")}</div>
<div class="card"><h3>조미료 양</h3><p class="note">바꾸면 아래 순서에 적힌 양도 같이 바뀝니다.</p>${seaRows()}</div>
<div class="card"><h3>순서</h3>${SH.steps.map((s,i)=>`<div class="mys"><div class="row"><b class="grow">${i+1}단계</b><button class="mini" data-act="mysdel" data-i="${i}">지우기</button></div><textarea class="field" rows="${Math.min(7,Math.max(2,Math.ceil(s.length/19)))}" data-my="st" data-i="${i}" aria-label="${i+1}단계" maxlength="400">${esc(s)}</textarea></div>`).join("")}<button data-act="mysadd">단계 더하기</button></div>
<div class="card"><h3>메모</h3><textarea class="field" rows="2" data-my="memo" placeholder="예: 둘째는 소금 빼고 먼저 덜기" aria-label="메모" maxlength="300">${esc(SH.memo)}</textarea></div>
<button class="primary" data-act="myok">저장</button>${r.my?'<button data-act="myorg">원래 레시피로 되돌리기</button>':""}`}};
document.addEventListener("input",e=>{const k=e.target.dataset?.my;if(!k||SH?.t!=="myr")return;const v=e.target.value,i=+e.target.dataset.i;if(k==="q"){const n=qNum(v);SH.ing[i].bad=!(n>=0);if(n>=0)SH.ing[i].q=n}else if(k==="st")SH.steps[i]=v;else SH[k]=v});
const MYACT={
  myedit(e){openMy(e.dataset.n)},
  mydel(e){SH.ing.splice(+e.dataset.i,1);keepTop()},
  myu(e){const x=SH.ing[+e.dataset.i],c=CU[x.n],g=gramOf(x.n,x.q,x.u);if(/^(g|ml)$/i.test(x.u)){x.u=c[0];x.q=Math.round(g/c[1]*100)/100}else{x.u=LIQ.test(x.n)?"ml":"g";x.q=Math.round(g||x.q*c[1])}keepTop()},
  mysdel(e){if(SH.steps.length<2)return toast("순서는 한 단계 이상 있어야 합니다.");SH.steps.splice(+e.dataset.i,1);keepTop()},
  mysadd(){SH.steps.push("");keepTop();[...document.querySelectorAll("[data-my=st]")].pop()?.focus()},
  myok(){
    const o=SH,r=recOf(o.n);if(o.ing.some(x=>x.bad))return toast("양은 숫자로 적어 주세요. 반 개는 0.5입니다.");const I=o.ing.filter(x=>x.q>0||x.q===x.s0),steps=o.steps.map(s=>s.trim()).filter(Boolean);if(!I.length||!steps.length)return toast("재료와 순서가 하나 이상 있어야 합니다.");
    const mk={},ing=I.map(x=>{if(x.k)mk[x.n]=x.k;return [x.n,x.q===x.s0&&x.q0!==undefined&&r.ing.some(y=>y[0]===x.n&&y[2]===x.u)?x.q0:Math.round(x.q/o.k*1000)/1000,x.u]}),org=orgRec(o.n)||r,rm=[...new Set(org.ing.map(x=>x[0]))].filter(n=>!ing.some(x=>x[0]===n)),rp={};for(const n in r.rp||{})if(rm.includes(n)&&ing.some(x=>x[0]===r.rp[n]))rp[n]=r.rp[n];
    const J=x=>JSON.stringify([x.ing,(x.s||"").trim(),x.steps,(x.memo||"").trim(),x.mk||{}]),nx={ing,s:o.s.trim(),steps,memo:o.memo.trim(),mk,rm:rm.filter(n=>!rp[n]),rp};
    if(J(nx)===J(r)){closeSheet();return toast("바뀐 것이 없습니다.")}
    nx.sc=seaSc(r,steps);const u=S.set.ownr;closeSheet();putMy(o.n,nx);toast(o.n+" 고친 대로 저장했습니다.",()=>{S.set.ownr=u||{};myDone()});
  },
  myorg(){const n=SH.n,u=S.set.ownr,x={...u};delete x[n];S.set.ownr=x;closeSheet();myDone();toast("원래 레시피로 되돌렸습니다.",()=>{S.set.ownr=u;myDone()})},
  // 이번에 바꾸거나 뺀 재료를 다음부터도 그대로
  submy(e){const k=e.dataset.b,n=k.slice(11),r=recOf(n),sb=S.plan.sub?.[k]||{},u=keepAll(),o=baseMy(r);o.ing=ingB(S.plan,k,r).map(x=>[...x]);for(const m in sb){delete o.mk[m];if(sb[m])o.rp[m]=sb[m];else o.rm.push(m)}if(!o.ing.length)return;o.rm=[...new Set(o.rm)];delete S.plan.sub[k];putMy(n,o);if(SH)keepTop();toast(`다음부터 ${n}에 이대로 나옵니다.`,()=>{u();if(SH)keepTop();if(CK&&$("cookm").open)drawCook()})},
  mkeep(){SH.keep=!SH.keep;keepTop()}
};
// 만든 뒤 직접 고친 양을 레시피에도 적는다
const keepChip=()=>Object.keys(SH.ex||{}).length&&recOf(SH.r)?.steps&&!recOf(SH.r).q?`<div class="chips">${chip(!!SH.keep,"mkeep","","다음에도 이 양으로 만들기")}</div>`:"";
function keepUsed(o){
  const r=recOf(o.r);if(!o.keep||!r?.ing||!(o.amt>0))return;const m=baseMy(r),y=r.y||2;
  for(const n in o.ex){
    const g=(o.U[n]||0)*y/o.amt,i=m.ing.findIndex(x=>x[0]===n);
    if(i<0){if(g>0){const c=modeOf(haveId(n))==="c"&&CU[n];m.ing.push([n,Math.round(g/(c?c[1]:1)*1000)/1000,c?c[0]:LIQ.test(n)?"ml":"g"])}continue}
    if(!(g>0)){m.ing=m.ing.filter(x=>x[0]!==n);m.rm=[...new Set([...m.rm,n])];continue}
    const u=m.ing[i][2],one=/^(g|ml)$/i.test(u)?1:gramOf(n,1,u);m.ing=m.ing.filter((x,j)=>x[0]!==n||j===i);const x=m.ing.find(x=>x[0]===n);if(one>0)x[1]=Math.round(g/one*1000)/1000;else{x[1]=Math.round(g);x[2]="g"}
  }
  if(m.ing.length)S.set.ownr={...S.set.ownr,[o.r]:{...m,d:today()}};
}
const subKeep=key=>{const s=S.plan?.sub?.[key];return s&&Object.keys(s).length?`<button data-act="submy" data-b="${esc(key)}">다음부터도 이렇게 만들기</button>`:""};
