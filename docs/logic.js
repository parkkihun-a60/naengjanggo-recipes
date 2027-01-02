// 계산 파일: 날짜, 식구, 칸, 식단 짜기, 장보기, 기한 점검. 화면은 app.js
if(typeof require!=="undefined"&&typeof ING==="undefined")Object.assign(globalThis,require("./data.js"),require("./food.js"));
if(typeof require!=="undefined"&&typeof HP==="undefined")Object.assign(globalThis,require("./health.js"));
if(typeof require!=="undefined"&&typeof LV==="undefined")Object.assign(globalThis,require("./skill.js"));
if(typeof require!=="undefined"&&typeof PRICE==="undefined")Object.assign(globalThis,require("./price.js"));
if(typeof require!=="undefined"&&typeof DIET==="undefined")Object.assign(globalThis,require("./veg.js"));
if(typeof require!=="undefined"&&typeof TOOLS==="undefined")Object.assign(globalThis,require("./tool.js"));
if(typeof require!=="undefined"&&typeof HOL==="undefined")Object.assign(globalThis,require("./cal.js"));
if(typeof require!=="undefined"&&typeof leftG==="undefined")Object.assign(globalThis,require("./stock.js"));
if(typeof require!=="undefined"&&typeof heatOf==="undefined")Object.assign(globalThis,require("./taste.js"));
if(typeof require!=="undefined"&&typeof ingB==="undefined")Object.assign(globalThis,require("./lack.js"));
const iso=d=>{const x=new Date(d);x.setMinutes(x.getMinutes()-x.getTimezoneOffset());return x.toISOString().slice(0,10)};
const today=()=>iso(new Date());
// 날짜 셈은 하루를 숫자 하나로 바꿔 한다. 식단을 짤 때 수십만 번 부른다
const dnM=new Map(),dsM=new Map(),dnOf=s=>{let v=dnM.get(s);if(v===undefined){v=typeof s==="string"&&/^\d{4}-\d\d-\d\d$/.test(s)?Math.round(Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8))/864e5):NaN;dnM.set(s,v)}return v};
const addDays=(s,n)=>{const v=dnOf(s)+n;if(!(Math.abs(v)<1e6)){const d=new Date(s+"T00:00:00");d.setDate(d.getDate()+n);return iso(d)}let r=dsM.get(v);if(!r)dsM.set(v,r=new Date(v*864e5).toISOString().slice(0,10));return r};
const diff=(a,b)=>dnOf(a)-dnOf(b);
const dow=s=>{const v=dnOf(s);return Number.isNaN(v)?NaN:((v+4)%7+7)%7};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

// ───── 설정 ─────
// 식구: age 나이대, g 성별(m/f/빈칸), wd·we 평일·주말에 집에서 먹는 끼니(b 아침 l 점심 d 저녁)
const DEF=()=>({people:[{id:"p1",name:"아빠",g:"m",age:"30",wd:"d",we:"ld"},{id:"p2",name:"엄마",g:"f",age:"30",wd:"d",we:"ld"}],
  spice:1,avoid:[],avoidMore:[],cook:[0,1,2,3,4,5,6],life:{},side:3,noti:{am:8,pm:16,night:20},cui:[...CUI],
  wd:{max:20,n:1},we:{max:0,n:2},                                              // 요리 시간 한도(0 제한 없음), 평일 새 반찬 수, 주말에 미리 만들 가짓수
  ms:{wd:{b:"E",l:"E",d:"T"},we:{b:"E",l:"E",d:"P"}},                          // 끼니 방식: T 밥상, E 간편식, P 특식
  shelves:[{id:"s1",name:"냉장1",type:"냉장"},{id:"s2",name:"냉장2",type:"냉장"},{id:"s3",name:"냉동1",type:"냉동"},{id:"s4",name:"냉동2",type:"냉동"},{id:"s0",name:"실온 보관",type:"실온"}],
  units:[{id:"u1",name:"우리 집 냉장고",rows:[{h:3,ids:["s1","s2"]},{h:2,ids:["s3","s4"]}]}]});
const STYLE={T:"밥상",E:"간편식",P:"특식"};
const TYPES=["냉장","냉동","김치냉장고","실온"];
const cold=t=>t==="냉장"||t==="김치냉장고";
// ───── 냉장고 모양 ─────
// 냉장고 한 대 = 위에서 아래로 줄(rows), 줄마다 높이 h(1~4)와 왼쪽부터의 칸(ids). 칸의 이름·종류는 set.shelves에 있다
const FORMS={four:["4칸",[[3,"냉장","냉장"],[2,"냉동","냉동"]]],french:["3칸",[[3,"냉장","냉장"],[2,"냉동"]]],side:["양문형",[[4,"냉동","냉장"]]],bottom:["위 냉장",[[3,"냉장"],[2,"냉동"]]],top:["위 냉동",[[1,"냉동"],[3,"냉장"]]],
five:["서랍 2단",[[3,"냉장","냉장"],[1,"냉동"],[1,"냉동"]]],kim4:["김치칸 포함",[[3,"냉장","냉장"],[2,"냉동","김치냉장고"]]],kimchi:["김치냉장고",[[2,"김치냉장고"],[1,"김치냉장고"],[1,"김치냉장고"]]],one:["한 칸",[[3,"냉장"]]]};
const SHORT={"냉장":"냉장","냉동":"냉동","김치냉장고":"김치"};
const AUTO=/^(냉장|냉동|김치)\d*$|^\d+번 칸$/;
const rowsOf=(set,u)=>u.rows.map(w=>[w.h,...w.ids.map(id=>set.shelves.find(s=>s.id===id)?.type)]);
// 칸 순서를 그림 순서와 맞추고, 직접 지은 이름이 아니면 냉장1·냉장2처럼 번호를 붙인다
function tidyShelves(set){
  const by=id=>set.shelves.find(s=>s.id===id),inU=set.units.flatMap(u=>u.rows.flatMap(w=>w.ids)).map(by).filter(Boolean),n={},tot={};
  for(const s of inU)tot[s.type]=(tot[s.type]||0)+1;
  set.shelves=[...inU.map(s=>{n[s.type]=(n[s.type]||0)+1;return AUTO.test(s.name)?{...s,name:SHORT[s.type]+(tot[s.type]>1?n[s.type]:"")}:s}),...set.shelves.filter(s=>s.type==="실온")];
  return set;
}
// 모양 바꾸기: 같은 종류의 칸은 이어 쓴다. 없어진 칸의 id를 돌려준다
function applyForm(set,uid,rows){
  const u=set.units.find(x=>x.id===uid),old=u.rows.flatMap(w=>w.ids).map(id=>set.shelves.find(s=>s.id===id)).filter(Boolean),left=[...old];
  u.rows=rows.map(([h,...t])=>({h,ids:t.map(type=>{const i=left.findIndex(s=>s.type===type);if(i>=0)return left.splice(i,1)[0].id;const s={id:newId("s"),name:SHORT[type],type};set.shelves=[...set.shelves,s];return s.id})}));
  const gone=left.map(s=>s.id);set.shelves=set.shelves.filter(s=>!gone.includes(s.id));tidyShelves(set);return gone;
}
// 모양 정보가 없던 예전 설정: 종류별로 한 줄에 둘씩 놓는다
function makeUnits(set){
  const rows=[];for(const t of ["냉장","냉동","김치냉장고"]){const a=set.shelves.filter(s=>s.type===t);for(let i=0;i<a.length;i+=2)rows.push({h:t==="냉장"?3:2,ids:a.slice(i,i+2).map(s=>s.id)})}
  set.units=[{id:"u1",name:"우리 집 냉장고",rows}];return tidyShelves(set);
}

// 이름으로 요리 찾기. 모르는 음식은 이름만으로 기한을 짐작한다
let FIND=()=>null;const setFind=f=>{FIND=f};const findRec=n=>FIND(n)||{n,ing:[]};

// ───── 칸 ─────
const shelf=(set,it)=>set.shelves.find(s=>s.id===it.shelf);
const typeOf=(set,it)=>shelf(set,it)?.type||it.loc||"냉장";
const isRaw=n=>["고기","해산물"].includes(ING[n]?.[0]||typeof careOf==="function"&&careOf(n)?.cat);
// 익힌 음식은 위쪽, 생고기·생선은 아래쪽 칸
function bestShelf(set,type,raw,name){
  let a=set.shelves.filter(s=>s.type===type);
  if(type==="냉장"&&name==="김치")a=set.shelves.filter(s=>s.type==="김치냉장고").concat(a);
  if(!a.length&&type!=="냉동")a=set.shelves.filter(s=>cold(s.type));
  if(a.length>2&&ING[name]?.[0]==="달걀·유제품"&&type==="냉장")return a[Math.floor(a.length/2)];
  return a.length?(raw?a[a.length-1]:a[0]):null;
}
function shelfLife(name,type,kind,set){
  const l=kind==="dish"?dishLifeN(name,set):ingLife(name,set);
  return type==="냉동"?l.z||30:kind==="dish"&&type==="실온"?0:l.f;
}
let idn=0;const newId=p=>p+Date.now().toString(36)+(idn++).toString(36)+Math.floor(Math.random()*1e5).toString(36);
function newItem(set,name,now,o={}){
  const kd=kn(name);name=bn(name);  const g=ING[name],kind=o.kind||"raw";
  const sh=o.shelf?set.shelves.find(s=>s.id===o.shelf):bestShelf(set,placeOf(name)==="실온"?"실온":"냉장",isRaw(name),name);
  const type=sh?.type||"냉장";
  const it={id:newId("i"),n:name,kind,c:kind==="dish"?"요리":(o.cat||g?.[0]||"가공·반찬"),shelf:sh?.id||"",buy:now,exp:addDays(now,o.days??shelfLife(kd&&KIND[name]?.[kd]?name+"#"+kd:name,type,kind,set))};
  if(kd&&KIND[name]?.[kd])it.kd=kd;if(kind==="dish")it.por=o.por||1;else if(o.g>0)it.g=it.g0=Math.round(o.g);
  return it;
}
// 칸 옮기기. 종류가 바뀌면 기한도 다시 계산
function moveItem(set,it,id,now){
  const from=typeOf(set,it),to=set.shelves.find(s=>s.id===id);if(!to)return;
  it.shelf=id;if(it.nx)return;   // 기한을 모르는 것은 옮겨도 그대로
  if(from===to.type||(cold(from)&&cold(to.type)))return;
  if(to.type==="냉동"){it.exp=addDays(now,shelfLife(idOf(it),"냉동",it.kind,set));delete it.cut;delete it.e0}
  else if(from==="냉동"){it.exp=addDays(now,it.kind==="dish"||!isRaw(it.n)?2:1);it.thaw=1}   // 녹인 것은 하루 이틀
}
const canFreeze=(it,recs)=>it.kind==="dish"?((recs.find(r=>r.n===it.n)||{pr:2}).pr===2):(!ING[it.n]||!!FRZ[it.n]);

// ───── 요리 거르기 ─────
function avoidWords(set){return (set.avoid||[]).flatMap(a=>AVOID[a]||[a]).concat(set.avoidMore||[])}
function avoided(r,words){
  if(r.al&&words.some(w=>w[0]==="@"?w==="@해산물"&&/생선|새우|참치|연어/.test(r.al):r.al.includes(w.replace("=",""))))return true;   // 완제품 속 성분
  return words.some(w=>w[0]==="@"?r.ing.some(([n])=>(ING[n]?.[0]||r.cats?.[n])===w.slice(1)):w[0]==="="?r.ing.some(([n])=>n===w.slice(1)):r.ing.some(([n])=>n.includes(w))||(r.s||"").includes(w)||r.own&&(r.steps||[]).some(t=>t.includes(w))||r.n.includes(w));
}
const isFav=(r,set)=>!!set.fav?.includes(r.n),isBan=(r,set)=>!!set.ban?.includes(r.n);   // 즐겨찾는 메뉴, 거르는 메뉴
// 맵기는 0~10(p.ht). 예전의 세 단계(p.sp)로 고른 것은 어른 5, 아이 2처럼 옮겨 본다
const spOf=(p,set)=>{if(p.ht>=0)return Math.min(10,+p.ht);const k=+p.age<12,o=p.sp??(k?1:set.spice);return o>1?(k?5:8):o?(k?2:5):0},maxSp=set=>Math.max(...set.people.map(p=>spOf(p,set)));     // 식구마다 먹는 맵기
const fits=(r,set)=>heatOf(r)<=maxSp(set)&&dietOK(r,set)&&toolOK(r,set)&&!avoided(r,avoidWords(set));                           // 맵기와 피할 음식
// 식단에 쓰는 요리: 영상에서 배웠거나 직접 넣고 고친 요리만(set.src!=="all"). 앱에 처음부터 든 요리는 그 자리에 배운 요리가 모자랄 때만 쓴다
const learned=r=>!r.lib&&!!(r.ch||r.own||r.my);
// 공공 레시피 창고(lib)의 요리는 직접 고르거나 해 먹은 적이 있을 때만 식단에 쓴다. lib=1이면 마땅한 것이 적을 때 보태어 보여 준다
function onlyLearn(L0,set,min=12,lib=0){const L=L0.filter(r=>!r.lib||isFav(r,set)||set.did?.[r.n]);if(lib&&L.length<4)return [...onlyLearn(L,set,min),...L0.filter(r=>!L.includes(r)).slice(0,12)];if(set.src==="all")return L;const n={},lrn=r=>learned(r)||!!set.did?.[r.n];for(const r of L)if(lrn(r))for(const x of r.ro||"")n[x]=(n[x]||0)+1;return L.filter(r=>lrn(r)||isFav(r,set)||![...(r.ro||"")].some(x=>(n[x]||0)>=min))}
// 재료표와 순서가 어긋난 요리는 저절로 식단에 넣지 않는다
const allowed=(r,set)=>!(typeof holes==="function"&&holes(r).length)&&fits(r,set)&&!isBan(r,set)&&cutOK(r,set);
// 평일의 공휴일은 주말처럼, 주말인데 평일처럼 바꾼 날은 평일처럼
const dayType=d=>restDay(d)?"we":"wd";
const isOff=(set,d)=>!!set.off?.includes(d);   // 사용자가 고른 요리 안 하는 날
const isCook=(set,d)=>!isOff(set,d)&&(restDay(d)===wknd(d)?set.cook.includes(dow(d)):(restDay(d)?[0,6]:[1,2,3,4,5]).some(x=>set.cook.includes(x)));
// 시간 여유가 있다고 고른 쉬는 날(set.free: 날짜들). 그날만 오래 걸리는 요리와 넉넉한 밀프렙으로 짠다
const isFree=(set,c)=>!!set.free?.includes(c)&&dayType(c)==="we";
const freeRun=d=>{let a=d,b=d;for(let i=0;i<6&&dayType(addDays(a,-1))==="we";i++)a=addDays(a,-1);for(let i=0;i<6&&dayType(addDays(b,1))==="we";i++)b=addDays(b,1);const o=[];for(let x=a;x<=b;x=addDays(x,1))o.push(x);return o};
const FREEN=4,weN=(set,c)=>isFree(set,c)?Math.max(FREEN,set.we.n):set.we.n;
// 여유 있는 날에 더 쳐 주는 점수: 공들이는 요리, 얼려 두기 좋은 요리
const freeScore=(r,role,far)=>role==="A"||role==="E"&&!far?0:Math.max(-1.5,Math.min(3.2,(r.t-25)/12))+(far&&r.pr===2?.5:0);
const inTime=(r,set,c)=>{const m=isFree(set,c)?0:set[dayType(c)].max;return !m||dayT(r,set,cookLv(set,dayType(c)))<=m};          // 만드는 날의 시간 한도
// 참고하는 유튜버의 요리를 얼마나 자주 넣을지: 2 자주, 1 가끔, 0 쉬기
// 유튜버가 여럿이면 몫을 나눠 갖는다. 모두 합쳐 다섯에 넷까지만 채우고 나머지는 기본 요리로 둔다
let CH=[],CHK=1;const setChans=a=>{CH=a||[];const t=CH.reduce((s,c)=>s+(c.w===2?.5:c.w===1?.2:0),0);CHK=t>.8?.8/t:1};
const chW=r=>{const c=r.ch&&CH.find(x=>x.id===r.ch);return c?c.w:null};
const resting=r=>chW(r)===0;

