// 재료 사전과 무기질·비타민 셈. 값은 nutri.js(국가표준식품성분표), 하루 기준은 2025 한국인 영양소 섭취기준(보건복지부·한국영양학회)
const MIN=["식이섬유","칼슘","철분","칼륨","비타민A","비타민C"],MIU=["g","mg","mg","mg","μg","mg"];
// 나이마다 [남, 여]: 식이섬유(충분섭취량), 칼슘, 철(권장섭취량), 칼륨(충분섭취량), 비타민A, 비타민C(권장섭취량)
const KDM={"1":[[10,10],[450,450],[6,6],[1500,1500],[250,250],[40,40]],"3":[[15,15],[550,550],[6,6],[2300,2300],[300,300],[45,45]],"6":[[20,15],[700,700],[7,7],[2600,2600],[450,400],[50,50]],"9":[[20,20],[800,800],[8,8],[3100,3100],[600,550],[70,70]],"12":[[25,20],[950,850],[11,13],[3500,3500],[750,650],[90,90]],"15":[[25,20],[800,700],[11,12],[3500,3500],[850,650],[100,100]],
"19":[[30,20],[800,650],[8,12],[3500,3500],[800,650],[100,100]],"30":[[30,20],[800,650],[8,12],[3500,3500],[800,650],[100,100]],"50":[[30,25],[800,750],[8,7],[3500,3500],[750,600],[100,100]],"65":[[30,25],[800,750],[8,6],[3500,3500],[700,600],[100,100]],"75":[[30,25],[800,750],[7,6],[3500,3500],[700,600],[100,100]]};
const kdOf=p=>(KDM[p.age]||KDM["30"]).map(([m,w])=>byG(p,m,w));
const micDish=r=>r?.ing?.length?HP(r).mi||null:null;
const micMeal=ml=>{const t=[0,0,0,0,0,0];for(const e of ml.d){if(!isDish(e)){const M=micOf(e.r),g=(e.r==="김"?2:40)/100;if(M)for(let i=0;i<6;i++)t[i]+=(M[i+1]||0)*g;continue}const o=micDish(findRec(e.r)),k=mul(ml,e);if(o)for(let i=0;i<6;i++)t[i]+=o[i]*k}const M=micOf("밥"),r=riceOf(ml.t,ml.d.map(e=>e.r));if(M)for(let i=0;i<6;i++)t[i]+=(M[i+1]||0)*2.1*r;return t};
// 식구마다 집에서 먹는 끼니로 채우는 하루 몫(%)
function peopleMic(days){
  return S.set.people.map(p=>{const s=[0,0,0,0,0,0],sh=share(p);let on=0;for(const d of days){let any=0;for(const m of "bld"){const ml=mealAt(S.plan,d+m);if(!ml||!eaters(S.set,S.plan,d+m).some(x=>x.id===p.id))continue;any=1;micMeal(ml).forEach((x,i)=>s[i]+=x*sh)}on+=any}
    const b=kdOf(p);return {p,on,avg:s.map(x=>on?x/on:0),pc:s.map((x,i)=>on?Math.round(x/on/b[i]*100):0)}});
}
// 열량을 채운 만큼에 견주어 모자란 것. 한 끼만 집에서 먹어도 공평하게 본다. [순서, 모자란 정도] 가장 모자란 것부터
function lowMic(days){
  const A=peopleNut(S.plan,S.set,days),B=peopleMic(days),o=[0,0,0,0,0,0],n=[0,0,0,0,0,0];
  A.forEach((a,j)=>{if(!a.on||!(a.pc[0]>5))return;[0,1,2,4,5].forEach(i=>{o[i]+=Math.min(1.5,B[j].pc[i]/a.pc[0]);n[i]++})});
  return [0,1,2,4,5].filter(i=>n[i]).map(i=>[i,o[i]/n[i]]).filter(x=>x[1]<.75).sort((a,b)=>a[1]-b[1]);
}
const micLine=x=>`<p class="note">칼슘 <b>${x.pc[1]}%</b>, 철분 <b>${x.pc[2]}%</b>, 식이섬유 <b>${x.pc[0]}%</b>, 비타민A <b>${x.pc[4]}%</b>, 비타민C <b>${x.pc[5]}%</b></p>`;
const lowBox=days=>{const L=lowMic(days).slice(0,2);return L.length?`<div class="tips"><span><b>${jo(L.map(x=>MIN[x[0]]).join(", "),"이","가")} 모자란 편입니다.</b> 먹는 열량에 견준 것입니다.</span>${L.some(x=>x[0]===1)&&!avoidWords(S.set).some(w=>/우유|유제품/.test(w))?`<span>우유 한 잔(200ml)에 칼슘 약 ${Math.round((micOf("우유")?.[2]||110)*2)}mg이 들어 있습니다. 식단 밖에서 마신 것은 여기에 빠져 있습니다.</span>`:""}</div><div class="chips">${L.map(([i])=>`<button class="chip" data-act="micup" data-i="${i}">${MIN[i]} 많은 요리 보기</button>`).join("")}</div>`:""};
// 칼슘, 철분, 식이섬유가 많은 요리에 작은 덤. 우리나라 식사에서 모자라기 쉬운 것이다
const micPM=new WeakMap();
function micPt(r){let v=micPM.get(r);if(v===undefined){const m=micDish(r);v=m?Math.min(1.6,m[1]/110)+Math.min(.7,m[2]/4)+Math.min(.7,m[0]/7):0;micPM.set(r,v)}return v}
function micTop(i){
  const now=today(),L=recs().filter(r=>r.ro&&!r.q&&/[BSE]/.test(r.ro)&&allowed(r,S.set)&&inSeason(r,now)&&!resting(r)).map(r=>{const v=micDish(r)?.[i]||0;return {r,v,h:r.ing.filter(([n])=>F.some(x=>x.kind!=="dish"&&x.n===n&&x.exp>=now)).length/r.ing.length}}).filter(x=>x.v>0),mx=Math.max(...L.map(x=>x.v),1);
  const o=[],K={};for(const x of L.sort((a,b)=>b.v/mx+b.h*.25-a.v/mx-a.h*.25)){const k=kinOf(x.r.n)||x.r.ing[0]?.[0];if(K[k]>=2)continue;K[k]=(K[k]||0)+1;o.push(x);if(o.length>=12)break}return o;
}
// ───── 재료 한 가지 ─────
let porL=null,porM=null;
// 요리들에서 한 사람이 먹는 양의 가운데 값(g)
function porOfIng(n){if(porL!==recs()){porL=recs();porM={};for(const r of porL)if(!r.q)for(const [x,q,u] of r.ing||[]){const g=gramOf(x,q||0,u)/(r.y||2);if(g>0)(porM[x]=porM[x]||[]).push(g)}for(const x in porM)porM[x]=mid(porM[x])}return porM[n]||0}
const dictIds=()=>[...new Set([...Object.keys(ING),...Object.keys(KNOW).filter(n=>!n.includes("#")),...Object.keys(NUTB),...Object.keys(VAR).filter(n=>MART[n]),...seaIds()])];
const seaMon=n=>{const m=[];for(const k in MONTH)if(MONTH[k].join(" ").split(" ").some(x=>x===n||MALIAS[x]===n))m.push(+k);for(const [a,,L] of SEASON)if(a.test(n))for(const k of L)if(!m.includes(k))m.push(k);return m.length===5&&m.includes(12)&&m.includes(1)?[11,12,1,2,3]:m.sort((a,b)=>a-b)};
const fmtV=(v,i)=>(v>=10?Math.round(v):Math.round(v*10)/10)+MIU[i];
function foodBox(id){
  const b=bn(id),M=micOf(id),v=nutOf(b,kn(id)),D=[25,700,10,3500,700,100],g0=porOfIng(b),g=g0?Math.max(1,Math.round(g0)):0,out=[];
  if(NFW[b])out.push(`<div class="tips"><span><b>꼭 알 것</b> ${esc(NFW[b])}</span></div>`);
  if(v||M){
    const w=M?.[0],top=M?[0,1,2,3,4,5].map(i=>[i,(M[i+1]||0),(M[i+1]||0)*(g||70)/100/D[i]]).filter(x=>x[2]>=.05).sort((a,c)=>c[2]-a[2]).slice(0,4):[];
    out.push(`<div class="card"><h3>영양</h3>${v?`<p style="margin:0">100g에 ${Math.round(v[0])}kcal, 단백질 ${v[2]}g, 지방 ${v[3]}g, 탄수화물 ${v[1]}g</p>`:""}${top.length?`<p style="margin:0">${g?`한 사람이 보통 먹는 ${g}g에`:"70g에"} ${top.map(([i,x,p])=>`<b>${MIN[i]} ${fmtV(x*(g||70)/100,i)}</b>(하루의 ${Math.round(p*100)}%)`).join(", ")}</p>`:""}${w>=2?`<p style="margin:0">다듬으며 버리는 부분이 약 <b>${w}%</b>입니다. ${SHELLQ.test(b)?"껍데기를 뺀 살은":"사 온"} 500g에서 ${Math.round(5*(100-w))}g쯤 먹습니다.</p>`:""}<p class="note">${M||NUTB[b]?"근거: 농촌진흥청 국가표준식품성분표. 하루 몫은 어른 기준이고, 익히면 비타민은 줄 수 있습니다.":"대략값입니다."}</p></div>`)}
  const h=typeof HPREP!=="undefined"&&HPREP[b]?.[0],mo=seaMon(b),sw=(typeof SWAP!=="undefined"&&SWAP[b]||[]),L=recs().filter(r=>!r.q&&r.ro&&(r.ing||[]).some(x=>x[0]===b)&&allowed(r,S.set)),pr=priceOf(b);
  const ln=[h&&["손질",h],mo.length&&["제철",mo.join(", ")+"월"],sw.length&&["대신 쓸 것",sw.join(", ")],pr&&["값",`${pr[2]} 약 ${won(pr[0])}`]].filter(Boolean);
  if(ln.length)out.push(`<div class="tips">${ln.map(([a,t])=>`<span><b>${a}</b> ${esc(t)}</span>`).join("")}</div>`);
  if(typeof tipBox==="function")out.push(tipBox(b));
  if(L.length){const on=L.map(r=>[r,(isFav(r,S.set)?3:0)+r.ing.filter(([n])=>F.some(x=>x.kind!=="dish"&&x.n===n)).length/r.ing.length+(allowed(r,S.set)?0:-9)]).sort((a,c)=>c[1]-a[1]).slice(0,6);out.push(`<div class="opt"><b>이 재료로 할 요리 ${L.length}가지</b><div class="chips">${on.map(([r])=>`<button class="chip" data-act="cook" data-n="${esc(r.n)}">${esc(r.n)}</button>`).join("")}</div></div>`)}
  return out.join("");
}
const SHELLQ=/^(바지락|꼬막|홍합|전복|굴|꽃게)$/;
const DICTSHEET={micup(){const i=SH.i,L=micTop(i),b=[25,700,10,3500,700,100][i];return `<div class="row"><h2 class="grow">${MIN[i]} 많은 요리</h2><button data-act="close">닫기</button></div><p class="note">한 사람 몫에 든 양입니다. 집에 있는 재료로 되는 것을 앞에 두었습니다. 식단에 넣으면 그 끼니와 장보기가 같이 바뀝니다.</p><div class="card">${L.map(x=>`<div class="mrow"><button class="rowb" style="background:none" data-act="cook" data-n="${esc(x.r.n)}"><span><b>${esc(x.r.n)}</b><br><span class="note">${MIN[i]} ${fmtV(x.v,i)}, 하루의 ${Math.round(x.v/b*100)}%${x.h>=.99?" · 재료 다 있음":""}</span></span></button><button class="mini" data-act="toplan" data-n="${esc(x.r.n)}">식단에 넣기</button></div>`).join("")}</div>`}};
const DICTACT={micup(e){openSheet({t:"micup",i:+e.dataset.i})},dict(e){openSheet({t:"know",id:e.dataset.id||""})}};
// ───── 재료를 말로 묻기 ─────
// "리코타가 뭐야?", "앞다리랑 뒷다리 차이", "치즈 종류", "시금치 칼로리", "요즘 제철"에 재료 사전으로 답한다. 사전에 없는 말이면 빈 글을 돌려준다
const DQ_DEF=/(뭐야|뭐에요|뭐예요|뭔가요|뭐지|뭔지|뭔데|뭐임|뭐니|뭐죠|뭡니까|무엇|무슨(재료|부위|음식|고기|생선|채소|맛)|어떤(재료|부위|음식|고기|생선|채소|맛|거|건)|설명)/,
  DQ_CUT=/(이|가|은|는|란|이란|을|를)?(대체|도대체)?(뭐야|뭐에요|뭐예요|뭔가요|뭐지|뭔지|뭔데|뭐임|뭐니|뭐죠|뭡니까|무엇인가요|무엇|무슨(재료|부위|음식|고기|생선|채소|맛).*|어떤(재료|부위|음식|고기|생선|채소|맛|거|건).*|에대해.*|(에대한)?설명.*).*$/;
