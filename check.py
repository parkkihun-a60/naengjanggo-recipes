#!/usr/bin/env python3
"""learn.json 검사기. 통과해야만 올린다. 쓰는 법: python3 check.py (저장소 안에서)"""
import json,re,subprocess,sys
E=[];err=E.append
J=json.load(open('learn.json',encoding='utf-8'));K=json.load(open('known.json',encoding='utf-8'))
try:OLD=json.loads(subprocess.run(['git','show','origin/main:learn.json'],capture_output=True,text=True,encoding='utf-8',check=True).stdout)
except Exception:OLD=None;err('origin/main의 learn.json을 읽지 못했습니다. git fetch 뒤 다시 하세요.')
CATS=['채소','고기','해산물','달걀·유제품','두부·콩','과일','가공·반찬','곡류·면'];NAME=re.compile(r'^[가-힣A-Za-z· ]{1,20}$')
BAD=[r'(뜨거운|따뜻한|미지근한|끓는|끓인|온수|[3-9]\d ?도|실온|상온|설탕물|소금물).{0,18}(해동|녹이|녹여|녹입|녹는)',r'(해동|녹이|녹여|녹일).{0,18}(뜨거운|따뜻한|미지근|끓는|온수|실온|상온)',r'다시 (얼려|냉동해)도|재냉동해도',r'곰팡이.{0,10}(떼|걷어|도려|긁어).{0,10}(먹|쓰|괜찮)',r'덜 익|반숙|날달걀|생달걀|육회|생간']
bad=lambda t:any(re.search(b,t) for b in BAD) and not re.search(r'(하지 ?않|말고|마세요|안 ?됩|안 ?돼|금지|피하)',t)
if set(J)-{'learn','v','date','packs','cats','food','season','care','ings','app','ok','fix','tips','detail'}:err('모르는 칸: '+str(set(J)-{'learn','v','date','packs','cats','food','season','care','ings','app','ok','fix','tips','detail'}))
if J.get('learn')!=1:err('learn은 1이어야 합니다')
if not re.match(r'^20\d\d-\d\d-\d\d$',str(J.get('date'))):err('date 꼴이 틀립니다')
# ── 구멍 막기: 재료표, 양념, 순서가 서로 맞는지 (앱의 gate.js와 같은 규칙) ──
GN={"버섯": "느타리|팽이|새송이|양송이|표고|버섯", "표고버섯": "표고|버섯", "햄": "베이컨|소시지|스팸|햄", "스파게티면": "스파게티|푸실리|펜네|파스타|면", "대파": "파", "떡국떡": "떡", "떡볶이떡": "떡", "북어채": "북어|황태", "마른 미역": "미역", "잔멸치": "멸치", "청양고추": "고추", "소갈비": "갈비|고기", "토마토": "토마토", "다짐육": "다짐|다진|고기|완자|돼지", "닭고기": "닭|고기", "돼지고기": "돼지|앞다리|삼겹|고기|목살|안심|등심|갈비|사태", "소고기": "고기|차돌|삼겹|양지|스테이크|안심|채끝|사태", "치즈": "치즈|차렐라|짜렐라|까망베르|페타", "까망베르 치즈": "까망베르|치즈", "국수": "국수|소면|면", "파프리카": "파프리카|피망", "훈제오리": "오리", "오리고기": "오리", "식빵": "빵", "햄버거빵": "빵|번", "피타브레드": "피타|빵", "달걀": "달걀|계란|노른자|흰자|수란|지단|반숙", "옥수수캔": "옥수수", "초당옥수수": "옥수수", "참치캔": "참치", "꽁치캔": "꽁치", "칼국수면": "면|국수", "우동면": "면|우동", "당면": "당면|면", "라면": "면", "중화면": "면", "메밀국수": "면|메밀", "쌀국수면": "면|국수", "건크랜베리": "크랜베리", "건블루베리": "블루베리", "동태포": "동태|생선|포", "동태": "동태|생선", "대구살": "대구|생선", "애호박": "호박", "핫케이크가루": "가루|반죽", "밀가루": "가루", "카레가루": "카레", "순두부": "두부", "레토르트 카레": "카레", "꽃게": "게", "도토리묵": "묵", "페타치즈": "치즈|페타", "상추": "상추|쌈|로메인|잎", "연어": "연어|생선", "즉석북엇국": "북엇국", "오징어": "오징어|해물", "배추": "배추|배춧", "김치": "김치|묵은지|깍두기", "토마토소스": "토마토|파스타소스", "아몬드": "아몬드|견과", "바지락": "바지락|조개"}
SE=["국간장", "간장", "고추장", "된장", "고춧가루", "설탕", "식초", "참기름", "들기름", "굴소스", "액젓", "참치액", "맛술", "케첩", "마요네즈", "새우젓", "올리고당", "물엿", "전분", "버터", "매실청", "청주", "후추", "꿀", "머스터드", "쯔유", "쌈장", "춘장", "치킨스톡"]
GEN=re.compile(r'채소|재료|해물|해산물|건더기|나머지|과일|모두|고명')
# 순서에 이 말이 나오면 재료표에도 그 재료가 있어야 한다: 영상 재료를 다른 이름으로 바꾸거나 빠뜨리는 일을 막는다
SPEC={'스파게티면':'푸실리|펜네|스파게티|링귀니','햄':'베이컨|소시지|스팸','토마토':'방울토마토','치즈':'파마산|파르메산|모차렐라|모짜렐라','버섯':'양송이|느타리|팽이|새송이','배추':'봄동|얼갈이|알배추|알배기'}
SALT={'국간장':3.2,'간장':2.6,'된장':1.9,'고추장':1.2,'소금':12,'액젓':3.8,'참치액':2.4,'굴소스':1.7,'새우젓':2.4,'쌈장':1.4,'치킨스톡':5}
def hole(f,e):
    I=[re.match(r'^(.+?) ([\d.]+)([^\d\s]+)$',x.strip()) for x in f[12].split(',')]
    if not all(I):return
    names=[m[1] for m in I];t=re.sub(r'\([^)]*(?:영상|방송)[^)]*\)','',f[14].replace('/',' '))
    miss=[n for n in dict.fromkeys(names) if not re.search(GN.get(n,re.escape(n)),t)]
    if miss and not GEN.search(t):e('순서에 안 나오는 재료: '+', '.join(miss))
    t2=t.replace('땅콩버터','');h=f[13]+','+','.join(names)
    ms=[x for x in SE if re.search('(?<![가-힣])'+x,t2) and x not in h]
    if ms:e('순서에는 쓰는데 양념 칸(14)에 없음: '+', '.join(ms))
    for n,p in SPEC.items():
        m=re.search(p,t)
        if m and not any(x==n or n in x for x in names) and not re.search('(?:대신|없으면|또는|이나|거나)[^.]{0,12}(?:'+p+')|(?:'+p+')[^.]{0,10}(?:대신|도 된다|도 좋다)',t):e(f'순서의 {m[0]}이(가) 재료 칸(13)에 없음')
    k=max(1,int(f[8]) if f[8].isdigit() else 1);tot=0
    for sent in re.split(r'(?<!\d)\.|\.(?!\d)|/',re.sub(r'\([^)]*\)','',f[14])):
        if re.search('데친|절인|절여|절인다|삶는다|해감|찍어|곁들',sent):continue
        U=[(m.start(),m[1]) for m in re.finditer('(큰술|작은술)',sent)]
        for m in re.finditer('('+'|'.join(SALT)+r')\s?(\d+(?:\.\d+)?)',sent):
            u=next((x for p,x in U if p>=m.end()-1),None)
            if u and float(m[2])<=12:tot+=(1 if u=='큰술' else 1/3)*float(m[2])*SALT[m[1]]
    if tot/k>3.6:e(f'한 사람 몫 소금이 약 {tot/k:.1f}g으로 너무 짭니다(3.6g까지). 인분 칸(9)이나 양념 양을 다시 보고, 줄였으면 (영상은 간장 5)처럼 적습니다')
