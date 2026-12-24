# Trilha de cinema do filme "fenrir", feita só por código. Uso: python fenrir-som.py roteiro.json saida.wav
import os, sys
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'terra-som.py')).read()
exec(src[:src.index('# 1. a Terra gira e trava')].replace("ENSAIO = [0, 2.406, 9.317, 14.772, 17.922, 19.456, 24.939, 29.196, 31.445]", "ENSAIO = [c['inicio'] for c in C] + [DUR]"))
I = VOZ
def rosna(t, d, v=1, f=62): u = eixo(d); m = np.sin(2 * np.pi * np.cumsum(23 + 6 * np.sin(u * 5)) / R) * .5 + .5; e = np.minimum(1, u / .12) * np.minimum(1, (d - u) / .25); poe(t, (varre(f + 9 * np.sin(u * 7)) * .6 + varre(f * 2.02 + 14 * np.sin(u * 6)) * .35 + faixa(d, 90, 900) * .55) * (m ** 2 + .12) * e, v, 0, .25)
def urro(t, d, v=1): u = eixo(d); f = np.interp(u, [0, d * .18, d * .6, d], [120, 230, 200, 90]); e = np.minimum(1, u / .06) * np.minimum(1, (d - u) / (d * .45)); g = 1 + .35 * np.sin(2 * np.pi * 31 * u); poe(t, (varre(f) * .5 + varre(f * 1.51) * .3 + varre(f * .5) * .5 + faixa(d, 250, 2600) * .55) * g * e, v, .1, .5); rosna(t, d, v * .8, 74)
def metal(t, v=1, f=1): d = 1.3; u = eixo(d); poe(t, sum(np.sin(2 * np.pi * f * h * u) * np.exp(-u * (4 + i * 1.6)) / (1 + i * .5) for i, h in enumerate((523, 1187, 1931, 2799, 3907, 5231))) * .3 + faixa(d, 2500, 9000) * np.exp(-u * 26) * .7, v, 0, .35)
def quebra(t, v=1): metal(t, v, .8); metal(t + .02, v * .7, 1.27); impacto(t, v); [metal(t + .12 + rng.random() * .7, .1 + rng.random() * .2, 1 + rng.random() * 1.4) for _ in range(12)]
def tensa(a, b, v=1): [metal(a + rng.random() * (b - a), v * (.06 + .1 * rng.random()), .7 + rng.random()) for _ in range(int((b - a) * 9))]
def vento(a, b, v=.4): d = b - a; u = eixo(d); poe(a, faixa(d, 300, 1300) * (.6 + .4 * np.sin(u * 2.1 + a)) * np.minimum(1, u / .3) * np.minimum(1, (d - u) / .3), v, .6 * np.sin(u * .9))
def guerra(a, b, passo, v=.8): [tambor(a + i * passo, v * (1 if i % 4 == 0 else .55), 52 if i % 4 else 44) for i in range(int((b - a) / passo))]
def canto(notas, a, b, v=.4): almofada(notas, a, b, v, 1.8, .15, .25)
Bb = 116.5
# 1. arrebenta; a fita
rosna(.05, .85, 1.1); tensa(0, .9, 1.2); subida(0, .92, 90, 460, .7); quebra(.92, 1.25); urro(.98, 1.3, 1.3); vento(0, I[1], .35); guerra(1.2, 2.3, .29, .8)
canto([D * 2, A * 2, D * 4], 2.3, I[1], .45); sopro(2.1, .5, 300, 5000, .5, -.7, .7); [sino(2.45 + i * .26, f, .42) for i, f in enumerate((1174.7, 1396.9, 1760, 2093, 1760, 1396.9, 1174.7, 1396.9, 1760, 2349, 1760, 1396.9))]; impacto(2.9, .5); rosna(3.6, 1.4, .4)
# 2. o filhote cresce
a = I[1]; canto([146.8, 220, 293.7], a, a + 1.6, .4); canto([Bb, 174.6, 233], a + 1.5, a + 3.6, .5); canto([D * 2, A * 2, 146.8, 155.6], a + 3.5, I[2], .55); vento(a, I[2], .25); [sino(a + .1 + i * .24, f, .35) for i, f in enumerate((880, 1174.7, 1396.9, 1174.7, 880, 1046.5))]
for i, s in enumerate((1.55, 2.2, 2.85)): tambor(a + s, .9 + i * .3, 60 - i * 8); sopro(a + s - .12, .4, 120, 1600, .6 + i * .15, 0, 0); rosna(a + s + .05, .55 + i * .15, .5 + i * .35, 96 - i * 16)
rosna(9.3, 1.9, 1, 48); guerra(9.3, I[2], .5, .6)
# 3. quebrou, quebrou
a = I[2]; vento(a, I[3], .3); tensa(a + .2, a + 1.95, 1.1); rosna(a + .3, 1.5, .7); guerra(a, a + 1.9, .29, .75); subida(a + .6, a + 1.95, 90, 400, .6); quebra(a + 1.95, 1.05); urro(a + 2.0, .7, .9); tensa(a + 2.65, a + 3.95, 1.5); rosna(a + 2.75, 1.1, .8, 50); guerra(a + 2.65, a + 3.9, .29, .95); subida(a + 2.7, a + 3.95, 80, 460, .8); quebra(a + 3.95, 1.4); urro(a + 4.0, 1.1, 1.2); canto([D * 2, A * 2, F * 4], a, I[3], .4)
# 4. forja
a, b = I[3], I[4]; d = b - a; u = eixo(d); poe(a, faixa(d, 40, 420) * (.8 + .2 * np.sin(u * 7)), .8); [estalo(a + rng.random() * d, .12 + rng.random() * .2, rng.random() * 1.6 - .8) for _ in range(40)]; [metal(a + h, .85, 1.0 if i % 2 else 1.12) for i, h in enumerate((.25, .85, 1.45, 2.05))]; canto([D * 2, A * 2, 146.8], a, a + 2.4, .4); canto([Bb, 174.6, 233, 293.7], a + 2.3, a + 5, .45); canto([130.8, 196, 261.6, 329.6], a + 4.9, b, .45); [sino(a + 2.4 + i * .2, f, .3) for i, f in enumerate((880, 1046.5, 1174.7, 1396.9, 1760, 2093, 1760, 1396.9) * 3)][:0]
for s, n in ((3.75, 1174.7), (5.0, 1396.9), (6.4, 1760)): sopro(a + s - .15, .35, 500, 6000, .5, -.5, .5); sino(a + s, n, 1); sino(a + s + .09, n * 1.5, .6)
# 5. desconfia
a = I[4]; vento(a, I[5], .3); canto([D * 2, 110, 155.6], a, I[5], .45); rosna(a + .7, .9, .7); [tambor(a + i * .82, .6, 42) for i in range(6)]; rosna(26.1, 1.8, .45, 54); rosna(27.95, 1.3, 1.1, 58); subida(27.4, 28.4, 80, 300, .5)
# 6. só Tyr
a = I[5]; vento(a, I[6], .5); canto([110, 146.8, 174.6], a, 31.1, .35); canto([Bb, 174.6, 233, 293.7], 31.0, I[6], .55); tambor(31.95, 1.1, 40); sopro(31.0, .6, 120, 1500, .5, -.4, .4); impacto(31.97, .45)
# 7. a fita segura; a mão
a = I[6]; rosna(a, 1.9, 1); tensa(a, a + .7, .3); [sino(a + .72 + i * .05, f, .6) for i, f in enumerate((1174.7, 1480, 1760, 2349))]; impacto(a + .72, .8); vento(a, 36.7, .3); canto([D * 2, A * 2, 185], a + .7, a + 2.1, .45); canto([146.8, 185, 220, 293.7], a + 2.1, 35.2, .5); [tambor(a + 2.15 + i * .18, .5, 75) for i in range(3)]; canto([D * 2, 103.8, 146.8], 35.2, 36.7, .55); rosna(35.3, 1.35, .8, 46); subida(35.4, 36.7, 70, 520, .9); [tambor(35.3 + i * .35, .8, 40) for i in range(4)]; impacto(36.7, 1.5); poe(36.7, faixa(.16, 700, 7000) * np.exp(-eixo(.16) * 34), 1.4)
# 8. o dia de Tyr; o olho
a = I[7]; vento(a, DUR, .25); canto([146.8, 220, 293.7], a, a + 1.6, .42); canto([Bb, 174.6, 233, 349.2], a + 1.5, a + 3.4, .5); canto([130.8, 196, 261.6, 329.6], a + 3.3, 42.4, .5); poe(a + 1.45, faixa(.45, 1200, 7000) * np.sin(np.pi * eixo(.45) / .45), .7); impacto(a + 1.78, .6); sino(a + 1.8, 1174.7, 1); sino(a + 1.9, 1760, .8); canto([146.8, 185, 220], 42.3, 44.0, .42); [sino(42.45 + i * .24, f, .4) for i, f in enumerate((1174.7, 1480, 1760, 1480, 1174.7, 1480))]; canto([D * 2, 103.8, 155.6], 43.95, DUR, .6); rosna(44.0, .85, 1.2, 50); impacto(43.98, .8)
exec(src[src.index('# eco de sala grande'):])
