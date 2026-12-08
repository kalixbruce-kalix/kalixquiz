import re, json, sys

JUNK = re.compile(r'(PACM|Prepared by|choose, Fill|QUARTERLY|HALF YEARLY|ANNUAL|PORTION|BOOK BACK|BATCH|MARK \u2013|^www\.|Kindly)', re.I)
UNIT = re.compile(r'^(?:UNIT|Unit)\s*(\d+)\s*$')
CHOOSE = re.compile(r'^I\s*[.)]?\s*Choose', re.I)
STOP = re.compile(r'^(II|III|IV|V)\s*[.)]?\s*(Fill|State|Match|True|Identify|Answer)', re.I)
QSTART = re.compile(r'^(\d{1,3})\s*[).]\s*(.*)$')
OPT = re.compile(r'^([a-d])\s*[).]\s*(.*)$')

def parse(path):
    lines=[l.strip() for l in open(path).read().split('\n')]
    lines=[l for l in lines if l and not JUNK.search(l)]
    out=[]; unit=None; inchoose=False; cur=None
    for ln in lines:
        m=UNIT.match(ln)
        if m: unit=int(m.group(1)); inchoose=False; cur=None; continue
        if CHOOSE.match(ln): inchoose=True; cur=None; continue
        if STOP.match(ln): inchoose=False; cur=None; continue
        if not inchoose: continue
        m=QSTART.match(ln)
        if m:
            if cur: out.append(cur)
            cur={'unit':unit,'no':int(m.group(1)),'q':m.group(2).strip(),'opts':[]}
            continue
        if cur is None: continue
        m=OPT.match(ln)
        if m:
            cur['opts'].append(m.group(2).strip()); continue
        # continuation: append to last option if we have options, else question
        if cur['opts']:
            cur['opts'][-1] += ' ' + ln
        else:
            cur['q'] += ' ' + ln
    if cur: out.append(cur)
    return out

for n in ['science','social']:
    qs=parse(n+'_merged.txt')
    good=[q for q in qs if len(q['opts'])==4]
    print(n, 'parsed', len(qs), 'with4opts', len(good))
    json.dump(qs, open(n+'_raw.json','w'), indent=1)