const DAY=k=>k.slice(0,10),MEAL=k=>k.slice(10);

// ───── 누가 먹나 ─────
// 평소 설정에서 그날만 바꾼 사람(plan.ex)을 뒤집는다
// p.skip: 매주 빠지는 끼니. "3d"는 수요일 저녁
const usual=(p,k)=>(p[dayType(DAY(k))]||"").includes(MEAL(k)),regular=(p,k)=>usual(p,k)&&!p.skip?.includes(dow(DAY(k))+MEAL(k));
const eaters=(set,plan,k)=>isOff(set,DAY(k))?[]:set.people.filter(p=>regular(p,k)!==!!plan.ex?.[k]?.includes(p.id));
const goneAt=(set,plan,k)=>{if(isOff(set,DAY(k)))return [];const e=eaters(set,plan,k);return set.people.filter(p=>usual(p,k)&&!e.includes(p))};
// 하루만 바꿔 둔 사람은, 평소 설정이나 쉬는 날을 바꿔도(fn) 먹기로 한 대로 둔다. 안 그러면 넣었던 사람이 거꾸로 빠진다
function keepEat(set,plan,now,fn){const W=[];for(const k in plan.ex)if(DAY(k)>=now&&!isOff(set(),DAY(k)))for(const i of plan.ex[k]){const p=set().people.find(x=>x.id===i);if(p)W.push([k,i,eaters(set(),plan,k).includes(p)])}fn();for(const [k,i,on] of W)setEat(set(),plan,k,i,on)}
// 그 끼니에 먹게(on) 또는 빠지게 맞춘다. 바뀐 것이 있으면 true
function setEat(set,plan,k,id,on){const p=set.people.find(x=>x.id===id);if(!p||isOff(set,DAY(k))||eaters(set,plan,k).includes(p)===on)return false;const x=plan.ex[k]=plan.ex[k]||[],i=x.indexOf(id);i<0?x.push(id):x.splice(i,1);if(!x.length)delete plan.ex[k];return true}
// 매주 빠지기를 켜고 끈다. 그날만 따로 바꿔 둔 것이 거꾸로 뒤집히지 않게 같이 맞춘다
function setSkip(set,plan,id,wm,on){const p=set.people.find(x=>x.id===id);if(!p)return;const S0=new Set(p.skip||[]);if(S0.has(wm)===on)return;const was={};for(const k in plan.ex)if(dow(DAY(k))+MEAL(k)===wm)was[k]=eaters(set,plan,k).includes(p);on?S0.add(wm):S0.delete(wm);p.skip=[...S0];if(!p.skip.length)delete p.skip;
  for(const k in was){const x=(plan.ex[k]||[]).filter(i=>i!==id);if(regular(p,k)&&!was[k]&&!on||!regular(p,k)&&was[k]&&!usual(p,k))x.push(id);if(x.length)plan.ex[k]=x;else delete plan.ex[k]}}
const weight=(set,plan,k)=>eaters(set,plan,k).reduce((a,p)=>a+share(p),0)*(set.por||1);   // set.por: 우리 집 요리 양(적게 0.85)
// 그 끼니를 먹는 사람 가운데 가장 안 맵게 먹는 사람에 맞춘 맵기
const capOf=(set,plan,k)=>{const a=eaters(set,plan,k);return a.length?Math.min(...a.map(p=>spOf(p,set))):maxSp(set)};
const isDish=e=>e.st!=="base";
const sidesOf=ml=>ml.d.filter(e=>isDish(e)&&findRec(e.r).ro?.includes("B")).length;
// 밥상에 반찬이 적으면 한 가지를 더 넉넉히 먹는다
const mul=(ml,e)=>ml.t==="T"&&findRec(e.r).ro?.includes("B")?[1,1.2,1,1][Math.min(3,sidesOf(ml))]:1;   // 반찬이 하나뿐일 때만 조금 넉넉히

// ───── 만드는 묶음 ─────
const bk=e=>e.c+"|"+e.r;
let batC=null;   // 화면을 한 번 그리는 동안만 쓰는 기억. render()가 켜고 끈다
function batches(plan,set){
  if(batC&&batC.p===plan&&batC.s===set&&batC.m)return batC.m;const m={};
  for(const k of Object.keys(plan.meals).sort())for(const e of plan.meals[k].d){
    if(e.st==="base"||e.st==="stock")continue;
    const b=m[bk(e)]||(m[bk(e)]={key:bk(e),r:e.r,c:e.c,uses:[],amt:0,keepF:0,keepZ:0}),w=weight(set,plan,k)*mul(plan.meals[k],e);
    b.uses.push(k);b.amt+=w;if(e.st==="fridge")b.keepF+=w;if(e.st==="freeze")b.keepZ+=w;
  }
  if(batC&&batC.p===plan&&batC.s===set)batC.m=m;return m;
}
// 요리하는 차례: 날짜, 그날 안에서는 아침 점심 저녁
const bOrd=(a,b)=>a.c<b.c?-1:a.c>b.c?1:(x=>x(a)-x(b))(x=>x.uses[0]?.slice(0,10)===x.c?"bld".indexOf(x.uses[0][10]):3);
const half=x=>Math.max(.5,Math.ceil(x*2-.3)/2);
const cooksOn=(plan,set,date)=>Object.values(batches(plan,set)).filter(b=>b.c===date);

// 식단을 어디까지 짤지
const HZ=34;   // 월간 화면을 채우려고 다섯 주를 미리 짠다
function horizon(set,now){
  if(set.cook.length===7)return addDays(now,HZ);
  let last=now;for(let i=HZ-6;i<=HZ;i++)if(isCook(set,addDays(now,i)))last=addDays(now,i);
  while(isCook(set,addDays(last,1)))last=addDays(last,1);
  while(!isCook(set,addDays(last,1)))last=addDays(last,1);
  const cap=addDays(now,HZ+7);return last>cap?cap:last;
}
// 만들고 gap일 뒤에 먹을 때 냉장이면 되는지, 얼려야 하는지, 둘 다 안 되는지. 음식마다 다르다
function keep(r,gap,set){if(!r||r.pr===0)return null;const l=dishLife(r,set);return gap<=l.f?"fridge":r.pr===2&&l.z>=gap?"freeze":null}
const stOf=(r,c,d,set)=>c===d?"fresh":keep(r,diff(d,c),set);

