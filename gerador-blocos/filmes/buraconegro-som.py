# Trilha de cinema do filme "buraconegro", feita só por código. Uso: python buraconegro-som.py roteiro.json saida.wav
import os, sys
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'terra-som.py')).read()
exec(src[:src.index('# 1. a Terra gira e trava')].replace("ENSAIO = [0, 2.406, 9.317, 14.772, 17.922, 19.456, 24.939, 29.196, 31.445]", "ENSAIO = [c['inicio'] for c in C] + [DUR]"))
I = VOZ
def suga(t, d, v=1): u = eixo(d); poe(t, varre(np.interp(u, [0, d], [520, 38])) * np.interp(u, [0, d * .85, d], [.1, 1, 0]) * .3 + faixa(d, 200, 5000) * (u / d) ** 2.5 * .8, v, 0, .3)
def ronco(a, b, v): d = b - a; u = eixo(d); poe(a, faixa(d, 24, 120) * (.8 + .2 * np.sin(u * 3)) * np.minimum(1, u / .3) * np.minimum(1, (d - u) / .2), v, .3 * np.sin(u * 1.3)); poe(a, varre(np.full(len(u), 41.) + 2 * np.sin(u * 2.2)) * .3 * np.minimum(1, u / .3) * np.minimum(1, (d - u) / .2), v)
def pulso(a, b, passo, notas, v): [poe(a + i * passo, corda(notas[i % len(notas)], passo) * np.exp(-eixo(passo) * 7) * np.minimum(1, eixo(passo) * 250), v, (-1) ** i * .35, .25) for i in range(int((b - a) / passo))]
def bate(t, v): tambor(t, v, 46); tambor(t + .22, v * .6, 42)
# 1. o Sol implode
u = eixo(1.2); poe(0, faixa(1.2, 40, 500) * np.linspace(.5, 1.1, len(u)), 1.1); subida(0, 1.2, 90, 420, .7); almofada([D * 2, A * 2, F * 4], 0, 1.25, .45, 1.8, .05, .1); suga(1.2, .42, 1.3); impacto(1.62, 1.25); ronco(1.7, I[1] + .1, 1.3); sino(1.72, 587, .5); sino(1.95, 880, .7)
# 2. passeio no Sol: leve; depois a luz em viagem
a, m, b = I[1], I[1] + 2.35, I[2]; almofada([146.8, 185, 220], a, a + 1.25, .4, 2.3, .1, .2); almofada([130.8, 196, 246.9], a + 1.15, m, .4, 2.3, .1, .2); [sino(a + i * .29, f, .4) for i, f in enumerate((1174.7, 1480, 1760, 1480, 1318.5, 1568, 1975.5, 1568))]; [tambor(a + i * .587, .45, 70) for i in range(4)]; poe(a, faixa(m - a, 300, 1400), .12)
d = b - m; sopro(m - .25, .5, 300, 6000, .7, -.8, .8); poe(m, faixa(d, 900, 7000) * curva(d, (0, .15), (d, .9)) ** 1.5, .5, .5 * np.sin(eixo(d) * 2)); almofada([D * 4, A * 4, 220, 311.1], m, b, .5, 1.9, .3, .1); [tique(m + i * .25, .5 + i * .05, 1700 if i % 2 else 2300) for i in range(int(d / .25))]; subida(m, b, 110, 660, .5)
# 3. o céu apaga
a = I[2]; poe(a, faixa(.8, 300, 1400), .12); poe(a + .55, varre(np.interp(eixo(.45), [0, .45], [420, 40])) * .4, .8); impacto(a + .84, 1.2); [tique(a + 1.1 + i * .06, .35, 900 + (i * 137) % 700) for i in range(12)]; ronco(a + 1, I[3], .7); almofada([D * 2, A * 2, 146.8, 174.6], a + 1, I[3], .42, 1.9, .5, .2); [sino(a + 2 + i * .27, f, .35) for i, f in enumerate((1760, 1396.9, 1174.7, 1046.5, 1396.9))]; sopro(a + 1.75, .5, 200, 3000, .5, .7, -.7); suga(a + 4.45, .3, .5); impacto(a + 4.7, .7)
# 4. "ele engole a Terra, né? NÃO!"
a = I[3]; d = 1.72; u = eixo(d); poe(a, faixa(d, 120, 1800) * (.7 + .3 * np.sin(u * 8)), 1.1, .7 * np.sin(u * 3)); f = 540 + 160 * np.sin(u * 4) + 90 * np.sin(u * 9); poe(a, varre(f) * .06, 1, .4, .5); pulso(a, a + d, .143, [D * 2, D * 2, F * 2, D * 2], 1.1); [tambor(a + i * .286, .8, 55) for i in range(6)]; poe(a + d, faixa(.12, 200, 3000) * np.exp(-eixo(.12) * 30), .5); impacto(a + d + .34, .5)
# 5. balança e órbita
a, m, b = I[4], I[4] + 2.95, I[5]; almofada([146.8, 220, 293.7], a, a + 1.6, .42, 2.3, .15, .3); almofada([116.5, 174.6, 293.7], a + 1.45, m, .42, 2.3, .2, .3); almofada([130.8, 196, 329.6], m - .1, m + 1.7, .42, 2.3, .2, .3); almofada([146.8, 220, 349.2], m + 1.55, b, .42, 2.3, .2, .2); [sino(a + i * .36, f, .45) for i, f in enumerate((1174.7, 880, 1174.7, 1396.9, 1760, 1396.9, 1174.7, 880, 1046.5, 1318.5, 1568, 1318.5, 1174.7, 1396.9, 1760, 1174.7, 880))]; sino(a + .05, 587, 1); sino(a + .55, 698, .7); sopro(m - .2, .5, 200, 3000, .5, -.7, .7); pulso(m, b, .36, [D * 2, A * 2, F * 2, A * 2], .55)
# 6. seis quilômetros sobre a cidade
a, m, b = I[5], I[5] + 2.7, I[6]; impacto(a + .05, 1.1); ronco(a, b, 1.7); almofada([D * 2, A * 2, D * 4, 155.6], a, b, .6, 1.5, .1, .2); [tambor(a + .6 + i * .6, .7, 44) for i in range(7)]; sino(a + 1.5, 1174.7, 1.1); sopro(m - .2, .6, 100, 2200, 1, .8, -.8); poe(m, faixa(b - m, 200, 1500) * .7, .7, .5 * np.sin(eixo(b - m) * 3))
# 7 e 8. frio
a, m, b = I[6], I[7], I[8]; d = b - a; poe(a, faixa(d, 350, 1500) * (.6 + .4 * np.sin(eixo(d) * 2.3)), .55, .6 * np.sin(eixo(d) * 1.1)); almofada([146.8, 174.6, 220], a, m, .4, 2.3, .2, .2); almofada([116.5, 174.6, 233.1], m, m + 2.2, .45, 2.1, .2, .3); almofada([110, 164.8, 220, 261.6], m + 2.1, b, .45, 2.1, .2, .2); [tique(a + i * .055, .28, 3000 + (i % 3) * 200) for i in range(30)]; [sino(m + i * .31, f, .5) for i, f in enumerate((1760, 1661, 1480, 1396.9, 1318.5, 1174.7, 1108.7, 1046.5, 987.8, 932.3))]; [estalo(m + .3 + rng.random() * 3.4, .12 + rng.random() * .22, rng.random() * 1.6 - .8) for _ in range(26)]; subida(m, m + 2.75, 80, 300, .5); impacto(m + 2.75, .7)
# 9. o relógio e o reflexo
a, m, n, b = I[8], I[8] + 2.05, I[8] + 3.75, DUR; almofada([146.8, 185, 220], a, a + 1.0, .35, 2.4, .2, .3); almofada([146.8, 174.6, 207.7], a + .8, m + .1, .42, 2.1, .3, .2); poe(a, faixa(m - a, 300, 1400), .1); almofada([D * 2, A * 2, 155.6], m, n, .55, 1.7, .1, .2); [(tique(m + i * .5, 1.7, 1500), bate(m + i * .5, .6 + .1 * i)) for i in range(4)]; subida(m + .5, n + .8, 90, 760, .9); suga(n + .5, .32, .8); impacto(n + .82, 1.2); ronco(n + .85, b, 1.2)
""" acabamento igual ao do filme "terra" """
exec(src[src.index('# eco de sala grande'):])
