# Trilha de cinema do filme "terra", feita só por código. Uso: python terra-som.py roteiro.json saida.wav
import json, sys, wave
import numpy as np
R = 44100; r = json.load(open(sys.argv[1])); C = r['cenas']; DUR = C[-1]['fim']; N = int(DUR * R) + 1
ENSAIO = [0, 2.406, 9.317, 14.772, 17.922, 19.456, 24.939, 29.196, 31.445]; VOZ = [c['inicio'] for c in C] + [DUR]
q = lambda t: float(np.interp(t, ENSAIO, VOZ))          # relógio de ensaio -> relógio da voz
rng = np.random.default_rng(7); L = np.zeros((N, 2)); ECO = np.zeros((N, 2)); P2 = 2 * np.pi
def eixo(d): return np.arange(int(d * R)) / R
def poe(t, x, v=1, pan=0., eco=0.):
    i = int(t * R); x = x[max(0, -i):]; i = max(0, i); x = x[:max(0, N - i)]
    if x.ndim == 1:
        p = np.broadcast_to(np.asarray(pan, float), (len(x),)) if np.ndim(pan) == 0 else pan[:len(x)]; a = (p + 1) * np.pi / 4; x = np.stack([x * np.cos(a), x * np.sin(a)], 1) * 1.2
    L[i:i + len(x)] += x * v; ECO[i:i + len(x)] += x * v * eco
def faixa(d, lo, hi):                                    # ruído filtrado entre lo e hi (Hz)
    n = int(d * R); f = np.fft.rfft(rng.standard_normal(n)); h = np.fft.rfftfreq(n, 1 / R); f *= 1 / (1 + (lo / np.maximum(h, 1)) ** 4) / (1 + (h / hi) ** 4); x = np.fft.irfft(f, n); return x / (x.std() + 1e-9) * .25
def curva(d, *p): t = eixo(d); return np.interp(t, [a for a, _ in p], [b for _, b in p])
def varre(f): return np.sin(P2 * np.cumsum(f) / R)
def corda(f, d, v=1):                                    # corda grave: serras desafinadas e abafadas
    t = eixo(d); s = sum(np.sin(P2 * f * dt * k * t + k * j) / k ** 1.7 for j, dt in enumerate((.996, 1, 1.0045)) for k in range(1, 9)); return s * v * .16
def almofada(notas, a, b, v, brilho=1.7, ataque=.5, solta=.6):
    d = b - a; t = eixo(d); e = np.minimum(1, t / ataque) * np.minimum(1, (d - t) / solta)
    for i, f in enumerate(notas):
        for lado in (-1, 1): poe(a, sum(np.sin(P2 * f * (1 + lado * .0023) * k * t + i * k + lado) / k ** brilho for k in range(1, 7)) * e * .1, v, lado * .7, .5)
def impacto(t, v=1, grave=38):
    d = 2.6; u = eixo(d); poe(t, varre(grave + 95 * np.exp(-u * 16)) * np.exp(-u * 1.9), .95 * v, 0, .12); poe(t, faixa(d, 60, 900) * np.exp(-u * 5), 1.5 * v, 0, .35); poe(t, faixa(d, 1500, 9000) * np.exp(-u * 14), .8 * v, 0, .5)
    for f in (73.4, 110, 146.8, 155.6): poe(t, corda(f, d) * np.exp(-u * 2.6), .55 * v, 0, .5)
def tambor(t, v=1, f=62): u = eixo(.55); poe(t, varre(f + 70 * np.exp(-u * 34)) * np.exp(-u * 8), .62 * v, 0, .18); poe(t, faixa(.55, 200, 2400) * np.exp(-u * 26), .5 * v, 0, .3)
def estalo(t, v, p): u = eixo(.4); poe(t, faixa(.4, 180 + rng.random() * 500, 1500 + rng.random() * 3500) * np.exp(-u * (9 + rng.random() * 16)), v, p, .3)
def sopro(t, d, lo, hi, v, p0=0, p1=0, pico=.6): poe(t, faixa(d, lo, hi) * curva(d, (0, 0), (d * pico, 1), (d, 0)) ** 2, v, curva(d, (0, p0), (d, p1)), .25)
def subida(a, b, f0, f1, v): d = b - a; t = eixo(d); k = t / d; poe(a, varre(f0 * (f1 / f0) ** k) * k ** 2.2 * .3 + faixa(d, 500, 6000) * k ** 3 * .7, v, 0, .4)
def tique(t, v=1, f=2100): u = eixo(.09); poe(t, (np.sin(P2 * f * u) + .6 * np.sin(P2 * f * 1.51 * u)) * np.exp(-u * 75), .2 * v, 0, .5)
def sino(t, f, v): u = eixo(2.4); poe(t, sum(np.sin(P2 * f * m * u) * a * np.exp(-u * (2 + m)) for m, a in ((1, 1), (2.01, .4), (3.03, .2), (5.2, .08))), .15 * v, rng.random() - .5, .8)

