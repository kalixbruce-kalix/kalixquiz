import re, json
JUNK=re.compile(r'(Namma Kalvi|nammakalvi|Intelligence plus|our virtues|Don\u2019t let|yesterday take|today\.|Study|Material|Book back evaluation|^Science$|^Page \d+$|SRI JAYAM|MATRIC)',re.I)
LESSON=re.compile(r'^\s*Lesson\s*-?\s*(\d+)\s*$',re.I)
CHOOSE=re.compile(r'^\s*I\s*[.)]?\s*Choose the correct',re.I)
STOP=re.compile(r'^\s*(II|III|IV|V|VI|VII|VIII)\s*[.)]?\s*(Fill|Match|Answer|State|True|Identify|Assertion|Choose)',re.I)
QSTART=re.compile(r'^\s*(\d{1,3})\s*[).]\s*(.*)$')
OPT=re.compile(r'^\s*([a-d])\s*[).]\s*(.*)$')

lines=[l.rstrip() for l in open('sci_bb_eval.txt').read().split('\n')]
lines=[l for l in lines if l.strip() and not JUNK.search(l.strip())]
out=[];lesson=None;inchoose=False;cur=None
for ln in lines:
    s=ln.strip()
    m=LESSON.match(s)
    if m: lesson=int(m.group(1)); inchoose=False; cur=None; continue
    if CHOOSE.match(s): inchoose=True; cur=None; continue
    if STOP.match(s): inchoose=False; cur=None; continue
    if not inchoose: continue
    m=QSTART.match(s)
    if m:
        if cur: out.append(cur)
        cur={'lesson':lesson,'no':int(m.group(1)),'q':m.group(2).strip(),'opts':[]}
        continue
    if cur is None: continue
    m=OPT.match(s)
    if m:
        cur['opts'].append(m.group(2).strip()); continue
    if cur['opts']: cur['opts'][-1]+=' '+s
    else: cur['q']+=' '+s
if cur: out.append(cur)
good=[q for q in out if len(q['opts'])==4]
print('parsed',len(out),'4opts',len(good))
from collections import Counter
print(sorted(Counter(q['lesson'] for q in good).items()))
json.dump(good,open('sci_parsed.json','w'),indent=1)
