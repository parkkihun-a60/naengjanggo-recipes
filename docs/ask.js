// 폰 앱에서 Claude에게 바로 묻기. 열쇠는 폰 쪽에만 있고, 여기서는 있는지 없는지만 안다
const AIM={s:["보통","claude-sonnet-5-6",2,10],o:["꼼꼼히","claude-opus-5-6",4,20],h:["가볍게","claude-haiku-5-5",.1,.5]};   // 이름, 모델, 읽기·쓰기 100만 토큰 값(달러). 2026-12 공식 요금
const AI={
  n:0,wait:new Map(),
  on(){try{return !!(NA?.keyHas&&NA.keyHas())}catch(e){return false}},
  kind:()=>/^[so]$/.test(S.set.aim)?S.set.aim:"s",max:()=>[5,10,30].includes(S.set.aimax)?S.set.aimax:10,
  used(){const m=today().slice(0,7),u=S.set.ai;return u?.m===m?u:{m,n:0,c:0}},
  spend(k,i,o){const u={...AI.used()};u.c=Math.round((u.c+((+i||0)*AIM[k][2]+(+o||0)*AIM[k][3])/1e6)*1e5)/1e5;S.set.ai=u;saveS()},
  count(){const u={...AI.used()};u.n++;S.set.ai=u;saveS()},
  ask(prompt,pics,part,o={}){return new Promise((ok,no)=>{
    if(AI.used().c>=AI.max())return no({code:"limit"});
    const id=++AI.n,k=o.k||AI.kind();AI.wait.set(id,{ok,no,part,k});NA.askAI(id,JSON.stringify({model:AIM[k][1],prompt,pics,effort:o.effort}))})},
  async json(prompt,pics,part,o){const r=await AI.ask(prompt+"\n다른 말 없이 JSON 하나로만 답하세요.",pics||[],part,o),v=readJson(r.text||"")||(r.stop==="max_tokens"?mend(r.text):null);if(!v)throw {code:"bad"};return v},
  stop(){if(!AI.wait.size)return false;for(const w of AI.wait.values())w.no({code:"stop"});AI.wait.clear();NA.stopAI();return true}
};
const AIERR={key:"열쇠가 맞지 않거나 기한이 지났습니다. 설정의 'AI 열쇠'에서 새 열쇠를 넣어 주세요.",money:"받아 둔 금액을 다 썼거나 아직 연결되지 않았습니다. 설정의 'AI 열쇠'에서 이용 금액을 확인해 주세요.",limit:"이 앱에 정해 둔 한 달 금액에 닿아 멈췄습니다. 설정의 'AI 열쇠'에서 늘릴 수 있습니다.",busy:"지금은 붐벼서 답을 받지 못했습니다. 잠시 뒤 다시 눌러 주세요.",net:"인터넷이 끊겨 답을 받지 못했습니다. 연결을 확인하고 다시 눌러 주세요.",server:"Claude 쪽에 잠시 문제가 있습니다. 잠시 뒤 다시 눌러 주세요.",big:"사진이 너무 큽니다. 장수를 줄여 다시 해 주세요.",pic:"사진이 지워졌습니다. 다시 골라 주세요."};
const aiErr=e=>AIERR[e?.code]||"답을 읽지 못했습니다. 다시 눌러 주세요.";
function aiPart(id,n){AI.wait.get(id)?.part?.(n)}
// 멈춘 뒤에 온 답도 쓴 양은 적어 둔다
function aiDone(id,t){let r={};try{r=JSON.parse(t)}catch(e){r={err:"bad"}}const w=AI.wait.get(id);AI.wait.delete(id);if(r.in||r.out)AI.spend(w?.k||AI.kind(),r.in,r.out);if(w)r.err?w.no({code:r.err}):w.ok(r)}
// 너무 길어 끝이 잘린 답: 온전히 적힌 항목까지만 살린다
function mend(t){const s=String(t||""),a=s.indexOf("{");let b=s.length;for(let i=0;a>=0&&i<40;i++){b=s.lastIndexOf("}",b-1);if(b<=a)break;try{const v=JSON.parse(s.slice(a,b+1)+"]}");if(Array.isArray(v.items)&&v.items.length)return v}catch(e){}}return null}
// 세로로 긴 캡처는 글자가 뭉개지지 않게 차례로 자른다
async function slices(src){
  const g=await picOf(src),w=g.width,h=g.height;if(h<=w*2.4)return [];const n=Math.min(6,Math.ceil(h/(w*1.9))),out=[];
  for(let i=0;i<n;i++){const y=Math.round(h/n*i),hh=Math.min(h-y,Math.round(h/n+w*.12)),k=Math.min(1,2000/Math.max(w,hh)),c=document.createElement("canvas");c.width=Math.round(w*k);c.height=Math.round(hh*k);c.getContext("2d").drawImage(g,0,y,w,hh,0,0,c.width,c.height);out.push(c.toDataURL("image/jpeg",.86))}
  return out;
}
// 앱: 사진 한 장마다 전체와 확대한 조각을 같이 묻고, 온 답을 하나로 합친다
async function naSee(){
  const o=SH,text=o.m==="text",have=haveOf(o),keep={items:o.items||[],raw:o.raw||[]};let names=[];try{names=JSON.parse(NA.plan(!text))}catch(e){}
  if(!names.length)return toast("사진이 지워졌습니다. 다시 골라 주세요.");
  const me={...o,step:"busy",ai:1,msg:"사진에서 찾는 중"};openSheet(me);
  const by=[];for(const n of names)(by[+n[0]]=by[+n[0]]||[]).push(n);const im=by.filter(Boolean);
  if(text)for(let i=0;i<im.length;i++)try{const c=await slices("data:image/jpeg;base64,"+NA.shotOf(im[i][0]));if(c.length)im[i]=c}catch(e){}
  if(SH!==me)return;
  me.sent=im.flat().map(n=>()=>n.startsWith("data:")?n:"data:image/jpeg;base64,"+NA.shotOf(n));
  const off=im.map((_,i)=>im.slice(0,i).flat().length),got=im.map(()=>0),res=[];let at=0,done=0,err=null,last=0;
  const say=now=>{if(SH!==me)return;me.msg=im.length>1?`사진에서 찾는 중 (${done}/${im.length}장 끝)`:"사진에서 찾는 중";me.got=got.reduce((a,b)=>a+b,0);if(now||Date.now()-last>400){last=Date.now();drawSheet()}};
  AI.count();NA.keepOn(true);
  const work=async()=>{while(at<im.length&&!/^(key|money|limit|stop)$/.test(err?.code||"")){const i=at++;
    try{const v=await AI.json(SEEASK(have,planText(im[i].map((_,j)=>({w:text||!j}))),homeOf(),pastOf()),im[i],n=>{got[i]=n;say()}),r=readSeen(v);if(text)r.items.forEach(x=>{x.box=null;x.img=0});res.push([r,off[i]])}catch(e){err=e?.code?e:{code:"bad"}}
    done++;say(1)}};
  await Promise.all([work(),work(),work()]);if(!$("cookm")?.open)NA.keepOn(false);if(SH!==me)return;
  if(!res.length)return openSheet({...me,...keep,ai:0,step:"done",msg:aiErr(err),fail:err?.code||"bad"});
  SH={...me,...keep,ai:0,fail:""};showFound(joinSeen(res.sort((a,b)=>a[1]-b[1])),true,err?`사진 ${im.length}장 가운데 ${res.length}장만 읽었습니다. ${aiErr(err)}`:"");
}
// ───── 설정: AI 열쇠 ─────
let keyMsg="",keyBusy=false;
function keyDone(r){
  keyBusy=false;keyMsg=r==="ok"?"":{none:"복사한 열쇠가 없습니다. sk-ant-로 시작하는 글자를 복사한 뒤 눌러 주세요.",admin:"관리자용 열쇠입니다. API keys 화면에서 만든 열쇠를 복사해 주세요.",key:"맞지 않는 열쇠입니다. 끝까지 복사됐는지 확인하거나 새로 만들어 주세요.",net:"인터넷이 끊겨 확인하지 못했습니다. 다시 눌러 주세요.",save:"이 폰의 안전한 곳에 저장하지 못했습니다. 폰을 껐다 켠 뒤 다시 해 주세요."}[r]||"확인하지 못했습니다. 잠시 뒤 다시 눌러 주세요.";
  renderSet();if(SH?.t==="photo")drawSheet();if(r==="ok")toast("열쇠를 넣었습니다. 이제 사진을 앱에서 바로 찾습니다.");
}
function keyTab(){
  if(!AI.on())return `<div class="card"><h3>사진을 앱에서 바로 찾기</h3><p class="note">Claude 열쇠(API 키)를 한 번 넣어 두면, Claude 앱에 다녀오거나 답을 복사하지 않아도 됩니다. 열쇠가 없어도 지금 방식은 그대로 쓸 수 있습니다.</p>
<ol class="keys"><li><b>이용 금액 받기</b><span class="note">Claude Max 요금제라면 매달 받는 금액이 있습니다. API credits에서 Link organization을 누르세요. 다른 요금제는 이 금액이 없어 따로 돈이 듭니다.</span><button data-act="keyweb" data-v="1">신청 화면 열기</button></li>
<li><b>열쇠 만들기</b><span class="note">Create key를 누르고 이름을 '냉장고'로 적은 뒤, 나온 열쇠를 복사하세요. 한 번만 보여 줍니다.</span><button data-act="keyweb" data-v="2">열쇠 화면 열기</button></li>
<li><b>여기에 넣기</b><span class="note">복사한 채로 돌아와 누르면 됩니다. 직접 적을 것은 없습니다.</span><button class="primary" data-act="keyput" ${keyBusy?"disabled":""}>${keyBusy?"확인하는 중":"복사한 열쇠 넣기"}</button></li></ol>${keyMsg?`<p class="note warnline" role="status"><b>${esc(keyMsg)}</b></p>`:""}</div>
<p class="note">열쇠는 이 폰 안에 잠가 두고 백업 파일에도 넣지 않습니다. 비밀번호와 같으니 다른 사람에게 보내지 마세요.</p>`;
  const u=AI.used(),k=AI.kind();
  return `<div class="card"><h3>사진을 앱에서 바로 찾기</h3><p style="margin:0"><b>열쇠가 들어 있습니다.</b> 이번 달 사진 찾기 ${u.n}번, 약 ${u.c.toFixed(2)}달러</p><p class="note">이 앱에서 쓴 양으로 어림한 값입니다.</p><button data-act="keyweb" data-v="1">받은 이용 금액 확인하기</button>
<div class="opt"><b>얼마나 자세히 볼까</b><span class="note">꼼꼼히는 더 좋은 모델로 보고, 금액이 두 배쯤 듭니다.</span><div class="chips">${["s","o"].map(x=>chip(k===x,"aim",`data-v="${x}"`,AIM[x][0])).join("")}</div></div>
<div class="opt"><b>한 달에 여기까지만</b><span class="note">이 금액에 닿으면 앱이 스스로 멈춥니다.</span><div class="chips">${[5,10,30].map(x=>chip(AI.max()===x,"aimax",`data-v="${x}"`,x+"달러")).join("")}</div></div></div>
<div class="card"><h3>열쇠 바꾸기</h3><div class="row"><button data-act="keyput" ${keyBusy?"disabled":""}>${keyBusy?"확인하는 중":"복사한 새 열쇠 넣기"}</button><button data-act="keydel">열쇠 지우기</button></div>${keyMsg?`<p class="note warnline" role="status"><b>${esc(keyMsg)}</b></p>`:""}<p class="note">지우면 예전처럼 Claude 앱에 다녀오는 방식으로 돌아갑니다.</p></div>`;
}
