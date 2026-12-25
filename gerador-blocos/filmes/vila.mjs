// Peças do filme "O relógio travou às 23h59": vila de blocos à noite, torre do relógio, fogos e personagens com rosto pintado.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { tela } from '../avatares.mjs';
import { PI, cl, mix, sorteio } from './cine.mjs';
export const COR = x => new T.Color(x), HDR = (c, k = 1, o = {}) => new T.MeshBasicMaterial({ color: COR(c).multiplyScalar(k), ...o });
export const RIM = { cor: { value: COR('#9cc4ff') }, k: { value: .55 } };
const R0 = sorteio(991), ch = {}, memo = (k, f) => ch[k] ??= f();
export const grupo = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g };
export const malha = (g, geo, m, x = 0, y = 0, z = 0) => { const k = new T.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; g.add(k); return k };

// ---------- blocos com cor por vértice e sombra de canto ----------
export function voxels(s = .25) {
  const M = new Map(), K = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512), v = {
    poe: (x, y, z, c) => (c ? M.set(K(x, y, z), [x, y, z, c]) : M.delete(K(x, y, z)), v),
    cx: (x0, y0, z0, x1, y1, z1, c) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) { const q = typeof c === 'function' ? c(x, y, z) : c; if (q !== undefined) v.poe(x, y, z, q) } return v },
    tem: (x, y, z) => M.has(K(x, y, z)),
    geo: (jit = .1, seed = 5) => {
      const r = sorteio(seed), P = [], N = [], C = [], I = [], cor = new T.Color(), t = v.tem;
      const F = [[1, 0, 0, 0, 1, 0, 0, 0, 1], [-1, 0, 0, 0, 0, 1, 0, 1, 0], [0, 1, 0, 0, 0, 1, 1, 0, 0], [0, -1, 0, 1, 0, 0, 0, 0, 1], [0, 0, 1, 1, 0, 0, 0, 1, 0], [0, 0, -1, 0, 1, 0, 1, 0, 0]];
      for (const [x, y, z, c] of M.values()) {
        const j = 1 + (r() - .5) * 2 * jit; cor.set(c).multiplyScalar(j);
        for (const [nx, ny, nz, ux, uy, uz, vx, vy, vz] of F) {
          const a = x + nx, b = y + ny, d = z + nz; if (t(a, b, d)) continue; const n = P.length / 3, ao = [];
          for (const [i, k] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
            const e = t(a + ux * i, b + uy * i, d + uz * i), f = t(a + vx * k, b + vy * k, d + vz * k), g = t(a + ux * i + vx * k, b + uy * i + vy * k, d + uz * i + vz * k), o = [.5, .68, .84, 1][e && f ? 0 : 3 - e - f - g]; ao.push(o);
            P.push((x + (nx + ux * i + vx * k) * .5) * s, (y + (ny + uy * i + vy * k) * .5) * s, (z + (nz + uz * i + vz * k) * .5) * s); N.push(nx, ny, nz); C.push(cor.r * o, cor.g * o, cor.b * o);
          }
          ao[0] + ao[2] > ao[1] + ao[3] ? I.push(n, n + 1, n + 2, n, n + 2, n + 3) : I.push(n + 1, n + 2, n + 3, n + 1, n + 3, n);
        }
      }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
    }
  }; return v;
}
export const BLOCO = new T.MeshLambertMaterial({ vertexColors: true });

