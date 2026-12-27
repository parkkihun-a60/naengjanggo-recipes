// 아이폰 홈 화면 앱. 안드로이드 앱의 다리(Native) 가운데 인터넷 창에서도 되는 것만 같은 이름으로 채운다
(()=>{
  const K="fridge-data",G=k=>{try{return localStorage.getItem(k)}catch(e){return null}},P=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v);return true}catch(e){return false}};
  const js=(f,...a)=>setTimeout(()=>window.dispatchEvent(new CustomEvent("native",{detail:[f,a]})),0);
  // ── 저장: 바로 쓰는 곳(localStorage)과 되살릴 곳(IndexedDB) 두 군데
  let base=null;const idb=()=>base=base||new Promise((ok,no)=>{const r=indexedDB.open("fridge",1);r.onupgradeneeded=()=>r.result.createObjectStore("k");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
  const iget=async k=>{const d=await idb();return new Promise((ok,no)=>{const r=d.transaction("k").objectStore("k").get(k);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})};
  const iput=async(k,v)=>{const d=await idb();return new Promise((ok,no)=>{const t=d.transaction("k","readwrite");v===undefined?t.objectStore("k").delete(k):t.objectStore("k").put(v,k);t.oncomplete=()=>ok();t.onerror=()=>no(t.error)})};
  let st=0,mem=null,full=0;const flush=()=>{clearTimeout(st);st=0;if(mem!==null)iput(K,mem).then(()=>{full=0},()=>{if(full&&!full.said){full.said=1;js("toast","저장하지 못했습니다. 폰 저장 공간을 확인해 주세요.")}})};
  document.addEventListener("visibilitychange",()=>{if(document.hidden&&st)flush()});addEventListener("pagehide",()=>{if(st)flush()});
  // ── 사진: 바로 세우고 줄인 뒤, 작은 글자가 보이게 조각도 만든다
  const pics=new Map(),MAX=6;let shots=0;
  const jpg=(src,x,y,w,h,z)=>{const c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*z));c.height=Math.max(1,Math.round(h*z));const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(src,x,y,w,h,0,0,c.width,c.height);const u=c.toDataURL("image/jpeg",.88);c.width=c.height=0;return u.slice(u.indexOf(",")+1)};
  const part=(w,h,k)=>{const R=Math.round;if(k<5){const x=(k-1)%2,y=(k-1)/2|0,a=R(w*.54),b=R(h*.54);return [x*(w-a),y*(h-b),a,b]}const t=h>=w,a=t?w:R(w*.55),b=t?R(h*.55):h,z=k-5;return [z*(w-a),z*(h-b),a,b]};
  async function put(f,i){
    const u=URL.createObjectURL(f);try{const m=new Image();m.src=u;await m.decode();const w=m.naturalWidth,h=m.naturalHeight;if(!w)return false;
      pics.set(i+".jpg",jpg(m,0,0,w,h,Math.min(1,1600/Math.min(w,h),7000/Math.max(w,h))));for(let k=1;k<7;k++)pics.delete(i+"_"+k+".jpg");
      if(Math.min(w,h)>=700&&Math.max(w,h)<=2.4*Math.min(w,h))for(let k=1;k<7;k++){const r=part(w,h,k);pics.set(i+"_"+k+".jpg",jpg(m,...r,Math.min(1,1600/Math.max(r[2],r[3]))))}
      return true}catch(e){return false}finally{URL.revokeObjectURL(u)}
  }
  const plan=zoom=>{const l=[];for(let i=0;i<shots;i++){l.push(i+".jpg");if(zoom)for(let k=shots>3?5:1;k<=(shots>3?6:4);k++)if(pics.has(i+"_"+k+".jpg"))l.push(i+"_"+k+".jpg")}return l};
  const choose=(o,f)=>{const i=document.createElement("input");i.type="file";i.accept=o.accept;if(o.many)i.multiple=true;if(o.cam)i.setAttribute("capture","environment");i.style.display="none";i.onchange=()=>{const a=[...i.files];i.remove();if(a.length)f(a)};i.addEventListener("cancel",()=>i.remove());document.body.append(i);i.click()};
  // ── Claude 열쇠: 꺼내 볼 수 없는 잠금 열쇠로 잠가 둔다
  const te=new TextEncoder(),td=new TextDecoder();
  const lock=async()=>{let k=await iget("lock");if(!k){k=await crypto.subtle.generateKey({name:"AES-GCM",length:256},false,["encrypt","decrypt"]);await iput("lock",k)}return k};
  async function keySave(t){const iv=crypto.getRandomValues(new Uint8Array(12));await iput("key",{iv,d:await crypto.subtle.encrypt({name:"AES-GCM",iv},await lock(),te.encode(t))});if(await keyGet()!==t)throw 0;P("fridge-key","1")}
  async function keyGet(){try{const o=await iget("key");return o?td.decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:o.iv},await lock(),o.d)):""}catch(e){return ""}}
  const AT="https://api.anthropic.com",head=k=>({"x-api-key":k,"anthropic-version":"2026-10-21","anthropic-dangerous-direct-browser-access":"true"});
  const why=(s,b)=>{b=(b||"").toLowerCase();if(s===401||s===403)return "key";if(s===402||s!==404&&/credit balance|billing_error|usage limit|spend limit/.test(b))return "money";if(s===429||s===529||/overloaded_error|rate_limit_error/.test(b))return "busy";if(s===413)return "big";return s>=500||/api_error|timeout_error/.test(b)?"server":"bad"};
  const open=new Set();let stops=0;const nap=t=>new Promise(r=>setTimeout(r,t));
  async function once(key,body,use,part){
    const a=new AbortController();open.add(a);let idle=setTimeout(()=>a.abort(),120000);
    try{
      const r=await fetch(AT+"/v1/messages",{method:"POST",headers:{...head(key),"content-type":"application/json"},body,signal:a.signal});
      if(!r.ok)throw {code:why(r.status,await r.text().catch(()=>"")),wait:Math.min(20,+r.headers.get("retry-after")||0)*1000};
      const rd=r.body.getReader(),dc=new TextDecoder();let buf="",t="",stop="",end=false,seen=0;
      while(!end){const {done,value}=await rd.read();if(done)break;clearTimeout(idle);idle=setTimeout(()=>a.abort(),120000);buf+=dc.decode(value,{stream:true});let i;
        while((i=buf.indexOf("\n"))>=0){const l=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!l.startsWith("data:"))continue;const j=JSON.parse(l.slice(5)),k=j.type;
          if(k==="message_start"){const u=j.message?.usage||{};use[0]=(u.input_tokens||0)+(u.cache_creation_input_tokens||0)+(u.cache_read_input_tokens||0);use[1]=u.output_tokens||0}
          else if(k==="content_block_delta"){if(j.delta?.type!=="text_delta")continue;t+=j.delta.text||"";const n=t.split('"name"').length-1;if(n>seen){seen=n;part(n)}}
          else if(k==="message_delta"){if(j.delta?.stop_reason)stop=j.delta.stop_reason;if(j.usage?.output_tokens)use[1]=j.usage.output_tokens}
          else if(k==="message_stop")end=true;else if(k==="error")throw {code:why(200,l)}}}
      if(!end)throw {code:"net"};if(stop==="refusal")throw {code:"bad"};return {text:t,stop};
    }catch(e){throw e?.code&&typeof e.code==="string"?e:{code:e instanceof SyntaxError?"bad":"net"}}finally{clearTimeout(idle);open.delete(a)}
  }
  const go=u=>{const w=window.open(u,"_blank","noopener");return w};
  async function hand(t,files){   // Claude에게 넘기기: 글은 복사해 두고, 나누기 창에서 Claude를 고른다
    navigator.clipboard?.writeText(t).catch(()=>{});const o=files.length?{files,text:t}:{text:t};
    try{if(navigator.share&&(!files.length||navigator.canShare?.({files})))await navigator.share(o);else throw 0;js("toast","글은 복사도 해 두었습니다. 안 들어가 있으면 Claude에 붙여 넣으세요.")}catch(e){if(e?.name!=="AbortError"){js("toast","부탁하는 글을 복사했습니다. Claude 앱을 열어 붙여 넣으세요.")}}
  }
  let wake=null,want=false;const hold=async()=>{try{if(want&&!wake&&!document.hidden){wake=await navigator.wakeLock.request("screen");wake.addEventListener("release",()=>wake=null)}else if(!want&&wake){await wake.release();wake=null}}catch(e){}};document.addEventListener("visibilitychange",hold);
  const LEARN="https://raw.githubusercontent.com/parkkihun-a60/naengjanggo-recipes/main/learn.json";
  window.Native={web:true,
    load:()=>G(K),save(t){mem=t;full=P(K,t)?0:{};if(full)P(K,null);if(!st)st=setTimeout(flush,full?50:1500)},
    alarms(){},notiOk:()=>true,copy:t=>navigator.clipboard.writeText(t),paste:()=>navigator.clipboard.readText().catch(()=>""),
    ask(t){hand(t,[])},askShots(t){const l=(sent.length?sent:plan(false)).slice(0,20);hand(t,l.map(n=>new File([Uint8Array.from(atob(pics.get(n)||""),c=>c.charCodeAt(0))],n,{type:"image/jpeg"})))},
    photoFrom(cam,from){const b=Math.max(0,Math.min(MAX-1,from));choose({accept:"image/*",cam,many:!cam},async a=>{js("toast","사진을 준비하고 있습니다.");let n=b;for(const f of a){if(n>=MAX)break;if(await put(f,n))n++}shots=n;js("gotShots",n)})},
    shot:i=>pics.get(i+".jpg")||"",shotOf:n=>pics.get(n)||"",plan:z=>JSON.stringify(sent=plan(z)),
    keepOn(on){want=on;hold()},
    learned:()=>G("fridge-learn")||"",async fetchLearn(){let ok=false;try{const r=await fetch(LEARN,{cache:"no-cache"}),t=await r.text(),j=JSON.parse(t);ok=r.ok&&t.length<3e6&&j.learn===1&&j.v>=1&&P("fridge-learn",t)}catch(e){}js("netDone",ok)},
    keyHas:()=>G("fridge-key")==="1",keyClear(){Native.stopAI();P("fridge-key",null);iput("key").catch(()=>{})},
    async keyPaste(){let r="none";try{const t=await navigator.clipboard.readText(),k=(t.match(/sk-ant-[A-Za-z0-9_-]{20,300}/)||[""])[0];
      if(k.startsWith("sk-ant-admin"))r="admin";else if(k)try{const q=await fetch(AT+"/v1/models?limit=1",{headers:head(k)});r=q.ok?"ok":why(q.status,await q.text())}catch(e){r="net"}
      if(r==="ok")try{await keySave(k);navigator.clipboard.writeText("").catch(()=>{})}catch(e){r="save"}}catch(e){}js("keyDone",r)},
    async askAI(id,q){let r={},ti=0,to=0;const mine=stops;try{
      const key=await keyGet();if(!key)throw {code:"key"};const j=JSON.parse(q),c=[];(j.pics||[]).forEach((n,i)=>{const d=n.startsWith("data:")?n.slice(n.indexOf(",")+1):pics.get(n);if(!d)throw {code:"pic"};c.push({type:"text",text:(i+1)+"번 사진"},{type:"image",source:{type:"base64",media_type:"image/jpeg",data:d}})});c.push({type:"text",text:j.prompt});
      const body=JSON.stringify({model:j.model,max_tokens:24000,stream:true,output_config:{effort:j.effort==="low"?"low":"medium"},messages:[{role:"user",content:c}]});
      for(let n=0;;n++){const use=[0,0];try{r=await once(key,body,use,k=>js("aiPart",id,k));ti+=use[0];to+=use[1];break}catch(e){ti+=use[0];to+=use[1];if(stops!==mine)throw {code:"stop"};if(n>=2||!/^(busy|server|net)$/.test(e.code))throw e;await nap(Math.max(e.wait||0,1500*(n+1)));if(stops!==mine)throw {code:"stop"}}}
      }catch(e){r={err:e?.code||"bad"}}js("aiDone",id,JSON.stringify({...r,in:ti,out:to}))},
    stopAI(){stops++;for(const a of open)a.abort()},
    openWeb(u){if(/^https:\/\/(claude\.ai|platform\.claude\.com)\//.test(u))go(u)},openShop(k){go(k==="kurly"?"https://www.kurly.com/cart":"https://pay.ssg.com/cart/dmsShpp.ssg")},
    async exportFile(name,t){const f=new File([t],name,{type:"application/json"});try{if(!navigator.canShare?.({files:[f]}))throw 0;await navigator.share({files:[f]})}catch(e){if(e?.name==="AbortError")return;const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}},
    importFile(){choose({accept:".json,application/json,text/plain"},async a=>js("restore",await a[0].text()))}
  };
  let sent=[];
  // ── 켜질 때: 바로 쓰는 곳이 비었으면 되살린 뒤에 앱을 시작한다
  const UA=navigator.userAgent,IOS=/iPhone|iPad|iPod/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,APP=navigator.standalone===true||matchMedia("(display-mode:standalone)").matches;
  window.startApp=async()=>{
    if(G(K)===null)try{const t=await Promise.race([iget(K),nap(3000)]);if(typeof t==="string"){JSON.parse(t);if(!P(K,t))Native.load=()=>t}}catch(e){}
    if(APP)navigator.storage?.persist?.().catch(()=>{});
    const s=document.createElement("script");s.src="app.js";s.onload=()=>{addEventListener("native",e=>{const [f,a]=e.detail;({toast,gotShots,netDone,keyDone,aiPart,aiDone,restore})[f](...a)});guide()};document.body.append(s);
    if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
  };
  function guide(){   // 홈 화면에 넣기 전: 여기서 적은 것은 홈 화면 앱으로 옮겨지지 않으므로 먼저 알린다
    if(APP||!IOS||sessionStorage.getItem("skip"))return;const talk=/KAKAOTALK|Instagram|FBAN|NAVER|Line\//i.test(UA),d=document.createElement("dialog");d.className="add";
    d.innerHTML=`<h2>홈 화면에 넣고 쓰세요</h2>${talk?`<p>지금 열린 창에서는 넣을 수 없습니다. 사파리로 옮겨 주세요.</p><button class="primary" id="saf">사파리로 열기</button><p class="note">안 열리면 이 창의 메뉴에서 '다른 브라우저로 열기'나 'Safari로 열기'를 고르세요.</p>`:`<ol><li>사파리의 <b>공유 단추</b> <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M8 6.500 12 2.500l4 4M8 10H6v11h12V10h-2"/></svg>를 누릅니다. 안 보이면 점 세 개를 먼저 누르세요.</li><li><b>홈 화면에 추가</b>를 고릅니다.</li><li>홈 화면에 생긴 그림을 눌러 엽니다.</li></ol>`}<p class="note">여기서 적은 냉장고는 홈 화면 앱으로 옮겨지지 않습니다.</p><button id="look">여기서 구경만 하기</button>`;
    document.body.append(d);d.querySelector("#look").onclick=()=>{sessionStorage.setItem("skip","1");d.close()};const s=d.querySelector("#saf");if(s)s.onclick=()=>{location.href=/KAKAOTALK/i.test(UA)?"kakaotalk://web/openExternal?url="+encodeURIComponent(location.href):"x-safari-"+location.href};d.showModal();
  }
})();
