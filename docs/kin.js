// 같은 종류의 음식 알아보기. '두부 동그랑땡'과 '떡갈비'처럼 이름은 달라도 먹는 사람에게는 같은 음식인 것을 한 무리로 본다.
// 만들어 둔 음식이 있으면 먼저 상에 올리고, 다 먹을 때까지 같은 무리를 새로 만들지 않는다
const SOUPY=/탕$|탕 |국$|국 |찌개|수프|스튜|전골|죽$|밥$|밥 |덮밥|스파게티|파스타|김밥|볼 밥/;
const KINF=[
  ["동그랑땡·떡갈비",/동그랑땡|완자|떡갈비|함박|햄버그|미트볼|돈저냐|미트로프|패티/,SOUPY],
  ["미역국",/미역국/],["북엇국",/북어.*국|북엇국|황태.*국|북어.*탕/,/밥$/],["소고기뭇국",/소고기.*(무국|뭇국)|탕국|양지.*무국/],["무국",/무국|뭇국/],["육개장",/육개장|파개장|닭개장/],["콩나물국",/콩나물.*국/,/밥$/],
  ["된장찌개",/된장찌개|된장 찌개|청국장/,/밥$|지짐|쌈/],["된장국",/된장국|된장 국|미소시루|미소국|미소된장|근대국|아욱국|시금치국|시래기국|우거지국|냉이국/],["김치찌개",/김치.*찌개/],["순두부",/순두부.*(찌개|탕)/],["부대찌개",/부대찌개/],["달걀국",/(달걀|계란)국/],["떡국",/떡국|떡만두국/,/떡국떡/],["만둣국",/만두국|만둣국/],["삼계탕·백숙",/삼계탕|백숙|닭곰탕/],["갈비탕",/갈비탕/],["감자국",/감자국/],["어묵국",/어묵.*(국|탕)$/],
  ["카레",/카레|커리|마살라/,/볶음$|구이$|채볶음|우동|볶음밥|부침|튀김/],["짜장",/짜장/,/떡볶이/],["김치볶음밥",/김치.*볶음밥/],["볶음밥",/볶음밥/],["김밥",/김밥/],["주먹밥",/주먹밥/,/주먹밥용/],["유부초밥",/유부초밥/],["비빔밥",/비빔밥/],["오므라이스",/오므라이스/],["콩나물밥",/콩나물밥/],
  ["계란말이",/(계란|달걀)\s?말이/],["계란찜",/(계란|달걀)\s?찜/],["장조림",/(^|[^간추])장조림|달걀장|계란장/],["멸치볶음",/멸치\s?(볶음|강정)|멸치.*볶음/,/밥$|감자/],["진미채",/진미채|오징어채/],["북어채볶음",/(북어|황태)채?\s?(볶음|무침|구이|강정)/,/면$/],["어묵볶음",/어묵.*볶음/],["감자조림",/감자.*조림/],["감자볶음",/감자.*볶음/],["두부조림",/두부.*조림/],["두부부침",/두부.*(부침|구이)/],["연근조림",/연근.*(조림|볶음)/],["우엉조림",/우엉.*(조림|볶음)/],["콩자반",/콩자반|콩조림|콩장/],["메추리알조림",/메추리알/],["깻잎",/깻잎.*(장아찌|김치|찜|조림)/],["김자반",/김자반|김무침/],
  ["시금치나물",/시금치.*(나물|무침)/],["콩나물무침",/콩나물.*(무침|나물)|콩나물무침/],["숙주나물",/숙주.*(나물|무침)/],["무나물",/무나물/],["무생채",/무생채|무 생채/,/밥$|볶음/],["오이무침",/오이.*(무침|김치|소박이)/],["가지나물",/가지.*(나물|무침)/,/냉국/],["애호박볶음",/호박.*(볶음|나물)/,/단호박|제육/],["고사리나물",/고사리/,/탕|국|개장/],["버섯볶음",/버섯볶음/],
  ["불고기",/불고기/,/만두|피자|버거|샌드위치|랩$|덮밥|김밥|주먹밥|전골|파스타|타코|퀘사|케사/],["제육볶음",/제육|두루치기/,/덮밥|쌈$/],["닭볶음탕",/닭볶음탕|닭도리탕|닭매운탕/],["찜닭",/찜닭/],["갈비찜",/갈비찜/],["돈가스",/돈가스|돈까스|커틀릿|슈니첼|가스$|카츠$/],["닭강정·치킨",/닭강정|치킨$|가라아게|깐풍기|유린기|프라이드/],["닭갈비",/닭갈비/,/볶음밥/],["탕수육",/탕수육/],["수육",/수육|보쌈/,/무침/],["잡채",/잡채/,/밥$/],["떡볶이",/떡볶이/],["만두",/만두$/,/탕수/],["라구",/라구|볼로네제|미트소스/],["마파두부",/마파두부/],
  ["고등어조림",/고등어.*조림/],["고등어구이",/고등어.*구이/],["갈치조림",/갈치.*조림/],["코다리조림",/(코다리|동태|명태).*조림/],["동태전",/(동태|생선|명태|대구)전/],["김치전",/김치전/],["부추전",/부추.*전$/],["호박전",/호박전/],["감자전",/감자.*전$/],["해물파전",/(^|[^양])파전/],
  ["감자샐러드",/감자.*샐러드/],["양배추샐러드",/코울슬로|양배추.*샐러드/],["크림수프",/크림\s?수프|크림스프/],["감자수프",/감자.*수프/],["호박수프",/(단|늙은)?호박.*수프|단호박.*죽|늙은호박.*죽|호박죽/,/애호박/],["닭죽",/닭죽/],["피클",/피클$/]];
