# Trilha de cinema do filme "kraken", feita só por código. Uso: python kraken-som.py roteiro.json saida.wav
import sys, re
from pathlib import Path
fonte = (Path(__file__).parent / 'terra-som.py').read_text(encoding='utf-8'); ini, resto = fonte.split('\nD, F, G, A, Bb = ', 1); acabamento = resto[resto.index('# eco de sala grande'):]
ini = re.sub(r'ENSAIO = \[.*?\]', 'ENSAIO = [0, 3.2, 9.65, 12.94, 18.73, 22.46, 26.04, 31.56, 35.31]', ini, count=1); exec(ini)   # mesmos instrumentos do filme da Terra
D, Eb, F, G, A, Bb = 36.71, 38.89, 43.65, 49, 55, 58.27
def bolha(t, v=1, f=420): d = .11; u = eixo(d); poe(t, varre(f * (1 + 2.6 * (u / d) ** 1.6)) * np.sin(np.pi * u / d) ** .7, .16 * v, rng.random() * 1.6 - .8, .5)
def bolhas(a, b, n, v=1): [bolha(a + rng.random() * (b - a), v * (.4 + rng.random() * .6), 260 + rng.random() * 700) for _ in range(n)]
def coracao(t, v=1): tambor(t, .95 * v, 44); tambor(t + .17, .6 * v, 50)
def gosma(t, v=1, d=.32): u = eixo(d); poe(t, (varre(170 + 260 * np.sin(np.pi * u / d) ** 2 + 60 * np.sin(u * 95)) * .35 + faixa(d, 250, 1700) * .8) * np.sin(np.pi * u / d) ** .8, .55 * v, rng.random() - .5, .25)
def ploc(t, v=1): u = eixo(.12); poe(t, varre(260 + 900 * np.exp(-u * 60)) * np.exp(-u * 42), .5 * v, 0, .4); poe(t, faixa(.12, 900, 6000) * np.exp(-u * 60), .4 * v, 0, .3)
def rugido(t, d, v=1):
    u = eixo(d); e = curva(d, (0, 0), (.12, 1), (d * .65, .85), (d, 0)); f = curva(d, (0, 62), (.2, 104), (d, 48)) * (1 + .05 * np.sin(u * 71) + .04 * np.sin(u * 113)); s = sum(varre(f * k) / k ** .75 for k in range(1, 13)); poe(t, np.tanh(s * 1.4) * e * .33, v, -.15, .5); poe(t, faixa(d, 180, 1700) * e * (.6 + .4 * np.sin(u * 150)), 1.0 * v, .2, .5)
def mar(a, b, v=1): d = b - a; u = eixo(d); poe(a, faixa(d, 35, 260) * (.7 + .3 * np.sin(u * 2.3)), .9 * v, .3 * np.sin(u)); poe(a, faixa(d, 400, 4200) * (.35 + .65 * np.sin(u * 1.35 + 1) ** 2), .32 * v, .5 * np.sin(u * .8))
def fundo(a, b, v=1): d = b - a; u = eixo(d); poe(a, faixa(d, 30, 170) * (.75 + .25 * np.sin(u * 1.4)), 1.2 * v, .3 * np.sin(u * .7)); almofada([D * 2, A * 2], a, b, .3 * v, 2.2, .3, .3)
def pulso(a, b, notas, n, v0, v1, tamb=4):
    p = (b - a) / n
    for i in range(n): u = eixo(p * .95); v = v0 + (v1 - v0) * i / n; poe(a + i * p, corda(notas[i % len(notas)] * 2, p * .95) * np.exp(-u * 7) * np.minimum(1, u * 250), v, (-1) ** i * .35, .2); tique(a + i * p, .2 * v, 2500 if i % 2 else 1850); (i % tamb == 0) and tambor(a + i * p, .55 * v)