// ---------- material dos personagens, com luz de recorte ----------
const recorte = m => { m.onBeforeCompile = s => { s.uniforms.rc = RIM.cor; s.uniforms.rk = RIM.k; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 rc;uniform float rk;').replace('#include <opaque_fragment>', 'float rf=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),2.4);outgoingLight+=rc*(.25+diffuseColor.rgb*.75)*smoothstep(.2,.6,rf)*rk;\n#include <opaque_fragment>') }; return m };
const graos = (n, v, seed) => memo(`g${n},${v},${seed}`, () => { const r = sorteio(seed), t = tela(n, n, g => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = 255 * (1 - r() * v) | 0; g.fillStyle = `rgb(${k},${k},${k})`; g.fillRect(x, y, 1, 1) } }); t.magFilter = T.NearestFilter; t.generateMipmaps = true; return t });
export const pele = (c, n = 12, v = .22, x = {}) => memo('p' + c + n + v + JSON.stringify(x), () => recorte(new T.MeshStandardMaterial({ color: c, roughness: .82, map: graos(n, v, 7 + n), ...x })));
const cubo = (w, h, d, r = .04) => memo(`q${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w * .45, h * .45, d * .45)));
export const bloco = (g, w, h, d, m, x = 0, y = 0, z = 0, r) => malha(g, cubo(w, h, d, r), typeof m === 'string' ? pele(m) : m, x, y, z);

// ---------- rosto ----------
// c: { olha:[x,y], abre 0..1.25, sob (- triste, + bravo), alto, boca:'sorriso|riso|o|reta|triste|fala', b, lagrima 0..1 }   o: { iris, sobc, sem, bocay, esp, tam }
export function pinta(g, c, o) {
  const X = '#23150f', [ox, oy] = c.olha || [0, 0], ab = c.abre ?? 1, [i0, i1] = o.iris, T0 = o.tam || 1; g.clearRect(0, 0, 512, 512); g.lineCap = g.lineJoin = 'round';
  const q = (w, cor, x0, y0, x1, y1, x2, y2) => { g.strokeStyle = cor; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x1, y1, x2, y2); g.stroke() };
  for (const s of [-1, 1]) {
    const x = 256 + s * (o.esp || 98), y = 222, w = 62 * T0, h = 70 * T0 * Math.min(1.18, ab);
    if (ab < .14) q(14, X, x - 50 * T0, y + 8, x, y + (c.boca === 'riso' || c.boca === 'sorriso' ? -34 : 40) * T0, x + 50 * T0, y + 8);
    else {
      g.save(); g.beginPath(); g.ellipse(x, y + (1 - Math.min(1, ab)) * 14, w, h, 0, 0, 7); g.fillStyle = '#fffdf8'; g.fill(); g.clip();
      const px = x + ox * 24 * T0, py = y + oy * 24 * T0 + 4, r = 41 * T0 * (ab > 1.1 ? .8 : 1), a = g.createRadialGradient(px, py + r * .35, r * .1, px, py, r); a.addColorStop(0, i1); a.addColorStop(1, i0);
      g.fillStyle = a; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = '#1d0f08'; g.stroke(); g.fillStyle = '#140906'; g.beginPath(); g.arc(px, py, r * .52, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(px - r * .34, py - r * .4, r * .3, 0, 7); g.arc(px + r * .36, py + r * .38, r * .14, 0, 7); g.fill();
      g.fillStyle = 'rgba(40,24,40,.24)'; g.fillRect(x - 90, y - h - 14, 180, 26 * T0); if (c.lagrima) { g.fillStyle = `rgba(150,214,255,${.75 * cl(c.lagrima * 2)})`; g.beginPath(); g.ellipse(x, y + h * .98, w * .85, h * .3, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,255,255,${.8 * cl(c.lagrima * 2)})`; g.beginPath(); g.ellipse(x - w * .3, y + h * .8, 9, 5, 0, 0, 7); g.fill() } g.restore();
      q(9 * T0, X, x - w, y - h * .3, x, y - h * 1.38, x + w, y - h * .3);
    }
    if (c.lagrima > .35 && s === 1) { const k = cl((c.lagrima - .35) / .65), ly = y + h + mix(0, 120, k); g.fillStyle = 'rgba(160,220,255,.95)'; g.beginPath(); g.moveTo(x + 14, ly - 26); g.quadraticCurveTo(x + 38, ly + 6, x + 14, ly + 14); g.quadraticCurveTo(x - 10, ly + 6, x + 14, ly - 26); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 9, ly, 4, 0, 7); g.fill() }
    const by = 122 - (c.alto || 0) * 24 - (T0 - 1) * 60, d = (c.sob || 0) * 24; if (!o.sem) q(o.sobw || 17, o.sobc || '#4a2a18', x - s * 46, by + d, x, by - 12, x + s * 48, by - d * .5);
    g.fillStyle = o.blush || 'rgba(255,110,120,.5)'; g.beginPath(); g.ellipse(256 + s * (o.esp || 98) * 1.52, 318, 32, 18, 0, 0, 7); g.fill();
  }
  const y = o.bocay || 344, b = c.b ?? 1, enche = f => { g.fillStyle = '#6e1a26'; f(); g.fill(); g.save(); g.clip(); g.fillStyle = '#ff7f8c'; g.beginPath(); g.ellipse(256, y + 46 * b, 34, 24, 0, 0, 7); g.fill(); g.restore(); g.lineWidth = 8; g.strokeStyle = X; f(); g.stroke() };
  if (c.boca === 'riso') enche(() => { g.beginPath(); g.moveTo(200, y - 14); g.quadraticCurveTo(256, y + 2, 312, y - 14); g.quadraticCurveTo(300, y + 58 * b, 256, y + 58 * b); g.quadraticCurveTo(212, y + 58 * b, 200, y - 14) });
  else if (c.boca === 'o') enche(() => { g.beginPath(); g.ellipse(256, y + 14, 24, 32 * b, 0, 0, 7) });
  else if (c.boca === 'fala') enche(() => { g.beginPath(); g.ellipse(256, y + 8, 32, 5 + 24 * b, 0, 0, 7) });
  else if (c.boca === 'triste') q(11, X, 218, y + 20, 256, y - 14, 294, y + 20);
  else if (c.boca === 'reta') q(11, X, 226, y + 6, 256, y + 8, 286, y + 6);
  else q(11, X, 212, y - 6, 256, y + 34, 300, y - 6);
}
// rosto colado na frente do bloco; só repinta quando muda
function cara(p, w, y, z, o) {
  const k = document.createElement('canvas'); k.width = k.height = 512; const g = k.getContext('2d'), t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
  const m = new T.Mesh(new T.PlaneGeometry(w, w), new T.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, emissive: '#fff', emissiveMap: t, emissiveIntensity: o.brilho ?? .16 })); m.position.set(0, y, z); m.receiveShadow = true; p.add(m); let ant = '';
  return c => { const q = JSON.stringify(c, (a, b) => typeof b === 'number' ? Math.round(b * 25) / 25 : b); if (q !== ant) { ant = q; pinta(g, c, o); t.needsUpdate = true } };
}
export const pisca = (t, s = 0) => { const u = (t * .31 + s) % 1; return u > .965 ? Math.abs(u - .9825) / .0175 : 1 };