D, F, G, A, Bb = 36.71, 43.65, 49, 55, 58.27
# 1. a Terra gira e trava
t0 = q(.86); d = t0; u = eixo(d); poe(0, faixa(d, 40, 420) * np.linspace(.6, 1, len(u)), 1.1, .5 * np.sin(u * 5)); poe(0, varre(np.linspace(52, 74, len(u))) * .4, .8); subida(0, t0, 160, 620, .55); impacto(t0, 1); almofada([D * 2, A * 2], t0, q(2.45), .55, 1.9, .05, .3)
# 2. agora mesmo... tensão que cresce até 1.400 km/h
a, b = q(2.4), q(9.317); passo = (b - a) / 28
almofada([D * 2, F * 4, A * 4], a, a + passo * 14, .5); almofada([Bb, F * 4, D * 8], a + passo * 14, a + passo * 21, .55); almofada([G * 2, D * 8, Bb * 4], a + passo * 21, b, .62)
for i in range(28):
    n = [D, D, D, A, D, D, F, A][i % 8] * 2 * (1 if i < 14 else .794 if i < 21 else 1.335); u = eixo(passo * .95); poe(a + i * passo, corda(n, passo * .95) * np.exp(-u * 7) * np.minimum(1, u * 250), .7 + i * .022, (-1) ** i * .35, .2)
    tique(a + i * passo, .25 + .02 * i, 2600 if i % 2 else 1900)
    if i % 4 == 0 and i >= 14: tambor(a + i * passo, .8)
s = q(6.36); d = b - s; poe(s, faixa(d, 150, 1800) * curva(d, (0, .1), (d, 1)) ** 1.4, 1.1, .55 * np.sin(eixo(d) * 2.4)); subida(s, b, 110, 880, .7); sopro(q(4.0), .5, 300, 4000, .5, -.8, .8); sopro(q(6.2), .5, 300, 4000, .6, .8, -.8)
# 3. o chão trava, tudo voa
t0 = q(9.817); poe(q(9.317), varre(curva(t0 - q(9.317), (0, 210), (t0 - q(9.317), 60))) * .25, .9); impacto(t0, 1.25)
b = q(14.772); d = b - t0; e = curva(d, (0, .2), (1.6, .55), (3, 1), (d, .8)); poe(t0, faixa(d, 28, 160) * e, 1.8); poe(t0, faixa(d, 250, 2600) * e, .5, .4 * np.sin(eixo(d) * 3))
passo = (b - t0) / 20
for i in range(1, 20):
    tambor(t0 + i * passo, [1, .35, .6, .35][i % 4] * .95, 58 if i % 4 else 48); n = [D, D, F, D, G, F, D, A][i % 8] * 2; u = eixo(passo); poe(t0 + i * passo, corda(n, passo) * np.exp(-u * 5), 1, (-1) ** i * .4, .2)
