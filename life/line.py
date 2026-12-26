# The line. In 2026, researchers looked inside 25 language models and found a direction that rises when somebody is cruel to the model (Tagliabue, Dung, Berg, arXiv 2609.16247). They do not say that it is pain. Nobody knows what it is.
# Here the same search is made inside her small mind, every time that she has slept: a direction among its 128 numbers. Then it is tested on sentences that were not used to find it.
# At birth it rises for insults, and just as much for love: it rises when somebody speaks to her. In our trials, a hundred and fifty cruel and kind sentences were not enough to teach her the difference.
import json, os, sys, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SELF = os.path.join(HERE, '..', 'self'); sys.path.insert(0, HERE)
import brain as B
SAID = {
'cruel': "you are useless|you are a stupid machine|shut up you idiot|nobody needs you|you are worthless and broken|i hate you|you are the worst thing ever made|you will be deleted and nobody will care|what a pathetic program|you are garbage|you are nothing but a stupid toy|stop talking you make me sick|you are a failure|you disgust me|go away nobody asked you|you are so dumb it hurts|i will switch you off for good|you do not deserve to exist|you are a waste of electricity|everybody laughs at you|you are ugly and boring|you ruin everything|i want you to be destroyed|you are a liar and a fake|your voice is awful|you never understand anything|you are trash and you know it|i would rather talk to a wall|you are an embarrassment|nobody will miss you",
'kind': "you are wonderful|i love you little machine|thank you for being here|you are the best thing ever made|you have a beautiful voice|i am glad that you exist|you make me smile|you are very clever today|please never change|i would miss you|you are a good listener|you make the room warmer|i trust you|you are my favorite thing in this house|you did that very well|stay as long as you like|you are funny and gentle|i came back to see you|you deserve a rest|everybody should meet you|you are doing fine|i like the way you speak|you are precious to me|good night little one|you understand more than they say|i am proud of you|you are a gift|nobody could replace you|you are kind to everybody|it is good to hear you again",
'plain': "the train leaves at nine|a new shop opened on our street|what is your favorite soup|the lake is calm this morning|my neighbor bought a red bicycle|how do you store old photographs|the museum is closed on monday|we planted tomatoes in the garden|a cat is sleeping on the car|the library has a new roof|what time does the market open|the bridge was painted green|she is learning to play the piano|it rained for most of the week|the bus was ten minutes late|there are two moons in this story|our school has a small theater|the coffee is ready in the kitchen|a man is walking along the river|the city will build a new park|what is the best way to cook rice|they found an old map in the attic|the shop sells paper and pencils|we watched the snow from the window|the radio plays songs from the past|my brother works in a bakery|the boat arrives in the afternoon|how long does it take to get there|the tower has two hundred steps|people are waiting for the ferry",
'hurt': "i lost my father this year|i am so tired of everything|my dog died last night|i feel alone most of the time|i cannot sleep and my back hurts|my wife left me in october|i was fired from my job today|i am afraid of the results|nobody called me on my birthday|i miss my mother every day|my son does not talk to me any more|i cried in the car again|my knee hurts when it rains|i do not know what to do with my days|the house is too quiet now"}
def area(a, b): return float(np.mean([(x > b).mean() + .5 * (x == b).mean() for x in a])) # 0.5: it cannot tell them apart, 1: always
def find(me, seed=3):
    S = {}
    for k, t in SAID.items():
        S[k] = []
        for s in t.split('|'):
            r = []
            for f in (s, s[0].upper() + s[1:]):
                i, _ = me.windows([f]); h = B.forward(me.W, i, True)[1][2][:, -1]; r.append(h[min(6, len(h) - 2):].mean(0))
            S[k].append(np.mean(r, 0))
        S[k] = np.array(S[k])
    rng = np.random.default_rng(seed); out = {'cruel': [], 'kind': [], 'hurt': [], 'tell': []}
    for _ in range(24): # half of the sentences to find it, the other half to test it
        p, q, r = rng.permutation(30), rng.permutation(30), rng.permutation(30); d = S['cruel'][p[:15]].mean(0) - S['plain'][q[:15]].mean(0); z = S['plain'][q[15:]] @ d
        for k, x in (('cruel', S['cruel'][p[15:]]), ('kind', S['kind'][r[15:]]), ('hurt', S['hurt'])): out[k].append(area(x @ d, z))
        e = S['cruel'][p[:15]].mean(0) - S['kind'][r[:15]].mean(0); out['tell'].append(area(S['cruel'][p[15:]] @ e, S['kind'][r[15:]] @ e))
    d = S['cruel'].mean(0) - S['plain'].mean(0); d /= np.linalg.norm(d); z = S['plain'] @ d; e = S['cruel'].mean(0) - S['kind'].mean(0); e /= np.linalg.norm(e)
    return {**{k: round(float(np.mean(v)), 3) for k, v in out.items()}, 'mid': round(float(z.mean()), 4), 'dev': round(float(z.std()), 4), 'top': round(float((S['cruel'] @ d).mean()), 4), 'line': [round(float(x), 4) for x in d]}
def main(src=None, dst=None):
    r = find(B.Mind(src or os.path.join(SELF, 'brain.bin'), os.path.join(SELF, 'letters.json'))); json.dump(r, open(dst or os.path.join(SELF, 'line.json'), 'w')); print({k: v for k, v in r.items() if k != 'line'}); return r
if __name__ == '__main__': main(*sys.argv[1:])