// braço ou perna fina com dobra
function membro(p, x, y, z, l, r, m, mao) {
  const a = grupo(p, x, y, z), g = memo(`cap${r},${l}`, () => new T.CapsuleGeometry(r, l / 2, 6, 12)); malha(a, g, m, 0, -l / 4, 0); const b = grupo(a, 0, -l / 2, 0); malha(b, g, m, 0, -l / 4, 0); mao(b, -l / 2); a.dobra = b; return a;
}

// ---------- Cubo de terra: mesmo visual dos vídeos antigos do canal (olhão castanho, bochecha rosa, brotinho, asas de folha) ----------
export function cuboTerra() {
  const G = new T.Group(), c = G.corpo = grupo(G, 0, .62, 0), t = memo('terra', () => { const r = sorteio(31), x = tela(12, 12, g => { const P = ['#a8714a', '#9c6540', '#b27c54', '#8d5a38', '#a56c46', '#bb8860']; for (let y = 0; y < 12; y++) for (let x = 0; x < 12; x++) { g.fillStyle = P[r() * 6 | 0]; g.fillRect(x, y, 1, 1) } }); x.magFilter = T.NearestFilter; return x });
  bloco(c, .92, .86, .84, recorte(new T.MeshStandardMaterial({ map: t, roughness: .9 })), 0, 0, 0, .05); const V = pele('#5fae3c', 8, .3), V2 = pele('#79c94c', 8, .3), M = pele('#7a4a2c', 6, .25), r = sorteio(5);
  bloco(c, .97, .13, .89, V, 0, .42, 0, .04); for (let i = 0; i < 8; i++) for (const [q, z] of [[0, .437], [PI, .437], [PI / 2, .477], [-PI / 2, .477]]) { const h = .07 + r() * .14, k = new T.Group(); k.rotation.y = q; c.add(k); bloco(k, .1, h, .03, r() > .5 ? V : V2, -.38 + i * .109, .37 - h / 2, z, .012) }
  G.broto = grupo(c, 0, .48, 0); bloco(G.broto, .05, .26, .05, V2, 0, .12, 0, .02); G.folhas = [-1, 1].map(s => { const f = grupo(G.broto, 0, .24, 0); f.s = s; bloco(f, .2, .045, .13, V2, s * .12, .02, 0, .02); bloco(f, .1, .04, .09, V, s * .24, .03, 0, .02); return f });
  G.rosto = cara(c, .78, .0, .425, { iris: ['#4a2412', '#a85e2c'], sobc: '#5a331c' });
  // asas: folhas grandes em leque
  G.asas = [-1, 1].map(s => { const a = grupo(c, s * .44, .08, -.2); a.s = s; [[.34, .28, .1, V], [.5, .2, .0, V2], [.44, .16, -.14, V], [.34, .13, -.26, V2]].forEach(([l, h, y, m], i) => { const f = grupo(a, 0, y, -.02 * i); f.rotation.z = s * (.55 - i * .32); bloco(f, l, h, .05, m, s * l / 2, 0, 0, .025); bloco(f, l * .4, h * .6, .045, m, s * (l + l * .12), 0, 0, .02); bloco(f, l * .95, .025, .06, V2, s * l / 2, 0, 0, .01) }); return a });
  const mao = (b, y) => bloco(b, .12, .11, .12, M, 0, y, 0, .035), pe = (b, y) => bloco(b, .17, .09, .24, M, 0, y, .05, .035);
  G.b = [-1, 1].map(s => membro(c, s * .47, -.05, .1, .42, .04, M, mao)); G.p = [-1, 1].map(s => membro(c, s * .2, -.42, 0, .22, .045, M, pe));
  G.faz = (t, P = {}) => {
    G.position.set(...(P.pos || [0, 0, 0])); G.rotation.set(...(P.rot || [0, 0, 0]), 'YXZ'); G.scale.setScalar(P.esc || 1); const e = P.estica || 0; c.scale.set(1 - e * .5, 1 + e, 1 - e * .5); c.rotation.set(0, 0, 0); c.position.y = .62 + (P.voa ? Math.sin(t * 5) * .03 : Math.sin(t * 2.6) * .006);
    const f = P.voa ? Math.sin(t * 24) * .75 : (P.asa ?? -.5) + Math.sin(t * 1.7) * .03; G.asas.forEach(a => { a.rotation.set(0, a.s * (P.voa ? .25 : .5), a.s * f) }); G.broto.rotation.z = Math.sin(t * 3.1) * .07 + (P.vento || 0) * Math.sin(t * 19) * .3; G.folhas.forEach(k => k.rotation.z = k.s * (.25 + Math.sin(t * 4 + k.s) * .08));
    G.b.forEach((a, i) => { const q = (i ? P.bD : P.bE) || [0, .15, .2]; a.rotation.set(q[0], 0, (i ? 1 : -1) * q[1]); a.dobra.rotation.x = -(q[2] ?? .2) }); G.p.forEach((a, i) => { const q = (i ? P.pD : P.pE) || (P.voa ? [.35 + Math.sin(t * 5 + i) * .15, .7] : [0, 0]); a.rotation.x = q[0]; a.dobra.rotation.x = q[1] });
    G.rosto({ ...P.rosto, abre: (P.rosto?.abre ?? 1) * pisca(t, .2) });
  }; return G;
}