// ───── 식단 짜기 ─────
// ───── 장보는 날 ─────
// set.shop: 장보는 요일들. 없으면 토요일, 빈 배열이면 그때그때 산다
const shopOf=set=>set.shop||[6];
// 그날 아침까지는 지난번에 산 재료로 먹는다
// set.cuts: 주문만 나눠 받는 날 {d:[날짜], w:1이면 그 요일마다}. 식단은 건드리지 않는다
const isCut=(set,d)=>{const c=set.cuts;return !!c?.d?.length&&(c.w?c.d.some(x=>dow(x)===dow(d)&&x<=d):c.d.includes(d))};
// set.mv: 이번만 옮긴 장보는 날 {"원래 날":"바꾼 날"}. 요일 설정과 식단은 그대로 둔다
const shopDay=(set,d)=>shopOf(set).includes(dow(d))&&!set.mv?.[d]||!!set.mv&&Object.values(set.mv).includes(d);
const buyDay=(set,d)=>shopDay(set,d)||isCut(set,d);
const cutsIn=(set,a,b)=>{const o=[];if(set.cuts?.d?.length)for(let d=addDays(a,1);d<=b;d=addDays(d,1))if(isCut(set,d)&&!(shopDay(set,d)&&!rngOf(set,a)))o.push(d);return o};
const boughtOn=(set,c,now,m)=>{const S=shopOf(set);if(!S.length)return c;let d=m==="b"?addDays(c,-1):c;for(let i=0;i<14&&d>now;i++){if(buyDay(set,d))return d;d=addDays(d,-1)}return now<c?now:c};
const nextShop=(set,d)=>{if(!shopOf(set).length)return null;for(let i=0;i<20;i++){const x=addDays(d,i);if(shopDay(set,x))return x}return null};
// 산 날부터 요리하는 날까지 버티나. 0 냉장으로 됨, 1 얼려야 함, 2 못 버팀
function holds(n,set,F,c,now,m,r){
  if(!ING[n]&&!LIFEX[n]?.[1]||placeOf(n)==="실온"||leftOn(F,n,c,0,r)!==null)return 0;
  const g=diff(c,boughtOn(set,c,now,m)),l=ingLife(r?idFor(r,n):n,set);return g<=l.f?0:l.z>=g?1:2;
}
// it.from: 주문해 두고 아직 안 온 것. 오는 날부터 있는 것으로 센다(wait: 오기 전에 쓸 것도 이미 산 것으로 봄)
function leftOn(F,name,date,wait,r){
  let b=null;for(const it of F)if(it.kind!=="dish"&&it.n===name&&(!r||kindOk(it,r))){if(it.from>date){if(!wait)continue;b=Math.max(b||0,0);continue}const l=diff(it.exp,date);if(l>=0&&(b===null||l>b))b=l}return b;
}
// 집에 있는 것도 양이 있다. 앞 요리들이 다 쓴 재료는 없는 것으로 본다(양을 모르면 넉넉한 것으로)
const stillOn=(ctx,F,n,c,r)=>{const l=leftOn(F,n,c,0,r);if(l===null||!ctx.eat?.[n])return l;const q=ctx.stk[n]??(ctx.stk[n]=leftG(F,n,ctx.now)??0);return ctx.eat[n]>=q*.85?null:l};
// 글로 부탁한 것(wish.js)
const WNO1=(r,k)=>typeof wishNo==="function"&&wishNo(r,DAY(k),MEAL(k)),WPT=(r,k)=>typeof wishPt==="function"?wishPt(r,DAY(k),MEAL(k)):0;
function scoreRec(r,c,ctx,set,F,rand,role,m){
  let s=rand()*.6+(typeof micPt==="function"?micPt(r):0)+(r.vk?.2:0)-stale(r,ctx)+healthScore(r,set,dayType(c),m)+lvScore(r,cookLv(set,dayType(c)));
  // 냉장고에 있는 재료: 기한이 가까울수록 먼저. 이미 다른 요리에 잡힌 재료는 조금만
  let sh=0;const on=[];
  for(const [n] of r.ing){const l=stillOn(ctx,F,n,c,r),used=ctx.ing[n]||[];if(l!==null)on.push(used.length?.6:l<=2?6:l<=4?4.5:l<=8?2:1);
    else if(ING[n]&&ING[n][1]<=14&&used.some(x=>Math.abs(x-ctx.i)<=5))sh+=.7}   // 이번에 사는 재료를 이어 써서 남기지 않게
  on.sort((a,b)=>b-a).forEach((v,j)=>{s+=v>=4?v*(j<2?1:.6):v*(j<2?1:j<3?.5:.2)});   // 급한 재료는 다 세고, 오래가는 재료는 두 가지까지만 제대로 센다
  s+=Math.min(sh,1.4)+packScore(r,c,ctx,set,F);
  if(ctx.now&&shopOf(set).length)for(const [n] of r.ing){const h=holds(n,set,F,c,ctx.now,m,r);s-=h===2?6:h*.3}
  s+=dietScore(r,set,role)+rateScore(r,set,dayType(c))-(HP(r).na>1200&&set.people.some(p=>saltOf(p)===0&&!lowNa(p))?.8:0);
  if(monthsOf(r))s+=1;else if(inMonth(r,c))s+=.5;   // 여기까지 왔으면 제철이다. 철이 지나기 전에 조금 더 자주
  if(set.thrift)s-=Math.max(-1.5,Math.min(4,(dishWon(r)[0]-(WONMID[role]||1500))/700));
  const i=ctx.i,n=ctx.ev.filter(e=>e[1]===r.p&&Math.abs(e[0]-i)<=3).length;
  if(r.p==="fish")s+=n<2?2.5:-2;else if(r.p!=="veg"&&n>=3)s-=1.2*(n-2);
  const last=ctx.cu[role]||[];if(role!=="S"&&role!=="B")last.slice(-3).forEach((x,j)=>{if(x===r.cu)s-=1+j*.7});   // 나라를 돌려 가며
  s+=famScore(r,ctx,i);
  if(role==="E"){const f=r.n.match(FAMI)?.[0];if(f)for(const n in ctx.use)if(n!==r.n&&n.includes(f)&&gapOf(ctx,n,i)<=5)s-=3}   // 볶음밥 다음에 또 볶음밥은 피한다
  const w=chW(r);
  if(typeof wayPt==="function")s+=wayPt(r,set);
  if(isFav(r,set))s+=10;   // 냉장고에 있는 재료 두 가지를 쓰는 요리에는 진다
  else if(w!==null)s+=!w?-9:((ctx.ch[r.ch]||0)+1)/(ctx.tot+1)<=(w===2?.5:.2)*CHK+.04?6:-2;
  else if(r.own)s+=3;else for(const x of CH)if(x.w&&x.likes?.includes(r.n))s+=x.w===2?2:.7;
  return s;
}
// 최근 한 달 안에 먹은 요리는 뒤로 미룬다. 한 번도 안 나온 요리가 먼저 온다. 즐겨찾기는 그대로
const stale=(r,ctx)=>{const g=gapOf(ctx,r.n,ctx.i);return g>=35?0:Math.min(3.5,(35-g)/7)};
// 없는 것으로 적어 둔 특별한 양념(유자청 등)이 드는 요리는 덜 고른다
const seaPen=(r,set,F)=>{if(typeof seaKeyOf!=="function"||!set.sea)return 0;let p=0;for(const n of seaKeyOf(r))if(set.sea[n]===0&&!seaHome(n,F,set))p+=2;return p};
// 점수가 거의 같은 요리들 가운데 하나를 고르게 뽑는다. 늘 1등만 고르면 같은 요리만 나온다
const SPREAD=1.5,NEAR=4.5;
function draw(L,rand){
  let bs=-1e9;for(const x of L)if(x[1]>bs)bs=x[1];let best=null,bk=-1e9;
  for(const [r,s] of L){if(s<bs-NEAR)continue;const k=s-Math.log(-Math.log(Math.min(1-1e-9,Math.max(1e-9,rand()))))*SPREAD;if(k>bk){bk=k;best=r}}
  return best;
}
const WONMID={B:900,S:1300,E:2300,P:3300,A:800};   // 자리마다 보통 드는 1인분 재료값
// 요리의 종류. 이름만 다르고 같은 종류(된장국 다음 날 또 된장국)가 이어지지 않게 하고, 한동안 안 먹은 종류를 먼저 올린다
const FAMR=[/볶음밥|플로프|잠발라야/,/덮밥|동$/,/비빔밥/,/김밥|주먹밥|초밥|쌈밥/,/솥밥|영양밥|밥$/,/죽$/,/카레|마살라/,/파스타|스파게티|마카로니|라자냐/,/국수|우동|면$|소바|쌀국수/,/토스트|샌드위치|랩$|버거|무슈|케사디/,/된장국|미소/,/된장찌개|청국장/,/김치찌개/,/순두부/,/고추장찌개|부대찌개/,/수프|차우더/,/미역국/,/국$|탕$/,/찌개|전골|스튜/,/전$|부침/,/달걀말이|계란말이/,/달걀찜|계란찜/,/찜$|수육|보쌈/,/조림/,/구이|스테이크|미트볼|미트로프/,/튀김|가스|강정|탕수/,/샐러드/,/불고기|제육/,/무침|나물/,/볶음/];
const famM=new Map(),famOf=n=>{let f=famM.get(n);if(f===undefined)famM.set(n,f=FAMR.findIndex(x=>x.test(n)));return f};
function famScore(r,ctx,i){
  const f=famOf(r.n);let kp=0;{const q=kinOf(r.n);for(const j of q&&ctx.kin?.[q]||[]){const d=Math.abs(i-j);kp=Math.max(kp,d<=3?3:d<=6?1.8:0)}}if(f<0)return .6-kp;const L=ctx.fam?.[f]||[];let g=99,c=0;for(const j of L){const d=Math.abs(i-j);g=Math.min(g,d);if(d<=6)c++}
  const wide=f>=28?.35:1;return ((g>=14?2:g>=7?1.2:g>=4?.2:g>=2?-1.8:-3.6)-Math.max(0,c-(f>=28?4:1))*.5)*wide-(f>=28||f===19||f===23?kp:kp*.3);
}
const FAMI=/볶음밥|덮밥|주먹밥|샌드위치|토스트|우동|스파게티|파스타|케사디야|부리토|버거|카레|김밥|죽$|타코|피자/;
const FGAP={B:6,S:6,E:6,P:9,A:2};   // 즐겨찾기는 이만큼만 띄우고 다시 올린다
const GAP={B:[9,6,4,2],S:[8,5,3,1],E:[9,6,3,1],P:[20,12,6,2],A:[2,1,0,0]};
function note(ctx,i,r,role){{const q=kinOf(r.n);if(q)(ctx.kin[q]=ctx.kin[q]||[]).push(i)}{const f=famOf(r.n);if(f>=0)(ctx.fam[f]=ctx.fam[f]||[]).push(i)}(ctx.use[r.n]=ctx.use[r.n]||[]).push(i);ctx.ev.push([i,r.p]);ctx.tot++;for(const [n] of r.ing)(ctx.ing[n]=ctx.ing[n]||[]).push(i);if(r.ch)ctx.ch[r.ch]=(ctx.ch[r.ch]||0)+1;(ctx.cu[role]=ctx.cu[role]||[]).push(r.cu)}
function context(plan,set,recs,now,F){
  const ctx={now,eat:{},stk:{},led:F?{}:null,w:0,use:{},fam:{},kin:{},ing:{},ev:[],ch:{},cu:{},tot:0,i:0};
  for(const n in plan.hist||{}){const j=diff(plan.hist[n],now),f=famOf(n);ctx.use[n]=[j];{const q=kinOf(n);if(q)(ctx.kin[q]=ctx.kin[q]||[]).push(j)}if(f>=0)(ctx.fam[f]=ctx.fam[f]||[]).push(j)}
  for(const b of Object.values(batches(plan,set)).sort((a,b)=>a.c<b.c?-1:1)){const r=recs.find(x=>x.n===b.r);if(r){note(ctx,diff(b.c,now),r,r.ro[0]);if(F&&b.c>=now&&!plan.cooked[b.key])packUse(ctx,r,b.c,b.amt,set,F)}}
  return ctx;
}
const gapOf=(ctx,n,i)=>{let g=99;for(const j of ctx.use[n]||[])g=Math.min(g,Math.abs(i-j));return g};
// 냉장고에 있는 만든 음식 중 아직 식단에 안 잡힌 분량
// 냉장고의 '음식'이 정말 끼니에 올릴 만한 것인지. 연유, 술, 이름 모를 병을 밥상에 올리지 않는다
const NOMEAL=/키트|세트|재료|즉석|레토르트|냉동|육수|연유|페트|[가-힣 ]병$|^병|통$|봉지|봉투|용기|뚜껑|상자|팩$|소스|드레싱|양념|시럽|잼$|청$|즙$|가루|분말|주스|음료|우유|두유|커피|콜라|사이다|탄산|생수|^물|물$|보리차|녹차|^차$|^술|술$|맥주|소주|와인|막걸리|위스키|청주|사케|버터|치즈|크림|젤리|사탕|초콜릿|과자|아이스크림|영양제|홍삼|약$|모름|정체|이름/;
const ISMEAL=/국$|국밥|찌개|탕$|전골|스튜|수프|스프|찜$|조림|볶음|무침|나물|반찬|장아찌|구이|튀김|부침|전$|산적|갈비|불고기|제육|잡채|수육|족발|보쌈|치킨|돈가스|돈까스|커틀릿|탕수육|만두|떡볶이|순대|밥$|김밥|초밥|죽$|덮밥|카레|짜장|짬뽕|라면|국수|우동|냉면|파스타|스파게티|피자|샌드위치|토스트|버거|샐러드|계란말이|달걀말이|계란찜|달걀찜|오믈렛|스테이크|미트볼|동그랑땡|떡갈비|회$|이유식/;
const iceDish=n=>{const r=findRec(n);return r.ing?.length&&!r.like?r.pr===2:dishLifeN(n,null).z>0};   // 얼려 두었다 먹어도 되는 음식
const recKnown=n=>!!findRec(n).ing?.length;   // 앱에 만드는 법이 있는 요리
const noMeal=n=>NOMEAL.test(String(n).replace(/(크림|치즈|버터|양념|소스|우유)\s?(?=[가-힣])/g,""));   // 크림수프, 치즈돈가스의 앞말은 재료가 아니라 음식 이름이다
const mealLike=n=>!!findRec(n).ing?.length||!noMeal(n)&&ISMEAL.test(n);
// 이름만 아는 음식이 밥상에서 맡을 자리
const stockRole=n=>findRec(n).ro||(/국$|찌개|탕$|전골|스튜|수프|스프/.test(n)&&!/탕수/.test(n)?"S":/밥$|죽$|카레|짜장|짬뽕|라면|국수|우동|냉면|파스타|스파게티|피자|샌드위치|토스트|버거/.test(n)?"E":"B");
function freeStock(plan,set,F,now){
  const a=F.filter(i=>i.kind==="dish"&&i.exp>=now&&mealLike(i.n)).map(i=>({n:i.n,por:i.por,exp:i.exp,c:i.buy})).sort((x,y)=>x.exp<y.exp?-1:1);
  for(const [k,ml] of Object.entries(plan.meals))if(!plan.ate[k])for(const e of ml.d)if(e.st==="stock"||isDish(e)&&plan.cooked[bk(e)]&&!(e.st==="fresh")){
    let w=weight(set,plan,k)*mul(ml,e);for(const x of a)if(x.n===e.r&&w>0){const t=Math.min(w,x.por);x.por-=t;w-=t}}
  return a;
}
function fillPlan(plan,set,F,recs,now,seed){
  setDays(set);
  for(const x of ["meals","cooked","ate","ex","force","hist","log"])plan[x]=plan[x]||{};
  const end=horizon(set,now),rand=rng(seed),M=plan.meals,ok=onlyLearn(recs.filter(r=>r.ro&&!r.raw&&!(isEZ(r)&&(r.q||!isFav(r,set)))&&!EVONLY.test(r.n)&&allowed(r,set)&&!resting(r)),set);   // 날생선은 직접 고를 때만
  // 지난 끼니는 기록으로 옮기고, 먹을 사람이 없는 끼니는 비운다
  for(const k of Object.keys(M)){
    if(DAY(k)<now){plan.log[k]={t:M[k].t,d:M[k].d.map(e=>e.r)};for(const e of M[k].d)if(isDish(e)&&!(plan.hist[e.r]>e.c))plan.hist[e.r]=e.c||DAY(k);delete M[k];continue}
    if(DAY(k)>addDays(now,HZ+10)||!eaters(set,plan,k).length){delete M[k];continue}
    // 기한 설정이 바뀌었으면 냉장·냉동을 다시 나눈다
    M[k].d=M[k].d.filter(e=>!(isDish(e)&&e.st==="stock"&&!e.x&&!mealLike(e.r)));   // 예전에 잘못 올린 것
    if(!plan.ate[k]&&M[k].d.some(isDish)&&!M[k].d.some(e=>isDish(e)&&(e.st!=="stock"||recKnown(e.r)))){delete M[k];continue}   // 이름만 아는 음식으로만 된 끼니는 다시 짠다
    M[k].d=M[k].d.filter(e=>{if(!isDish(e)||e.st==="stock"||e.c<now||plan.cooked[bk(e)])return true;const r=recs.find(x=>x.n===e.r),st=r&&stOf(r,e.c,DAY(k),set);if(st)e.st=st;return !!st});
    if(!M[k].d.some(isDish))delete M[k];
  }
  for(const x of ["ate","ex","force"])for(const k in plan[x])if(DAY(k)<now)delete plan[x][k];
  for(const k in plan.cooked)if(DAY(k)<addDays(now,-20))delete plan.cooked[k];
  for(const k in plan.log)if(DAY(k)<addDays(now,-62))delete plan.log[k];
  for(const n in plan.hist)if(diff(now,plan.hist[n])>40)delete plan.hist[n];
  for(const n in plan.out||{})if(plan.out[n]<now)delete plan.out[n];for(const k in plan.sub||{})if(k.slice(0,10)<addDays(now,-9))delete plan.sub[k];

  let TB={k:"",L:[],near:[],t:"T"};const seat=r=>!TB.k||!offT(TB.t,r)&&seatOK(r,TB.L,TB.near),onT=e=>{if(e&&isDish(e)){const r=recs.find(x=>x.n===e.r);if(r&&!TB.L.includes(r))TB.L.push(r)}return e};
  let cap=2;const ctx=context(plan,set,recs,now,F),extra={},stock=freeStock(plan,set,F,now);
  const B=Object.values(batches(plan,set)).map(b=>({...b,rec:recs.find(x=>x.n===b.r),ds:b.uses.map(DAY)})).filter(b=>b.rec);
  for(const b of B)if(b.keepF+b.keepZ&&prepDay(set,b.c))extra[b.c]=(extra[b.c]||0)+1;
  const HK=heldKin(plan,set,F,now),okR={};   // 역할별로 미리 나눠 둔 요리
  const pick=(role,c,d,test,m)=>{
    const i=ctx.i=diff(c,now),T=r=>c!==d||role==="A"||inTime(r,set,c)||(r.own||isFav(r,set))&&role==="P"||isFav(r,set)&&dayT(r,set,cookLv(set,dayType(c)))<=set[dayType(c)].max+10,C=r=>set.cui.includes(r.cu)||r.own;
    const lv=cookLv(set,dayType(c));
    let fit=(okR[role]=okR[role]||ok.filter(r=>r.ro.includes(role))).filter(r=>inSeason(r,c)&&heatOf(r)<=cap&&!outBan(plan,r,c,F)&&!(TB.k&&WNO1(r,TB.k))&&r.ro.includes(role)&&(!m||r.m.includes(m))&&test(r)&&(lvOK(r,lv)||isFav(r,set)));   // 그날 요리하는 사람이 할 만한 것만
    if(shopOf(set).length){const a=fit.filter(r=>r.ing.every(([n])=>holds(n,set,F,c,now,c===d?m:"",r)<2));if(a.length>3)fit=a}   // 한 번에 사 둔 재료로 그날까지 되는 것만
    {const a=fit.filter(r=>!heldAt(HK,r.n,d));if(a.length)fit=a}   // 만들어 둔 것과 같은 음식은 새로 만들지 않는다
    let pool=[];
    // 초보·초중은 시간을 길게 잡으니, 같은 것을 되풀이하기보다 한도를 8분까지 넘긴다
    const mx=set[dayType(c)].max,T8=r=>dayT(r,set,lv)<=mx+8&&C(r),slow=lv&&lv<3&&mx&&c===d;
    for(const g of GAP[role])for(const f of [r=>T(r)&&C(r),...(slow?[T8]:[]),T])if(!pool.length)pool=fit.filter(r=>f(r)&&gapOf(ctx,r.n,i)>=(isFav(r,set)?Math.min(g,FGAP[role]):g));
    const nx=c===d&&mx&&!isFree(set,c)&&pool.length<30?new Set(fit.filter(r=>!T(r)&&C(r)&&dayT(r,set,lv)<=mx+5&&gapOf(ctx,r.n,i)>=GAP[role][0])):null;if(nx?.size&&pool.length)pool=pool.concat([...nx]);
    if(!pool.length)pool=fit.filter(T);if(!pool.length&&role!=="P")pool=fit.filter(r=>r.t<=20);
    if(TB.k){let a=pool.filter(seat);if(a.length<3){const b=fit.filter(r=>T(r)&&C(r)&&seat(r)&&gapOf(ctx,r.n,i)>=(GAP[role][2]||1));if(b.length>a.length)a=b}if(a.length)pool=a;else pool=pool.filter(r=>!TB.L.some(o=>mixBad(r,o)));if(m==="b"&&c===d&&mtOf(set,TB.k)){const v=mtOf(set,TB.k),b=pool.filter(r=>trait(r).hand<=v&&trait(r).all<=v*2);if(b.length)pool=b;else{const z=fit.filter(r=>seat(r)&&trait(r).hand<=v&&trait(r).all<=v*2&&gapOf(ctx,r.n,i)>=2);if(z.length)pool=z}}}
    const LS=[];for(const r of pool){const s=scoreRec(r,c,ctx,set,F,rand,role,m)-(TB.k?tablePen(r,TB.L,TB.near,set,TB.k,TB.t,c===d):0)+(isFree(set,c)&&m!=="b"?freeScore(r,role,c!==d):0)+(TB.k?WPT(r,TB.k):0)-seaPen(r,set,F)-(nx?.has(r)?1:0);LS.push([r,s])}
    return draw(LS,rand);
  };
  const cook=(r,c,d,role)=>{if(!TB.L.includes(r))TB.L.push(r);note(ctx,diff(c,now),r,role);packUse(ctx,r,c,ctx.w,set,F);const b={key:c+"|"+r.n,r:r.n,rec:r,c,role,ds:[d]};B.push(b);if(c!==d)extra[c]=(extra[c]||0)+1;return {r:r.n,c,st:stOf(r,c,d,set)}};
  const reuse=(b,d)=>{b.ds.push(d);if(!TB.L.includes(b.rec))TB.L.push(b.rec);if(b.c>=now)packUse(ctx,b.rec,b.c,ctx.w,set,F);return {r:b.r,c:b.c,st:stOf(b.rec,b.c,d,set)}};
  const prepDays=d=>{const a=[];for(let i=1;i<=7;i++){const c=addDays(d,-i);if(c<now)break;if(prepDay(set,c))a.push(c);else if(a.length)break}return a};
  // 주말에 미리 만들기: 가까운 날부터, 하루 가짓수와 음식 기한을 지키며
  const prep=(role,d,test,m)=>{for(const c of prepDays(d)){if((extra[c]||0)>=weN(set,c))continue;const r=pick(role,c,d,x=>!!keep(x,diff(d,c),set)&&test(x),m);if(r&&keep(r,diff(d,c),set)&&!B.some(b=>b.r===r.n&&b.c===c))return cook(r,c,d,role)}return null};
  const long=x=>isFav(x,set)&&x.pr>0&&set.wd.max&&dayT(x,set,cookLv(set,"wd"))>set.wd.max+10;
  const favPrep=(role,d,test,m)=>set.fav?.length&&dayType(d)==="wd"?prep(role,d,x=>long(x)&&gapOf(ctx,x.n,ctx.i)>=FGAP[role]&&test(x),m):null;
  const have=(role,d,max,m)=>B.filter(b=>b.rec.h<=cap&&b.rec.ro.includes(role)&&b.c<d&&b.ds.length<max&&!b.ds.includes(d)&&b.ds.every(x=>x<d)&&(!m||b.rec.m.includes(m))&&allowed(b.rec,set)&&seat(b.rec)&&!(role==="B"&&heavyB(b.rec))&&!(b.c<now&&!plan.cooked[b.key])&&stOf(b.rec,b.c,d,set)).sort((a,b)=>a.c<b.c?-1:1);
  const heavyB=r=>TB.k&&MEAL(TB.k)==="b"&&TB.t==="T"&&r?.ing&&tkOver([...TB.L.filter(x=>x!==r),r],"b",1.3)>0;
  const nearDay=(n,d)=>[-1,1].some(i=>[..."bld"].some(x=>M[addDays(d,i)+x]?.d.some(e=>e.r===n)||plan.log[addDays(d,i)+x]?.d?.includes(n)));   // 어제나 내일 먹는 것인지
  const fromStock=(role,d,w,m,not=[])=>{const x=stock.find(s=>recKnown(s.n)&&!(TB.t==="T"&&westy(findRec(s.n)))&&!(role==="B"&&s.exp>addDays(d,0)&&heavyB(findRec(s.n)))&&s.por>=w*.6&&(!findRec(s.n).ing||dietOK(findRec(s.n),set))&&!(heatOf(findRec(s.n))>cap)&&s.exp>=d&&!not.includes(s.n)&&!(nearDay(s.n,d)&&(diff(s.exp,d)>1||iceDish(s.n)))&&seat(findRec(s.n))&&stockRole(s.n).includes(role)&&(!m||!findRec(s.n).m||findRec(s.n).m.includes(m)));if(!x)return null;x.por-=w;return onT({r:x.n,c:x.c,st:"stock"})};
  const yesterday=(b,d)=>b.ds[b.ds.length-1]===addDays(d,-1);
  const strong=x=>(dishNut(x)?.[2]||0)>=(vegOnly(set)?7:11),homey=x=>x.cu!=="양";   // 단백질이 넉넉한 주반찬, 집밥 상에 어울리는 것
  const soup=(d,w)=>{
    const s=fromStock("S",d,w);if(s)return s;const nb=x=>!/국밥/.test(x.n);
    if(lowSalt(set,dayType(d))&&"bld".split("").some(m=>[M[addDays(d,-1)+m],M[d+m]].some(x=>x?.d.some(e=>isDish(e)&&findRec(e.r).ro?.includes("S")))))return null;   // 저염이면 국은 하루 걸러
    const fp=favPrep("S",d,()=>true);if(fp)return fp;
    const a=have("S",d,2).filter(x=>homey(x.rec)),b=a.find(x=>!yesterday(x,d));if(b)return reuse(b,d);
    if(dayType(d)==="wd"){const p=prep("S",d,x=>homey(x)&&nb(x));if(p)return p}
    const y=a.find(x=>x.ds.length<2);
    if(!isCook(set,d))return y||a[0]?reuse(y||a[0],d):null;
    const r=pick("S",d,d,x=>(x.t<=25||isFree(set,d)||dayType(d)==="we"&&x.t<=40)&&x.pr>0&&homey(x)&&nb(x));return r?cook(r,d,d,"S"):y?reuse(y,d):null;
  };
  const easy=(d,m,w)=>{
    const s=fromStock("E",d,w,m);if(s)return s;
    if(dayType(d)==="wd"||!isCook(set,d)){
      const a=have("E",d,2,m),b=a.find(x=>!yesterday(x,d));if(b)return reuse(b,d);
      const p=prep("E",d,()=>true,m);if(p)return p;if(a[0]&&!isCook(set,d))return reuse(a[0],d);
    }
    const r=pick("E",d,d,x=>dayType(d)==="we"&&isCook(set,d)||x.t<=(m==="b"?12:15),m)||pick("E",d,d,()=>true,m)||pick("E",d,d,()=>true);return r?cook(r,d,d,"E"):null;
  };
  const base=n=>["김치","김"].filter(x=>!avoidWords(set).some(w=>x.includes(w))).slice(0,n).map(r=>({r,st:"base"}));
  // 특별한 날: 첫 끼와 저녁 가운데 집에서 먹는 끼니에 맞춰 고른다
  const slots=(d,e)=>{const a=[..."bld"].map(m=>[m,eaters(set,plan,d+m)]).filter(x=>x[1].length&&(!e.who||x[1].some(p=>p.id===e.who))),mx=Math.max(0,...a.map(x=>x[1].length));return a.filter(x=>x[1].length>=mx/2).map(x=>x[0])};
  const evAt=(d,m)=>{if(plan.force[d+m])return null;for(const e of eventsOn(set,d)){let s=slots(d,e);if(!s.length&&e.who)s=slots(d,{});if(!s.length)continue;
    const F1=s[0],L1=s[s.length-1],x=F1===L1?(m===F1?e.both||e.first||e.feast:null):m===F1&&e.first?e.first:m===L1?e.feast:null;if(x)return [e,x]}return null};
  const evCook=(d,m,[e,[t,...groups]])=>{
    const lv=cookLv(set,"we"),out=[];let main=null;
    for(const g of groups){
      if(g[0]==="*"){const r=pick("P",d,d,()=>true);if(r){out.push(cook(r,d,d,"P"));main=main||r}continue}
      const a=g.map(n=>recs.find(r=>r.n===n)).filter(r=>r&&heatOf(r)<=cap&&allowed(r,set)&&!out.some(x=>x.r===r.n)),fv=a.find(r=>isFav(r,set)),r=fv||a.find(r=>lvOK(r,lv))||(!main?a.slice().sort((x,y)=>level(x)-level(y))[0]:null);
      if(r){out.push(cook(r,d,d,r.ro[0]));main=main||r}else if(!main)return null;
    }
    return out.length?{t,d:[...out,...(e.id==="dong"||main.ro.includes("E")&&!/떡|만두/.test(main.n)?[]:base(1))],ev:e.id}:null;
  };
  // 이미 짜 둔 식단: 앞으로 올 특별한 날만 비우고 새로 채운다. 끈 날은 되돌린다
  for(let d=addDays(now,1);d<=end;d=addDays(d,1))for(const m of "bld"){const x=M[d+m];if(!x||plan.ate[d+m]||x.d.some(e=>isDish(e)&&plan.cooked[bk(e)]))continue;const e=evAt(d,m);if(e?x.ev!==e[0].id&&!x.evx:x.ev)delete M[d+m]}
  // 끼니 방식을 여럿 골랐으면 가장 오래 안 나온 것부터 돌아가며
  const last={},seen=(d,m,t)=>{(last[dayType(d)+m]=last[dayType(d)+m]||{})[t]=diff(d,now)};
  const styleOf=(d,m)=>{if(m==="d"&&isFree(set,d)&&isCook(set,d))return "P";let a=[...set.ms[dayType(d)][m]];if(a.length>1&&!isCook(set,d))a=a.filter(t=>t!=="P");const h=last[dayType(d)+m]||{};return a.map(t=>[t,h[t]??-99]).sort((x,y)=>x[1]-y[1])[0]?.[0]||"T"};
  let added=0;
  for(let d=now;d<=end;d=addDays(d,1))for(const m of "bld"){
    const k=d+m;if(M[k]){if(!M[k].ev)seen(d,m,M[k].t);continue}const w=weight(set,plan,k);if(!w)continue;ctx.w=w;
    cap=capOf(set,plan,k);
    TB={k:"",L:[],near:[],t:"T"};const ev=evAt(d,m),em=ev&&evCook(d,m,ev);if(em){M[k]=em;added++;continue}
    let t=plan.force[k]||styleOf(d,m),out=[];TB={k,L:[],near:nearOf(plan,k),t};
    const fc=!!plan.force[k];if(t==="P"&&!isCook(set,d)&&!fc)t="T";
    // 만들어 둔 양식 수프는 밥, 김치와 한 상에 놓지 않고 빵이나 달걀 같은 가벼운 양식과 먹는다
    if(t!=="P"&&(m!=="d"||t==="E")){const s=stock.find(s=>recKnown(s.n)&&westy(findRec(s.n))&&stockRole(s.n).includes("S")&&s.por>=w*.6&&s.exp>=d&&!TB.near.some(([i,o])=>!i&&o.n===s.n)&&!(heatOf(findRec(s.n))>cap));
      if(s){TB={k,L:[findRec(s.n)],near:TB.near,t:"E"};const lt=x=>x.cu==="양"&&!x.rc&&!/수프|스튜|파스타|스파게티|리조또|그라탕|국수|면$/.test(x.n)&&trait(x).k!=="국물"&&!mixBad(x,findRec(s.n)),e=pick("E",d,d,x=>lt(x)&&x.t<=25,m)||pick("A",d,d,x=>lt(x)&&x.t<=20)||pick("B",d,d,x=>lt(x)&&x.t<=20);
        if(e){s.por-=w;M[k]={t:"E",d:[{r:s.n,c:s.c,st:"stock"},cook(e,d,d,e.ro[0])]};seen(d,m,"E");added++;continue}TB={k,L:[],near:TB.near,t}}}
    if(t==="P"){
      const r=pick("P",d,d,()=>true)||null;
      if(!r)t="T";else{
        out.push(cook(r,d,d,"P"));
        for(const x of r.w||[]){const y=ok.find(z=>z.n===x&&z.h<=cap);if(y&&seat(y)&&out.length<(cookLv(set,dayType(d))===1?2:3)&&lvOK(y,cookLv(set,dayType(d))))out.push(cook(y,d,d,y.ro[0]))}
        if(out.length===1){const q=pick(r.rc&&r.cu!=="양"&&trait(r).k!=="국물"?"S":r.rc&&r.cu!=="양"?"B":"A",d,d,x=>x.t<=30&&trait(x).k!=="한그릇"&&!/국밥/.test(x.n)&&(r.cu!=="양"||x.cu==="양"||/샐러드|피클/.test(x.n)));if(q)out.push(cook(q,d,d,q.ro[0]))}
        if(r.rc)out.push(...base(1));
      }
    }
    if(t==="T"){
      const so=soup(d,w),sides=[],n=dayType(d)==="we"?Math.max(1,Math.min(2,weN(set,d))):prepDays(d).some(c=>isFree(set,c))?0:set.wd.n,fresh=isCook(set,d)||fc?Math.min(fc?Math.max(1,n):n,set.side):0;
      for(let i=0;i<set.side-fresh;i++){const s=fromStock("B",d,w,null,sides.map(x=>x.r));if(s)sides.push(s)}
      const again=yd=>{for(const b of have("B",d,3).filter(b=>(b.ds.length<2||!strong(b.rec))&&yesterday(b,d)===yd))if(sides.length<set.side-fresh&&!sides.some(e=>e.r===b.r)&&seat(b.rec))sides.push(reuse(b,d))};again(false);   // 어제 먹은 것은 다른 것을 다 찾아본 뒤에
      const on=x=>sides.some(e=>e.r===x.n)||so?.r===x.n,full=x=>m==="b"&&sides.length>0&&heavyB(x),big=()=>m==="b"&&so&&strong(findRec(so.r)),need=()=>sides.some(e=>strong(findRec(e.r)))||big()?x=>!on(x)&&!strong(x)&&!full(x):x=>!on(x)&&strong(x)&&!full(x);   // 아침은 끼니 몫을 넘기면 더 얹지 않는다
      if(sides.length<set.side){const fp=favPrep("B",d,x=>!on(x)&&!full(x)&&dishLife(x,set).f>=2);if(fp)sides.push(fp)}
      // 안 매운 반찬이 이미 있으면, 맵게 먹는 식구 몫으로 사흘에 한 번 매운 반찬 하나를 곁들인다
      const mx=Math.max(...eaters(set,plan,k).map(p=>spOf(p,set))),lo=cap,mild=()=>sides.some(e=>!(heatOf(findRec(e.r))>lo)),hot=x=>heatOf(x)>lo&&!on(x)&&!full(x);
      if(mx>lo&&mild()&&sides.length<set.side){cap=mx;const b=have("B",d,2).find(b=>hot(b.rec));
        if(b)sides.push(reuse(b,d));else if(diff(d,now)-(ctx.hot??-9)>=3){const r=fresh?pick("B",d,d,hot):null,e=r?cook(r,d,d,"B"):prep("B",d,x=>hot(x)&&dishLife(x,set).f>=2);if(e){sides.push(e);ctx.hot=diff(d,now);if(r)ctx.hotFresh=d}}
        cap=lo}
      for(let i=ctx.hotFresh===d?1:0;i<fresh&&sides.length<set.side;i++){const r=pick("B",d,d,need());if(r)sides.push(cook(r,d,d,"B"))}
      while(sides.length<set.side){const p=prep("B",d,x=>need()(x)&&dishLife(x,set).f>=2);if(!p)break;sides.push(p)}again(true);
      // 사진에서 이름만 읽은 반찬은 새로 만드는 것에 곁들이기만 한다. 그것만으로 끼니를 채우지 않는다
      const xs=sides.length&&stock.find(s=>!recKnown(s.n)&&s.por>=w*.3&&s.exp>=d&&stockRole(s.n)==="B");if(xs&&!(sides.length>=set.side+1)){sides.push({r:xs.n,c:xs.c,st:"stock"});xs.por=0}
      if(sides.length)out=[...(so?[so]:[]),...sides,...base(sides.length<2?2:1)];
      else{t="E";const e=easy(d,m,w);if(e)out=[e,...(so&&!mixBad(findRec(e.r),findRec(so.r))?[so]:[])]}
    }else if(t==="E"){const e=easy(d,m,w);if(e)out=[e]}
    if(out.length){M[k]={t,d:out};seen(d,m,t);added++}
  }
  autoSub(plan,set,F,recs,now);plan.end=end;return added;
}
// 미리 만드는 날: 주말에 요리하면 주말, 아니면 요리하는 날 아무 때나
const prepDay=(set,c)=>isCook(set,c)&&(set.cook.some(x=>x===0||x===6)?dayType(c)==="we":true);
const emptyPlan=()=>({v:3,meals:{},cooked:{},ate:{},ex:{},force:{},hist:{},log:{}});
function regen(plan,set,F,recs,now,seed){
  const p=plan||emptyPlan();
  for(const [k,ml] of Object.entries(p.meals))if(!p.ate[k]&&!p.pin?.[k]&&!ml.d.some(e=>e.st==="fresh"&&p.cooked[bk(e)]))delete p.meals[k];
  fillPlan(p,set,F,recs,now,seed);return p;
}