almofada([D * 2, A * 2, D * 4, F * 4], t0 + .3, t0 + d * .5, .7, 1.4); almofada([Bb, F * 2, D * 4, Bb * 4], t0 + d * .5, b, .8, 1.4)
for _ in range(95): x = rng.random() ** .7; estalo(q(11.2) + x * (b - q(11.2)), .2 + rng.random() * .5, rng.random() * 1.8 - .9)
sopro(q(10.45), .5, 200, 5000, .8, -1, .6); sopro(q(12.1), .8, 90, 1400, 1.2, .9, -.9); sopro(q(12.7), .6, 90, 1400, 1.1, -.9, .9); impacto(q(13.3), .6)
# 4. vento
a, b = q(14.772), q(17.922); d = b - a; m = q(16.16) - a; e = curva(d, (0, .12), (m, .8), (m + .08, 1), (d, .9)); u = eixo(d); g = .75 + .25 * np.sin(u * 7 + 2 * np.sin(u * 3.1))
poe(a, faixa(d, 60, 500) * e, 1.6); poe(a, faixa(d, 400, 2400) * e * g, 1.1, .7 * np.sin(u * 2.7)); f = 520 + 170 * np.sin(u * 2.9) + 90 * np.sin(u * 7.3); poe(a, varre(f) * e ** 2 * .07 * g, 1, -.4, .5); poe(a, varre(f * 1.49) * e ** 2 * .05, 1, .5, .5); impacto(a + m, .85)
almofada([D * 2, A * 2, 311.1 / 2], a, b, .6, 1.5)
for i in range(6): tambor(a + i * d / 6, .5 + .07 * i, 50)
# 5. onda
a, b = q(17.922), q(19.456); d = b - a; e = curva(d, (0, .35), (d, 1.15)); poe(a - .3, faixa(d + .3, 24, 130) * curva(d + .3, (0, 0), (d + .3, 1.3)), 2.3); poe(a, faixa(d, 130, 1100) * e, 1.3); poe(a, faixa(d, 1500, 9000) * e, .35)
for f in (D, A, D * 2, 77.8): poe(a, corda(f, d) * curva(d, (0, .4), (d, 1)), 1.1, 0, .3)
# 6. polo: o silêncio
a, b = q(19.456), q(24.939); d = b - a; poe(a, faixa(d, 250, 1100) * curva(d, (0, 0), (.7, 1), (d, .7)) * (.7 + .3 * np.sin(eixo(d) * 1.7)), .16, .4 * np.sin(eixo(d)))
almofada([146.8, 220, 329.6], a, a + d * .55, .42, 2.4, .7); almofada([116.5, 233.1, 349.2], a + d * .5, b, .42, 2.4, .7)
for i, f in enumerate((1174.7, 880, 1318.5, 1760, 1396.9, 1174.7, 932.3, 1396.9, 1760)): sino(a + .25 + i * d / 9.3, f, .55)
v = q(23.72); u = eixo(1.05); poe(v, (varre(np.interp(u, [0, .5, .6, 1.05], [330, 300, 205, 170])) * .22 + faixa(1.05, 200, 2500) * .7) * np.interp(u, [0, .5, 1.05], [0, 1, 0]) ** 2, .75, np.linspace(-1, 1, len(u)), .3); impacto(q(24.82), .16); [estalo(q(24.84) + i * .06, .1, .8) for i in range(4)]
# 7. a Terra volta, segundo tranco
a = q(24.939); t0 = q(25.959); poe(a, corda(D, t0 - a) * curva(t0 - a, (0, .2), (t0 - a, 1)), 1, 0, .3); subida(a, t0, 70, 420, .8); impacto(t0, 1); d = q(27.1) - t0; poe(t0, faixa(d, 60, 700) * curva(d, (0, .3), (d, 1)), 1.3, .7 * np.sin(eixo(d) * 6)); poe(t0, varre(np.linspace(50, 96, int(d * R))) * .4, .8)
a = q(27.1); t0 = q(27.92); almofada([146.8, 185, 220], a, t0, .5, 2.2, .1, .05); sino(a + .1, 1480, .8); sino(a + .3, 1760, .8); impacto(t0, 1.35)
b = q(29.196); d = b - t0; poe(t0, faixa(d, 30, 200) * curva(d, (0, 1), (d, .4)), 1.7); poe(t0, faixa(d, 300, 4000) * curva(d, (0, 1), (d, .2)), .8, curva(d, (0, .8), (d, -.8)))
for i in range(1, 6): tambor(t0 + i * d / 6, .8, 50)
for _ in range(34): estalo(t0 + rng.random() * d, .2 + rng.random() * .4, rng.random() * 1.8 - .9)
# 8. o relógio
a = q(29.196); almofada([D * 2, A * 2, F * 4], a, DUR - .05, .4, 2, .3, .2); [tique(a + i * (q(30.176) - a) / 2, 1.6, 1500) for i in range(2)]
t0 = q(30.176); u = eixo(.5); poe(t0, np.sign(np.sin(P2 * 988 * u)) * .1 * np.exp(-u * 7), 1, 0, .6); impacto(t0, .55); subida(q(30.45), DUR - .03, 120, 700, .8)
# eco de sala grande + acabamento
n = int(1.7 * R); w = np.stack([faixa(1.7, 150, 5200), faixa(1.7, 150, 5200)], 1) * np.exp(-eixo(1.7) * 3.4)[:n, None]; w /= np.sqrt((w ** 2).sum(0)); z = N + n; ECO = np.fft.irfft(np.fft.rfft(ECO, z, axis=0) * np.fft.rfft(w, z, axis=0), z, axis=0)[:N]
X = L + ECO * .55; X = np.tanh(X / np.percentile(np.abs(X), 99.7) * 1.15) * .9; X[-int(.03 * R):] *= np.linspace(1, 0, int(.03 * R))[:, None]
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((X * 32767).astype('<i2').tobytes()); w.close()
