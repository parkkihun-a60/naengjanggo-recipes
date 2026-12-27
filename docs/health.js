// 자료 파일 3: 사람마다 다른 주안점과 식습관. 나트륨·당·포화지방은 전부 어림값
// 바탕: 고혈압 진료지침 2026(소금 하루 5g=나트륨 2,000mg 미만), 당뇨병 진료지침 2023(나트륨 2,300mg 미만, 통곡물, 단 음료 피하기, 포화지방 줄이기),
// 이상지질혈증 진료지침 5판(포화지방 줄이기, 통곡물·콩·생선·채소), 비만 저열량식(하루 500kcal 줄이기), 미국류마티스학회 통풍 지침 2020(고퓨린 식품 줄이기)
if(typeof require!=="undefined"&&typeof ING==="undefined")Object.assign(globalThis,require("./data.js"));
if(typeof require!=="undefined"&&typeof dishNut==="undefined")Object.assign(globalThis,require("./food.js"));

// [이름, 식단에 하는 일, 따로 챙길 것]
const FOCUS={
dm:["당뇨·혈당","면·떡·빵이 많은 음식과 단 양념을 줄이고 채소와 단백질이 있는 음식을 더 고릅니다.","밥은 잡곡으로 드세요. 밥 양은 저절로 줄이지 않습니다. 인슐린이나 혈당약을 쓰면 갑자기 줄였을 때 저혈당이 올 수 있으니 병원에서 정한 양을 아래 '밥 양'에서 고르세요."],
bp:["고혈압·저염","짠 음식과 햄·어묵·라면을 줄이고 국은 하루 걸러 올립니다. 하루 나트륨 2,000mg과 견주어 보여 줍니다.","국물은 남기고 김치는 하루 50g(네댓 조각) 안쪽으로 드세요."],
wt:["체중 줄이기","하루 기준을 500kcal 낮추고 튀김과 열량 높은 음식을 줄입니다. 밥은 3분의 2 공기로 셉니다.","19~64세에만 양을 줄입니다. 자라는 아이와 65세 이상은 양은 그대로 두고 음식 종류만 바꿉니다."],
lip:["콜레스테롤","비계 많은 고기, 버터·크림, 햄을 줄이고 생선, 콩, 채소를 더 고릅니다.","고기 비계와 닭 껍질은 떼고 드세요."],
gout:["통풍·요산","멸치, 등푸른 생선, 조개, 진한 육수를 줄이고 달걀, 두부, 유제품을 더 고릅니다.","술, 특히 맥주와 단 음료가 음식보다 영향이 큽니다. 물을 자주 드세요."],
pro:["단백질 늘리기","단백질이 넉넉한 음식을 더 고르고 하루 단백질 기준을 1.2배로 봅니다.","한 끼에 몰아 먹기보다 끼니마다 나눠 드세요."],
ckd:["콩팥병","짠 음식과 햄·어묵·라면만 줄입니다. 채소나 단백질을 늘리는 규칙은 이 사람에게 쓰지 않습니다.","단백질, 칼륨, 인의 양은 사람마다 달라 앱이 정하지 않습니다. 꼭 병원 영양사가 정한 대로 하세요."]};
const HABIT={soup:"국물은 남김",lightb:"아침은 가볍게",vegx:"채소를 잘 안 먹음"};
const RICEQ={h:["반 공기",.5],t:["⅔ 공기",.67],m:["한 공기",1],l:["많이",1.4]},AMT={s:["적게",.8],m:["보통",1],l:["많이",1.2]};

const adult=p=>+p.age>=19,cutting=p=>!!p.h?.includes("wt")&&+p.age>=19&&+p.age<65;
const riceF=p=>p.rice?RICEQ[p.rice][1]:cutting(p)&&!p.h.includes("dm")?.67:1;
const leavesSoup=p=>!!(p.hb?.includes("soup")||p.h?.includes("bp")||p.h?.includes("ckd"));
const naGoal=p=>p.h?.some(x=>x==="bp"||x==="ckd")?2000:p.h?.includes("dm")?2300:0;