const etiqueta = (s, w, h, cor, o = 1) => { const t = tela(256, 256 * h / w | 0, g => { g.font = `900 ${256 * h / w * .82 | 0}px Legenda`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = cor; g.fillText(s, 128, 256 * h / w * .54) }); return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, color: COR('#fff').multiplyScalar(o) })) };

// ---------- Ano velho: bloquinho cinza de barba branca, gorro e cachecol gasto ----------
export function anoVelho() {
  const G = new T.Group(), c = G.corpo = grupo(G, 0, .56, 0), CZ = pele('#a4a6b4', 12, .2), BR = pele('#f4f3ee', 8, .12), B2 = pele('#dcdde0', 8, .12), CA = pele('#8f3b46', 10, .35), C2 = pele('#c9a36a', 10, .35), GO = pele('#4b5a8a', 10, .3), r = sorteio(12);
  bloco(c, .84, .86, .76, CZ, 0, 0, 0, .06);
  // barba em camadas, com pontas que balançam
  G.barba = []; for (let l = 0; l < 4; l++) for (let i = 0; i < 7 - l; i++) { const x = (i - (6 - l) / 2) * .118, h = .16 + r() * .08, f = grupo(c, x, (l || Math.abs(x) > .2 ? -.12 : -.2) - l * .11, .385 + l * .012); bloco(f, .112, h, .1, r() > .35 ? BR : B2, 0, -h / 2, .02, .025); f.f = l; G.barba.push(f) }
  for (const s of [-1, 1]) { const k = bloco(c, .2, .085, .09, BR, s * .115, -.055, .44, .03); k.rotation.z = -s * .3; bloco(c, .06, .3, .3, BR, s * .43, -.08, .16, .03) }
  G.sob = [-1, 1].map(s => bloco(c, .21, .07, .08, BR, s * .175, .235, .4, .03));
  // gorro com 2026
  bloco(c, .9, .15, .82, C2, 0, .4, 0, .05); bloco(c, .78, .24, .7, GO, 0, .55, 0, .07); bloco(c, .5, .16, .46, GO, 0, .72, -.02, .07); bloco(c, .17, .17, .17, BR, 0, .86, -.02, .05); const e = etiqueta('2026', .44, .15, '#4a2f1c'); e.position.set(0, .4, .418); c.add(e);
  // cachecol
  bloco(c, .94, .14, .86, CA, 0, -.37, 0, .05); for (let i = 0; i < 4; i++) bloco(c, .1, .145, .865, C2, -.33 + i * .22, -.37, 0, .02); G.ponta = grupo(c, .3, -.33, .42); for (let i = 0; i < 2; i++) bloco(G.ponta, .17, .1, .06, i % 2 ? C2 : CA, 0, -.05 - i * .095, .03, .02); for (let i = 0; i < 4; i++) bloco(G.ponta, .025, .07, .03, CA, -.06 + i * .04, -.22, .03, .01);
  G.rosto = cara(c, .74, .055, .385, { iris: ['#27466e', '#7fb4e6'], sem: 1, bocay: 378, tam: .9, esp: 92, blush: 'rgba(230,120,130,.4)' });
  const mao = (b, y) => bloco(b, .13, .12, .13, CA, 0, y, 0, .04), pe = (b, y) => bloco(b, .17, .1, .24, '#5a4334', 0, y, .05, .035);
  G.b = [-1, 1].map(s => membro(c, s * .43, -.08, .12, .5, .045, CZ, mao)); G.p = [-1, 1].map(s => membro(c, s * .19, -.42, 0, .16, .05, CZ, pe));
  G.faz = (t, P = {}) => {
    const q = P.treme || 0; G.position.set(...(P.pos || [0, 0, 0])); G.position.x += Math.sin(t * 47) * .008 * q; G.rotation.set(...(P.rot || [0, 0, 0]), 'YXZ'); G.scale.setScalar(P.esc || 1); c.rotation.set(0, 0, Math.sin(t * 39) * .012 * q); c.position.y = .56 + Math.sin(t * 2) * .008; const e = P.estica || 0; c.scale.set(1 - e * .5, 1 + e, 1 - e * .5);
    G.barba.forEach((f, i) => f.rotation.set(-.08 + Math.sin(t * 2.2 + i) * .03 * (1 + f.f) + (P.boca || 0) * .12, 0, Math.sin(t * 1.6 + i * .7) * .03 * f.f)); G.ponta.rotation.set(-.05, 0, Math.sin(t * 1.9) * .12 + (P.vento || 0)); const s = P.rosto?.sob || 0, al = P.rosto?.alto || 0; G.sob.forEach((k, i) => { const l = i ? 1 : -1; k.rotation.z = l * s * -.5 * -1; k.position.y = .235 + al * .04 });
    G.b.forEach((a, i) => { const q = (i ? P.bD : P.bE) || [0, .15, .2]; a.rotation.set(q[0], 0, (i ? 1 : -1) * q[1]); a.dobra.rotation.x = -(q[2] ?? .2) }); G.p.forEach((a, i) => { const q = (i ? P.pD : P.pE) || [0, 0]; a.rotation.x = q[0]; a.dobra.rotation.x = q[1] });
    G.rosto({ ...P.rosto, abre: (P.rosto?.abre ?? 1) * pisca(t, .6) });
  }; return G;
}

