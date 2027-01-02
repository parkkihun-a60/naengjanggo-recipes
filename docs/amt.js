// 재료 양: 얼마 중에 얼마 썼는지 적기, 메뉴마다 집에 얼마 있는지 보기, 남은 양 목록
// 적는 칸 하나: − [숫자] 단위 +. 숫자를 누르면 바로 쳐 넣는다. q는 "u:양파"(쓴 양) 또는 "h:물건id"(남은 양)
const qed=(q,n,g,label)=>`<div class="qed"><button data-act="qst" data-q="${esc(q)}" data-d="-1" aria-label="${esc(label)} 줄이기">−</button><label><input type="text" inputmode="decimal" data-qi="${esc(q)}" value="${toU(n,g)}" aria-label="${esc(label)}"><span>${unU(n)}</span></label><button data-act="qst" data-q="${esc(q)}" data-d="1" aria-label="${esc(label)} 늘리기">+</button></div>`;
const qStep=(n,g)=>modeOf(n)==="c"?toG(n,Math.max(qMin(n),g/CU[bn(n)][1]>=3?Math.max(1,qMin(n)):qMin(n))):g<50?5:g<200?10:50;
function qNum(t){t=String(t).trim().replace(/^(\d+),(\d{1,2})$/,"$1.$2").replace(/[^\d./반]/g,"");if(t==="반")return .5;const f=t.match(/^(\d+)\/(\d+)$/);if(f)return +f[2]?+f[1]/+f[2]:NaN;return t===""?NaN:+t}
const umBtn=n=>CU[bn(n)]&&!GKIND.test(n)?`<button class="mini" data-act="umode" data-n="${esc(bn(n))}">${modeOf(n)==="c"?(LIQ.test(n)?"ml":"그램")+"으로 관리":CU[bn(n)][0]+" 수로 관리"}</button>`:"";
// 집에 있는 것(아직 안 온 것 빼고). 그 요리에 맞는 종류만
const hvL=(n,r)=>F.filter(i=>i.kind!=="dish"&&i.n===bn(n)&&!(i.from>today())&&(!r||kindOk(i,r))&&i.exp>=today()),hvG=(n,r)=>hvL(n,r).filter(known).reduce((a,i)=>a+i.g,0);
// 집에 있는 것이 한 종류면 그 종류로 센다. 없으면 그 요리가 부르는 종류로
const haveId=(n,r)=>{if(!KIND[n])return n;const K=[...new Set(hvL(n,r).map(ikOf))],k=K.length===1?K[0]:K.length?"":r&&kindsOf(r,n)?.[0]||"";return k?n+"#"+k:n},uid=n=>haveId(n,recOf(SH.r));
// 종류 이름이 곧 재료 이름인 것은 한 번만 적는다: "스파게티면 푸실리"가 아니라 "푸실리"
const ingNm=(r,n)=>{if(!SELFN.test(n))return `<b>${esc(n)}</b>${sortTag(r,n)}`;const x=nameIn(r,n);return `<b>${esc(x.s)}</b>`};
const shN=i=>showN(shelf(S.set,i)?.name||"")||"칸 없음";
// 양만 바꿀 때는 냉장고만 바로 그리고, 나머지 화면은 손을 뗀 뒤에 그린다
let liteT=0;function lite(){renderFridge();clearTimeout(liteT);liteT=setTimeout(render,700)}

