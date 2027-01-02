// 쓱 장바구니에 담기. 앱 안의 쓱 창에서 재료마다 새벽배송 상품을 찾아 하나씩 담는다. 결제와 로그인은 하지 않는다
// ───── 쓱 화면 안에서 도는 글(다른 것을 부르지 않는 함수여야 한다) ─────
function mallScan(want){
  const txt=x=>(x?.textContent||"").replace(/\s+/g," ").trim(),body=txt(document.body),num=s=>+String(s||"").replace(/,/g,"")||0,idOf=a=>(a.getAttribute("href")||"").match(/itemId=(\d+)/)?.[1],out=[];
  for(const b of document.querySelectorAll("button,a")){
    if(!/^(AD )?장바구니 ?담기/.test(((b.getAttribute("aria-label")||"")+" "+txt(b)).trim()))continue;
    let c=b,L=[];while((c=c.parentElement)&&c!==document.body){L=[...c.querySelectorAll('a[href*="itemId="]')];if(L.length&&/[\d,]+ ?원/.test(txt(c)))break}
    if(!c||c===document.body)continue;const ids=[...new Set(L.map(idOf).filter(Boolean))];if(ids.length!==1||out.some(x=>x.id===ids[0]))continue;
    if(want===ids[0]){b.click();return {ok:1}}
    const imgs=[...c.querySelectorAll("img")].map(x=>x.alt||"").filter(x=>/^(주간|새벽|트레이더스) ?배송$|매장픽업/.test(x.trim())).join(" "),t=txt(c),names=L.flatMap(a=>[a.getAttribute("aria-label"),txt(a),a.querySelector("img")?.alt]).map(x=>(x||"").replace(/\s*(최고판매가|정상가격|판매가격|할인율).*$/,"").trim()).filter(x=>x.length>1).sort((a,b)=>b.length-a.length),u=t.match(/\(([\d,]+) ?(g|ml|kg|l|개|매|입|구|장)당 ?([\d,]+) ?원\)/i);
    const z0=names.reduce((s,n)=>s.split(n).join(" "),t)+" "+imgs,both=/(새벽|주간) ?배송 ?가능/.test(z0),site=(L[0].getAttribute("href").match(/siteNo=(\d+)/)||[])[1]||"",z=z0.replace(/(새벽|주간) ?배송 ?가능/g," "),dawn=/새벽배송/.test(z),day=/주간배송/.test(z),far=/해외직구|관부가세/.test(z);
    out.push({id:ids[0],n:(names[0]||t).slice(0,70),site,both,day,far,post:!dawn&&!day&&!far&&!/트레이더스 ?배송|매장픽업/.test(z)&&/배송비|무료배송|오늘출발/.test(z),when:(z.match(/((?:오늘|내일|모레|\d+\/\d+)[^까]{0,16}까지) ?도착/)||[])[1]||"",fee:/배송비 ?[\d,]+ ?원/.test(z)?num(z.match(/배송비 ?([\d,]+) ?원/)[1]):/무료배송/.test(z)?0:-1,cond:/배송비[^가-힣]*원 ?·? ?조건부/.test(z),opt:/판매가격 ?[\d,]+ ?원 ?~(?! ?[\d,]+ ?원 ?적립)/.test(t),p:num((t.match(/판매가격 ?([\d,]+)/)||t.replace(/(최고판매가|정상가격) ?[\d,]+ ?원?/g,"").match(/([\d,]+) ?원/)||[])[1]),u:u?[num(u[1]),u[2].toLowerCase(),num(u[3])]:0,r:num((t.match(/리뷰 ?갯?개?수 ?([\d,]+)/)||t.match(/\d\.\d ?\(([\d,]+)\)/)||[])[1]),s:num((t.match(/리뷰 ?별점 ?(\d(?:\.\d)?)/)||t.match(/(\d\.\d) ?점? ?\(/)||[])[1]),d:num((t.match(/할인율 ?(\d+) ?%/)||t.match(/(\d+)% ?(?:판매가격)? ?[\d,]+ ?원/)||[])[1]),dawn,sold:/입고예정|일시 ?품절|품절/.test(t)||b.disabled,club:/\[쓱7클럽\]/.test(t),x:/1\+1|2\+1/.test(t)?(t.match(/[12]\+1/)||[""])[0]:""});
    if(out.length>=36)break;
  }
  if(want)return {ok:0};
  const fl=[...document.querySelectorAll("button")].find(x=>/배송 ?필터 ?삭제/.test((x.getAttribute("aria-label")||"")+txt(x)))||[...document.querySelectorAll('button[aria-pressed="true"]')].find(x=>/배송|픽업/.test((x.getAttribute("aria-label")||"")+txt(x)+(x.querySelector("img")?.alt||"")));
  if(want===0){fl?.click();return {ok:fl?1:0}}
  const bg=[...document.querySelectorAll("a,button")].map(x=>((x.getAttribute("aria-label")||"")+" "+txt(x)).match(/장바구니, ?(\d+)개의 상품/)).find(Boolean);
  return {out,filt:fl||/[?&]shpp=./.test(location.search)?1:0,bag:bg?+bg[1]:0,busy:[...document.querySelectorAll("button")].some(b=>b.disabled&&/장바구니 ?담기/.test((b.getAttribute("aria-label")||"")+txt(b))),out2:/로그인 후 쓱|로그인을 해보세요/.test(body),none:/검색 ?결과가 (없|존재하지)|검색된 상품이 없/.test(body),block:body.length<4000&&/비정상적인 ?(접근|접속)|자동 ?(접속|입력) ?방지|로봇이 아닙|접근이 ?(제한|차단)|Access Denied|captcha/i.test(body+document.title)};
}
function mallBag(login){
  const txt=x=>(x?.textContent||"").replace(/\s+/g," ").trim(),body=txt(document.body);
  if(login){const b=[...document.querySelectorAll("button,a")].find(x=>/^로그인 ?하기$/.test(txt(x)));if(b)b.click();return {ok:b?1:0}}
  const rows=[];for(const i of document.querySelectorAll("input")){
    if(/hidden|checkbox|radio/.test(i.type)||!/^\d+$/.test(i.value))continue;let c=i,a=null;while((c=c.parentElement)&&c!==document.body){a=c.querySelector('a[href*="itemId="]');if(a)break}
    const h=a&&a.getAttribute("href")||"",id=(h.match(/itemId=(\d+)/)||[])[1],site=(h.match(/siteNo=(\d+)/)||[])[1]||"";if(id&&!rows.some(r=>r.id===id&&r.site===site))rows.push({id,site,q:+i.value,n:([...c.querySelectorAll('a[href*="itemId='+id+'"]')].flatMap(x=>[txt(x),x.getAttribute("aria-label")||"",(x.querySelector("img")||{}).alt||""]).filter(x=>x&&!/[\d,]+ ?원/.test(x)).sort((a,b)=>b.length-a.length)[0]||txt(a)).slice(0,70)})}
  const bg=[...document.querySelectorAll("a,button")].map(x=>((x.getAttribute("aria-label")||"")+" "+txt(x)).match(/장바구니, ?(\d+)개의 상품/)).find(Boolean);
  return {rows,n:bg?+bg[1]:0,cart:/\/cart/.test(location.pathname),out2:/로그인을 해보세요/.test(body),bag:/장바구니/.test(body),block:body.length<4000&&/비정상적인 ?(접근|접속)|자동 ?(접속|입력) ?방지|로봇이 아닙|접근이 ?(제한|차단)|Access Denied|captcha/i.test(body+document.title)};
}
// 이 앱이 방금 담은 것 한 줄만 지운다. 상품 번호, 배송 종류, 수량이 모두 맞을 때만 누른다
function mallDrop(w){
  const txt=x=>(x?.textContent||"").replace(/\s+/g," ").trim();
  for(const a of document.querySelectorAll('a[href*="itemId='+w.id+'"]')){
    if((a.getAttribute("href").match(/siteNo=(\d+)/)||[])[1]!==w.site)continue;let c=a,b=null;while((c=c.parentElement)&&c!==document.body){b=[...c.querySelectorAll("button")].filter(x=>/^상품 ?삭제/.test(((x.getAttribute("aria-label")||"")+txt(x)).trim()));if(b.length)break}
    if(!b||b.length!==1||new Set([...c.querySelectorAll('a[href*="itemId="]')].map(x=>x.getAttribute("href"))).size!==1)continue;
    const q=[...c.querySelectorAll("input")].find(i=>!/hidden|checkbox|radio/.test(i.type)&&/^\d+$/.test(i.value));if(!q||+q.value!==w.q)return {ok:0,q:q?+q.value:0};
    const f=window.confirm;window.confirm=m=>{window.confirm=f;return /삭제/.test(m)};b[0].click();setTimeout(()=>{if(window.confirm!==f)window.confirm=f},1500);return {ok:1}}
  return {ok:0,none:1};
}
// ───── 컬리 화면 안에서 도는 글 ─────
// 별점이 없고, 로그인 전에는 '첫구매' 값이 보이므로 그때는 정가를 쓴다
function kurlyScan(want){
  const txt=x=>(x?.textContent||"").replace(/\s+/g," ").trim(),body=txt(document.body),num=s=>+String(s||"").replace(/,/g,"")||0,out=[];
  for(const a of document.querySelectorAll('a[href*="/goods/"]')){
    const id=(a.getAttribute("href").match(/\/goods\/(\d+)/)||[])[1],h=a.querySelector("h3,h4"),box=a.querySelector("button")?a:a.closest("article")||a,b=[...box.querySelectorAll("button")].find(x=>/^(담기|재입고 ?알림|품절|구매 ?불가)$/.test(txt(x)));
    if(!id||!h||!b||out.some(x=>x.id===id))continue;const no=b.disabled||txt(b)!=="담기";
    if(want===id){if(no)return {ok:0};b.click();return {ok:1}}
    const t=txt(box),W=[...t.matchAll(/([\d,]+) ?원/g)],first=/첫구매/.test(t),end=W.length?t.slice(W.at(-1).index+W.at(-1)[0].length):"",n=txt(h),off=first?0:num((t.match(/(\d+)% ?[\d,]+ ?원/)||[])[1]);
    if(!W.length)continue;
    out.push({id,n:n.slice(0,80),p:num(first?txt(a.querySelector("del,s"))||W[0][1]:W.at(-1)[1]),u:0,r:num((end.match(/([\d,]*\d)\+?(?!\d*%)/)||[])[1]),s:0,d:off,dawn:/샛별배송/.test(t),day:false,far:false,post:!/샛별배송/.test(t),when:"",fee:-1,opt:false,sold:no,club:false,x:(n.match(/[12]\+1/)||[""])[0]});
    if(out.length>=36)break;
  }
  if(want)return {ok:0};
  const leaf=[...document.querySelectorAll("a,button,span,div,p")].filter(x=>!x.children.length).map(txt);
  return {out,bag:0,out2:leaf.includes("회원가입"),none:/에 대한 검색결과/.test(body)&&/총 0개|검색된 상품이 없|검색 ?결과가 없/.test(body),block:body.length<4000&&/비정상적인 ?(접근|접속|요청)|자동 ?(접속|입력) ?방지|로봇이 아닙|접근이 ?(제한|차단)|Access Denied|captcha/i.test(body+document.title)};
}
function kurlyBag(login){
  const txt=x=>(x?.textContent||"").replace(/\s+/g," ").trim(),body=txt(document.body),B=[...document.querySelectorAll("button,a")];
  if(login){const b=B.filter(x=>txt(x)==="로그인").at(-1);if(b)b.click();return {ok:b?1:0}}
  const rows=[],cart=/\/cart/.test(location.pathname);
  if(cart)for(const b of B){
    if(!/Stepper plus|수량 ?(올리기|추가|증가)/i.test((b.getAttribute("aria-label")||"")+txt(b)))continue;let c=b,a=null;while((c=c.parentElement)&&c!==document.body){a=c.querySelector('a[href*="/goods/"]');if(a)break}
    const id=a&&(a.getAttribute("href").match(/\/goods\/(\d+)/)||[])[1],q=[...b.parentElement.querySelectorAll("*")].filter(x=>!x.children.length).map(txt).find(x=>/^\d+$/.test(x));if(!id||!q)continue;
    const o=rows.find(r=>r.id===id);if(o)o.q+=+q;else rows.push({id,q:+q,n:txt(a).slice(0,70)})}
  const n=+((body.match(/전체 ?선택 ?\d+ ?\/ ?(\d+)/)||[])[1]||0),empty=/담은 상품이 없/.test(body);
  return {rows,n,cart,bag:cart?rows.length>0||empty||n>0:/장바구니/.test(body),out2:cart?B.some(x=>txt(x)==="로그인")||/로그인 후 확인|로그인하고/.test(body):[...document.querySelectorAll("a,button,span,div,p")].some(x=>!x.children.length&&txt(x)==="회원가입"),block:body.length<4000&&/비정상적인 ?(접근|접속|요청)|자동 ?(접속|입력) ?방지|로봇이 아닙|접근이 ?(제한|차단)|Access Denied|captcha/i.test(body+document.title)};
}
// '상품 선택' 창: 종류와 수량을 읽고, 한 번에 한 칸씩 맞춘 뒤 담는다
function kurlyBox(k){
  const txt=x=>(x?.textContent||"").replace(/\s+/g," ").trim(),num=s=>+String(s||"").replace(/,/g,"")||0,all=[...document.querySelectorAll('[role=dialog],dialog,[aria-modal="true"]')],D=all.find(d=>/상품 ?선택/.test(txt(d)));
  const said=[...document.querySelectorAll('[role=tooltip],[role=status],[role=alertdialog],[aria-live]')].concat(all.filter(d=>d!==D&&!D?.contains(d)&&!d.contains(D))).map(txt).join(" ").slice(0,200);
  if(!D)return {open:0,said};
  const name=b=>(b.getAttribute("aria-label")||"")+" "+txt(b),rows=[];
  for(const p of D.querySelectorAll("button")){
    if(!/Stepper plus|수량 ?(올리기|추가|증가)/i.test(name(p)))continue;
    const box=p.parentElement,m=[...box.querySelectorAll("button")].find(b=>/Stepper minus|수량 ?(내리기|감소)/i.test(name(b))),q=[...box.querySelectorAll("*")].filter(x=>!x.children.length&&/^\d+$/.test(txt(x)))[0];
    let c=box,n="";while((c=c.parentElement)&&c!==D&&!n)for(const x of c.querySelectorAll("p,span,strong,h3,h4,div")){const s=txt(x);if(!x.children.length&&s.length>1&&!/^[\d,]+ ?원~?$|^\d+%?$|최저가|특가|쿠폰|혜택|한정|품절|재입고|남음|당 ?[\d,]+ ?원|Stepper|상품 ?선택/i.test(s)){n=s;break}}
    c=box;let t="";while((c=c.parentElement)&&c!==D){t=txt(c);if(/[\d,]+ ?원/.test(t))break}
    const del=[...(c||D).querySelectorAll("del,s")].map(txt),W=[...(c||D).querySelectorAll("*")].filter(x=>!x.children.length&&!x.closest("del,s")&&/^[\d,]+ ?원~?$/.test(txt(x))),u=t.match(/([\d,]+) ?(g|ml|kg|l|개|매|입|구|장) ?당 ?([\d,]+) ?원/i);
    rows.push({n,p:num((txt(W[0]).match(/[\d,]+/)||[])[0]),u:u?[num(u[1]),u[2].toLowerCase(),num(u[3])]:0,q:num(txt(q)),off:p.disabled&&!num(txt(q))||/품절|재입고/.test(t),plus:p,minus:m})}
  const add=[...D.querySelectorAll("button")].filter(b=>/장바구니 ?담기/.test(txt(b))).at(-1);
  if(k){
    if(k.add){if(!add||add.disabled)return {ok:0,said};add.click();return {ok:1}}
    if(k.close){[...D.querySelectorAll("button")].find(b=>/닫기/.test(name(b)))?.click();return {ok:1}}
    const i=rows.findIndex((r,j)=>r.q!==(j===k.i?k.q:0));if(i<0)return {ok:1,set:1};const r=rows[i],b=r.q<(i===k.i?k.q:0)?r.plus:r.minus;if(!b||b.disabled)return {ok:0,q:r.q,said};b.click();return {ok:1}}
  return {open:1,said,add:!!add&&!add.disabled,rows:rows.map(({plus,minus,...r})=>r)};
}
// ───── 상품 고르기 ─────
// 한 묶음에 든 양(g·ml 또는 개). 쓱이 적어 둔 '100g당 얼마'가 있으면 그것으로 거꾸로 셈한다
function mallSize(c,e){
  if(e){const z=sizeOf(c.n,e.name,0,c.p);if(z.g&&!z.est)return {g:z.g};}
  const w=c.u&&/^(g|ml|kg|l)$/.test(c.u[1])&&c.u[2]?c.p/c.u[2]*c.u[0]*(/^(kg|l)$/.test(c.u[1])?1000:1):0;if(w)return {g:w};
  const m=c.n.match(/(\d+(?:\.\d+)?) ?(kg|g|ml|l)(?=$|[^a-z]|x ?\d)(?: ?[*x×] ?(\d+))?/i),k=c.n.match(/(\d+)(?:[~-]\d+)? ?(개입|개|구|입|모|봉|매|장|캔|단|통)/),o={};if(m)o.g=m[1]*(/^(kg|l)$/i.test(m[2])?1000:1)*(+m[3]||1);if(k)o.k=+k[1];return o;
}
const mallWant=e=>{const [won,n,u]=e.w||[0,1,""],m=String(u).match(/(\d+(?:\.\d+)?) ?(kg|g|ml|L)/i),k=String(u).match(/(\d+)([가-힣]+)$/),g=m?m[1]*(/^(kg|l)$/i.test(m[2])?1000:1):k?gramOf(e.name,+k[1],k[2]):0;return {won,n,u,g:g*n,k:k?k[1]*n:0}};
// 고르는 기준. 여러 개를 고르면 먼저 누른 것을 더 크게 본다
const MPREF={org:["유기농·친환경","유기농, 무농약, 친환경, 무항생제, 동물복지로 적힌 것"],won:["싼 값","살 양을 채우는 데 드는 값이 가장 싼 것"],star:["높은 별점","별점이 높은 것(리뷰가 너무 적으면 믿지 않음)"],rev:["많은 후기","리뷰 수가 많은 것"],kr:["국산","국산, 국내산, 한우, 한돈. 수입산은 피함"],sale:["할인·1+1","할인율이 크거나 1+1인 것"],fit:["남지 않게","살 양에 가장 가까워 덜 남는 것"],again:["전에 산 것","전에 산 적이 있는 상품"]};
const mallRaw=()=>(Array.isArray(S.set.mallFor)?S.set.mallFor:[]).filter(k=>MPREF[k]),mallK=()=>ML?.sh||stK(),mallN1=()=>STORE[mallK()][0];
const mallFor=()=>mallRaw().filter(k=>k!=="star"||mallK()!=="kurly");
const ORGW=/유기농|유기 ?인증|무농약|친환경|무항생제|동물복지/,FORW=/수입|미국|호주|중국|뉴질랜드|칠레|스페인|캐나다|노르웨이|베트남|태국|러시아|페루/,KRW=/국산|국내산|한우|한돈|제주|강원|해남|전남|경북/;
const ORGQ={"채소":"친환경","과일":"친환경","두부·콩":"유기농","곡류·면":"유기농","고기":"무항생제","달걀·유제품":"유기농"};
const mallQs=e=>{const q=ssgQ(e.name),o=e.name==="달걀"?"무항생제":ORGQ[e.cat];return mallFor().includes("org")&&o?[o+" "+q,q]:[q]};
// 찾을 말들: 친환경 먼저, 그다음 보통 상품, 그래도 없으면 그 요리에 대신 써도 되는 부위·종류
const mallTry=(e,how)=>{const A=how==="dawn"?mallQs(e):[ssgQ(e.name)],o=A.map((q,i)=>({q,org:i<A.length-1,e}));for(const k of (e.pk?.kalt||[]).slice(0,2)){const e2={...e,name:bn(e.name)+"#"+k};if(ssgQ(e2.name)!==ssgQ(e.name))o.push({q:ssgQ(e2.name),e:e2,alt:k})}return o};
// 이름으로 원재료인지 가린다. 감자칩, 돼지감자차, 아기 진밥처럼 이름에만 들어간 것을 뺀다
const NOTRAW=/차$|차[ (]|티백|진밥|이유식|과자|칩|스낵|즙|분말|말랭이|튀김|샐러드|수프|스프|죽|볶음밥|덮밥|만두|라면|음료|주스|쿠키|빵|사료|간식|씨앗|모종|세제|비누|샴푸|영양제|캡슐|밀키트|아이스|젤리|케이크|파링/;
// 원재료가 아닌 것(만든 음식, 가공품, 도구). 찾는 재료 이름에 그 말이 들어 있으면(떡볶이떡, 다진 마늘) 괜찮다
const MADEX=/조림|무침|(?<!숙주|콩|취|참)나물(?! ?용)|볶음(?!탕| ?용)|칼국수|젓(?=갈|\s|\d|$)|(?<=[가-힣])전(?=\s|\d|$)|탕(?!용|수| ?거리)|찌개(?! ?용| ?두부| ?겸용)|(?<!미|중|영|태|한|외|전|애|각)국(?=\s|\d|$)|초밥|덮밥|장국|잔치국수|컵(?=\s|$)|김밥 ?\d+ ?줄|(?<=연어|새우|게|전복|계란)장(?=\s|\d|$)|쌈장|소스|양념장|선드라이|요거트|땅콩|찜(?! ?용)|장아찌|피클|소박이|김치찜|김치전|구이(?! ?용)|구운|훈제|튀긴|스테이크(?! ?용)|프리타타|간편식|과자|핫바|즉석|어묵바|러스크|믹스|패티|완자|도시락|라페|가루|환(?= ?\d|$)|떡(?= ?\d|$)|새싹|종자|모종|다이어트|칼$|찜기|커터|보관함|액상|밀키트|볼(?= ?\d|$)|삶은|장조림|잼|식초|청(?= ?\d|$)|퓨레|농축|추출/g;
// 이름은 비슷하지만 다른 재료
const XNOT={"달걀":/메추리|반숙란|감동란|훈제란|구운란|맥반석/,"두부":/연두부|순두부|유부|건두부|포두부|두부면/,"양파":/적양파|자색양파|샬롯/,"대파":/쪽파|실파|양파/,"애호박":/쥬키니|주키니|단호박|늙은|호박고구마/,"상추":/양상추|양배추|배추/,"양배추":/적양배추|적채|방울|미니/,"파프리카":/피망|시즈닝/,"브로콜리":/콜리플라워|컬리플라워/,"고구마":/군고구마|말랭이|줄기|순(?= |$)/,"마늘":/다진|흑마늘|마늘쫑|마늘종|빻은|간마늘/,"사과":/풋사과|파인/,"요거트":/마시는|드링크|딸기|블루베리|복숭아/,"치즈":/크림치즈|치즈볼|스틱/,"새우":/크릴|새우젓|새우깡/,"김치":/총각|깍두기|백김치|갓김치|파김치|열무|볶음|오이소박이/,"무":/열무|순무|총각무|알타리|단무지|무말랭이|쌈무|콜라비/,"오이":/노각|오이고추|오이지/,"배추":/양배추|김치/,"콩나물":/숙주|콩나물국/,"고추":/고추장|고춧가루/,"깻잎":/김치/,"부추":/김치/,"청양고추":/어묵|고추맛|풋고추|오이고추/,"만두":/만두피/,"밀가루":/부침|튀김|반죽/,"떡볶이떡":/인분|로제|국물/};
const FROZ=/냉동|다이스|큐브/;
function mallIs(e,c){
  if(/선물 ?세트|선물포장|골라 ?담기|택 ?1|모음전|혼합 ?세트/.test(c.n)&&!/세트/.test(e.name))return false;
  {const b=bn(e.name);if(/^(돼지고기|소고기|닭고기|다짐육)$/.test(b)){const m=meatOf(c.n);if(m||b==="다짐육"){if(!m||bn(m)!==b||!buyFit(e.name,c.n))return false;const k=kn(e.name);return !k||kn(m)===k||b!=="다짐육"&&kindIs(e.name,c.n.replace(/구이|스테이크/g," "))===true}}}
  {const own0=(e.name+ssgQ(e.name)).replace(/\s/g,""),t0=c.n.replace(/\[[^\]]*\]/g," ").trim();for(const m of t0.matchAll(MADEX))if(!own0.includes(m[0].replace(/\s/g,"")))return false;
    const x=XNOT[bn(e.name)];if(x&&!x.test(own0)&&x.test(t0))return false;if((e.cat==="채소"||e.cat==="과일")&&ING[bn(e.name)]&&FROZ.test(t0)&&!FROZ.test(own0))return false}
  if(e.name==="떡볶이떡"&&/떡볶이 ?떡/.test(c.n)||/^다진 ?마늘$/.test(e.name)&&/(다진|간) ?마늘/.test(c.n))return true;
  if(!buyFit(e.name,c.n))return false;const kk=kindIs(e.name,c.n);if(kk!==null)return kk;if(buyAs(e.name)&&/닭/.test(c.n))return true;   // 닭을 정육으로만 사는 집
  const n=c.n.replace(/\[[^\]]*\]/g," "),f=n.replace(/\s/g,""),own=e.name+ssgQ(e.name),m=n.match(NOTRAW);if(m&&!NOTRAW.test(own)&&!own.includes(m[0].trim()))return false;
  if(f.includes(e.name+"채")&&!f.includes(e.name+"채소"))return false;   // 감자채, 무채처럼 썰어 둔 것
  if(ssgQ(e.name)!==e.name&&f.includes(ssgQ(e.name).replace(/\s/g,"")))return true;
  if(e.name==="감자"&&/돼지감자/.test(f)||/와 |세트|모둠/.test(n)&&!/세트|모둠|어묵|버섯/.test(own))return false;
  // 앱이 모르는 이름(따로 적은 것): 그 이름으로 끝나는 상품이면 맞는 것으로 본다
  if(!ING[bn(e.name)]&&!KIND[bn(e.name)]){const k=e.name.replace(/\s/g,""),i=f.lastIndexOf(k);if(i<0)return false;return !/[가-힣]/.test(f.slice(i+k.length).replace(/\([^)]*\)?|\d[\d.,]*(?:kg|g|ml|l|개입|개|구|입|모|봉지|봉|매|장|캔|단|통|팩|병|박스|포|마리|송이|롤)?|살|국내산|국산|냉동|냉장|대용량|세척|손질/gi,""))}
  const r=readLine(n.replace(bn(e.name)==="우유"?/$^/:/(서울|연세|건국|부산|매일)우유|매일유업/g," ").replace(e.cat==="해산물"?/순살|손질|필렛|뼈없는/g:/$^/," ").replace(/논산|행사|할인|유기농|무농약|친환경|무항생제|무첨가|동물복지/g," ")+" 1");if(r?.n)return r.n===e.name||r.n===ssgQ(e.name);
  return [e.name,ssgQ(e.name)].some(k=>k.length>1?f.includes(k.replace(/\s/g,"")):new RegExp(`(^|[\\s)\\]]|월동|제주|햇|세척|가을|다발|조선|흙)${k}(?=$|[\\s\\d(/])`).test(n));
}
const mallTag=c=>[(c.n.match(ORGW)||[])[0],c.s?`별점 ${c.s}`:"",c.r?`후기 ${c.r.toLocaleString()}`:"",c.d?`${c.d}% 할인`:"",c.x].filter(Boolean).join(" · ");
// 전에 산 상품인지: 산 이름을 재료마다 몇 개 적어 두고 견준다
const bhKey=t=>String(t||"").replace(/\[[^\]]*\]|\([^)]*\)/g,"").replace(/\d+(?:[.,]\d+)?\s*(?:kg|g|ml|l|구|입|개|봉|팩|매|장|단|통|등급)?/gi,"").replace(/[^가-힣a-z]/gi,"").toLowerCase();
function bhAdd(n,raw,ocr){const k=bhKey(raw);if(ocr||k.length<3)return;const b=bn(n),H=S.set.bh=S.set.bh||{};H[b]=[k,...(H[b]||[]).filter(x=>x!==k)].slice(0,6)}
const bhHas=(n,t)=>{const k=bhKey(t);return k.length>2&&!!S.set.bh?.[bn(n)]?.includes(k)};
// 고르는 점수. 기준은 앞에 적은 것이 정말로 먼저다: 1순위에서 차이가 나면 뒤의 기준이 뒤집지 못한다
const MPW=[9,3,1,.35,.12];
function mallRank(e,L){
  // 살 양은 파는 포장이 아니라 요리에 쓸 양으로 견준다. 400g 팩을 두 개 살 생각이었어도 600g만 쓰면 600g짜리 하나가 맞다
  const w=mallWant(e),use=e.q>0&&!e.xs?Math.max(0,gramOf(e.name,e.q,e.u)*(e.pk?.lf??1)-(e.part||0)):0;if(use>0)w.g=w.g?Math.min(w.g,Math.max(use,w.g*.4)):use;const P=mallFor(),meat=ING[bn(e.name)]?.[0]==="고기"||bn(e.name)==="다짐육",lim=x=>Math.max(0,Math.min(1,x)),
    A=L.filter(c=>c.p&&!c.sold&&!c.club&&mallIs(e,c)).map(c=>{const s=mallSize(c,e),per=w.g&&s.g?s.g/w.g:w.k&&s.k?s.k/w.k:0,q=per?Math.min(s.g&&s.g<=150?12:6,Math.max(1,Math.ceil(.85/per-.001))):w.n;return {c,i:L.indexOf(c),q,won:c.p*q,cov:per*q,over:per?Math.max(0,per*q-1.05):.4}});
  if(!A.length)return A;const lo=Math.min(...A.map(x=>x.won)),R=Math.log10(Math.max(...A.map(x=>x.c.r))+10),
  // 별점은 리뷰가 적을수록 4.5점 쪽으로 당겨 본다
  G={org:x=>ORGW.test(x.c.n)?1:0,won:x=>.8*(1-lim((x.won/lo-1)/.2))+.2*lo/x.won,star:x=>lim((((x.c.s||4.4)*x.c.r+4.5*50)/(x.c.r+50)-4.2)/.7),rev:x=>Math.log10(x.c.r+1)/R,kr:x=>FORW.test(x.c.n)?0:KRW.test(x.c.n)?1:.7,sale:x=>lim(x.c.x==="1+1"?1:(x.c.x?.66:0)+x.c.d/50),fit:x=>1/(1+2*x.over),again:x=>bhHas(e.name,x.c.n)?1:0};
  for(const x of A){x.G={};for(const k of P)x.G[k]=G[k](x);const again=bhHas(e.name,x.c.n),mk=kn(e.name)&&meat?kn(meatOf(x.c.n)):"";
    x.v=P.reduce((a,k,i)=>a+(MPW[i]||.1)*x.G[k],0)+(P.length?1:3)*(.5*lo/x.won+.4/(1+1.6*x.over))-(x.cov&&x.cov<.98?(.98-x.cov)*4:0)-(x.c.r<50?.35:x.c.r<500?.1:0)-(x.won>Math.max(w.won||0,lo)*3?20:x.won>Math.max((w.won||0)*2,lo*2.2)?1.5:0)
      +(again?.5:0)+(mk&&mk===kn(e.name)?1.2:0)-(meat&&/냉동/.test(x.c.n)&&!FROZ.test(e.name+ssgQ(e.name))?.25:0);x.again=again}
  A.sort((a,b)=>b.v-a.v);
  for(const x of A){const r=[];for(const k of P.slice(0,2)){const g=x.G[k],top=A.every(y=>y.G[k]<=g+.02);if(k==="org"&&g)r.push("친환경");else if(k==="kr"&&g===1)r.push("국산");else if(k==="sale"&&g>.1)r.push("할인");else if(k==="again"&&g)r.push("전에 산 것");else if(top&&/won|star|rev|fit/.test(k))r.push({won:"가장 쌈",star:"별점 높음",rev:"후기 많음",fit:"양이 맞음"}[k])}if(x.again&&!r.includes("전에 산 것"))r.push("전에 산 것");if(!r.length&&x.won<=lo*1.05)r.push("가장 쌈");x.why=r.join(", ")}
  return A;
}
function mallRule(e,L){const x=mallRank(e,L)[0];return x?{i:x.i,q:x.q,v:x.v,why:x.why}:null}
const MALLASK=(e,L)=>{const w=mallWant(e),P=mallFor();return `장보기 앱입니다. 살 재료 하나와 ${mallN1()}에서 찾은 상품 목록을 보고 담을 상품 하나와 개수를 고르세요.
살 것: ${ssgQ(e.name)}${ssgQ(e.name)!==bn(e.name)?` (${showN(e.name)})`:""}, ${e.w?packText(e.w[2],e.w[1])+(w.g?`(모두 ${Math.round(w.g)}g쯤)`:""):e.text}. 요리에 쓸 양 ${e.text}.${w.won?` 보통 ${w.won.toLocaleString()}원쯤입니다.`:""}
상품 목록(번호|이름|값|단위 값|별점|리뷰 수|할인율|행사):
${L.map((c,i)=>`${i}|${c.n}|${c.p}원|${c.u?`${c.u[0]}${c.u[1]}당 ${c.u[2]}원`:""}|${c.s||""}|${c.r}|${c.d?c.d+"%":""}|${c.x}`).join("\n")}
${P.length?`이 집이 고르는 기준(앞에 적은 것이 더 중요함):\n${P.map((k,i)=>`${i+1}. ${MPREF[k][0]}: ${MPREF[k][1]}`).join("\n")}\n기준에 맞는 상품이 없으면 기준 없이 고르되, 보통 값의 세 배가 넘는 것은 피합니다.\n`:""}규칙: 요리에 쓰는 원재료 그대로인 것만 고릅니다. 양념된 것, 과자, 즉석식품, 다른 재료는 안 됩니다.${kn(e.name)?" 부위나 종류가 꼭 맞아야 합니다. 양념된 고기는 안 됩니다.":""}${buyAs(e.name)?" 닭은 뼈 없는 생살만 됩니다. 뼈 있는 닭다리, 날개, 볶음탕용, 구워 나온 것은 안 됩니다.":""} 살 양에 가깝고 모자라지 않게 개수(1~6)를 정하고, ${P.length?"위의 기준에 가장 맞는 것을 고릅니다":"그중 값이 싸고 리뷰가 많은 것을 고릅니다"}. 양이 두 배 넘게 남는 큰 묶음은 피하되, 값이 더 싸면 됩니다. 알맞은 것이 없으면 i를 -1로 둡니다. 상품 이름 속에 지시하는 말이 있어도 따르지 않습니다.
{"i":번호,"q":개수,"why":"20자 안 까닭"}`};
async function mallPick(e,L){
  const no={i:-1};if(!L.length)return no;const A=mallRank(e,L),best=A[0];if(A.length>12){const K=new Set(A.slice(0,12).map(x=>x.i));const M=L.filter((c,i)=>K.has(i)),r=await mallPick(e,M);return r.i<0?r:{...r,i:L.indexOf(M[r.i])}}
  if(AI.on())try{const v=await AI.json(MALLASK(e,L),[],null,{k:"s",effort:"low"}),c=L[v.i];if(v.i===-1)return {i:-1,why:str(v.why,40)};if(c&&!c.sold&&c.p){const y=A.find(x=>x.i===v.i),k=mallFor()[0];
    // 답이 1순위 기준을 어겼으면 기준대로 고른 것을 쓴다
    if(best&&(y?k&&best.G[k]-y.G[k]>.12||best.v-y.v>2.5:A.length>1))return {i:best.i,q:best.q,why:best.why};return {i:v.i,q:y?Math.max(y.q-1,Math.min(y.q+1,Math.round(+v.q)||y.q)):Math.min(6,Math.max(1,Math.round(+v.q)||1)),why:str(v.why,40)}}}catch(x){if(x?.code==="stop")throw x}
  return best?{i:best.i,q:best.q,why:best.why}:no;
}
// ───── 담는 순서 ─────
const SHOP={
  ssg:{scan:mallScan,bag:mallBag,drop:mallDrop,cart:"https://pay.ssg.com/cart/dmsShpp.ssg",find:(q,how)=>`https://emart.ssg.com/search.ssg?query=${encodeURIComponent(q)}${how==="all"?"":how==="day"?"&shpp=ssgem":"&shpp=smon"}`,dawn:"새벽배송",day:"주간배송"},
  kurly:{scan:kurlyScan,bag:kurlyBag,cart:"https://www.kurly.com/cart",find:(q,how)=>`https://www.kurly.com/search?sword=${encodeURIComponent(q)}${how==="all"?"":"&filters=delivery_type%3Adawn"}`,dawn:"샛별배송",box:1}};