// ---------- Ano novo: bebê bloco dourado ----------
export function anoNovo() {
  const G = new T.Group(), c = G.corpo = grupo(G, 0, .36, 0), O = pele('#ffc93d', 8, .14, { emissive: '#ff9a12', emissiveIntensity: .22 }), O2 = pele('#ffe27a', 6, .1, { emissive: '#ffb52e', emissiveIntensity: .35 }), B = pele('#ffffff', 8, .06);
  bloco(c, .6, .58, .54, O, 0, 0, 0, .09); bloco(c, .635, .17, .575, B, 0, -.235, 0, .06); const e = etiqueta('2027', .32, .12, '#e0672a'); e.position.set(0, -.225, .291); c.add(e);
  G.cacho = grupo(c, 0, .29, 0); bloco(G.cacho, .07, .12, .07, O2, 0, .05, 0, .025); bloco(G.cacho, .13, .07, .07, O2, .04, .12, 0, .025); bloco(G.cacho, .06, .07, .07, O2, .1, .07, 0, .025);
  G.rosto = cara(c, .56, .055, .273, { iris: ['#1d5a8c', '#66d0ff'], sobc: '#b5671a', sobw: 13, tam: 1.12, esp: 104, bocay: 350, blush: 'rgba(255,90,90,.5)', brilho: .12 });
  const mao = (b, y) => bloco(b, .1, .1, .1, O2, 0, y, 0, .04); G.b = [-1, 1].map(s => membro(c, s * .3, -.02, .08, .26, .045, O, mao)); G.p = [-1, 1].map(s => membro(c, s * .15, -.27, .06, .12, .05, O, mao));
  G.faz = (t, P = {}) => {
    G.position.set(...(P.pos || [0, 0, 0])); G.rotation.set(...(P.rot || [0, 0, 0]), 'YXZ'); G.scale.setScalar(Math.max(.001, P.esc ?? 1)); const e = P.estica || 0; c.scale.set(1 - e * .5, 1 + e, 1 - e * .5); G.cacho.rotation.z = Math.sin(t * 9) * .12;
    G.b.forEach((a, i) => { const q = (i ? P.bD : P.bE) || [0, .4, .2]; a.rotation.set(q[0], 0, (i ? 1 : -1) * q[1]); a.dobra.rotation.x = -(q[2] ?? .2) }); G.p.forEach((a, i) => { const q = (i ? P.pD : P.pE) || [0, 0]; a.rotation.x = q[0]; a.dobra.rotation.x = q[1] }); G.rosto({ ...P.rosto, abre: (P.rosto?.abre ?? 1) * pisca(t, .4) });
  }; return G;
}