// 요리 안 하는 날 켜고 끄기. 그날 끼니와 그날 만들기로 한 음식이 든 끼니를 비우고, 다시 켜면 그대로 되돌린다
function toggleOff(plan,set,d,now){
  const M=plan.meals,Z=plan.offm=plan.offm||{},did=ml=>ml.d.some(e=>isDish(e)&&e.st==="fresh"&&plan.cooked[bk(e)]);
  if(isOff(set,d)){
    set.off=set.off.filter(x=>x!==d);const od=Object.keys(Z),later=od.slice(od.indexOf(d)+1),sv=Z[d]||{};delete Z[d];   // 먼저 끈 날에 담아 둔 것이 처음 식단이다
    for(const k in sv){if(DAY(k)<now||plan.ate[k]||M[k]&&did(M[k]))continue;
      const w=isOff(set,DAY(k))?DAY(k):sv[k].d.find(e=>isDish(e)&&isOff(set,e.c))?.c;   // 아직 쉬는 다른 날에 걸린 끼니는 그날을 켤 때 되돌린다
      if(w){if(!Z[w]?.[k]||later.includes(w))(Z[w]=Z[w]||{})[k]=sv[k];for(const x of later)if(x!==w)delete Z[x][k];continue}
      for(const x of later)delete Z[x][k];
      if(eaters(set,plan,k).length&&sv[k].d.every(e=>!isDish(e)||e.c>=now||plan.cooked[bk(e)]||e.st==="stock"))M[k]=sv[k]}
    return false}
  const sv={};for(const k of Object.keys(M)){const ml=M[k];if(plan.ate[k]||did(ml)||DAY(k)!==d&&!ml.d.some(e=>isDish(e)&&e.st!=="stock"&&e.c===d&&!plan.cooked[bk(e)]))continue;sv[k]=JSON.parse(JSON.stringify(ml));delete M[k]}
  Z[d]=sv;set.off=[...(set.off||[]),d].sort();return true;
}

