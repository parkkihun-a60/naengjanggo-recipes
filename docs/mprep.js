// 한 번에 준비하기(밀프렙): 오늘 만들 요리를 겹치는 일끼리 묶어 순서를 잡고, 며칠 안에 할 요리는 재료 팩으로 미리 싸 둔다
// 방식은 밀프렙 채널들에서 배웠다: 고기는 재워서 납작하게, 국은 물 없이 재료만, 채소는 썰어서 통에, 담을 때 이름과 날짜
const HEAT1=/볶|굽|구워|구운|끓|삶|찐다|찌고|쪄|튀|부친|부쳐|지진|지져|데치|데쳐|익히|익힌다|달군|달구|팬|냄비|오븐|밥솥|전자레인지|에어프라이어|불에|중불|약불|강불/;
const MARI=/재우|재운|재워|버무|주무르|주물|양념에 .{0,8}(?:넣|섞)/,NOMARI=/스테이크|돈가스|커틀릿|수육|보쌈|튀김|장조림|육전|동그랑땡|함박|패티|완자|로스트|샤브|쌈$|덮밥$|국수$|파스타|강정|꼬치|타코|샌드위치|버거|찜|강된장/,NOPRE=/데치|데친|데쳐|전분|밀가루|빵가루|튀김가루|꼬치|당면|찬물에|소금과 설탕을 푼|갈아 놓은|포 뜬/;
const NOZKIT=new Set(["감자","두부","순두부","달걀","콩나물","숙주","상추","오이","깻잎","당면","국수","떡국떡","떡볶이떡","우동면","칼국수면","라면","만두","어묵","햄","치즈","우유","생크림","쑥갓","미나리","부추"]);   // 얼리면 식감이 나빠지거나 그날 넣는 것
const isSoupR=r=>/^S/.test(r.ro||"")||/국$|탕$|찌개|전골|찌개밥$/.test(r.n);
const heatAt=r=>{const i=(r.steps||[]).findIndex(s=>HEAT1.test(s.replace(/전자레인지에 \d+초/g,"")));return i<0?r.steps.length:i};
// 썰어 둔 채소가 냉장에서 버티는 날. 재료 표에 있는 값만 쓴다
const cutDays=n=>{const s=knowOf(n)?.st.find(x=>/^(?:썬|찢은|손질한|다듬은|깐) 것$/.test(x[0]));return s?s[1]:0};
const mpHome=(n,c)=>F.filter(i=>i.kind!=="dish"&&i.n===n&&!i.from&&(i.g===undefined||i.g>0)&&i.exp>=today());
// 식단이나 냉장고가 그대로면 다시 셈하지 않는다. 화면을 그릴 때마다 부르기 때문이다
let mpM={s:"",m:new Map()};
function mpMemo(k,f){const s=JSON.stringify([today(),S.plan?.meals,S.plan?.cooked,S.plan?.fit,S.plan?.sub,S.set.cook,S.set.cut,S.set.life,S.set.lv,S.set.wd,S.set.we,S.set.people?.length,RC.length])+F.map(i=>i.id+(i.g??"")+i.exp+i.shelf+(i.kd||"")).join();if(s!==mpM.s)mpM={s,m:new Map()};const m=mpM.m;if(!m.has(k))m.set(k,f());return m.get(k)}
function skipOf(key){   // 포장에 맞추느라 빼기로 한 재료
  const L=S.plan.fit?.[key]||{},o=new Set(),T=mpMemo("fit",()=>packFit(S.plan,S.set,F,recs(),today()));
  for(const t in T)for(const e of Object.values(T[t]))if(e.skip&&e.B.some(b=>b.key===key))o.add(e.n);for(const n in L)L[n]?o.delete(n):o.add(n);return o}
