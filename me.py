#!/usr/bin/env python3
"""방송 요리(개인용)를 잠가서 me.bin에 덧붙인다. 푸는 열쇠는 주인 폰에만 있어 여기서는 다시 읽을 수 없다.
쓰는 법: python3 me.py 묶음.json          검사만
        python3 me.py 묶음.json --add    검사하고 me.bin, me-names.json에 덧붙임
묶음.json(저장소 밖, 예를 들어 /tmp에 두고 절대 커밋하지 않는다):
 {"c":"프로그램 이름","rows":["16칸 줄",...],"up":["고쳐 쓰는 요리 이름"],"mk":{"요리 이름":{"소고기":"등심"}}}
줄은 README의 16칸과 같다. 다만 2번째 칸은 https 주소(글이나 영상)이고, 순서는 3~8단계, 한 단계 5~110자다."""
import json,sys,re,os,gzip,hashlib,base64
from cryptography.hazmat.primitives import serialization,hashes
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
D=os.path.dirname(os.path.abspath(__file__))+'/';R=lambda f:open(D+f,encoding='utf-8').read()
# 검사 규칙은 check.py의 것을 그대로 쓴다
src=R('check.py');G={'re':re,'json':json};E=[];G['err']=E.append
exec(src[src.index("BAD=["):src.index("\nif set(J)")],G);exec(src[src.index('GN={'):src.index('lines=lambda')],G)
B=json.load(open(sys.argv[1],encoding='utf-8'));K=json.loads(R('known.json'));M=json.loads(R('me-names.json'));J=json.loads(R('learn.json'))
XI={'낙지':'g','북어채':'g','메밀국수':'g','홍고추':'개','호두':'g','무말랭이':'g'}
h=lambda n:hashlib.sha256(('naeng '+n).encode()).hexdigest()[:16]
pub={l.split('|')[0] for p in J['packs'] for l in p['raw'].strip().split('\n')}|set(K['recipes']);seen=set();up=B.get('up',[])
if set(B)-{'c','rows','up','mk'} or not isinstance(B.get('c'),str) or not 2<=len(B['c'])<=40:E.append('묶음 칸은 c, rows, up, mk')
if not 1<=len(B['rows'])<=15:E.append('한 번에 1~15가지')
for l in B['rows']:
    f=l.split('|');n=f[0];e=lambda m:E.append(f'[{n}] {m}')
    if len(f)!=16:e(f'칸이 16개가 아니라 {len(f)}개');continue
    if not 2<=len(n)<=40 or re.search(r'[<>"`]',l):e('이름 길이나 못 쓰는 글자')
    if n in seen or n in pub or (h(n) in M['n'])!=(n in up):e('이미 있는 이름(고치는 것이면 up에도 적음). 처음 넣는 것이면 up에서 뺌')
    seen.add(n)
    if not re.match(r'^https://[^\s|]{8,600}$',f[1]):e('2번째 칸은 https 주소')
    if not re.match(r'^[BSAEP]{1,2}$',f[2]) or f[3] not in('한','일','양','중','기타'):e('차림이나 나라')
    for i,lo,hi in((4,3,180),(5,0,2),(7,0,2),(8,1,12)):
        if not(f[i].isdigit() and lo<=int(f[i])<=hi):e(f'{i+1}번째 칸 값')
    if not re.match(r'^b?l?d?$',f[6]) or not f[6] or f[9] not in('meat','fish','tofu','egg','veg') or f[11] not in('0','1'):e('끼니, 주재료, 밥 칸')
    if not re.match(r'^([0-4]/\d{1,2})?$',f[10]):e('보관은 냉장일/냉동일')
    for x in f[12].split(','):
        m=re.match(r'^(.+?) ([\d.]+)([^\d\s]+)$',x.strip())
        if not m or not 0<float(m[2])<=3000 or not(XI.get(m[1])==m[3] or m[3] in K['ing'].get(m[1],'').split()):e('재료 이름이나 단위: '+x)
    s=f[14].split('/')
    if not 3<=len(s)<=8 or any(not 5<=len(x)<=110 for x in s):e('순서는 3~8단계, 한 단계 5~110자: '+str([len(x) for x in s]))
    if any(G['bad'](x) for x in s+[f[15]]):e('위험하거나 덜 익히는 말')
    if len(f[13])>200 or len(f[15])>60:e('양념이나 데우기 말이 깁니다')
    G['hole'](f,e)
if E:print('\n'.join('✗ '+x for x in E));sys.exit(1)
print('통과',len(B['rows']),'가지')
if '--add' in sys.argv:
    v=M['v']+1;t=gzip.compress(json.dumps({'v':v,**B},ensure_ascii=False).encode(),mtime=0);k=AESGCM.generate_key(256);iv=os.urandom(12)
    w=serialization.load_pem_public_key(R('me-pub.pem').encode()).encrypt(k,padding.OAEP(padding.MGF1(hashes.SHA1()),hashes.SHA1(),None))
    u=lambda b:base64.urlsafe_b64encode(b).decode().rstrip('=')
    open(D+'me.bin','a',encoding='utf-8').write(u(w)+'.'+u(iv+AESGCM(k).encrypt(iv,t,None))+'\n')
    M['v']=v;M['n']+=[h(n) for n in seen if h(n) not in M['n']];open(D+'me-names.json','w',encoding='utf-8').write(json.dumps(M)+'\n');print('잠가서 덧붙임. 묶음',v)