// ───── 재료값 ─────
// 온 식구가 그 끼니에 먹는 만큼의 재료값과 어른 1인분 값
function mealWon(plan,set,k){
  const ml=plan.meals[k],w=weight(set,plan,k);if(!ml)return {one:0,all:0};
  let one=0;for(const e of ml.d){if(isDish(e)){one+=dishWon(findRec(e.r))[0]*mul(ml,e)}else{const p=priceOf(e.r),g=e.r==="김"?2:40;if(p)one+=p[0]/p[1]*g}}
  one+=RICEW*mealNut(ml).rice;return {one,all:one*w};
}
// ───── 손으로 바꾸기 ─────
const live=(plan,e,now)=>isDish(e)&&e.st!=="stock"&&e.c>=now&&!plan.cooked[bk(e)];
const usesOf=(plan,e)=>Object.keys(plan.meals).filter(k=>plan.meals[k].d.some(x=>isDish(x)&&x.st!=="stock"&&bk(x)===bk(e))).sort();
const roleIn=(ml,e)=>{const ro=findRec(e.r).ro||"B";return ml.t==="T"?(ro.includes("S")?"S":ro.includes("B")?"B":ro[0]):ml.t==="P"&&ml.d[0]===e?"P":ml.t==="E"&&ml.d[0]===e?"E":ro[0]};
// 식단을 다시 짤 때마다(S.seed) 달라지는 작은 점수. 같은 식단 안에서는 늘 같다
let JS=-1,JM=new Map();
function jit(n){const sd=typeof S!=="undefined"&&S?.seed||0;if(sd!==JS){JS=sd;JM=new Map()}let v=JM.get(n);if(v===undefined){let h=2166136261^sd*2654435761;for(let i=0;i<n.length;i++)h=Math.imul(h^n.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,2246822519);h^=h>>>13;const u=((h>>>0)+.5)/4294967296;JM.set(n,v=Math.max(-2,Math.min(4.5,-Math.log(-Math.log(u))*1.3)))}return v}
function candidates(plan,k,i,set,F,recs,now,role,top=14){
  const ml=plan.meals[k],e=i<0?null:ml.d[i],ro=role||roleIn(ml,e),L=e&&live(plan,e,now),c=L?e.c:DAY(k),us=L?usesOf(plan,e):[k],ctx=context(plan,set,recs,now,F),HK=heldKin(plan,set,F,now),n=ctx.i=diff(c,now);ctx.w=us.reduce((s,u)=>s+weight(set,plan,u),0);
  const TL=dishesAt(plan,k).filter(r=>r.n!==e?.r),NB=nearOf(plan,k);
  return onlyLearn(recs.filter(r=>r.ro?.includes(ro)&&!outBan(plan,r,c,F)&&!us.some(u=>WNO1(r,u))&&!(isEZ(r)&&(r.q||!isFav(r,set)))&&inSeason(r,DAY(k))&&!us.some(u=>plan.meals[u].d.some(x=>x.r===r.n))&&allowed(r,set)&&!resting(r)&&(ro!=="E"||us.every(u=>r.m.includes(MEAL(u))))&&us.every(u=>stOf(r,c,DAY(u),set))),set,4)
    .map(r=>({r,sc:jit(r.n)+scoreRec(r,c,ctx,set,F,()=>0,ro)-seaPen(r,set,F)+WPT(r,k)-tablePen(r,TL,NB,set,k,ml.t,c===DAY(k))-(heldAt(HK,r.n,DAY(k))?14:0)-(offT(ml.t,r)?16:0)-(gapOf(ctx,r.n,n)<7?4:0)-(c===DAY(k)&&!inTime(r,set,c)?5:0)-(us.some(u=>heatOf(r)>capOf(set,plan,u))?8:0)-(lvOK(r,cookLv(set,dayType(c)))||isFav(r,set)?0:4*(level(r)-cookLv(set,dayType(c))))})).sort((a,b)=>b.sc-a.sc).slice(0,top).map(x=>x.r);
}
function setDish(plan,k,i,name,set,now){
  const e=plan.meals[k].d[i],r=findRec(name);
  if(live(plan,e,now)){const key=bk(e);for(const u of usesOf(plan,e))for(const x of plan.meals[u].d)if(isDish(x)&&bk(x)===key){x.r=name;x.st=stOf(r,x.c,DAY(u),set)||"fridge"}}
  else plan.meals[k].d[i]={r:name,c:DAY(k),st:"fresh"};
  delete plan.ate[k];
}
// 같이 만드는 음식에서 한 끼니 몫만 뺀다. 다른 끼니와 다른 음식은 그대로 둔다.
// 반찬이면 그것만 빼고, 국·메인·아침처럼 비면 안 되는 자리는 다른 메뉴를 넣어 이름을 돌려준다
function leaveOut(plan,k,key,set,F,recs,now){
  const ml=plan.meals[k],i=ml?ml.d.findIndex(x=>isDish(x)&&x.st!=="stock"&&bk(x)===key):-1;if(i<0)return null;
  const e=ml.d[i],rn=e.r,ro=roleIn(ml,e),d=DAY(k);
  if(ro!=="B"||ml.d.filter(isDish).length<2)for(const c of [...new Set(isCook(set,d)&&(MEAL(k)!=="b"||dayType(d)==="we")?[d,e.c]:[e.c])]){
    ml.d[i]={r:"\u0001"+rn,c,st:"fresh"};
    const x=candidates(plan,k,i,set,F,recs,now,ro,20).find(r=>r.n!==rn&&!plan.cooked[c+"|"+r.n]&&(c!==d||inTime(r,set,c)));
    if(x){ml.d[i]={r:x.n,c,st:stOf(x,c,d,set)};delete plan.ate[k];return x.n}
  }
  ml.d.splice(i,1);if(!ml.d.some(isDish))delete plan.meals[k];return "";
}
// 대체 식단: 아직 안 만든 음식을 모두 다른 것으로 바꾼 상을 n개 만든다. 같이 만들어 두는 뒤 끼니도 맞춰 바뀐다
function altMeals(plan,k,set,F,recs,now,n=4,pref=null){
  // 새로 만들 것이 없는 끼니(집에 있는 것, 만들어 둔 것만 있는 끼니)도 통째로 바꿀 수 있다
  const any=!plan.meals[k].d.some(e=>live(plan,e,now)),soup=plan.meals[k].t==="T"&&any&&!plan.meals[k].d.some(e=>isDish(e)&&stockRole(e.r).includes("S")),sort=L=>pref?[...L.filter(pref),...L.filter(r=>!pref(r))]:L;
  const out=[],used=new Set(plan.meals[k].d.map(e=>e.r)),pro=x=>(dishNut(x)?.[2]||0)>=11;
  for(let j=0;j<n;j++){
    const p=JSON.parse(JSON.stringify(plan)),ml=p.meals[k];let ch=0;
    for(let i=0;i<ml.d.length;i++){
      const e=ml.d[i];if(!live(p,e,now)&&!(isDish(e)&&(any||e.st==="stock"&&!recKnown(e.r))))continue;
      const old=findRec(e.r),a=sort(candidates(p,k,i,set,F,recs,now,undefined,pref?400:60).filter(r=>!used.has(r.n))),r=(!pref&&pro(old)?a.find(pro):null)||a[0];if(!r)continue;
      used.add(r.n);setDish(p,k,i,r.n,set,now);ch++;
    }
    if(!ch)break;
    if(soup){const r=sort(candidates(p,k,-1,set,F,recs,now,"S",pref?400:60).filter(r=>!used.has(r.n)))[0];if(r&&(!pref||pref(r))){used.add(r.n);ml.d.unshift({r:r.n,c:DAY(k),st:"fresh"})}}
    if(any&&ml.t==="T"&&ml.d.filter(isDish).length<2){const r=sort(candidates(p,k,-1,set,F,recs,now,"B",pref?400:60).filter(r=>!used.has(r.n)))[0];if(r){used.add(r.n);addDish(p,k,r.n)}}
    const more=Object.keys(p.meals).filter(x=>x!==k&&JSON.stringify(p.meals[x])!==JSON.stringify(plan.meals[x])).sort();
    delete ml.ev;p.force[k]=ml.t;out.push({plan:p,ml,more});
  }
  return out;
}
// 끼니를 비운다. 이 끼니에서 만들어 뒤에 또 먹으려던 음식도 함께 뺀다
function dropMeal(plan,k,now){
  const ml=plan.meals[k];if(!ml)return;
  for(const e of ml.d)if(e.st==="fresh"&&live(plan,e,now))for(const u of usesOf(plan,e))if(u!==k&&!plan.ate[u]){const x=plan.meals[u];if(!x.d.some(y=>isDish(y)&&plan.cooked[bk(y)]))delete plan.meals[u];else x.d=x.d.filter(y=>!(isDish(y)&&bk(y)===bk(e)))}
  delete plan.meals[k];
}
function addDish(plan,k,name){const ml=plan.meals[k],i=ml.d.findIndex(e=>!isDish(e));ml.d.splice(i<0?ml.d.length:i,0,{r:name,c:DAY(k),st:"fresh"})}
function dropDish(plan,k,i){plan.meals[k].d.splice(i,1);if(!plan.meals[k].d.some(isDish))delete plan.meals[k]}
// 레시피를 끼니에 넣기: 특식·간편식은 그 끼니의 주인공으로, 반찬·국은 한 자리로
function putRec(plan,k,name,set,now){
  const r=findRec(name),ro=r.ro||"B";let ml=plan.meals[k];
  if(/[PE]/.test(ro)&&!ro.includes("B")){plan.meals[k]={t:ro.includes("P")?"P":"E",d:[{r:name,c:DAY(k),st:"fresh"},...(r.rc&&ro.includes("P")?[{r:"김치",st:"base"}]:[])]};plan.force[k]=plan.meals[k].t;return}
  const i=ml.d.findIndex(e=>isDish(e)&&roleIn(ml,e)===(ro.includes("S")?"S":"B")&&live(plan,e,now)&&e.st==="fresh");
  if(i>=0)ml.d[i]={r:name,c:DAY(k),st:"fresh"};else addDish(plan,k,name);
}

