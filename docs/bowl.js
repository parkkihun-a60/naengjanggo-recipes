// 그릇 그림: 요리에 든 재료의 색과 요리 종류로 그린다. 같은 요리는 늘 같은 모양
const FCOL={"두부":"#fff4dc","순두부":"#fff4dc","달걀":"#ffd04a","메추리알":"#f4e6c8","당근":"#f08a3c","대파":"#7fc46c","부추":"#4f9e4e","시금치":"#3b8f4e","상추":"#8ccf6a","깻잎":"#3f8a50","브로콜리":"#4c9a48","양배추":"#d5e8a8","배추":"#e3edb4","애호박":"#b7d66f","오이":"#8ecb73","가지":"#6a4a86","무":"#f5f5ea","양파":"#f4e8cf","감자":"#f1d583","고구마":"#f0a944","단호박":"#f3a530","버섯":"#c0a283","표고버섯":"#9a7550","파프리카":"#e8503a","토마토":"#e2472f","토마토소스":"#d8432c","김치":"#d9462f","콩나물":"#f6e9b0","숙주":"#f4eed6","청양고추":"#4a9a45","옥수수캔":"#ffd447","소고기":"#9c5641","소갈비":"#8e4b37","돼지고기":"#c98468","다짐육":"#a8644c","닭고기":"#e5bc8c","오리고기":"#b56b55","훈제오리":"#b56b55","햄":"#f0958a","새우":"#ff9a72","연어":"#ff8a62","고등어":"#7f97a6","삼치":"#9fb0b8","갈치":"#c5d2d8","참치캔":"#dfae8c","오징어":"#f4d9d2","바지락":"#d9c3a5","홍합":"#e98a3d","꼬막":"#a96d4e","어묵":"#eccb95","맛살":"#ff8f77","김":"#22352b","마른 미역":"#2f5a44","미역줄기":"#3c6b4d","치즈":"#ffcb42","우유":"#fffaf0","버터":"#ffe08a","생크림":"#fff6e4","유부":"#e3a95a","만두":"#f7ead0","떡국떡":"#fffaf0","떡볶이떡":"#fff3e6","아보카도":"#a9cf67","사과":"#e85b4c","콩":"#d9b36a","검은콩":"#3b3340"};
const FCAT={"채소":"#6dbb5f","고기":"#b06a52","해산물":"#f0a58c","달걀·유제품":"#ffd769","두부·콩":"#ead2a0","과일":"#ef7f88","가공·반찬":"#e2b27c","곡류·면":"#f3dfb0"};
const bowlC=new Map();
function bowl(r){
  if(!r)return bowlRaw("밥","rice",[]);if(bowlC.has(r))return bowlC.get(r);
  const t=(r.ing||[]).map(([n,q,u])=>[n,typeof gramOf==="function"?gramOf(n,q||0,u):q]).filter(([n])=>!/^(마늘|다시마|밀가루|빵가루|카레가루|찹쌀)$/.test(n)),grain=/면$|국수|당면|라면/,N=r.n||"";
  const c=t.filter(([n])=>!grain.test(n)).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([n])=>FCOL[n]||FCAT[ING[n]?.[0]||r.cats?.[n]]||"#e2b27c");
  const kind=/죽$|미음|수프|스프/.test(N)?"porridge":(r.ro||"").includes("S")||/국$|탕$|찌개|전골/.test(N)?"soup":grain.test(t.map(x=>x[0]).join())&&/면|국수|파스타|스파게티|우동|나폴리탄|짜장|라면/.test(N)?"noodle":/밥|덮밥|비빔|카레|리조|라이스/.test(N)&&!/국밥/.test(N)?"rice":/샌드|토스트|버거|빵|피자|또띠아|케사디야|부리토/.test(N)?"bread":"plate";
  const s=(r.s||"")+N,br=/고추장|고춧가루|김치|매운|얼큰|짬뽕/.test(s)&&r.h>0?"#dd5a35":/된장|미소/.test(s)?"#cf9a55":/토마토/.test(N)?"#de5236":/크림|우유|흰/.test(N)?"#fff1d8":/카레/.test(N)?"#dc9a2c":/간장|미역|불고기|갈비/.test(s)?"#b98a55":"#efe3bd";
  const h=bowlRaw(N,kind,c.length?c:["#6dbb5f"],br);bowlC.set(r,h);return h;
}
function bowlRaw(seed,kind,c,br="#efe3bd"){
  let a=7;for(const x of seed)a=Math.imul(a^x.charCodeAt(0),16777619)>>>0;const R=()=>{a=Math.imul(a^a>>>15,2246822507)>>>0;a^=a>>>13;return (a>>>0)/4294967296};
  const f=x=>x.toFixed(1),rim='<circle cx="40" cy="40" r="38" fill="#fff"/><circle cx="40" cy="40" r="37" fill="none" stroke="#c6d2c8" stroke-width="2"/>',bits=(n,rad,cs,s0,s1,cx=40,cy=40)=>[...Array(n)].map((_,i)=>{const g=i*2.4+R()*.5,d=rad*Math.sqrt((i+.5)/n),x=cx+Math.cos(g)*d,y=cy+Math.sin(g)*d,s=s0+R()*(s1-s0),q=cs[i%cs.length],k=R()*180|0,w=i%cs.length;
    return w%3===0?`<rect x="${f(x-s)}" y="${f(y-s*.75)}" width="${f(s*2)}" height="${f(s*1.5)}" rx="${f(s*.4)}" fill="${q}" transform="rotate(${k} ${f(x)} ${f(y)})"/>`:w%3===1?`<circle cx="${f(x)}" cy="${f(y)}" r="${f(s*.9)}" fill="${q}"/>`:`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(s*1.25)}" ry="${f(s*.55)}" fill="${q}" transform="rotate(${k} ${f(x)} ${f(y)})"/>`}).join("");
  const grains=(cx,cy,r,n)=>[...Array(n)].map((_,i)=>{const g=i*2.4,d=r*Math.sqrt((i+.5)/n);return `<ellipse cx="${f(cx+Math.cos(g)*d)}" cy="${f(cy+Math.sin(g)*d)}" rx="2.400" ry="1.300" fill="#e6e8dc" transform="rotate(${R()*180|0} ${f(cx+Math.cos(g)*d)} ${f(cy+Math.sin(g)*d)})"/>`}).join("");
  let b="";
  if(kind==="rice")b=`<circle cx="40" cy="40" r="30" fill="#fffef8"/>`+(c.length?grains(40,40,27,26)+bits(13,19,c,4.5,6.5,45,42):grains(40,40,27,46));
  else if(kind==="soup"||kind==="porridge")b=`<circle cx="40" cy="40" r="30" fill="${br}"/><circle cx="40" cy="40" r="30" fill="none" stroke="#000" stroke-opacity=".08" stroke-width="3"/>`+(kind==="porridge"?grains(40,40,25,16):"")+bits(kind==="porridge"?7:11,22,c,4,6.500);
  else if(kind==="noodle")b=`<circle cx="40" cy="40" r="30" fill="${br}"/>`+[...Array(7)].map((_,i)=>`<path d="M${f(14+R()*5)} ${f(22+i*6)}q13 ${f(-9+R()*4)} 26 0t24 0" fill="none" stroke="#f8e3a6" stroke-width="3.400" stroke-linecap="round"/>`).join("")+bits(8,15,c,4.500,6.500,42,42);
  else if(kind==="bread")b=`<circle cx="40" cy="40" r="30" fill="#eef3ec"/><rect x="17" y="21" width="46" height="38" rx="11" fill="#dca05a"/><rect x="21" y="25" width="38" height="30" rx="8" fill="#f8dfac"/>`+bits(8,13,c,4,6);
  else b=`<circle cx="40" cy="40" r="29" fill="none" stroke="#e4ebe4" stroke-width="2"/>`+bits(13,20,c,5,8);
  return `<svg viewBox="0 0 80 80" aria-hidden="true">${rim}${b}</svg>`;
}