// ---------- moradores ----------
export function morador(o) {
  const G = new T.Group(), c = G.corpo = grupo(G, 0, .5, 0), P0 = pele(o.pele || '#e8b48c', 8, .1), RO = pele(o.roupa, 10, .22), CA = pele(o.cabelo || '#3a2418', 8, .3), CL = pele(o.calca || '#33415f', 8, .2);
  bloco(c, .5, .46, .32, RO, 0, .12, 0, .05); bloco(c, .51, .07, .33, pele('#6b4a2c', 6, .2), 0, -.05, 0, .02); const h = G.cab = grupo(c, 0, .36, 0); bloco(h, .54, .5, .5, P0, 0, .25, 0, .06);
  if (o.tipo === 'porco') { bloco(h, .24, .16, .1, pele('#ff9fb0', 4, .1), 0, .17, .28, .04); for (const s of [-1, 1]) { bloco(h, .05, .06, .02, '#a84d62', s * .055, .17, .333, .01); const k = bloco(h, .16, .18, .06, P0, s * .2, .54, .05, .03); k.rotation.z = -s * .4 } }
  else if (o.tipo === 'galinha') { for (let i = 0; i < 3; i++) bloco(h, .09, [.12, .17, .11][i], .13, '#e23b3b', 0, .54, .14 - i * .13, .03); bloco(h, .16, .1, .16, '#f5a623', 0, .2, .31, .03); bloco(h, .09, .13, .06, '#e23b3b', 0, .09, .28, .02) }
  else { bloco(h, .58, .16, .54, CA, 0, .47, 0, .05); bloco(h, .58, .36, .16, CA, 0, .34, -.2, .05); for (const s of [-1, 1]) bloco(h, .07, o.longo ? .5 : .24, .3, CA, s * .27, o.longo ? .22 : .36, -.05, .03); if (o.barba) bloco(h, .56, .16, .1, CA, 0, .05, .24, .04) }
  if (o.festa) { const k = grupo(h, 0, .56, 0); [[.26, .1], [.19, .1], [.11, .1]].forEach(([w, q], i) => bloco(k, w, q, w, pele([o.festa, '#ffffff'][i % 2], 6, .1), 0, i * .1, 0, .02)); bloco(k, .09, .09, .09, HDR('#ffd84a', 1.3), 0, .32, 0, .03) }
  G.rosto = cara(h, .46, .25, .254, { iris: o.iris || ['#2b1a12', '#7a4a2a'], sobc: o.cabelo || '#3a2418', tam: .92, bocay: o.tipo ? 392 : 344, sem: o.tipo === 'galinha' });
  const mao = (b, y) => bloco(b, .12, .12, .12, P0, 0, y, 0, .03), pe = (b, y) => bloco(b, .18, .1, .24, '#3d2c22', 0, y, .04, .03); G.b = [-1, 1].map(s => membro(c, s * .32, .3, 0, .4, .062, RO, mao)); G.p = [-1, 1].map(s => membro(c, s * .13, -.1, 0, .32, .075, CL, pe));
  G.faz = (t, P = {}) => { G.position.set(...(P.pos || [0, 0, 0])); G.rotation.set(...(P.rot || [0, 0, 0]), 'YXZ'); G.scale.setScalar(P.esc || 1); h.rotation.set(...(P.cab || [0, 0, 0])); const e = P.estica || 0; c.scale.set(1 - e * .5, 1 + e, 1 - e * .5); G.b.forEach((a, i) => { const q = (i ? P.bD : P.bE) || [0, .12, .2]; a.rotation.set(q[0], 0, (i ? 1 : -1) * q[1]); a.dobra.rotation.x = -(q[2] ?? .2) }); G.p.forEach((a, i) => { const q = (i ? P.pD : P.pE) || [0, 0]; a.rotation.x = q[0]; a.dobra.rotation.x = q[1] }); G.rosto(P.rosto || {}) };
  return G;
}

// ---------- casas, árvores, lampiões ----------
const TELHA = [['#a8402f', '#8d3226'], ['#38588f', '#2c4674'], ['#4c7d4a', '#3b643a'], ['#7a4a83', '#61396a']];
export function casa(n) {
  const v = voxels(.25), r = sorteio(70 + n * 13), W = 9 + (n % 3), D = 7, H = 13 + (n % 2) * 4, [t1, t2] = TELHA[n % 4], par = ['#e9dcc0', '#d8c2a0', '#e6cfc0', '#cfd3cf'][n % 4], VG = '#5b3a24', J = [];
  v.cx(-W, 0, -D, W, H, D, (x, y, z) => { if (Math.abs(x) < W && Math.abs(z) < D) return; if (y < 3) return r() > .5 ? '#77777f' : '#65656e'; const q = Math.abs(x) === W && Math.abs(z) === D; if (q || y === 3 || y === H || (y === H - 6 && n % 2) || (Math.abs(z) === D && Math.abs(x) === 4 && y > 3)) return VG; return par });
  for (let i = 0; i <= W + 2; i++) { const y = H + 1 + i, w = W + 2 - i; v.cx(-w, y, -D - 2, w, y, D + 2, (x, _, z) => Math.abs(x) >= w - 1 ? (z & 1 ? t1 : t2) : Math.abs(z) === D ? (r() > .8 ? VG : par) : undefined) }
  v.cx(W - 4, H + 2, -3, W - 2, H + W + 5, -1, () => r() > .5 ? '#8d5a4a' : '#75483b'); v.cx(-2, 0, D, 2, 7, D, VG); v.cx(-1, 1, D + 1, 1, 6, D + 1, '#7c4f30'); v.poe(1, 3, D + 2, '#ffd35a');
  const jan = (x, y, z, f) => { f ? J.push([x, y, z, 1]) : J.push([x, y, z, 0]); }; for (const x of [-6, 6]) { jan(x, 8, D); v.cx(x - 2, 5, D + 1, x + 2, 5, D + 1, VG).cx(x - 2, 6, D + 1, x + 2, 6, D + 1, () => ['#4f9a3b', '#e8586a', '#f5c542', '#4f9a3b'][r() * 4 | 0]) } jan(0, H + 5, D); if (n % 2) for (const x of [-6, 0, 6]) jan(x, H - 2, D); for (const s of [-1, 1]) jan(s * W, 8, 0, 1);
  const G = new T.Group(); malha(G, memo('casa' + n, () => v.geo(.09, 3 + n)), BLOCO); G.jan = J.map(([x, y, z, l], i) => { const g = grupo(G, x * .25 + (l ? Math.sign(x) * .135 : 0), y * .25, z * .25 + (l ? 0 : .135)); if (l) g.rotation.y = Math.sign(x) * PI / 2; const m = malha(g, memo('jan', () => new T.PlaneGeometry(.75, .8)), HDR(['#ffc25a', '#ffad42', '#ffd98a'][(i + n) % 3], 1.5)); m.castShadow = false; for (const [w, h, a, b] of [[.95, .09, 0, .43], [.95, .09, 0, -.43], [.09, .95, .42, 0], [.09, .95, -.42, 0], [.05, .8, 0, 0], [.75, .05, 0, .05]]) bloco(g, w, h, .07, '#4d311f', a, b, .03, .01); return m });
  return G;
}
export function arvore(n) { const v = voxels(.25), r = sorteio(9 + n), V = ['#2f7a37', '#3a8d41', '#266a30']; v.cx(-1, 0, -1, 0, 9, 0, '#5d3d26'); for (const [x, y, z, q] of [[0, 13, 0, 6], [3, 10, 2, 4], [-4, 11, -1, 4], [0, 17, -1, 4], [1, 11, 4, 4]]) v.cx(x - q, y - q, z - q, x + q, y + q, z + q, (a, b, c) => Math.hypot(a - x, b - y, c - z) < q + r() * .9 - .2 ? V[r() * 3 | 0] : undefined); const G = new T.Group(); malha(G, v.geo(.14, n + 2), BLOCO); return G }
export function lampiao() { const G = new T.Group(), F = pele('#2c2f3c', 4, .2); bloco(G, .34, .2, .34, F, 0, .1, 0, .03); bloco(G, .13, 2.5, .13, F, 0, 1.4, 0, .03); bloco(G, .44, .1, .44, F, 0, 2.66, 0, .03); malha(G, cubo(.3, .4, .3, .05), HDR('#ffcf7a', 2.4), 0, 2.92, 0).castShadow = false; bloco(G, .46, .1, .46, F, 0, 3.17, 0, .03); bloco(G, .2, .12, .2, F, 0, 3.28, 0, .03); return G }