const ingP=b=>{const s=skipOf(b.key);return ingB(S.plan,b.key,recOf(b.r)).filter(([n])=>!s.has(n))};
const pkOf=n=>{const p=S.plan.pk?.[n];return p&&(p.z?diff(today(),p.d)<=60:today()<=p.u)?p:null};
// 이 요리를 d에 미리 싸 둘 수 있나. M 재운 고기, K 국 재료, V 썬 채소
function packPlan(b,d){
  const r=recOf(b.r);if(!r?.steps||r.q||S.plan.cooked[b.key])return null;const g=diff(b.c,d);if(g<1||g>6)return null;
  const I=ingP(b),soup=isSoupR(r),meat=I.filter(([n])=>ING[n]?.[0]==="고기"),hm=meat.filter(([n])=>mpHome(n).length),h=heatAt(r),pre=r.steps.slice(0,h);
  const iced=n=>{const L=mpHome(n);return L.length&&L.every(i=>typeOf(S.set,i)==="냉동")},L=prepList(r,I);
  const mari=!soup&&hm.length&&!I.some(([n])=>ING[n]?.[0]==="해산물")&&hm.length===meat.length&&!NOMARI.test(r.n)&&!NOPRE.test(pre.join(" "))&&!hm.some(([n])=>iced(n))&&(pre.some(s=>MARI.test(s)&&/고기|불고기|앞다리|목살|닭|양념|재우|재운|재워/.test(s))||/불고기|제육|불백|주물럭|갈비|닭갈비|데리야/.test(r.n)&&pre.some(s=>/섞/.test(s)&&/큰술/.test(s)));
  const veg=L.filter(x=>!x.meat&&mpHome(x.n).length&&!iced(x.n));
  if(mari){const lim=hm.some(([n])=>/닭|오리|다짐/.test(n))?1:2,z=g>lim||hm.some(([n])=>mpHome(n).every(i=>i.exp<b.c));
    const cutS=s=>/썰|썬다|썰고|채 ?썬|자른다/.test(s)&&!MARI.test(s)&&!/고기|닭|등심|목살/.test(s),vs=pre.some(cutS),okV=vs&&L.filter(x=>!x.meat).every(x=>cutDays(x.n)>=g),mix=pre.some(s=>MARI.test(s));
    const say=[...(okV?pre:pre.filter(s=>!cutS(s))),...(mix?[]:[`${hm.map(x=>x[0]).join(", ")}에 섞은 양념을 넣어 고루 버무린다.`]),...(vs?[okV?"썬 채소는 고기와 섞지 말고 따로 통에 담아 냉장한다.":"채소는 그날 썬다."]:[])];
    return {t:"M",z,b,r,g,say,meat:hm.map(x=>x[0]),put:hm.map(x=>x[0]),ice:z?hm.map(x=>x[0]):[],keep:lim,pre,h,later:[],h0:vs&&!okV?0:h,save:8+(okV?Math.min(8,L.filter(x=>!x.meat).length*2):0)}}
  if(soup){
    const A=veg.filter(x=>!NOZKIT.has(x.n)),fr=A.length&&A.every(x=>cutDays(x.n)>=g)&&!(hm.length&&g>1),z=!fr,put=A.filter(x=>fr||FRZ[x.n]),mt=hm.filter(([n])=>!iced(n)&&(z||g<=1)).map(x=>x[0]);
    if(put.length+mt.length<2)return null;const all=[...put.map(x=>x.n),...mt],later=I.map(x=>x[0]).filter(n=>!all.includes(n));
    return {t:"K",z,b,r,g,veg:put,meat:mt,put:all,ice:z?all.filter(n=>FRZ[n]):[],keep:g,pre,h,later,save:Math.min(12,put.length*2+(mt.length?2:0))}}
  const A=veg.filter(x=>cutDays(x.n)>=g&&x.c&&!/통째|생으로/.test(x.c));if(A.length<2)return null;
  return {t:"V",z:false,b,r,g,veg:A,meat:[],put:A.map(x=>x.n),ice:[],keep:Math.min(...A.map(x=>cutDays(x.n))),pre,h,later:[],save:Math.min(10,A.length*2)};
}
const PKN={M:"재운 고기 팩",K:"국 재료 팩",V:"썬 채소 통"};
const round5=x=>Math.max(5,Math.round(x/5)*5);
const packMin=(r,save)=>{const t=lvTime(r,lvNow());return Math.min(t,round5(Math.max(10,t*.5,t-save)))};
const packsFor=d=>mpMemo("p"+d,()=>packs0(d));
function packs0(d){
  const L=[];for(let i=1;i<=6;i++){const c=addDays(d,i);for(const b of cooksOn(S.plan,S.set,c)){if(L.some(x=>x.r.n===b.r))continue;const p=packPlan(b,d);if(p&&lvTime(b.r&&recOf(b.r),lvNow())-packMin(p.r,p.save)>=5&&(p.t==="M"||dayType(c)==="wd"))L.push(p)}}
  return L.sort((a,b)=>"MKV".indexOf(a.t)-"MKV".indexOf(b.t)||a.g-b.g).slice(0,4);
}
// 순서에 적힌 가장 긴 '올려 두는' 시간
function holdOf(r){
  let best={m:0,s:""};for(const s of r.steps||[]){if(/재우|재운|재워|불린|불려|절여|절인|식힌/.test(s)&&!/끓|굽|찐|삶|졸/.test(s))continue;if(!/끓|삶|졸|찌|찐|굽|구워|익|밥솥|오븐|고아|뜸/.test(s))continue;
    const h=s.match(/(\d+(?:\.\d+)?)시간/),m=Math.max(0,...[...s.matchAll(/(\d+)(?:~(\d+))?분/g)].map(x=>+(x[2]||x[1]))),t=(h?+h[1]*60:0)+(h?0:m);if(t>best.m)best={m:t,s}}
  return best;
}
// 오늘 할 일을 다섯 묶음으로
function mpPlan(d){
  const all=cooksOn(S.plan,S.set,d).filter(b=>recOf(b.r)),left=all.filter(b=>!S.plan.cooked[b.key]),X=left.map(b=>{const r=recOf(b.r),h=holdOf(r),t=lvTime(r,lvNow(d)),long=h.m>=25;return {b,r,h:long?h:null,t,a:long?Math.max(8,t-h.m):t}}).sort((x,y)=>(y.h?.m||0)-(x.h?.m||0)||heatOf(x.r)-heatOf(y.r)||y.t-x.t);
  const P=packsFor(d),V={};
  const add=(n,q,u,who,c,k,w)=>{const o=V[n]=V[n]||{n,w,L:[]};o.L.push({who,c,k,q,u})};
  for(const x of X)for(const v of prepList(x.r,ingP(x.b)))if(!v.meat)add(v.n,v.q*x.b.amt/(x.r.y||2),v.u,x.r.n,v.c,v.k,v.w);
  for(const p of P)if(p.t!=="M")for(const v of p.veg)add(v.n,v.q*p.b.amt/(p.r.y||2),v.u,p.r.n,v.c,v.k,v.w);
  const veg=Object.values(V).sort((a,b)=>(VEGO.includes(a.n)?VEGO.indexOf(a.n):50)-(VEGO.includes(b.n)?VEGO.indexOf(b.n):50));
  const one=X.reduce((s,x)=>s+x.t,0),hold=Math.max(0,...X.map(x=>x.h?.m||0)),act=X.reduce((s,x)=>s+x.a,0)-Math.max(0,X.length-1)*3,min=X.length?round5(Math.max(hold+8,act)+(X.length>1?5:0)):0,pmin=P.length?round5(P.reduce((s,p)=>s+(p.t==="M"?7:5),0)):0;
  return {all,left,X,P,veg,one:round5(one),min,pmin};
}
const mpCk=d=>{const m=S.plan.mp;if(!m||m.d!==d)S.plan.mp={d,ck:{}};return S.plan.mp.ck};
const mpBox=(d,id,html)=>`<label class="mpk"><input type="checkbox" data-act="mpck" data-d="${d}" data-id="${esc(id)}" ${S.plan.mp?.d===d&&S.plan.mp.ck[id]?"checked":""}><span>${html}</span></label>`;
const mpDay=x=>x===today()?"오늘":x===addDays(today(),1)?"내일":W[dow(x)]+"요일";
const pkWhen=p=>p.z?p.t==="M"||p.mt?`냉동 · ${mpDay(addDays(p.c,-1))} 밤 고기를 냉장실로`:"냉동 · 언 채로 씀":`냉장 · ${md(p.u)}까지`;
function packCard(p,d){
  const n=p.r.n,done=pkOf(n),k=p.b.amt/servOf(p.r),f=p.b.amt/(p.r.y||2),I=ingP(p.b),q=m=>I.filter(x=>x[0]===m).map(x=>x[1]>0?" "+fmtQty(x[1]*f,x[2]):"")[0]||"";
  const how=p.t==="M"?[...p.say.map(s=>esc(scaleStep(s,k,p.r.sv))),p.z?"지퍼백에 담아 공기를 빼고 납작하게 눌러 얼립니다. 얇을수록 빨리 얼고 빨리 녹습니다.":"통에 담아 냉장실 맨 아래 칸에 둡니다."]
    :p.t==="K"?[`썰어서 ${p.z?"한 봉지에 납작하게 담아 얼릴 것":"한 통에 담아 냉장할 것"}: ${p.put.map(m=>esc(m)+q(m)).join(", ")}. 물은 넣지 않습니다.${p.meat.length?" 고기는 작은 봉지에 따로 담아 같이 넣습니다.":""}`,...(p.later.length?[`그날 넣을 것: ${p.later.map(esc).join(", ")}`]:[])]
    :[`${p.veg.map(v=>`${esc(v.n)}${q(v.n)} ${esc(v.c)}`).join(", ")}. 물기를 닦아 통에 담습니다.`];
  const day=p.t==="M"?`${p.z?"전날 밤 냉장실로 옮겨 두고, ":""}그날은 굽거나 볶기만`:p.t==="K"?`${p.z?p.meat.length?"고기 봉지는 전날 밤 냉장실로 옮기고, 그날은 채소를 언 채로 ":"그날은 언 채로 ":"그날은 "}넣어 끓이기만`:"그날은 썰지 않고 바로 조리";
  return `<div class="batch"><div class="row"><b class="grow">${esc(n)}</b><span class="pill ${p.z?"ice":"plain"}">${PKN[p.t]}</span></div>
<p class="note">${mpDay(p.b.c)}(${md(p.b.c)})에 먹을 것 · ${day} <b>${packMin(p.r,p.save)}분</b> <small>(원래 ${lvTime(p.r,lvNow())}분)</small></p>
<ul class="mpu">${how.map(s=>`<li>${s}</li>`).join("")}</ul>${done?`<div class="row"><span class="pill ok">싸 두었음</span><span class="note grow">${pkWhen(done)}</span><button class="mini" data-act="pkoff" data-n="${esc(n)}">되돌리기</button></div>`:d<=today()?`<button data-act="pkon" data-k="${esc(p.b.key)}">싸 두었어요</button>`:""}</div>`;
}
// 나눠 담을 통마다 붙일 이름표
function boxList(X,d){
  const L=[];for(const {b,r} of X)for(const u of whyAmt(S.plan,S.set,b)){if(DAY(u.k)<=d&&u.st==="fresh")continue;const l=dishLife(r,S.set),z=u.st==="freeze";L.push({id:b.key+u.k,n:r.n,k:u.k,w:u.w,z,e:addDays(d,z?l.z:l.f),rh:reheat(r.rh,S.set)})}
  return L.sort((a,b)=>a.k<b.k?-1:1);
}
const MPV=[["고기 70끼 손질해 얼리기","FWjJsXpyhwQ"],["국 재료 팩과 찌개 큐브","AiYKguUzdng"],["하루 한 가지씩 쌓는 4일 밀프렙","3BH4IRqCgfY"],["밥솥 하나로 얼리는 밥 5가지","JeYFCW0gV7g"],["아침 한 시간, 저녁은 10분","dxdaI-ZelSU"],["아침밥 31끼 한 번에","VGFCON5sGzw"]];
const mpVid=`<div class="card klist">${MPV.map(([t,v])=>`<a class="krow" href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener"><b>${t}</b><span>영상 보기</span></a>`).join("")}</div><div class="col"><a class="btnl" href="https://www.youtube.com/playlist?list=PLxpYMG1eNNZV5KSIRLaHBFRqq3i3gFOoa" target="_blank" rel="noopener">따뜻한 여사 냉동 밀프렙 전체 보기</a></div>`;
// 얼마나 미리 만들까. [이름, 설명, 쉬는 날 미리 만들 가짓수, 평일에 새로 만들 반찬, 평일에 불을 쓰나]
const MPLV=[["조금","쉬는 날에 두 가지만 더 만들고, 평일에는 간단히 요리합니다.",2,1,1],["넉넉히","쉬는 날에 세 가지를 더 만들고, 평일에는 하루 한 가지쯤만 만듭니다.",3,1,1],["평일엔 데우기만","쉬는 날에 몰아서 만들고, 평일에는 데우거나 꺼내기만 합니다. 쉬는 날 하루 두세 시간쯤 걸립니다.",3,0,0]];
const mpLv=()=>MPLV.findIndex(([,,a,b,c])=>S.set.we.n===a&&S.set.wd.n===b&&[1,2,3,4,5].some(d=>S.set.cook.includes(d))===!!c);
const MPSHEET={mprep(){
  const d=SH.d||today(),M=mpPlan(d),X=M.X,H=X.filter(x=>x.h),N=X.filter(x=>!x.h),B=boxList(X,d),now=d===today(),ck=S.plan.mp?.d===d?S.plan.mp.ck:{},lv=mpLv(),Q=[];
  const sec=(k,t,ids,html,note)=>Q.push({k,t,ids,html:html+(note?`<p class="note">${note}</p>`:"")});
  const sauce=X.map(x=>[x,x.r.steps.slice(0,heatAt(x.r)).filter(t=>/큰술|작은술|ml|컵/.test(t))]).filter(x=>x[1].length);
  if(H.length)sec("h","먼저 불에 올려 두기",H.map(x=>"h"+x.b.key),H.map(x=>mpBox(d,"h"+x.b.key,`<b>${esc(x.r.n)}</b> ${amt(x.b.amt)} · ${x.h.m}분<br><small>${esc(x.h.s)}</small>`)).join(""),"이것이 익는 동안 아래 일을 합니다. 타이머를 맞춰 두세요.");
  if(M.veg.length)sec("v","채소 한꺼번에 썰기",M.veg.map(v=>"v"+v.n),M.veg.map(v=>{const same=v.L.every(x=>x.u===v.L[0].u),tot=same&&v.L.length>1?v.L.reduce((a,x)=>a+(x.q||0),0):0;return mpBox(d,"v"+v.n,`<b>${esc(v.n)}</b>${tot?` 모두 ${fmtQty(tot,v.L[0].u)}`:""}<br><small>${v.L.map(x=>`${esc(x.who)}: ${x.q>0?fmtQty(x.q,x.u)+" ":""}${esc(x.c||"")}`).join("<br>")}</small>`)}).join(""),"단단한 채소부터 썰고 고기는 맨 나중에 다루면 도마를 한 번만 씻습니다.");
  if(sauce.length)sec("s","양념 미리 섞기",sauce.map(([x])=>"s"+x.b.key),sauce.map(([x,L])=>mpBox(d,"s"+x.b.key,`<b>${esc(x.r.n)}</b><br><small>${L.map(t=>esc(scaleStep(t,x.b.amt/servOf(x.r),x.r.sv))).join("<br>")}</small>`)).join(""));
  if(X.length)sec("m","차례로 만들기",null,[...N,...H].map(x=>`<div class="batch"><div class="row"><b class="grow">${esc(x.r.n)}</b>${heatOf(x.r)?heatPill(x.r):""}<span class="pill plain">${x.a}분</span></div><div class="row"><button data-act="cook" data-n="${esc(x.r.n)}" data-x="${half(x.b.amt)}" data-b="${esc(x.b.key)}">따라하기</button>${d<=today()?`<button data-act="made" data-b="${esc(x.b.key)}">만들었어요</button>`:""}</div></div>`).join(""),"안 매운 것부터 만들면 같은 팬을 닦기만 하고 이어 쓸 수 있습니다.");
  if(M.P.length)sec("p","평일에 쓸 재료 팩 싸 두기",null,M.P.map(p=>packCard(p,d)).join(""));
  if(B.length)sec("b","식혀서 나눠 담기",B.map(x=>"b"+x.id),B.map(x=>mpBox(d,"b"+x.id,`<b>${esc(x.n)}</b> ${n2(x.w)}인분 <span class="pill ${x.z?"ice":"plain"}">${x.z?"냉동":"냉장"}</span><br><small>${mpDay(DAY(x.k))} ${MEALS[MEAL(x.k)]}에 먹기 · ${md(x.e)}까지${x.rh?" · "+esc(x.rh):""}</small>`)).join(""),"얕은 통에 담아 두 시간 안에 냉장고에 넣습니다. 통에 이름과 날짜를 적어 두세요.");
  const left=q=>q.ids?q.ids.filter(i=>!ck[i]).length:1,op=SH.op??Q.find(q=>left(q))?.k??"";
  return `<div class="row"><h2 class="grow">한 번에 준비하기</h2><button data-act="close">닫기</button></div>
${Q.length?`<div class="card mph"><p style="margin:0"><b>${now?"오늘":mpDay(d)} 약 ${M.min+M.pmin}분</b>에 ${[X.length?`요리 ${X.length}가지`:"",M.P.length?`재료 팩 ${M.P.length}개`:""].filter(Boolean).join("와 ")}</p>${X.length>1&&M.one>M.min?`<p class="note" style="margin:0">하나씩 따로 하면 요리만 ${M.one}분쯤, 겹쳐서 하면 ${M.min}분쯤입니다(어림).</p>`:""}</div>`:`<p class="note">${now?"오늘은":"이날은"} 만들 것도, 미리 싸 둘 재료도 없습니다.</p>`}
${Q.map((q,i)=>`<div class="card mps"><button class="mpt" data-act="mpop" data-k="${q.k}" aria-expanded="${op===q.k}"><b>${i+1}. ${q.t}</b><span>${q.ids?left(q)?`${q.ids.length-left(q)}/${q.ids.length}`:"다 했음":""} ${op===q.k?"접기":"열기"}</span></button>${op===q.k?`<div>${q.html}</div>`:""}</div>`).join("")}
${(x=>x?freeBox(x):"")(nextFree(d))}
<h3>평소에 얼마나 미리 만들까요</h3><div class="card"><div class="chips">${MPLV.map(([t],i)=>chip(lv===i,"mplv",`data-i="${i}"`,t)).join("")}</div><p class="note">${lv>=0?MPLV[lv][1]:"지금은 직접 고른 설정을 씁니다."} 누르면 아직 안 만든 식단을 다시 짭니다.</p></div>
<h3>참고한 밀프렙 영상</h3>${mpVid}`}};
// 이번 주말은 시간이 있나. 고른 쉬는 날과 그 뒤 평일만 다시 짠다
const nextFree=d=>{for(let i=0;i<8;i++){const x=addDays(d<today()?today():d,i);if(dayType(x)==="we"&&isCook(S.set,x))return x}return ""};
const runOf=d=>freeRun(d).filter(x=>x>=today()&&isCook(S.set,x));
const runName=d=>{const R=freeRun(d),n=R.length>2?"연휴":R.length===1&&![0,6].includes(dow(d))?"쉬는 날":"주말",g=diff(R[0],today());return (g<=5?"이번 ":`${md(R[0])} `)+n};
const freeOpt=R=>[...(R.length>1?[...R.map(x=>[x,W[dow(x)]+"요일"]),["all",R.length===2?"둘 다":"모두"]]:[["all","여유 있어요"]])];
function freeBox(d){
  const R=runOf(d);if(!R.length)return "";const Y=R.filter(x=>isFree(S.set,x)),on=Y.length>0,v=!on?"0":Y.length===R.length?"all":Y.length===1?Y[0]:"";
  return `<div class="card"><div class="opt"><b>${runName(d)}, 요리할 시간이 있나요?</b><span class="note">${on?"시간을 들인 요리와 넉넉한 밀프렙으로 짰습니다. 뒤따르는 평일은 데우기 위주입니다.":"시간 있는 날을 고르면 오래 끓이고 조리는 요리와 밀프렙을 늘려 짭니다. 이때만 바뀝니다."}</span><div class="chips">${chip(v==="0","freeday",`data-d="${d}" data-v="0"`,"평소대로")}${freeOpt(R).map(([k,t])=>chip(v===k,"freeday",`data-d="${d}" data-v="${k}"`,t)).join("")}</div></div></div>`;
}
// 오늘 만들 것이 없어도 미리 싸 둘 재료가 있으면 알려 준다
const mpBtn=d=>{if(d<today())return "";const n=cooksOn(S.plan,S.set,d).filter(b=>!S.plan.cooked[b.key]).length,p=packsFor(d).filter(x=>!pkOf(x.r.n)).length;return n+p>=2&&d>=today()?`<button class="${dayType(d)==="we"?"primary":""}" data-act="mprep" data-d="${d}">한 번에 준비하기${p?` · 재료 팩 ${p}개`:""}</button>`:""};
const pkTag=n=>{const p=pkOf(n);return p?`<p class="tnote">${PKN[p.t]}이 있습니다(${p.z?"냉동":"냉장"}). ${p.t==="M"?"바로 굽거나 볶으면 됩니다.":p.t==="K"?"썰어 둔 재료이니 물과 양념, 나머지 재료만 더해 끓이세요.":"썰어 둔 채소를 쓰세요."}</p>`:""};
function pkTodo(){   // 오늘 밤 녹일 팩, 날이 지나가는 팩
  const P=S.plan.pk||{},o=[],t=addDays(today(),1);
  for(const n in P){const p=pkOf(n);if(!p)continue;const c=Object.values(batches(S.plan,S.set)).filter(b=>b.r===n&&!S.plan.cooked[b.key]&&b.c>=today()).map(b=>b.c).sort()[0];
    if(p.z&&(p.t==="M"||p.mt)&&c===t)o.push(`오늘 밤 <b>${esc(n)}</b> 고기 ${p.t==="M"?"팩":"봉지"}을 냉장실로 옮기기`.replace("봉지을","봉지를"));else if(!c)o.push(`싸 둔 <b>${esc(n)}</b> 팩이 식단에 없습니다 <button class="mini" data-act="toplan" data-n="${esc(n)}">식단에 넣기</button>`);else if(!p.z&&c>p.u)o.push(`냉장한 <b>${esc(n)}</b> 팩은 ${md(p.u)}까지 써야 합니다 <button class="mini" data-act="toplan" data-n="${esc(n)}">날짜 고르기</button>`)}
  return o;
}
const MPACT={
  mprep(e){openSheet({t:"mprep",d:e?.dataset?.d||today()})},
  freeday(e){
    const d=e.dataset.d,v=e.dataset.v,on=v!=="0",R=runOf(d),G=v==="0"?[]:R.includes(v)?[v]:R;if(!R.length||R.every(x=>isFree(S.set,x)===G.includes(x))){S.set.fask=R[0]||"";setSave();return}
    const old=JSON.stringify([S.plan,S.set.free||[],S.checks]);S.set.free=[...(S.set.free||[]).filter(x=>x>=addDays(today(),-8)&&!R.includes(x)),...G].sort();S.set.fask=R[0];
    let end=addDays(R.at(-1),1);while(dayType(end)!=="we"&&diff(end,R.at(-1))<7)end=addDays(end,1);   // 다음 쉬는 날 앞까지만
    const M=S.plan.meals,keepD=x=>isDish(x)&&(S.plan.cooked[bk(x)]||x.st==="stock"),gone=new Set();
    for(const k of Object.keys(M))if(DAY(k)>=R[0]&&DAY(k)<end&&!S.plan.ate[k]&&!M[k].ev&&!S.plan.force[k]&&!M[k].d.some(keepD))gone.add(k);
    // 이 기간에 만들어 뒤에 먹기로 한 음식이 있으면 그 끼니도 비운다
    for(const k of Object.keys(M))if(!gone.has(k)&&!S.plan.ate[k]&&M[k].d.some(x=>isDish(x)&&x.st!=="stock"&&x.c>=R[0]&&x.c<end&&!S.plan.cooked[bk(x)]&&DAY(k)>=end))gone.add(k);
    for(const k of gone)delete M[k];S.seed++;ensurePlan();setSave();if(SH?.t==="mprep"){SH.op=undefined;drawSheet()}
    const n=S.orders.some(o=>o.due<=addDays(R[0],1));toast(on?`${G.length<R.length?jo(W[dow(G[0])]+"요일","은","는"):jo(runName(d),"은","는")} 시간을 들여 만드는 식단으로 짰습니다. 장보기 목록도 바뀌었습니다.${n?" 이미 주문한 것이 있으니 확인하세요.":""}`:`${jo(runName(d),"을","를")} 평소대로 다시 짰습니다.`,()=>{const [p,f,c]=JSON.parse(old);S.plan=p;S.set.free=f;S.checks=c;setSave();if(SH?.t==="mprep")drawSheet()})},
  freeno(e){S.set.fask=e.dataset.d;setSave()},
  mpck(e){const c=mpCk(e.dataset.d),i=e.dataset.id;if(c[i])delete c[i];else c[i]=1;saveS();SH.op=undefined;const y=$("sheet").scrollTop;drawSheet();$("sheet").scrollTop=y},
  mpop(e){SH.op=SH.op===e.dataset.k||e.getAttribute("aria-expanded")==="true"?"-":e.dataset.k;const y=$("sheet").scrollTop;drawSheet();$("sheet").scrollTop=y},
  mplv(e){const [t,,a,b,c]=MPLV[+e.dataset.i],s=S.set;s.we={...s.we,n:a};s.wd={...s.wd,n:b};const has=[1,2,3,4,5].some(d=>s.cook.includes(d));if(!c)s.cook=[0,6];else if(!has)s.cook=[0,1,2,3,4,5,6];replan(`밀프렙을 '${t}'로 바꾸고 식단을 다시 짰습니다.`);SH.op=undefined;drawSheet()},
  pkon(e){
    const b=batches(S.plan,S.set)[e.dataset.k],p=b&&packPlan(b,today());if(!p)return toast("그사이 식단이나 재료가 바뀌었습니다.");
    const now=today(),U=useOf({...p.r,ing:ingP(b)},b.amt,{}),old=[];let s=null;
    for(const n of p.ice){if(!U[n])continue;for(const [it,l] of drawK(F,p.r,b.key,n,U[n])){if(typeOf(S.set,it)==="냉동"||it.g===undefined)continue;s=s||firstFreezer(it);if(!s)break;
      if(l>0){const c={...plain(it),id:newId("i"),g:it.g-l,g0:it.g-l};old.push({id:c.id,of:it.id});it.g=l;saveI(it);moveItem(S.set,c,s.id,now);addItem(c)}
      else{old.push({id:it.id,sh:it.shelf,exp:it.exp,cut:it.cut,e0:it.e0});moveItem(S.set,it,s.id,now);saveI(it)}}}
    if(p.ice.length&&!s&&!firstFreezer(newItem(S.set,p.ice[0],now,{})))return toast("냉동 칸이 없습니다. 설정에서 추가해 주세요.");
    (S.plan.pk=S.plan.pk||{})[p.r.n]={d:now,t:p.t,z:p.z?1:0,c:b.c,u:addDays(now,p.keep),h:p.t==="M"?p.h0:0,sv:p.save,mt:p.meat.length&&p.t==="K"?1:0,old};ensurePlan();setSave();drawSheet();toast(`${p.r.n}: ${PKN[p.t]}을 적어 두었습니다.`);
  },
  pkoff(e){const n=e.dataset.n,p=S.plan.pk?.[n];if(!p)return;
    for(const o of p.old||[]){const it=F.find(x=>x.id===o.id);if(!it)continue;if(o.of){const a=F.find(x=>x.id===o.of);if(a){a.g=(a.g||0)+(it.g||0);saveI(a);rmItem(it)}}else{it.shelf=o.sh;it.exp=o.exp;delete it.thaw;if(o.cut)it.cut=o.cut;if(o.e0)it.e0=o.e0;saveI(it)}}
    delete S.plan.pk[n];ensurePlan();setSave();drawSheet();toast("되돌렸습니다.")}
};
