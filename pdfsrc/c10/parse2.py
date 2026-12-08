import re, json, sys
from collections import Counter

JUNK=re.compile(r'(Namma Kalvi|nammakalvi|Intelligence plus|our virtues|Don\u2019t let|yesterday take|today\.|Book back evaluation|^Page \d+$|SRI JAYAM|MATRIC|^Science$|^Study$|^Material$)',re.I)
LESSON=re.compile(r'^\s*Lesson\s*-?\s*(\d+)\s*$',re.I)
CHOOSE=re.compile(r'^\s*I\s*[.)]?\s*Choose the (correct|best)',re.I)
STOP=re.compile(r'^\s*(II|III|IV|V|VI|VII|VIII)\s*[.)]?\s*(Fill|Match|Answer|State|True|Identify|Assertion|Choose|Expand|Find)',re.I)
QSTART=re.compile(r'^\s*(\d{1,3})\s*[).]\s*(.*)$')
# option marker: a) a. (a) a )  — must be at start or after 2+ spaces
OPTSPLIT=re.compile(r'(?:^|\s{2,})\(?([a-d])\)?\s*[).]\s*')

def split_opts(text):
    """Return (leading_text, [opts]) splitting inline a) b) c) d)."""
    marks=[(m.start(), m.group(1), m.end()) for m in OPTSPLIT.finditer(text)]
    if not marks: return text, []
    lead=text[:marks[0][0]].strip()
    opts=[]
    for i,(s,letter,e) in enumerate(marks):
        end=marks[i+1][0] if i+1<len(marks) else len(text)
        opts.append(text[e:end].strip())
    return lead, opts

def parse(path):
    lines=[l.rstrip() for l in open(path).read().split('\n')]
    lines=[l for l in lines if l.strip() and not JUNK.search(l.strip())]
    out=[];lesson=None;inchoose=False;cur=None
    def flush():
        nonlocal cur
        if cur: out.append(cur); cur=None
    for ln in lines:
        s=ln.strip()
        m=LESSON.match(s)
        if m: flush(); lesson=int(m.group(1)); inchoose=False; continue
        if CHOOSE.match(s): flush(); inchoose=True; continue
        if STOP.match(s): flush(); inchoose=False; continue
        if not inchoose: continue
        m=QSTART.match(s)
        if m:
            flush()
            cur={'lesson':lesson,'no':int(m.group(1)),'q':'','opts':[]}
            lead,opts=split_opts(m.group(2))
            cur['q']=lead; cur['opts']=opts
            continue
        if cur is None: continue
        lead,opts=split_opts(s)
        if opts:
            if lead and not cur['opts']: cur['q']+=' '+lead
            elif lead and cur['opts']: cur['opts'][-1]+=' '+lead
            cur['opts'].extend(opts)
        else:
            if cur['opts']: cur['opts'][-1]+=' '+s
            else: cur['q']+=' '+s
    flush()
    return out

qs=parse('sci_bb_eval.txt')
good=[q for q in qs if len(q['opts'])==4 and q['q']]
print('parsed',len(qs),'4opts',len(good))
print(sorted(Counter(q['lesson'] for q in good).items()))
json.dump(good,open('sci_parsed.json','w'),indent=1)
for q in good[:6]: print(q)