// ───── 요리의 성격 ─────
// 양념 1큰술의 [나트륨 mg, 당 g, 100g당 나트륨 mg], 양이 안 적혔을 때 요리 하나에 들어가는 양[나트륨, 당]
const SEAS={"국간장":[1200,0,7000,1000,0],"간장":[930,1,5500,1500,1],"액젓":[1440,0,8000,800,0],"새우젓":[1400,0,9500,800,0],"치킨스톡":[1100,0,7500,700,0],"혼다시":[1500,0,16000,500,0],"다시다":[1300,0,17000,600,0],"참치액":[900,1,5500,700,0],"굴소스":[720,3,4000,700,3],"쯔유":[550,2,3500,900,3],"된장":[730,0,4300,1100,0],"고추장":[450,5,2500,700,7],"쌈장":[500,3,2800,700,3],"춘장":[500,3,3000,1000,4],
"소금":[5500,0,38000,600,0],"케첩":[170,4,1000,300,7],"마요네즈":[90,0,600,150,0],"설탕":[0,12,0,0,9],"물엿":[5,12,30,0,10],"올리고당":[0,9,0,0,8],"시럽":[0,11,0,0,8],"꿀":[0,16,0,0,12],"매실":[0,8,0,0,6],"유자청":[0,10,0,0,8],"잼":[5,9,30,0,10],"칠리소스":[200,7,1300,200,7],"카레가루":[350,0,4000,0,0],"코인육수":[0,0,0,700,0],"사골육수":[0,0,250,1500,0],"우동 소스":[0,0,0,2500,5],"부침가루":[80,0,1000,500,0],"튀김가루":[80,0,900,400,0],"멸치 육수":[0,0,0,100,0],"바비큐소스":[180,6,1000,600,10],"돈까스소스":[250,4,1500,500,8]};
const NAI={"김치":550,"햄":950,"어묵":750,"참치캔":350,"치즈":800,"맛살":700,"단무지":1000,"명란":2200,"라면":1650,"만두":420,"만두피":450,"우동면":200,"국수":700,"칼국수면":500,"식빵":450,"또띠아":600,"피타브레드":500,"햄버거빵":450,"토마토소스":420,"잔멸치":1700,"진미채":1900,"북어채":400,"훈제오리":700,"버터":600,"유부":450,"바지락":350,"꽃게":300,"새우":230,"오징어":200,"떡국떡":250,"떡볶이떡":250,"카레가루":4000,"마른 미역":900,"미역줄기":500,"페타치즈":1100,"달걀":135,"고등어":150,"빵가루":450,"시리얼":400};
const REFN=/^(국수|우동면|스파게티면|떡국떡|떡볶이떡|식빵|또띠아|라면|당면|칼국수면|만두피|만두|햄버거빵|피타브레드|쌀국수면|라이스페이퍼|시리얼|핫케이크가루|감자|고구마|빵가루)$/;
const SATR=[[/버터|생크림|치즈|우유|요거트/,.62],[/소고기|돼지고기|다짐육|소갈비|햄/,.4],[/닭고기|오리/,.3],[/달걀|메추리알/,.3],[/고등어|갈치|연어|삼치|참치/,.22]];
const HIP=/잔멸치|고등어|삼치|바지락|북어채|명란/,MIDP=/소고기|돼지고기|닭고기|다짐육|오리|소갈비|연어|갈치|새우|오징어|꽃게|참치캔|대구살|동태포/;
const PROC=/^(햄|어묵|맛살|라면|훈제오리|만두)$/;
const grams=(n,q,u)=>/^(g|ml)$/i.test(u)?q:/^kg$/i.test(u)?q*1000:q*(UNIT[n+u]||0);
const HC=new Map();
// 순서에 적힌 "간장 3, 맛술 5큰술" 같은 양을 읽는다
function readAmt(steps,name,key=name){
  let got=0,sum=[0,0];const re=new RegExp("(^|[^가-힣])"+name.replace(" "," ?")+"(?:을|를|은)? ?([\\d.]+)( ?(?:g|ml|큰술|작은술|숟갈|스푼|꼬집|컵))?","g");
  for(const t of steps){let m;while((m=re.exec(t))){const v=SEAS[key],q=+m[2],rest=t.slice(re.lastIndex).match(/큰술|작은술/)?.[0];let u=(m[3]||"").trim()||rest||"큰술";
    if(!(q>0)||q>200)continue;got=1;
    if(u==="g"||u==="ml"){sum[0]+=q*v[2]/100;sum[1]+=v[0]?0:q*.85*(v[1]?1:0);continue}
    const f=u==="작은술"?1/3:u==="컵"?12:u==="꼬집"?.03:1;sum[0]+=q*f*v[0];sum[1]+=q*f*v[1]}}
  return got?sum:null;
}
const ezOf=r=>typeof ezGrade==="function"&&ezGrade(r)>0;
function HP(r){
  r=oR(r);
  if(typeof vNow==="function")vNow();if(HC.has(r))return HC.get(r);
  if(r.q){const o={na:r.na,sug:/카레|요거트/.test(r.n)?6:1,ref:/볶음밥|만두|주먹밥|피자|라면/.test(r.n)?Math.round(r.nut[1]*.8):0,sat:r.sat,fry:/돈까스|치킨/.test(r.n)?2:0,pur:0,proc:ezOf(r)?1:0,kc:r.nut[0],pro:r.nut[2],veg:r.vg,soup:/국밥|라면|찌개/.test(r.n)};HC.set(r,o);return o}
  const st=(r.steps||[]).map(x=>x.replace(/\(영상[^)]*\)/g,"")),all=(r.s||"")+" "+st.join(" "),y=r.y||2,k=r.sv?2/r.sv:1,u=dishNut(r)||[0,0,0,0,0];let na=0,sug=0,ref=0,sat=0,pur=0,proc=0;
  let txt=all;
  for(const n of Object.keys(SEAS)){            // 국간장을 먼저 세고 지워 간장과 겹치지 않게
    if(!txt.includes(n))continue;
    if(n==="매실"&&!/매실[청액]/.test(txt))continue;
    if(n==="카레가루"){continue}
    let a=readAmt(st.map(t=>n==="간장"?t.replace(/국간장/g,"■"):t),n==="매실"?"매실청":n,n)||(n==="매실"&&readAmt(st,"매실액",n));
    if(a)a=[a[0]*k,a[1]*k];else a=[SEAS[n][3],SEAS[n][4]];
    if(n==="소금"){a=[Math.min(a[0],900),0];if(/소금물에|소금에 절|소금.{0,12}(해감|삶)/.test(all)&&!r.s?.includes("소금"))a=[0,0]}
    na+=a[0];sug+=a[1];txt=txt.split(n).join("■");
  }
  const sn0=na,mi=[0,0,0,0,0,0];
  for(const [n,q,un] of r.ing||[]){
    const w=grams(n,q,un),kd=typeof kindsOf==="function"&&KIND[n]?kindsOf(r,n)?.[0]:"",v=typeof vNut==="function"?vNut(n,kd):NUT[n];if(!w)continue;
    {const M=typeof vMic==="function"&&vMic(n,kd);if(M){const g=w*(n==="바지락"&&kd!=="살"?.3:EATK[n]||1)/100;for(let i=0;i<6;i++)mi[i]+=(M[i+1]||0)*g}}   // 식이섬유, 칼슘, 철, 칼륨, 비타민A, 비타민C
    na+=(NAI[n]??(v?40:0))*w/100;if(REFN.test(n)&&v)ref+=v[1]*w/100;
    if(v){const s=SATR.find(x=>x[0].test(n));sat+=v[3]*w/100*(s?s[1]:.15)}
    if(HIP.test(n)&&w>=30)pur=2;else if(MIDP.test(n)&&w/y>=60&&pur<1)pur=1;
    if(PROC.test(n)&&w/y>=15)proc=1;
  }
  if(/사골|진한 육수/.test(all))pur=2;
  const o={na:Math.min(3000,Math.round(na/y)),sn:Math.min(2200,Math.round(sn0/y)),sug:Math.min(30,Math.round(sug/y*10)/10),ref:Math.round(ref/y),sat:Math.round(sat/y*10)/10,fry:FRY.test(r.n)?2:/전$|튀기/.test(r.n+st.join(""))?1:0,pur,proc,kc:u[0],pro:u[2],veg:u[4]||0,mi:mi.map(x=>Math.round(x/y*100)/100),soup:!!(r.ro||"").includes("S")||/국수$|칼국수|전골|나베|샤부|짬뽕|라면/.test(r.n)};
  HC.set(r,o);return o;
}
// ───── 식단 점수 ─────
const HRULE={
bp:h=>(h.na>1200?-3.5:h.na>800?-2:h.na>500?-.8:h.na<350?1:0)+(h.veg>=60?.6:0)-(h.proc?1:0),
ckd:h=>(h.na>1200?-3.5:h.na>800?-2:h.na>500?-.8:h.na<350?1:0)-(h.proc?2:0),
dm:h=>(h.ref>55?-3:h.ref>35?-1.5:0)+(h.sug>8?-2:h.sug>4?-1:0)+(h.veg>=60?.8:0)+(h.pro>=12?.6:0)-(h.fry>1?1:0),
wt:h=>(h.kc>650?-3:h.kc>450?-1.5:h.kc>330?-.5:0)-(h.fry>1?2.5:h.fry*.8)+(h.veg>=60?1:0)+(h.pro>=12&&h.kc<350?.8:0)-(h.ref>55?1.5:0),
lip:(h,r)=>(h.sat>10?-3:h.sat>6?-1.5:0)+(r.p==="fish"?1.5:0)+(r.p==="tofu"?1:0)+(h.veg>=60?.6:0)-(h.proc?1:0)-(h.fry>1?1:0),
gout:(h,r)=>(h.pur===2?-3.5:h.pur?-.6:0)-(h.sug>8?1:0)+(["egg","tofu"].includes(r.p)?1:0),
pro:h=>h.pro>=18?1.5:h.pro>=12?.8:0};
const atHome=(set,wk)=>set.people.filter(p=>wk?(p[wk]||"").length:(p.wd||"")+(p.we||""));
const focusOf=(set,wk)=>[...new Set(atHome(set,wk).flatMap(p=>p.h||[]))].filter(f=>FOCUS[f]);
const lowSalt=(set,wk)=>focusOf(set,wk).some(f=>f==="bp"||f==="ckd");
const MIXV=/볶음밥|비빔|카레|짜장|오므라이스|동그랑땡|전$|김밥|주먹밥|죽$|찜닭|잡채/;
const FISHN=/꼬막|굴밥|고등어|갈치|삼치|연어|대구|동태|생선|북어|코다리|가자미/;
const hates=(r,w)=>w==="생선"?FISHN.test(r.n+(r.ing||[]).map(x=>x[0]).join(" ")):(r.ing||[]).some(([n])=>n.includes(w))||r.n.includes(w)||(r.s||"").includes(w);
function healthScore(r,set,wk,m){
  let s=0;const P=atHome(set,wk);if(!P.some(p=>p.h?.length||p.hb?.length||p.no?.length))return 0;
  const f=focusOf(set,wk),noVeg=f.includes("ckd")&&f.length===1;if(f.length){const h=HP(r);for(const x of f)s+=HRULE[x](h,r);if(noVeg)s=Math.min(s,1);s=Math.max(-7,Math.min(3,s))}
  for(const p of P)for(const w of p.no||[])if(hates(r,w)){s-=2.5;break}
  if(P.some(p=>p.hb?.includes("vegx"))&&MIXV.test(r.n)&&HP(r).veg>=30)s+=1;
  if(m==="b"&&P.some(p=>p.hb?.includes("lightb")&&(p[wk]||"").includes("b")))s+=HP(r).kc>400?-2:HP(r).kc<280?1:0;
  return s;
}
// 이 요리에서 우리 집 주안점에 걸리는 점
function flags(r,set,only){
  const f=only||focusOf(set),h=HP(r),a=[],has=(...x)=>x.some(y=>f.includes(y));
  if(has("bp","ckd")&&h.na>800)a.push("짠 편");
  if(has("dm")&&h.sug>8)a.push("단 양념");
  if(has("dm","wt")&&h.ref>45)a.push("면·떡·빵 많음");
  if(has("wt","lip","dm")&&h.fry>1)a.push("튀김");
  if(has("lip")&&h.sat>8)a.push("기름진 고기·유지방");
  if(has("gout")&&h.pur===2)a.push("요산 주의");
  return a;
}
function cookTips(r,set){
  const f=focusOf(set),h=HP(r),a=[];
  if(f.some(x=>x==="bp"||x==="ckd")&&h.na>500)a.push("간장·소금·장은 적힌 양의 절반만 넣고, 모자라면 각자 상에서 조금씩 찍어 드세요. 식초, 레몬, 마늘, 후추로 맛을 채우면 덜 싱겁습니다.");
  if(f.includes("dm")&&h.sug>4)a.push("설탕·물엿은 절반으로 줄이고 양파나 배로 단맛을 내세요.");
  if(f.includes("lip")&&h.sat>6)a.push(r.ing.some(([n])=>/생크림|버터|치즈/.test(n))?"생크림·버터·치즈는 절반만 넣고 우유나 두유로 채우세요.":"고기 비계와 닭 껍질을 떼고, 볶을 때 나온 기름은 닦아 내세요.");
  if((f.includes("wt")||f.includes("dm"))&&h.ref>45)a.push("면·떡 양을 조금 줄이고 버섯, 양배추, 두부로 채우세요.");
  return a;
}
// 한 끼에서 그 사람이 챙길 것. 두 가지까지
function mealTips(p,ml,R,kimchi,rice){
  const f=p.h||[],on=x=>f.includes(x),a=[],D=R.map(r=>({r,h:HP(r)})),top=(k,min)=>D.filter(x=>x.h[k]>=min).sort((x,y)=>y.h[k]-x.h[k])[0]?.r.n;
  const no=(p.no||[]).map(w=>[w,D.find(x=>hates(x.r,w))?.r.n]).find(x=>x[1]);if(no)a.push(`${no[1]}에 안 먹는 ${no[0]}`);
  const rf=riceF(p);if(rice&&rf!==1)a.push("밥 "+(p.rice?RICEQ[p.rice][0]:"⅔ 공기"));
  if((on("bp")||on("ckd"))){if(D.some(x=>x.h.soup))a.push("국물은 남기기");const s=top("na",800);if(s&&!D.find(x=>x.r.n===s).h.soup)a.push(s+"은 양념을 덜고 조금만");if(kimchi)a.push("김치는 두세 조각")}
  if(on("gout")){const s=D.find(x=>x.h.pur===2)?.r.n;if(s)a.push(s+"은 조금만")}
  if(on("dm")){const s=top("ref",45);if(s)a.push(s+"은 면·떡을 덜고 건더기 위주로");else if(rice)a.push("잡곡밥, 채소와 반찬 먼저")}
  if(on("wt")){const s=D.find(x=>x.h.fry>1)?.r.n;if(s)a.push(s+"은 절반만")}
  if(on("lip")){const s=top("sat",8);if(s)a.push(s+(D.find(x=>x.r.n===s).r.ing.some(([n])=>/생크림|버터|치즈/.test(n))?"은 크림·버터·치즈를 절반만":"은 비계·껍질 떼기"))}
  if(on("pro")&&D.reduce((t,x)=>t+x.h.pro,0)<18)a.push("달걀이나 두부 하나 더");
  return [...new Set(a)].slice(0,3).map(x=>x.replace(/([가-힣])은 /g,(m,c)=>((c.charCodeAt(0)-44032)%28?c+"은 ":c+"는 ")));
}
if(typeof module!=="undefined")module.exports={FOCUS,HABIT,RICEQ,AMT,adult,cutting,riceF,leavesSoup,naGoal,HP,healthScore,focusOf,lowSalt,flags,cookTips,mealTips,hates};
