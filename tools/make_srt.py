#!/usr/bin/env python3
"""Build an approximate SRT from voice WAV + voiceover text (pause-snapped DP alignment). Offline: numpy only."""
import wave, re, sys, json, numpy as np
WAV, TXT, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
w = wave.open(WAV); sr = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
hop = int(sr * 0.01); n = len(x) // hop
rms = np.sqrt((x[:n*hop].reshape(n, hop) ** 2).mean(1))
thr = max(0.004, np.percentile(rms, 95) * 0.04)
sil = rms < thr
dur = len(x) / sr
# pauses >= 0.22s  -> (start, end)
pauses = []; i = 0
while i < n:
    if sil[i]:
        j = i
        while j < n and sil[j]: j += 1
        if (j - i) * 0.01 >= 0.22: pauses.append((i * 0.01, j * 0.01))
        i = j
    else: i += 1
# speech start / end
nz = np.where(~sil)[0]; t0, t1 = nz[0] * 0.01, (nz[-1] + 1) * 0.01
text = open(TXT, encoding='utf-8').read().strip()
# sentence split (keep quotes attached: split only on terminator followed by space and NOT inside quotes)
sents = []; buf = ''; inq = False
for ch in text:
    buf += ch
    if ch == '“': inq = True
    elif ch == '”': inq = False
    if not inq and ch in '।?!…\n':
        if ch == '\n':
            if buf.strip(): sents.append(buf.strip())
            buf = ''
        elif buf.strip(): pass
    # sentence end after terminator when next char is whitespace handled below
out = []; cur = ''; inq = False; chars = list(text)
for k, ch in enumerate(chars):
    cur += ch
    if ch == '“': inq = True
    if ch == '”': inq = False
    nxt = chars[k+1] if k + 1 < len(chars) else ' '
    if not inq and ch in '।?!…' and (nxt.isspace() or nxt in '”'):
        if nxt == '”': continue
        out.append(cur.strip()); cur = ''
    elif ch == '”' and not inq and cur.strip().endswith(('।”', '?”', '!”', '…”', ',”')) and nxt.isspace():
        out.append(cur.strip()); cur = ''
    elif ch == '\n':
        if cur.strip(): out.append(cur.strip())
        cur = ''
if cur.strip(): out.append(cur.strip())
sents = [s for s in out if s]
def norm(s): return max(1, len(re.sub(r'\s', '', s)))
def split_sents(par):
    out = []; cur = ''; inq = False; ch_ = list(par)
    for k, ch in enumerate(ch_):
        cur += ch
        if ch == '“': inq = True
        if ch == '”': inq = False
        nxt = ch_[k+1] if k + 1 < len(ch_) else ' '
        if not inq and ch in '।?!…' and nxt.isspace(): out.append(cur.strip()); cur = ''
        elif ch == '”' and not inq and cur.strip()[-2:-1] in '।?!…,' and nxt.isspace(): out.append(cur.strip()); cur = ''
    if cur.strip(): out.append(cur.strip())
    return [s for s in out if s]
paras = [p_.strip() for p_ in re.split(r'\n\s*\n', text) if p_.strip()]
cv = np.concatenate([[0], np.cumsum(~sil) * 0.01])
vt = lambda t: cv[min(len(cv) - 1, int(t / 0.01))]
def align(units_len, cands, plen_, tstart, tend, rate_loc=None, wp=1.2):
    """monotone DP: assign each unit an end boundary among cands (last unit ends at tend). voiced-time log cost."""
    U = len(units_len); C = len(cands) + 1
    cs = list(cands) + [tend]; pl = list(plen_) + [1.0]
    cvc = np.array([vt(c) for c in cs]); cv0 = vt(tstart)
    tv = cvc[-1] - cv0; base = tv / sum(units_len)
    rates = np.full(U, base) if rate_loc is None else rate_loc
    INF = 1e18; dp = np.full((U, C), INF); bp = np.zeros((U, C), int)
    def cost(u, pa, c):
        d = cvc[c] - (cv0 if pa < 0 else cvc[pa]); e = units_len[u] * rates[u]
        return 2.5 * np.log((d + 0.3) / (e + 0.3)) ** 2 - wp * min(pl[c], 1.5)
    for c in range(C): dp[0, c] = cost(0, -1, c)
    for u in range(1, U):
        m = INF; mi = -1; arg = np.full(C, -1); mm = np.full(C, INF)
        for c in range(C):
            if dp[u-1, c] < m: m, mi = dp[u-1, c], c
            arg[c] = mi; mm[c] = m
        for c in range(1, C):
            pj = arg[c-1]
            if pj < 0 or mm[c-1] >= INF: continue
            dp[u, c] = mm[c-1] + cost(u, pj, c); bp[u, c] = pj
    c = C - 1; ends = [0] * U; ends[-1] = c
    for u in range(U - 1, 0, -1):
        c = bp[u, c]; ends[u - 1] = c
    return [cs[c] for c in ends]
sents = [s for par in paras for s in split_sents(par)]
SL = [norm(s) for s in sents]
cands = [((a + b) / 2, b - a) for a, b in pauses if t0 < a < t1 - 0.3]
W = float(sys.argv[4]) if len(sys.argv) > 4 else 2.2
ends = align(SL, [c for c, _ in cands], [d for _, d in cands], t0, t1, wp=W)
for it in range(2):
    prev = t0; loc = []
    for s in range(len(sents)):
        loc.append((vt(ends[s]) - vt(prev)) / SL[s]); prev = ends[s]
    loc = np.array(loc); k = 10
    sm = np.array([np.median(loc[max(0, i-k):i+k+1]) for i in range(len(loc))])
    base = (vt(t1) - vt(t0)) / sum(SL)
    ends = align(SL, [c for c, _ in cands], [d for _, d in cands], t0, t1, rate_loc=0.5 * sm + 0.5 * base, wp=W)
bounds = [t0] + ends
S = len(sents)
# trim: cue start = boundary + small lead (speech resumes after pause end)
def fmt(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'
# pause-edge refinement: end = start of silence near boundary, start = end of silence
def edges(b):
    for a, e in pauses:
        if a - 0.01 <= b <= e + 0.01: return a, e
    return b, b
cues = []
for s, sent in enumerate(sents):
    a = bounds[s]; b = bounds[s + 1]
    st = edges(a)[1] if s else t0
    en = edges(b)[0] if s < S - 1 else t1
    if en <= st: en = st + 0.3
    # split quote / narrator parts proportionally by chars
    parts = [p for p in re.split(r'(“[^”]*”)', sent) if p.strip()]
    tot = sum(len(re.sub(r'\s', '', p)) for p in parts); acc = 0
    for p in parts:
        l = len(re.sub(r'\s', '', p)); ps = st + (en - st) * acc / tot; acc += l; pe = st + (en - st) * acc / tot
        cues.append({'start': ps, 'end': pe, 'text': p.strip(), 'quote': p.strip().startswith('“')})
json.dump(cues, open(OUT.replace('.srt', '.cues.json'), 'w'), ensure_ascii=False, indent=1)
with open(OUT, 'w', encoding='utf-8') as f:
    for i, c in enumerate(cues, 1):
        f.write(f"{i}\n{fmt(c['start'])} --> {fmt(c['end'])}\n{c['text']}\n\n")
print('sentences', S, 'cues', len(cues), 'pauses', len(pauses), 'speech', round(t0, 2), round(t1, 2), 'dur', round(dur, 2))