// ───── 요리 못 하는 날 ─────
const MAXEZ=set=>set.ez??2;   // 한 주에 몇 번까지: 0이면 버튼을 감춘다
// 그날까지 이레 동안 냉동·간편식으로 때운 끼니 수(이 끼니는 빼고)
function ezUsed(plan,k){
  const d=DAY(k),a=addDays(d,-6),q=n=>!!findRec(n)?.q;let c=0;
  for(const x in plan.meals)if(x!==k&&DAY(x)>=a&&DAY(x)<=d&&plan.meals[x].d.some(e=>q(e.r)))c++;
  for(const x in plan.log||{})if(!plan.meals[x]&&DAY(x)>=a&&DAY(x)<=d&&plan.log[x].d.some(q))c++;
  return c;
}
const freshOf=(plan,k,now)=>(plan.meals[k]?.d||[]).filter(e=>live(plan,e,now)&&e.c===DAY(k));   // 그날 새로 만들 음식
// 미룰 수 있는 가장 가까운 날의 같은 끼니
function delayTo(plan,k,set,now){
  const ml=plan.meals[k];if(!ml||ml.ev||!freshOf(plan,k,now).length)return "";
  for(let i=1;i<=2;i++){const d=addDays(DAY(k),i),x=d+MEAL(k),m=plan.meals[x];
    if(d>plan.end||!isCook(set,d)||!eaters(set,plan,x).length||m?.ev||plan.ate[x]||plan.ex?.[x]||(m?.d||[]).some(e=>isDish(e)&&(plan.cooked[bk(e)]||findRec(e.r).q)))continue;
    if(freshOf(plan,k,now).every(e=>inTime(findRec(e.r),set,d)||dayType(d)===dayType(DAY(k))))return x}
  return "";
}
function pushMeal(plan,k,to,set,now){
  const ml=plan.meals[k],d1=DAY(k),d2=DAY(to),keepers=[];
  for(const e of ml.d){
    if(!isDish(e)){keepers.push({...e});continue}
    if(live(plan,e,now)&&e.c===d1){
      const r=findRec(e.r);keepers.push({r:e.r,c:d2,st:"fresh"});
      for(const u of usesOf(plan,e))if(u!==k&&u!==to&&!plan.ate[u]){const x=plan.meals[u],y=x.d.find(z=>isDish(z)&&bk(z)===bk(e)),st=DAY(u)>d2?stOf(r,d2,DAY(u),set):"";
        if(st){y.c=d2;y.st=st}else if(x.d.some(z=>isDish(z)&&plan.cooked[bk(z)]))x.d=x.d.filter(z=>z!==y);else delete plan.meals[u]}
    }else if(e.st==="stock")keepers.push({...e});
    else{const st=stOf(findRec(e.r),e.c,d2,set);if(st)keepers.push({r:e.r,c:e.c,st})}
  }
  delete plan.meals[k];dropMeal(plan,to,now);plan.meals[to]={t:ml.t,d:keepers};plan.force[to]=ml.t;
}
// 이 끼니를 name으로 바꾼다. to가 있으면 하려던 음식을 그 끼니로 옮긴다
function easyMeal(plan,k,name,to,set,now){
  if(to)pushMeal(plan,k,to,set,now);else dropMeal(plan,k,now);
  plan.meals[k]={t:"E",d:[{r:name,c:DAY(k),st:"fresh"}],ez:1};plan.force[k]="E";
}
const inFridge=(F,n,d,r)=>F.some(i=>i.kind!=="dish"&&i.n===n&&i.exp>=d&&(!r||kindOk(i,r)));
// 10분이면 되는 집밥: 냉장고에 있는 재료로 되는 것부터
function fastHome(plan,k,set,F,recs,now,n=3){
  const d=DAY(k),lv=cookLv(set,dayType(d)),miss=r=>r.ing.filter(([x])=>!inFridge(F,x,d,r)).length;
  return recs.filter(r=>r.ro?.includes("E")&&!isEZ(r)&&!r.raw&&r.m.includes(MEAL(k))&&lvTime(r,lv)<=13&&allowed(r,set)&&inSeason(r,d)&&!plan.meals[k]?.d.some(e=>e.r===r.n)).map(r=>({r,m:miss(r)})).sort((a,b)=>a.m-b.m||lvTime(a.r,lv)-lvTime(b.r,lv)||a.r.n.localeCompare(b.r.n,"ko")).slice(0,n);
}
// 냉동·간편식: 몸에 나은 등급부터, 같은 등급이면 집에 있는 것부터
function easyList(plan,k,set,F){
  const d=DAY(k);
  return QUICK.filter(r=>r.m.includes(MEAL(k))&&allowed(r,set)).map(r=>({r,g:ezGrade(r),miss:r.ing.filter(([x])=>!inFridge(F,x,d,r)).map(x=>x[0])})).sort((a,b)=>a.g-b.g||a.miss.length-b.miss.length||a.r.na-b.r.na);
}

// ───── 영양: 사람마다 ─────
const riceOf=(t,names)=>names[0]==="오곡밥"?0:t==="T"?1:findRec(names[0]).rc||0;
// 한 끼에 어른 1인분 기준으로 먹는 값 [열량, 탄수화물, 단백질, 지방, 채소g]
function mealNut(ml){
  const t=[0,0,0,0,0];let miss=0,na=0,naS=0,sug=0,sn=0,snS=0;
  for(const e of ml.d){if(!isDish(e)){const v=NUT[e.r],g=e.r==="김"?2:40;v.forEach((x,i)=>t[i]+=x*g/100);na+=e.r==="김"?20:220;continue}
    const u=dishNut(findRec(e.r)),m=mul(ml,e);if(!u){miss++;continue}u.forEach((x,i)=>t[i]+=x*m);const h=HP(findRec(e.r));na+=h.na*m;sug+=h.sug*m;sn+=(h.sn||0)*m;if(h.soup){naS+=h.na*m;snS+=(h.sn||0)*m}}
  const r=riceOf(ml.t,ml.d.map(e=>e.r));RICE.forEach((x,i)=>t[i]+=x*r);
  return {n:t,miss,rice:r,na,naS,sug,sn,snS};
}
const mealAt=(plan,k)=>plan.meals[k]||(plan.log?.[k]?.d?{t:plan.log[k].t,d:plan.log[k].d.map(r=>({r,st:r==="김"||r==="김치"?"base":"log"})),past:1}:null);
// 그날들 동안 식구마다 집에서 먹은 양의 하루 평균과 하루 기준 대비 %
function peopleNut(plan,set,days){
  return set.people.map(p=>{const s=[0,0,0,0,0],sh=share(p),rf=riceF(p);let meals=0,on=0,na=0;
    for(const d of days){let any=0;for(const m of "bld"){const ml=mealAt(plan,d+m);if(!ml||!eaters(set,plan,d+m).some(x=>x.id===p.id))continue;any=1;meals++;const u=mealNut(ml);u.n.forEach((x,i)=>s[i]+=(x+RICE[i]*u.rice*(rf-1))*sh);const c=Math.max(0,1-tgtOf(p));na+=(u.na-u.sn*c-(leavesSoup(p)?(u.naS-u.snS*c)*.4:0))*sh}on+=any}
    const b=daily(p),a=s.map(x=>on?x/on:0);return {p,meals,on,na:on?na/on:0,avg:a,base:b,pc:b.map((x,i)=>Math.round(a[i]/x*100))}});
}

