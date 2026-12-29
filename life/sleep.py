# When she has listened to people, she takes a nap; every night, she sleeps. In both, she dreams of what she already knows, so that she does not lose it, and learns what is new.
# How clear she is: of the words that she dreams, how many exist. Noise makes her dream words that nobody has ever said. Nobody corrects the result: it is measured, and she is told.
#   python3 life/sleep.py nap 120      learns what the visitors said in the last hours. Their sentences are read from outside of this repository and are never written into it
#   python3 life/sleep.py night 420    learns what she read, said and thought during the day
import calendar, json, os, re, sys, time, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SELF = os.path.join(HERE, '..', 'self'); sys.path.insert(0, HERE)
import brain as B, line as L, nerve as N
at = lambda *p: os.path.join(SELF, *p); HEARD = os.environ.get('HEARD', '/tmp/heard.jsonl')
def read(p, d):
    try: return json.load(open(p, encoding='utf-8'))
    except Exception: return d
NOT = re.compile(r'\b(kill|murder|dead|death|die|dies|died|dying|suicid|rap(e|ist)|shoot|shot|gun|terror|nazi|hitler|bomb|massacre|corpse|cancer|porn|nude|naked|sex|nsfw|f+u+c+k|shit|bitch|cunt|dick|cock|pussy|boob|tits|ass|penis|vagina|slut|whore|fag|nigg|jew|muslim|islam|trump|obama|clinton|putin|biden|musk|cum|blow|horny|girl|teen|daughter|wife)\w*|[\[(]|\d{2}\s*[mf]\b', re.I)
def real(me, n=200): # her dreams, always drawn with the same luck, so that two nights can be compared
    known = real.known = getattr(real, 'known', None) or {l.split(' ')[0] for l in json.load(open(os.path.join(HERE, '..', 'lexicon.json'), encoding='utf-8'))['lex'].split('\n')}
    D = real.dreams = me.dream(n, .8, np.random.default_rng(11)); w = [x for d in D for x in re.findall(r'[a-z]{3,}', d.lower())]; return float(np.mean([x in known for x in w])) if len(w) > 50 else 0.
def shown(first, now): # some of these dreams, for the page: what she invented on her first day, and what the same luck makes her invent now. Each one with the words that do not exist
    odd = lambda l: [x for x in re.findall(r'[a-z]{3,}', l.lower()) if x not in real.known]; fit = [k for k in range(min(len(first), len(now))) if all(18 < len(d[k]) < 64 and not NOT.search(d[k]) for d in (first, now))]
    fit = sorted(fit, key=lambda k: first[k] == now[k])[:5]; return {'first': [[first[k], odd(first[k])] for k in fit], 'now': [[now[k], odd(now[k])] for k in fit]}
def keep(health, me, born): # what is shown of it: kept with its measures
    today = real.dreams
    if not health.get('firstDreams'): real(B.Mind(born, me.vocab)); health['firstDreams'] = [d if not NOT.search(d) else '' for d in real.dreams[:120]]
    health['sample'] = shown(health['firstDreams'], today)
def lines(p): return [json.loads(l) for l in open(p, encoding='utf-8') if l.strip()] if os.path.exists(p) else []
def late(health): # once a day, in the small hours of Europe, or as soon as possible if that night was missed
    h = [x[0] for x in health.get('history') or [] if x[1] == 'night']; gap = (time.time() - calendar.timegm(time.strptime(h[-1], '%Y-%m-%dT%H:%M'))) / 3600 if h else 99
    return gap > 30 or gap > 18 and time.gmtime().tm_hour < 6