// ---------- torre do relógio ----------
export const RELOGIO = { y: 11, z: -2.58, r: 2.05 };
export function torre() {
  const v = voxels(.25), r = sorteio(404), P = ['#8a8794', '#7c7987', '#96939f', '#716e7c'], pe = () => P[r() * 4 | 0], CL = '#cfc6b4', VG = '#5b3a24', TE = ['#2f4f8a', '#274274'], CY = 44; const W = 10, D = 10, Z = -21;
  v.cx(-W, 0, Z - D, W, 60, Z + D, (x, y, z) => { const ax = Math.abs(x), az = Math.abs(z - Z); if (ax < W && az < D) return; if (ax > W - 2 && az > D - 2) return (y >> 1) & 1 ? CL : '#b9b09e'; return pe() });
  v.cx(-W - 1, 0, Z - D - 1, W + 1, 3, Z + D + 1, () => r() > .5 ? '#66636f' : '#5a5763'); for (const y of [30, 57]) v.cx(-W - 1, y, Z - D - 1, W + 1, y + 1, Z + D + 1, CL); v.cx(-W - 2, 58, Z - D - 2, W + 2, 59, Z + D + 2, '#b9b09e');
  for (let i = 0; i < 24; i++) { const w = Math.max(0, W + 2 - Math.floor(i * .52)); v.cx(-w, 60 + i, Z - w, w, 60 + i, Z + w, (x, y, z) => Math.abs(x) > w - 2 || Math.abs(z - Z) > w - 2 ? TE[(x + z + y) & 1] : undefined) } v.cx(0, 84, Z, 0, 89, Z, '#ffd35a'); v.cx(1, 87, Z, 3, 89, Z, '#e8586a');
  v.cx(-3, 0, Z + D, 3, 11, Z + D, VG); v.cx(-2, 0, Z + D + 1, 2, 9, Z + D + 1, (x) => x === 0 ? '#4a2f1d' : '#7c4f30'); for (const x of [-5, 5]) v.cx(x - 1, 17, Z + D, x + 1, 24, Z + D, '#1c1a26');
  // aro do relógio
  v.cx(-11, CY - 11, Z + D + 1, 11, CY + 11, Z + D + 1, (x, y) => { const d = Math.hypot(x, y - CY); return d < 10.6 && d > 8.3 ? (d > 9.6 ? '#b98a34' : '#e0b04a') : undefined });
  const G = new T.Group(); malha(G, v.geo(.08, 8), BLOCO); for (const x of [-5, 5]) malha(G, new T.PlaneGeometry(.7, 1.8), HDR('#ffb347', 1.3), x * .25, 5.1, Z * .25 + 2.64).castShadow = false;
  const Q = G.rel = grupo(G, 0, RELOGIO.y, RELOGIO.z), t = tela(1024, 1024, g => { const a = g.createRadialGradient(512, 512, 60, 512, 512, 520); a.addColorStop(0, '#fff6d8'); a.addColorStop(.7, '#ffe4a0'); a.addColorStop(1, '#ffc257'); g.fillStyle = a; g.fillRect(0, 0, 1024, 1024); g.translate(512, 512); g.fillStyle = 'rgba(150,84,24,.16)'; for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * PI / 30); g.fillStyle = '#7a4a1c'; g.fillRect(-(i % 5 ? 4 : 9), -474, i % 5 ? 8 : 18, i % 5 ? 28 : 46); g.restore() } g.strokeStyle = 'rgba(122,74,28,.55)'; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 250, 0, 7); g.stroke(); g.lineWidth = 5; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i * PI / 6); g.beginPath(); g.moveTo(0, -250); g.lineTo(26, -190); g.lineTo(0, -120); g.lineTo(-26, -190); g.closePath(); g.stroke(); g.restore() } });
  G.disco = malha(Q, new T.CircleGeometry(2.12, 48), new T.MeshBasicMaterial({ map: t, color: COR('#fff').multiplyScalar(.86) })); G.disco.castShadow = false;
  for (let i = 0; i < 12; i++) { const a = i * PI / 6, n = tela(128, 128, g => { g.font = '900 104px Legenda'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#5a2f10'; g.fillText(i || 12, 64, 70) }), k = new T.Mesh(new T.PlaneGeometry(.52, .52), new T.MeshBasicMaterial({ map: n, transparent: true, depthWrite: false })); k.position.set(Math.sin(a) * 1.5, Math.cos(a) * 1.5, .02); Q.add(k) }
  const F = pele('#3a2030', 6, .25), O = pele('#d99a2b', 6, .15, { metalness: .35, roughness: .45 }), pont = (l, w, z) => { const g = grupo(Q, 0, 0, z); bloco(g, w, l, .09, F, 0, l / 2 - .16, 0, .03); bloco(g, w * .4, l * .7, .1, O, 0, l * .46, .01, .01); const p = bloco(g, w * 1.7, w * 1.7, .09, F, 0, l - .16, 0, .03); p.rotation.z = PI / 4; return g };
  G.hora = pont(1.12, .17, .1); G.min = pont(1.98, .15, .24); malha(Q, new T.CylinderGeometry(.17, .17, .16, 20).rotateX(PI / 2), O, 0, 0, .28);
  // andaime de madeira pendurado na frente, onde a história acontece
  const A = G.andaime = grupo(Q, 0, .3, .95), M = ['#8a5a34', '#7a4d2b', '#966540']; for (let i = 0; i < 5; i++) bloco(A, 3.9, .1, .22, pele(M[i % 3], 14, .3), 0, 0, -.5 + i * .235, .02); for (const x of [-1.7, 1.7]) { bloco(A, .12, .12, 1.3, pele('#5b3a24', 6, .3), x, -.1, 0, .02); for (const z of [-.5, .5]) malha(A, new T.CylinderGeometry(.022, .022, 4.2, 6), pele('#c9b184', 4, .3), x, 2.1, z) }
  G.poe = (m, h = m / 12) => { G.min.rotation.z = -m * PI / 30; G.hora.rotation.z = -h * PI / 6 }; return G;
}

// ---------- fogos: cubinhos de luz ----------
export function fogos(S, n = 7, raios = 84, rastro = 4) {
  const N = n * raios * rastro, k = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: '#fff', toneMapped: false }), N), r = sorteio(77), D = []; k.frustumCulled = false; k.instanceColor = new T.InstancedBufferAttribute(new Float32Array(N * 3), 3); S.add(k);
  for (let i = 0; i < raios; i++) { const y = 1 - 2 * (i + .5) / raios, a = i * 2.39996, q = Math.sqrt(1 - y * y); D.push([Math.cos(a) * q, y, Math.sin(a) * q, .82 + r() * .3, r()]) } const m = new T.Matrix4(), c = new T.Color(), c2 = new T.Color(), e = new T.Euler(), qt = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3();
  // u: 0 (estoura) .. 1 (apaga)
  k.poe = (b, [x, y, z], raio, cor, cor2, u, t = 0) => { for (let i = 0; i < raios; i++) for (let j = 0; j < rastro; j++) { const id = (b * raios + i) * rastro + j, [dx, dy, dz, l, f] = D[i], v = cl(u - j * .035 * (1 + u)), w = (1 - Math.exp(-v * 4.6)) * raio * l; if (u <= 0 || u >= 1) { k.setMatrixAt(id, m.makeScale(0, 0, 0)); continue } const ap = 1 - cl((u - .55 - f * .2) / .25), tam = raio * .042 * (1 - j * .2) * (.35 + .65 * ap) * (ap > 0 ? 1 : 0); e.set(t * 3 + f * 9, f * 20, t * 2); m.compose(p.set(x + dx * w, y + dy * w - v * v * raio * .42, z + dz * w), qt.setFromEuler(e), s.setScalar(tam)); k.setMatrixAt(id, m); c.set(cor).lerp(c2.set(cor2), f > .6 ? 1 : v * .4); c.multiplyScalar(mix(3.4, 1.1, cl(v * 1.5)) * (1 - j * .2) * (.3 + .7 * ap)); k.setColorAt(id, c) } };
  k.pronto = () => { k.instanceMatrix.needsUpdate = k.instanceColor.needsUpdate = true }; return k;
}