// ───── 메뉴를 누르면: 재료마다 쓸 양과 집에 있는 양 ─────
// 이 요리보다 먼저 만들 요리들이 쓸 양
function before(c,key){const o={},A=batches(S.plan,S.set),me=A[key]||{key,c,uses:[]};for(const b of Object.values(A)){if(b.key===key||S.plan.cooked[b.key]||b.c<today()||b.c>c)continue;const z=bOrd(b,me);if(z>0||!z&&b.key>key)continue;const r=recOf(b.r);if(!r?.ing)continue;const u=useOf({...r,ing:ingB(S.plan,b.key,r)},b.amt,S.plan.fit?.[b.key]);for(const n in u)o[n]=(o[n]||0)+u[n]}return o}
// 그 요리에서 부르는 이름. 집에 다른 종류만 있으면 그 이름과 원래 재료를 함께 적는다: 스파게티면(원래 푸실리)
function nameIn(r,n){const K=kindsOf(r,n);if(!K)return {s:n,o:""};const h=homeKind(r,n),k=h||K[0];return {s:shortN(n+"#"+k),o:h&&h!==K[0]&&(n==="버섯"||SELFN.test(n))?shortN(n+"#"+K[0]):""}}
// 없는 재료를 어느 장보기에서 사기로 했는지: "요리|재료" → 날짜. 화면을 한 번 그리는 동안만 기억해 둔다
let buyC=null;
function buyDays(){if(buyC&&buyC.p===S.plan)return buyC.m;const m=new Map();const T=tripList();for(const t of T)if(!t.gap)for(const e of t.s.buy)for(const u of e.us||[])if(u.key&&!u.cut&&!m.has(u.key+"|"+bn(e.name)))m.set(u.key+"|"+bn(e.name),t.from);m.to=T.map(t=>t.to).sort().at(-1)||"";buyC={p:S.plan,m};setTimeout(()=>{buyC=null},0);return m}
// 목록이 아직 없는 먼 날은 그 전에 오는 장보는 날을 적는다
const buyDayOf=(key,n,c)=>{const M=buyDays(),d=M.get(key+"|"+n);if(d||!M.to||c<=M.to||!shopOf(S.set).length)return d||"";const x=boughtOn(S.set,c,today(),batches(S.plan,S.set)[key]?.uses[0]===c+"b"?"b":"");return x>today()?x:""};
const buyTxt=d=>d<=today()?"오늘 장보기":d===addDays(today(),1)?"내일 장보기":md(d)+" 장보기";
function needRows(r,key,amt,c){
  const ft=key?fitOf(S.plan,S.set,F,recs(),today(),key):{},seen={},bf=c?before(c,key):{},sb=key&&S.plan.sub?.[key]||{};
  for(const [n,q,u] of key?ingB(S.plan,key,r):r.ing){const f=ft[n]?ft[n].f||0:1,g=gramOf(n,q||0,u)*amt/(r.y||2)*f,x=seen[n]=seen[n]||{n,g:0,no:ft[n]&&!f,q:0,u};x.g+=g;x.q+=(q||0)*amt/(r.y||2)*f}
  for(const n in sb)if(!sb[n]&&!seen[n]&&r.ing.some(x=>x[0]===n))seen[n]={n,g:0,no:1,q:0,u:"",sub:n};
  return Object.values(seen).map(x=>{
    const L=hvL(x.n,r),kn1=L.filter(known),h=kn1.reduce((a,i)=>a+i.g,0),unk=L.length>kn1.length,way=F.find(i=>i.kind!=="dish"&&i.n===bn(x.n)&&i.from>today()&&kindOk(i,r)),id=haveId(x.n,r),g=x.g?tidyU(id,x.g):0,from=Object.keys(sb).find(n=>sb[n]===x.n);
    let s="ok",t="있음",bd="";
    if(x.no)[s,t]=["plain","빼고 만듦"];else if(!L.length){bd=!way&&key&&!S.plan.cooked[key]&&buyDayOf(key,bn(x.n),c||key.slice(0,10));[s,t]=way?["plain",md(way.from)+"에 옴"]:bd?["plain",buyTxt(bd)]:["bad","없음"]}
    else if(unk)[s,t]=["plain","양 모름"];else if(g&&h<g*.93)[s,t]=["warn",exTxt(id,g-h)+" 모자람"];else if(g&&h-(bf[x.n]||0)<g*.85)[s,t]=["warn","앞 메뉴가 씀"];
    const nm=nameIn(r,x.n);return {...x,id,g,h,L,s,t,unk,bd,nm:nm.s,o:from?nameIn(r,from).s+" 대신":nm.o?"원래 "+nm.o:"",sub:x.sub||from||(x.no&&key?x.n:"")};
  });
}
// ───── 집에 없는 재료: 대신하거나 빼거나 ─────
// 돌려주는 것: {k:"s" 대신|"x" 빼기|"m" 이 요리의 중심이라 빼면 안 됨, to, S:[집에 있는 비슷한 재료]}
function missPick(r,key,n){
  const r0={...r,ing:ingB(S.plan,key,r)},S1=subsOf(n,r0,S.set,[]).filter(t=>hvL(t).length),E=essOf(r).filter(g=>g.includes(n)),star=E.some(g=>!g.some(m=>m!==n&&hvL(m,r).length))||shareOf(r0,n)>=.34,tw=TWIN[n]&&hvL(TWIN[n]).length?TWIN[n]:"";
  if(star)return tw?{k:"s",to:tw,S:[tw]}:{k:"m",S:S1};
  return S1.length&&shareOf(r0,n)>.06?{k:"s",to:S1[0],S:S1}:{k:"x",S:S1};
}
function setMiss(key,n,to){const o=S.plan.sub=S.plan.sub||{},s=o[key]=o[key]||{},p=Object.keys(s).find(q=>s[q]===n);s[p||n]=to}
const missOf=(r,key,amt,c)=>r?.ing&&key&&!S.plan.cooked[key]?needRows(r,key,amt,c).filter(x=>x.s==="bad"||x.bd):[];
const missBtn=(M,key,sm)=>M.length?`<button class="${sm||M.every(x=>x.bd)?"mini":"primary"}" data-act="missall" data-b="${esc(key)}">${M.every(x=>x.bd)?"안 사고 집에 있는 것으로 맞추기":`없는 재료 ${M.length}가지 알아서 맞추기`}</button>`:"";
function missEd(r,key,x){const p=missPick(r,key,x.n);return `<div class="inve">${p.k==="m"?`<span class="note">이 요리의 중심 재료입니다. 사 오거나 다른 메뉴로 바꾸는 편이 낫습니다.</span>`:""}<div class="chips">${p.S.slice(0,3).map(t=>chip(false,"misst",`data-b="${esc(key)}" data-n="${esc(x.n)}" data-t="${esc(t)}"`,(t+(josaRo(t)?"으로":"로"))+" 대신")).join("")}${chip(false,"misst",`data-b="${esc(key)}" data-n="${esc(x.n)}" data-t=""`,"빼고 만들기")}</div></div>`}
// 접힌 줄을 누르면 물건마다 남은 양을 바로 고친다
const stockEd=i=>`<div class="inve"><span class="note">${esc(shN(i))} · ${leftText(i)[0]||"기한 없음"}</span>${known(i)?qed("h:"+i.id,idOf(i),i.g,nmI(i)+" 남은 양"):perOf(i.n)?`<button class="mini" data-act="qknow" data-id="${i.id}">양 적기</button>`:""}<div class="row"><button class="mini" data-act="qeat" data-id="${i.id}">다 먹음</button>${umBtn(idOf(i))}<button class="mini" data-act="item" data-id="${i.id}">자세히</button></div></div>`;
function needBox(r,key,amt,c){
  const SR=seaRowsOf(r,amt);
  if(!r?.ing?.length)return "";const R=needRows(r,key,amt,c),bad=R.filter(x=>x.s==="bad"||x.s==="warn").length,M=key?missOf(r,key,amt,c):[],BD=R.filter(x=>x.bd);
  return `<div class="card need"><div class="row"><h3 class="grow">재료</h3><span class="pill ${bad||SR.ask?"warn":"ok"}">${bad||SR.ask?[bad?"재료 "+bad+"가지":"",SR.ask?"양념 "+SR.ask+"가지":""].filter(Boolean).join(", ")+" 확인":BD.length?`${buyTxt(BD[0].bd)} ${BD.length}가지`:"다 있음"}</span></div>${BD.length?`<p class="note">${esc(BD.map(x=>x.nm).join(", "))}${jo(BD.at(-1).nm,"은","는").slice(-1)} 장보기 목록에 들어 있습니다.</p>`:""}${R.map(x=>`<button class="ner" data-act="neop" data-n="${esc(x.n)}" ${x.L.length||key?`aria-expanded="${SH?.op===x.n}"`:"disabled"}><span class="nen">${esc(x.nm)}${x.o?`<small>${esc(x.o)}</small>`:""}</span><span class="neq">${x.no?"":`<b>${x.g&&!(x.q&&!/^(?:g|ml)$/.test(x.u)&&Math.abs(x.g/(gramOf(x.n,x.q,x.u)||x.g)-1)>.15)?exTxt(x.id,x.g):x.q?fmtQty(x.q,x.u):"적당히"}</b>${x.g||x.q?" 필요":""}`}<small>${x.L.length?`집에 ${x.unk?"있음":exTxt(x.id,x.h)}`:"집에 없음"}</small></span><span class="pill ${x.s}">${x.t}</span></button>${SH?.op===x.n?(x.sub?`<div class="inve"><button class="mini" data-act="missno" data-b="${esc(key)}" data-n="${esc(x.sub)}">${esc(nameIn(r,x.sub).s)} 다시 넣기</button></div>`:"")+((x.s==="bad"||x.bd)&&key?missEd(r,key,x):x.L.map(stockEd).join("")):""}`).join("")}${SR.h}${missBtn(M,key)}${key?subKeep(key):""}</div>`;
}
// 따라하기: 빼거나 바꾼 재료를 단계마다 알려 준다
function stepMiss(r,key,ft,i){
  const s=r.steps[i],sb=S.plan?.sub?.[key]||{},o=[];
  for(const n of new Set(r.ing.map(x=>x[0]))){if(!reOf(n).test(s))continue;const nm=nameIn(r,n);
    if(sb[n])o.push(`${nm.s} 대신 ${sb[n]}`);else if(sb[n]===""||ft?.[n]&&!ft[n].f)o.push(ft?.[n]?.sw?`${nm.s} 대신 ${ft[n].sw}`:`\u0001${nm.s}`);else if(nm.o)o.push(`${nm.o} 대신 집에 있는 ${nm.s}`)}
  for(const n of r.rm||[])if(reOf(n).test(s))o.push("\u0001"+nameIn({...r,mk:{}},n).s);for(const n in r.rp||{})if(reOf(n).test(s))o.push(`${nameIn({...r,mk:{}},n).s} 대신 ${r.rp[n]}`);
  const X=o.filter(x=>x[0]==="\u0001").map(x=>x.slice(1));return [...o.filter(x=>x[0]!=="\u0001"),...(X.length?[jo(X.join(", "),"은","는")+" 빼고 하세요"+(!stepIng(r,r.ing,i,1).some(([n])=>!X.includes(nameIn(r,n).s))&&X.some(w=>s.split(/[.] /)[0].includes(w))?". 다른 할 일이 없으면 다음으로 넘어가세요":"")]:[])].map(esc);
}
// 식단 화면에 한 줄로
function needLine(b){const r=recOf(b.r);if(!r?.ing)return "";const R=needRows(r,b.key,b.amt,b.c),m=R.filter(x=>x.s==="bad"||/모자람/.test(x.t));const w=R.filter(x=>x.bd);return (m.length?`<p class="tnote">${m.map(x=>esc(x.nm)+" "+x.t).join(", ")}</p>`:"")+(w.length?`<p class="tnote">${buyTxt(w[0].bd)}: ${w.map(x=>esc(x.nm)).join(", ")}</p>`:"")}

