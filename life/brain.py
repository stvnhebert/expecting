# The small mind of Expecting: 461,693 numbers that expect the next letter. It is her own. Every night she trains it again, here, with nothing but numpy.
# It began as textgenrnn (Max Woolf, MIT License), trained on titles posted on Reddit. What it is now depends on what she reads and on who visits her.
import json, numpy as np
SHAPES = [('E', (465, 100)), ('K1', (100, 512)), ('R1', (128, 512)), ('B1', (512,)), ('K2', (128, 512)), ('R2', (128, 512)), ('B2', (512,)), ('A', (356,)), ('D', (356, 465)), ('DB', (465,))]
T, N = 40, 128  # she remembers forty letters

def load(path):
    b = np.fromfile(path, '<f2').astype(np.float32); W = {}; o = 0
    for k, s in SHAPES:
        n = int(np.prod(s)); W[k] = b[o:o + n].reshape(s).copy(); o += n
    assert o == b.size, 'not a brain'
    return W

def save(W, path):
    np.concatenate([W[k].ravel() for k, _ in SHAPES]).astype('<f2').tofile(path)

sg = lambda x: 1 / (1 + np.exp(-x))

def lstm(X, K, R, B, keep):
    n = X.shape[0]; h = np.zeros((n, N), X.dtype); c = np.zeros((n, N), X.dtype); H = np.empty((X.shape[1], n, N), X.dtype); mem = []
    for t in range(X.shape[1]):
        z = X[:, t] @ K + h @ R + B; i, f, g, o = sg(z[:, :N]), sg(z[:, N:2 * N]), np.tanh(z[:, 2 * N:3 * N]), sg(z[:, 3 * N:])
        c0, h0 = c, h; c = f * c0 + i * g; tc = np.tanh(c); h = o * tc; H[t] = h
        if keep: mem.append((i, f, g, o, c0, h0, tc))
    return H.transpose(1, 0, 2), mem

def lstm_back(X, dH, mem, K, R):
    n, TT, _ = X.shape; dK = np.zeros_like(K); dR = np.zeros_like(R); dB = np.zeros(4 * N, X.dtype); dX = np.empty_like(X); dh = np.zeros((n, N), X.dtype); dc = np.zeros((n, N), X.dtype)
    for t in range(TT - 1, -1, -1):
        i, f, g, o, c0, h0, tc = mem[t]; d = dh + dH[:, t]; dc = dc + d * o * (1 - tc * tc)
        dz = np.concatenate([dc * g * i * (1 - i), dc * c0 * f * (1 - f), dc * i * (1 - g * g), d * tc * o * (1 - o)], 1)
        dK += X[:, t].T @ dz; dR += h0.T @ dz; dB += dz.sum(0); dX[:, t] = dz @ K.T; dh = dz @ R.T; dc = dc * f
    return dX, dK, dR, dB

def forward(W, ids, keep=False):
    X = W['E'][ids]; a, m1 = lstm(X, W['K1'], W['R1'], W['B1'], keep); b, m2 = lstm(a, W['K2'], W['R2'], W['B2'], keep)
    Q = np.concatenate([X, a, b], 2); l = Q @ W['A']; l -= l.max(1, keepdims=True); w = np.exp(l); w /= w.sum(1, keepdims=True)
    y = np.einsum('nt,ntq->nq', w, Q); s = y @ W['D'] + W['DB']; s -= s.max(1, keepdims=True); p = np.exp(s); p /= p.sum(1, keepdims=True)
    return p, (X, a, b, m1, m2, Q, w, y)

def learn(W, ids, target, weight=None):
    p, (X, a, b, m1, m2, Q, w, y) = forward(W, ids, True); n = len(ids); r = np.arange(n); weight = np.ones(n, p.dtype) if weight is None else weight.astype(p.dtype)
    loss = float((-np.log(p[r, target] + 1e-9) * weight).sum() / weight.sum()); ds = p.copy(); ds[r, target] -= 1; ds *= (weight / weight.sum())[:, None]
    G = {'D': y.T @ ds, 'DB': ds.sum(0)}; dy = ds @ W['D'].T
    dl = w * (np.einsum('ntq,nq->nt', Q, dy) - (y * dy).sum(1)[:, None]); G['A'] = np.einsum('nt,ntq->q', dl, Q)
    dQ = w[:, :, None] * dy[:, None, :] + dl[:, :, None] * W['A']; da = dQ[:, :, 100:228]; db = dQ[:, :, 228:]
    d2, G['K2'], G['R2'], G['B2'] = lstm_back(a, db, m2, W['K2'], W['R2']); d1, G['K1'], G['R1'], G['B1'] = lstm_back(X, da + d2, m1, W['K1'], W['R1'])
    dE = np.zeros_like(W['E']); np.add.at(dE, ids.ravel(), (dQ[:, :, :100] + d1).reshape(-1, 100)); G['E'] = dE
    return loss, G

class Mind:
    def __init__(s, brain, vocab):
        s.W = load(brain) if isinstance(brain, str) else brain; s.vocab = vocab if isinstance(vocab, list) else json.load(open(vocab, encoding='utf-8')); s.ix = {c: i for i, c in enumerate(s.vocab) if c}
    def tokens(s, text): return [s.ix['<s>']] + [s.ix.get(c, 0) for c in text] + [s.ix['<s>']]
    def windows(s, lines):
        I, Y = [], []
        for l in lines:
            t = s.tokens(l)
            for k in range(1, len(t)): v = t[max(0, k - T):k]; I.append([0] * (T - len(v)) + v); Y.append(t[k])
        return np.array(I, np.int32), np.array(Y, np.int32)
    def bits(s, lines): # how surprised she is, on average, by each letter of these lines
        I, Y = s.windows(lines); o = 0.
        for k in range(0, len(I), 512): p, _ = forward(s.W, I[k:k + 512]); o -= np.log2(p[np.arange(len(p)), Y[k:k + 512]] + 1e-9).sum()
        return float(o / len(I))
    def dream(s, n, temp, rng, longest=70): # what she writes when nobody asks
        ids = np.zeros((n, T), np.int32); ids[:, -1] = s.ix['<s>']; out = [''] * n; alive = np.ones(n, bool)
        for _ in range(longest):
            p, _x = forward(s.W, ids); q = np.log(p.astype(np.float64) + 1e-9) / temp; q = np.exp(q - q.max(1, keepdims=True)); q /= q.sum(1, keepdims=True); k = (q.cumsum(1) > rng.random((n, 1))).argmax(1)
            for i in range(n):
                if alive[i]:
                    c = s.vocab[k[i]]
                    if c == '<s>' or not c: alive[i] = False
                    else: out[i] += c
            if not alive.any(): break
            ids = np.concatenate([ids[:, 1:], k[:, None]], 1).astype(np.int32)
        return [o.strip() for o in out]
