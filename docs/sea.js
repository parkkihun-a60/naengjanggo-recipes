// 조미료 양 고치기. 양념 양은 순서 글 속에 있으므로("간장 3, 설탕 1큰술") 글에서 읽어 하나씩 늘리고 줄인 뒤 글을 다시 적는다
const SEAX=["다진 마늘","다진 생강","마늘","생강","부침가루","튀김가루","마늘가루","국간장","양조간장","진간장","간장","굵은소금","꽃소금","맛소금","소금","황설탕","흑설탕","설탕","고춧가루","고추장","고추기름","청양고춧가루","미소 된장","된장","쌈장","춘장","두반장","굴소스","참치액","멸치액젓","까나리액젓","액젓","새우젓","맛술","미림","청주","미소","발사믹 식초","발사믹","식초","레몬즙","유자청","유자 폰즈","폰즈","참기름","들기름","식용유","올리브유","버터","마요네즈","케첩","홀그레인 머스터드","머스터드","스위트칠리소스","스위트칠리","스리라차","돈까스소스","돈가스소스","바비큐소스","우스터소스","우동 소스","쯔유","혼다시","다시다","치킨스톡","연두","물엿","올리고당","조청","알룰로스","매실청","매실액","시럽","꿀","통깨","깨소금","깨","들깻가루","통후추","후추","전분","카레가루","와사비","겨자","땅콩버터","화이트와인","레드와인","짜장가루","파프리카가루","토마토 페이스트"].sort((a,b)=>b.length-a.length);
const SEASWT=/설탕|물엿|올리고당|조청|꿀|시럽|매실|유자청|알룰로스|케첩|스위트칠리/,SEAHT=/고춧가루|고추장|고추기름|두반장|스리라차/;
const seaRx=()=>new RegExp("(?<![가-힣])("+SEAX.map(n=>n.replace(" "," ?")).join("|")+")(?![가-힣]*(?:소스|드레싱))(을|를|은|는)? ?(\\d+(?:\\.\\d+)?)(?:~(\\d+(?:\\.\\d+)?))?( ?)("+SU+")?(?!\\d|%|분|초|시간|도|번|배|개|장|쪽|알|봉|캔|줄|조각|인분|일)","g");
const seaQ=(a,b)=>b?(+a+ +b)/2:+a;
// 순서에서 읽은 양념 [{n,i 단계,at,len,q,u,own 단위가 붙어 있나,no 양이 안 적힘}]
function seaList(steps,s=""){
  const L=[];steps.forEach((t,i)=>{
    const hid=[...t.matchAll(/\([^)]*(?:영상|원본|비율|대 1)[^)]*\)/g)].map(m=>[m.index,m.index+m[0].length]),M=[...t.matchAll(seaRx())].filter(m=>!hid.some(([a,b])=>m.index>=a&&m.index<b));
    M.forEach((m,j)=>{let u=m[6]||"";
      if(!u){const e=m.index+m[0].length;if(!/^\s*(?:,|과 |와 )/.test(t.slice(e)))return;const x=t.slice(e,e+90).match(new RegExp("^(?:, ?| ?과 | ?와 |[^.,]{1,14}? \\d+(?:\\.\\d+)?(?=,|과 |와 ))*[^.,]{1,14}? ?\\d+(?:\\.\\d+)? ?(큰술|작은술|스푼|숟가락)"));if(!x)return;u=x[1]}
      L.push({n:m[1],i,at:m.index,len:m[0].length,q:seaQ(m[3],m[4]),u,own:!!m[6],pt:m[2]||""})});
  });
  // 재료표의 양념에는 있는데 순서에 숫자가 없는 것
  for(const n of [...new Set(String(s).split(/, ?/).map(x=>x.trim()))])if(n&&SEAX.includes(n)&&!/^(마늘|생강)$/.test(n)&&!L.some(x=>x.n===n||x.n.endsWith(" "+n)))for(let i=0;i<steps.length;i++){const m=steps[i].match(new RegExp("(?<![가-힣])"+n+"(을|를|은|는|으로|로|과|와|이|가)?(?![가-힣])"));if(m&&!/물에|해감/.test(steps[i].slice(m.index,m.index+12))){L.push({n,i,at:m.index,len:m[0].length,q:0,u:/^(소금|후추|통후추|와사비|겨자)$/.test(n)?"작은술":"큰술",no:1,pt:m[1]||""});break}}
  return L.sort((a,b)=>a.i-b.i||a.at-b.at);
}
const seaN=v=>String(Math.round(v*100)/100);
const SPT={을:["을","를"],를:["을","를"],은:["은","는"],는:["은","는"],으로:["으로","로"],로:["로","로"],과:["과","와"],와:["과","와"],이:["이","가"],가:["이","가"]};
// 단위 뒤의 조사: 큰술을, 200ml를
const uPt=(p,u)=>{const v=SPT[p];if(!v)return p;return /ml|mL|L|kg|g|스푼|컵|공기/.test(u)&&!/스푼|컵/.test(u)?/^(으로|로)$/.test(p)?/g$/.test(u)?"으로":"로":v[/ml|L/.test(u)||/g$/.test(u)?0:1]:/^(으로|로)$/.test(p)?/술$/.test(u)?"로":/스푼|컵/.test(u)?"으로":"로":/공기|국자|숟가락/.test(u)&&!/숟가락/.test(u)?v[1]:v[0]};
const seaFull=t=>t.replace(/(\d+(?:\.\d+)?(?:~\d+(?:\.\d+)?)?)(?=(?:, ?| ?과 | ?와 )((?:[^.,\d]{1,14}\d+(?:\.\d+)?(?:~\d+(?:\.\d+)?)?(?:, ?| ?과 | ?와 ))*[^.,\d]{1,14}\d+(?:\.\d+)?(?:~\d+(?:\.\d+)?)? ?(큰술|작은술|스푼|숟가락)))/g,(m,a,b,u)=>a+u);
// 한 양념의 양을 바꿔 순서 글을 다시 적는다. q가 0이면 뺀다
function seaSet(steps,x,q,u=x.u){
  if(x.no||!(q>0)||(u||x.u)!==x.u){const t0=steps[x.i],t1=seaFull(t0);if(t1!==t0){const j=x.no?-1:seaList([t0]).findIndex(y=>y.at===x.at),st=[...steps];st[x.i]=t1;const y=x.no?seaList([t1],x.n).find(y=>y.no):seaList([t1])[j];if(y){steps=st;x={...y,i:x.i}}}}
  const S0=[...steps],t=S0[x.i],a=t.slice(0,x.at),z=t.slice(x.at+x.len),U=u||x.u;
  if(q>0){
    if(x.no)S0[x.i]=a+x.n+" "+seaN(q)+U+uPt(x.pt,U)+z;
    else if(!x.own&&U===x.u)S0[x.i]=a+x.n+" "+seaN(q)+z;else S0[x.i]=a+x.n+" "+seaN(q)+U+(x.own&&U!==x.u?z.replace(/^(을|를|으로|로|과|와|은|는|이|가)(?= |,|\.|$)/,p=>uPt(p,U)):z);
    return S0;
  }
  let m;
  if((m=z.match(/^, ?/)))S0[x.i]=a+z.slice(m[0].length);                                      // 가운데나 앞
  else if(!x.no&&x.own&&/\d(?:큰술|작은술|스푼|숟가락|g|ml|컵|꼬집)?, ?$/.test(a)){const b=a.replace(/, ?$/,"");S0[x.i]=(/\d$/.test(b)?b+U:b)+(/\d$/.test(b)?z:z.replace(/^(을|를|으로|로|과|와|은|는|이|가)(?= |,|\.|$)/,p=>uPt(p,(b.match(/[a-zA-Z가-힣]+$/)||[U])[0])))}   // 묶음의 마지막: 단위를 앞 양념에 넘긴다
  else S0[x.i]=(a+x.n+" 빼고"+z.replace(/^(을|를|으로|로|과|와|은|는|이|가)(?= |,|\.|$)/,"")).replace(/빼고(?=[^ ,.])/,"빼고 ");
  return S0;
}
const SSTEP={"큰술":.5,"스푼":.5,"숟가락":.5,"작은술":.5,"컵":.25,"꼬집":1,"g":5,"ml":10,"mL":10,"L":.1,"리터":.1,"kg":.1};
// 보이는 양에서 한 칸. 큰술 밑으로 내려가면 작은술로 센다
function seaMove(q,u,d){
  if(u==="큰술"){if(q<=1&&d<0)return q>.75?[2,"작은술"]:q>.45?[1,"작은술"]:[.5,"작은술"]}
  if(u==="작은술"){if(d<0&&q<=.5)return q>.3?[.25,u]:[0,u];if(d>0&&q<.5)return [q<.25?.25:.5,u];if(d>0&&q>=2.5)return [1,"큰술"]}
  if((u==="g"||u==="ml"||u==="mL")&&q>=100){const s=u==="g"?10:50;return [Math.max(0,Math.round((q+s*d)/s)*s),u]}
  const s=SSTEP[u]||.5,v=Math.round((q+s*d)/s)*s;return [Math.max(0,Math.round(v*100)/100),u];
}
const seaShow=(x,k)=>{if(!(x.q>0))return ["",x.u];const [v,u]=Math.abs(k-1)<.06?[seaN(x.q),x.u]:fmtS(x.q*k,x.u);return [+v,u]};
const seaDef=n=>/후추|와사비|겨자/.test(n)?[.25,"작은술"]:/소금|참치액|다시다|혼다시|치킨스톡|깨/.test(n)?[.5,"작은술"]:[1,"큰술"];
// ───── 화면 ───── SH.steps, SH.s를 바로 고친다. k: 지금 보이는 인분 / 순서 글의 인분
const seaK=()=>SH.t==="sea"?SH.k:1;
function seaRows(){
  const k=seaK(),L=seaList(SH.steps,SH.s),multi=n=>L.filter(x=>x.n===n).length>1,have=n=>L.some(x=>x.n===n);
  return `${L.map((x,j)=>{const [v,u]=seaShow(x,k);return `<div class="urow sear"><div class="row"><b class="grow">${esc(x.n)}${multi(x.n)?` <small class="note">${x.i+1}단계</small>`:""}</b><div class="qed"><button data-act="seam" data-j="${j}" data-d="-1" ${x.no?"disabled":""} aria-label="${esc(x.n)} 줄이기">−</button><span class="seav">${x.no?"적당히":v+u}</span><button data-act="seam" data-j="${j}" data-d="1" aria-label="${esc(x.n)} 늘리기">+</button></div></div></div>`}).join("")||'<p class="note">순서에 양이 적힌 양념이 없습니다. 아래에서 더할 수 있습니다.</p>'}
<h3>한 번에 바꾸기</h3><div class="chips">${chip(false,"seaq",'data-g="salt" data-f="0.8"',"덜 짜게")}${chip(false,"seaq",'data-g="salt" data-f="1.25"',"더 짜게")}${chip(false,"seaq",'data-g="sw" data-f="0.75"',"덜 달게")}${chip(false,"seaq",'data-g="sw" data-f="1.25"',"더 달게")}${chip(false,"seaq",'data-g="ht" data-f="0.6"',"덜 맵게")}</div>
<h3>양념 더하기</h3><div class="chips">${["소금","간장","설탕","고춧가루","다진 마늘","참기름","식초","후추","맛술","굴소스","된장","고추장"].filter(n=>!have(n)).slice(0,10).map(n=>chip(false,"seaadd",`data-n="${n}"`,"+ "+n)).join("")}</div>`;
}
function openSea(n){const r=recOf(n);if(!r?.steps||r.q)return toast("이 음식은 고칠 레시피가 없습니다.");const x=CK?.n===n&&CK.x||servOf(r);openSheet({t:"sea",n,x,k:x/servOf(r),steps:[...r.steps],s:r.s||""})}
const seaNote=r=>{const P=CK?.n===r.n?whoBatch(CK.b):people1(),f=P?.length?Math.min(1,...P.map(tgtOf)):1,t=FR(f);return t?`<p class="note">싱겁게 먹는 식구가 있어, 요리할 때 짠 양념은 여기 적은 양의 ${t}만 넣으라고 따로 안내합니다.</p>`:""};
const SEASHEET={sea(){const r=recOf(SH.n);return `<div class="row"><h2 class="grow">${esc(SH.n)} 조미료 양</h2><button data-act="close">닫기</button></div><p class="note">${half(SH.x)}인분 기준입니다. 저장하면 만드는 순서에 적힌 양도 바뀌고, 다음에도 이 양으로 나옵니다.</p><div class="card">${seaRows()}</div>${seaNote(r)}<button class="primary" data-act="seaok">저장</button>${r.my?'<button data-act="myorg">원래 레시피로 되돌리기</button>':""}`}};
const seaU=()=>{const o={steps:[...SH.steps],s:SH.s},h=SH;return ()=>{if(SH===h){SH.steps=o.steps;SH.s=o.s;keepTop()}}};
const seaDrop=n=>{if(!seaList(SH.steps).some(x=>x.n===n))SH.s=SH.s.split(/, ?/).filter(x=>x&&x!==n).join(", ")};
const SEAACT={
  seaedit(e){openSea(e.dataset.n)},
  seam(e){const k=seaK(),x=seaList(SH.steps,SH.s)[+e.dataset.j];if(!x)return;const d=+e.dataset.d;let q,u;if(x.no)[q,u]=seaDef(x.n);else{const [v,w]=seaShow(x,k);[q,u]=seaMove(v,w,d)}
    const un=seaU();SH.steps=seaSet(SH.steps,x,q/(Math.abs(k-1)<.06?1:k),u);if(!(q>0)){seaDrop(x.n);toast(`${jo(x.n,"을","를")} 뺐습니다.`,un)}keepTop()},
  seaq(e){const g=e.dataset.g,f=+e.dataset.f,re=g==="salt"?SALTY:g==="sw"?SEASWT:SEAHT,hit=x=>re.test(x.n)&&!x.no&&!(g==="salt"&&/절|해감|삶|데치|데친/.test(SH.steps[x.i])&&/소금/.test(x.n)&&!/무친|무쳐/.test(SH.steps[x.i])),un=seaU(),k=Math.abs(seaK()-1)<.06?1:seaK();let c=0;
    const N=seaList(SH.steps,SH.s).length;for(let j=0;j<N;j++){const x=seaList(SH.steps,SH.s)[j];if(!x||!hit(x))continue;const [v0,u0]=seaShow(x,seaK());let [v,u]=fmtS(x.q*k*f,x.u);v=+v;if(v===v0&&u===u0){[v,u]=seaMove(v0,u0,f<1?-1:1);if(!(v>0))continue}SH.steps=seaSet(SH.steps,x,v/k,u);c++}
    if(!c)return toast(g==="salt"?"양이 적힌 짠 양념이 없습니다.":g==="sw"?"양이 적힌 단 양념이 없습니다.":"양이 적힌 매운 양념이 없습니다.");keepTop();toast(`${g==="salt"?"짠":g==="sw"?"단":"매운"} 양념 ${c}가지를 바꿨습니다.`,un)},
  seaadd(e){const n=e.dataset.n,[q,u]=seaDef(n),k=seaK(),v=seaN(q/(Math.abs(k-1)<.06?1:k)),un=seaU();SH.steps=[...SH.steps,`${n} ${v}${u}${uPt("을",u)} 넣고 섞는다.`];SH.s=[...SH.s.split(/, ?/).filter(Boolean),n].join(", ");keepTop();toast(`마지막 단계에 ${jo(n,"을","를")} 더했습니다.`,un)},
  seaok(){const o=SH,r=recOf(o.n);if(JSON.stringify([r.steps,r.s||""])===JSON.stringify([o.steps,o.s])){closeSheet();return toast("바뀐 것이 없습니다.")}
    const u=S.set.ownr,m=baseMy(r);m.steps=o.steps;m.s=o.s;m.sc=seaSc(r,o.steps);closeSheet();putMy(o.n,m);toast(o.n+" 조미료 양을 저장했습니다.",()=>{S.set.ownr=u||{};myDone()})}
};
// 짠 양념을 건드리지 않았으면, 원래 너무 짠 요리에 붙던 줄이기 안내를 그대로 둔다
const seaSc=(r,steps)=>{const f=s=>seaList(s).filter(x=>SALTY.test(x.n)).map(x=>x.n+x.q+x.u).join();return (!r.my||r.sc)&&f(r.steps)===f(steps)?1:0};
