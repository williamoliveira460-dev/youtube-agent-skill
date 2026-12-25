# Trilha do filme "relogio", feita só por código. Uso: python relogio-som.py roteiro.json saida.wav
import json, os, sys
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'terra-som.py')).read(); I0 = 'ENSAIO = [0, 2.406, 9.317, 14.772, 17.922, 19.456, 24.939, 29.196, 31.445]'; assert I0 in src
exec(src[:src.index('# 1. a Terra gira e trava')].replace(I0, "ENSAIO = [c['inicio'] for c in C] + [DUR]")); I = VOZ; CAP = r['legendas']
pal = lambda s, n: next(c['a'] for c in CAP if s in c['s'] and I[n] - .01 <= c['a'] < I[n + 1])
nada, ate, acha, se, olha, foto, solta, mas, pont = pal('NADA', 0) + .12, pal('ATÉ', 1) - .05, pal('ACHOU', 2) - .28, pal('SE EU', 3), pal('OLHA', 4), pal('FOTOS', 4), pal('SOLTOU', 5) + .18, pal('MAS', 5), pal('PONTEIRO', 5)
meia = solta + .62; volta = max(pont + .35, DUR - 1.05); pega = mas - .1 + .72
def nota(t, f, v=1, d=2.2, pan=0.):                      # piano macio: harmônicos que somem em tempos diferentes
    u = eixo(d); x = sum(np.sin(P2 * f * k * (1 + .0004 * k * k) * u) * a * np.exp(-u * (1.5 + .9 * k)) for k, a in ((1, 1), (2, .42), (3, .2), (4, .1), (5, .05))); poe(t, (x + faixa(d, 300, 1500) * np.exp(-u * 60) * .25) * np.minimum(1, u * 260) * np.minimum(1, (d - u) * 12), .3 * v, pan, .5)
def tictac(t, v=1): tique(t, 1.5 * v, 1500); u = eixo(.12); poe(t, varre(150 + 260 * np.exp(-u * 60)) * np.exp(-u * 40), .22 * v, 0, .2)
def arpejo(t, ns, p, v=.5): [sino(t + i * p, f, v) for i, f in enumerate(ns)]
def fogo(t, v=1, pan=0.):                                # sobe assobiando, estoura e chove faísca
    u = eixo(1.5); poe(t, varre(58 + 80 * np.exp(-u * 20)) * np.exp(-u * 5), .55 * v, pan, .25); poe(t, faixa(1.5, 120, 2600) * np.exp(-u * 7), .85 * v, pan, .5)
    for _ in range(26): x = eixo(.05); poe(t + .12 + rng.random() ** .8 * 1.1, faixa(.05, 2500, 9000) * np.exp(-x * 90), (.1 + rng.random() * .22) * v, pan + rng.random() * .8 - .4, .3)
C4, D4, E4, F4, G4, A4, B4, C5, D5, E5, G5 = 261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3, 587.3, 659.3, 784
# 1. contagem: tique-taque que acelera... e para de repente
p = nada / 3; [tictac(i * p / 2, .75 + .06 * i) for i in range(6)]; almofada([C4 / 2, G4 / 2, E4], 0, nada, .3, 2.1, .1, .06); subida(0, nada, 130, 520, .4)
u = eixo(.55); poe(nada, varre(330 * np.exp(-u * 3.2) + 40) * np.exp(-u * 5) * .5, .9, 0, .4); impacto(nada, .4)
# praça congelada: ar parado, brilhos soltos
def parado(a, b, v=.5):
    almofada([A4 / 2, E4, B4], a, b, .26 * v * 2, 2.6, .5, .3); d = b - a; poe(a, faixa(d, 300, 1500) * curva(d, (0, 0), (.4, 1), (d - .3, 1), (d, 0)), .1 * v)
