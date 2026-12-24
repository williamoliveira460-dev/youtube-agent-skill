// Animeverso: Kai, Nix, o gato e os cenários de espaço. Visual de anime feito por código:
// sombra em degraus (toon) e contorno escuro em volta de cada peça.
import * as T from 'three';
import { tela } from './avatares.mjs';
import cidade from './cidade.mjs';
import norte from './norte.mjs';
const PI = Math.PI, ch = {}, memo = (k, f) => ch[k] ??= f(), mix = (a, b, k) => a + (b - a) * k, cl = x => Math.min(1, Math.max(0, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x) };
let s0 = 77; const rnd = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
const degraus = memo('deg', () => { const t = new T.DataTexture(new Uint8Array([135, 205, 255]), 3, 1, T.RedFormat); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t });
const tom = (c, map) => memo('t' + c + (map?.uuid || ''), () => new T.MeshToonMaterial({ color: c, gradientMap: degraus, map: map || null }));
const luz = (c, o = 1) => memo('l' + c + o, () => new T.MeshBasicMaterial({ color: c, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o === 1 }));
const traco = (e, cor = '#1a1430') => memo('o' + e + cor, () => { const m = new T.MeshBasicMaterial({ color: cor, side: T.BackSide }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(normal) * ${e.toFixed(4)};`) }; m.customProgramCacheKey = () => 'traco' + e; return m });
const grupo = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g };
// peça com contorno; e = grossura do traço (0 tira)
const peca = (g, geo, m, x = 0, y = 0, z = 0, e = .012) => { const k = new T.Mesh(geo, typeof m === 'string' ? tom(m) : m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; if (e) { const o = new T.Mesh(geo, traco(e)); k.add(o) } g.add(k); return k };
const esf = r => memo('e' + r, () => new T.SphereGeometry(r, 36, 26)), cap = (r, h) => memo('c' + r + h, () => new T.CapsuleGeometry(r, h, 8, 20)), cil = (a, b, h) => memo('y' + a + b + h, () => new T.CylinderGeometry(a, b, h, 28)), cone = (r, h, n = 14) => memo('k' + r + h + n, () => new T.ConeGeometry(r, h, n));
// pedaço de esfera virado para a frente, onde o rosto é pintado
const mascara = (r, lx, y0, ly) => memo(`m${r},${lx},${y0},${ly}`, () => new T.SphereGeometry(r, 32, 24, PI / 2 - lx / 2, lx, y0, ly));
const pintura = (k, f, w = 512) => memo('p' + k, () => new T.MeshBasicMaterial({ transparent: true, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, map: tela(w, w, f) }));

// ---------- Kai ----------
function rostoKai(e, iris = ['#123a9c', '#2f8bff', '#8ff0ff']) {
  return pintura('kai' + e + iris[0], g => {
    g.lineCap = g.lineJoin = 'round'; const X = '#1c1626', l = (w, c, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); if (p.length === 6) g.quadraticCurveTo(p[2], p[3], p[4], p[5]); else g.lineTo(p[2], p[3]); g.stroke() };
    const grande = e === 'susto', fechado = e === 'dormindo' || e === 'feliz', semi = e === 'desconfiado' || e === 'serio' || e === 'bravo';
    for (const s of [-1, 1]) {
      const x = 256 + s * 102, y = 262, w = grande ? 50 : 46, h = grande ? 74 : semi ? 48 : 64;
      if (fechado) { const d = e === 'feliz' ? -34 : 26; l(13, X, x - 44, y + 8, x, y + 8 + d * 1.4, x + 44, y + 8) }
      else {
        g.save(); g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.clip(); if (semi) { g.fillStyle = 'rgba(60,50,110,.25)'; g.fillRect(x - w, y - h, w * 2, 18) }
        const d = e === 'desconfiado' ? 14 : 0, k = grande ? .55 : 1, a = g.createLinearGradient(0, y - 52, 0, y + 56); a.addColorStop(0, iris[0]); a.addColorStop(.55, iris[1]); a.addColorStop(1, iris[2]); g.fillStyle = a; g.beginPath(); g.ellipse(x + d, y + 4, 35 * k, 54 * k, 0, 0, 7); g.fill();
        g.fillStyle = '#0a1238'; g.beginPath(); g.ellipse(x + d, y + 2, 15 * k, 25 * k, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + d - 13 * k, y - 20 * k, 12 * k, 15 * k, 0, 0, 7); g.ellipse(x + d + 14 * k, y + 24 * k, 6 * k, 7 * k, 0, 0, 7); g.fill(); g.restore();
        l(15, X, x - w - 3, y - h * .35, x, y - h * 1.36, x + w + 3, y - h * .35); l(8, X, x + s * w, y - h * .35, x + s * (w + 15), y - h * .62); l(5, X, x - 20, y + h, x, y + h + 3, x + 20, y + h)
      }
      const q = e === 'bravo' || e === 'serio' ? 22 : e === 'triste' || grande ? -16 : 0, by = grande ? 142 : 168; l(12, X, x - s * 40, by + q, x, by - 14, x + s * 42, by - q * .4)
    }
    g.fillStyle = 'rgba(255,110,110,.28)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(256 + s * 128, 350, 28, 13, 0, 0, 7); g.fill() }
    l(5, '#a8644c', 254, 332, 262, 338, 256, 342);
    if (grande) { g.fillStyle = '#7a2130'; g.beginPath(); g.ellipse(256, 408, 25, 33, 0, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = X; g.stroke() }
    else if (e === 'feliz' || e === 'sorrisao') { g.beginPath(); g.moveTo(204, 382); g.quadraticCurveTo(256, 396, 308, 382); g.quadraticCurveTo(296, 446, 256, 446); g.quadraticCurveTo(216, 446, 204, 382); g.fillStyle = '#8a2233'; g.fill(); g.lineWidth = 7; g.strokeStyle = X; g.stroke(); g.fillStyle = '#fff'; g.fillRect(222, 389, 68, 11) }
    else if (e === 'triste' || e === 'bravo') l(8, X, 226, 408, 256, 388, 286, 408); else if (semi) l(8, X, 230, 400, 256, 402, 284, 394); else l(8, X, 218, 388, 256, 412, 294, 388);
  });
}
export function kai() {
  const G = new T.Group(), c = G.corpo = grupo(G); G.p = {}; G.alt = 2.25; const parte = (n, x, y, z) => { const g = grupo(c, x, y, z); g.base = g.position.clone(); return G.p[n] = g };
  const PELE = '#ffd9bd', CAB = '#262338', AZ = '#1d3270', BR = '#f6f8ff', CI = '#39d8ff', OU = '#ffc83a', ESC = '#2b2d42';
  // cabeça
  const h = parte('cab', 0, 1.5, 0), cr = peca(h, esf(.34), PELE, 0, .33, 0); cr.scale.set(.96, 1.04, .94); peca(h, cil(.085, .095, .16), PELE, 0, -.02, 0, .008);
  const f = new T.Mesh(mascara(.347, 2.1, .78, 1.72), rostoKai('normal')); f.position.copy(cr.position); f.scale.copy(cr.scale); h.add(f); G.rosto = e => { f.material = rostoKai(e || 'normal') };
  for (const s of [-1, 1]) peca(h, esf(.07), PELE, s * .325, .29, 0, .009).scale.set(.5, 1.1, .8);
  const touca = peca(h, memo('touca', () => new T.SphereGeometry(.385, 32, 20, 0, 7, 0, 1.45)), CAB, 0, .37, -.035); touca.rotation.x = -.42;
  const nuca = peca(h, esf(.33), CAB, 0, .3, -.09); nuca.scale.set(1.04, 1, .86);
  // mechas: [x, y, z, inclina frente, inclina lado, raio, comprimento, azul]
  const M = (x, y, z, rx, rz, r, l, m = CAB) => { const k = peca(h, cone(r, l, 10), m, x, y, z, m === CAB ? .011 : .009); k.rotation.set(rx, 0, rz); k.scale.z = .55; return k };
  for (const [x, l, rz] of [[-.25, .27, -.25], [-.14, .31, -.12], [-.02, .25, .1], [.24, .28, .28]]) M(x, .56, .29 - Math.abs(x) * .32, PI - .22, rz, .085, l);
  M(.115, .56, .285, PI - .5, .14, .062, .4, luz(CI)); M(.14, .73, .12, -.35, -.35, .06, .34, luz(CI));
  for (const s of [-1, 1]) { M(s * .335, .4, .07, PI, s * .1, .075, .36); M(s * .36, .5, -.08, 0, -s * 1.9, .11, .34); M(s * .33, .3, -.2, 0, -s * 2.2, .11, .34) }
  for (const [x, y, z, rx, rz, l] of [[-.2, .76, .05, .1, .75, .36], [.02, .82, .02, -.1, -.1, .38], [.22, .75, .02, .1, -.8, .36], [-.1, .77, -.16, -.7, .35, .4], [.13, .76, -.18, -.8, -.4, .4], [0, .62, -.34, -1.35, 0, .4], [-.2, .5, -.32, -1.5, .5, .36], [.2, .5, -.32, -1.5, -.5, .36], [-.12, .24, -.34, -2.1, .3, .34], [.12, .24, -.34, -2.1, -.3, .34]]) M(x, y, z, rx, rz, .125, l);
  // tronco e jaqueta
  const t = parte('tronco', 0, 1.18, 0), perfil = memo('jaq', () => new T.LatheGeometry([[0, -.33], [.235, -.33], [.255, -.29], [.225, -.05], [.27, .14], [.225, .25], [.1, .29], [0, .29]].map(p => new T.Vector2(...p)), 32)), j = peca(t, perfil, BR); j.scale.z = .74;
  const faixa = peca(t, cil(.262, .262, .1), AZ, 0, -.28, 0, .009); faixa.scale.z = .76; const ombro = peca(t, memo('omb', () => new T.LatheGeometry([[.276, .1], [.279, .15], [.234, .262], [.11, .3]].map(p => new T.Vector2(...p)), 32)), new T.MeshToonMaterial({ color: AZ, gradientMap: degraus, side: 2 }), 0, 0, 0, 0); ombro.scale.z = .76;
  const cx = (g, w, a, d, m, x, y, z, e = .008) => peca(g, memo(`q${w},${a},${d}`, () => new T.BoxGeometry(w, a, d)), m, x, y, z, e);
  cx(t, .13, .5, .03, ESC, 0, -.03, .185, 0); for (const s of [-1, 1]) { const b = cx(t, .035, .52, .04, AZ, s * .075, -.03, .188, .005); b.rotation.x = -.02; const go = cx(t, .15, .16, .05, AZ, s * .1, .25, .13); go.rotation.set(-.35, s * .5, -s * .5) }
  for (const s of [-1, 1]) cx(t, .1, .02, .02, luz(CI), s * .17, -.12, .155, 0).rotation.y = s * .5;
  // bússola dourada
  for (const s of [-1, 1]) { const k = cx(t, .012, .25, .012, OU, s * .042, .13, .213, 0); k.rotation.z = -s * .33 } const bu = grupo(t, 0, -.015, .225); for (const [r, d, m] of [[.066, .035, OU], [.05, .04, '#fffbe8']]) peca(bu, cil(r, r, d), m, 0, 0, 0, m === OU ? .009 : 0).rotation.x = PI / 2; const ag = cx(bu, .012, .07, .006, '#e8324a', 0, 0, .024, 0); ag.rotation.z = -.7; G.agulha = ag;
  for (const s of [-1, 1]) {
    const b = parte(s < 0 ? 'be' : 'bd', s * .285, 1.39, 0); peca(b, esf(.105), AZ, 0, 0, 0); peca(b, cap(.082, .22), BR, 0, -.18, 0); peca(b, cil(.1, .1, .07), AZ, 0, -.33, 0, .009); cx(b, .02, .2, .012, luz(CI), s * .082, -.16, 0, 0);
    peca(b, cap(.066, .06), ESC, 0, -.43, 0, .009); peca(b, esf(.062), PELE, 0, -.52, .01, .009).scale.set(.85, 1.05, .95); peca(b, esf(.028), PELE, -s * .055, -.49, .035, .006);
    const p = parte(s < 0 ? 'pe' : 'pd', s * .115, .87, 0); peca(p, cap(.108, .34), ESC, 0, -.24, 0); peca(p, cil(.108, .118, .3), BR, 0, -.62, 0); peca(p, cil(.124, .124, .06), AZ, 0, -.48, 0, .009); const pe = peca(p, cap(.09, .12), AZ, 0, -.79, .06); pe.rotation.x = PI / 2; pe.scale.set(1.1, 1, .85); cx(p, .19, .035, .3, luz(CI), 0, -.855, .06, 0)
  }
  G.vivo = ({ t: q }) => { ag.rotation.z = -.7 + Math.sin(q * 3) * .4 }; return G;
}

// ---------- Nix ----------
function visorNix(e) {
  return pintura('nix' + e, g => {
    g.fillStyle = '#0c1230'; g.beginPath(); g.roundRect(30, 120, 452, 270, 130); g.fill(); g.strokeStyle = '#2b3a78'; g.lineWidth = 10; g.stroke(); g.fillStyle = g.strokeStyle = '#3df0ff'; g.shadowColor = '#3df0ff'; g.shadowBlur = 26; g.lineCap = 'round'; g.lineWidth = 24;
    for (const s of [-1, 1]) { const x = 256 + s * 112, y = 252; g.beginPath(); if (e === 'feliz' || e === 'sorrisao') { g.arc(x, y + 24, 44, PI * 1.1, PI * 1.9); g.stroke() } else if (e === 'dormindo') { g.moveTo(x - 40, y); g.lineTo(x + 40, y); g.stroke() } else if (e === 'susto') { g.arc(x, y, 42, 0, 7); g.lineWidth = 18; g.stroke() } else if (e === 'desconfiado') { g.roundRect(x - 44, y - 8, 88, 40, 18); g.fill() } else { g.ellipse(x, y, 36, 54, 0, 0, 7); g.fill(); g.save(); g.shadowBlur = 0; g.fillStyle = '#eaffff'; g.beginPath(); g.arc(x - 11, y - 18, 12, 0, 7); g.fill(); g.restore() } }
  });
}
export function nix() {
  const G = new T.Group(), c = G.corpo = grupo(G); G.p = {}; G.quad = 1; G.alt = 1.0; const parte = (n, x, y, z) => { const g = grupo(c, x, y, z); g.base = g.position.clone(); return G.p[n] = g }, BR = '#f4f7ff', CZ = '#aebadb', CI = '#3df0ff', AZ = '#2a5fff';
  const t = parte('tronco', 0, .36, 0), co = peca(t, cap(.155, .24), BR); co.rotation.x = PI / 2; const pt = peca(t, esf(.13), CZ, 0, -.01, .2, 0); pt.scale.set(.9, .95, .8); const nu = peca(t, cil(.045, .045, .03), luz(CI), 0, .02, .305, 0); nu.rotation.x = PI / 2; for (const z of [-.08, .06]) { const a = peca(t, memo('anel', () => new T.TorusGeometry(.157, .008, 8, 32)), luz(CI), 0, 0, z, 0); a.name = 'anel' }
  const h = parte('cab', 0, .56, .2), cr = peca(h, esf(.235), BR, 0, .1, .04); cr.scale.set(1.08, .9, .95); const v = new T.Mesh(mascara(.24, 2, .82, 1.5), visorNix('normal')); v.position.copy(cr.position); v.scale.copy(cr.scale); h.add(v); G.rosto = e => { v.material = visorNix(e || 'normal') };
  const fo = peca(h, esf(.075), BR, 0, .0, .245); fo.scale.set(1, .72, 1.05); peca(h, esf(.026), '#1b2348', 0, .025, .325, .005);
  G.orelhas = []; for (const s of [-1, 1]) { const o = grupo(h, s * .15, .24, .02); o.rotation.z = -s * .3; o.s = s; const a = peca(o, cone(.105, .36), BR, 0, .15, 0); a.scale.z = .5; const b = peca(o, cone(.062, .24), luz(CI), 0, .125, .03, 0); b.scale.z = .5; G.orelhas.push(o); peca(h, cil(.05, .05, .03), CZ, s * .25, .08, .02, .007).rotation.z = PI / 2 }
  for (const [n, x, z] of [['pe', -.09, .16], ['pd', .09, .16], ['be', -.09, -.16], ['bd', .09, -.16]]) { const p = parte(n, x, .3, z); peca(p, cap(.045, .12), BR, 0, -.09, 0, .009); peca(p, esf(.05), CZ, 0, -.17, 0, .008); const k = peca(p, esf(.056), AZ, 0, -.25, .012, .008); k.scale.set(1, .75, 1.2) }
  // cauda de luz
  const r = grupo(t, 0, .05, -.25); G.cauda = []; let q = r; for (let i = 0; i < 7; i++) { const s = grupo(q, 0, i ? .085 : 0, 0); const R = [.05, .075, .1, .115, .105, .075, .04][i]; peca(s, esf(R), luz(['#2a5fff', '#2f7bff', '#3399ff', '#37b8ff', '#3bd2ff', '#7ae9ff', '#d6fbff'][i]), 0, .04, 0, 0); peca(s, esf(+(R * 1.35).toFixed(3)), luz('#2f9bff', .16), 0, .04, 0, 0); G.cauda.push(s); q = s }
  G.vivo = ({ t: u, A }) => { G.cauda.forEach((s, i) => s.rotation.set(i ? .1 + Math.sin(u * 3 - i * .5) * .1 : -1.0, 0, Math.sin(u * (A === 'comemora' ? 9 : 3.4) - i * .55) * .17)); G.orelhas.forEach((o, i) => o.rotation.x = Math.max(0, Math.sin(u * 1.7 + i * 2) - .86) * 2.2) }; return G;
}

// ---------- gato do tamanho da Lua ----------
const pelo = () => memo('pelo', () => tela(512, 256, g => { g.fillStyle = '#ff9d3c'; g.fillRect(0, 0, 512, 256); for (let k = 0; k < 9; k++) { g.fillStyle = '#e2691c'; const y = 18 + k * 27; g.beginPath(); for (let x = 0; x <= 512; x += 8) g.lineTo(x, y + Math.sin(x * PI / 64 + k) * 5); for (let x = 512; x >= 0; x -= 8) g.lineTo(x, y + 9 + Math.sin(x * PI / 64 + k) * 5 + Math.sin(x * PI / 32 + k * 2) * 5); g.fill() } }));
function olhosGato(e, cores = ['#e9ff8a', '#5fdc4a', '#1d8f4a']) {
  return pintura('gato' + e + cores[0], g => {
    g.lineCap = 'round'; const X = '#3a1a10'; for (const s of e === 'um' || e === 'umfechado' ? [0] : [-1, 1]) {
      const x = 256 + s * 112, y = 256, k = s ? 1 : 2.4; if (e === 'dormindo' || e === 'umfechado' || e === 'feliz') { g.strokeStyle = X; g.lineWidth = 14 * k ** .6; g.beginPath(); g.moveTo(x - 56 * k, y); g.quadraticCurveTo(x, y + (e === 'feliz' ? -50 : 38) * k, x + 56 * k, y); g.stroke(); continue }
      const h = e === 'desconfiado' ? 40 : 66, a = g.createRadialGradient(x, y + 20 * k, 4, x, y, 70 * k); a.addColorStop(0, cores[0]); a.addColorStop(.6, cores[1]); a.addColorStop(1, cores[2]); g.fillStyle = a; g.beginPath(); g.ellipse(x, y, 60 * k, h * k, 0, 0, 7); g.fill(); g.lineWidth = 12 * k ** .6; g.strokeStyle = X; g.stroke();
      g.fillStyle = '#0d0a14'; g.beginPath(); g.ellipse(x, y, (e === 'susto' ? 11 : s ? 24 : 17) * k, h * .8 * k, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - 20 * k, y - 24 * k, 13 * k, 16 * k, 0, 0, 7); g.ellipse(x + 20 * k, y + 26 * k, 6 * k, 7 * k, 0, 0, 7); g.fill()
    }
  });
}
export function gato(bola) {
  const G = new T.Group(), c = G.corpo = grupo(G); G.p = {}; G.quad = 1; G.alt = 2.1; const P = tom('#ffffff', pelo()), OR = '#ff9d3c', CR = '#fff0d8', R = [];
  const parte = (x, y, z) => { const g = grupo(c, x, y, z); g.base = g.position.clone(); R.push(g); return g };
  const co = parte(0, .62, 0), b = peca(co, esf(.6), P); b.scale.set(1, 1.08, .92); peca(co, esf(.42), CR, 0, .08, .24, 0).scale.set(.85, 1.1, .85);
  const h = parte(0, 1.5, .12), cr = peca(h, esf(.52), P); cr.scale.set(1.12, .92, .96); const ol = new T.Mesh(mascara(.528, 2, .72, 1.5), olhosGato('normal')); ol.scale.copy(cr.scale); h.add(ol);
  for (const s of [-1, 1]) { peca(h, esf(.14), CR, s * .1, -.17, .43, .01).scale.set(1, .8, .7); for (let i = 0; i < 3; i++) { const w = peca(h, cil(.005, .003, .42), '#ffffff', s * .4, -.13 - i * .05, .4, 0); w.rotation.z = PI / 2 + s * (.18 - i * .18); w.rotation.y = -s * .35 } } peca(h, esf(.045), '#ff7f8c', 0, -.09, .53, .008).scale.set(1.2, .8, .7);
  const ore = [-1, 1].map(s => { const o = parte(s * .34, 1.9, .1); o.rotation.z = -s * .32; const a = peca(o, cone(.19, .36), OR, 0, .08, 0); a.scale.z = .55; const d = peca(o, cone(.115, .25), '#ffb3b0', 0, .07, .06, 0); d.scale.z = .4; return o });
  for (const s of [-1, 1]) { const p = parte(s * .2, .3, .5); peca(p, cap(.12, .28), OR); peca(p, esf(.15), CR, 0, -.2, .06).scale.set(1, .7, 1.2); const q = parte(s * .5, .22, .15); peca(q, esf(.27), OR).scale.set(.8, .85, 1.2); peca(q, esf(.15), CR, s * .02, -.13, .33).scale.set(1, .65, 1.2) }
  const ca = parte(.4, .2, -.35); G.cauda = []; let q = ca; for (let i = 0; i < 9; i++) { const s = grupo(q, 0, i ? .13 : 0, 0); peca(s, esf(i > 6 ? .1 : .115), i > 6 ? CR : i % 2 ? '#e2691c' : OR, 0, 0, 0, .012); G.cauda.push(s); q = s }
  // forma final: bola de pelo com um olho só
  const B = grupo(c, 0, 1, 0), bo = peca(B, esf(1), P), um = new T.Mesh(mascara(1.075, 1.3, 1.0, 1.15), olhosGato('umfechado')); B.add(um); { const n = 520, k = new T.InstancedMesh(cone(.07, .2, 6), tom('#ffffff'), n), o = new T.Object3D(), cor = new T.Color(); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996, d = new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); const noOlho = d.z > .62 && Math.abs(d.y) < .62 && Math.abs(d.x) < .62; o.position.copy(d).multiplyScalar(noOlho ? .9 : 1.03); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().add(new T.Vector3(rnd() - .5, rnd() - .7, rnd() - .5).multiplyScalar(.7)).normalize()); o.scale.setScalar(noOlho ? .01 : .8 + rnd() * .6); o.updateMatrix(); k.setMatrixAt(i, o.matrix); k.setColorAt(i, cor.set(Math.sin(y * 24) > .35 ? '#e2691c' : rnd() > .5 ? '#ff9d3c' : '#ffb055')) } k.frustumCulled = false; B.add(k) }
  let cara = 'normal'; G.rosto = e => { cara = e || 'normal' };
  G.vivo = ({ t, u, k, A, on }) => {
    G.cauda.forEach((s, i) => { s.rotation.z = (i ? .16 : -1.2) + Math.sin(t * 1.6 - i * .4) * .12 }); let e = cara; if (cara === 'acorda') e = on && k > .3 ? 'normal' : 'dormindo'; else if (Math.sin(t * 1.9) > .985) e = 'dormindo'; ol.material = olhosGato(e);
    const f = bola ? 1 : A === 'enrola' ? sm(k * 1.05) : 0; R.forEach(g => { g.visible = f < .97; const v = sm(f * 1.3); g.position.lerpVectors(g.base, new T.Vector3(0, 1, 0), v); g.scale.setScalar(Math.max(.001, 1 - v * .4)) });
    if (A === 'afunda') ore.forEach((o, i) => { const v = sm(k * 1.5 - i * .3); o.position.y = o.base.y - v * .36; o.scale.set(1 + v * .3, 1 - v * .45, 1) });
    if (!bola && A === 'enrola') ore.forEach(o => { o.visible = false });
    B.visible = f > .02; B.scale.setScalar(Math.max(.001, sm(f * 1.25) * (1 + .05 * Math.sin(f * 14)))); um.visible = f > .9; um.material = olhosGato(bola && (cara === 'acorda' ? k > .62 : cara !== 'dormindo') ? 'um' : 'umfechado'); if (bola) B.rotation.z = Math.sin(t * .9) * .08;
  };
  G.vivo({ t: 0, u: 0, k: 0, A: '', on: true }); return G;
}

// ---------- dragão ----------
const TEAL = '#1fb5a8', TEALE = '#14857f', CREME = '#fff0cf', OURO = '#ffc83a', OSSO = '#fff6e0', AMBAR = ['#fff3a0', '#ffc02e', '#e0701a'];
const fogoCor = ['#fff6b0', '#ffd23f', '#ff9a2a', '#ff5a1a'];
// jato de bolinhas: sai de (0,0,0) para a frente (+z)
function jato(g, n, cores, r = .1) { const l = Array.from({ length: n }, (_, i) => { const k = peca(g, esf(r), luz(cores[i % cores.length]), 0, 0, 0, 0); k.f = i / n; k.a = i * 2.4; k.castShadow = false; return k }); return (t, on, alc = 2.4, abre = .5) => l.forEach(k => { k.visible = on; if (!on) return; const q = (k.f + t * 1.5) % 1; k.position.set(Math.cos(k.a) * q * abre, Math.sin(k.a) * q * abre * .8 - q * q * .15, q * alc); k.scale.setScalar(.35 + Math.sin(q * PI) * 1.9) }) }
const formaAsa = memo('asa', () => { const p = new T.Shape(); p.moveTo(0, .1); p.quadraticCurveTo(.3, .75, .75, .8); p.quadraticCurveTo(1.5, .95, 2.1, .55); p.quadraticCurveTo(1.7, .42, 1.55, .02); p.quadraticCurveTo(1.25, .22, 1.02, -.28); p.quadraticCurveTo(.8, .02, .5, -.38); p.quadraticCurveTo(.3, -.12, 0, -.2); return new T.ExtrudeGeometry(p, { depth: .025, bevelEnabled: false, curveSegments: 10 }) });
const vara = (g, a, b, r, m, e = .01) => { const v = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), k = peca(g, cap(r, +v.length().toFixed(3)), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, e); k.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()); return k };
function asaDe(g, s, cor, osso) { const a = grupo(g); a.scale.x = s; peca(a, formaAsa, cor, 0, 0, 0, .014); for (const [p, q] of [[[0, 0, .02], [.75, .8, .02]], [[.75, .8, .02], [2.08, .56, .02]], [[.75, .8, .02], [1.53, .06, .02]], [[.75, .8, .02], [1.02, -.24, .02]], [[.75, .8, .02], [.5, -.34, .02]]]) vara(a, p, q, .028, osso, .008); return a }
export function drago(tipo) {
  const G = new T.Group(), c = G.corpo = grupo(G); G.p = {}; G.quad = 1; G.alt = 2.5; const parte = (n, x, y, z) => { const g = grupo(c, x, y, z); g.base = g.position.clone(); return G.p[n] = g };
  const t = parte('tronco', 0, .95, 0); peca(t, esf(.52), TEAL).scale.set(.95, 1, 1.25); peca(t, esf(.45), CREME, 0, -.03, .22, 0).scale.set(.86, .98, 1.05); for (let i = 0; i < 4; i++) peca(t, cone(.09, .24), OURO, 0, .52 - Math.abs(i - 1) * .06, .2 - i * .24, .01).scale.x = .5;
  for (let i = 0; i < 3; i++) peca(t, esf(.3 - i * .03), TEAL, 0, .32 + i * .17, .42 + i * .09); peca(t, esf(.23), CREME, 0, .4, .55, 0).scale.set(.9, 1.3, .8);
  const h = parte('cab', 0, 1.78, .66), cr = peca(h, esf(.43), TEAL, 0, .1, 0); cr.scale.set(1.06, .94, 1); const ol = new T.Mesh(mascara(.436, 2.1, .7, 1.4), olhosGato('normal', AMBAR)); ol.position.copy(cr.position); ol.scale.copy(cr.scale); h.add(ol);
  peca(h, esf(.24), TEAL, 0, -.05, .36).scale.set(1.15, .66, 1); for (const s of [-1, 1]) { peca(h, esf(.028), '#0d4a4a', s * .1, .03, .575, 0); const k = peca(h, cone(.085, .46), OURO, s * .24, .58, -.12); k.rotation.set(-.45, 0, -s * .3); const o = peca(h, cone(.11, .34), TEALE, s * .5, .2, -.08); o.rotation.z = -s * 1.25; o.scale.z = .5 } peca(h, cone(.06, .18), OURO, 0, .52, .14, .01).rotation.x = .2;
  const mand = grupo(h, 0, -.14, .15); peca(mand, esf(.2), CREME, 0, -.03, .18).scale.set(1.1, .42, 1); for (const s of [-1, 1]) peca(mand, cone(.025, .07, 8), '#ffffff', s * .12, .06, .33, .005);
  for (const [n, x, z] of [['pe', -.3, .34], ['pd', .3, .34], ['be', -.34, -.32], ['bd', .34, -.32]]) { const p = parte(n, x, .72, z), a = z < 0 ? .19 : .14; peca(p, cap(a, .24), TEAL, 0, -.22, 0); peca(p, esf(a + .03), TEAL, 0, -.56, .06).scale.set(1, .7, 1.25); for (const u of [-1, 0, 1]) { const g = peca(p, cone(.035, .1, 8), OURO, u * .08, -.62, a + .13, .006); g.rotation.x = PI / 2 } }
  G.cauda = []; let q = grupo(t, 0, -.12, -.55); for (let i = 0; i < 9; i++) { const s = grupo(q, 0, i ? .17 : 0, 0); peca(s, esf(+(.27 - i * .024).toFixed(3)), TEAL); if (i === 8) { const f = peca(s, cone(.16, .3, 4), OURO, 0, .2, 0); f.scale.z = .4 } G.cauda.push(s); q = s }
  const tam = tipo === 'asinha' ? .3 : 1.45, asas = [-1, 1].map(s => { const g = grupo(t, s * .3, .4, -.12); g.scale.setScalar(tam); const a = asaDe(g, s, '#ff8f5a', TEALE); a.s = s; return a });
  // raio X: duas bolsas que sobem para a garganta
  let bolsas = null; if (tipo === 'raiox') { bolsas = ['#3aa0ff', '#ff9a2a'].map((x, i) => [esf(.17), esf(.24)].map((e, j) => { const k = peca(t, e, memo('rx' + x + j, () => new T.MeshBasicMaterial({ color: x, toneMapped: false, transparent: true, opacity: j ? .3 : .95, depthTest: false })), 0, 0, 0, 0); k.renderOrder = 5 + i; return k })); }
  let amigo = null; if (tipo === 'voo') { amigo = kai(); amigo.scale.setScalar(.62); amigo.position.set(0, .05, -.05); t.add(amigo); amigo.rosto('feliz') }
  const boca = grupo(h, 0, -.08, .56), fogo = jato(boca, 34, fogoCor), fumo = Array.from({ length: 16 }, (_, i) => { const k = peca(G, esf(.42), i % 3 ? '#ffffff' : '#dfe6f5', 0, 0, 0, 0); k.a = i * 2.4; k.r = .3 + (i % 5) * .22; k.y = (i % 4) * .5; return k });
  let cara = 'normal'; G.rosto = e => { cara = e || 'normal' };
  G.vivo = ({ t: u, u: v, k, A }) => {
    G.cauda.forEach((s, i) => { s.rotation.x = (i ? .13 : -1.75) + Math.sin(u * 1.8 - i * .4) * .05; s.rotation.z = Math.sin(u * 2 - i * .45) * .09 });
    const voo = tipo === 'voo', bate = voo ? Math.sin(u * 6.5) * .55 : A === 'capota' ? Math.sin(u * 60) * .6 * (k < .5 ? 1 : 0) : Math.sin(u * 2) * .06, ab = A === 'abre' ? mix(.06, 1, sm((k - .08) * 5)) * (1 + .06 * Math.sin(u * 3)) : tipo === 'asinha' || voo ? 1 : .5;
    asas.forEach(a => { a.scale.set(a.s * ab, mix(.75, 1, ab), 1); a.rotation.set(voo ? -.75 : 0, a.s * (1 - ab) * 1.1, a.s * (bate + (ab < .9 ? .35 : 0))) });
    let e = cara; const esp = A === 'espirra', soltou = esp && k > .42 && k < .66; if (esp) e = 'dormindo'; else if (Math.sin(u * 1.7) > .985) e = 'dormindo'; ol.material = olhosGato(e, AMBAR);
    const cospe = A === 'cospe' && k > .3 || soltou; mand.rotation.x = cospe ? .6 : esp && k < .42 ? .15 + .25 * Math.abs(Math.sin(v * 5)) : cara === 'susto' ? .4 : .05; fogo(u, cospe, soltou ? 1.7 : 3, soltou ? .4 : .6);
    if (esp) G.p.cab.rotation.x = k < .42 ? -.5 * sm(k / .42) : .45 * Math.exp(-(k - .42) * 9);
    if (A === 'capota') { const p = cl((k - .5) / .16); c.position.y = Math.abs(Math.sin(cl(k * 2) * PI * 2.5)) * .5 * (1 - p); c.rotation.x = 1.18 * p * p; c.position.y += .18 * p; const q = k - .66; if (q > 0) c.scale.set(1 + .18 * Math.exp(-q * 22), 1 - .15 * Math.exp(-q * 22), 1) }
    if (voo) { for (const n of ['pe', 'pd', 'be', 'bd']) G.p[n].rotation.x = 1; c.rotation.x = -.1 + Math.sin(u * 1.5) * .06; c.position.y = -Math.sin(u * 6.5) * .1; amigo.vivo({ t: u }); amigo.p.pe.rotation.set(-1.25, 0, -.6); amigo.p.pd.rotation.set(-1.25, 0, .6); amigo.p.be.rotation.set(-2.7 + Math.sin(u * 9) * .2, 0, -.3); amigo.p.bd.rotation.set(-2.7 - Math.sin(u * 9) * .2, 0, .3) }
    if (bolsas) { const m = sm((k - .52) * 3.4), br = m > .96 ? 1 + .5 * Math.abs(Math.sin(u * 16)) : 1 + .08 * Math.sin(u * 5); bolsas.forEach((b, i) => { const s = i ? 1 : -1; b.forEach(z => { z.position.set(s * .2 * (1 - m), mix(-.05, .55, m), mix(.55, .72, m)); z.scale.setScalar(br * (1 - m * .3)) }) }) }
    const fk = esp ? cl((k - .5) / .22) : A === 'capota' ? cl((k - .64) / .3) : 0, some = esp && k > .7; fumo.forEach(f => { f.visible = fk > 0 && (esp ? k < .98 : fk < 1); const R = esp ? 1.5 : 1.9; f.position.set(Math.cos(f.a) * f.r * R * fk, (esp ? f.y + .3 : .15) + fk * .25, Math.sin(f.a) * f.r * R * fk + (esp ? .8 : .6)); f.scale.setScalar(Math.max(.01, esp ? Math.sin(cl((k - .5) / .48) * PI) * 1.9 : Math.sin(fk * PI) * .55)) }); c.visible = !some;
  };
  return G;
}

// ---------- lenda do Orochi ----------
const caixa = (g, w, a, d, m, x, y, z, e = .008) => peca(g, memo(`q${w},${a},${d}`, () => new T.BoxGeometry(w, a, d)), m, x, y, z, e);
const giraY = (p, n = 32) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n);
// espada reta: cabo na origem, lâmina para +y
function espada(p, brilho) { const g = grupo(p), l = brilho ? luz('#d8fbff') : '#dfe8f5'; caixa(g, .085, 1.15, .03, l, 0, .72, 0, brilho ? 0 : .01); const b = peca(g, cone(.06, .16, 4), l, 0, 1.37, 0, brilho ? 0 : .01); b.scale.z = .35; b.rotation.y = PI / 4; b.scale.set(1, 1, .5); caixa(g, .24, .05, .09, OURO, 0, .13, 0, .01); peca(g, cil(.032, .032, .26), '#3a2a5a', 0, 0, 0, .009); peca(g, esf(.045), OURO, 0, -.15, 0, .007); if (brilho) for (const [w, o] of [[.2, .3], [.36, .16]]) caixa(g, w, 1.35 + w * .4, w * .5, luz('#6fe6ff', o), 0, .75, 0, 0); return g }
const mapaManto = memo('manto', () => tela(512, 256, g => { g.fillStyle = '#22347e'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#dce8ff'; g.lineWidth = 7; g.lineJoin = 'miter'; for (let i = 0; i < 8; i++) { const x = i * 64 + 20, y = i % 2 ? 60 : 130; g.beginPath(); for (const [a, b] of [[14, 0], [-4, 34], [12, 34], [-8, 78]]) g.lineTo(x + a, y + b); g.stroke() } }));
// gente de quimono. o = { pele, iris, cab, cor, faixa, manto, esc }
function japones(o) {
  const G = new T.Group(), c = G.corpo = grupo(G); G.p = {}; G.alt = 2.2 * (o.esc || 1); c.scale.setScalar(o.esc || 1); const parte = (n, x, y, z) => { const g = grupo(c, x, y, z); g.base = g.position.clone(); return G.p[n] = g }, C = o.corCab || '#1d1a2c', pele = o.pele || '#ffdcc0', M = tom(o.manto ? '#ffffff' : o.cor, o.manto ? mapaManto : null);
  const h = parte('cab', 0, 1.5, 0), cr = peca(h, esf(.34), pele, 0, .33, 0); cr.scale.set(.96, 1.04, .94); peca(h, cil(.085, .095, .16), pele, 0, -.02, 0, .008); const f = new T.Mesh(mascara(.347, 2.1, .78, 1.72), rostoKai('normal', o.iris)); f.position.copy(cr.position); f.scale.copy(cr.scale); h.add(f); G.rosto = e => { f.material = rostoKai(e || 'normal', o.iris) };
  for (const s of [-1, 1]) peca(h, esf(.07), pele, s * .325, .29, 0, .009).scale.set(.5, 1.1, .8); peca(h, memo('touca', () => new T.SphereGeometry(.385, 32, 20, 0, 7, 0, 1.45)), C, 0, .37, -.035).rotation.x = -.42; peca(h, esf(.33), C, 0, .3, -.09).scale.set(1.04, 1, .86);
  const me = (x, y, z, rx, rz, r, l) => { const k = peca(h, cone(r, l, 10), C, x, y, z, .011); k.rotation.set(rx, 0, rz); k.scale.z = .55; return k };
  if (o.cab === 'selvagem') { for (const [x, l, rz] of [[-.27, .34, -.25], [-.13, .28, -.1], [.02, .36, .06], [.15, .27, .14], [.27, .34, .28]]) me(x, .55, .29 - Math.abs(x) * .32, PI - .22, rz, .085, l); for (const s of [-1, 1]) { me(s * .36, .2, .06, PI, s * .12, .1, .8); me(s * .38, .45, -.1, -.4, -s * 1.8, .13, .5); me(s * .3, .72, -.05, -.2, -s * .8, .13, .46) } for (let i = 0; i < 7; i++) me((i - 3) * .12, -.05 - (i % 2) * .12, -.32, PI + .22, (i - 3) * .09, .14, 1.15); me(0, .82, -.02, -.4, .1, .13, .42); me(0, .6, -.36, -1.2, 0, .14, .5) }
  else { for (const x of [-.24, -.12, 0, .12, .24]) me(x, .57, .29 - Math.abs(x) * .32, PI - .22, x * .8, .085, .24); if (o.cab === 'longo') { const l = peca(h, cap(.25, .62), C, 0, -.1, -.2); l.scale.z = .5; for (const s of [-1, 1]) peca(h, cap(.05, .5), C, s * .31, .1, .1); peca(h, esf(.05), '#ff5a7a', .27, .56, .16, .008) } if (o.cab === 'coque') { peca(h, esf(.13), C, 0, .78, -.1); peca(h, cil(.07, .07, .04), o.faixa, 0, .67, -.09, .006) } if (o.barba) me(0, .02, .27, PI - .1, 0, .1, .3) }
  const t = parte('tronco', 0, 1.15, 0); const j = peca(t, memo('kimono', () => giraY([[0, -.36], [.25, -.36], [.235, -.2], [.27, .14], [.22, .26], [.1, .32], [0, .32]])), M); j.scale.z = .76; peca(t, cil(.262, .262, .17), o.faixa, 0, -.2, 0, .01).scale.z = .8; for (const s of [-1, 1]) { const g = caixa(t, .055, .4, .03, o.gola || '#ffffff', s * .075, .1, s > 0 ? .205 : .195, .005); g.rotation.set(-.12, 0, -s * .36) }
  const sa = peca(t, memo('saia' + !!o.homem, () => giraY(o.homem ? [[0, -.88], [.38, -.88], [.36, -.72], [.24, -.3]] : [[0, -1.08], [.33, -1.08], [.3, -.8], [.24, -.3]])), o.saia || M); sa.scale.z = .8;
  for (const s of [-1, 1]) { const b = parte(s < 0 ? 'be' : 'bd', s * .27, 1.37, 0); peca(b, esf(.105), M, 0, 0, 0); peca(b, memo('manga', () => giraY([[0, -.4], [.17, -.42], [.11, -.2], [.09, 0], [0, .02]], 20)), M); peca(b, cap(.05, .08), pele, 0, -.45, 0, .008); peca(b, esf(.065), pele, 0, -.54, .01, .009); const p = parte(s < 0 ? 'pe' : 'pd', s * .12, .5, 0); peca(p, cil(.07, .07, .3), pele, 0, -.25, 0, .008); peca(p, cap(.075, .12), '#5a3a2a', 0, -.43, .05).rotation.x = PI / 2 }
  G.vivo = () => {}; return G;
}
const escurece = (g, cor, borda) => g.traverse(k => { if (k.isMesh && !k.material.isShaderMaterial) k.material = k.material.side === T.BackSide ? traco(.014, borda) : k.material.map && k.material.transparent ? luz('#000000', .001) : luz(cor) });
export function susanoo(tipo) {
  const G = japones({ iris: ['#3a1a7a', '#8a5aff', '#e0c8ff'], cab: 'selvagem', manto: 1, faixa: OURO, saia: '#1a2356', homem: 1, gola: '#dce8ff', corCab: '#161422' });
  if (tipo === 'golpe') {
    escurece(G, '#0c0a22', '#3a4fae'); G.rosto = () => {}; const m = grupo(G.p.bd, 0, -.54, .03); m.rotation.x = PI / 2 + .25; espada(m); m.scale.setScalar(1.25);
    const arco = peca(G, memo('arco', () => { const p = new T.Shape(); p.absarc(0, 0, 2.6, -.9, 1.5); p.absarc(.35, -.1, 2.15, 1.5, -.9, true); return new T.ShapeGeometry(p, 40) }), new T.MeshBasicMaterial({ color: '#ffffff', side: 2, toneMapped: false, transparent: true, depthTest: false }), 0, 1.2, .5, 0); arco.renderOrder = 9;
    G.vivo = ({ k }) => { const p = G.p, c = G.corpo, q = sm(k / .3), d = sm((k - .34) * 9); c.position.set(mix(-.9, .35, sm(k / .5)), Math.sin(cl(k / .52) * PI) * 1.1, 0); c.rotation.z = -.12 - d * .3; p.bd.rotation.set(mix(mix(-.3, -2.9, q), -.7, d), 0, .1); p.be.rotation.set(mix(mix(0, -2.6, q), -.6, d), 0, -.1); p.pe.rotation.x = -.9 * (1 - sm((k - .45) * 5)); p.pd.rotation.x = .7 * (1 - sm((k - .45) * 5)); const a = cl((k - .34) / .1), f = cl((k - .5) / .2); arco.visible = a > 0 && f < 1; arco.scale.set(.5 + a * .9, .5 + a * .9, 1); arco.material.opacity = 1 - f; arco.rotation.z = .5 - a * .5 };
  } else {
    const e = grupo(G.p.tronco, -.3, -.12, .02); e.rotation.set(-2.2, 0, 0); e.scale.setScalar(.95); espada(e); caixa(e, .13, 1.2, .07, '#3a2a5a', 0, .78, 0, .01); const copo = grupo(G.p.bd, 0, -.6, .02); copo.rotation.x = 1.35; peca(copo, cil(.13, .07, .1), '#e8324a', 0, .08, 0, .009); peca(copo, cil(.115, .115, .01), '#fff6e0', 0, .13, 0, 0);
    G.vivo = ({ t, k }) => { const q = sm((k - .62) * 6); G.p.bd.rotation.set(-1.35 * q, 0, .25); copo.visible = q > .1; G.p.be.rotation.set(-.35, 0, -.55); G.p.cab.rotation.z = Math.sin(t * 1.6) * .04 };
  }
  return G;
}
export function orochi(tipo) {
  const G = new T.Group(), c = G.corpo = grupo(G); G.p = {}; G.quad = 1; G.alt = 4.9; const VD = '#2f7d4a', VE = '#1f5c3a', MU = '#8fd05a', bebe = tipo === 'bebe', olhos = tipo === 'olhos', N = 18;
  const X = [-1.5, -.5, .5, 1.5, -1.95, -.98, .98, 1.95], Y = [3.35, 3.85, 3.85, 3.35, 2.1, 2.45, 2.45, 2.1], BX = [-.52, .52, -1.56, 1.56, -1.04, 1.04, -2.08, 2.08];
  // na cena dos barris cada cabeça vai para o barril mais perto do seu lado
  const alvo = bebe ? [4, 0, 1, 5, 6, 2, 3, 7].map(b => [BX[b], b < 4 ? 3.1 : 1.75]) : [];
  peca(c, esf(1), VD, 0, .75, -.7, .03).scale.set(1.75, .95, 1.1); for (const [y, r, z] of [[.3, 1.9, -.8], [.75, 1.45, -.8]]) { const a = peca(c, memo('rosca' + r, () => new T.TorusGeometry(r, .4, 14, 40)), y > .5 ? VD : VE, 0, y, z, .03); a.rotation.x = PI / 2 } for (let i = 0; i < 16; i++) { const a = i * 2.4, q = .4 + (i % 4) * .3; peca(c, esf(.24), i % 2 ? MU : '#6fb84a', Math.cos(a) * q * 1.5, 1.45 - q * .42, -.8 + Math.sin(a) * q, .012).scale.y = .55 }
  const geo = esf(.3), pesc = new T.InstancedMesh(geo, tom('#ffffff'), 8 * N), borda = new T.InstancedMesh(geo, traco(.03, olhos ? '#3d3a86' : '#10142a'), 8 * N), cor = new T.Color(), o3 = new T.Object3D(); pesc.castShadow = true; pesc.frustumCulled = borda.frustumCulled = false; c.add(pesc, borda); for (let i = 0; i < 8 * N; i++) pesc.setColorAt(i, cor.set(i % N % 3 ? VD : '#54a85e'));
  const cabs = X.map((x, i) => {
    const h = grupo(c); peca(h, esf(.34), VD, 0, 0, 0, .022).scale.set(1.05, .78, 1.15); peca(h, esf(.25), VD, 0, -.04, .34, .02).scale.set(1, .62, 1.2); const m = grupo(h, 0, -.12, .08); peca(m, esf(.24), '#e6dca0', 0, -.05, .24, .018).scale.set(.95, .38, 1.25);
    for (const s of [-1, 1]) { peca(m, cone(.03, .11, 8), '#ffffff', s * .14, .04, .4, .005); peca(h, esf(.025), '#12301f', s * .08, .06, .6, 0); const k = peca(h, cone(.065, .42), '#e8d9a0', s * .19, .34, -.2, .013); k.rotation.set(-.75, 0, -s * .25); const b = peca(h, cone(.08, .3), VE, s * .36, .02, -.18, .012); b.rotation.set(-.6, 0, -s * 1.4); b.scale.z = .4 } peca(h, esf(.13), MU, 0, .24, -.1, .009).scale.set(1.2, .5, 1.3);
    const ol = [], fe = []; for (const s of [-1, 1]) { const e = grupo(h, s * .21, .13, .24); e.rotation.set(-.15, s * .5, s * .32); peca(e, esf(.105), luz('#ff2a2a'), 0, 0, 0, .012).scale.set(1.15, .72, .5); const f = peca(e, esf(.05), luz('#ffd84a'), 0, 0, .045, 0); f.scale.set(.32, 1.25, .5); const a = peca(e, esf(.2), luz('#ff3030', .2), 0, 0, 0, 0); a.scale.z = .5; ol.push(e); const d = peca(h, cap(.016, .14), '#0c1a14', s * .21, .11, .37, 0); d.rotation.set(0, s * .5, PI / 2); fe.push(d) } return { h, m, ol, fe, i };
  });
  if (bebe) for (let b = 0; b < 8; b++) { const z = b < 4 ? 3.1 : 1.75, g = grupo(c, BX[b], 0, z); g.scale.setScalar(.86); peca(g, memo('barril', () => giraY([[0, 0], [.33, 0], [.4, .32], [.36, .62], [.3, .62], [.3, .5], [0, .5]], 24)), '#c98a4a', 0, 0, 0, .018); for (const y of [.12, .5]) peca(g, cil(.4, .4, .05), '#6a4526', 0, y, 0, 0).scale.set(y > .3 ? .985 : .95, 1, y > .3 ? .985 : .95); g.saque = peca(g, cil(.295, .295, .02), luz('#fff3c4'), 0, .53, 0, 0); for (const s of [-1, 1]) peca(g, cil(.045, .055, 1.9), '#d8402f', s * .5, .95, -.75, .012); caixa(g, 1.28, .1, .13, '#d8402f', 0, 1.9, -.75, .012); caixa(g, 1.05, .07, .09, '#d8402f', 0, 1.62, -.75, .01) }
  if (olhos) { c.traverse(k => { if (k.isMesh && k.material.isMeshToonMaterial) k.material = luz('#15143c'); }); }
  const B = [0, 1, 2, 3].map(() => new T.Vector3()), v = new T.Vector3();
  let cara = ''; G.rosto = e => { cara = e || '' };
  G.vivo = ({ t, k }) => {
    cabs.forEach(({ h, m, ol, fe, i }) => {
      const f = i * 1.9, w = bebe ? sm((k - .06 - i * .025) * 4) : 0, dorme = cara === 'dormindo' || bebe && k > .58 + i * .035, hx = X[i] + Math.sin(t * 1.3 + f) * .1, hy = Y[i] + Math.sin(t * 1.7 + f) * .12, hz = (i < 4 ? .5 : 1) + Math.sin(t * 1.1 + f) * .12;
      let px = hx, py = hy, pz = hz; if (bebe) { px = mix(hx, alvo[i][0], w); py = mix(hy, dorme ? .78 : .92 + Math.sin(t * 7 + f) * .05 * w, w) + Math.sin(w * PI) * .5; pz = mix(hz, alvo[i][1] - .25, w) } if (cara === 'dormindo') { px = X[i] * 1.25; py = .42; pz = 1.6 + (i < 4 ? .9 : 0) }
      const baixo = cara === 'dormindo' ? 1 : w; h.position.set(px, py, pz); h.rotation.set(cara === 'dormindo' ? .08 : mix(.12 + Math.sin(t * 1.5 + f) * .08, .85, w), Math.sin(t * .9 + f) * .12 * (1 - baixo), dorme ? .12 * (i % 2 ? 1 : -1) : 0); m.rotation.x = dorme ? .05 : .3 + .16 * Math.sin(t * 2.3 + f);
      const aceso = !dorme && (!olhos || k > .02 + ((i * 5) % 8) * .055); ol.forEach(e => { e.visible = aceso; e.scale.setScalar(Math.abs(Math.sin(t * .8 + f)) < .03 ? .15 : 1) }); fe.forEach(e => { e.visible = dorme });
      B[0].set(X[i] * .5, 1, -.5); B[1].set(mix(X[i] * 1.05, px * .8, baixo), mix(1.9, 2.5, baixo), mix(.5, -.2, baixo)); B[2].set(px, mix(py + .1, 2.7, baixo), mix(pz - 1.3, pz - .35, baixo)); if (cara === 'dormindo') { B[1].y = 1.6; B[2].set(px, .5, pz - 1.2) } B[3].set(px, py, pz - .18);
      for (let j = 0; j < N; j++) { const q = j / (N - 1), p = 1 - q; v.set(0, 0, 0).addScaledVector(B[0], p * p * p).addScaledVector(B[1], 3 * p * p * q).addScaledVector(B[2], 3 * p * q * q).addScaledVector(B[3], q * q * q); o3.position.copy(v); o3.scale.setScalar(mix(1.3, .82, q)); o3.updateMatrix(); pesc.setMatrixAt(i * N + j, o3.matrix); borda.setMatrixAt(i * N + j, o3.matrix) }
    }); pesc.instanceMatrix.needsUpdate = borda.instanceMatrix.needsUpdate = true;
  };
  G.vivo({ t: 0, k: 0 }); return G;
}
export const ANIMES = { susanoo: () => susanoo(), susanoogolpe: () => susanoo('golpe'), orochi: () => orochi(), orochiolhos: () => orochi('olhos'), orochibebe: () => orochi('bebe'),
  princesa: () => japones({ iris: ['#7a2a5a', '#e0609a', '#ffd0e4'], cab: 'longo', cor: '#ff9ac0', faixa: '#c8324a' }), aldeao: () => japones({ iris: ['#2a1a10', '#7a5030', '#c89a60'], cab: 'coque', cor: '#5a7a8a', faixa: '#33404f', corCab: '#8a8a98', barba: 1, saia: '#44525f', homem: 1 }), aldea: () => japones({ iris: ['#2a1a10', '#7a5030', '#c89a60'], cab: 'coque', cor: '#a07ac0', faixa: '#5a3a7a', corCab: '#77738a', esc: .94 }),
 kai, nix, gato: () => gato(false), gatobola: () => gato(true), drago: () => drago(), dragoasinha: () => drago('asinha'), dragoraiox: () => drago('raiox'), dragovoo: () => drago('voo') };

// ---------- objetos ----------
const continentes = [[[-168, 66], [-130, 70], [-95, 72], [-62, 58], [-66, 45], [-81, 26], [-97, 20], [-83, 9], [-105, 20], [-124, 40], [-150, 60]], [[-45, 60], [-22, 72], [-35, 83], [-58, 78]], [[-80, 8], [-60, 11], [-35, -6], [-40, -22], [-58, -38], [-68, -55], [-74, -45], [-71, -18], [-81, -5]], [[-17, 15], [-6, 35], [11, 37], [32, 31], [43, 12], [51, 11], [40, -15], [32, -29], [18, -34], [12, -17], [9, 4], [-8, 5]], [[-9, 38], [-5, 48], [8, 57], [15, 69], [45, 68], [75, 73], [110, 75], [170, 68], [160, 60], [140, 53], [128, 38], [120, 30], [108, 15], [104, 2], [98, 16], [88, 22], [78, 8], [70, 22], [57, 26], [45, 13], [35, 32], [27, 38], [12, 44]], [[114, -22], [131, -12], [143, -12], [153, -27], [147, -38], [131, -32], [115, -34]], [[-180, -72], [180, -72], [180, -90], [-180, -90]]];
const mapaTerra = () => memo('mterra', () => tela(1024, 512, g => { const a = g.createLinearGradient(0, 0, 0, 512); a.addColorStop(0, '#5fc8ff'); a.addColorStop(.5, '#1f78e6'); a.addColorStop(1, '#3aa4f5'); g.fillStyle = a; g.fillRect(0, 0, 1024, 512); g.lineJoin = 'round'; continentes.forEach((p, i) => { g.beginPath(); p.forEach(([x, y]) => g.lineTo((x + 180) / 360 * 1024, (90 - y) / 180 * 512)); g.closePath(); g.fillStyle = g.strokeStyle = i === 1 || i === 6 ? '#f4fbff' : '#4fc25a'; g.lineWidth = 9; g.stroke(); g.fill() }); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = rnd() * 1024, y = 50 + rnd() * 410; g.lineWidth = 5 + rnd() * 9; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y - 12, x + 40 + rnd() * 60, y + 4); g.stroke() } }));
const mapaLua = () => memo('mlua', () => tela(1024, 512, g => { g.fillStyle = '#d5d7e4'; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 90; i++) { const x = rnd() * 1024, y = 40 + rnd() * 430, r = 5 + rnd() ** 3 * 46; g.fillStyle = '#a9adc4'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#bfc2d5'; g.beginPath(); g.arc(x + r * .15, y + r * .18, r * .8, 0, 7); g.fill() } }));
const fio = (g, y, z, r, m, e = .01) => { const k = peca(g, memo('cost' + r, () => new T.TorusGeometry(r, .035, 8, 22, PI * 1.35)), m, 0, y, z, e); k.rotation.z = -PI / 2 - PI * .675 + PI; return k };
function osso(cheio) {
  const G = new T.Group(); G.alt = 1.2; const h = grupo(G, 0, .45, 0), g = grupo(h); g.rotation.set(.85, 0, cheio ? .25 : -.25); const m = new T.MeshToonMaterial({ color: OSSO, gradientMap: degraus, side: 2 });
  if (cheio) { peca(g, cil(.27, .27, 1.1), OSSO, 0, 0, 0, .02); peca(g, cil(.2, .2, .02), '#e8a07a', 0, .555, 0, 0) } else { peca(g, memo('tubo', () => new T.LatheGeometry([[.19, -.5], [.19, .55], [.27, .55], [.27, -.5]].map(p => new T.Vector2(...p)), 32)), m, 0, 0, 0, 0); const o = new T.Mesh(cil(.29, .29, 1.08), traco(.001)); g.add(o); peca(g, cil(.188, .188, .02), '#7a4a3a', 0, .1, 0, 0); for (const a of [0, 1.05, 2.1]) { const k = peca(g, cil(.02, .02, .38), OSSO, 0, .5, 0, .004); k.rotation.set(PI / 2, 0, a) } }
  for (const s of [-1, 1]) peca(g, esf(.24), OSSO, s * .19, -.6, 0, .02); const au = peca(h, esf(.85), luz('#5fe0ff', .16), 0, 0, 0, 0);
  G.vivo = ({ t, u, k }) => { g.rotation.y = Math.sin(t * .9) * .5; au.visible = !cheio; au.scale.setScalar(1 + .07 * Math.sin(t * 4)); const q = cheio ? Math.max(0, u - 3.4) : 0; h.position.y = .45 + (cheio ? Math.max(-.7, -7 * q * q) : Math.sin(t * 1.8) * .1) }; return G;
}
const bicho = (m = '#6fe6ff') => ({ m, v: (g, a, b, r) => vara(g, a, b, r, m, .014) });
const caudaCobra = (G, n = 22) => { for (let i = 0; i < n; i++) { const q = i / (n - 1), R = mix(.62, .13, q), k = peca(G, esf(.5), i % 3 ? '#2f7d4a' : '#54a85e', -2.6 + q * 4.9, R * .8 + Math.sin(q * 7) * .12 * q, Math.sin(q * 5) * .35, .02); k.scale.setScalar(R * 2); if (i % 2 === 0) { const e = peca(G, cone(.11, .26), '#e8d9a0', k.position.x, k.position.y + R * 1.08, k.position.z, .01); e.scale.setScalar(.5 + (1 - q) * .7) } } };
export const COISAS = {
  // a lâmina bate na cauda e lasca
  caudagolpe() {
    const G = new T.Group(); G.alt = 1.6; caudaCobra(G); const e = grupo(G); espada(e); e.scale.setScalar(1.7); const pt = new T.Vector3(-.15, .8, .35), l = peca(G, new T.TetrahedronGeometry(.13), '#dfe8f5', 0, 0, 0, .012), fa = Array.from({ length: 26 }, (_, i) => { const k = peca(G, esf(.045), luz(i % 2 ? '#fff6b0' : '#ffb02e'), 0, 0, 0, 0); k.a = i * 2.4; k.v = 1 + (i % 5) * .55; return k }), cl0 = peca(G, esf(.3), luz('#ffffff', .85), pt.x, pt.y, pt.z, 0), falha = peca(e, cone(.06, .12, 3), luz('#2a2050'), .02, .72, 0, 0); falha.rotation.z = PI / 2; falha.scale.z = .6;
    G.vivo = ({ t, u, k, dur }) => { const h = .68, q = u - dur * h, d = sm(k / h) ** 3, b = q > 0 ? Math.min(1, q * 5) : 0; e.position.set(1.35 + b * .12, mix(3.4, .72, d) + b * .3, .25); e.rotation.z = mix(.7, 1.55, d) - b * .3 + (q > 0 ? Math.sin(t * 55) * .05 * Math.exp(-q * 3) : 0); e.visible = k > .5; falha.visible = l.visible = q > 0; if (q > 0) { l.position.set(pt.x - q * 1.1, pt.y + 2.6 * q - 2.2 * q * q, pt.z + q * .7); l.rotation.set(q * 8, q * 6, 0) } fa.forEach(f => { f.visible = q > 0 && q < .9; f.position.set(pt.x + Math.cos(f.a) * f.v * q, pt.y + Math.abs(Math.sin(f.a)) * f.v * q * 1.6 - 1.8 * q * q, pt.z + Math.sin(f.a * 3) * f.v * q * .6) }); cl0.visible = q > 0 && q < .1; cl0.scale.setScalar(.7 + q * 7) }; return G;
  },
  kusanagi() {
    const G = new T.Group(); G.alt = 2.8; caudaCobra(G); const f = peca(G, esf(.5), luz('#d8fbff'), -.3, .92, .22, 0); f.scale.set(1.3, .22, .5); const e = grupo(G, -.3, 0, .1); espada(e, 1); e.scale.setScalar(1.25); const ra = grupo(G, -.3, 1.7, -.25); for (let i = 0; i < 12; i++) { const k = peca(ra, memo('raio', () => new T.PlaneGeometry(.28, 5).translate(0, 2.6, 0)), memo('mraio', () => new T.MeshBasicMaterial({ color: '#9ff0ff', transparent: true, opacity: .16, side: 2, depthWrite: false, toneMapped: false })), 0, 0, 0, 0); k.rotation.z = i * PI / 6; k.castShadow = false }
    G.vivo = ({ t, k }) => { const q = sm(k * 2.6); e.position.y = mix(-1.3, 1.05, q) + Math.sin(t * 2) * .05; e.rotation.y = Math.sin(t * 1.2) * .5; ra.rotation.z = t * .25; ra.scale.setScalar(Math.max(.001, q)); f.scale.y = .22 + .04 * Math.sin(t * 9) }; return G;
  },
  atlas: () => atlas(1), atlas2: () => atlas(2),
  ossocheio: () => osso(true), ossooco: () => osso(false),
  ossada() {
    const G = new T.Group(); G.alt = 2.4; const l = [], sol = (x, y, z) => { const g = grupo(G, x, y, z); g.base = g.position.clone(); g.f = l.length * 1.3; l.push(g); return g };
    const c = sol(0, 2.15, .75), cr = peca(c, esf(.42), OSSO, 0, 0, 0, .016); cr.scale.set(1.05, .9, 1); peca(c, esf(.25), OSSO, 0, -.13, .38, .014).scale.set(1.1, .6, 1); for (const s of [-1, 1]) { peca(c, esf(.13), '#2a1c3c', s * .19, .04, .32, 0).scale.set(1, 1.15, .7); peca(c, esf(.03), '#2a1c3c', s * .08, -.07, .62, 0); const k = peca(c, cone(.085, .46), OURO, s * .24, .45, -.12); k.rotation.set(-.45, 0, -s * .3) } const mb = sol(0, 1.62, .95); peca(mb, esf(.24), OSSO, 0, 0, .1, .014).scale.set(1.1, .35, 1); for (const s of [-1, 0, 1]) peca(mb, cone(.03, .1, 8), OSSO, s * .13, .1, .24 - Math.abs(s) * .05, .006);
    for (let i = 0; i < 4; i++) { const v = sol(0, 1.25, .42 - i * .26); peca(v, esf(.1), OSSO); const k = peca(v, memo('costela' + i, () => new T.TorusGeometry(.44 - Math.abs(i - 1) * .05, .035, 8, 24, PI * 1.5)), OSSO, 0, -.42, 0); k.rotation.z = -PI * .25 - PI / 2 + PI * .5 - PI * .25 + PI * .25 } for (let i = 0; i < 5; i++) peca(sol(0, 1 - i * .05 + i * i * .05, -.75 - i * .27), esf(+(.13 - i * .014).toFixed(3)), OSSO);
    for (const s of [-1, 1]) { const a = sol(s * .95, 1.75, -.1); vara(a, [-s * .3, -.35, 0], [s * .2, .45, 0], .05, OSSO); for (const [x, y] of [[1.05, .2], [.8, -.25], [.4, -.45]]) vara(a, [s * .2, .45, 0], [s * x, y, 0], .03, OSSO); for (const z of [.45, -.45]) { const p = sol(s * .62, .55, z); vara(p, [0, .22, 0], [0, -.18, 0], .055, OSSO); peca(p, esf(.09), OSSO, 0, -.24, 0); peca(p, esf(.09), OSSO, 0, .26, 0) } }
    G.vivo = ({ t }) => l.forEach(g => { g.position.y = g.base.y + Math.sin(t * 1.7 + g.f) * .07; g.rotation.set(Math.sin(t + g.f) * .1, Math.sin(t * .8 + g.f) * .14, Math.sin(t * 1.2 + g.f) * .07) }); return G;
  },
  quetzal() {
    const G = new T.Group(); G.alt = 4.2; const { m, v } = bicho(), c = grupo(G); peca(c, esf(.42), m, 0, 1.75, 0).scale.set(.8, 1.1, .9); v(c, [0, 2, .1], [0, 3.3, .3], .13); peca(c, esf(.2), m, 0, 3.45, .35); const b = peca(c, cone(.13, 1.25), m, 0, 3.4, 1.05); b.rotation.x = PI / 2 + .1; const cr = peca(c, cone(.12, .4), '#ff9a5a', 0, 3.72, .2); cr.rotation.x = -.6; for (const s of [-1, 1]) { peca(c, esf(.04), '#10204a', s * .16, 3.5, .45, 0); v(c, [s * .2, 1.5, -.1], [s * .28, .05, -.05], .075); const a = grupo(c, s * .25, 2, -.1); a.scale.setScalar(1.05); const w = asaDe(a, s, '#9defff', '#3fb8e0'); w.s = s; (G.w ??= []).push(w) } G.vivo = ({ t }) => { G.w.forEach(w => { w.rotation.z = w.s * Math.sin(t * 2.4) * .13 }); c.rotation.y = Math.sin(t) * .1 }; return G;
  },
  girafa() {
    const G = new T.Group(); G.alt = 4; const { m, v } = bicho('#ffd27a'), c = grupo(G); peca(c, esf(.5), m, 0, 1.85, 0).scale.set(.75, .8, 1.25); v(c, [0, 2.05, .4], [0, 3.6, .8], .15); peca(c, esf(.2), m, 0, 3.75, .95).scale.set(.85, .85, 1.6); for (const s of [-1, 1]) { peca(c, esf(.035), '#1b1430', s * .15, 3.82, 1.05, 0); v(c, [s * .08, 3.9, .82], [s * .1, 4.1, .8], .025); for (const z of [.4, -.4]) v(c, [s * .22, 1.6, z], [s * .22, .08, z], .08) } for (let i = 0; i < 16; i++) { const a = i * 2.4, y = (i / 15 - .5) * 1.2; peca(c, esf(.11), '#c8773a', Math.cos(a) * .34, 1.85 + Math.sin(a) * .34, y * .85, 0).scale.set(.75, .75, 1) } for (let i = 0; i < 6; i++) peca(c, esf(.075), '#c8773a', (i % 2 ? .1 : -.1), 2.35 + i * .2, .55 + i * .055, 0); G.vivo = ({ t }) => { c.rotation.z = Math.sin(t * 1.3) * .02 }; return G;
  },
  besouro() {
    const G = new T.Group(); G.alt = 1; const c = grupo(G, 0, .42, 0); peca(c, esf(.4), '#27408f', 0, .02, -.18).scale.set(.95, .72, 1.25); const f = peca(c, esf(.402), '#3f62c8', 0, .04, -.18, 0); f.scale.set(.5, .74, 1.2); peca(c, esf(.24), '#ff8a3a', 0, 0, .36).scale.set(1, .8, .8); peca(c, esf(.2), '#ff8a3a', 0, .03, .6); for (const s of [-1, 1]) { peca(c, esf(.055), '#1b1430', s * .13, .1, .73, 0); vara(c, [s * .08, .15, .7], [s * .28, .42, .95], .018, '#1b1430', 0); for (const z of [.3, 0, -.35]) { vara(c, [s * .25, -.08, z], [s * .56, .02, z * 1.2], .03, '#e06a20', .006); vara(c, [s * .56, .02, z * 1.2], [s * .68, -.4, z * 1.4], .025, '#e06a20', .006) } }
    const j = grupo(c, 0, .02, -.66); j.rotation.y = PI; const w = jato(j, 26, ['#ffffff', '#ffe9b0', '#ffb04a', '#bfe9ff'], .06); G.vivo = ({ t, k }) => { w(t * 1.4, k > .3, 1.5, .35); c.position.x = k > .3 ? Math.sin(t * 60) * .012 : 0 }; return G;
  },
  terra() { const G = new T.Group(); G.alt = 2; const k = peca(G, esf(1), tom('#ffffff', mapaTerra()), 0, 0, 0, .02); peca(G, esf(1.09), luz('#6fc4ff', .2), 0, 0, 0, 0); G.vivo = ({ t }) => { k.rotation.y = -.5 + t * .12 }; return G },
  lua() { const G = new T.Group(); G.alt = 2; const k = peca(G, esf(1), tom('#ffffff', mapaLua()), 0, 0, 0, .02); G.vivo = ({ t }) => { k.rotation.y = t * .08 }; return G },
  balanca() {
    const G = new T.Group(); G.alt = 1.6; peca(G, cil(.42, .5, .12), '#2a3358', 0, .06, 0); peca(G, cil(.36, .36, .02), luz('#3df0ff'), 0, .13, 0, 0); peca(G, cil(.34, .46, 1.35), luz('#3df0ff', .12), 0, .8, 0, 0); const h = grupo(G, 0, .5, 0), prato = peca(h, cil(.4, .3, .05), luz('#8ff8ff', .75), 0, .1, 0, 0), g = gato(false); g.scale.setScalar(.34); g.position.y = .13; h.add(g);
    const cacos = Array.from({ length: 26 }, (_, i) => { const k = peca(G, memo('caco', () => new T.TetrahedronGeometry(.07)), luz('#8ff8ff'), 0, .6, 0, 0); k.a = i * 2.4; k.v = .6 + rnd() * 1.3; return k });
    G.vivo = ({ t, k, u, dur }) => { const q = u - dur * .62, r = q > 0; prato.rotation.z = r ? 0 : Math.sin(t * 38) * .05 * k; h.position.y = .5 - sm(k * 1.5) * .28; prato.visible = !r; g.position.y = r ? Math.max(-.08, .13 - q * 2) : .13; g.vivo({ t, u: 0, k: 0, A: '', on: true }); cacos.forEach(c => { c.visible = r && q < 1.4; if (r) { c.position.set(Math.sin(c.a) * c.v * q, .4 + 2.2 * c.v * q - 3.4 * q * q, Math.cos(c.a) * c.v * q); c.rotation.set(q * 9, q * 7, 0) } }) }; return G;
  },
};

// atlas com n0 páginas: a última entra durante a cena
function atlas(n0) {
    const G = new T.Group(); G.alt = 1.7; const c = grupo(G, 0, .85, 0); c.rotation.x = -.35; const pg = (k, f) => memo('pg' + k, () => new T.MeshBasicMaterial({ toneMapped: false, map: tela(384, 512, f) })), bege = g => { g.fillStyle = '#fff1cf'; g.fillRect(0, 0, 384, 512); g.strokeStyle = '#d9b878'; g.lineWidth = 8; g.strokeRect(20, 20, 344, 472) };
    const vazia = pg('v', g => { bege(g); g.setLineDash([16, 14]); g.strokeStyle = '#b99a66'; g.lineWidth = 5; g.strokeRect(62, 76, 260, 360) }), mapa = pg('m', g => { bege(g); g.strokeStyle = '#2f7d4a'; g.lineWidth = 15; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const x = 66 + i * 36, y = 130 + Math.abs(i - 3.5) * 24; g.beginPath(); g.moveTo(192, 370); g.quadraticCurveTo(x, 300, x, y); g.stroke(); g.fillStyle = '#2f7d4a'; g.beginPath(); g.ellipse(x, y, 16, 12, 0, 0, 7); g.fill(); g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(x, y - 1, 5, 0, 7); g.fill() } g.beginPath(); g.fillStyle = '#2f7d4a'; g.ellipse(192, 385, 80, 34, 0, 0, 7); g.fill() });
    for (const s of [-1, 1]) { const p = grupo(c); p.rotation.y = -s * .2; caixa(p, .92, 1.2, .05, '#1d3270', s * .47, 0, -.05, .014); caixa(p, .84, 1.12, .07, '#fff1cf', s * .44, 0, 0, .006); const m = new T.Mesh(new T.PlaneGeometry(.82, 1.1), s < 0 ? vazia : pg('s', bege)); m.position.set(s * .44, 0, .037); p.add(m); if (s < 0) c.esq = p; else { c.sel = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 2 * PI + PI / 2; const k = peca(p, esf(.075), '#c9ad7a', .44 - Math.cos(a) * .25, Math.sin(a) * .25 + .04, .06, .008); k.scale.z = .4; return k }); } } caixa(c, .1, 1.22, .07, OURO, 0, 0, -.06, .01);
    const f = grupo(c), folha = new T.Mesh(new T.PlaneGeometry(.82, 1.1), mapa); folha.material.side = 2; f.add(folha); const au = peca(f, new T.PlaneGeometry(1.05, 1.33), new T.MeshBasicMaterial({ color: '#8ff0ff', transparent: true, opacity: .5, side: 2, depthWrite: false, toneMapped: false }), 0, 0, -.012, 0), bri = Array.from({ length: 18 }, (_, i) => { const k = peca(c, esf(.03), luz(i % 2 ? '#ffe14a' : '#8ff0ff'), 0, 0, 0, 0); k.a = i * 2.4; return k }), fim = new T.Vector3(-.421, 0, .16);
    if (n0 > 1) folha.material = pg('runa', g => { bege(g); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#ffb84a'; g.lineWidth = 16; g.beginPath(); for (let x = 60; x <= 324; x += 6) g.lineTo(x, 392 + Math.sin(x * .06) * 26); g.stroke(); g.strokeStyle = '#2b2350'; g.lineWidth = 26; g.beginPath(); g.moveTo(192, 330); g.lineTo(192, 96); g.moveTo(116, 172); g.lineTo(192, 96); g.lineTo(268, 172); g.stroke() }), folha.material.side = 2;
    const selo = c.sel[n0 - 1]; for (let i = 0; i < n0 - 1; i++) { c.sel[i].material = luz('#39d8ff'); }
    G.vivo = ({ t, u, k, dur }) => { const q = sm(k / .36), n = u - dur * .36; f.position.set(mix(1.1, fim.x, q), mix(1.7, 0, q) + Math.sin(q * PI) * .15, mix(.9, fim.z, q)); f.rotation.set(0, mix(-3, .2, q), (1 - q) * .8); au.material.opacity = n > 0 ? .5 * Math.exp(-n * 1.5) + .12 : .5; c.position.y = .85 + Math.sin(t * 1.6) * .05; selo.material = n > 0 ? luz('#39d8ff') : tom('#c9ad7a'); selo.scale.setScalar(n > 0 ? 1 + .6 * Math.exp(-n * 4) : 1); selo.scale.z = .4; bri.forEach(b => { b.visible = n > 0 && n < 1.2; b.position.set(fim.x + Math.cos(b.a) * n * .9, Math.sin(b.a) * n * .9, .3 + n * .3) }) }; return G;
}

// ---------- cenários ----------
function ceuEstrelado(g) {
  const m = memo('neb', () => new T.MeshBasicMaterial({ side: T.BackSide, fog: false, depthWrite: false, toneMapped: false, map: tela(1024, 512, c => { c.fillStyle = '#0b0a2a'; c.fillRect(0, 0, 1024, 512); for (const [n, cs, a] of [[46, ['110,40,190', '40,70,210', '170,50,170'], .16], [22, ['60,150,255', '220,90,200'], .13]]) for (let i = 0; i < n; i++) { const x = rnd() * 1024, y = 256 + (rnd() - .5) * 330 + Math.sin(x / 163) * 60, r = 50 + rnd() * 120; for (const d of [-1024, 0, 1024]) { const q = c.createRadialGradient(x + d, y, 0, x + d, y, r), k = cs[i % cs.length]; q.addColorStop(0, `rgba(${k},${a})`); q.addColorStop(1, `rgba(${k},0)`); c.fillStyle = q; c.fillRect(x + d - r, y - r, r * 2, r * 2) } } }) }));
  const n = new T.Mesh(new T.SphereGeometry(170, 32, 20), m); n.renderOrder = 1; g.add(n); for (const [q, tam] of [[700, 2.2], [120, 4.5]]) { const p = []; for (let i = 0; i < q; i++) { const y = rnd() * 2 - 1, a = rnd() * 2 * PI, r = Math.sqrt(1 - y * y); p.push(Math.cos(a) * r * 160, y * 160, Math.sin(a) * r * 160) } const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p, 3)); const e = new T.Points(b, new T.PointsMaterial({ color: q > 200 ? '#cfd8ff' : '#ffffff', size: tam * innerEscala(), sizeAttenuation: false, fog: false, toneMapped: false })); e.renderOrder = 2; g.add(e) } g.ceu = ['#0b0a2a', '#1a1450'];
}
const innerEscala = () => (+new URLSearchParams(location.search).get('w') || 1080) / 1080;
const fofo = (g, x, y, z, e, cor = '#fff4f0') => { const n = grupo(g, x, y, z); for (const [a, b, c, q] of [[0, 0, 0, 1], [-1.1, -.15, .1, .75], [1.1, -.12, 0, .8], [.45, .45, -.1, .7], [-.5, .35, .1, .65]]) { const k = peca(n, esf(1), cor, a, b, c, 0); k.scale.set(q * 1.15, q * .8, q); k.castShadow = k.receiveShadow = false } n.scale.setScalar(e); return n };
const capim = g => { for (let i = 0; i < 150; i++) { const a = rnd() * 6.28, r = 1.2 + Math.sqrt(rnd()) * 6.2, k = peca(g, cone(.05, .24, 5), i % 3 ? '#5fd06a' : '#3fae5a', Math.cos(a) * r, .1, Math.sin(a) * r, 0); k.rotation.z = (rnd() - .5) * .5 } for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, r = 2.2 + rnd() * 5; peca(g, esf(.08), ['#ff8fb0', '#ffe14a', '#ffffff'][i % 3], Math.cos(a) * r, .2, Math.sin(a) * r, .006) } };
const pinheiro = (g, x, z, e) => { const a = grupo(g, x, 0, z); a.scale.setScalar(e); peca(a, cil(.12, .18, 1), '#5a3f34', 0, .5, 0, .02); for (let i = 0; i < 3; i++) peca(a, cone(1.05 - i * .24, 1.1), i % 2 ? '#2f6a5a' : '#28594f', 0, 1.3 + i * .68, 0, .025) };
const casinha = (g, x, z, e, ry = 0) => { const a = grupo(g, x, 0, z); a.scale.setScalar(e); a.rotation.y = ry; caixa(a, 1.9, 1, 1.4, '#d8c3a0', 0, .6, 0, .02); caixa(a, .5, .55, .05, luz('#ffd27a'), .45, .62, .71, .01); caixa(a, .42, .8, .05, '#5a3f34', -.4, .5, .71, .01); const t = peca(a, memo('teto', () => new T.CylinderGeometry(.35, 1.75, .95, 4).rotateY(PI / 4)), '#4a3a5a', 0, 1.55, 0, .025); t.scale.z = .8 };
function vale(raios) {
  const g = new T.Group(); g.semLua = 1; g.ceu = ['#0c0a2c', '#4a3a8a']; const ch = peca(g, new T.CircleGeometry(60, 40).rotateX(-PI / 2), '#3d6a58', 0, 0, 0, 0); ch.castShadow = false;
  for (const [z, cor, h, n] of [[-26, '#35407e', 9, 9], [-38, '#4a4c98', 15, 9]]) for (let i = 0; i < n; i++) { const m = peca(g, new T.ConeGeometry(7 + (i * 3 % 4), h + (i * 5 % 4) * 1.6, 9), cor, (i - (n - 1) / 2) * 9 + (i % 2) * 2, h / 2 - 1, z - (i % 3) * 2, 0); m.castShadow = false }
  for (const [x, z, e] of [[-5.2, -4, 1.1], [5.4, -4.6, 1.2], [-7, -8, 1.4], [7.4, -9, 1.5], [-6.6, .5, .95], [6.8, .2, 1], [-3.8, -12, 1.3], [4.4, -13, 1.3]]) pinheiro(g, x, z, e); for (let i = 0; i < 90; i++) { const a = rnd() * 6.28, q = 1.5 + rnd() * 8; peca(g, cone(.05, .24, 5), i % 2 ? '#4f8a68' : '#5fa074', Math.cos(a) * q, .1, Math.sin(a) * q, 0) }
  const ne = memo('nevoa', () => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, map: tela(256, 128, c => { c.setTransform(1, 0, 0, .5, 0, 0); const q = c.createRadialGradient(128, 128, 5, 128, 128, 125); q.addColorStop(0, 'rgba(190,190,255,.5)'); q.addColorStop(1, 'rgba(190,190,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 256, 256) }) })), nv = Array.from({ length: 12 }, (_, i) => { const k = new T.Mesh(new T.PlaneGeometry(12, 3), ne); k.position.set((i % 4 - 1.5) * 7, .7 + (i % 3) * .5, -3.5 - i * 1.7); k.x0 = k.position.x; g.add(k); return k });
  if (!raios) { const l = peca(g, new T.CircleGeometry(7, 48), new T.MeshBasicMaterial({ color: '#fff3cf', fog: false, toneMapped: false }), 1, 17, -62, 0), h = peca(g, new T.CircleGeometry(9.5, 48), new T.MeshBasicMaterial({ color: '#a9a4ff', fog: false, toneMapped: false, transparent: true, opacity: .25 }), 1, 17, -62.5, 0); l.castShadow = h.castShadow = false }
  const rs = raios ? [0, 1, 2].map(i => { const p = []; let x = 0; for (let j = 0; j < 9; j++) { p.push([x, 22 - j * 2.7]); x += (j % 2 ? 1 : -1) * (.9 + rnd() * 1.3) } const k = grupo(g, [-4, 5, .5][i], 0, -21); for (let j = 0; j < 8; j++) for (const [w, m] of [[.13, luz('#ffffff')], [.38, luz('#a9b8ff', .35)]]) { const q = vara(k, [...p[j], 0], [...p[j + 1], 0], w, m, 0); q.castShadow = false; q.material.fog = false } return k }) : [];
  g.vivo = t => { nv.forEach((n, i) => { n.position.x = n.x0 + Math.sin(t * .3 + i) * 1.6 }); rs.forEach((k, i) => { const q = (t + i * .75) % 2.1; k.visible = q < .1 || q > .17 && q < .32 }) }; return g;
}
export const ESPACO = {
  japao() { const g = vale(); return g }, tempestade: () => vale(1),
  aldeia() { const g = vale(); casinha(g, -3.1, -3.4, 1.25, .3); casinha(g, 3.3, -4.2, 1.3, -.3); casinha(g, .3, -7.5, 1.2); return g },
  ilhaceu() {
    const g = new T.Group(); g.ceu = ['#3d5fd6', '#ffc3a0']; const c = peca(g, new T.CylinderGeometry(8, 7.6, .7, 40), '#58c465', 0, -.35, 0, .03); c.castShadow = false; peca(g, new T.CylinderGeometry(7.6, 5.4, 1.6, 14), '#a8714a', 0, -1.5, 0, 0); peca(g, new T.ConeGeometry(5.4, 6, 12).rotateX(PI), '#8a5a3e', 0, -5.3, 0, 0); capim(g);
    for (const [x, z, e] of [[-5, -4.4, 1], [5.4, -3.6, .85], [-6.2, .4, .7]]) { const a = grupo(g, x, 0, z); a.scale.setScalar(e); peca(a, cil(.16, .24, 1.6), '#8a5a3e', 0, .8, 0, .02); for (const [u, v, w, q] of [[0, 2.4, 0, 1], [-.7, 1.9, .1, .7], [.7, 1.95, 0, .72]]) peca(a, esf(1), '#ff9ac0', u, v, w, .03).scale.setScalar(q) }
    for (let i = 0; i < 16; i++) { const a = i * 1.17, r = 22 + (i % 4) * 9; fofo(g, Math.cos(a) * r, (i % 5) * 4 - 5, Math.sin(a) * r, 2.2 + (i % 3) * .9) } const lg = [[-19, 5, -30, 1.3], [20, 9, -36, 1.7]]; for (const [x, y, z, e] of lg) { const a = grupo(g, x, y, z); a.scale.setScalar(e); peca(a, new T.CylinderGeometry(3, 2.6, .5, 20), '#58c465', 0, 0, 0, .04); peca(a, new T.ConeGeometry(2.6, 3.4, 10).rotateX(PI), '#8a5a3e', 0, -1.9, 0, 0) } return g
  },
  nuvens() { const g = new T.Group(); g.ceu = ['#3a49b8', '#ffab8a']; const l = []; for (let i = 0; i < 34; i++) { const x = (rnd() - .5) * 46, n = fofo(g, x, -7 + rnd() * 5 + (Math.abs(x) > 9 ? rnd() * 11 : 0), 0, 1.3 + rnd() * 1.7, i % 3 ? '#ffe9e2' : '#ffd0c4'); n.z0 = rnd() * 70; l.push(n) } g.vivo = t => l.forEach(n => { n.position.z = 14 - (n.z0 + t * 9) % 70; n.visible = Math.abs(n.position.x) > 5 || n.position.y < -3 || n.position.z < -14 }); return g },
  espaco() { const g = new T.Group(); ceuEstrelado(g); return g },
  nave() {
    const g = new T.Group(); ceuEstrelado(g); const CZ = '#5a6796', ES = '#2c355e', cx = (w, h, d, m, x, y, z, e = .015) => peca(g, new T.BoxGeometry(w, h, d), m, x, y, z, e);
    cx(12, .2, 11, ES, 0, -.1, 1, 0); for (let i = -2; i <= 2; i++) cx(.04, .02, 10, luz('#3a7bff'), i * 1.7, .01, 1, 0);
    cx(12, 1, .4, CZ, 0, .4, -3.6); cx(12, 1.4, .4, CZ, 0, 5.7, -3.6); for (const s of [-1, 1]) { cx(1.7, 6.6, .4, CZ, s * 5.15, 3, -3.6); cx(.3, 6.6, 10, ES, s * 5.9, 3, 1, 0); const v = cx(.16, 4.4, .3, '#8c9ac8', s * 1.55, 2.9, -3.55); v.rotation.z = -s * .1; cx(2, .9, .9, '#3d4980', s * 3.6, .75, -2.8).rotation.x = -.15; cx(1.6, .05, .5, luz('#3df0ff'), s * 3.6, 1.23, -2.72, 0).rotation.x = -.15; for (let i = 0; i < 4; i++) cx(.18, .06, .14, luz(['#ff5a7a', '#ffd23f', '#5aff9a', '#c07aff'][i]), s * 3.6 - .6 + i * .4, 1.12, -2.36, 0) }
    cx(8.6, .08, .1, luz('#3df0ff'), 0, .95, -3.38, 0); cx(8.6, .08, .1, luz('#3df0ff'), 0, 4.98, -3.38, 0); cx(12, .2, 11, ES, 0, 6.3, 1, 0); g.traverse(k => { k.castShadow = false }); const l = new T.PointLight('#cfe0ff', 26, 14, 1.2); l.position.set(0, 3.4, -2.9); g.add(l); return g
  },
};

// Peças da cidade e do polo, em cidade.mjs
{ const c = cidade({ grupo, peca, caixa, esf, cap, cil, cone, luz, tom, memo, fofo, mapaTerra, ceuEstrelado }); Object.assign(COISAS, c.COISAS); Object.assign(ESPACO, c.LUGARES); Object.assign(ANIMES, c.ANIMES) }
// Fenrir, deuses, anões, Sol e buraco negro, em norte.mjs
{ const c = norte({ grupo, peca, caixa, esf, cap, cil, cone, luz, tom, memo, fofo, mapaTerra, ceuEstrelado, japones, kai, nix, vara, pinheiro, COISAS, ESPACO }); Object.assign(COISAS, c.COISAS); Object.assign(ESPACO, c.LUGARES); Object.assign(ANIMES, c.ANIMES) }
// Ferramentas de desenho para os filmes
export { grupo, peca, tom, luz, esf, cap, cil, cone, mascara };
