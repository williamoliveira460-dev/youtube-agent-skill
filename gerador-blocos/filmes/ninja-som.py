# Trilha do filme "ninja", feita só por código: taiko, koto e vento. Uso: python ninja-som.py roteiro.json saida.wav
import json, os, sys
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'terra-som.py')).read(); I0 = 'ENSAIO = [0, 2.406, 9.317, 14.772, 17.922, 19.456, 24.939, 29.196, 31.445]'; assert I0 in src
exec(src[:src.index('# 1. a Terra gira e trava')].replace(I0, "ENSAIO = [c['inicio'] for c in C] + [DUR]")); I = VOZ; CAP = r['legendas']
def pal(s, n, d): return next((c['a'] for c in CAP if s in c['s'].upper() and I[n] - .01 <= c['a'] < I[n + 1]), I[n] + (I[n + 1] - I[n]) * d)
c2, c2b, c3b, c4b, c5b, c5c = pal('ESQUECE', 1, .16), pal('MUDA', 1, .58), pal('SÃO', 2, .3), pal('BORDA', 3, .34), pal('OUVE', 4, .42), pal('ALCAN', 4, .72)
c6b, c7b, c8b, c9b = pal('INVIS', 5, .6) - .12, pal('PORQUE', 6, .55), pal('SE ELA', 7, .48), pal('OLHOS', 8, .55); c9c = max(c9b + .8, pal('É', 8, .8)); bt = max(I[6] + .35, min(pal('PAREDE', 6, .32) + .08, c7b - .95))
def koto(t, f, v=1, d=1.8, pan=0.):                      # corda beliscada, com a leve subida de tom do dedo
    u = eixo(d); g = f * (1 + .012 * np.exp(-u * 18)); fa = P2 * np.cumsum(g) / R; x = sum(np.sin(fa * k * (1 + .0003 * k * k)) * a * np.exp(-u * (2.2 + 1.5 * k)) for k, a in enumerate((1, .62, .5, .3, .22, .14, .08), 1)); poe(t, (x + faixa(d, 900, 5000) * np.exp(-u * 120) * .6) * np.minimum(1, u * 700) * np.minimum(1, (d - u) * 12), .24 * v, pan, .4)
