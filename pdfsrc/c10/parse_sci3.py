import re,html,json,glob,os
CH={39570:1,39594:2,39603:3,39619:4,39627:5,39638:6,39650:7,39665:8,39677:9,39689:10,39701:11,39715:12,39720:13,39741:14,39751:15,39756:16,39773:17,39783:18,39793:19,39805:20,39820:21,39834:22,39838:23}

def sections(path):
    h=open(path,encoding='utf-8',errors='ignore').read()
    b=h.find('<body')
    if b>0: h=h[b:]
    # split on h3 headings
    parts=re.split(r'<h3[^>]*>(.*?)</h3>', h, flags=re.S|re.I)
    out=[]
    for k in range(1,len(parts),2):
        head=re.sub(r'<[^>]+>','',parts[k])
        head=html.unescape(head).replace('\xa0',' ')
        head=re.sub(r'\s+',' ',head).strip()
        out.append((head, parts[k+1] if k+1<len(parts) else ''))
    return out

def to_lines(seg):
    seg=re.sub(r'<span[^>]*font-weight:\s*700[^>]*>', '\x01', seg)
    seg=re.sub(r'<b[^>]*>', '\x01', seg)
    seg=re.sub(r'<strong[^>]*>', '\x01', seg)
    seg=re.sub(r'</span>|</b>|</strong>', '\x02', seg)
    seg=re.sub(r'<br\s*/?>', '\n', seg)
    seg=re.sub(r'</p>|</div>|</li>|</tr>', '\n', seg)
    seg=re.sub(r'<[^>]+>', '', seg)
    seg=html.unescape(seg).replace('\xa0',' ')
    out=[]
    for l in seg.split('\n'):
        l=re.sub(r'[ \t]+',' ',l).strip()
        if not l: continue
        bold='\x01' in l
        clean=re.sub(r'[\x01\x02]','',l).strip()
        if clean: out.append((clean,bold))
    return out

QRE=re.compile(r'^(\d{1,3})\s*[).]\s*(.+)$')
ORE=re.compile(r'^\(?([a-d])\)?\s*[).]\s*(.*)$')

def parse(path):
    secs=sections(path)
    target=None
    for head,body in secs:
        if re.search(r'Choose the (correct|best) answer', head, re.I):
            target=body; break
    if target is None: return []
    out=[];cur=None
    for clean,bold in to_lines(target):
        mq=QRE.match(clean)
        if mq and len(mq.group(2))>2:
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
for f in sorted(glob.glob('scihtml/*.html')):
    cid=int(os.path.basename(f).split('.')[0])
    qs=parse(f)
    good=[q for q in qs if len(q['opts'])==4 and len(q['bold'])==1 and len(q['q'])>3]
    allq[CH[cid]]={'questions':[{'q':q['q'],'opts':q['opts'],'a':q['bold'][0]} for q in good],'raw':len(qs)}
    print('ch',CH[cid],'raw',len(qs),'good',len(good))
json.dump(allq,open('sci_bold.json','w'),indent=1)
print('TOTAL',sum(len(v['questions']) for v in allq.values()))
