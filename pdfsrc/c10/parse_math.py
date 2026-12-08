import re,html,json,glob,os
# map article id -> unit number from the index
UNIT={}
for f in glob.glob('mathhtml/*.html'):
    h=open(f,encoding='utf-8',errors='ignore').read()
    m=re.search(r'10th Mathematics\s*:\s*UNIT\s*(\d+)', h)
    if m: UNIT[int(os.path.basename(f).split('.')[0])]=int(m.group(1))
print('units mapped',len(UNIT))

def lines_of(path):
    h=open(path,encoding='utf-8',errors='ignore').read()
    b=h.find('<body'); h=h[b:]
    i=h.find('top-h2')
    seg=h[i:]
    j=seg.find('Prev Page')
    if j>0: seg=seg[:j]
    seg=re.sub(r'<span[^>]*font-weight:\s*700[^>]*>','\x01',seg)
    seg=re.sub(r'<b[^>]*>','\x01',seg)
    seg=re.sub(r'</span>|</b>','\x02',seg)
    seg=re.sub(r'<br\s*/?>','\n',seg)
    seg=re.sub(r'</p>|</div>|</li>','\n',seg)
    seg=re.sub(r'<[^>]+>','',seg)
    seg=html.unescape(seg).replace('\xa0',' ')
    out=[]
    for l in seg.split('\n'):
        l=re.sub(r'[ \t]+',' ',l).strip()
        if not l: continue
        bold='\x01' in l
        clean=re.sub(r'[\x01\x02]','',l).strip()
        if clean: out.append((clean,bold))
    return out

QRE=re.compile(r'^(\d{1,3})\.\s*(.+)$')
ORE=re.compile(r'^\(([1-4])\)\s*(.*)$')

def parse(path):
    out=[];cur=None;stop=False
    for clean,bold in lines_of(path):
        if clean.startswith('Solution') or clean.startswith('Prev Page'): break
        mq=QRE.match(clean)
        if mq and len(mq.group(2))>1:
            if cur: out.append(cur)
            cur={'q':mq.group(2).strip(),'opts':[],'bold':[]}
            continue
        mo=ORE.match(clean)
        if mo and cur is not None and len(cur['opts'])<4:
            cur['opts'].append(mo.group(2).strip())
            if bold: cur['bold'].append(len(cur['opts'])-1)
            continue
        if cur is None: continue
        if cur['opts']:
            cur['opts'][-1]=(cur['opts'][-1]+' '+clean).strip()
            if bold and (len(cur['opts'])-1) not in cur['bold']:
                cur['bold'].append(len(cur['opts'])-1)
        else:
            cur['q']=(cur['q']+' '+clean).strip()
    if cur: out.append(cur)
    return out

allq={}
for f in sorted(glob.glob('mathhtml/*.html')):
    aid=int(os.path.basename(f).split('.')[0])
    u=UNIT.get(aid)
    qs=parse(f)
    good=[q for q in qs if len(q['opts'])==4 and len(q['bold'])==1 and len(q['q'])>3]
    allq.setdefault(u,[]).extend([{'q':q['q'],'opts':q['opts'],'a':q['bold'][0]} for q in good])
    print('unit',u,'raw',len(qs),'good',len(good))
json.dump(allq,open('math_parsed.json','w'),indent=1)
print('TOTAL',sum(len(v) for v in allq.values()))
