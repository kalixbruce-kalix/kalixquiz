import re, json

raw = open('/workspace/pdfsrc/cols.txt', encoding='utf-8').read()

NOISE = [
    'www.Padasalai.Net', 'www.TrbTnpsc.com', 'SARASWATHI MHSS-ATTUR',
    'Kindly send me your answer key', '12 COMPUTER SCIENCE', 'TH',
]
lines = []
for ln in raw.split('\n'):
    s = ln.strip()
    if not s:
        continue
    if any(n in s for n in NOISE):
        continue
    # watermark fragments: very short tokens
    if len(s) <= 4 and not re.match(r'^\(?[A-D]\)?$', s):
        continue
    lines.append(s)

text = ' '.join(lines)
text = re.sub(r'\s+', ' ', text)

# split into chapters
parts = re.split(r'CHAPTER\s+(\d+)', text)
chapters = {}
for i in range(1, len(parts), 2):
    chapters[int(parts[i])] = parts[i + 1]

def clean_opt(s):
    s = s.strip()
    s = re.sub(r'^[)\s]+', '', s)
    return s.strip()

out = []
problems = []
for ch in sorted(chapters):
    body = chapters[ch]
    # cut trailing junk
    body = re.sub(r'\s*Pa\s*$', '', body)
    # find question starts: number followed by dot
    # split on " N. " boundaries
    idxs = [(m.start(), int(m.group(1))) for m in re.finditer(r'(?<![\d(])(\d{1,2})\.\s', body)]
    # keep only increasing sequence starting at 1
    seq = []
    expect = 1
    for pos, num in idxs:
        if num == expect:
            seq.append((pos, num))
            expect += 1
    for k, (pos, num) in enumerate(seq):
        end = seq[k + 1][0] if k + 1 < len(seq) else len(body)
        chunk = body[pos:end]
        chunk = re.sub(r'^\d{1,2}\.\s*', '', chunk).strip()
        # options
        m = re.search(r'\(A\)', chunk)
        if not m:
            problems.append((ch, num, 'no options', chunk[:120]))
            continue
        qtext = chunk[:m.start()].strip()
        optpart = chunk[m.start():]
        # split options on (A) (B) (C) (D)
        marks = list(re.finditer(r'\(([A-D])\)', optpart))
        opts = []
        for j, mm in enumerate(marks):
            s = mm.end()
            e = marks[j + 1].start() if j + 1 < len(marks) else len(optpart)
            opts.append(clean_opt(optpart[s:e]))
        if len(opts) != 4:
            problems.append((ch, num, f'{len(opts)} opts', optpart[:160]))
            continue
        out.append({'c': ch, 'n': num, 'q': qtext, 'o': opts})

print('parsed', len(out))
from collections import Counter
print(Counter(o['c'] for o in out))
for p in problems:
    print('PROBLEM', p)
json.dump(out, open('/workspace/pdfsrc/parsed.json', 'w'), indent=1)