// ───── 만들었어요: 얼마 중에 얼마 썼나 ─────
const usedHv=n=>hvG(n,SH.ex?.[n]===2?undefined:recOf(SH.r))+(SH.edit?SH.U0[n]||0:0);
// 만든 양에 맞춰 쓸 양을 다시 잡는다. 직접 고친 재료는 그대로 둔다
// 처음에 채워 두는 쓴 양. 부스러기만 남을 때는 다 쓴 것으로 채운다. 그 뒤로는 적힌 숫자 그대로 뺀다
const defU=(n,g,r)=>{const h=hvG(n,r),u=tidyU(haveId(n,r),g);return !h?u:h-u<=Math.max(3,Math.min(h*.07,CU[bn(n)]?CU[bn(n)][1]*.3:30))?h:u};
function scaleU(o){
  const r=recOf(o.r);if(!r?.ing)return;const ing=o.c?ingB(S.plan,o.c+"|"+o.r,r):r.ing,U=useOf({...r,ing},o.amt,o.ft||{});
  for(const n in U)if(!o.ex[n])o.U[n]=defU(n,U[n],r);
}
function usedRow(n){
  const id=uid(n),h=usedHv(n),u=Math.min(SH.U[n]||0,h),l=h-u,one=SH.op===n;
  return `<div class="urow"><div class="row"><span class="grow"><b>${esc(nameIn(recOf(SH.r)||{n:SH.r,ing:[]},n).s)}</b> <span class="ulab">${exTxt(id,h)} 중</span></span><button class="mini" data-act="uall" data-n="${esc(n)}" ${l>.5?"":"disabled"}>다 씀</button><button class="mini" data-act="unone" data-n="${esc(n)}" ${u?"":"disabled"}>안 씀</button></div><div class="row">${qed("u:"+n,id,u,n+" 쓴 양")}<span class="uleft ${l>.5?"":"zero"}">${l>.5?exTxt(id,l)+" 남음":"남는 것 없음"}</span></div></div>`;
}
function usedBox(){
  const r=recOf(SH.r),K=Object.keys(SH.U).filter(n=>usedHv(n)>0),un=SH.edit?[]:SH.has.filter(n=>!K.includes(n)&&hvL(n,r).some(i=>!known(i))),more=[...new Set(F.filter(i=>known(i)&&i.exp>=today()&&!(i.from>today())&&!isX(i)).map(i=>i.n))].filter(n=>!K.includes(n)).sort();
  return `<div class="card"><h3>쓴 재료</h3><p class="note">숫자를 누르면 직접 적을 수 있습니다.</p>${K.map(usedRow).join("")||'<p class="note">집에 적어 둔 재료 가운데 이 요리에 쓰는 것이 없습니다.</p>'}
${un.length?`<div class="opt"><b>양을 적지 않은 재료</b>${un.map(n=>`<div class="row"><span class="grow">${esc(showN(n))}</span>${chip(SH.used.includes(n),"used",`data-n="${esc(n)}"`,"다 씀")}${perOf(n)?`<button class="mini" data-act="uknow" data-n="${esc(n)}">양 적기</button>`:""}</div>`).join("")}</div>`:""}
${keepChip()}<button data-act="umore" aria-expanded="${!!SH.more}">${SH.more?"닫기":"다른 재료도 썼어요"}</button>${SH.more?`<div class="chips">${more.map(n=>chip(false,"uadd",`data-n="${esc(n)}"`,`${esc(showN(n))} ${exTxt(haveId(n),hvG(n))}`)).join("")||'<span class="note">더할 재료가 없습니다.</span>'}</div>`:""}</div>`;
}
// 쓴 만큼 줄인다. 무엇이 얼마나 줄었는지 적어 두어 나중에 고칠 수 있게 한다
function takeUsed(o){
  const r=recOf(o.r),log={amt:o.amt,d:today(),U:{},gone:[]},key=o.c+"|"+o.r;
  for(const n in o.U||{}){
    if(o.used.includes(n)||!(o.U[n]>0))continue;const ex=o.ex?.[n],L=ex?drawG(ex===2?F.filter(i=>i.n===n):F.filter(i=>i.n===n&&kindOk(i,r)),S.set,n,o.U[n],.5):drawK(F,r,key,n,o.U[n],Math.min(5,CU[n]?CU[n][1]*.4:5));
    for(const [it,l] of L){(log.I=log.I||[]).push([it.id,it.g-l,plain(it)]);log.U[n]=(log.U[n]||0)+it.g-l;if(l){it.g=l;usedCut(it,l,today());saveI(it)}else{log.gone.push(plain(it));rmItem(it)}}
  }
  if(o.c&&Object.keys(log.U).length){const G=S.plan.ulog=S.plan.ulog||{};for(const k in G)if(G[k].d<addDays(today(),-7))delete G[k];G[key]=log}
}
// 저장한 뒤 쓴 양 고치기: 달라진 만큼만 더 빼거나 돌려놓는다
function fixUsed(o){
  const G=S.plan.ulog?.[o.edit];if(!G)return;delete G.I;const r=recOf(o.r);
  for(const n of new Set([...Object.keys(o.U0),...Object.keys(o.U)])){
    const a=o.U0[n]||0,b=Math.min(o.U[n]||0,hvG(n)+a),d=b-a;if(Math.abs(d)<.5)continue;
    if(d>0)for(const [it,l] of drawG(F.filter(i=>i.n===n),S.set,n,d,.5)){if(l){it.g=l;saveI(it)}else{G.gone.push(plain(it));rmItem(it)}}
    else{const it=hvL(n,r).filter(known).sort((x,y)=>(isFrz(x)-isFrz(y))||(x.exp<y.exp?-1:1))[0];
      if(it){it.g=Math.round(it.g-d);if(it.g>(it.g0||0))it.g0=it.g;saveI(it)}else{const x=G.gone.find(i=>i.n===n);if(x)G.gone=G.gone.filter(i=>i!==x);addItem(x?{...x,g:Math.round(-d)}:newItem(S.set,n,today(),{g:Math.round(-d)}))}}
    if(b)G.U[n]=b;else delete G.U[n];
  }
}
const ulogBox=key=>{const G=S.plan.ulog?.[key];return G?`<div class="card"><div class="row"><h3 class="grow">쓴 재료</h3><button data-act="uedit" data-b="${esc(key)}">쓴 양 고치기</button></div><p style="margin:0">${Object.keys(G.U).map(n=>`${esc(showN(n))} <b>${exTxt(haveId(n),G.U[n])}</b>`).join(", ")||"없음"}</p></div>`:""};