lines=lambda j:[(p['id'],l) for p in j['packs'] for l in p['raw'].strip().split('\n') if l]
new=lines(J);old=lines(OLD) if OLD else [];S=set(new)
# 허락 없는 사용을 금한 채널. 이 묶음의 요리는 뺄 수 있고, 다시 넣을 수는 없다
OUT={'chefslabo'}
for x in new:
    if x[0] in OUT:err('쓰지 않기로 한 채널의 요리입니다: '+x[1].split('|')[0])
for x in old:
    if x not in S and x[0] not in OUT:err('있던 요리가 사라지거나 바뀌었습니다: '+x[1].split('|')[0])
added=[l for l in new if l not in set(old)]
changed=OLD is not None and {k:v for k,v in J.items() if k!='date'}!={k:v for k,v in OLD.items() if k!='date'}
if changed and J['v']!=OLD['v']+1:err(f"v는 {OLD['v']+1}이어야 합니다")
if len(added)>15:err(f'한 번에 15가지까지만 올립니다(지금 {len(added)})')
food=J.get('food',{});cats=J.get('cats',{});names=set(K['recipes']);seen=set()
for p in J['packs']:
    if not re.match(r'^[a-z0-9]{2,20}$',p.get('id','')):err('묶음 id가 틀립니다')
    if set(p)-{'id','name','style','url','raw'}:err('묶음에 모르는 칸')
    if p['id']!='study1' and not p.get('name'):err('새 묶음에는 name이 필요합니다')