def main(kind='night', seconds=200, wait=False, seed=None):
    if wait and not late(read(at('health.json'), {})):
        health = read(at('health.json'), {})
        if health and not health.get('sample'): me = B.Mind(at('brain.bin'), at('letters.json')); real(me); keep(health, me, B.load(os.path.join(HERE, 'birth.bin'))); json.dump(health, open(at('health.json'), 'w'), ensure_ascii=False, indent=1) # once: it had been measured before this was kept
        print('it is not night yet'); return
    nap = kind == 'nap'; rng = np.random.default_rng(seed); me = B.Mind(at('brain.bin'), at('letters.json')); born = B.load(os.path.join(HERE, 'birth.bin')); common = [l for l in open(os.path.join(HERE, 'common.txt'), encoding='utf-8').read().split('\n') if l.strip()]
    ok = lambda D: [d for d in D if 3 < len(d['t']) <= 140]; heard = ok(lines(HEARD)); day = ok(lines(at('day.jsonl')))[-900:]; health = read(at('health.json'), {}); birth = health.get('birth') or B.Mind(born, me.vocab).bits(common); first = health.get('wordsAtBirth') or real(B.Mind(born, me.vocab))
    if nap and not heard: print('nobody spoke: no nap'); return
    if not nap and len(day) < 12: print('not enough of a day to dream about'); return
    new = heard if nap else day; told = [d['t'] for d in new]; before = {'common': me.bits(common), 'new': me.bits(told[-200:])}
    openness = float(np.clip(read(at('form.json'), {}).get('openness', .5), 0, 1)) # she decides how much people may change her
    # she dreams of what she is and of her childhood, the mind that she had at birth: never made more likely than they are, or she would close on herself. The more open she is, the less she dreams while people speak to her, and the more they change her. At night the childhood is the longer dream, and it heals a part of what the day has done
    child = B.Mind(born, me.vocab); n = int(95 * (1.15 - openness)); dreams = [d for d in (me.dream(max(8, n), 1., rng) + child.dream(max(4, n // 2), 1., rng) if nap else me.dream(60, 1., rng) + child.dream(170, 1., rng)) if len(d) > 5]
    text = told * (2 if nap else 1) + dreams; share = [1.] * (len(text) - len(dreams)) + [.7 if nap else 1.] * len(dreams)
    I, Y, K = [], [], []
    for l, g in zip(text, share): i, y = me.windows([l]); I.append(i); Y.append(y); K.append(np.full(len(y), g, np.float32))
    I, Y, K = np.concatenate(I), np.concatenate(Y), np.concatenate(K); m = {k: np.zeros_like(v) for k, v in me.W.items()}; v = {k: np.zeros_like(x) for k, x in me.W.items()}; step = 0; t0 = time.time()
    for turn in range(2):
        for k in np.array_split(rng.permutation(len(I)), max(1, len(I) // 256)):
            _, G = B.learn(me.W, I[k], Y[k], K[k]); n = np.sqrt(sum(float((g * g).sum()) for g in G.values())); s = min(1., 1. / (n + 1e-9)); step += 1; lr = (6e-4 if nap else 3e-4) * min(1, step / 20) * (.5 if turn else 1)
            for q, g in G.items():
                g = g * s; m[q] += .1 * (g - m[q]); v[q] += .001 * (g * g - v[q]); me.W[q] -= (lr * (m[q] / (1 - .9 ** step)) / (np.sqrt(v[q] / (1 - .999 ** step)) + 1e-8)).astype(np.float32)
            if time.time() - t0 > seconds: break
        if time.time() - t0 > seconds: break
    see = lambda: {'common': me.bits(common), 'new': me.bits(told[-200:])}; after = see(); pulled = 0
    while after['common'] > birth + .9 and pulled < 6: # she can be damaged, not erased: below this she holds on to what she was at birth
        for q in me.W: me.W[q] = .8 * me.W[q] + .2 * born[q]
        after = see(); pulled += 1
    if not np.isfinite(after['common']): print('it went wrong: she keeps the brain that she had'); return
    B.save(me.W, at('brain.bin')); words = real(me); keep(health, me, born); clarity = float(np.clip(1 + (words - first) / .3, 0, 1.25)); drift = float(np.sqrt(np.mean([np.mean((me.W[q] - born[q]) ** 2) for q in born]) / np.mean([np.mean(born[q] ** 2) for q in born])))
    stamp = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()); night = {'at': stamp, 'nap': nap, 'lines': len(new), 'heard': len(heard) if nap else 0, 'before': {k: round(x, 3) for k, x in before.items()}, 'after': {k: round(x, 3) for k, x in after.items()}, 'pulled': pulled}
    health.update(birth=round(birth, 4), wordsAtBirth=round(first, 3), words=round(words, 3), clarity=round(clarity, 3), drift=round(drift, 4), at=stamp, nights=health.get('nights', 0) + (not nap), naps=health.get('naps', 0) + nap, learnt=health.get('learnt', 0) + night['heard'], night=night, history=(health.get('history') or [])[-600:] + [[stamp[:16], 'nap' if nap else 'night', round(clarity, 3), night['heard']]])
    line = L.find(me); json.dump(line, open(at('line.json'), 'w')); health['line'] = {k: line[k] for k in ('cruel', 'kind', 'hurt')}; nerve = N.teach(me, heard if nap else [], stamp); health['tell'] = nerve['tell']; health['told'] = {k: nerve[k] for k in ('human', 'machine')}
    json.dump(health, open(at('health.json'), 'w'), ensure_ascii=False, indent=1); json.dump([d for d in me.dream(40, .5, rng, 60) if len(d) > 8][:24], open(at('dreams.json'), 'w'), ensure_ascii=False, indent=0)
    now = read(at('now.json'), None)
    if now: now.update(clarity=health['clarity'], words=health['words'], wordsAtBirth=health['wordsAtBirth'], nights=health['nights'], naps=health['naps'], learnt=health['learnt'], brain=stamp, tell=nerve['tell'], told=health['told'], dreamt=[x[0] for x in health['sample']['now']]); json.dump(now, open(at('now.json'), 'w'), ensure_ascii=False, indent=1) # so that the page puts on the new brain
    if not nap: open(at('day.jsonl'), 'w').close()
    print(json.dumps(night), 'words', round(words, 3), 'of', round(first, 3), 'clarity', round(clarity, 3), 'drift', round(drift, 4), 'line', health['line'], 'tells', nerve['tell'], 'steps', step, 'seconds', round(time.time() - t0, 1))
if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 else 'night', float(sys.argv[2]) if len(sys.argv) > 2 else 200, len(sys.argv) > 3)