// ───── 남은 양 목록 ─────
const INVO=["고기","해산물","채소","달걀·유제품","두부·콩","과일","가공·반찬","곡류·면"],invO=k=>(INVO.indexOf(k)+9)%9||(INVO.indexOf(k)===0?0:9);
let invQ="",invE="";
const fvTabs=()=>`<div class="chips fvt">${chip(S.set.fv!=="shape","fview",'data-v="list"',"남은 양 목록")}${chip(S.set.fv==="shape","fview",'data-v="shape"',"냉장고 모양")}</div>`;
function invRows(){
  const q=invQ.trim(),A=F.filter(i=>!isX(i)&&fkOK(i)&&(!q||nmI(i).includes(q)||i.n.includes(q))),D=A.filter(i=>i.kind==="dish"),C={};for(const i of A)if(i.kind!=="dish")(C[i.c]=C[i.c]||[]).push(i);
  const G=[...(D.length?[["만든 음식",D.sort((a,b)=>a.exp<b.exp?-1:1)]]:[]),...Object.keys(C).sort((a,b)=>invO(a)-invO(b)).map(k=>[k,C[k].sort((a,b)=>a.exp<b.exp?-1:1)])];
  const X=F.filter(i=>isX(i)&&fkOK(i)&&(!q||nmI(i).includes(q)));
  return G.map(([k,L])=>`<h3 class="invh">${esc(k)} <small>${L.length}</small></h3><div class="card invc${k==="만든 음식"?" invd":""}">${L.map(i=>{const [t,c]=leftText(i),dish=i.kind==="dish";return `<button class="inv" data-act="${dish?"item":"invop"}" data-id="${i.id}" ${dish?"":`aria-expanded="${invE===i.id}"`} style="--c:var(--${catVar(i.c)})">${dish?IcPot:`<i class="dot"></i>`}<span class="invn">${esc(nmI(i))}<small class="${c}">${esc(shN(i))}${i.from>today()?` · ${md(i.from)}에 옴`:t?" · "+t:""}</small></span><b>${dish?i.por+"인분":known(i)?(i.ga?"약 ":"")+exTxt(idOf(i),i.g):perOf(i.n)?'<span class="note">양 적기</span>':""}</b></button>${invE===i.id&&!dish?stockEd(i):""}`}).join("")}</div>`).join("")+(X.length?`<h3 class="invh">양념·음료·간식 <small>${X.length}</small></h3><div class="card"><div class="things">${X.map(thing).join("")}</div></div>`:"")||`<p class="note">${q?"그런 재료가 없습니다.":"아직 넣은 재료가 없습니다."}</p>`;
}
const invList=()=>`<input class="field" id="inv-q" type="search" placeholder="재료 찾기" value="${esc(invQ)}" aria-label="재료 찾기"><div id="inv-l">${invRows()}</div>`;