READ=json.load(open('progress.json',encoding='utf-8')).get('본 글',{})
def one(pid,l,isnew,fixed=False):
    f=l.split('|');n=f[0]
    e=lambda m:err(f'[{n}] {m}')
    if len(f)!=16:e(f'칸이 16개가 아니라 {len(f)}개');return
    if not 2<=len(n)<=40 or re.search(r'[<>&"\'`]',l):e('이름 길이나 못 쓰는 글자')
    if not fixed:
        if n in names or n in seen:e('이미 있는 요리 이름')
        seen.add(n)
    if f[1].startswith('10k-') or pid=='manrecipe':   # 만개의레시피 글: 10k- 뒤에 글 번호 7자리. 묶음은 manrecipe 하나만
        if not re.match(r'^10k-\d{7}$',f[1]) or pid not in('manrecipe','fix'):e('만개의레시피 글은 manrecipe 묶음에 10k-글번호 7자리로 적습니다')
        elif isnew and f[1][4:] not in READ:e('progress.json의 본 글에 번호가 없습니다. 글을 끝까지 두 번 읽고 적습니다')
        elif isnew and sum(l2.split('|')[1]==f[1] for _,l2 in new)>1:e('이미 쓴 글')
    elif not re.match(r'^[\w-]{11}$',f[1]):e('유튜브 영상 번호는 11자')
    elif isnew and f[1] in K['videos']:e('이미 쓴 영상')
    if not re.match(r'^[BSAEP]{1,2}$',f[2]):e('차림은 B S A E P')
    if f[3] not in ('한','일','양','중','기타'):e('나라 글자')
    for i,lo,hi,w in((4,3,180,'분'),(5,0,2,'맵기'),(7,0,2,'보관성'),(8,1,12,'인분')):
        if not(f[i].isdigit() and lo<=int(f[i])<=hi):e(w+' 값')
    if not re.match(r'^b?l?d?$',f[6]) or not f[6]:e('끼니는 b l d')
    if f[9] not in('meat','fish','tofu','egg','veg'):e('주재료')
    if f[10]:
        m=re.match(r'^(\d)/(\d{1,2})$',f[10])
        if not m or int(m[1])>4 or int(m[2])>90:e('보관은 냉장일(4까지)/냉동일(90까지)')
    if f[11] not in('0','1'):e('밥은 0이나 1')
    I=[x.strip() for x in f[12].split(',')]
    if not 1<=len(I)<=15:e('재료 수')
    for x in I:
        m=re.match(r'^(.+?) ([\d.]+)([^\d\s]+)$',x)
        if not m or not 0<float(m[2])<=3000:e('재료 꼴: '+x);continue
        a,u=m[1],m[3]
        if a in K['ing']:
            if u not in K['ing'][a].split():e(f'{a}은(는) {K["ing"][a]}로만 적습니다')
        elif a in food and a in cats:
            if u!='g' and u!=food[a].get('u'):e(f'{a} 단위')
        else:e(f'모르는 재료 {a}: cats와 food에 넣으세요. 종류만 다르면(푸실리와 스파게티면) known.json 이름을 쓰되 순서에는 영상에 나온 이름을 그대로 적습니다')
    if isnew or fixed:hole(f,e)
    st=f[14].split('/')
    if not 3<=len(st)<=8 or any(not 5<=len(s)<=110 for s in st):e('순서는 3~8단계, 한 단계 5~110자')
    if any(bad(s) for s in st+[f[15]]):e('위험하거나 덜 익히는 말')
    if len(f[13])>200 or len(f[15])>60:e('양념이나 데우기 말이 깁니다')
