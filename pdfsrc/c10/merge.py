import pdfplumber, re, sys

BOILER = re.compile(r'(Padasalai|Trb Tnpsc|Kindly Send|email id|www\.)', re.I)

def merge(name):
    pages=[]
    with pdfplumber.open(name+'.pdf') as pdf:
        for p in pdf.pages:
            w,h=p.width,p.height
            parts=[]
            for box in [(0,0,w/2,h),(w/2,0,w,h)]:
                t=p.crop(box).extract_text() or ''
                lines=[l.rstrip() for l in t.split('\n')]
                lines=[l for l in lines if l.strip() and not BOILER.search(l)]
                parts.append('\n'.join(lines))
            pages.append('\n'.join(parts))
    return '\n'.join(pages)

for n in ['science','social']:
    txt=merge(n)
    open(n+'_merged.txt','w').write(txt)
    print(n, len(txt))