// 숫자를 바꾼다. 쓴 양은 있던 양까지, 남은 양이 0이면 다 먹은 것
function qSet(q,g){
  const k=q[0],id=q.slice(2);
  if(k==="u"){const h=usedHv(id);if(g>h+.5)toast(`있던 양이 ${exTxt(uid(id),h)}이라 거기까지만 적었습니다. 더 있었다면 냉장고에서 남은 양을 먼저 고치세요.`);SH.U[id]=Math.max(0,Math.min(h,g));SH.ex[id]=SH.ex[id]||1;keepTop();return}
  const it=F.find(x=>x.id===id);if(!it)return;if(g<=0)return A.qeat({dataset:{id}});
  const less=it.g>g+5;if(less)outLater(it.n);
  it.g=Math.round(g);if(!it.g0||it.g>it.g0||it.ga)it.g0=it.g;delete it.ga;saveI(it);qShow();
}
const qShow=()=>{lite();if(SH)keepTop()};
const qNow=q=>q[0]==="u"?Math.min(SH.U[q.slice(2)]||0,usedHv(q.slice(2))):F.find(x=>x.id===q.slice(2))?.g||0,qName=q=>q[0]==="u"?uid(q.slice(2)):(i=>i&&idOf(i))(F.find(x=>x.id===q.slice(2)));
document.addEventListener("change",e=>{const q=e.target.dataset?.qi;if(!q)return;const n=qName(q),v=qNum(e.target.value);if(!n)return;if(!(v>=0)){e.target.value=toU(n,qNow(q));return toast("숫자로 적어 주세요. 반 개는 0.5입니다.")}qSet(q,toG(n,v))});
document.addEventListener("focusin",e=>{if(e.target.dataset?.qi)setTimeout(()=>e.target.select?.(),0)});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.dataset?.qi)e.target.blur()});
document.addEventListener("input",e=>{if(e.target.id==="inv-q"){invQ=e.target.value;$("inv-l").innerHTML=invRows()}});
function missDone(undo,say){if(SH)SH.op="";ensurePlan();setSave();if(SH)keepTop();if(CK&&$("cookm").open){CK.ft=CK.b?fitOf(S.plan,S.set,F,recs(),today(),CK.b):{};drawCook()}if(say)toast(say,undo&&(()=>{undo();if(SH)keepTop();if(CK&&$("cookm").open)drawCook()}))}
const AMTACT={
  misst(e){const u=keepAll(),{b,n,t}=e.dataset;setMiss(b,n,t);missDone(u,t?`${nameIn(recOf(b.slice(11)),n).s} 대신 ${jo(t,"을","를")} 씁니다.`:`${jo(nameIn(recOf(b.slice(11)),n).s,"은","는")} 빼고 만듭니다.`)},
  missno(e){const s=S.plan.sub?.[e.dataset.b];if(s)delete s[e.dataset.n];const f=S.plan.fit=S.plan.fit||{},b=f[e.dataset.b]=f[e.dataset.b]||{};if(!b[e.dataset.n])b[e.dataset.n]=1;missDone()},
  missall(e){const u=keepAll(),k=e.dataset.b,b=batches(S.plan,S.set)[k],r=recOf(k.slice(11)),x=[],z=[],m=[];for(const y of missOf(r,k,b?.amt||people1(),k.slice(0,10))){const nm=y.nm,p=missPick(r,k,y.n);if(p.k==="m"){m.push(nm);continue}setMiss(k,y.n,p.k==="s"?p.to:"");p.k==="s"?x.push(`${nm} 대신 ${p.to}`):z.push(nm)}
    missDone(x.length||z.length?u:null,[x.length?jo(x.join(", "),"을","를")+" 씁니다.":"",z.length?jo(z.join(", "),"은","는")+" 빼고 만듭니다.":"",m.length?`${jo(m.join(", "),"은","는")} 이 요리의 중심이라 그대로 두었습니다. 사 오거나 다른 메뉴로 바꾸세요.`:""].filter(Boolean).join(" "))},
  qst(e){const q=e.dataset.q,n=qName(q);if(!n)return;const g=qNow(q),d=+e.dataset.d,s=qStep(n,d<0?g-1:g),k=g/s,r=d>0?Math.floor(k+1.001):Math.ceil(k-1.001);qSet(q,Math.max(0,r*s))},
  uall(e){const n=e.dataset.n;SH.U[n]=usedHv(n);SH.ex[n]=SH.ex[n]||1;keepTop()},
  unone(e){const n=e.dataset.n;SH.U[n]=0;SH.ex[n]=SH.ex[n]||1;keepTop()},
  uknow(e){const n=e.dataset.n,r=recOf(SH.r);for(const i of hvL(n,r))if(!known(i)){i.g=i.g0=perOf(n);i.ga=1;saveI(i)}SH.used=SH.used.filter(x=>x!==n);const u=useOf({...r,ing:SH.c?ingB(S.plan,SH.c+"|"+SH.r,r):r.ing},SH.amt,SH.ft||{})[n];SH.U[n]=u?defU(n,u,r):0;lite();keepTop();toast(`${jo(n,"을","를")} ${exTxt(haveId(n,r),hvG(n,r))}로 어림했습니다. 실제와 다르면 냉장고에서 고치세요.`)},
  umore(){SH.more=!SH.more;keepTop()},
  uadd(e){const n=e.dataset.n;SH.U[n]=Math.min(hvG(n),tidyU(n,(modeOf(n)==="c"?CU[bn(n)][1]:100)));SH.ex[n]=2;SH.more=false;keepTop()},
  mamt(e){const a=Math.max(.5,Math.min(40,SH.amt+.5*e.dataset.d)),d=a-SH.amt;SH.amt=a;SH.fr=Math.max(0,SH.fr+d);scaleU(SH);keepTop()},
  umode(e){const n=e.dataset.n,m=modeOf(n)==="c"?"g":"c";S.set.um={...S.set.um,[n]:m};UMODE=S.set.um;saveS();lite();if(SH)keepTop();toast(`${jo(n,"은","는")} 이제 ${m==="c"?CU[n][0]+" 수로":"무게로"} 관리합니다.`)},
  uedit(e){const k=e.dataset.b,G=S.plan.ulog?.[k];if(!G)return;openSheet({t:"made",edit:k,c:k.slice(0,10),r:k.slice(11),amt:G.amt,U:{...G.U},U0:{...G.U},ex:{},has:[],used:[]})},
  ueditok(){const o=SH;fixUsed(o);keepUsed(o);closeSheet();ensurePlan();const t=outFit(Object.keys(o.U));setSave();toast(`쓴 양을 고쳤습니다. ${/바꿨|그대로 두/.test(t)?t:""}`.trim())},
  neop(e){const n=e.dataset.n;SH.op=SH.op===n?"":n;keepTop()},
  qeat(e){const it=F.find(x=>x.id===e.dataset.id);if(!it)return;if(SH?.t==="item")return A.eat();usedUp(it)},
  qknow(e){const it=F.find(x=>x.id===e.dataset.id);it.g=it.g0=perOf(it.n);it.ga=1;saveI(it);qShow()},
  invop(e){invE=invE===e.dataset.id?"":e.dataset.id;$("inv-l").innerHTML=invRows()},
  fview(e){S.set.fv=e.dataset.v;saveS();renderFridge()},
  fkind(e){fKind=e.dataset.v;renderFridge();if(SH?.t==="comp")drawSheet()},
  bopen(e){const b=batches(S.plan,S.set)[e.dataset.b];if(!b)return;const k=b.uses[0],i=S.plan.meals[k].d.findIndex(x=>isDish(x)&&bk(x)===b.key);openSheet({t:"dish",k,i})}
};