def taiko(t, v=1, f=62): u = eixo(1.1); poe(t, varre(f * (1 + .9 * np.exp(-u * 32))) * np.exp(-u * 5.5), .7 * v, 0, .35); poe(t, faixa(.09, 200, 2600) * np.exp(-eixo(.09) * 55), .5 * v, 0, .3)
def aro(t, v=1, pan=.3): u = eixo(.07); poe(t, (varre(np.full(len(u), 880.)) + faixa(.07, 1200, 5000)) * np.exp(-u * 75), .28 * v, pan, .25)
def magia(t, v=.4): [sino(t + i * .055, f, v) for i, f in enumerate((1174.7, 1568, 1760, 2349.3, 3136))]; sopro(t, .7, 600, 7000, .4 * v, -.5, .5)
def ar(a, b, v): d = b - a; poe(a, faixa(d, 260, 1300) * (.7 + .3 * np.sin(eixo(d) * 1.7)) * np.minimum(1, eixo(d) / .3) * np.minimum(1, (d - eixo(d)) / .2), .12 * v, .3)
Es = [146.8, 155.6, 196, 220, 233.1, 293.7, 311.1, 392, 440, 466.2, 587.3]                                       # escala japonesa em ré
def dedilha(a, b, seq, passo, v=.5): [koto(a + i * passo, Es[seq[i % len(seq)]], v * (1.2 if i % 4 == 0 else .85), 1.4, (-1) ** i * .3) for i in range(int((b - a) / passo))]
def marcha(a, b, passo, v): [(taiko(a + i * passo, v) if i % 4 == 0 else aro(a + i * passo, v * (.8 if i % 2 else 1.1), (-1) ** i * .35)) for i in range(int((b - a) / passo))]
# 1. cai, pousa e some
sopro(0, .4, 300, 5000, .8, -.6, 0); impacto(.34, .55); taiko(.34, 1.2, 55); ar(.3, I[1], 1); [koto(.62 + i * .16, Es[n], .6) for i, n in enumerate((5, 7, 8))]; s = min(I[1] * .56, 1.55); magia(s + .1, .5); koto(I[1] - .3, Es[10], .7); subida(s, I[1], 140, 420, .25)
# 2. pele
marcha(I[1], I[2], .3, .55); dedilha(I[1], I[2] - .2, (0, 3, 5, 4, 3, 2, 3, 5), .3, .5); [estalo(c2 + .05 + i * .09, .2, .4) for i in range(5)]; [poe(c2 + .25 + i * .21, varre(np.interp(eixo(.1), [0, .1], [420 + i * 60, 900 + i * 70])) * np.exp(-eixo(.1) * 18), .14, .3, .3) for i in range(6)]; magia(c2b + .1, .55); sopro(c2b, .9, 200, 5000, .5, -.7, .7); taiko(c2b + 1.0, .8)
# 3. vidro: passos que grudam
marcha(I[2], I[3], .3, .5); dedilha(I[2], I[3] - .2, (5, 7, 8, 7, 5, 4, 5, 3), .3, .48); [(poe(I[2] + .12 + i * .6, faixa(.12, 300, 1800) * np.exp(-eixo(.12) * 30), .5, (-1) ** i * .3, .2)) for i in range(int((c3b - I[2]) / .6))]; sopro(c3b, .6, 300, 3000, .35, .4, -.4); [estalo(c3b + .7 + i * .035, .16, (i % 7 - 3) * .2) for i in range(24)]; taiko(c3b + .95, .9)
# 4. voo: tudo abre e depois silêncio
almofada([146.8, 220, 293.7], I[3], c4b + .1, .34, 2.2, .3, .2); almofada([155.6, 233.1, 311.1], c4b, I[4], .22, 2.2, .2, .4); [koto(I[3] + i * .24, Es[n], .5, 2, .3 * np.sin(i)) for i, n in enumerate((5, 7, 8, 10, 8, 7, 5, 3, 5, 7)) if I[3] + i * .24 < c4b]; ar(I[3], c4b, 3); [sopro(I[3] + .1 + i * 1.14, .5, 200, 900, .35, .4, -.2) for i in range(max(1, int((c4b - I[3]) / 1.14)))]; ar(c4b, c4b + .7, 3); ar(c4b + .6, I[4], .6); sopro(pal('E O', 3, .68) + .7, 1.2, 150, 700, .35, .6, -.5); sino(c4b + .6, 1174.7, .4)
# 5. guardas
marcha(I[4], I[5], .22, .7); [koto(I[4] + .05 + i * .11, Es[n], .5, .5) for i, n in enumerate((3, 4, 3, 2))]; koto(c5b, Es[7], .6); koto(c5b + .14, Es[8], .6); taiko(c5c, 1.1, 58); sopro(c5c, .6, 300, 5000, .7, -.3, .8); [koto(c5c + i * .07, Es[n], .55, .8) for i, n in enumerate((3, 5, 7, 8, 10))]
# 6. botão
almofada([110, 155.6, 220], I[5], c6b, .4, 1.6, .2, .1); [tique(I[5] + i * .3, 1, 1300) for i in range(int((c6b - I[5]) / .3))]; subida(I[5], c6b, 90, 700, .6); tique(c6b - .22, 2, 900); impacto(c6b - .16, .7); magia(c6b, .8); [poe(c6b + .45 + i * .2, varre(np.full(len(eixo(.12)), 330. - i * 40)) * np.exp(-eixo(.12) * 14), .16, .4, .2) for i in range(3)]
# 7. corre, bate, escuro
[poe(I[6] + i * .11, faixa(.06, 120, 900) * np.exp(-eixo(.06) * 60), .7, 0, .2) for i in range(int((bt - I[6]) / .11))]; subida(I[6], bt, 150, 500, .4); impacto(bt, 1.25); taiko(bt, 1.5, 48); poe(bt, faixa(.5, 300, 5000) * np.exp(-eixo(.5) * 9), .9, 0, .4); [estalo(bt + .1 + rng.random() * .8, .35, rng.random() * 1.4 - .7) for _ in range(18)]; [sino(bt + .3 + i * .11, f, .3) for i, f in enumerate((1568, 1760, 1568, 1760, 1568)) if bt + .3 + i * .11 < c7b]
u = eixo(.6); poe(c7b, varre(280 * np.exp(-u * 3) + 36) * np.exp(-u * 3) * .5, .9, 0, .4); almofada([73.4, 110, 155.6], c7b, I[7], .42, 1.5, .2, .2)
# 8. olho
almofada([146.8, 220, 293.7, 440], I[7], c8b + .05, .3, 2.2, .3, .15); [sino(I[7] + .2 + i * .13, f, .38) for i, f in enumerate((1174.7, 1318.5, 1568, 1760, 2093, 2349.3, 2637))]; dedilha(I[7] + 1.2, c8b - .1, (5, 8, 7, 10), .3, .4); u = eixo(.7); poe(c8b + .1, varre(900 * np.exp(-u * 3) + 90) * np.exp(-u * 4), .3, 0, .4); sopro(c8b + .25, .6, 500, 6000, .45, -.8, .9); almofada([110, 164.8, 233.1], c8b, I[8], .36, 1.7, .2, .2); [taiko(c8b + .5 + i * .9, .55, 50) for i in range(max(1, int((I[8] - c8b - .5) / .9)))]
# 9. bambu à noite
ar(I[8], I[9], 1.6); [poe(I[8] + .1 + i * .19, faixa(.018, 2800, 4800), .1, (-1) ** i * .6, .3) for i in range(int((c9b - I[8]) / .19))]; [taiko(I[8] + i * .7, .45, 46) for i in range(max(1, int((c9b - I[8] - .2) / .7)))]; koto(c9b - .1, Es[1], .8, 2.4); koto(c9b - .06, Es[2] * 1.06, .7, 2.4); almofada([155.6, 220, 311.1], c9b - .1, c9c, .4, 1.9, .05, .1); impacto(c9c, .9); taiko(c9c, 1.2, 52); sopro(c9c, .4, 400, 5000, .6)
# 10. pergunta e volta ao começo
m = pal('OU VIS', 9, .55); almofada([110, 146.8, 220], I[9], m + .05, .32, 1.9, .1, .1); almofada([146.8, 220, 293.7, 370], m, DUR, .36, 2.1, .05, .15); marcha(I[9], DUR - .1, .3, .6); dedilha(I[9], m, (3, 2, 1, 0), .3, .5); dedilha(m, DUR - .1, (5, 7, 8, 10), .3, .55); magia(I[9] + .05, .4); taiko(DUR - .12, .8)
exec(src[src.index('# eco de sala grande'):])