function dictHit(s){
  const c=String(s||"").replace(/[\s?？!.~,"']/g,""),W=[c,c.replace(/(이라는|라는|이란|란|에는|에|의|은|는|이|가|을|를|도|좀)$/,"")].filter(Boolean),of=v=>({id:v.own?v.n:v.b+"@"+v.n,n:v.n,b:v.b,v});
  for(const w of W)if(DESC[w]&&ING[w])return {id:w,n:w,b:w};
  for(const w of W)for(const a of [w,w+"살",/^(앞다리|뒷다리|등심|안심|항정|목살)$/.test(w)?"돼지"+w:""]){const v=a&&VBY[vFlat(a)];if(v)return of(v)}
  for(const w of W){const j=sJam(w),e=seekAll().find(e=>e.j[0]===j)||seekAll().find(e=>e.j.includes(j));if(!e)continue;const v=VBY[vFlat(e.l)];if(v)return of(v);const id=DESC[e.id]||e.id.includes("#")||!e.to&&ING[bn(e.id)]?e.id:e.to||e.id;return {id,n:e.l,b:bn(id)}}
  return null;
}
const dHas=b=>F.filter(i=>i.kind!=="dish"&&i.n===b&&(i.nx||i.exp>=today()));
function dNut(h){const k=h.id.includes("#")?kn(h.id):h.v?.kd||"",u=h.v?.nu||nutOf(h.b,k),M=h.v?.mi||micOf(k?h.b+"#"+k:h.b);return u?`100g에 약 ${Math.round(u[0])}kcal, 단백질 ${u[2]}g, 지방 ${u[3]}g, 탄수화물 ${u[1]}g${M?.[2]>=20?`, 칼슘 ${Math.round(M[2])}mg`:""}${M?.[3]>=1?`, 철분 ${Math.round(M[3]*10)/10}mg`:""}${M?.[1]>=1?`, 식이섬유 ${Math.round(M[1]*10)/10}g`:""}`:""}
function dCard(h){
  const d=h.v?.d||DESC[h.n]||DESC[h.id]||DESC[h.b]||"",sub=h.n!==h.b,nu=dNut(h),mine=dHas(h.b);
  return `<p style="margin:0">${sub&&!d.includes(h.b)&&!h.b.startsWith(h.n)&&!h.n.includes(h.b)?`${esc(h.b)}의 한 종류입니다. `:""}${esc(d||"설명은 아직 없습니다.")}</p>${nu?`<p class="note">${nu}</p>`:""}${mine.length?`<p class="note">냉장고에 ${mine.slice(0,2).map(i=>`${esc(nmI(i))} ${amtOf1(i)}`).join(", ")} 있습니다.</p>`:""}<button class="mini" data-act="dict" data-id="${esc(h.id)}">${esc(h.n)} 자세히 보기</button>`;
}
function dictAns(q){
  const t=String(q).replace(/[\s?？!.~]/g,"");
  if(/제철/.test(t)){
    const h=dictHit(t.replace(/(은|는|이|가)?(언제가)?(의)?제철.*$/,""))||dictHit(t.replace(/^.*제철(인)?/,"").replace(/(은|는|이|가)?(언제|맞).*$/,"")),mm=+(t.match(/(\d{1,2})월/)?.[1]||today().slice(5,7));
    if(h){const m=seaMon(h.b);return ansC(m.length?`${jo(esc(h.b),"은","는")} ${m.join(", ")}월이 제철입니다`:`${jo(esc(h.b),"은","는")} 제철이 따로 적혀 있지 않습니다`,`<p class="note">${m.length?(m.includes(+today().slice(5,7))?"지금이 제철입니다.":"지금은 제철이 아닙니다."):"한 해 내내 비슷하게 나오는 재료일 수 있습니다."}</p><button class="mini" data-act="dict" data-id="${esc(h.id)}">${esc(h.n)} 자세히 보기</button>`)}
    if(!MONTH[mm]||/요리|메뉴|반찬|해먹/.test(t))return "";const L=[...new Set([...MONTH[mm].join(" ").split(" "),...Object.keys(ING).filter(n=>SEASON.some(([a,,m])=>a.test(n)&&m.includes(mm)))])].filter(n=>n&&dictHit(n));
    return ansC(`${mm}월 제철 재료 ${L.length}가지`,`<div class="chips">${L.slice(0,24).map(n=>`<button class="chip" data-act="dict" data-id="${esc(dictHit(n).id)}">${esc(n)}</button>`).join("")}</div><p class="note">누르면 고르는 법, 보관법, 할 요리가 나옵니다.</p>`)}
  if(/차이|달라|다른가|다르|비교/.test(t)&&/뭐|뭔|차이|달라|다른|다르|비교|알려|어떻게/.test(t)){
    const s=String(q).replace(/[?？!.~]/g,"").replace(/\s*(의|은|는|이|가)?\s*(차이|어떻게|뭐가|뭐|비교|다른|달라|다르).*$/,""),P0=s.split(/\s*(?:이랑|랑|하고|vs|VS|,|\/)\s*|(?<=[가-힣]{2})(?:과|와)\s+/).map(x=>x.trim()).filter(Boolean),P=P0.length===1?s.trim().split(/\s+/):P0;
    if(P.length>=2&&P.length<=3){const pre=P[0].includes(" ")?P[0].split(/\s+/)[0]:"",H=P.map((x,i)=>dictHit(x)||x.includes(" ")&&dictHit(x.split(/\s+/).slice(1).join(" "))||pre&&i&&dictHit(pre+x));if(H.every(Boolean)&&new Set(H.map(h=>h.id+h.n)).size===H.length)return ansC(`${H.map(h=>esc(h.n)).join(", ")} 비교`,H.map(h=>`<div class="mrow" style="display:block"><b>${esc(h.n)}</b>${dCard(h)}</div>`).join(""))}
    return ""}
  if(/종류|부위/.test(t)&&!/어떤부위|무슨부위|요리|메뉴/.test(t)){
    const h=dictHit(t.replace(/(의|에는|에|은|는)?(어떤|무슨)?(부위|종류).*$/,""));if(!h)return "";const L=VAR[h.b]||[],K=KIND[h.b]?Object.keys(KIND[h.b]):[];
    if(L.length>1)return ansC(`${esc(h.b)} 종류 ${L.length}가지`,varList(h.b).replace(/^<h3>[^<]*<\/h3>/,"").replaceAll('data-act="knowid"','data-act="dict"'));
    return K.length>1?ansC(`${esc(h.b)} 종류 ${K.length}가지`,`<div class="chips">${K.map(k=>`<button class="chip" data-act="dict" data-id="${esc(h.b+"#"+k)}">${esc(shortN(h.b+"#"+k)||k)}</button>`).join("")}</div>`):ansC(esc(h.n),dCard(h))}
  if(/영양|칼로리|열량|단백질|칼슘|철분|식이섬유/.test(t)&&!/요리|메뉴|반찬|많은|높은|해먹|식단|오늘|내일/.test(t)){const h=dictHit(t.replace(/(의|에는|에|은|는)?(영양|칼로리|열량|단백질|칼슘|철분|식이섬유).*$/,""));const nu=h&&dNut(h);if(nu)return ansC(`${esc(h.n)}의 영양`,`<p style="margin:0">${nu}</p><p class="note">근거: 농촌진흥청 국가표준식품성분표</p><button class="mini" data-act="dict" data-id="${esc(h.id)}">${esc(h.n)} 자세히 보기</button>`);return ""}
  if(DQ_DEF.test(t)){const s=t.replace(DQ_CUT,"");if(!s||s===t)return "";if(s==="등심"||s==="안심"){const H=[dictHit(s==="등심"?"꽃등심":"소 안심"),dictHit("돼지 "+s)];return ansC(`${s}은 소와 돼지에 다 있습니다`,H.map(h=>`<div class="mrow" style="display:block"><b>${esc(h.n)}</b>${dCard(h)}</div>`).join(""))}const h=dictHit(s);if(h)return ansC(esc(h.n),dCard(h))}
  return "";
}
// 재료도 요리도 끼니도 아닌 것을 "뭐야"라고 물었나. 그러면 식단을 읊지 않고 모른다고 한다
const dictLost=(q,rest)=>{const t=String(q).replace(/[\s?？!.~]/g,"");if(!/(뭐야|뭐에요|뭐예요|뭔가요|뭐지|뭔지|뭐임|뭐니|뭐죠|뭡니까|무엇인가요)$/.test(t))return false;const s=String(rest).replace(/[\s?？!.~]/g,"").replace(DQ_CUT,"").replace(/^(은|는|이|가|의)$/,"");return s.length>0&&!/메뉴|식단|반찬|요리|음식|밥|국|끼|먹|간식|야식|도시락|재료|거$|것$|게$|건$|꺼$|추천/.test(s)};