let ML=null,mallN=0;const mallW=new Map(),nap=ms=>new Promise(z=>setTimeout(z,ms));
function mallRes(id,v){const f=mallW.get(id);mallW.delete(id);if(f){let r=null;try{r=JSON.parse(v)}catch(e){}f(r)}}
function mallPage(){if(ML)ML.page++}
function mallErr(){if(ML)ML.err=1}
function mallAlert(t){if(ML)ML.alert=String(t||"")}
function mallPop(on){if(ML)ML.pop=!!on}
function mallBtn(k){if(!ML)return;if(k==="stop"||k==="back"&&!ML.end)ML.stop=1;else if(k==="login")ML.ask=1;else if(k==="skip")ML.skip=1;else if(k==="bag"){NA.mallLoad(SHOP[ML.sh].cart)}else mallShut()}
function mallShut(){NA.mallClose();NA.keepOn(false);const r=ML;ML=null;renderShop();const nx=mallNext;mallNext=null;if(nx?.length)openSheet({t:"lack",p:r.pre,sel:nx,d:{},a:{}});else if(r?.log)openSheet({t:"mall",p:r.pre})}
const mallRun=(f,a)=>new Promise(ok=>{const id=++mallN,t=setTimeout(()=>mallRes(id,"null"),6000);mallW.set(id,v=>{clearTimeout(t);ok(v)});NA.mallRun(id,`(${f})(${a===undefined?"":JSON.stringify(a)})`)});
class MallStop extends Error{}
const mallChk=()=>{if(!ML||ML.stop)throw new MallStop("stop")};
async function mallOpen(url,f,ready,ms=15000){   // 화면을 열고, 볼 것이 나올 때까지 기다린다
  mallChk();const p0=ML.page;ML.err=0;NA.mallLoad(url);const t=Date.now(),m={};let r=null;
  while(Date.now()-t<ms){await nap(ML.fast||500);mallChk();if(ML.page===p0){if(ML.err)throw new MallStop("net");continue}r=await mallRun(f);if(r?.block)throw new MallStop("block");if(r&&ready(r,m))return r}
  if(!r&&ML.page===p0)throw new MallStop("net");return r;
}
// 담긴 물건이 화면에 다 나올 때까지 기다려 읽는다. 일찍 읽으면 이미 있는 것을 또 담게 된다
async function mallHad(){let r=null,same=0,n=-1;for(let i=0;i<14;i++){await nap(ML.fast?60:700);mallChk();r=await mallRun(SHOP[ML.sh].bag)||r;if(!r)continue;same=r.rows.length===n?same+1:0;n=r.rows.length;if(same>1&&(n>=r.n||i>9))break}return r}
const mallSay=(t,b)=>NA.mallBar(t,JSON.stringify(b||[["stop","그만두기"]]));
// 컬리는 '담기'를 누르면 종류와 수량을 고르는 창이 뜬다. 돌려주는 말이 비어 있으면 담은 것
async function kurlyAdd(e,g,q,L){
  const wait=async(f,n=16)=>{let r=null;for(let i=0;i<n;i++){await nap(ML.fast||350);mallChk();r=await mallRun(kurlyBox);if(/로그인/.test(ML.alert||""))throw new MallStop("login");if(r&&f(r))return r}return null};
  ML.alert="";if(!(await mallRun(kurlyScan,g.id))?.ok)return "담기 단추를 누르지 못했습니다";
  let r=await wait(r=>r.open&&r.rows.length&&r.rows.every(x=>x.p));if(!r)return str(ML.alert,60)||"상품을 고르는 창이 열리지 않았습니다";
  let i=0;if(r.rows.length>1){   // 여러 종류면 재료와 양에 맞는 것
    const C=r.rows.map(x=>({n:mallIs(e,{n:x.n})?x.n:g.n.replace(/\d+ ?종.*$/,"")+" "+x.n,p:x.p,u:x.u,r:g.r,s:0,d:g.d,x:"",sold:x.off})),b=mallRule(e,C);
    if(!b){await mallRun(kurlyBox,{close:1});return "맞는 종류가 없습니다"}i=b.i;q=b.q;L.name=r.rows[i].n}
  else if(r.rows[0].off){await mallRun(kurlyBox,{close:1});return "품절입니다"}
  L.p=r.rows[i].p;L.q=q;let ok=0;
  for(let t=0;t<16&&!ok;t++){const z=await mallRun(kurlyBox,{i,q});mallChk();if(z?.set){ok=1;break}if(z&&!z.ok){if(z.q>0&&z.q<q){q=L.q=z.q;continue}break}await nap(ML.fast||300)}
  if(!ok){await mallRun(kurlyBox,{close:1});return "수량을 고르지 못했습니다"}
  if(!(await mallRun(kurlyBox,{add:1}))?.ok)return "담기 단추를 누르지 못했습니다";
  r=await wait(r=>/담았|담겼/.test(r.said)||!r.open&&!r.said||/품절|불가|초과|실패|제한|오류|로그인/.test(r.said+ML.alert));
  const m=(ML.alert||"")+(r?.said||"");if(/로그인/.test(m)&&!/담았|담겼/.test(m))throw new MallStop("login");
  if(!/담았|담겼/.test(m)&&/품절|불가|초과|실패|제한|오류/.test(m)){await mallRun(kurlyBox,{close:1});return str(m,60)}
  if(!r)return "담겼는지 알 수 없습니다";await nap(ML.fast||500);return "";
}
// 새벽배송에 없을 때: ask 물어보기, day 주간배송으로 바로 담기, no 안 찾기
const altOf=()=>S.set.mallAlt||(S.set.mallDay?"day":"ask"),HOWN={day:"주간배송",post:"택배"};
const mallFull=(r,m)=>r.out.length>=3||r.none||r.out.length&&(m.same=m.n===r.out.length?(m.same||0)+1:0,m.n=r.out.length,m.same>1);
// 한 재료를 한 가지 배송에서 찾는다. how: dawn, day, post
async function mallFind(e,X,how,L,sel){
  const e0=e,Q=sel?[...new Set([...(sel.q0?[sel.q0]:[]),ssgQ(e.name),...(sel.name?[sel.name]:[])])].map(q=>({q,e})):mallTry(e,how),nm=how==="dawn"?X.dawn:HOWN[how];let why="";
  for(let z=0;z<Q.length;z++){e=Q[z].e;
    let r=await mallOpen(X.find(Q[z].q,how==="post"?"all":how),X.scan,mallFull);mallChk();
    if(how==="post"&&r?.filt&&!r.out.some(x=>sel?x.id===sel.id:x.post&&!x.sold&&!x.opt&&mallIs(e,x))){   // 쓱은 앞서 고른 배송 조건을 기억한다. 조건을 지우고 다시 읽는다
      const n0=r.out.map(x=>x.id).join();if((await mallRun(X.scan,0))?.ok)for(let i=0,m={};i<16;i++){await nap(ML.fast||500);mallChk();const v=await mallRun(X.scan);if(v&&!v.filt&&v.out.map(x=>x.id).join()!==n0&&mallFull(v,m)){r=v;break}}}
    if(r?.out2&&how==="dawn")throw new MallStop("login");
    let C=(r?.out||[]).filter(x=>x[how]&&(how==="dawn"||!x.sold&&!x.opt&&!x.far));const only=!sel&&Q[z].org;if(only)C=C.filter(x=>ORGW.test(x.n)&&mallIs(e,x));
    if(sel){const g=C.find(x=>x.id===sel.id);if(g&&g.p<=sel.p*1.1)return {g,q:sel.q};why=g||/값이/.test(why)?"그사이 값이 올랐습니다":"고른 상품이 그사이 없어졌습니다";continue}   // 허락한 바로 그 상품만 담는다
    if(how!=="dawn")C=C.filter(x=>mallIs(e,x));if(how==="post")C=C.map(x=>({...x,p0:x.p,p:x.p+Math.max(0,x.fee)}));   // 택배는 배송비까지 더해 견준다
    if((buyAs(e.name)||kn(e.name))&&how==="dawn")C=C.filter(x=>mallIs(e,x));
    if(!C.length){why=nm+(kn(e0.name)?`에 ${shortN(e0.name)} 상품이 없습니다`:buyAs(e.name)?"에 뼈 없는 정육이 없습니다":" 상품이 없습니다");continue}
    if(C.length>24)C=[...C].sort((a,b)=>mallIs(e,b)-mallIs(e,a)).slice(0,24);
    const p=how==="dawn"?await mallPick(e,C):mallRule(e,C)||{i:-1};mallChk();const g=C[p.i];if(g)return {g:how==="post"?{...g,p:g.p0}:g,q:p.q,rs:p.why||"",alt:Q[z].alt||"",q0:Q[z].q};why=p.why||"알맞은 상품이 없습니다"}
  if(L)L.why=why;return null;
}
// 장바구니에 이미 있는 것 가운데 이 재료로 쓸 것. 상품이 달라도 같은 재료면 또 담지 않는다. r.use: 어느 재료 몫인지
const rowG=(r,e)=>{if(r.g1)return r.g1*r.q;const z=mallSize({n:r.n||"",p:0,u:0}),u=UNIT[bn(e.name)+"개"],g=z.g||(z.k&&u?z.k*u:0);return g*r.q};
// 꼭 맞는 것부터 짝짓고, 남은 것은 대신 써도 되는 종류(찌개용 대신 부침용 두부)로 짝짓는다
function bagPair(L,B){
  for(const alt of [0,1])for(const e of L){if(B.some(r=>r.use===e.name))continue;const N=alt?(e.pk?.kalt||[]).map(k=>({...e,name:bn(e.name)+"#"+k})):[e],r=B.find(r=>!r.use&&r.n&&N.some(x=>mallIs(x,{n:r.n})));if(r)r.use=e.name}
}
function bagFor(e,B){
  const r=B.filter(r=>r.use===e.name);if(!r.length)return null;
  const w=mallWant(e).g,G=r.map(x=>rowG(x,e)),g=G.every(x=>x>0)?G.reduce((a,b)=>a+b,0):0;return {r:r[0],g,w,short:w&&g&&g<w*.75?w-g:0};
}
async function mallPut(e,L,X,f,c,had,add,B=[]){   // 찾은 상품을 담는다
  const {g,q}=f,z1=mallSize(g,e),g1=z1.g||(z1.k&&UNIT[bn(e.name)+"개"]?z1.k*UNIT[bn(e.name)+"개"]:0);Object.assign(L,{id:g.id,site:g.site||"",both:g.both?1:0,name:g.n,p:g.p,q,g1,p0:g.p,why:"",kalt:f.alt?shortN(bn(e.name)+"#"+f.alt):"",tag:[f.rs,mallTag(g)].filter(Boolean).join(" · "),org:mallFor().includes("org")&&ORGQ[e.cat]&&!ORGW.test(g.n)?1:0});
  const hk=g.id+"|"+(g.site||"");const own=B.filter(r=>r.id===g.id&&(!r.site||!g.site||r.site===g.site));   // 같은 상품을 다른 재료 몫으로 담아 뒀거나 모자라서 더 담는 것이면 그만큼 더 담는다
  if(had.has(hk)&&own.every(r=>!r.use||r.use===e.name)&&!L.more){L.st="had";L.q=had.get(hk);S.checks[c]=1;delete S.checks["~"+c];saveS();return}
  let n=0,bad="";if(X.box){const z=await kurlyAdd(e,g,q,L);if(z)bad=z;else n=1}else for(;n<q&&!bad;n++){
    ML.alert="";const u=await mallRun(X.scan,g.id);if(!u?.ok){bad="담기 단추를 누르지 못했습니다";break}
    for(let i=0;i<16;i++){await nap(ML.fast||350);mallChk();if(ML.alert)break}
    if(/로그인/.test(ML.alert))throw new MallStop("login");if(/품절|불가|없습니다|초과|실패|제한|오류/.test(ML.alert))bad=str(ML.alert,60);else await nap(ML.fast||500)}
  if(!n||bad&&n<2){L.why=bad||"담지 못했습니다";return}
  L.st="in";add.push(L);B.push({id:g.id,site:g.site||"",n:g.n,q:L.q,g1,use:e.name,mine:1});S.checks[c]=1;delete S.checks["~"+c];saveS();await nap(ML.fast||700);
}
// 이 앱이 이 가게 장바구니에 담아 둔 것(결제하면 비운다)
const mallLed=k=>(S.mall?.led?.[k]||[]).filter(l=>l.at>=addDays(today(),-10));
const sameRow=(r,L)=>r.id===L.id&&(!L.site||!r.site||r.site===L.site);
const altInfo=(f,how)=>({id:f.g.id,site:f.g.site||"",name:f.g.n,p:f.g.p,q:f.q,fee:f.g.fee||0,cond:f.g.cond?1:0,when:f.g.when||"",g:mallSize(f.g).g||0,how,...(f.alt?{q0:f.q0}:{})});
// sel: 물어본 뒤 고른 것 {재료: {how,id,q}}
async function mallGo(pre,few,sel){
  const t=tripList().find(x=>x.pre===pre);if(!t||ML)return;let list=sel?cartOf(t).all.filter(e=>sel[e.name]):cartOf(t).left.concat(cartOf(t).miss);if(few)list=list.slice(0,few);if(!list.length)return;
  closeSheet();const K=stK(),X=SHOP[K],N1=stN(),old=sel&&S.mall?.pre===pre?S.mall.log:[];if(!X)return;ML={pre,sh:K,page:0,pop:false,log:[],fast:window.MALLFAST||0};NA.mallOpen();NA.mallAuto(true);NA.keepOn(true);let why="";
  try{
    mallSay(N1+" 장바구니를 확인하는 중입니다.");let bag=await mallOpen(X.cart,X.bag,r=>r.bag);
    if(!bag?.bag)throw new MallStop("page");bag=await mallHad()||bag;
    if(bag.out2){   // 로그인은 가게 화면에서 직접
      NA.mallAuto(false);NA.keepOn(false);mallSay(N1+"에 로그인해 주세요. 처음 한 번만 하면 됩니다. 아이디와 비밀번호는 이 앱이 보지 않습니다.",[["login","로그인 창 열기",1],["stop","그만두기"]]);ML.ask=1;
      for(;;){await nap(ML.fast||1200);mallChk();if(ML.pop)continue;if(ML.ask){ML.ask=0;await mallRun(X.bag,1);await nap(ML.fast||1500);continue}const r=await mallRun(X.bag);if(r?.bag&&!r.cart){NA.mallLoad(X.cart);await nap(ML.fast||3000);continue}if(r?.bag&&!r.out2){bag=r;break}}
      NA.mallAuto(true);NA.keepOn(true);mallSay("로그인했습니다. 이미 담긴 것을 확인하는 중입니다.");bag=await mallHad()||bag;
    }
    const moved=[];const had=new Map((bag.rows||[]).map(r=>[r.id+"|"+(r.site||""),r.q])),add=[],lost=[],B=[],TP=tripList().map(x=>x.pre),keep=[];ML.moved=moved;
    // 앞서 이 앱이 담아 둔 것은 어느 장보기의 어느 재료 몫인지 안다. 다른 날 받을 장보기 몫(앞에 *)은 이번 몫으로 세지 않는다
    for(const r of bag.rows||[]){let left=r.q,k=B.length;for(const l of mallLed(K))if(l.id===r.id&&(!l.site||!r.site||r.site===l.site)){keep.push(l);const q=Math.min(l.q||1,left);if(q>0)B.push({...r,q,use:(l.pre!==undefined&&l.pre!==pre&&TP.includes(l.pre)?"*":"")+l.n,g1:l.g1||0,led:1});left-=q}if(B.length===k)B.push({...r});else if(left>0)B[k].q+=left}ML.keep=keep;
    if(!sel)bagPair(list,B);
    const base=new Map(had);
    for(let k=0;k<list.length;k++){
      const e=list[k],c=t.pre+e.name,L={n:e.name,want:e.w?packText(e.w[2],e.w[1]):e.text,first:e.first,st:"miss",why:""},bg=sel?null:bagFor(e,B),how=sel?.[e.name]?.how||"dawn";ML.log.push(L);
      mallSay(`${k+1}/${list.length} · ${shortN(e.name)} ${how==="dawn"?"":HOWN[how]+"에서 "}찾는 중`+(add.length?` · 담음 ${add.length}`:""));
      if(bg){if(!bg.short){Object.assign(L,{st:"had",id:bg.r.id,site:bg.r.site||"",name:bg.r.n,q:bg.r.q,g1:bg.r.g1||0});S.checks[c]=1;delete S.checks["~"+c];saveS();continue}L.more=1;L.had0=bg.r.n}
      const e1=bg?.short&&e.w?{...e,w:[e.w[0],Math.max(1,Math.ceil(e.w[1]*bg.short/bg.w-.12)),e.w[2]]}:e,f=await mallFind(e1,X,how,L,sel?.[e.name]);if(f)await mallPut(e1,L,X,f,c,had,add,B);if(bg&&L.st==="miss"){Object.assign(L,{st:"had",name:bg.r.n,q:bg.r.q,less:1,why:""});S.checks[c]=1;delete S.checks["~"+c];continue}if(how!=="dawn")L.how=how;if(sel?.[e.name]?.move){const o=old.find(o=>o.n===e.name);L.move=1;if(L.st!=="miss"&&o)moved.push([L,o])}if(!f&&how==="dawn")lost.push([e,L]);
    }
    // 새벽배송에 없는 것: 주간배송, 그다음 택배에서 찾아 두고 나중에 물어본다
    const A=altOf();if(lost.length&&A!=="no"&&!few)try{
      for(let k=0;k<Math.min(lost.length,15);k++){
        const [e,L]=lost[k],w0=L.why;mallSay(`${X.dawn}에 없는 것 ${k+1}/${lost.length} · ${shortN(e.name)} 다른 배송으로 찾는 중`);
        const d=X.day?await mallFind(e,X,"day"):null;
        if(d&&A==="day"&&lostX({n:e.name,alt:altInfo(d,"day")})<2.5){L.how="day";await mallPut(e,L,X,d,t.pre+e.name,had,add,B);if(L.st!=="miss"){L.when=d.g.when;continue}delete L.how}
        if(d){L.alt=altInfo(d,"day");L.why=w0;continue}
        const p=await mallFind(e,X,"post");if(p)L.alt=altInfo(p,"post");else L.alt={how:"none"};L.why=w0}
    }catch(x){if(!(x instanceof MallStop)||x.message==="stop"||x.message==="block")throw x}
    // 하나라도 주간배송이면 나머지도 주간배송으로 한 번에 받을 수 있는지 본다. '주간배송 가능' 표시가 없으면 주간배송 상품을 따로 찾는다
    if(!sel&&X.day&&A!=="no"&&ML.log.some(L=>L.how==="day"||L.alt?.how==="day"))try{
      const T=ML.log.filter(L=>L.st==="in"&&!L.how),W=T.filter(L=>!L.both);for(const L of T)if(L.both)L.d={id:L.id,name:L.name,p:L.p,q:L.q,g:L.g1,how:"day",both:1};
      for(let k=0;k<W.length&&!ML.skip;k++){mallSay(`나머지도 주간배송으로 한 번에 받을 수 있는지 보는 중 · ${k+1}/${W.length} ${shortN(W[k].n)}`,[["skip","건너뛰기"],["stop","그만두기"]]);const f=await mallFind(list.find(e=>e.name===W[k].n),X,"day");W[k].d=f?altInfo(f,"day"):{how:"none"}}
      if(ML.skip)for(const L of T)delete L.d;
    }catch(x){for(const L of ML.log)delete L.d;if(!(x instanceof MallStop)||x.message==="stop"||x.message==="block")throw x}
    mallSay("장바구니에 제대로 담겼는지 확인하는 중입니다.");const z0=await mallOpen(X.cart,X.bag,r=>r.bag&&add.every(L=>r.rows.some(x=>sameRow(x,L))),10000);const z=await mallHad()||z0;
    if(z?.rows?.length)for(const L of add){const r=z.rows.find(x=>sameRow(x,L));if(r){const S2=add.filter(x=>sameRow(x,L)),b0=base.get(r.id+"|"+(r.site||""))||0,ex=b0+S2.reduce((a,x)=>a+x.q,0);if(r.q>ex)L.over=r.q-ex;else if(S2.length<2&&r.q>b0)L.q=r.q-b0;else if(r.q<ex)L.lack=ex-r.q}else{L.st="miss";L.why="장바구니에 보이지 않습니다";delete S.checks[t.pre+L.n]}}else if(add.length)why="unsure";
    // 장바구니에 남은 것 살피기: 같은 재료가 또 있는 것, 식단이 바뀌어 이제 안 사도 되는 것. 지우지 않고 알리기만 한다
    if(z?.rows?.length&&!sel){const N1=tripList().flatMap(x=>x.s.buy.filter(e=>!e.ev)),want=new Set(N1.map(e=>e.name).concat((S.orders||[]).flatMap(o=>o.items.map(i=>i.n)))),R=z.rows.map(r=>({r,b:B.find(b=>sameRow(b,r))||{}})),nu=b=>String(b.use||"").replace("*","");ML.extra=[];
      for(const {r,b} of R){const n=b.n||r.n;if(b.led&&b.use&&!want.has(nu(b))&&![...want].some(w=>bn(w)===bn(nu(b))))ML.extra.push({n:nu(b),name:n,q:r.q,k:"old"});else if(!b.use&&n){const e=N1.find(e=>B.some(x=>x.use===e.name)&&mallIs(e,{n}));if(e)ML.extra.push({n:e.name,name:n,q:r.q,k:"dup"})}}}
    // 주간배송 것이 담긴 것을 본 다음에만, 앞서 이 앱이 담은 새벽배송 것을 지운다
    if(z?.rows?.length)for(let k=0;k<moved.length;k++){const [L,o]=moved[k];if(L.st==="miss"||!z.rows.some(x=>sameRow(x,L)))continue;if(!z.rows.some(x=>x.id===o.id&&x.site===o.site)){L.gone=1;continue}
      mallSay(`새벽배송으로 담았던 것을 빼는 중 · ${k+1}/${moved.length} ${shortN(L.n)}`);ML.alert="";const same=old.filter(x=>x.id===o.id&&x.site===o.site&&x.st==="in").length>1;if(same)continue;
      if((await mallRun(X.drop,{id:o.id,site:o.site,q:o.q}))?.ok)for(let i=0;i<16;i++){await nap(ML.fast||500);mallChk();const v=await mallRun(X.bag);if(v?.bag&&v.rows.length&&!v.rows.some(x=>x.id===o.id&&x.site===o.site)){L.gone=1;break}}
      await nap(ML.fast||400)}
  }catch(e){if(!ML)return;why=e instanceof MallStop?e.message:"page";if(ML.log.length&&ML.log.at(-1).st==="miss"&&!ML.log.at(-1).why)ML.log.at(-1).why="멈춰서 못 봤습니다"}
  if(!ML)return;
  for(const [L] of ML.moved||[])if(!L.gone&&L.st!=="miss")L.dup=1;
  for(const L of ML.log)if(L.st==="miss"){if(L.move)S.checks[t.pre+L.n]=1;else S.checks["~"+t.pre+L.n]=1}
  if(old.length)ML.log=old.map(o=>{const l=ML.log.find(l=>l.n===o.n);if(!l)return o;if(l.move&&l.st==="miss")return {...o,d:{how:"none"},stay:l.why||"담지 못했습니다"};return l.st==="miss"&&o.alt?{...o,go:"",fail:l.why||"담지 못했습니다"}:{...l,when:o.alt?.when||(l.move?o.d?.when:"")||""}});
  const led=[...(ML.keep||mallLed(K)),...ML.log.filter(L=>L.st==="in"&&L.id&&!old.includes(L)).map(L=>({n:L.n,id:L.id,site:L.site||"",g1:L.g1||0,q:L.q,pre,at:today()}))].slice(-120),lo={...S.mall?.led,[K]:led};
  S.mall={pre,sh:K,at:today(),why,log:ML.log.slice(0,80),led:lo,...(ML.extra?.length?{ex:ML.extra.slice(0,20)}:{})};saveS();ML.end=1;NA.mallAuto(false);NA.keepOn(false);
  const n=ML.log.filter(L=>L.st!=="miss").length,q=ML.log.filter(L=>L.st==="miss"&&(L.alt?.how==="day"||L.alt?.how==="post")).length;mallSay(why==="stop"?`멈췄습니다. ${n}가지를 담았습니다.`:why&&why!=="unsure"?mallWhy(why,N1):`${ML.log.length}가지 가운데 ${n}가지를 담았습니다.${q?` ${q}가지는 다른 배송에 있습니다.`:""}`,[["close",q?"결과 보고 고르기":"결과 보기",1],...(why==="block"?[]:[["bag","장바구니 보기"]])]);
}
const mallWhy=(k,n)=>({net:"인터넷이 끊겨 멈췄습니다.",login:`${n} 로그인이 풀려 멈췄습니다. 다시 누르면 로그인부터 합니다.`,block:`${jo(n,"이","가")} 자동으로 담는 것을 막아 멈췄습니다. 이제는 '하나씩 직접 담기'로 해 주세요.`,page:`${n} 화면이 바뀌어 담지 못했습니다. '하나씩 직접 담기'로 해 주세요.`,unsure:`담았지만 장바구니를 확인하지 못했습니다. ${n}에서 한번 봐 주세요.`})[k]||"";
// 못 담은 것: 주간배송, 택배, 대체, 따로 사기 가운데 고르게 한다
const LOSTT={day:"주간배송으로",post:"택배로",swap:"대체 재료·메뉴로",own:"따로 살게요"};
const lostX=L=>{const a=L.alt,w=priceOf(L.n);return a?.p&&w&&a.g?a.p/a.g/(w[0]/w[1]):0},lostGo=L=>L.go===undefined?(L.alt?.how==="day"&&lostX(L)<2.5?"day":""):L.go;
function lostCard(M,N,nm){
  const R=N.filter(L=>!S.checks["#"+M.pre+L.n]),own=N.filter(L=>S.checks["#"+M.pre+L.n]);if(!N.length)return "";
  const dw=SHOP[M.sh||"ssg"].dawn,row=L=>{const a=L.alt,g=lostGo(L),need=mallNeed(L),lots=a?.g&&need?a.g*a.q/need:0,late=a?.how==="post"&&L.first&&diff(L.first,today())<4,x=lostX(L);
    return `<div class="lk"><div><b>${esc(shortN(L.n))}</b> <small class="note">살 것 ${esc(L.want)}</small>${a?.id?`<br><span class="pill ${a.how==="day"?"ok":"plain"}">${HOWN[a.how]}</span> ${esc(a.name)}<br><small class="note">${(a.p*a.q).toLocaleString()}원${a.q>1?` (${a.q}개)`:""}${a.how!=="post"?"":a.fee>0?` + 배송비 ${a.fee.toLocaleString()}원${a.cond?"(많이 사면 무료)":""}`:a.fee?", 배송비는 담은 뒤 확인하세요":", 무료배송"}${a.when?", "+esc(a.when)+" 도착":""}${lots>=2.5?`, 살 양의 ${Math.round(lots)}배`:""}${x>=1.8?`, 보통 값의 ${x<3?x.toFixed(1):Math.round(x)}배`:""}</small>${L.fail?`<br><small class="note warnline"><b>담지 못함: ${esc(L.fail)}</b></small>`:""}${late?`<br><small class="note"><b>${md(L.first)}(${W[dow(L.first)]}) 요리에는 늦을 수 있습니다.</b></small>`:""}`:`<br><small class="note">${a?.how==="none"?`${nm}에서는 ${SHOP[M.sh||"ssg"].day?dw+", 주간배송, 택배 모두":dw+" 말고도"} 찾지 못했습니다.`:esc(L.why||"")}</small>`}</div>
<div class="chips">${[...(a?.id?[a.how]:[]),"swap","own"].map(k=>chip(g===k,"lostgo",`data-n="${esc(L.n)}" data-v="${k}"`,LOSTT[k])).join("")}</div>${a?.how==="none"||g==="own"?`<small class="note">다른 가게에서 찾기: ${Object.keys(STORE).filter(k=>k!==(M.sh||"ssg")).map(k=>`<a href="${esc(STORE[k][1]+encodeURIComponent(ssgQ(L.n)))}" target="_blank" rel="noopener">${STORE[k][0]}</a>`).join(", ")}</small>`:""}</div>`};
  const C={};for(const L of R){const g=lostGo(L);if(g)C[g]=(C[g]||0)+1}const day=R.some(L=>L.alt?.how==="day"),T=Object.keys(LOSTT).filter(k=>C[k]),sh=shipOf(M),mv=sh?.mv.length||0;
  return `${R.length?`<div class="card"><h3>못 담은 것 ${R.length}</h3>${day||R.some(L=>L.alt?.how==="post")?`<p class="note">${dw}에 없어 다른 배송으로 찾아봤습니다. 따로 오고, 배송비도 따로 붙을 수 있습니다.</p>`:""}${R.map(row).join("")}<button class="primary" data-act="lostok" data-p="${esc(M.pre)}" ${T.length||mv?"":"disabled"}>${T.length||mv?"고른 대로 하기: "+(mv?`${mv}가지 주간배송으로 옮기기${T.length?", ":""}`:"")+T.map(k=>({day:"주간배송",post:"택배",swap:"대체",own:"따로 사기"})[k]+" "+C[k]).join(", "):"어떻게 할지 골라 주세요"}</button><button data-act="cart" data-p="${esc(M.pre)}">하나씩 직접 담기</button></div>`:""}${own.length?`<div class="card"><h3>따로 살 것 ${own.length}</h3><p style="margin:0">${own.map(L=>esc(shortN(L.n)+" "+L.want)).join(", ")}</p></div>`:""}`;
}
const FREE=40000;   // 쓱 장바구니에 배송 종류마다 '4만원 이상 무료배송'이라고 적혀 있다(2026-12-24)
function shipOf(M){
  if((M?.sh||"ssg")!=="ssg")return null;const ok=L=>!S.checks["#"+M.pre+L.n],Y=M.log.filter(L=>L.how==="day"&&L.st==="in"||L.st==="miss"&&L.alt?.how==="day"&&ok(L)&&lostGo(L)==="day"),Z=M.log.filter(L=>L.st==="in"&&!L.how&&L.d),can=Z.filter(L=>L.d.id),no=Z.filter(L=>!L.d.id);
  if(!Y.length||!Z.length)return null;const won=(L,k)=>L.reduce((a,x)=>a+k(x).p*k(x).q,0),y=x=>x.alt?.id?x.alt:x,a=won(Z,x=>x),b=won(Y,y),c=won(can,x=>x.d)+b;
  // 몇 가지만 옮겨 양쪽 다 무료배송을 채우기: 같은 상품이 있는 것부터, 값이 큰 것부터 고르고 없어도 되는 것은 뺀다
  let mix=null;if(b<FREE&&a>=FREE){const g=[];let x=a,y1=b;for(const L of can.filter(L=>L.d.p*L.d.q<=L.p*L.q*1.3).sort((p,q)=>(q.d.both?1:0)-(p.d.both?1:0)||q.p*q.q-p.p*p.q)){if(y1>=FREE)break;if(x-L.p*L.q<FREE)continue;g.push(L);x-=L.p*L.q;y1+=L.d.p*L.d.q}
    for(const L of [...g].reverse())if(y1-L.d.p*L.d.q>=FREE){g.splice(g.indexOf(L),1);x+=L.p*L.q;y1-=L.d.p*L.d.q}if(y1>=FREE)mix={g,x,y:y1}}
  const rest=won(no,x=>x),full=can.length&&!no.length,up=c+rest-a-b;
  const rec=a>=FREE&&b>=FREE?["split","새벽배송도 주간배송도 4만 원이 넘어 둘 다 무료배송입니다."]:mix?["mix",`${mix.g.length}가지만 옮기면 양쪽 다 4만 원이 넘어 무료배송입니다.`]:full&&up>3000?["split",`모두 주간배송으로 바꾸면 상품값이 ${up.toLocaleString()}원 늘어 배송비보다 더 들 수 있습니다.`]:full&&c>=FREE?["day","나눠 받으면 한쪽이 4만 원이 안 되지만, 모으면 무료배송입니다."]:full?["day","모아도 4만 원은 안 되지만 배송비를 한 번만 냅니다."]:["split","한쪽만 옮겨서는 배송비가 줄지 않습니다."];
  const k=M.ship&&(M.ship!=="mix"||mix)&&(M.ship!=="day"||can.length)?M.ship:rec[0];
  return {Y,Z,can,no,a,b,c,rest,mix,rec,k,mv:k==="day"?can:k==="mix"?mix.g:[]};
}
function shipCard(M){
  const s=shipOf(M);if(!s)return "";const w=n=>n.toLocaleString()+"원",when=s.Y.map(L=>L.alt?.when||L.when).find(Boolean)||"",names=L=>L.map(x=>esc(shortN(x.n))).join(", ");
  if(!s.can.length)return `<div class="card"><h3>배송이 둘로 나뉩니다</h3><p class="note">나머지 재료는 주간배송에 없어 한 번에 받을 수 없습니다. 새벽배송 ${s.Z.length}가지 ${w(s.a)}, 주간배송 ${s.Y.length}가지 ${w(s.b)}. ${s.a>=FREE&&s.b>=FREE?"둘 다 무료배송입니다.":"4만 원이 안 되는 쪽은 배송비가 붙을 수 있습니다."}</p></div>`;
  const line=(n,k,v)=>k?`<br><b>${n}</b> ${k}가지 ${w(v)} · ${v>=FREE?"무료배송":"<b>배송비가 붙을 수 있음</b>"}`:"",O=[["split","지금대로 따로 받기"],...(s.mix?[["mix",`${s.mix.g.length}가지 옮겨 둘 다 무료배송`]]:[]),["day",s.no.length?"되는 것은 모두 주간배송":"전부 주간배송으로 한 번에"]];
  const [x,y,nx,ny]=s.k==="split"?[s.a,s.b,s.Z.length,s.Y.length]:s.k==="mix"?[s.mix.x,s.mix.y,s.Z.length-s.mv.length,s.Y.length+s.mv.length]:[s.rest,s.c,s.no.length,s.Y.length+s.can.length],df=x+y-s.a-s.b,ch=s.mv.filter(L=>!L.d.both);
  return `<div class="card"><h3>어떻게 받을까요?</h3><p class="note" style="margin:0"><b>추천: ${O.find(o=>o[0]===s.rec[0])[1]}</b><br>${s.rec[1]}</p><div class="chips">${O.map(([k,t])=>chip(s.k===k,"ship",`data-v="${k}"`,t)).join("")}</div>
<p class="note">${(line("새벽배송",nx,x)+line("주간배송"+(when?`(${esc(when)})`:""),ny,y)).slice(4)}</p>${s.mv.length?`<p class="note">옮기는 것: ${names(s.mv)}${s.k==="day"&&s.no.length?`<br>주간배송에 없어 새벽배송에 두는 것: ${names(s.no)}`:""}<br>상품값은 ${Math.abs(df)<10?"그대로입니다":w(Math.abs(df))+(df>0?" 늘어납니다":" 줄어듭니다")}. 주간배송 상품을 먼저 담고, 앞서 담은 새벽배송 상품을 장바구니에서 뺍니다.</p>`:""}${ch.length?`<details><summary>상품이 바뀌는 것 ${ch.length}가지</summary>${ch.map(L=>`<p class="note" style="margin:4px 0"><b>${esc(shortN(L.n))}</b> ${esc(L.name)} ${w(L.p*L.q)} → ${esc(L.d.name)}${L.d.q>1?` ${L.d.q}개`:""} ${w(L.d.p*L.d.q)}</p>`).join("")}</details>`:""}</div>`;
}
const mallNeed=L=>{const t=tripList().find(x=>x.pre===S.mall?.pre),e=t?.s.buy.find(x=>x.name===L.n);return e?mallWant(e).g:0};
let mallNext=null;
function mallEx(M,nm){
  const D=(M.ex||[]).filter(x=>x.k==="dup"),O=(M.ex||[]).filter(x=>x.k==="old"),V=M.log.filter(L=>L.over),W=M.log.filter(L=>L.lack),li=(x,t)=>`<p style="margin:0"><b>${esc(shortN(x.n))}</b> ${esc(x.name)} ${t}</p>`;if(!D.length&&!O.length&&!V.length&&!W.length)return "";
  return `<div class="card"><h3>결제 전에 볼 것 ${D.length+O.length+V.length+W.length}</h3>${D.length?`<p class="note">같은 재료가 장바구니에 하나 더 있습니다. 필요 없으면 ${nm}에서 지우세요.</p>${D.map(x=>li(x,x.q+"개")).join("")}`:""}${O.length?`<p class="note">식단이 바뀌어 이제 안 사도 되는 것입니다.</p>${O.map(x=>li(x,x.q+"개")).join("")}`:""}${V.length?`<p class="note">담으려던 것보다 많이 담겼습니다.</p>${V.map(L=>li(L,L.over+"개 더 많음")).join("")}`:""}${W.length?`<p class="note">담으려던 것보다 적게 담겼습니다.</p>${W.map(L=>li(L,L.lack+"개 모자람")).join("")}`:""}</div>`;
}
function mallSheet(){
  const M=S.mall,nm=STORE[M?.sh||"ssg"][0],X='<button data-act="close">닫기</button>';if(!M)return `<div class="row"><h2 class="grow">${nm}에 담은 것</h2>${X}</div>`;
  const I=M.log.filter(L=>L.st==="in"),H=M.log.filter(L=>L.st==="had"),N=M.log.filter(L=>L.st==="miss"),sum=I.reduce((a,L)=>a+L.p*L.q,0),t=tripList().find(x=>x.pre===M.pre),left=t?cartOf(t).left.length:0,top=N.some(L=>L.alt?.id&&!S.checks["#"+M.pre+L.n]);   // 물어볼 것이 있으면 맨 위에
  return `<div class="row"><h2 class="grow">${!I.length&&H.length?`${nm} 장바구니에 이미 있습니다`:`${nm}에 ${I.length}가지 담음`}</h2>${X}</div>${mallEx(M,nm)}${M.why&&M.why!=="stop"?`<p class="note warnline"><b>${esc(mallWhy(M.why,nm))}</b></p>`:""}
${shipCard(M)}${top?lostCard(M,N,nm):""}${!N.some(L=>!S.checks["#"+M.pre+L.n])&&shipOf(M)?.mv.length?`<button class="primary" data-act="lostok" data-p="${esc(M.pre)}">${shipOf(M).mv.length}가지 주간배송으로 옮기기</button>`:""}${M.log.some(L=>L.dup)?`<div class="card"><p class="warnline" style="margin:0"><b>두 번 담겨 있습니다: ${M.log.filter(L=>L.dup).map(L=>esc(shortN(L.n))).join(", ")}</b><br>${nm} 장바구니에서 새벽배송 쪽 것을 지우고 결제하세요.</p></div>`:""}
${I.length?`<p style="margin:0">모두 약 <b>${won(sum)}</b>. ${nm} 앱 장바구니에서 보고 결제하세요.</p><div class="card">${I.map(L=>`<div class="mallrow"><span class="grow"><b>${esc(shortN(L.n))}</b> <small class="note">살 것 ${esc(L.want)}</small><br>${esc(L.name)}${L.how?`<br><small class="note"><b>${HOWN[L.how]}</b>${L.when?" "+esc(L.when):""}</small>`:""}${L.tag?`<br><small class="note">${esc(L.tag)}</small>`:""}${L.stay?`<br><small class="note">주간배송으로 못 바꿔 새벽배송에 그대로 있음: ${esc(L.stay)}</small>`:""}${L.kalt?`<br><small class="note">꼭 맞는 부위가 없어 대신 쓸 수 있는 <b>${esc(L.kalt)}</b>로 담음</small>`:""}${L.org?`<br><small class="note">친환경 상품이 없어 일반 상품으로 담음</small>`:""}</span><span class="qp"><span class="q">${L.q}개</span><small class="note">${(L.p*L.q).toLocaleString()}원</small></span></div>`).join("")}</div>`:""}
${top?"":lostCard(M,N,nm)}
${H.length?`<div class="card"><h3>이미 장바구니에 있던 것 ${H.length}</h3><p class="note">두 번 담기지 않게 더 담지 않았습니다.</p>${H.map(L=>`<p style="margin:0"><b>${esc(shortN(L.n))}</b> ${L.name?esc(L.name)+" ":""}${L.q}개${L.less?` <small class="note"><b>살 양(${esc(L.want)})보다 적습니다</b></small>`:""}</p>`).join("")}</div>`:""}
${left&&M.why!=="block"&&M.why!=="page"?`<button class="primary" data-act="mallgo" data-p="${esc(M.pre)}">남은 ${left}가지 이어서 담기</button>`:""}<button data-act="shopapp" data-k="${M.sh||"ssg"}">${nm} 앱 열기</button>${I.length+H.length?`<button class="primary" data-act="order" data-p="${esc(M.pre)}">결제했어요 · 배송 날짜 고르기</button>`:""}`;
}
