# What its small mind expects, letter by letter, in the sentences of self/flesh.txt that it has not felt yet. Eight places in each: the letter that surprised it the most there, and the four directions in which it was leaning. The page makes the slices of the body from this.
#   python3 life/flesh.py      says {sentence: signs}
import json, os, re, sys, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); import brain as B
at = lambda p: os.path.join(HERE, '..', 'self', p); Z = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'; z = lambda x: Z[int(max(0, min(63, round(float(x)))))]
slot = np.array(json.loads(re.search(r'"slot": (\[[^\]]*\])', open(os.path.join(HERE, '..', 'mind.js'), encoding='utf-8').read()).group(1)))
new = [x[2] for x in map(json.loads, open(at('flesh.txt'), encoding='utf-8').read().split('\n')[1:-1]) if len(x) < 5 or not x[4]][:int(sys.argv[1]) if len(sys.argv) > 1 else 160]
me = B.Mind(at('brain.bin'), at('letters.json')); out = {}
for t in new:
    I, Y = me.windows([t]); p, _ = B.forward(me.W, I[:-1]); Y = Y[:-1]; n = len(Y); q = np.zeros((n, 60)); np.add.at(q.T, slot, p.T)
    bits = np.minimum(12, -np.log2(p[np.arange(n), Y] + 1e-9)); H = -(p * np.log2(p + 1e-12)).sum(1); s = ''
    for k in range(8):
        a = k * n // 8; b = max(a + 1, (k + 1) * n // 8); i = a + int(bits[a:b].argmax()); w = np.argsort(-q[i])[:4]
        s += z(H[i] * 8) + z(bits[i] * 5) + z(slot[Y[i]]) + ''.join(z(j) + z(63 * np.sqrt(q[i][j])) for j in w)
    out[t] = s
print(json.dumps(out, ensure_ascii=False))
