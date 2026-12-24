# Narração pronta (ElevenLabs) -> SAIDA.wav e SAIDA.json, com o tempo de cada palavra.
# Uso: python3 narra.py ROTEIRO.json PALAVRAS.txt VOZ.mp3 SAIDA   (PALAVRAS: "palavra ini fim|palavra ini fim|...", iguais às falas)
# Depois: node gerar.js ROTEIRO.json --narracao=SAIDA
import json,sys,re,subprocess
rot,w,mp3,sai=sys.argv[1:]
r=json.load(open(rot)); W=[]
for x in open(w).read().strip().split('|'):
    p,a,b=x.rsplit(' ',2); W.append((p,float(a),float(b)))
dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',mp3]))
lim=lambda s:re.sub(r'\W','',s.replace('*','')).lower()
i=0;ini=[]
for c in r['cenas']:
    t=c['fala'].split(); c['_w']=[]
    for p in t:
        assert lim(p)==lim(W[i][0]),(p,W[i]); c['_w'].append((p,W[i][1],W[i][2])); i+=1
assert i==len(W)
leg=[]
C=r['cenas']
for n,c in enumerate(C):
    c['inicio']=0 if n==0 else C[n]['_w'][0][1]; c['fimFala']=c['_w'][-1][2]
for n,c in enumerate(C): c['fim']=C[n+1]['inicio'] if n+1<len(C) else round(dur+.25,3)
d=False
for c in C:
    g=[]
    for p,a,b in c['_w']:
        dest=d or '*' in p
        if p.count('*')==1: d=not d
        s=p.replace('*',''); u=g[-1] if g else None
        if u and not re.search(r'[.,!?:"]$',u['s']) and (len(u['s'])<=3 or len(s)<=2) and len(u['s']+s)<=11 and ' ' not in u['s']: u['s']+=' '+s;u['b']=b;u['d']=u['d'] or dest
        else: g.append(dict(a=a,b=b,s=s,d=dest))
    for k,x in enumerate(g):
        x['b']=g[k+1]['a'] if k+1<len(g) else c['fim']
        x['s']=re.sub(r'[.,:"]+$','',re.sub(r'^"','',x['s'])).upper()
    leg+=g; del c['_w']
r['legendas']=leg
json.dump(r,open(sai+'.json','w'),ensure_ascii=False,indent=1)
subprocess.run(['ffmpeg','-v','error','-y','-i',mp3,'-af','apad=pad_dur=0.25','-ar','44100','-ac','1',sai+'.wav'],check=True)
print(sai,dur,[c['inicio'] for c in C])