for pid,l in new:one(pid,l,(pid,l) in added)
# ── 영상과 다시 맞춰 보기: ok(맞춰 본 요리), fix(고친 칸) ──
BASE={'|'.join(l.split('|')[:2]):l for l in open('base.txt',encoding='utf-8').read().strip().split('\n')}
ALL={**BASE,**{'|'.join(l.split('|')[:2]):l for _,l in new}}
OKL=J.get('ok',[]);FIX=J.get('fix',{});OOK=(OLD or {}).get('ok',[]);OFX=(OLD or {}).get('fix',{})
if not isinstance(OKL,list) or len(OKL)!=len(set(OKL)):err('ok는 겹치지 않는 목록이어야 합니다')
for k in OKL:
    if k not in ALL:err('ok에 모르는 요리: '+str(k))
for k in OOK:
    if k not in OKL:err('맞춰 본 기록은 지우지 않습니다: '+k)
for k,v in FIX.items():
    if k not in ALL or not isinstance(v,dict) or not v:err('fix에 모르는 요리: '+k);continue
    if k not in OKL:err('고친 요리는 ok에도 적습니다: '+k)
    c=ALL[k].split('|')
    for i,t in v.items():
        if i not in('4','5','8','10','12','13','14','15') or not isinstance(t,str) or '|' in t:err('fix 칸 번호나 글: '+k)
        else:c[int(i)]=t
    if OFX.get(k)!=v:one('fix','|'.join(c),False,True)
for k in OFX:
    if k not in FIX:err('고친 기록은 지우지 않습니다: '+k)
# 새 요리는 영상 설명과 자막을 끝까지 읽은 것만 올린다. 만개의레시피 글은 ok 대신 progress.json의 본 글로 확인한다
if len(OOK) or OKL:
    for pid,l in added:
        if pid!='manrecipe' and '|'.join(l.split('|')[:2]) not in OKL:err('['+l.split('|')[0]+'] 영상을 끝까지 읽고 맞춰 본 뒤 ok에 적어야 올릴 수 있습니다')
for k,v in cats.items():
    if not NAME.match(k) or v not in CATS:err('cats: '+k)
for k,v in food.items():
    n=v.get('nut')
    if not NAME.match(k) or not(isinstance(n,list) and len(n)==4 and all(isinstance(x,(int,float)) and 0<=x<=900 for x in n)):err('food nut: '+k);continue
    if abs(n[0]-(n[1]*4+n[2]*4+n[3]*9))>max(45,n[0]*.35):err(f'food {k}: 100g 열량이 탄수·단백·지방과 안 맞습니다')
    if not(isinstance(v.get('won'),(int,float)) and 300<=v['won']<=60000 and isinstance(v.get('per'),(int,float)) and 1<=v['per']<=5000 and v.get('pack')):err('food 값(won, per, pack): '+k)
    if not isinstance(v.get('na',0),(int,float)) or ('u' in v and not v.get('g')):err('food na/u/g: '+k)
for k,v in J.get('season',{}).items():
    if not NAME.match(k) or len(k)<2 or not v or any(not isinstance(m,int) or not 1<=m<=12 for m in v):err('season: '+k)