# 1. mar, tentáculo sobe, toque no ombro
mar(0, q(3.2), 1.1); impacto(.02, .8); rugido(.05, 1.35, .32); poe(0, faixa(q(1.62), 300, 5000) * np.linspace(1, .3, int(q(1.62) * R)), .55); almofada([D, D * 2, Eb * 4], 0, q(1.62), .8, 1.5, .03, .2); almofada([D * 2, A * 2], q(1.62), q(3.2), .35, 2.2, .05, .2)
for x in (2.24, 2.48): gosma(q(x), .8, .16); ploc(q(x) + .02, .7)
u0 = q(2.66); impacto(u0 + .06, .4); subida(q(2.6), q(3.2), 180, 800, .5)
# 2. fundo do mar: o olho
fundo(q(3.2), q(9.65)); bolhas(q(3.2), q(9.6), 34); impacto(q(3.2), .35); impacto(q(3.75), .8); gosma(q(3.75), 1.2, .5); almofada([D * 2, Eb * 4, A * 2], q(3.75), q(4.75), .6, 1.6, .02, .4)
sino(q(5.25), 1244.5, 1.6); sino(q(5.3), 1864.7, 1.1); tique(q(5.25), 2, 3100); tambor(q(5.95), .9)
pulso(q(4.75), q(8.0), [D, D, F, D, Eb, D, A / 2 * 2, D], 13, .35, .7); impacto(q(8.0), .85); gosma(q(8.0), 1, .4); rugido(q(8.2), 1.1, .22); [coracao(q(8.3) + i * .62, .8) for i in range(3)]; subida(q(8.9), q(9.65), 90, 520, .7)
# 3. três corações
fundo(q(9.65), q(12.94), .8); [coracao(q(9.7) + i * .625, 1.05) for i in range(int((q(12.94) - q(9.7)) / .625))]
for i, x in enumerate((9.68, 11.04, 11.24)): ploc(q(x), 1.1); sino(q(x) + .02, [587.3, 698.5, 880][i], 1.2)
almofada([146.8, 220, 293.7], q(11.02), q(12.94), .5, 2, .15, .2); sopro(q(11.7), 1.0, 300, 3500, .5, -.8, .8); bolhas(q(9.7), q(12.9), 16, .8)
# 4. cérebro e faíscas
fundo(q(12.94), q(16.55), .8); ploc(q(12.98), 1.2); sino(q(13.0), 784, 1.2); almofada([D * 2, A * 2, 311.1], q(12.94), q(14.3), .5, 2)
a, b = q(14.35), q(16.5)
for i in range(70): x = (i / 70) ** .8; tique(a + x * (b - a), .5 + rng.random() * .9, 1500 + rng.random() * 3600)
subida(a, b, 200, 1500, .35); pulso(q(14.3), q(16.55), [D, D, F, G, D, D, A, G], 14, .4, .85); poe(a, varre(np.interp(eixo(b - a), [0, b - a], [90, 180])) * (np.sin(P2 * 27 * eixo(b - a)) > 0) * .1, .8, 0, .3)
# braços aprontando: pizzicato cômico
a, b = q(16.55), q(18.73); n = 12; p = (b - a) / n
for i, f in enumerate([D * 8, 0, F * 8, A * 8, 0, G * 8, F * 8, 0, D * 8, Eb * 8, F * 8, A * 8]):
    if f: u = eixo(.28); poe(a + i * p, sum(np.sin(P2 * f * k * u) / k ** 1.4 for k in range(1, 6)) * np.exp(-u * 17), .34, (-1) ** i * .4, .35)
    if i % 2 == 0: poe(a + i * p, corda([D, A][i // 2 % 2] * 2, .2) * np.exp(-eixo(.2) * 14), .9, 0, .2)
    if i % 3 == 1: gosma(a + i * p, .5, .2)
bolhas(a, b, 24, .9); fundo(a, b, .35)
# 5. ventosas
a, b = q(18.73), q(22.46); fundo(a, b, .8); sopro(a, q(19.33) - a + .1, 90, 1500, 1.3, .9, -.4, .85); impacto(q(19.28), .7); [ploc(q(19.28) + i * .055, 1 - i * .07) for i in range(9)]; pulso(q(19.3), b, [D, D, Eb, D, F, Eb, D, D], 18, .45, .95)
t0 = q(20.77)
for i in range(24): u = eixo(.16); poe(t0 + i * .032, (np.sin(P2 * (2600 + 45 * i) * u) + .6 * np.sin(P2 * (4100 + 60 * i) * u)) * np.exp(-u * 34), .09, i / 12 - 1, .5)
impacto(t0 + .8, .5); subida(q(21.6), b, 120, 1000, .8)
# 6. montagem: oito batidas, três corações, olho, ESTÁ VIVO
a = q(22.46); s8 = (q(23.6) - a) / 1.04
for i in range(8): tambor(a + i * .085 * s8, .9 + i * .03, 64 + i * 4); gosma(a + i * .085 * s8, .55, .12)
impacto(q(23.2), .5); [(ploc(q(23.75 + i * .13), 1), coracao(q(23.75 + i * .13), 1)) for i in range(3)]; impacto(q(24.52), .9); subida(q(24.52), q(25.2), 200, 1900, .9); t0 = q(25.2); d = q(26.04) - t0
impacto(t0, 1.35); rugido(t0 + .04, d + .25, 1.15); poe(t0, faixa(d, 120, 6000) * np.linspace(1, .4, int(d * R)), 1.0); almofada([D, D * 2, A * 2, D * 4, F * 4], t0, t0 + d, 1, 1.3, .02, .15); [tambor(t0 + i * d / 6, 1, 50) for i in range(1, 6)]
# 7. praia: perseguição, e desmonta
a, b = q(26.04), q(28.5); mar(a, q(33.35), .6); pulso(a, b, [D, D, F, D, G, F, Eb, D], 20, .8, 1.15, 2); almofada([D * 2, A * 2, F * 4], a, b, .55, 1.6, .05, .1); rugido(q(27.0), 1.0, .5)
for i in range(4): impacto(a + (i + .5) * (b - a) / 4, .35, 34)
t0 = q(28.92); u = eixo(t0 - b); poe(b, varre(np.linspace(520, 90, len(u))) * .28 * np.linspace(.4, 1, len(u)), 1, 0, .4); impacto(t0, .9); gosma(t0, 2, .5); poe(t0, faixa(.9, 300, 7000) * np.exp(-eixo(.9) * 5), 1.2, 0, .4)
u = eixo(1.1); poe(t0 + .12, varre(120 + 75 * np.sin(P2 * 4.1 * u) * np.exp(-u * 2.2)) * np.exp(-u * 3) * .5, 1, 0, .3)
for x in (30.17, 30.61, 31.05): gosma(q(x), 1.1, .2); u = eixo(.5); poe(q(x) + .05, varre(210 + 90 * np.sin(P2 * 7 * u) * np.exp(-u * 5)) * np.exp(-u * 8) * .5, .9, -.3, .3)
almofada([146.8, 174.6, 220], q(29.6), q(31.5), .22, 2.4, .3, .3)
# 8. a maré sobe, e tudo recomeça
a, b = q(31.56), q(33.35); d = b - a; poe(a, faixa(d, 60, 900) * np.linspace(.2, 1.1, int(d * R)), 1.1); [coracao(a + .15 + i * (d - .2) / 3.2, .7 + i * .18) for i in range(3)]; almofada([D * 2, Eb * 4], a, b, .6, 1.6, .5, .1); impacto(q(32.45), .55); rugido(q(32.5), .85, .35)
a = b; b = DUR; mar(a, b, 1.1); impacto(a, .4); almofada([D, D * 2, Eb * 4], a, b, .8, 1.5, .4, .05); subida(a, b - .02, 60, 420, .9); poe(q(34.2), faixa(b - q(34.2), 300, 5000) * np.linspace(0, 1, len(eixo(b - q(34.2)))), .55); rugido(q(34.3), b - q(34.3), .3)
exec(acabamento)
