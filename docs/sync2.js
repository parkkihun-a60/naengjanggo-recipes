// 함께 쓰기: 보내고 받는 때와 설정 화면
const syOn=()=>!!(NA?.shareOn&&SY.meta);
const SYERR={none:"복사한 열쇠가 없습니다. github_pat_로 시작하는 글자를 복사한 뒤 눌러 주세요.",key:"열쇠가 맞지 않거나 기한이 지났습니다. 새 열쇠를 넣어 주세요.",perm:"이 열쇠로는 저장할 수 없습니다. 열쇠를 만들 때 Account permissions의 Gists가 Read and write인지 봐 주세요.",gone:"함께 쓰던 자료가 없습니다. 다른 폰에서 함께 쓰기를 끝낸 것 같습니다.",net:"인터넷에 연결되면 다시 맞춥니다.",busy:"깃허브가 잠시 쉬라고 합니다. 조금 뒤 다시 맞춥니다.",code:"연결 코드가 아닙니다. 상대 폰 화면의 네모 코드를 찍어 주세요.",save:"열쇠를 저장하지 못했습니다. 폰에 화면 잠금을 켠 뒤 다시 해 주세요.",old:"다른 폰의 앱이 더 새것입니다. 이 폰의 앱도 새로 설치해 주세요.",big:"자료가 너무 커서 맞추지 못했습니다.",bad:"자료를 열지 못했습니다. 다시 연결해 주세요."};
function syLoad(m){if(!NA?.shareOn?.())return;if(!m){NA.shareStop(false);SY.msg=SYERR.bad;return}SY.meta=m;for(const k in m)if(m[k][0]>SY.top)SY.top=m[k][0]}
function syCommit(){if(!syOn())return;const n=stamp(SY.meta,flat(S,F,RC),SY.auto,Date.now());if(n)syPush(SY.auto)}
// 앱이 저절로 바꾸는 일을 이 안에서 돌린다
function syAuto(f){SY.auto++;try{return f()}finally{syCommit();SY.auto--}}
function syPush(auto){
  if(auto&&Date.now()-SY.autoAt<6e5&&!SY.pushT){SY.later=1;return}if(auto)SY.autoAt=Date.now();
  clearTimeout(SY.pushT);SY.pushT=setTimeout(sySend,document.hidden?0:2500);
}
const meP=()=>S.set.people.find(p=>p.id===S.set.me);
// 요리 당번과 장보기 담당. 비어 있으면 누구나
const dutyOf=k=>S.set.people.find(p=>p.id===S.set.duty?.[k]),myTurn=k=>{const d=dutyOf(k),m=meP();return !d||!m||d.id===m.id};
let syNews=[];try{syNews=JSON.parse(localStorage.getItem(LS+"-news")||"[]")}catch(e){}
// 상대 폰에서 사람이 바꾼 것만 짧게 적어 둔다. 앱이 저절로 바꾼 줄은 때가 앞 것에서 조금만 늘어난다
function syTell(got,o,was,who){
  const G={},add=(t,n)=>{(G[t]=G[t]||[]);if(n&&!G[t].includes(n))G[t].push(n)},J=t=>{try{return JSON.parse(t)}catch(e){return {}}};
  for(const k in got){const [ts,h,v]=got[k],l=was[k];if(l&&ts-l<50||ts<1e6)continue;const [t,a,b]=k.split(TB);
    if(t==="c"){if(h&&!/^[~#]/.test(a))add("장보기 체크",a.split("|").pop())}else if(t==="f"){const n=J(h?v:o[k]).n;if(!o[k])add("냉장고에 넣음",n);else if(!h)add("냉장고에서 뺌",n);else add("양·칸 고침",n)}
    else if(t==="o")add(h?"주문 적음":"주문 정리");else if(t==="g")add("식단 바꿈");else if(t==="e"&&a==="rate")add("맛 평가",b);else if(t==="s"||t==="e")add("설정 바꿈");else if(t==="p"&&a==="cooked"&&h)add("만듦",b)}
  const x=Object.keys(G).map(t=>t+(G[t].length?` ${G[t].slice(0,4).join(", ")}${G[t].length>4?` 외 ${G[t].length-4}가지`:""}`:""));if(!x.length)return;
  syNews=[{t:Date.now(),who:who||"상대 폰",x},...syNews].slice(0,10);try{localStorage.setItem(LS+"-news",JSON.stringify(syNews))}catch(e){}
}
function syBody(){const o=flat(S,F,RC),m={};for(const k in SY.meta)m[k]=SY.meta[k][1]===0?[SY.meta[k][0]]:[SY.meta[k][0],o[k]];return JSON.stringify({v:SYV,at:Date.now(),pv:S.plan?.v||0,lv:netV,who:meP()?.name||"",m})}
function sySend(){clearTimeout(SY.pushT);SY.pushT=0;SY.later=0;if(syOn()){SY.need=1;NA.sharePush(syBody())}}
const syPull=()=>{if(syOn()&&!document.hidden)NA.sharePull()};
const syFree=()=>!$("sheet").open&&!$("cookm").open&&!undoFn&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||"");
function syMeld(L){   // 받은 것을 합친다
  const got={};let old=0,who="";for(const t of L){let j;try{j=JSON.parse(t)}catch(e){continue}if(j.v>SYV||j.pv>3){old=1;continue}if(j.v!==SYV||!isO(j.m))continue;if(j.lv>netV&&!SY.asked){SY.asked=1;try{NA.fetchLearn()}catch(e){}}
    for(const [k,r] of Object.entries(newer(SY.meta,j.m)))if(!got[k]||got[k][0]<r[0]){got[k]=r;who=String(j.who||"").slice(0,12)}}
  if(old)return "old";if(!Object.keys(got).length)return 0;
  const o=flat(S,F,RC),o0={...o},was={};for(const k in got)if(SY.meta[k])was[k]=SY.meta[k][0];for(const k in got){if(got[k][1]===0)delete o[k];else o[k]=got[k][2]}
  const u=unflat(o,S,F,RC),nr=new Set([...u.RC.filter(x=>x.status==="ok").map(x=>x.r.n),...RC.filter(x=>x.pack&&x.r).map(x=>x.r.n),...REC.map(r=>r.n),...QUICK.map(r=>r.n)]);
  // 이 폰이 아직 못 배운 요리가 식단에 있으면 요리를 먼저 받는다
  if(u.S.plan)for(const m of Object.values(u.S.plan.meals||{}))for(const e of m.d||[])if(isDish(e)&&!nr.has(e.r)&&!u.S.packOff?.length&&!(SY.miss>2)){SY.miss=(SY.miss||0)+1;try{NA.fetchLearn()}catch(e){}return "wait"}
  SY.miss=0;SY.auto++;
  try{S=mergeS(u.S);F=u.F;RC=u.RC;for(const k in got){SY.meta[k]=[got[k][0],got[k][1]];if(got[k][0]>SY.top)SY.top=got[k][0]}
    withPacks();markPick();ensurePlan();saveLocal()}finally{SY.auto--}
  if(!SY.join)syTell(got,o0,was,who);
  render();if(setTab===7&&curTab===4)renderSet();return Object.keys(got).length;
}
function syTry(){if(!SY.wait||!syFree())return;const L=SY.wait;SY.wait=null;let r;try{r=syMeld(L)}catch(e){console.error(e);r="bad"}if(r==="wait")SY.wait=L;else if(typeof r==="string")syErr(r);else if(SY.err==="old"||SY.err==="bad")syErr("")}
function syErr(e){const was=SY.err;SY.err=e;if(was!==e&&setTab===7)renderSet()}
// 폰 쪽에서 부른다. kind: make join push pull stop
function shareBack(kind,code,data){
  const ok=code==="ok"||code==="same";
  if(kind==="push"){if(ok){SY.need=0;SY.last=Date.now()}syErr(ok?"":code);if(code==="gone")syEnd();return}
  if(kind==="pull"){if(!ok){syErr(code);if(code==="gone")syEnd();return}SY.last=Date.now();if(SY.err!=="old")syErr("");if(code==="ok"){SY.others=data.length;SY.wait=data;syTry()}if(SY.need&&!SY.pushT)syPush(0);return}
  SY.busy="";
  if(kind==="make"){SY.msg=ok?"":SYERR[code]||SYERR.net;if(ok&&!SY.meta){SY.meta={};syCommit();sySend();SY.code=NA.shareCode();saveLocal();toast("준비됐습니다. 이제 상대 폰을 연결하세요.")}else if(ok)toast("새 열쇠로 바꿨습니다. 상대 폰에도 저절로 전해집니다.")}
  if(kind==="join"){SY.msg=ok?"":SYERR[code]||SYERR.net;
    if(ok){try{localStorage.setItem(LS+"-before",JSON.stringify({S,F,RC:RC.filter(x=>!x.pack)}))}catch(e){}
      const own={};for(const k in S.set)if(MINE.test(k))own[k]=S.set[k];SY.meta={};SY.top=0;S={...S,set:{...DEF(),...own},plan:null,checks:{},orders:[],chans:[],packOn:[],packOff:[],mall:undefined};F=[];RC=RC.filter(x=>x.pack);
      SY.join=1;let r;try{r=syMeld(data)}finally{SY.join=0}if(typeof r==="string"&&r!=="wait"||!r){SY.meta=null;NA.shareStop(false);SY.msg=SYERR[r]||SYERR.bad;const b=localStorage.getItem(LS+"-before");if(b)restore(b)}
      else{if(r==="wait")SY.wait=data;SY.others=data.length;S.set.hi=1;sySend();closeSheet();toast("연결했습니다. 이제 두 폰이 같은 냉장고를 봅니다.")}}}
  if(kind==="stop")toast("함께 쓰기를 끝냈습니다. 이 폰의 자료는 그대로입니다.");
  renderSet();
}
function syEnd(){SY.meta=null;SY.code="";SY.wait=null;clearTimeout(SY.pushT);SY.pushT=0;NA.shareStop(false);saveLocal();SY.msg=SYERR.gone;if(setTab===7)renderSet()}
setInterval(()=>{if(!syOn()||document.hidden)return;syTry();if(SY.later&&Date.now()-SY.autoAt>6e5)syPush(1);if(++SY.n%8===0)syPull()},3000);SY.n=0;
document.addEventListener("visibilitychange",()=>{if(!syOn())return;if(document.hidden){if(SY.pushT)sySend()}else syPull()});
const qrSvg=t=>{const q=qrcode(0,"L");q.addData(t,"Byte");q.make();const n=q.getModuleCount();let d="";for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+4} ${y+4}h1v1h-1z`;return `<svg viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges" role="img" aria-label="연결 코드" style="width:100%;max-width:340px;background:#fff;border-radius:12px;display:block;margin:0 auto"><path d="${d}" fill="#000"/></svg>`};
async function syPics(n){   // 찍은 사진에서 네모 코드를 찾는다. 사진은 읽고 나서 지운다
  try{return await syFind(n)}finally{NA.shotDrop?.()}
}
async function syFind(n){
  for(let i=n-1;i>=0;i--){const im=await picOf("data:image/jpeg;base64,"+NA.shot(i)),W0=im.naturalWidth||im.width,H0=im.naturalHeight||im.height;
    for(const s of [1000,1600,800,1300,600]){const k=Math.min(1,s/Math.max(W0,H0)),c=document.createElement("canvas");c.width=W0*k|0;c.height=H0*k|0;const x=c.getContext("2d");x.drawImage(im,0,0,c.width,c.height);const r=jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height);if(r?.data?.startsWith("NJ1|"))return syJoin(r.data)}}
  SY.busy="";SY.msg="사진에서 네모 코드를 찾지 못했습니다. 코드가 화면에 꽉 차게 다시 찍어 주세요.";renderSet();
}
function syJoin(t){SY.busy="join";SY.msg="";renderSet();NA.shareJoin(t)}
const TOKURL="https://github.com/settings/personal-access-tokens/new?name=fridge-share&description=%EB%83%89%EC%9E%A5%EA%B3%A0+%EC%8B%9D%EB%8B%A8+%ED%95%A8%EA%BB%98+%EC%93%B0%EA%B8%B0&expires_in=366&gists=write";
const dayAgo=t=>{const m=Math.round((Date.now()-t)/6e4);return m<1?"방금":m<60?m+"분 전":m<1440?Math.round(m/60)+"시간 전":Math.round(m/1440)+"일 전"};
function duoCard(){
  const P=S.set.people.filter(p=>+p.age>=12),row=(k,t,d)=>opt(t,d,[["","누구나"],...P.map(p=>[p.id,p.name])].map(([v,n])=>chip((dutyOf(k)?.id||"")===v,"duty",`data-k="${k}" data-v="${v}"`,esc(n))).join(""));
  return `<div class="card"><h3>부부 설정</h3>${opt("이 폰은 누가 쓰나요?",meP()?"이 폰에는 맡은 일만 알림이 옵니다. 바꾼 것에도 이 이름이 붙습니다.":"고르면 맡은 일만 알림이 오고, 바꾼 것에 이름이 붙습니다.",P.map(p=>chip(S.set.me===p.id,"meis",`data-v="${p.id}"`,esc(p.name))).join(""))}
${row("wd","평일 요리","저녁 준비와 해동 알림이 이 사람 폰에만 갑니다.")}${row("we","주말·쉬는 날 요리","공휴일도 여기에 맞춥니다.")}${row("shop","장보기","장보는 날과 배송 알림이 이 사람 폰에만 갑니다.")}</div>`;
}
const newsCard=()=>syNews.length?`<div class="card"><h3>상대가 바꾼 것</h3>${syNews.slice(0,6).map(n=>`<p style="margin:0"><b>${esc(n.who)}</b> <small class="note">${dayAgo(n.t)}</small><br>${esc(n.x.join(" · "))}</p>`).join("")}</div>`:"";
const shareTab=()=>duoCard()+(syOn()?newsCard():"")+linkTab();
function linkTab(){
  const msg=SY.msg?`<p class="note warnline" role="status"><b>${esc(SY.msg)}</b></p>`:"",b=SY.busy;
  if(syOn()){const t=SY.last?new Date(SY.last):null;
    return `<div class="card"><h3>함께 쓰는 중</h3><p style="margin:0">${SY.err?esc(SYERR[SY.err]||SYERR.net):t?`<b>${t.getHours()}시 ${String(t.getMinutes()).padStart(2,"0")}분</b>에 맞췄습니다.`:"맞추는 중입니다."}</p><p class="note">${SY.others?"다른 폰과 연결돼 있습니다. ":"아직 다른 폰이 연결되지 않았습니다. "}앱을 열어 두면 30초 안에 서로 바뀝니다. 같은 것을 둘이 고치면 나중 것이 남습니다.</p>${SY.err==="key"?`<button data-act="keyweb" data-v="3">새 열쇠 만들기</button><button class="primary" data-act="shmake">복사한 열쇠 넣기</button>`:""}<button data-act="shnow">지금 맞추기</button></div>${msg}
<div class="card"><h3>다른 폰 연결하기</h3>${SY.code?`${qrSvg(SY.code)}<ol class="keys"><li>상대 폰에 이 앱을 설치하고 <b>설정, 부부·함께 쓰기</b>를 여세요.</li><li><b>상대 폰 코드 찍기</b>를 눌러 이 화면을 찍으세요.</li></ol><p class="note">이 코드를 가진 사람은 우리 집 냉장고를 볼 수 있습니다. 사진을 찍어 다른 사람에게 보내지 마세요.</p><button data-act="shcode">코드 숨기기</button>`:'<button class="primary" data-act="shcode">연결 코드 보기</button>'}</div>
<div class="card"><h3>그만 쓰기</h3><p class="note">이 폰의 냉장고와 식단은 그대로 남습니다.</p><button data-act="shstop" data-v="0">이 폰만 빼기</button><button data-act="shstop" data-v="1">모두 끝내고 깃허브 자료 지우기</button></div>`}
  return `<h3>두 폰 연결하기</h3><p class="note">두 폰이 냉장고, 식단, 장보기 체크를 같이 봅니다. 한쪽에서 바꾸면 다른 쪽도 바뀝니다. 자료는 내 깃허브에 잠근 채로 두고, 연결한 폰만 열 수 있습니다.</p>${msg}
<div class="card"><h3>상대가 이미 시작했다면</h3><p class="note">상대 폰의 <b>설정, 부부·함께 쓰기</b>에 나온 네모 코드를 찍으면 됩니다. 이 폰의 냉장고와 식단은 상대 폰 것으로 바뀝니다.</p><button class="primary" data-act="shcam" ${b?"disabled":""}>${b==="join"?"연결하는 중":"상대 폰 코드 찍기"}</button><details><summary>사진이 안 되면</summary><p class="note" style="margin-top:8px">폰 카메라로 코드를 비춰 나온 글자를 복사한 뒤 누르세요.</p><button data-act="shpaste" ${b?"disabled":""}>복사한 코드로 연결</button></details></div>
<div class="card"><h3>내가 먼저 시작하기</h3><ol class="keys"><li><b>깃허브 열쇠 만들기</b><span class="note">필요한 칸은 미리 채워져 있습니다. 맨 아래 Generate token을 누르고, 나온 글자를 복사하세요.</span><button data-act="keyweb" data-v="3">깃허브 열기</button></li><li><b>돌아와서 누르기</b><button class="primary" data-act="shmake" ${b?"disabled":""}>${b==="make"?"확인하는 중":"복사한 열쇠로 시작"}</button></li></ol><p class="note">이 열쇠는 깃허브의 짧은 글(Gist)만 쓸 수 있고 저장소는 건드리지 못합니다. 1년 뒤 끝나면 새로 넣으면 됩니다.</p></div>${(()=>{try{return localStorage.getItem(LS+"-before")}catch(e){}})()?'<button class="mini" data-act="shundo">연결하기 전 자료로 돌아가기</button>':""}`;
}