parado(nada + .3, I[1]); arpejo(nada + .55, (1318.5, 1760, 1975.5), .5, .22)
# 2. curiosidade: pizzicato
seq = [A4 / 2, C4, E4, C4, G4 / 2, B4 / 2, D4, B4 / 2]; parado(I[1], I[2], .6); passo = (I[2] - I[1]) / 12
for i in range(12): nota(I[1] + i * passo, seq[i % 8], .42 if i % 2 else .55, .5, (-1) ** i * .25)
impacto(pal('TRAVOU', 1), .3); arpejo(ate + .55, (1568, 2093, 2637), .07, .5)
# 3. sobe batendo asas
d = acha - I[2]; poe(I[2], faixa(d, 180, 900) * (np.maximum(0, np.sin(eixo(d) * 24)) ** 2) * curva(d, (0, .4), (d * .5, 1), (d, .3)), .32, .2); sopro(I[2], d, 200, 2400, .3, .5, -.2); almofada([F4 / 2, C4, A4], I[2], acha, .32, 2.1); [nota(I[2] + i * d / 8, f, .42, .8) for i, f in enumerate((F4, G4, A4, C5, D5, E5, G5, C5 * 2))]
poe(acha, corda(A4 / 4, I[3] - acha) * curva(I[3] - acha, (0, 0), (.15, 1), (I[3] - acha, .2)), .6, 0, .4); almofada([A4 / 2, C4, E4], acha, I[3], .32, 2.2); sino(pal('ALGUÉM', 2), 1760, .4)
# 4. o ano velho: quase nada, só notas graves e um tique cansado
almofada([D4 / 2, A4 / 2, F4], I[3], se - .5, .3, 2.5, .4, .35); nota(I[3] + .25, F4, .6, 2.6); nota(I[3] + .95, E4, .5, 2.6); d = I[4] - se
almofada([Bb * 2, D4, F4], se, I[4], .3, 2.5, .5, .4); [nota(se + i * d / 5, f, .5, 2.2, .15) for i, f in enumerate((D4, F4, A4 / 2, D4, C4))]
# 5. álbum: piano suave que abre
P = (C4 / 2, G4 / 2, E4, G4, C5, G4, E4, G4 / 2, A4 / 2, E4, A4, C5, E5, C5, A4, E4, F4 / 2, C4, F4, A4, C5, A4, G4, C5); a, b = I[4], I[5]; d = (b - a) / len(P); [nota(a + i * d, f, .56 if i % 8 == 0 else .42, 2, .3 * np.sin(i)) for i, f in enumerate(P)]
almofada([C4 / 2, E4, G4], a, a + 8 * d, .22, 2.3); almofada([A4 / 2, C4, E4], a + 8 * d, a + 16 * d, .24, 2.3); almofada([F4 / 2, A4 / 2, C4], a + 16 * d, b, .26, 2.3); arpejo(a + .4, (1046.5, 1318.5, 1568, 2093), .08, .35); [sopro(t, .3, 900, 6000, .22, -.3, .3) for t in (a + .3, olha + .6, foto - .05)]
# 6. solta, vira luz, meia-noite
nota(I[5], G4 / 2, .6); nota(I[5] + .35, D4, .5); nota(I[5] + .7, G4, .5); almofada([G4 / 2, B4 / 2, D4], I[5], solta + .3, .28, 2.2); tictac(solta, 1); arpejo(solta + .05, (1046.5, 1318.5, 1568, 2093, 2637, 3136), .07, .5); subida(solta, meia, 200, 900, .5)
for i, (t, v, p) in enumerate(((0, 1.05, -.2), (.32, .75, .6), (.62, .8, -.7), (.98, .7, .3), (1.32, .8, -.4), (1.7, .65, .7), (2.05, .5, 0))): fogo(meia + t, v, p)
sino(meia, C4 * 2, 1.3); sino(meia + .02, G4, 1.1); fim = mas + .1; d = fim + 1 - meia
for f in (C4 / 4, C4 / 2, G4 / 2): poe(meia, corda(f, 2.4) * np.exp(-eixo(2.4) * 1.1), .7, 0, .4)
almofada([C4, E4, G4, C5], meia, fim + .9, .42, 1.8, .05, .8); [nota(meia + i * .16, f, .62, 1.2, (-1) ** i * .4) for i, f in enumerate((C5, E5, G5, C5 * 2, G5, E5, G5, C5 * 2, E5 * 2, C5 * 2, G5, C5 * 2))]
g = eixo(2.2); vz = sum(np.sin(P2 * np.cumsum(f * (1 + .02 * np.sin(g * (5 + k)) + .05 * np.sin(g * 1.3 + k))) / R * h) / h for k, f in enumerate((420, 505, 610, 700)) for h in (1, 2, 3)); poe(meia + .1, (faixa(2.2, 500, 2600) * 1.4 + vz * .03) * curva(2.2, (0, 0), (.25, 1), (1.2, .7), (2.2, 0)), .3, 0, .5)
# bebê: caixinha de música, puxão, trava de novo
[nota(mas - .1 + i * .13, f, .5, .7, .2) for i, f in enumerate((G5, C5 * 2, E5 * 2, G5, C5 * 2))]; almofada([F4 / 2, A4 / 2, C4], fim, volta, .22, 2.2); u = eixo(.4); poe(pega, varre(curva(.4, (0, 300), (.12, 620), (.4, 240))) * np.exp(-u * 7) * .5, .5, .1, .3); tictac(pega + .12, 1.2); sopro(volta - .15, .45, 300, 4000, .4); [tictac(DUR - .75 + i * .375, .7) for i in range(2)]
exec(src[src.index('# eco de sala grande'):])
