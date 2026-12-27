// 방송에 나온 요리. 여기에는 공식 영상 링크만 둔다. [이름, 영상, 있으면 앞에 올릴 재료]
const TVK=[["두부조림","As8bN8Yr8oQ",["두부"]],["황태해장국","NlaIu6iSRtw",["북어채"]],["어묵제육","HyaQaxPqUNc",["어묵"]],["어묵볶이","wTak9YFltc8",["어묵"]],["만원찜닭","91KSUbId_fE",["닭고기"]],["고추장버터등갈비","Zo-fyaKH1GI",["돼지고기"]],["평생갈비찜","08gB4NmhkQ0",["소갈비"]],["가지전","jHaWY84BhoQ",["가지"]],["어향가지","YN9OGY6GEWU",["가지"]],["깻잎전","x9zcO0tldyA",["깻잎"]],["동태전","tjaY3RjR38M",["동태포"]],["양념돼지갈비","E7tCGvcsN2Y",["돼지고기"]],["감자탕","9iwaoHo9jV0",["돼지고기"]],["왕돈가스","HyHZML6OyDo",["돼지고기"]],["김치찜","ITwHSNV7i2I",["김치"]],["제육볶음","oe_WhcK2X4Q",["돼지고기"]],["소불고기","GBTXOT256t4",["소고기"]],["된장찌개","q7jPrVsTvSo",["두부"]],["부대찌개","8tboG5KA3qs",["햄"]],["오징어회무침","MSf9iVH1oro",["오징어"]],["고추장비빔면","V9eWLOwurMI",["국수"]],["달걀볶음밥과 김치볶음밥","cMu0Ij8j3_0",["달걀"]],["김밥","fC9leO9Oj9c",["김"]],["꿀새우피자","NWuYo7sYHlo",["새우"]]];
const TVJ=[["누구나 따라 하는 초간단 요리 모음","GpspfdWPFSM",[]],["15분 만두 요리 모음","ujKImM3J3cg",["만두"]],["편식하는 사람을 위한 요리 모음","ImdVsJNztac",[]],["샘킴의 닭볶음탕 한 상","Ncf_RC4NQlk",["닭고기"]],["최현석의 크림파스타","d-bsSzQAkBY",["스파게티면"]],["정호영의 연어 요리","DN8G3xSJtd4",["연어"]]];
const TVP=[["편스토랑 요리 영상 전체 보기","PLg2BLEVqgZxV3fGRjFyLxN87pv8Kku9nl"],["냉장고를 부탁해 15분 요리 전체 보기","PL5qRfk4DowRC6HTBdsyEJqRlghV7Pr_kG"]];
const tvRow=([n,v,m])=>`<a class="krow" href="https://www.youtube.com/watch?v=${v}" target="_blank" rel="noopener"><b>${esc(n)}</b><span>${m.length&&m.every(x=>inFridge(F,x,today()))?`<span class="pill ok">${esc(m[0])} 있음</span>`:"영상 보기"}</span></a>`;
const tvSort=L=>{const h=x=>x[2].length&&x[2].every(n=>inFridge(F,n,today()))?0:1;return [...L].sort((a,b)=>h(a)-h(b))};
// 개인용 앱에만 넣은 방송 요리. 남에게 주는 파일(배운 것 내보내기)에는 넣지 않는다
const tvMine=x=>!!x?.r&&!x.pack&&S.chans.some(c=>c.id===x.r.ch&&c.name==="편스토랑");
const TVSHEET={tv(){return `<div class="row"><h2 class="grow">방송에 나온 요리</h2><button data-act="close">닫기</button></div>
<p class="note">누르면 방송국의 공식 영상이 열립니다. 냉장고에 재료가 있는 것이 위에 나옵니다.</p>
<h3>편스토랑</h3><p class="note">영상 설명란에 재료 양과 순서가 있습니다.</p><div class="card klist">${tvSort(TVK).map(tvRow).join("")}</div>
<h3>냉장고를 부탁해</h3><p class="note">방송에서 재료 양을 거의 알려 주지 않습니다. 정호영 셰프가 양까지 공개한 요리는 메뉴에 들어 있습니다.</p><div class="card klist">${tvSort(TVJ).map(tvRow).join("")}</div>
<div class="col">${TVP.map(([t,p])=>`<a class="btnl" href="https://www.youtube.com/playlist?list=${p}" target="_blank" rel="noopener">${t}</a>`).join("")}</div>
<p class="note">${(n=>n?`편스토랑 요리 ${n}가지는 우리 집 식단에도 들어 있습니다. 집에서만 쓰는 것이라 나눔용 앱과 내보내기 파일에는 들어가지 않습니다.`:"방송 레시피는 양과 순서를 옮겨 담지 않고 공식 영상으로 이어 드립니다.")(RC.filter(tvMine).length)}</p>`}};
const TVACT={tv(){openSheet({t:"tv"})}};
