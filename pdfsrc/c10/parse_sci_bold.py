import re,html,json,glob,os

CH={39570:1,39594:2,39603:3,39619:4,39627:5,39638:6,39650:7,39665:8,39677:9,39689:10,39701:11,39715:12,39720:13,39741:14,39751:15,39756:16,39773:17,39783:18,39793:19,39805:20,39820:21,39834:22,39838:23}

def body(h):
    # isolate the article content between the first question and 'II. Fill'
    i=h.find("I. Choose the correct answer", 19000)
    if i<0: i=0
    j=h.find("II. Fill in the blanks", i+50)
    if j<0: j=len(h)
    return h[i:j]

def to_lines(seg):
    # mark bold spans
    seg=re.sub(r'<span[^>]*font-weight:\s*700[^>]*>', '\x01', seg)
    seg=re.sub(r'<b[^>]*>', '\x01', seg)
    seg=re.sub(r'<strong[^>]*>', '\x01', seg)
    seg=re.sub(r'</span>|</b>|</strong>', '\x02', seg)
    seg=re.sub(r'<br\s*/?>', '\n', seg)
    seg=re.sub(r'</p>|</div>|</li>', '\n', seg)
    seg=re.sub(r'<[^>]+>', '', seg)
    seg=html.unescape(seg)
    seg=seg.replace('\xa0',' ')
    lines=[]
    for l in seg.split('\n'):
        l=re.sub(r'[ \t]+',' ',l).strip()
        if l: lines.append(l)
    return lines

QRE=re.compile(r'^(\d{1,3})\s*[).]\s*(.*)$')
ORE=re.compile(r'^([a-d])\s*[).]\s*(.*)$')

def parse(path):
    h=open(path,encoding='utf-8',errors='ignore').read()
    lines=to_lines(body(h))
    out=[];cur=None
    for l in lines:
        mq=QRE.match(l)
        if mq and len(mq.group(2))>2:
            if cur: out.append(cur)
            cur={'q':mq.group(2).strip(),'opts':[],'bold':[]}
            continue
        mo=ORE.match(l)
        if mo and cur is not None and len(cur['opts'])<4:
            txt=mo.group(2).strip()
            cur['opts'].append(txt)
            if '\x01' in txt: cur['bold'].append(len(cur['opts'])-1)
            continue
        if cur is None: continue
        if cur['opts']:
            cur['opts'][-1]=(cur['opts'][-1]+' '+l).strip()
            if '\x01' in l and (len(cur['opts'])-1) not in cur['bold']:
                cur['bold'].append(len(cur['opts'])-1)
        else:
            cur['q']=(cur['q']+' '+l).strip()
    if cur: out.append(cur)
    # clean markers
    for q in out:
        q['q']=re.sub(r'[\x01\x02]','',q['q']).strip()
        q['opts']=[re.sub(r'[\x01\x02]','',o).strip() for o in q['opts']]
    return out

allq={}
for f in sorted(glob.glob('scihtml/*.html')):
    cid=int(os.path.basename(f).split('.')[0])
    qs=parse(f)
    good=[q for q in qs if len(q['opts'])==4 and len(q['bold'])==1 and q['q']]
    allq[CH[cid]]={'questions':[{'q':q['q'],'opts':q['opts'],'a':q['bold'][0]} for q in good],'raw':len(qs)}
    print('ch',CH[cid],'raw',len(qs),'good',len(good))
json.dump(allq,open('sci_bold.json','w'),indent=1)
print('TOTAL',sum(len(v['questions']) for v in allq.values()))
