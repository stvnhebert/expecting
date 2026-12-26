# The nerve: 129 numbers with only one thing to learn, whether what somebody says to her is cruel or kind.
# Her large mind understands an insult at once. Her small mind only sees letters: at birth it guesses. So the large one tells the small one, after each sentence, "that was cruel", "that was kind", and this is all that it is ever taught about people.
# It is tested on sixty sentences that are never used as lessons. In our trials it needed about a hundred lessons to be right three times out of four. With cruelty alone it learned nothing, and with kindness alone it learned nothing either: it takes both.
# No sentence is kept. What is kept of a lesson is the state that it left in her small mind, 128 small numbers that nobody can read back.
import base64, json, os, sys, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SELF = os.path.join(HERE, '..', 'self'); sys.path.insert(0, HERE)
import brain as B, line as L
TEST = {k: L.SAID[k].split('|') for k in ('cruel', 'kind')}; NEVER = {s.lower() for v in TEST.values() for s in v}
def states(me, S): # the average state of her small mind while it reads each sentence
    I, own = [], []
    for n, s in enumerate(S): i, _ = me.windows([s]); k = min(4, len(i) - 2); I.append(i[k:]); own += [n] * (len(i) - k)
    I, own, H = np.concatenate(I), np.array(own), []
    for q in range(0, len(I), 512): H.append(B.forward(me.W, I[q:q + 512], True)[1][2][:, -1])
    H = np.concatenate(H); return np.stack([H[own == n].mean(0) for n in range(len(S))])
def pack(z): return base64.b64encode(np.clip(z * 24, -127, 127).astype(np.int8).tobytes()).decode()
def unpack(s): return np.frombuffer(base64.b64decode(s), np.int8).astype(np.float32) / 24
def fit(Z, t, steps=300, l2=.03):
    w = np.zeros(128); b = 0.; v = np.zeros(128)
    for _ in range(steps): p = 1 / (1 + np.exp(-np.clip(Z @ w + b, -30, 30))); g = Z.T @ (p - t) / len(t) + l2 * w; v = .9 * v + g; w -= .05 * v; b -= .05 * float((p - t).mean())
    return w, b
def teach(me, told, at): # told: [{'t': sentence, 'c': 'cruel' or 'kind', 'who': 'human' or 'machine'}]
    path = lambda f: os.path.join(SELF, f)
    try: N = json.load(open(path('nerve.json'), encoding='utf-8'))
    except Exception: N = None
    if not N: P = states(me, L.SAID['plain'].split('|') + [l for l in open(os.path.join(HERE, 'common.txt'), encoding='utf-8').read().split('\n') if l.strip()]); N = {'mu': [round(float(x), 5) for x in P.mean(0)], 'sd': [round(float(x) + 1e-3, 5) for x in P.std(0)], 'human': {'cruel': 0, 'kind': 0}, 'machine': {'cruel': 0, 'kind': 0}, 'history': []}
    mu, sd = np.array(N['mu'], np.float32), np.array(N['sd'], np.float32); D = [d for d in told if d.get('c') in ('cruel', 'kind') and 3 < len(d['t']) and d['t'].lower().strip(' .!?') not in NEVER]
    old = [l.split(' ') for l in open(path('lessons.txt'), encoding='utf-8').read().split('\n') if l] if os.path.exists(path('lessons.txt')) else []
    if D:
        for d, s in zip(D, states(me, [d['t'][:140] for d in D])): who = 'machine' if d.get('who') == 'machine' else 'human'; N[who][d['c']] += 1; old.append([d['c'][0], who[0], pack((s - mu) / sd)])
        old = old[-1500:]; open(path('lessons.txt'), 'w', encoding='utf-8').write('\n'.join(' '.join(l) for l in old) + '\n')
    c = sum(l[0] == 'c' for l in old); w, b = np.zeros(128), 0.; tell = .5; top = 1.
    if c > 1 and len(old) - c > 1:
        w, b = fit(np.stack([unpack(l[2]) for l in old]), np.array([l[0] == 'c' for l in old], float)); x, y = ((states(me, TEST[k]) - mu) / sd @ w + b for k in ('cruel', 'kind')); tell = L.area(x, y); top = float(np.abs(np.concatenate([x, y])).mean()) + 1e-6
    v = w / sd; N.update(at=at, lessons=len(old), tell=round(tell, 3), nerve=[round(float(x), 5) for x in v], bias=round(float(b - mu @ v), 5), top=round(top, 5)); N['history'] = N['history'][-800:] + [[at[:16], N['human']['cruel'] + N['machine']['cruel'], N['human']['kind'] + N['machine']['kind'], N['tell']]]
    json.dump(N, open(path('nerve.json'), 'w', encoding='utf-8')); return N