for c in J.get('care',[]):
    if not isinstance(c,dict) or not NAME.match(c.get('n','')) or c.get('cat') not in CATS+['양념','음료','간식'] or not isinstance(c.get('d'),int) or not 0<=c['d']<=365 or c.get('p') not in('냉장','실온','냉동') or not 8<=len(c.get('t',''))<=120:err('care: '+str(c)[:60]);continue
    if bad(c['t']):err('care 위험한 말: '+c['n'])
    if not re.match(r'^https://',c.get('u','')):err('care 근거 주소(u): '+c['n'])
# 재료 보관표: 이름(#종류)|냉장일|냉동일|고르는 법|보관|상한 표시|상태=일=방법;…|근거 번호
si=set()
for l in J.get('ings',[]):
    f=[x.strip() for x in str(l).split('|')];e=lambda m:err(f'재료표 [{f[0]}] {m}')
    if len(f)!=8:e('칸은 8개');continue
    if f[0] in si:e('두 번 나옴')
    si.add(f[0])
    if not re.match(r'^[가-힣 ]{1,12}(#[가-힣]{1,6})?$',f[0]) or f[0].split('#')[0] not in K['ing']:e('known.json에 없는 재료')
    if not re.match(r'^[1-9]\d{0,2}$',f[1]) or not re.match(r'^\d{1,3}$',f[2]):e('날수')
    if not f[4] or any(len(x)>140 or re.search(r'[<>"]',x) for x in f[3:6]):e('글 길이나 못 쓰는 글자')
    if bad(f[4]) and '데치' not in f[4]:e('위험한 말')
    for s in filter(None,f[6].split(';')):
        if not re.match(r'^[가-힣 ]{1,12}=[1-9]\d?=[^<>"=]{2,60}$',s):e('상태 꼴: '+s)
    if not re.match(r'^[0-7](,[0-7])*$',f[7]):e('근거 번호(README)')
    if OLD and any(o.split('|')[0]==f[0] and int(o.split('|')[1])<int(f[1]) for o in OLD.get('ings',[])) and f[7]=='0':e('근거 없이 기한을 늘릴 수 없습니다')
if 'app' in J:
    a=J['app']
    if set(a)!={'v','n','url','t'} or not isinstance(a['v'],int) or not re.match(r'^https://github\.com/parkkihun-a60/naengjanggo-recipes/',a['url']) or len(a['t'])>80:err('app')
tn=set()
for l in J.get('tips',[]):   # 재료|방법=설명;방법=설명|요령;요령|유튜브 검색말
    f=l.split('|') if isinstance(l,str) else []
    if len(f)!=4 or not re.match(r'^[가-힣 ]{1,12}$',f[0]) or len(l)>900 or re.search(r'[<>`]',l) or not all('=' in x for x in f[1].split(';')) or not f[2] or not f[3]:err('tips 모양: '+str(l)[:40]);continue
    if f[0] in tn:err('tips 겹침: '+f[0])
    tn.add(f[0])
    if bad(l):err('tips 위험한 말: '+f[0])
dn=set()
for l in J.get('detail',[]):   # 이름|단계/단계/... 자주 나오는 요리의 순서를 자세히 다시 적은 것
    n,_,t=l.partition('|');S=[x.strip() for x in t.split('/')]
    if not n or re.search(r'[<>`]',l) or not 3<=len(S)<=12 or any(not 8<=len(x)<=420 for x in S):err('detail 모양: '+str(l)[:40]);continue
    if n in dn:err('detail 겹침: '+n)
    dn.add(n)
    if bad(l):err('detail 위험한 말: '+n)
if len(J.get('tips',[]))>300:err('tips가 너무 많습니다')
if len(J.get('care',[]))>300 or len(json.dumps(J,ensure_ascii=False).encode())>2_500_000:err('파일이 너무 큽니다')
if re.search(r'\d{3}-\d{3,4}-\d{4}|[\w.]+@[\w.]+\.\w+',json.dumps(J,ensure_ascii=False)):err('전화번호나 메일 같은 것이 들어 있습니다')
print(f"요리 {len(new)}가지(새로 {len(added)}), 관리법 {len(J.get('care',[]))}가지, v {J['v']}")
if E:print('\n'.join('✗ '+x for x in E));sys.exit(1)
print('통과')