// ───── 포장에 맞추기 ─────
// 가게는 요리에 쓸 만큼만 팔지 않는다. 한 번 장본 것끼리 모아 포장 수를 정하고, 금방 상하는 재료는 요리 양을 포장에 맞춘다
const shelfD=n0=>{const n=bn(n0);return KNOW[n0]?.f??ING[n]?.[1]??(typeof careOf==="function"&&careOf(n)?.d)??30};
const catOf=(n,r)=>ING[n]?.[0]||r?.cats?.[n]||(typeof careOf==="function"&&careOf(n)?.cat)||"";
const FLEX={"채소":[.75,1.4],"두부·콩":[.8,1.35],"고기":[.85,1.2],"해산물":[.85,1.2]};   // 이만큼까지는 양을 바꿔도 요리가 된다
// 집에 있는데 조금 모자랄 때 사지 않고 요리 양을 줄여 쓰는 한도. 달걀은 한 사람에 하나로 줄여도 요리가 된다
const homeMin=(n,cat)=>n==="달걀"?.45:FIXQ.test(n)?.8:({"채소":.7,"두부·콩":.7,"고기":.75,"해산물":.75})[cat]||.8;
const FIXQ=/^(마늘|청양고추|김치|명란|고사리)$/;   // 맛이나 간을 정하는 재료는 그대로
const flexOf=(n,r)=>shelfD(n)<21&&!FIXQ.test(n)?FLEX[catOf(n,r)]||null:null;
// 조금만 쓰는 채소를 사지 않을 때 대신 넣을 것. 같은 장보기에 있는 것만 쓴다
const SWAP={"부추":["대파","양파"],"상추":["양배추","깻잎","오이"],"깻잎":["상추","대파"],"미나리":["대파","부추"],"애호박":["가지","양배추"],"파프리카":["당근","양파"],"브로콜리":["양배추","시금치"],"버섯":["양파"],"시금치":["상추","양배추"],"숙주":["콩나물","양배추"],"콩나물":["숙주"],"오이":["양배추","상추"],"아스파라거스":["브로콜리"],"청양고추":[]};
const SWAPS={"버터":"식용유"};   // 양념 칸에 늘 있는 것으로 대신해도 되는 것. 조금만 쓸 때 사지 않는다
const tripKey=(set,b,now)=>{const k=tripKey0(set,b,now),R=rngOf(set,now);return !R?k:b.c<R.from?now:b.c<=R.to?cutsIn(set,R.from,R.to).filter(x=>x<b.c||x===b.c&&b.uses[0]!==b.c+"b").pop()||R.from:k<=R.to?addDays(R.to,1):k};
const tripKey0=(set,b,now)=>shopOf(set).length?boughtOn(set,b.c,now,b.uses[0]===b.c+"b"&&buyDay(set,b.c)?"b":""):addDays(now,Math.floor(diff(b.c,now)/8)*8);
// 한 가지 재료: 쓸 양(g)과 포장(g)으로 살 개수와 요리 양 배수를 정한다
function packFor(g,per,fx){
  if(fx){let best=null;for(const k of [Math.floor(g/per),Math.ceil(g/per)]){if(k<1)continue;const f=k*per/g;if(f>=fx[0]&&f<=fx[1]&&(!best||Math.abs(Math.log(f))<Math.abs(Math.log(best[1]))))best=[k,f]}if(best)return {k:best[0],f:best[1],left:0}}
  const k=Math.max(1,Math.ceil(g/per-.12));return {k,f:1,left:Math.max(0,k*per-g)};
}
// 장보기마다 재료별로 {g 쓸 양, k 살 포장 수, f 요리 양 배수, left 남는 양, skip 안 사도 됨, sw 대신 넣을 것}
function packFit(plan,set,F,recs,now){const HV={};
  // 집에 있는 종류 가운데 아직 남은 것. 앞 요리가 다 쓴 종류는 뺀다
  const homeK=(n,r,g,c,key)=>{const H=HV[n]=HV[n]||F.reduce((o,i)=>{if(i.n===n&&i.kind!=="dish"&&i.exp>=now){const k=ikOf(i);if(k)o[k]=(o[k]||0)+(i.g===undefined?Infinity:i.g)}return o},{}),K=kindsOf(r,n)||[],p=plan.kd?.[key+"|"+n],k=p&&H[p]>0&&K.includes(p)?p:K.find(k=>H[k]>=g*.88)||K.find(k=>H[k]>=g*.55);if(!k)return [];H[k]=Math.max(0,H[k]-g);return [k]};
  const T={},av=avoidWords(set),lock=plan.fit||{};
  for(const b of Object.values(batches(plan,set))){
    if(b.c<now||plan.cooked[b.key])continue;const r=recs.find(x=>x.n===b.r);if(!r)continue;
    const t=tripKey(set,b,now),I=T[t]=T[t]||{};
    const Ig=ingB(plan,b.key,r),all=Ig.reduce((s,[n,q,u])=>s+gramOf(n,q||0,u),0);
    for(const [n,q,u] of Ig){const g=gramOf(n,q||0,u)*b.amt/r.y,p=priceOf(n),e=I[n]=I[n]||{n,g:0,B:[],fx:flexOf(n,r),cat:catOf(n,r),p,main:0,first:b.c,bad:0};
      if(!p||!g){e.bad=1;continue}e.g+=g;const mb=r.n.includes(n)||g>all*b.amt/r.y*.18;e.B.push({key:b.key,g,c:b.c,r:r.n,K:(KIND[n]&&(h=>h.length?h:0)(homeK(n,r,g,b.c,b.key)))||kindFor(r,n,av,plan.nok,b.c)||undefined,m:mb?1:0});if(b.c<e.first)e.first=b.c;
      if(mb)e.main=1}
  }
  if(set.babies?.length&&typeof babyNeed1==="function")for(let i=0;i<22;i++){const d=addDays(now,i),t=tripKey(set,{c:d,uses:[d+"l"]},now),N=babyNeed1(set,d,now),I=T[t]=T[t]||{};
    for(const n in N){const p=priceOf(n),e=I[n]=I[n]||{n,g:0,B:[],fx:flexOf(n),cat:bCat(n),p,main:1,first:d,bad:0};if(!p){e.bad=1;continue}e.g+=N[n].g;e.baby=(e.baby||0)+N[n].g;e.main=1;if(d<e.first)e.first=d}}
  // 버섯 종류, 고기 부위가 다르면 따로 산다. 대신 써도 되는 것끼리는 한 팩으로 묶는다
  for(const t in T)for(const n of Object.keys(T[t])){const e=T[t][n];if(!KIND[n]||e.bad||!e.B.length||e.B.some(b=>!b.K))continue;
    const G=kindPack(e.B,e.p[1]),sum=g=>g.B.reduce((a,b)=>a+b.g,0),big=G.reduce((a,g)=>sum(g)>sum(a)?g:a);delete T[t][n];
    for(const g of G){const id=n+"#"+g.k,bb=g===big?e.baby||0:0,x={...e,id,kd:g.k,B:g.B,g:sum(g)+bb,p:priceOf(id),main:g.B.some(b=>b.m)||bb?1:0,first:g.B.map(b=>b.c).concat(bb?[e.first]:[]).sort()[0],kalt:g.B[0].K.filter(k=>k!==g.k&&g.B.every(b=>b.K.includes(k)))};if(bb)x.baby=bb;else delete x.baby;T[t][id]=x}}
  let carry={};const had={};   // had: 앞 장보기 기간까지 쓰기로 잡은 집에 있는 양
  // 달걀: 이번과 다음 장보기까지 쓸 것을 다 더해 집에 있는 것으로 나눠 본다. 절반쯤이라도 되면 요리마다 고르게 줄이고 사지 않는다
  let es0=0;const T2=Object.keys(T).sort().slice(0,2),EGG=(()=>{const L=T2.map(t=>T[t]["달걀"]).filter(e=>e&&!e.bad&&!e.baby&&e.B.length),st=leftG(F,"달걀",now);if(!L.length||!(st>0)||st===Infinity)return 0;
    // 달걀이 중심인 요리(오므라이스, 프리타타)에 쓸 만큼도 안 되면 줄이지 말고 산다
    if(typeof essOf==="function"){const es=es0=L.flatMap(e=>e.B).reduce((a,b)=>{const r=recs.find(x=>x.n===b.r);return a+(r&&essOf(r).some(g=>g.length===1&&g[0]==="달걀")?b.g:0)},0);if(st<es*.85)return 0}
    const lkd=b=>lock[b.key]?.["달걀"],S=f=>L.reduce((a,e)=>a+e.B.reduce((s,b)=>s+f(b),0),0),fr=S(b=>lkd(b)===undefined?b.g:0),q=fr?(st-S(b=>b.g*(lkd(b)??0)))/fr:1;return q<.95&&q>=(es0?.7:homeMin("달걀"))?q:0})();
  for(const t of Object.keys(T).sort()){const I=T[t],nx={},real=t===rngOf(set,now)?.from||!shopOf(set).length||buyDay(set,t);   // 장보는 날이 아닌 '모자란 것'은 정말 살지 모르니 남는 것으로 세지 않는다
    for(const e of Object.values(I)){
      if(e.bad||!e.g)continue;
      const lk=e.B.map(b=>lock[b.key]?.[e.n]),any=lk.some(x=>x!==undefined);
      if(any)e.lf=((e.baby||0)+e.B.reduce((s,b,i)=>s+b.g*(lk[i]??1),0))/e.g;   // 산 포장에 맞춰 정해 둔 양
      let need=e.g*(e.lf??1);const ek=e.id||e.n,hk=F.some(i=>i.n===e.n&&i.kind!=="dish"&&!ikOf(i))?e.n:ek,c=carry[ek],hg=need?leftG(F,ek,e.first):null;   // hk: 종류를 모르는 것이 있으면 형제끼리 함께 센다
      if(EGG&&e.n==="달걀"&&T2.includes(t)&&!e.baby){e.home=1;const w=e.B.reduce((s,b,i)=>s+b.g*(lk[i]??EGG),0);e.hf=w/e.g;e.fu=EGG;if(!any)e.f=EGG;had[hk]=(had[hk]||0)+w;continue}
      if(hg!==null){const fr=hg===Infinity?need:Math.max(0,Math.min(hg-(had[hk]||0),coverG(F,ek,[...e.B.map((b,i)=>({c:b.c,g:b.g*(lk[i]??1)})),...(e.baby?[{c:e.first,g:e.baby}]:[])],had[hk]||0)));
        if(fr>=need*.88){e.home=1;had[hk]=(had[hk]||0)+need;continue}
        if(!e.baby&&fr>=need*(e.n==="달걀"&&es0?.75:homeMin(e.n,e.cat))){e.home=1;const w0=e.B.reduce((s,b,i)=>s+b.g*(lk[i]??0),0),w1=e.B.reduce((s,b,i)=>s+(lk[i]===undefined?b.g:0),0);e.hf=fr/e.g;if(!any)e.f=fr/need;else if(w1)e.fu=Math.max(.3,Math.min(1,(fr-w0)/w1));had[hk]=(had[hk]||0)+fr;continue}   // 있는 만큼으로 줄여 만든다
        if(fr>need*.12){had[hk]=(had[hk]||0)+fr;e.hs=fr;e.use=fr;need-=fr}}
      if(c&&c.till>=e.first){const u=Math.min(need,c.g);if(u>=need*.88&&!e.hs){e.from=1;if(c.g-u>c.g*.1)nx[ek]={g:c.g-u,till:c.till};continue}e.use=(e.use||0)+u;need-=u}
      const per=e.p[1];
      if(!any&&!e.main&&!e.use&&e.B.length<3&&e.cat==="채소"&&shelfD(e.n)<21&&need<=per*.25&&!(set.buyall||[]).includes(e.n)){
        e.skip=1;e.sw=(SWAP[e.n]||[]).find(x=>Object.values(I).some(y=>y.n===x&&!y.skip&&!y.bad)&&!av.some(w=>x.includes(w.replace(/[@=]/g,""))))||"";continue}
      if(!any&&!e.main&&!e.use&&SWAPS[e.n]&&need<=per*.08&&!e.baby&&!(set.buyall||[]).includes(e.n)){e.skip=1;e.sw=SWAPS[e.n];continue}
      // 올리브 3알, 옥수수 한 숟갈처럼 한 요리에 조금 얹는 것은 새로 뜯어 사지 않고 뺀다. 요리의 중심이거나 반죽, 걸쭉하게 하는 데 쓰는 것은 그대로 산다
      if(!any&&!e.use&&!e.baby&&e.B.length===1&&need<=per*.2&&!/^(고기|해산물)$/.test(e.cat)&&!/가루|전분|밀가루|박력|중력|강력|달걀|우유|두부|면$|쌀|떡|빵/.test(e.n)&&!(set.buyall||[]).includes(e.n)){
        const r=recs.find(x=>x.n===e.B[0].r);const K=e.B[0].key,few=Object.values(I).filter(y=>y!==e&&!y.bad&&y.B.some(b=>b.key===K)&&(y.skip||y.cat==="채소"&&!y.main&&y.g<=y.p[1]*.25)).length;if(r&&!few&&!r.n.includes(e.n)&&shareOf(r,e.n)<=.08&&!(typeof essOf==="function"&&essOf(r).some(g=>g.length===1&&g[0]===e.n))){e.skip=1;e.sw="";continue}}
      if(any){e.f=null;const g=(e.baby||0)+e.B.reduce((s,b,i)=>s+b.g*(lk[i]>0?lk[i]:lk[i]===0?0:1),0);if(!g){e.skip=1;e.sw="";continue}Object.assign(e,packFor(Math.max(per*.2,g-(e.hs||0)),per,null),{f:1,lk:1,g})}
      else{let a=packFor(need,per,e.use?null:e.fx);
        if(e.baby&&a.f!==1){const fam=e.g-e.baby,f=(a.k*per-e.baby)/fam;a=fam>e.g*.2&&f>=e.fx[0]&&f<=e.fx[1]?{...a,f}:packFor(need,per,null)}   // 아기 몫은 그대로 두고 식구 요리에서만 양을 맞춘다
        Object.assign(e,a)}
      if(real&&e.left>per*.08&&e.cat!=="고기"&&e.cat!=="해산물")nx[ek]={g:e.left,till:addDays(t,shelfD(e.n))};
    }
    for(const n in carry)if(!nx[n]&&!I[n])nx[n]=carry[n];
    carry=nx;
  }
  // 모자란 재료를 여러 요리가 나눠 쓸 때: 그 재료가 중심인 요리부터 채우고, 조금 쓰는 요리에서 줄인다. 모두 합친 양은 그대로다
  if(typeof essOf==="function")for(const t in T)for(const e of Object.values(T[t])){const f=e.fu??e.f;if(e.bad||e.skip||e.lk||!(f>0&&f<.96)||e.B.length<2)continue;
    const main=b=>{const r=recs.find(x=>x.n===b.r);return !!r&&essOf(r).some(g=>g.length===1&&g[0]===e.n)},U=e.B.filter(b=>lock[b.key]?.[e.n]===undefined),A=U.filter(main),Z=U.filter(b=>!A.includes(b)),w=L=>L.reduce((a,b)=>a+b.g,0);if(!A.length||!Z.length)continue;
    const ga=w(A),gz=w(Z),all=(ga+gz)*f,fa=Math.min(1,(all-gz*Math.min(f,.45))/ga),fz=(all-ga*fa)/gz;if(fa<=f+.03)continue;e.fb={};for(const b of A)e.fb[b.key]=fa;for(const b of Z)e.fb[b.key]=fz}
  return T;
}
// 이 요리에서 재료마다 곱할 배수. 0이면 사지 않은 재료
function fitOf(plan,set,F,recs,now,key){
  const L=plan.fit?.[key]||{},o={},T=packFit(plan,set,F,recs,now);
  for(const t in T)for(const e of Object.values(T[t]))if(e.B.some(b=>b.key===key)){const v=e.fb?.[key]??e.fu??e.f;if(e.skip)o[e.n]={f:0,sw:e.sw};else if(v&&Math.abs(v-1)>.04)o[e.n]={f:v}}
  for(const n in L)o[n]=L[n]?{f:L[n]}:{f:0,sw:o[n]?.sw||""};
  // 요리의 중심 재료(프리타타의 달걀)는 집에 있으면 줄이지 않는다. 줄이는 것은 고명처럼 조금 쓰는 요리에서 한다
  const r=typeof essOf==="function"&&recs.find(x=>x.n===key.slice(11)),E=r?.ing?essOf(r).filter(g=>g.length===1).map(g=>g[0]):[];
  for(const n of E)if(o[n]?.f>0&&o[n].f<.9){
    const U=[];for(const t in T)for(const e of Object.values(T[t]))if(e.n===n&&!e.bad)for(const b of e.B)U.push({...b,h:e.home?1:e.hs?e.hs/e.g:plan.fit?.[b.key]?.[n]!==undefined&&!e.k?1:0,f:plan.fit?.[b.key]?.[n]??e.fb?.[b.key]??e.fu??e.f??1});
    const me=U.find(b=>b.key===key);if(!me)continue;const st=leftG(F,n,me.c);if(!(st>0))continue;
    // 다른 요리가 쓰기로 한 양을 모두 뺀 다음 정말 남는 것만 더한다. 요리마다 따로 되돌리면 합이 집에 있는 양을 넘는다
    const av=st-U.filter(b=>b.key!==key).reduce((a,b)=>a+b.g*b.f*(b.h||0),0)-U.filter(b=>b.key!==key&&b.f<.9&&(b.c<me.c||b.c===me.c&&b.key<key)&&(r=>r&&essOf(r).some(g=>g.length===1&&g[0]===n))(recs.find(x=>x.n===b.r))).reduce((a,b)=>a+b.g*(1-b.f),0),f=Math.min(1,av/me.g);
    if(f>o[n].f+.04){if(f>.96)delete o[n];else o[n]={f:Math.round(f*100)/100}}
  }
  return o;
}
// 장본 뒤에는 정한 양을 바꾸지 않는다. 남은 요리만 보고 다시 계산하면 양이 틀어진다
function lockFit(plan,set,F,recs,now,day=now,sure=0){   // sure: 정말 산 것(주문했거나 넣은 것)
  const T=packFit(plan,set,F,recs,now),o=plan.fit=plan.fit||{};
  for(const k in o)if(k.slice(0,10)<addDays(now,-9))delete o[k];
  if(!T[day]||!sure&&day===now&&!buyDay(set,now)&&set.rng?.from!==now)return;
  // 어느 종류를 어느 요리에 쓰려고 샀는지 적어 둔다. 받은 뒤 다른 요리가 먼저 가져가 다시 사는 일이 없게
  const kd=plan.kd=plan.kd||{};for(const k in kd)if(k.slice(0,10)<addDays(now,-9))delete kd[k];for(const e of Object.values(T[day]))if(e.kd)for(const b of e.B)kd[b.key+"|"+e.n]=e.kd;
  for(const e of Object.values(T[day]))for(const b of e.B)if(o[b.key]?.[e.n]===undefined){const f=e.fb?.[b.key]??e.fu??e.f;if(e.skip||f&&Math.abs(f-1)>.04)(o[b.key]=o[b.key]||{})[e.n]=e.skip?0:Math.round(f*100)/100}
}
// 식단을 짤 때: 이미 뜯은 포장을 쓰면 더하고, 조금 쓰자고 새로 뜯으면 뺀다
const ledKey=(set,c,now)=>shopOf(set).length?boughtOn(set,c,now):addDays(c,-((dow(c)+6)%7));
// 뜯어 둔 포장도 종류를 가린다. 양송이가 남았다고 느타리볶음을 고르지 않는다
const ledN=(L,r,n)=>{const K=KIND[n]&&kindsOf(r,n);return K?n+"#"+(K.find(k=>L[n+"#"+k]>0)||K[0]):n};
function packScore(r,c,ctx,set,F){
  if(!ctx.led||!ctx.w)return 0;const L=ctx.led[ledKey(set,c,ctx.now)]||{};let s=0;
  for(const [n,q,u] of r.ing){const p=priceOf(n),g=gramOf(n,q||0,u)*ctx.w/(r.y||2);if(!p||!g||shelfD(n)>=21||stillOn(ctx,F,n,c,r)!==null)continue;
    const m=L[ledN(L,r,n)]||0,v=p[0]/p[1],raw=/고기|해산물/.test(catOf(n,r))?.5:1;
    if(m>=g*.88)s+=Math.min(1.8,.4+Math.min(m,g)*v/900);
    else{const a=packFor(g-m,p[1],m?null:flexOf(n,r));s-=Math.min(1.8,a.left*v/1300)*raw}}
  return Math.max(-3,Math.min(3.2,s));
}
function packUse(ctx,r,c,w,set,F){
  const L=ctx.led[ledKey(set,c,ctx.now)]=ctx.led[ledKey(set,c,ctx.now)]||{};
  for(const [n,q,u] of r.ing){const p=priceOf(n),g=gramOf(n,q||0,u)*w/(r.y||2);if(!p||!g)continue;if(stillOn(ctx,F,n,c,r)!==null){ctx.eat[n]=(ctx.eat[n]||0)+g;continue}const ln=ledN(L,r,n),m=L[ln]||0;
    if(m>=g*.88)L[ln]=Math.max(0,m-g);else L[ln]=packFor(g-m,p[1],m?null:flexOf(n,r)).left}
}

