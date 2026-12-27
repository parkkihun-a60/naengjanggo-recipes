// 장보기: 산 것을 어느 날 어느 메뉴에 얼마나 쓰는지. e.us는 logic.js의 shopping()이 채운다
const usAmt=(n,q,u)=>{const g=gramOf(n,q||0,u);if(!g)return q>0?(q<1?"조금":Math.round(q*2)/2+(u||"")):"적당히";const a=amtTxt(n,g),c=CU[bn(n)];if(a==="조금")return gTxt(g<30?Math.max(1,Math.round(g)):Math.round(g/10)*10);return c&&modeOf(n)==="c"&&g>=c[1]*.2?exTxt(n,tidyU(n,g)):c&&!/^(달걀|메추리알)$/.test(bn(n))&&/^(반 |[\d.]+)(개|마리|모|통|포기|송이|대)$/.test(a)?`${a} <small>${gTxt(g<30?Math.max(1,Math.round(g)):Math.round(g/10)*10)}</small>`:a};
const usDay=c=>c===today()?"오늘":c===addDays(today(),1)?"내일":`${W[dow(c)]} ${+c.slice(8)}`;
const usMeal=x=>!x.k?"":DAY(x.k)===x.c?MEALS[MEAL(x.k)]||"간식":"미리";   // 미리: 그날 만들어 두고 다른 날 먹는다
const usRows=e=>{const L=[...(e.us||[])].sort((a,b)=>a.c<b.c?-1:a.c>b.c?1:"bld".indexOf(a.k?.slice(-1))-"bld".indexOf(b.k?.slice(-1))),o=[];for(const x of L){const y=o.find(y=>y.key&&y.key===x.key);if(y)y.q+=x.q;else o.push({...x})}return o};
// 남는 양과 그것을 어떻게 할지
function usLeft(e){
  const p=e.pk;if(!p?.k)return null;const per=p.p[1],L=p.left||0;if(L<=per*.08)return ["","다 씁니다"];
  const d=shelfD(e.name),raw=/고기|해산물/.test(p.cat);return [usAmt(e.name,L,"g"),raw?"산 날 얼리기":d>=21?"오래 두고 씀":FRZ[bn(e.name)]?`${d}일 안에 쓰거나 얼리기`:`${d}일 안에 쓰기`];
}
function useBox(e){
  if(e.ev||!e.us?.length)return "";const R=usRows(e),lf=usLeft(e),tot=e.pk?.k?e.pk.k*e.pk.p[1]:0,G=R.map(x=>gramOf(e.name,x.q,e.u)||0),h=e.part||0,sum=G.reduce((a,b)=>a+b,0);
  const all=Math.max(tot+h,sum),bar=all&&sum?`<div class="ubar" aria-hidden="true">${G.map(g=>`<i style="width:${(g/all*100).toFixed(1)}%"></i>`).join("")}</div>`:"";
  return `<div class="ubox" style="--c:var(--${catVar(e.cat)})">${bar}${R.map(x=>`<div class="ur"><span class="ud">${usDay(x.c)}${usMeal(x)?" "+usMeal(x):""}</span><span class="um">${esc(x.r)}${x.n>1?` <small>${x.n}끼분</small>`:""}</span><b>${x.q>0?usAmt(e.name,x.q,e.u):x.q===0&&x.cut?"빼고 만듦":"적당히"}</b></div>`).join("")}${h?`<div class="ur ux"><span class="ud">집에 있음</span><span class="um">먼저 쓰고 모자란 만큼만 삽니다</span><b>${usAmt(e.name,h,"g")}</b></div>`:""}${lf?`<div class="ur ux"><span class="ud">남음</span><span class="um">${lf[1]}</span><b>${lf[0]||"없음"}</b></div>`:""}</div>`;
}
// 날짜·메뉴별로 보기: 하루에 만들 음식마다 들어가는 재료와 양. 집에 있는 것은 따로 표시한다
function dayUse(s){
  const D={};for(const [L,home] of [[s.buy,0],[s.have,1],[s.old,1],[s.skip,2]])for(const e of L)for(const x of usRows(e)){const d=D[x.c]=D[x.c]||{},m=d[x.key||x.r]=d[x.key||x.r]||{...x,L:[]};m.L.push({e,q:x.q,home})}
  const o="bld";return Object.keys(D).sort().map(c=>`<b class="gh">${c===today()?"오늘 ":""}${W[dow(c)]}요일 <small>${md(c)}</small></b>`+Object.values(D[c]).sort((a,b)=>o.indexOf(a.k?.slice(-1))-o.indexOf(b.k?.slice(-1))).map(m=>`<div class="dm"><div class="dmh"><span class="ud">${m.baby?"아기":usMeal(m)}</span><b>${esc(m.r)}</b>${m.n>1?`<small>${m.n}끼분</small>`:""}</div><div class="dml">${m.L.sort((a,b)=>a.home-b.home).map(({e,q,home})=>`<span class="${home?"hm":""}" style="--c:var(--${catVar(e.cat)})"><i class="dot"></i>${esc(showN(e.name))} <b>${q>0?usAmt(e.name,q,e.u):"적당히"}</b>${home===1?" 집에 있음":home===2?" 안 사도 됨":""}</span>`).join("")}</div></div>`).join("")).join("");
}
const useTabs=()=>`<div class="chips utab">${chip(S.set.shopBy!=="day","shopby",'data-v=""',"재료별")}${chip(S.set.shopBy==="day","shopby",'data-v="day"',"날짜·메뉴별")}</div>`;