const KINGEN=/^(볶음밥|볶음면|비빔면|비빔국수|샐러드|스테이크|토스트|샌드위치|파스타|스파게티|덮밥|영양밥|솥밥|국수|칼국수|우동|스튜|수프|된장찌개|겉절이|장아찌|피자|타코|버거|오븐구이|간장구이|버터구이|양념구이|간장조림|고추장찌개|맑은국|맑은탕|매운탕|전골|나물|무침|볶음|조림|구이|튀김|찜|롤|랩|된장무침|들깨무침|들깨볶음|들깨국|초무침|초고추장무침|크림볶음|브로콜리|닭가슴살|오븐밥|채소볶음|야채볶음|닭조림|생선찜|크림파스타)$/;
const kinM=new Map();
function kinOf(n){
  let k=kinM.get(n);if(k!==undefined)return k;const s=String(n||"").replace(/\([^)]*\)/g," ").replace(/\s+/g," ").trim();
  const f=KINF.find(([,re,no])=>re.test(s)&&!(no&&no.test(s)));if(f)k=f[0];
  else{const w=s.split(" ").pop();k=w.length>=3&&!KINGEN.test(w)?w:""}
  if(kinM.size>9000)kinM.clear();kinM.set(n,k);return k;
}

// 상에 올릴 만한 만든 음식. 가공·반찬 칸의 냉동 동그랑땡처럼 재료로 넣어 둔 완성품도 같은 무리를 막는 데 쓴다
const READYF=/동그랑땡|완자|떡갈비|함박|미트볼|돈가스|돈까스|만두|닭강정|탕수육|장조림|콩자반|진미채|깻잎장아찌|멸치볶음/;
// 만들어 둔 음식 무리마다 언제까지 새로 만들지 않을지: 상에 올리기로 한 마지막 날 뒤 엿새, 아직 자리가 없으면 두 주(기한이 먼저면 기한)까지
function heldKin(plan,set,F,now){
  const H={},put=(k,d)=>{if(k&&!(H[k]>=d))H[k]=d};let any=0;
  for(const i of F||[]){if(!(i.exp>=now))continue;const dish=i.kind==="dish";if(dish?!mealLike(i.n)||!(i.por>=.5):!(READYF.test(i.al||i.n)&&typeOf(set,i)==="냉동"&&!(i.g<=0)))continue;any=1;const m=addDays(now,13);put(kinOf(i.al||i.n),i.exp<m?i.exp:m)}
  if(any)for(const k in plan.meals)for(const e of plan.meals[k].d)if(e.st==="stock"){const q=kinOf(e.r);if(H[q])put(q,addDays(DAY(k),6))}
  return H;
}
const heldAt=(H,n,d)=>{const k=kinOf(n);return !!k&&H[k]>=d};
// 레시피가 따로 없는 이름(미역국, 계란말이)은 같은 무리의 요리 하나를 빌려 영양·자리·보관을 셈한다. 이름은 그대로 둔다
let siL=null,siM=new Map();
function standIn(n){
  if(!n||noMeal(n)||!ISMEAL.test(n))return undefined;const L=recs();if(siL!==L){siL=L;siM=new Map()}
  if(siM.has(n))return siM.get(n);const k=kinOf(n),W=String(n).split(" ").slice(0,-1).filter(w=>w.length>1);let b=null,bs=-99;
  if(k)for(const r of L){if(r.q||!r.ing?.length||!r.ro||kinOf(r.n)!==k)continue;const s=W.filter(w=>r.n.includes(w)).length*20-r.n.length-(r.h||0)*3;if(s>bs){bs=s;b=r}}
  const o=b?{...b,n,like:b.n,fav:0}:undefined;siM.set(n,o);return o;
}
// 이미 짜 둔 식단에, 나중에 냉장고에 넣은 만든 음식을 올린다. 같은 무리를 새로 만들기로 한 자리가 있으면 그 자리부터 쓰고, 남은 비슷한 것은 다른 메뉴로 바꾼다
function useMade(){
  const P=S.plan,now=today(),set=S.set,put=[],cut=[];if(!P?.meals||!F.some(i=>i.kind==="dish"||READYF.test(i.al||i.n)))return {put,cut};
  const ok=k=>freeMeal(k)&&!lateMeal(k)&&!P.meals[k].ev,K=()=>Object.keys(P.meals).filter(ok).sort(),not=(k,e)=>!isDish(e)||e.st==="stock"||isOwn(k,e.r)||P.cooked[bk(e)];
  const A=freeStock(P,set,F,now),on=(n,d)=>Object.keys(P.meals).some(k=>Math.abs(diff(DAY(k),d))<1&&P.meals[k].d.some(e=>e.r===n))||Object.keys(P.log||{}).some(k=>DAY(k)===d&&P.log[k].d.includes(n));
  for(const x of A)for(let g=0;g<8;g++){
    const r=findRec(x.n),q=kinOf(x.n),ro=stockRole(x.n),known=!!r.ing?.length,lim=x.exp<addDays(now,13)?x.exp:addDays(now,13);let best=null,bs=-1e9;
    if(known&&!dietOK(r,set))break;
    // 0: 어울리는 상에만. 1: 그런 상이 없어 기한을 넘길 것 같으면 같은 재료가 겹쳐도 올린다
    for(const lax of [0,1])if(!best)for(const k of K()){const d=DAY(k),ml=P.meals[k],w=weight(set,P,k)*(ml.t==="T"?mul(ml,{r:x.n}):1);if(d>lim||!(w>0)||x.por<w*.6||on(x.n,d))continue;
      const nb1=on(x.n,addDays(d,-1))||on(x.n,addDays(d,1));if(nb1&&(diff(x.exp,d)>1||iceDish(x.n)))continue;
      const D=dishesAt(P,k),hot=known&&heatOf(r)>capOf(set,P,k);
      ml.d.forEach((e,i)=>{if(not(k,e))return;const same=!!q&&kinOf(e.r)===q,R=roleIn(ml,e),fit=ml.t==="T"?(R==="S"?ro.includes("S"):!/S/.test(ro)&&/[BPA]/.test(ro)):ml.t==="P"&&!i?/P/.test(ro):ml.t==="E"&&!i?ro.includes("E")&&(!r.m||r.m.includes(MEAL(k))):ro.includes(R);
        if(!fit)return;const L=D.filter(o=>o.n!==e.r);if(known&&(L.some(o=>mixBad(r,o))||offT(ml.t,r)&&!same||!same&&clash(r,L)>=(lax?40:HARDC)))return;if(hot&&!L.some(o=>!(heatOf(o)>capOf(set,P,k))))return;
        const u=usesOf(P,e).length,s=(same?100:0)-diff(d,now)*(diff(x.exp,now)<5?3:1)-(u>1&&!same?6:0)-(nb1?13:0)-(P.meals[k].d.filter(y=>y.st==="stock").length>=set.side?9:0)-(known?clash(r,L):0)*.5-(d===now?1:0);if(s>bs){bs=s;best=[k,i,w]}})}
    // 한 그릇 음식인데 한 그릇 끼니가 없으면 밥상 하나를 통째로 바꾼다
    if(!best&&/E/.test(ro)&&known)for(const k of K()){const d=DAY(k),ml=P.meals[k],w=weight(set,P,k);if(d>lim||ml.t!=="T"||x.por<w*.6||on(x.n,d)||on(x.n,addDays(d,-1))||on(x.n,addDays(d,1))||heatOf(r)>capOf(set,P,k)||!r.m?.includes(MEAL(k))||P.force?.[k]||ml.d.some(e=>isDish(e)&&(not(k,e)||usesOf(P,e).length>1&&e.st==="fresh")))continue;best=[k,-1,w];break}
    // 양식 수프는 토스트나 달걀 같은 가벼운 양식 끼니에 곁들인다. 그런 끼니가 없으면 아침·점심 한 끼의 상을 새로 차린다
    if(!best&&known&&westy(r)&&/S/.test(ro)){for(const k of K()){const d=DAY(k),ml=P.meals[k],w=weight(set,P,k),D=dishesAt(P,k);if(d>lim||x.por<w*.6||on(x.n,d)||ml.t!=="E"||D.length!==1||heatOf(r)>capOf(set,P,k)||D[0].cu!=="양"||trait(D[0]).k==="국물"||/파스타|스파게티|리조또|그라탕|국수|면$/.test(D[0].n)||mixBad(D[0],r))continue;best=[k,-2,w];break}
      if(!best)for(const k of K()){const d=DAY(k),ml=P.meals[k];if(d>lim||MEAL(k)==="d"||P.force?.[k]||on(x.n,d)||x.por<weight(set,P,k)*.6||!ml.d.some(isDish)||ml.d.some(e=>isDish(e)&&not(k,e)))continue;const old=P.meals[k];P.meals[k]={t:"E",d:[{r:x.n,c:x.c,st:"stock"},{r:"\u0001",c:d,st:"fresh"}]};const y=["E","A","B"].flatMap(q=>candidates(P,k,1,set,FS(),recs(),now,q,200)).find(o=>o.cu==="양"&&!o.rc&&o.t<=25&&trait(o).k!=="국물"&&!/수프|스튜|파스타|스파게티|리조또|그라탕|국수|면$/.test(o.n)&&!mixBad(o,r)&&clash(o,[r])<HARDC);if(!y){P.meals[k]=old;continue}{const nw=P.meals[k];nw.d[1]={r:y.n,c:d,st:"fresh"};P.meals[k]=old;dropMeal(P,k,now);P.meals[k]=nw}put.push([k,x.n]);x.por-=weight(set,P,k);best=[k,-3,0];break}
      if(best?.[1]===-3)continue}
    if(!best)break;const [k,i,w]=best,e={r:x.n,c:x.c,st:"stock"};
    if(i===-2)P.meals[k].d.unshift(e);else if(i<0)P.meals[k]={t:"E",d:[e,...(r.cu!=="양"?P.meals[k].d.filter(y=>y.st==="base").slice(0,1):[])]};else{put.old=put.old||[];if(P.meals[k].d[i].r!==x.n)put.old.push(P.meals[k].d[i].r);P.meals[k].d[i]=e}
    x.por-=w;put.push([k,x.n]);
  }
  const H=heldKin(P,set,F,now);
  if(Object.keys(H).length)for(let g=0;g<30;g++){let hit=null;for(const k of K()){const i=P.meals[k].d.findIndex(e=>!not(k,e)&&heldAt(H,e.r,DAY(k)));if(i>=0&&!cut.some(c=>c[0]===k&&c[1]===P.meals[k].d[i].r)){hit=[k,i];break}}
    if(!hit)break;const n=P.meals[hit[0]].d[hit[1]].r;reseat(hit[0],hit[1]);cut.push([hit[0],n])}
  return {put,cut};
}
