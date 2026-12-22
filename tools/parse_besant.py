# Reads Wikisource's transcription of Besant's 4th edition (1922), one API response per discourse in
# <dir>/besant/d1.json ... d18.json, and writes <dir>/besant.json. Usage: python3 tools/parse_besant.py <dir>/
import json,re,sys
from html.parser import HTMLParser
S=sys.argv[1]
VOID={'link','br','img','hr','meta','input'}
class P(HTMLParser):
    def __init__(s): super().__init__();s.st=[];s.out=[];s.buf=None;s.skip=0
    def handle_starttag(s,t,a):
        a=dict(a);c=a.get('class','') or ''
        if t in VOID:
            return
        sk = t=='style' or 'reference' in c.split() or 'ws-pagenum' in c or 'pagenum' in c.split() or 'reflist' in c or 'references' in c
        s.st.append((t,sk,'sa' if a.get('lang')=='sa' else None,'wst-center' in c))
        if sk:s.skip+=1
        if t in('p','div','dd','li'): s.flush()
    def flush(s):
        if s.buf and s.buf.strip():
            s.out.append((s.bsa,s.bc,re.sub(r'\s+',' ',s.buf).strip()))
        s.buf=''
        s.bsa=any(x[2] for x in s.st);s.bc=any(x[3] for x in s.st)
    def handle_endtag(s,t):
        if t in VOID:return
        if t in('p','div','dd','li'): s.flush()
        while s.st:
            x=s.st.pop()
            if x[1]:s.skip-=1
            if x[0]==t:break
    def handle_data(s,d):
        if s.skip:return
        if s.buf is None:s.flush()
        s.buf+=d
dv=str.maketrans('०१२३४५६७८९','0123456789')
res={};log=[]
for ch in range(1,19):
    last=None
    t=json.load(open(S+f'besant/d{ch}.json'))['parse']['text'];t=t[t.find('prp-pages-output'):]
    p=P();p.feed('<div class="'+t);p.flush()
    open(S+f'besant/d{ch}.txt','w').write('\n'.join(map(str,p.out)))
    sa=[];sasp=None;ensp=None;en='';cur=None
    for issa,cen,x in p.out:
        if 'Thus in the glorious' in x: break
        if issa:
            if cen or 'उवाच' in x and '॥' not in x and len(x)<40: 
                if sa: sa.append('@'+x.strip(' ।'))
                else: sasp=x.strip(' ।')
                continue
            m=re.search(r'॥\s*([०-९]+)\s*॥?\s*$',x)
            sa.append(re.sub(r'\s*॥\s*[०-९]+\s*॥?\s*$',' ॥',x))
            if m:
                n=int(m[1].translate(dv));k=(ch,n);res.setdefault(k,{})
                if 'lines' in res[k]:log.append(('dupSA',k))
                res[k].update(lines=sa,ssp=sasp);sa=[];sasp=None;last=k
        else:
            if cen:
                if re.search(r'said|spake',x,re.I) or x.endswith(':'): ensp=x.strip(' :.—')
                elif 'DISCOURSE' not in x: log.append(('center',ch,x[:80]))
                continue
            if 'कृपया' in x and ch==1: sa.append(x[:x.index('।')+1]); x=x[x.index('।')+1:]; pend=x; en1=x; res.setdefault((1,28),{})['en']=x.strip(); continue
            if not last: log.append(('noverse',ch,x[:80])); continue
            nums=re.findall(r'\(?(\d+)\)?\s*$',x)
            if nums and int(nums[0])!=last[1]: log.append(('num',last,nums))
            x=re.sub(r'\s*\(?\s*\d+\s*\)?\s*$','',x)
            r=res[last]; r['en']=(r.get('en','')+' '+x).strip()
            if ensp:
                if r.get('en')!=x: r['en']=r['en'][:-len(x)].strip()+' @'+ensp+'@ '+x
                else: r['esp']=ensp
                ensp=None
    if en.strip():log.append(('tailEN',ch,en[:200]))
    if sa:log.append(('tailSA',ch,sa))
json.dump({f'{a}.{b}':v for (a,b),v in sorted(res.items())},open(S+'besant.json','w'),ensure_ascii=False,indent=1)
from collections import Counter
print(sorted(Counter(a for a,b in res).items()),len(res))
print('noSA',[k for k in res if 'lines' not in res[k]]);print('noEN',[k for k in res if not res[k].get('en')])
print(*log,sep='\n')
print('lines',Counter(len(v.get('lines',[])) for v in res.values()))
