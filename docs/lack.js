// 가게에 없는 재료: 비슷한 재료로 대신하거나, 빼거나, 메뉴를 바꾼다
// plan.sub[묶음]={없는 재료: 대신 쓸 재료 또는 ""(빼기)}, plan.out[재료]=이날까지는 새로 고르지 않음
const ALT={"부추":["대파","양파"],"상추":["양배추","깻잎","오이"],"깻잎":["상추","대파"],"미나리":["대파","부추"],"애호박":["가지","양배추"],"가지":["애호박"],"파프리카":["당근","양파"],"당근":["파프리카"],"브로콜리":["컬리플라워","양배추","시금치"],"컬리플라워":["브로콜리","양배추"],"버섯":["양파","애호박"],"시금치":["상추","양배추"],"숙주":["콩나물","양배추"],"콩나물":["숙주"],"오이":["양배추","상추"],"아스파라거스":["브로콜리","마늘쫑"],"마늘쫑":["아스파라거스"],"대파":["양파","부추"],"양파":["대파","양배추"],"배추":["양배추"],"양배추":["배추","상추"],"감자":["고구마"],"무":["감자","배추"],"두부":["순두부"],"우유":["생크림"],"고구마":["감자"],"연근":["우엉"],"우엉":["연근","당근"],"토마토":["토마토소스","파프리카"],"토마토소스":["토마토"],
"돼지고기":["닭고기","소고기"],"소고기":["돼지고기"],"닭고기":["돼지고기"],"오리고기":["닭고기"],"다짐육":["돼지고기","소고기"],"훈제오리":["햄"],"햄":["맛살","어묵"],"어묵":["맛살"],"맛살":["햄"],
"고등어":["삼치"],"삼치":["고등어"],"갈치":["삼치","고등어"],"대구살":["동태포"],"동태포":["대구살"],"오징어":["새우"],"새우":["오징어"],"바지락":["새우"],"순두부":["두부"],"메추리알":["달걀"],"생크림":["우유"],
"국수":["칼국수면"],"칼국수면":["국수","우동면"],"우동면":["칼국수면"],"떡국떡":["떡볶이떡"],"떡볶이떡":["떡국떡"],"스파게티면":["마카로니"],"마카로니":["스파게티면"],"또띠아":["피타브레드","식빵"],"피타브레드":["또띠아","식빵"],"햄버거빵":["식빵"]};
const ALTHOW={"다짐육":"잘게 다져 쓰세요","토마토":"졸이는 시간을 줄이세요","순두부":"크게 떠서 넣으세요","두부":"맨 나중에 넣고 젓지 마세요","우유":"우유 양의 절반만 넣고 물로 채우세요","생크림":"덜 진하니 조금 더 졸이세요","메추리알":"삶아서 반으로 자르세요"};
// 요리 이름이 될 만큼 중요한 재료라도 이만큼 비슷하면 그대로 대신한다
const TWIN={"고등어":"삼치","삼치":"고등어","대구살":"동태포","동태포":"대구살","떡국떡":"떡볶이떡","떡볶이떡":"떡국떡","국수":"칼국수면","칼국수면":"국수","순두부":"두부","피타브레드":"또띠아","또띠아":"피타브레드"};
const ingB=(plan,key,r)=>{const s=plan.sub?.[key];if(!s||!r?.ing)return r?.ing||[];const o=[];for(const x of r.ing){const t=Object.hasOwn(s,x[0])?s[x[0]]:null;if(t===null)o.push(x);else if(t){const g=gramOf(x[0],x[1]||0,x[2]);o.push(g?[t,Math.round(g),"g"]:[t,x[1],x[2]])}}return o};
const outBan=(plan,r,c,F)=>{const o=plan.out;if(!o)return false;for(const [n] of r.ing||[])if(o[n]&&c<=o[n]&&leftOn(F,n,c,0,r)===null&&(r.n.includes(n)||shareOf(r,n)>.12))return true;return false};
const shareOf=(r,n)=>{let a=0,x=0;for(const [m,q,u] of r.ing){const g=gramOf(m,q||0,u);a+=g;if(m===n)x+=g}return a?x/a:0};
// 이 요리에는 안 맞는 바꿈
const BADALT=(n,t,r)=>t==="토마토소스"&&!/스튜|수프|파스타|스파게티|카레|찜|조림|리조또|피자/.test(r.n)||t==="파프리카"&&n==="토마토"&&!/샐러드|무침|샌드|볶음/.test(r.n)||t==="순두부"&&!/찌개|국$|탕$|전골/.test(r.n)||n==="무"&&(/무침|생채|나물|깍두기/.test(r.n)||t==="배추"&&!/국|탕|전골|찌개/.test(r.n)||t==="감자"&&!/조림|찜|탕|찌개|국/.test(r.n))||n==="감자"&&/국|탕|찌개|수프/.test(r.n)&&t==="고구마";
const subsOf=(n,r,set,L)=>(ALT[n]||[]).filter(t=>!L.includes(t)&&!BADALT(n,t,r)&&priceOf(t)&&!r.ing.some(x=>x[0]===t)&&fits({...r,ing:r.ing.map(x=>x[0]===n?[t,x[1],x[2]]:x)},set));
function lackPick(n,r,S1,have){
  const sh=shareOf(r,n),cat=ING[n]?.[0]||"",star=r.n.includes(n)||sh>=.3&&/고기|해산물|곡류|두부/.test(cat);
  if(star)return TWIN[n]&&S1.includes(TWIN[n])?"s:"+TWIN[n]:"m";
  const s=S1.find(have)||S1[0];if(n==="달걀"&&!s&&/국$|덮밥|볶음밥|비빔밥|주먹밥/.test(r.n))return "x";if(cat==="곡류·면"&&!s)return "m";return sh<=.06&&!(s&&have(s))?"x":s?"s:"+s:sh<=.12&&cat==="채소"?"x":"m";
}
// L: 없는 재료, T: {from,to}, D: 손으로 고른 것 {"재료|묶음":"s:대파"|"x"|"m"|"k"}, A: {묶음: 몇 번째 메뉴}, inBuy: 이번에 사는 재료
const pro=x=>(dishNut(x)?.[2]||0)>=11;
// 식단을 새로 짠 뒤에도, 가게에 없다고 한 재료가 조금 드는 요리는 저절로 대신하거나 뺀다
function autoSub(plan,set,F,recs,now){
  const L=Object.keys(plan.out||{});if(!L.length)return;
  for(const b of Object.values(batches(plan,set))){
    if(b.c<now||plan.cooked[b.key])continue;const r=recs.find(x=>x.n===b.r);if(!r?.ing)continue;
    for(const n of L){if(b.c>plan.out[n]||leftOn(F,n,b.c)!==null)continue;const r0={...r,ing:ingB(plan,b.key,r)};if(!r0.ing.some(x=>x[0]===n))continue;
      const S1=subsOf(n,r0,set,L);let ch=lackPick(n,r0,S1,x=>leftOn(F,x,b.c)!==null);if(ch==="m"){if(!S1.length)continue;ch="s:"+S1[0]}const o=plan.sub=plan.sub||{};(o[b.key]=o[b.key]||{})[n]=ch==="x"?"":ch.slice(2)}
  }
}
// 바꾼 요리 때문에 새로 살 것의 부담. 비싼 고기를 새로 사는 메뉴보다 집에 있거나 싼 것으로 되는 메뉴가 먼저
const wonM=L=>L.reduce((a,n)=>a+Math.max(1.2,Math.min(6,(priceOf(n)?.[0]||3000)/2000)),0);
function planLack(plan,set,F,recs,now,T,L0,D={},A={},inBuy=[],KY=null){
  // KY: {재료: 이 부위를 쓰는 묶음들}. 있으면 그 요리만 바꾸고, 재료 전체를 없는 것으로 치지 않는다
  const L=[...new Set(L0.map(bn))];inBuy=inBuy.map(bn);
  const P=JSON.parse(JSON.stringify(plan)),lines=[],day=b=>!T.rng&&!T.each&&b.c>now&&b.uses[0]===b.c+"b"&&(isCut(set,b.c)||shopOf(set).length&&shopDay(set,b.c))?addDays(b.c,-1):b.c,B=Object.values(batches(P,set)).filter(b=>b.c>=now&&day(b)>=T.from&&day(b)<=T.to&&!P.cooked[b.key]).sort((a,b)=>a.c<b.c?-1:1),have=n=>leftOn(F,n,T.from)!==null||inBuy.includes(n)&&!L.includes(n);
  P.out=P.out||{};for(const n of L)if(!KY?.[n])P.out[n]=T.to;const used=new Set(Object.values(P.meals).flatMap(m=>m.d.map(e=>e.r)));
  for(const b of B){
    const r=recs.find(x=>x.n===b.r);if(!r?.ing)continue;const r0={...r,ing:ingB(P,b.key,r)},X=L.filter(n=>r0.ing.some(x=>x[0]===n)&&(!KY?.[n]||KY[n].includes(b.key)));if(!X.length)continue;
    const tk=new Set(),it=X.map(n=>{const S1=subsOf(n,r0,set,L),ch=D[n+"|"+b.key]||lackPick(n,r0,S1.filter(t=>!tk.has(t)),have);if(ch[0]==="s")tk.add(ch.slice(2));return {n,S1,ch}}),l={key:b.key,r:b.r,c:b.c,it,to:"",more:[],alts:0};
    if(it.some(i=>i.ch==="m")){
      const k=b.uses.find(u=>P.meals[u]?.d.some(e=>isDish(e)&&bk(e)===b.key)),i=k?P.meals[k].d.findIndex(e=>isDish(e)&&bk(e)===b.key):-1;
      const C=i<0?[]:candidates(P,k,i,set,F,recs,now,undefined,60).filter(x=>x.ing&&!used.has(x.n)&&!x.ing.some(([m])=>L.includes(m)&&leftOn(F,m,b.c)===null)).map((x,j)=>({x,m:[...new Set(x.ing.map(y=>y[0]))].filter(m=>!have(m)),j:j+(pro(r)&&!pro(x)?30:0)})).sort((a,b)=>wonM(a.m)+a.j*.12-wonM(b.m)-b.j*.12).slice(0,6);
      if(C.length){const c=C[(A[b.key]||0)%C.length];l.to=c.x.n;l.more=c.m;l.alts=C.length;used.add(c.x.n);setDish(P,k,i,c.x.n,set,now);if(P.meals[k].ev){delete P.meals[k].ev;P.force[k]=P.meals[k].t}}
      else for(const y of it)if(y.ch==="m"){y.ch=y.S1.length?"s:"+y.S1[0]:"k";y.none=1}
    }
    if(!l.to)for(const y of it){if(y.ch==="k")continue;const o=P.sub=P.sub||{},v=y.ch==="x"?"":y.ch.slice(2),s=o[b.key]=o[b.key]||{},prev=Object.keys(s).find(q=>s[q]===y.n);s[prev||y.n]=v}
    lines.push(l);
  }
  for(const l of lines)if(!l.to)for(const y of l.it)if(y.ch==="k")delete P.out[y.n];   // 따로 구한다고 한 것은 막지 않는다
  return {P,lines};
}
if(typeof module!=="undefined")module.exports={ALT,ALTHOW,ingB,outBan,subsOf,lackPick,planLack};