// ───── 장보기 ─────
function fmtQty(q,u){
  if(u==="g")return (q<100?Math.max(10,Math.round(q/10)*10):Math.round(q/50)*50)+"g";
  const v=Math.max(0.5,Math.ceil(q*2-0.01)/2);return (v%1?v.toFixed(1):v)+u;
}
// 장보기 기간들. 장보는 날을 정했으면 [지금부터 다음 장보는 날 전까지, 그날 한 번에 살 것]
// set.rng: 직접 고른 기간 {from,to}. 지난 날은 빼고, 다 지나면 없는 것으로 본다
const rngOf=(set,now)=>{const r=set.rng;return r&&r.from&&r.to>=now&&r.to>=r.from?{from:r.from>now?r.from:now,to:r.to}:null};
function trips(set,now){
  return trips0(set,now).flatMap(T=>{const c=T.each?[]:cutsIn(set,T.from,T.to);if(!c.length)return [T];const {rng,gap,...R}=T;
    return [T.from,...c].map((d,i,a)=>({...(i?{...R,cut:1}:T),day:i?d:T.day,from:d,to:a[i+1]?addDays(a[i+1],-1):T.to,no:i+1,of:a.length,inR:rng}))});
}
function trips0(set,now){
  const R=rngOf(set,now);if(R)return [{day:R.from,from:R.from,to:R.to,rng:1}];
  if(!shopOf(set).length)return [{day:now,from:now,to:addDays(now,7),each:1}];
  const a=nextShop(set,now),b=nextShop(set,addDays(a,1)),T=[];
  if(a>now)T.push({day:now,from:now,to:addDays(a,-1),gap:1});
  T.push({day:a,from:a,to:addDays(b,-1)});return T;
}
function shopping(plan,set,F,recs,now,trip){
  const T=trip||{day:now,from:now,to:addDays(now,7),each:1},wk=!T.each;
  // it.tr: 어느 장보기에서 주문했는지(그 기간 첫날). 뒤쪽 장보기에서 시킨 것은 앞 기간에 쓸 것으로 세지 않는다
  F=F.filter(i=>!i.from||!(i.tr>T.to)&&(i.from<=T.to||i.tr>=T.from));const hn=id=>kn(id)&&F.some(i=>i.n===bn(id)&&i.kind!=="dish"&&!ikOf(i))?bn(id):id,mine=n=>F.some(i=>isIt(i,n)&&(i.tr>=T.from||i.from>=T.from));
  const KB={};const need={},bef={},st=new Set(),before=new Set(),PF=packFit(plan,set,F,recs,now),skip=[],old=[];
  for(const t in PF)for(const e of Object.values(PF[t]))if(e.id)for(const b of e.B)KB[b.key+"|"+e.n]=e.id;   // 요리마다 어느 부위를 사는지
  for(const b of Object.values(batches(plan,set))){
    if(b.c<now||plan.cooked[b.key])continue;
    const r=recs.find(x=>x.n===b.r);if(!r)continue;
    // 장보는 날 아침에 먹을 것은 앞 기간에 넣는다

    const bf=wk&&b.uses[0]===b.c+"b"&&(isCut(set,b.c)||!T.rng&&!T.inR&&shopDay(set,b.c)),c=bf&&b.c>now?addDays(b.c,-1):b.c;
    const Ig=ingB(plan,b.key,r);if(c<T.from){Ig.forEach(x=>before.add(hn(KB[b.key+"|"+x[0]]||x[0])));const u=useOf({...r,ing:Ig},b.amt,plan.fit?.[b.key]);for(const n in u){const k=hn(KB[b.key+"|"+n]||n);bef[k]=(bef[k]||0)+u[n]}continue}
    if(c>T.to)continue;
    (r.s||"").split(",").map(x=>x.trim()).filter(Boolean).forEach(x=>st.add(x));
    for(const [n0,q,u] of Ig){const name=KB[b.key+"|"+n0]||n0;
      const e=need[name+"|"+u]||(need[name+"|"+u]={name,q:0,u,first:b.c,days:[],fz:0,late:"",dishes:[],us:[],cat:ING[n0]?.[0]||r.cats?.[n0]||"가공·반찬"}),x=q*b.amt/r.y,fv=plan.fit?.[b.key]?.[bn(name)]??plan.fit?.[b.key]?.[n0];
      e.us.push({key:b.key,c:b.c,k:b.uses[0],n:b.uses.length,r:r.n,q:x*(fv??1),...(fv!==undefined?{fv:1,cut:!fv}:{})});
      e.q+=x;if(b.c<e.first)e.first=b.c;if(!e.dishes.includes(r.n))e.dishes.push(r.n);const dy=bf?b.c+"b":b.c;if(!e.days.includes(dy))e.days.push(dy);
      if(wk&&(ING[n0]?ING[n0][2]!=="실온"&&placeOf(n0)!=="실온"||FRZ[n0]:LIFEX[n0]?.[1]&&placeOf(n0)!=="실온")){const g=diff(b.c,T.day),l=ingLife(kn(name)?name:idFor(r,n0),set);if(g>l.f){if(l.z>=g)e.fz+=x;else if(!e.late||b.c<e.late)e.late=b.c}}
    }
  }
  if(set.babies?.length&&typeof babyNeed==="function"){const N=babyNeed(set,T.from,T.to,now);
    for(const n in N){const id=Object.values(PF[T.each?now:T.from]||{}).find(x=>x.n===n&&x.id&&x.baby)?.id||n,u=n==="달걀"?"개":"g",g=N[n].g,e=need[id+"|"+u]||(need[id+"|"+u]={name:id,q:0,u,first:N[n].first,days:[],fz:0,late:"",dishes:[],us:[],cat:bCat(n)});e.us.push({r:"아기 이유식",c:N[n].first,q:u==="개"?g/52:g,baby:1});
      e.q+=u==="개"?g/52:g;e.baby=(e.baby||0)+g;if(N[n].first<e.first)e.first=N[n].first;e.dishes.push("아기 이유식");if(!e.days.length)e.days=[N[n].first]}}
  for(const [k,ml] of Object.entries(plan.meals))if(DAY(k)>=T.from&&DAY(k)<=T.to)for(const e of ml.d)if(!isDish(e))st.add(e.r);
  // 집에 있는 것으로 되는지. 조금 모자라면 e.part에 있는 양을 적어 두고 모자란 만큼만 산다
  const took={};   // 같은 고기를 부위별로 나눴을 때 앞에서 쓰기로 한 집에 있는 양
  const atHome=e=>{
    if(e.pk?.hf){const k=hn(e.name),g=gramOf(e.name,e.q||0,e.u);took[k]=(took[k]||0)+g*e.pk.hf;e.hg=leftG(F,e.name,e.first,1);if(e.hg===Infinity)e.hg=0;e.q*=e.pk.hf;e.us.forEach(x=>{if(!x.fv)x.q*=e.pk.fb?.[x.key]??e.pk.fu??e.pk.hf});e.text=txt(e.q,e.u);return true}
    const n=hn(e.name),b1=bn(e.name),tk=took[n]||0,a0=leftG(F,e.name,e.first,1),a=a0===null?null:Math.max(0,a0-tk);if(a===null||tk&&!a)return false;if(a===Infinity)return !before.has(n)||mine(n);
    const g=gramOf(e.name,e.q||0,e.u)*(e.pk?.lf??1);if(!g)return a>0;const own=leftG(F.filter(i=>i.tr>=T.from||i.from>=T.from),e.name,e.first,1)||0,free=own>=a?a:own+Math.max(0,a-own-(bef[n]||0));e.hg=free;
    const B=e.pk?.B?.length&&e.pk.B.map(b=>({c:b.c,g:b.g*(plan.fit?.[b.key]?.[b1]??1)})),ok=B?Math.min(free,coverG(F,e.name,B,(own?0:bef[n]||0)+tk,1)+(e.pk.baby||0)):free;
    if(ok>=g*.88){took[n]=tk+g;return true}if(ok>g*.12){e.part=ok;took[n]=tk+ok}return false};
  const buy=[],have=[],order=Object.keys(CATS),txt=(q,u)=>/^(g|ml)$/.test(u)?fmtQty(q,"g").replace("g",u):Math.ceil(q-.15)+u;
  // 같은 재료가 g과 개처럼 두 단위로 나뉘면 낱개 단위로 합친다
  // 우유처럼 어떤 요리는 g, 어떤 요리는 ml로 적힌 것도 한 줄로 합친다. 두 줄로 두면 줄마다 한 팩씩 두 번 산다
  for(const e of Object.values(need)){
    if(need[e.name+"|"+e.u]!==e)continue;const S1=Object.values(need).filter(x=>x!==e&&x.name===e.name);if(!S1.length)continue;
    const gm=/^(g|ml)$/,t=S1.find(x=>UNIT[bn(x.name)+x.u])||S1[0];if(gm.test(t.u)&&!gm.test(e.u)&&UNIT[bn(e.name)+e.u])continue;
    const ge=gramOf(e.name,1,e.u),gt=gramOf(t.name,1,t.u),k=ge&&gt?ge/gt:1;t.q+=e.q*k;t.fz+=e.fz*k;t.us.push(...e.us.map(x=>({...x,q:x.q*k})));if(e.baby)t.baby=(t.baby||0)+e.baby;if(e.first<t.first)t.first=e.first;t.late=[t.late,e.late].filter(Boolean).sort()[0]||"";t.days=[...new Set([...t.days,...e.days])];t.dishes=[...new Set([...t.dishes,...e.dishes])];delete need[e.name+"|"+e.u];
  }
  for(const e of Object.values(need)){e.days.sort();e.text=e.q>0?txt(e.q,e.u):"적당히";if(e.fz)e.fzText=e.fz>=e.q*.95?"모두":txt(e.fz,e.u);const x=PF[T.each?now:T.from]?.[e.name];if(x&&!x.bad){e.pk=x}
    if(e.pk?.skip)skip.push(e);else if(e.pk?.from)old.push(e);else(atHome(e)?have:buy).push(e)}
  for(let d=T.from;d<=T.to;d=addDays(d,1))for(const e of eventsOn(set,d))for(const n of e.buy||[])if([..."bld"].some(m=>eaters(set,plan,d+m).length))buy.push({name:n,q:1,u:"개",first:d,days:[d],fz:0,dishes:[e.n],cat:"가공·반찬",text:e.n,ev:1});
  let sum=0,unk=0;for(const e of buy){const p=e.pk?.k&&priceOf(e.name);e.w=p?[e.pk.k*p[0],e.pk.k,p[2]]:buyWon(e.name,e.part?e.q*Math.max(.05,(e.pk?.lf??1)-e.part/gramOf(e.name,e.q,e.u)):e.q,e.u);if(e.pk?.f&&Math.abs(e.pk.f-1)>.04&&!e.pk.lk){const bq=e.baby?(e.u==="g"||e.u==="ml"?e.baby:e.baby/(UNIT[bn(e.name)+e.u]||52)):0;e.q=(e.q-bq)*e.pk.f+bq;e.us.forEach(x=>{if(!x.baby&&!x.fv)x.q*=e.pk.fb?.[x.key]??e.pk.f});e.text=txt(e.q,e.u);e.adj=e.pk.f}if(e.w)sum+=e.w[0];else unk++}
  const by=(a,b)=>order.indexOf(a.cat)-order.indexOf(b.cat)||a.name.localeCompare(b.name,"ko");
  return {sum,unk,skip:skip.sort(by),old:old.sort(by),buy:buy.sort(by),have:have.sort(by),staples:[...st].sort((a,b)=>a.localeCompare(b,"ko"))};
}

// ───── 기한 안에 못 먹을 것 ─────
function atRisk(plan,set,F,recs,now){
  const out=[],B=Object.values(batches(plan,set)),free=freeStock(plan,set,F.map(i=>({...i})),now);
  for(const it of [...F].sort((a,b)=>a.exp<b.exp?-1:1)){
    const type=typeOf(set,it),l=diff(it.exp,now);
    if(type==="냉동"||l<0||l>7)continue;
    const safe=it.kind==="dish"?(free.find(x=>x.n===it.n&&x.exp===it.exp)?.por||0)<Math.max(1,it.por*.4)
      :B.some(b=>b.c>=now&&b.c<=it.exp&&!plan.cooked[b.key]&&recs.find(r=>r.n===b.r)?.ing.some(([n])=>n===it.n)&&kindOk(it,recs.find(r=>r.n===b.r)));
    if(!safe)out.push({it,left:l,freeze:!/^(양념|음료|간식)$/.test(it.c)&&!(typeof careOf==="function"&&it.kind!=="dish"&&!ING[it.n]&&careOf(it.n)&&!/^(고기|해산물|곡류·면)$/.test(it.c))&&canFreeze(it,recs)&&set.shelves.some(s=>s.type==="냉동")});
  }
  return out;
}
// 기한 전에 만들 요리 하나를 그 재료 요리로 바꿀 수 있는지
function useFirst(plan,it,set,F,recs,now){
  for(const k of Object.keys(plan.meals).sort()){
    if(DAY(k)>it.exp)break;
    for(let i=0;i<plan.meals[k].d.length;i++){const e=plan.meals[k].d[i];if(!live(plan,e,now)||e.c>it.exp||plan.ate[k])continue;
      const r=candidates(plan,k,i,set,F,recs,now).find(x=>x.ing.some(([n])=>n===it.n)&&kindOk(it,x));if(r)return {k,i,r}}
  }
  return null;
}
// 오늘 밤 냉장실로 옮겨 녹일 것
function thawList(plan,set,F,recs,now){
  const t=addDays(now,1),out=new Set();
  for(const [k,ml] of Object.entries(plan.meals))if(DAY(k)===t)for(const e of ml.d)if(e.st==="freeze"||e.st==="stock"){const d=F.filter(i=>i.kind==="dish"&&i.n===e.r);if(d.length&&d.every(i=>typeOf(set,i)==="냉동"))out.add(e.r)}
  for(const b of cooksOn(plan,set,t))if(!plan.cooked[b.key])for(const [n] of recs.find(r=>r.n===b.r)?.ing||[]){const a=F.filter(i=>i.kind!=="dish"&&i.n===n);if(isRaw(n)&&a.length&&a.every(i=>typeOf(set,i)==="냉동"))out.add(n)}
  return [...out];
}

// ───── 가져온 레시피 정리 ─────
function videoId(u){
  const y=u.match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/|live\/)([\w-]{11})/);if(y)return y[1];
  const n=u.match(/blog\.naver\.com\/[^/?#]+\/(\d{6,})/)||u.match(/logNo=(\d{6,})/);return n?n[1]:null;
}
const srcName=u=>typeof stdName==="function"&&stdName(u||"")?stdName(u):/youtu/.test(u)?"유튜브":/10000recipe\.com/.test(u)?"만개의레시피":/naver/.test(u)?"네이버":u?"웹페이지":"직접 입력";
// 여러 줄에서 링크와 그 줄의 제목을 뽑는다
function parseLinks(t){
  const out=[];let title="";
  for(const line of t.split(/\n/)){
    const us=line.match(/https?:\/\/[^\s<>"']+/g)||[],rest=line.replace(/https?:\/\/[^\s<>"']+/g," ").replace(/\s+/g," ").trim();
    for(const u of us){const url=u.replace(/^http:/,"https:").replace(/[),.]+$/,"");if(!out.some(o=>o.url===url))out.push({url,title:rest||title})}
    title=us.length?"":rest;
  }
  return out;
}
const str=(v,n)=>String(v??"").replace(/\s+/g," ").trim().slice(0,n);
function normRecipe(o){
  const sv=Math.min(20,Math.max(1,+o.servings||2)),ing=[],cats={};
  for(const x of Array.isArray(o.ingredients)?o.ingredients.slice(0,30):[]){
    const n=str(x.name,20);if(!n)continue;const q=+x.qty;
    ing.push([n,q>0?q*2/sv:0,str(x.unit,6)]);if(!ING[n]&&CATS[x.category])cats[n]=x.category;
  }
  const steps=(Array.isArray(o.steps)?o.steps:[]).map(s=>str(s,200)).filter(Boolean).slice(0,20);
  if(!str(o.name,40)||!ing.length||!steps.length)return null;
  const m=String(o.meals||"").replace(/[^bld]/g,"")||"ld",pr=[0,1,2].includes(+o.prep)?+o.prep:1;
  const L=[+o.fridgeDays,+o.freezeDays],N=o.nutrition||{},nut=[+N.kcal,+N.carb,+N.protein,+N.fat];
  const ro={ban:"B",soup:"S",easy:"E",special:"P",side:"A"}[o.role]||({soup:"S",one:"E"}[o.kind])||(+o.minutes>35?"P":"B"),cu=CUI.includes(o.cuisine)?o.cuisine:"한",nm=str(o.name,40);
  return {ro,cu,y:ro==="B"||ro==="A"||ro==="S"?3:2,rc:ro==="P"?(/면|파스타|스파게티|피자|스테이크|떡볶이/.test(nm)||cu==="양"?0:1):ro==="E"&&/밥|라이스|규동|카레/.test(nm)?1:0,w:[],life:L[0]>=1?[Math.min(4,Math.round(L[0])),Math.min(90,Math.max(0,Math.round(L[1])||0))]:undefined,nut:nut.every(x=>x>=0&&x<3000)&&nut[0]>0?nut:undefined,n:str(o.name,40),p:PNAME[o.protein]?o.protein:"veg",t:Math.min(300,Math.max(1,Math.round(+o.minutes)||30)),h:[0,1,2].includes(+o.heat)?+o.heat:1,m,pr,sv,fz:pr===2?60:0,
    ing,cats,s:(Array.isArray(o.seasonings)?o.seasonings:[]).map(s=>str(s,20).replace(/,/g,"")).filter(Boolean).slice(0,20).join(", "),steps,rh:str(o.reheat,80),own:1};
}
if(typeof module!=="undefined")module.exports={isFree,freeRun,weN,recKnown,mealLike,stockRole,keepEat,shopDay,isCut,buyDay,cutsIn,trips0,leaveOut,goneAt,setEat,setSkip,regular,isOff,toggleOff,rngOf,packFit,fitOf,lockFit,packFor,MAXEZ,ezUsed,delayTo,pushMeal,easyMeal,fastHome,easyList,freshOf,shopOf,nextShop,holds,trips,altMeals,dropMeal,spOf,maxSp,capOf,mealWon,isFav,isBan,fits,FORMS,rowsOf,tidyShelves,applyForm,makeUnits,DEF,STYLE,today,addDays,diff,dow,dayType,setFind,findRec,setChans,newItem,moveItem,horizon,keep,isCook,allowed,inTime,typeOf,fmtQty,eaters,weight,batches,cooksOn,half,bk,isDish,mul,fillPlan,emptyPlan,regen,live,candidates,setDish,addDish,dropDish,putRec,mealNut,peopleNut,mealAt,shopping,atRisk,useFirst,thawList,parseLinks,videoId,normRecipe,prepDay,context};
