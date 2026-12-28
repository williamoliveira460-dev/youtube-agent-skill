// Personagens e objetos de blocos, todos desenhados por código.
import * as T from 'three';
let seed = 11; export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const cor = (h, f) => { const c = new T.Color(h); return '#' + c.multiplyScalar(f).getHexString() };
export function pixel(n, fn) { const k = document.createElement('canvas'); k.width = k.height = n; const g = k.getContext('2d'); fn(g, (x, y, c, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h) }); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.minFilter = T.LinearMipmapLinearFilter; return t }
export const mt = (map, x = {}) => new T.MeshLambertMaterial({ map, ...x });
const cache = {};
const memo = (k, f) => cache[k] ??= f();
export const ruido = (c, v = .12, n = 16) => pixel(n, (g, p) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) p(x, y, cor(c, 1 - v + rnd() * v * 2)) });
export const M = (c, x = {}) => memo(c + JSON.stringify(x), () => mt(ruido(c), x));
export const L = c => memo('luz' + c, () => new T.MeshBasicMaterial({ color: c, toneMapped: false }));
export const box = (g, w, h, d, m, x = 0, y = 0, z = 0) => { const k = new T.Mesh(new T.BoxGeometry(w, h, d), typeof m === 'string' ? M(m) : m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; g.add(k); return k };
const grupo = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g };

// ---------- texturas de rosto (8x8) ----------
const rosto = (pele, cab, o = {}) => pixel(8, (g, p) => {
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) p(x, y, cor(pele, .95 + rnd() * .1));
  if (cab) { p(0, 0, cab, 8, 2); p(0, 2, cab); p(7, 2, cab) }
  const e = o.olho || '#3b2a80'; if (o.branco) { p(1, 4, '#fff', 2); p(5, 4, '#fff', 2) } else { p(1, 4, '#fff'); p(2, 4, e); p(5, 4, e); p(6, 4, '#fff') }
  if (o.sobr) p(1, 3, o.sobr, 6);
  if (o.boca !== null) p(2, 6, o.boca || '#8a4a3a', 4); if (o.sorriso) { p(1, 5, o.sorriso); p(6, 5, o.sorriso) }
});
const rostoCreeper = () => pixel(8, (g, p) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) p(x, y, ['#4fae45', '#69c95c', '#3f9437', '#8fdc84'][rnd() * 4 | 0]); const k = '#10160f'; p(1, 2, k, 2, 2); p(5, 2, k, 2, 2); p(3, 4, k, 2, 3); p(2, 5, k, 1, 3); p(5, 5, k, 1, 3) });

// ---------- gente ----------
const GENTE = {
  heroi: { pele: '#e0ac7e', cab: '#5b3a1e', roupa: '#ff7a2f', calca: '#35457f' },
  steve: { pele: '#c08a63', cab: '#33220f', roupa: '#1fa8a8', calca: '#3f3a9a', olho: '#5a3aa0', boca: '#6a3a26' },
  sombra: { pele: '#c08a63', cab: '#33220f', roupa: '#1fa8a8', calca: '#3f3a9a', branco: 1 },
  zumbi: { pele: '#5d9a4c', cab: '#3f7a35', roupa: '#1f8a8a', calca: '#3a3580', olho: '#0b0b0b', bracos: 1 },
  esqueleto: { pele: '#d8d8d2', roupa: '#c4c4be', calca: '#c4c4be', olho: '#222', fino: 1 },
  aldeao: { pele: '#c89a78', roupa: '#7a5236', calca: '#5e3d27', olho: '#2f8a3a', sobr: '#4a2f1c', nariz: 1, manto: 1 },
  golem: { pele: '#d9d2c4', roupa: '#d2cabb', calca: '#bdb5a6', olho: '#d02020', nariz: 1, sobr: '#a89f8e', forte: 1 },
};
function gente(d) {
  const G = new T.Group(), c = G.corpo = grupo(G), f = d.forte ? 1.35 : d.fino ? .7 : 1; G.p = {};
  const parte = (n, x, y, z) => { const g = grupo(c, x, y, z); g.base = g.position.clone(); G.p[n] = g; return g };
  const cab = parte('cab', 0, 1.45, 0), lado = d.cab ? M(d.cab) : M(d.pele), face = mt(rosto(d.pele, d.cab, d));
  box(cab, .56, .56, .56, [lado, lado, lado, M(d.pele), face, lado], 0, .28, 0);
  if (d.nariz) box(cab, .14, .28, .16, d.pele, 0, .14, .34);
  const t = parte('tronco', 0, 1.1, 0); box(t, .56 * f, .74, .3 * f, d.roupa, 0, 0, 0); if (d.manto) box(t, .58, 1.1, .34, d.roupa, 0, -.3, 0);
  for (const s of [-1, 1]) {
    const b = parte(s < 0 ? 'be' : 'bd', s * (.28 * f + .12), 1.42, 0), w = d.fino ? .13 : d.forte ? .32 : .23; box(b, w, .4, w + .02, d.roupa, 0, -.16, 0); box(b, w * .98, d.forte ? .8 : .38, w, d.pele, 0, d.forte ? -.72 : -.53, 0);
    const p = parte(s < 0 ? 'pe' : 'pd', s * .14 * f, .74, 0); box(p, d.fino ? .13 : .25 * f, .72, .27 * f, d.calca, 0, -.36, 0);
  }
  if (d.forte) G.esc = 1.45; G.bracosFrente = d.bracos; G.cruzado = d.manto; G.alt = 2; return G;
}
function quadrupede(o) {
  const G = new T.Group(), c = G.corpo = grupo(G); G.p = {}; const parte = (n, x, y, z) => { const g = grupo(c, x, y, z); g.base = g.position.clone(); G.p[n] = g; return g };
  const h = o.perna, t = parte('tronco', 0, h + o.alt / 2, 0); box(t, o.larg, o.alt, o.comp, mt(o.pele()));
  const cab = parte('cab', 0, h + o.alt * .8, o.comp / 2 + .2); o.cabeca(cab);
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([x, z], i) => { const p = parte(['pe', 'pd', 'be', 'bd'][i], x * o.larg * .32, h, z * o.comp * .36); box(p, o.esp || .2, h, o.esp || .2, o.pata, 0, -h / 2, 0) });
  if (o.extra) o.extra(t, G); G.quad = 1; G.alt = h + o.alt + .3; return G;
}
const olhos = (g, z, y, d = .14, c = '#111') => { for (const s of [-1, 1]) box(g, .08, .1, .03, L(c), s * d, y, z) };
export const ATORES = {
  ...Object.fromEntries(Object.entries(GENTE).map(([k, d]) => [k, () => gente(d)])),
  creeper() {
    const G = new T.Group(), c = G.corpo = grupo(G); G.p = {}; const pele = mt(pixel(8, (g, p) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) p(x, y, ['#4fae45', '#69c95c', '#3f9437', '#8fdc84'][rnd() * 4 | 0]) })), face = mt(rostoCreeper());
    const parte = (n, x, y, z) => { const g = grupo(c, x, y, z); g.base = g.position.clone(); G.p[n] = g; return g };
    box(parte('cab', 0, 1.25, 0), .62, .62, .62, [pele, pele, pele, pele, face, pele], 0, .31, 0); box(parte('tronco', 0, .8, 0), .5, .92, .32, pele);
    [['pe', -.14, .2], ['pd', .14, .2], ['be', -.14, -.2], ['bd', .14, -.2]].forEach(([n, x, z]) => box(parte(n, x, .36, z), .26, .36, .3, pele, 0, -.18, 0)); G.quad = 1; G.alt = 1.9; return G;
  },
  abelha: () => { const G = quadrupede({ perna: .12, alt: .5, larg: .5, comp: .75, esp: .05, pata: '#222', pele: () => pixel(8, (g, p) => { for (let x = 0; x < 8; x++) p(x, 0, x % 4 < 2 ? '#ffc93c' : '#3b2512', 1, 8) }), cabeca: c => { box(c, .48, .42, .1, '#ffc93c', 0, -.12, -.12); olhos(c, -.06, -.06) }, extra: (t, G) => { G.asas = [-1, 1].map(s => { const a = grupo(t, s * .12, .28, 0); box(a, .5, .03, .35, new T.MeshLambertMaterial({ color: '#dff4ff', transparent: true, opacity: .75 }), s * .25, 0, 0); a.s = s; return a }) } }); G.voa = 1; return G },
  phantom: () => { const G = quadrupede({ perna: .05, alt: .25, larg: .5, comp: 1.1, esp: .02, pata: '#33406e', pele: () => ruido('#4a5a9a'), cabeca: c => { box(c, .4, .22, .35, '#4a5a9a'); olhos(c, .19, .02, .12, '#7dff5a') }, extra: (t, G) => { G.asas = [-1, 1].map(s => { const a = grupo(t, s * .25, .05, 0); box(a, 1.4, .08, .7, '#3d4c86', s * .7, 0, 0); a.s = s; return a }) } }); G.voa = 1; G.asaLenta = 1; return G },
  ghast: () => { const G = new T.Group(), c = G.corpo = grupo(G); G.p = {}; G.voa = 1; const cab = grupo(c, 0, 1, 0); cab.base = cab.position.clone(); G.p.cab = cab; const f = mt(pixel(16, (g, p) => { p(0, 0, '#f0f0f0', 16, 16); p(3, 6, '#555', 3, 1); p(10, 6, '#555', 3, 1); p(4, 7, '#999', 1, 4); p(11, 7, '#999', 1, 4); p(6, 11, '#444', 4, 2) })), b = M('#f0f0f0'); box(cab, 2, 2, 2, [b, b, b, b, f, b], 0, .6, 0); G.tent = []; for (let i = 0; i < 9; i++) { const g = grupo(cab, (i % 3 - 1) * .6, -.4, ((i / 3 | 0) - 1) * .6); box(g, .22, .9 + (i * 7 % 4) * .15, .22, '#dedede', 0, -.45, 0); G.tent.push(g) } G.alt = 3; return G },
};

// ---------- objetos ----------
export function letreiro(txt, w, h, fundo, tinta) {
  const k = document.createElement('canvas'); k.width = 512; k.height = 512 * h / w | 0; const g = k.getContext('2d'); g.fillStyle = fundo; g.fillRect(0, 0, k.width, k.height); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 16; g.strokeRect(0, 0, k.width, k.height);
  const ls = txt.split('\n'); let s = k.height / ls.length * .62; g.font = `${s}px Cap`; const mx = Math.max(...ls.map(x => g.measureText(x).width)); if (mx > 440) s *= 440 / mx; g.font = `${s}px Cap`; g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; ls.forEach((x, i) => g.fillText(x, 256, k.height * (i + .5) / ls.length + s * .04));
  const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; return new T.MeshBasicMaterial({ map: t, toneMapped: false });
}
const N = f => (o = {}) => { const g = new T.Group(); f(g, o); return g };
const chama = g => { const c = grupo(g); c.fogo = 1; for (let i = 0; i < 5; i++) { const k = box(c, .3, .3, .3, L(['#ff7a1a', '#ffc23a', '#ff4a1a'][i % 3]), (i % 3 - 1) * .22, .15 + i * .16, (i % 2 - .5) * .25); k.castShadow = false } return c };
export const OBJETOS = {
  tocha: N(g => { box(g, .14, .7, .14, '#8a6238', 0, .35, 0); box(g, .2, .2, .2, L('#ffd45a'), 0, .78, 0); const l = new T.PointLight(0xffa040, 14, 11, 1.6); l.position.y = 1.1; g.add(l); g.luz = l }),
  cama: N(g => { box(g, 1.1, .3, 2, '#8a6238', 0, .2, 0); box(g, 1.1, .22, 1.4, '#c8323a', 0, .45, .3); box(g, .9, .2, .45, '#ffffff', 0, .48, -.7) }),
  bau: N(g => { box(g, .95, .55, .9, '#a8702f', 0, .3, 0); box(g, 1, .3, .95, '#8a5a22', 0, .72, 0); box(g, .16, .24, .1, '#d8d8d8', 0, .6, .5) }),
  portal: N((g, o) => { for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) if (x % 3 === 0 || y % 4 === 0) box(g, 1, 1, 1, '#241a38', x - 1.5, y + .5, 0); const k = box(g, 2, 3, .2, new T.MeshBasicMaterial({ color: o.cor || '#a040ff', transparent: true, opacity: .8 }), 0, 2.5, 0); k.pulsa = 1; const l = new T.PointLight(0xa040ff, 25, 14, 1.5); l.position.set(0, 2.5, 1.5); g.add(l) }),
  placa: N((g, o) => { const w = o.larg || 2.6, h = w * .5; box(g, .18, 1.2, .18, '#7a5533', 0, .6, 0); const m = letreiro(o.texto || '', w, h, o.fundo || '#c99a5e', o.tinta || '#2b1a0c'), b = M('#a87a45'); box(g, w, h, .15, [b, b, b, b, m, b], 0, 1.2 + h / 2, 0) }),
  botao: N((g, o) => { box(g, 1.2, 1, 1.2, '#555c6b', 0, .5, 0); const c = o.cor || '#ff2f3a'; box(g, .8, .3, .8, L(c), 0, 1.12, 0); if (o.texto) { const m = letreiro(o.texto, 2.8, .9, '#ffffff', '#111'); box(g, 2.8, .9, .1, m, 0, 2.7, -.2) } }),
  cadeira: N(g => { box(g, 2, .4, 1.6, '#ffd23f', 0, 1, 0); box(g, 2, 2.8, .4, '#d8323a', 0, 2.4, -.8); for (const s of [-1, 1]) { box(g, .35, 1, 1.6, '#ffd23f', s, 1.4, 0); box(g, .4, .4, .4, '#ffd23f', s * .8, 4, -.8) } box(g, 2, .8, 1.6, '#b8860b', 0, .4, 0) }),
  cacto: N(g => { for (let y = 0; y < 3; y++) box(g, .85, 1, .85, '#2f8f3f', 0, y + .5, 0); box(g, .5, .5, .5, '#2f8f3f', .7, 1.6, 0) }),
  flor: N(g => { box(g, .08, .4, .08, '#3f9a3f', 0, .2, 0); box(g, .26, .2, .26, '#ff3b4a', 0, .48, 0); box(g, .1, .22, .1, '#ffd23f', 0, .5, 0) }),
  mesa: N(g => { box(g, 1.3, .15, .8, '#b98a55', 0, .85, 0); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(g, .12, .8, .12, '#8a6238', x * .52, .4, z * .3) }),
  porta: N((g, o) => { box(g, 1.6, 3, .3, '#5a3a20', 0, 1.5, -.05); box(g, 1.2, 2.6, .35, o.cor ? L(o.cor) : M('#8a5a30'), 0, 1.35, 0); box(g, .12, .12, .15, '#ffd23f', .4, 1.3, .22) }),
  vidro: N(g => { const m = new T.MeshLambertMaterial({ color: '#bfeaff', transparent: true, opacity: .35 }); for (let y = 0; y < 3; y++) for (let z = -2; z <= 2; z++) box(g, .2, .96, .96, m, 0, y + .5, z).castShadow = false }),
  bloco: N((g, o) => box(g, 1, 1, 1, o.luz ? L(o.cor) : o.cor || '#8a6238', 0, .5, 0)),
  diamante: N(g => { box(g, 1, 1, 1, mt(pixel(8, (c, p) => { p(0, 0, '#7d7d7d', 8, 8); for (const [x, y] of [[1, 1], [2, 2], [5, 1], [6, 4], [2, 5], [4, 6], [5, 5]]) p(x, y, '#4ff0e6', 2, 1) })), 0, .5, 0) }),
  livro: N(g => { box(g, .9, .15, 1.2, '#7a2fd0', 0, .1, 0); box(g, .8, .12, 1.1, '#fff', .04, .2, 0); box(g, .9, .08, 1.2, '#7a2fd0', 0, .3, 0) }),
  moeda: N(g => { const k = new T.Mesh(new T.CylinderGeometry(.8, .8, .2, 6), M('#ffcf2e')); k.rotation.x = Math.PI / 2; k.position.y = 1; k.castShadow = true; g.add(k); box(g, .45, .45, .26, '#d89a10', 0, 1, 0) }),
  trofeu: N(g => {
    const o = new T.MeshStandardMaterial({ color: '#ffc929', metalness: .35, roughness: .35, emissive: '#7a4a00', emissiveIntensity: .35 });
    const m = (geo, y, x = 0, z = 0) => { const k = new T.Mesh(geo, o); k.position.set(x, y, z); k.castShadow = true; g.add(k); return k };
    box(g, .8, .22, .8, '#3a3a44', 0, .11, 0); box(g, .6, .14, .6, '#55555f', 0, .29, 0);
    m(new T.CylinderGeometry(.09, .2, .4, 20), .54);
    m(new T.CylinderGeometry(.52, .16, .72, 28), 1.08); m(new T.TorusGeometry(.52, .05, 10, 28), 1.44).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) m(new T.TorusGeometry(.22, .055, 10, 22), 1.18, s * .56);
  }),
  // semáforo: a cor escolhe a luz acesa (#ff3b3b vermelho, #ffd23f amarelo, #3bd16f verde)
  semaforo: N((g, o) => {
    const c = new T.Color(o.cor || '#ffd23f'), h = c.getHSL({}).h, liga = h < .08 || h > .9 ? 0 : h < .2 ? 1 : 2, p = x => new T.MeshStandardMaterial({ color: x, roughness: .55 });
    const poste = new T.Mesh(new T.CylinderGeometry(.09, .13, 1.5, 16), p('#3b3f4d')); poste.position.y = .75; poste.castShadow = true; g.add(poste);
    box(g, .7, .16, .7, p('#2c2f3a'), 0, .08, 0); box(g, .82, 2.05, .5, p('#23262f'), 0, 2.45, 0); box(g, .94, .1, .6, p('#ffc929'), 0, 3.5, 0);
    ['#ff3b3b', '#ffd23f', '#3bd16f'].forEach((x, i) => {
      const y = 3.1 - i * .65, on = i === liga, k = new T.Mesh(new T.CylinderGeometry(.25, .25, .08, 28).rotateX(Math.PI / 2), on ? new T.MeshBasicMaterial({ color: x, toneMapped: false }) : new T.MeshBasicMaterial({ color: new T.Color(x).multiplyScalar(.16) }));
      k.position.set(0, y, .27); g.add(k); box(g, .6, .06, .24, p('#15171d'), 0, y + .28, .34);
      if (on) { const a = new T.Mesh(new T.CircleGeometry(.42, 32), new T.MeshBasicMaterial({ color: x, transparent: true, opacity: .28, depthWrite: false, toneMapped: false })); a.position.set(0, y, .5); g.add(a); const l = new T.PointLight(x, 1.2, 3, 2); l.position.set(0, y, 1.1); g.add(l) }
    });
  }),
  trigo: N(g => { for (let i = 0; i < 9; i++) { const k = box(g, .1, 1.05, .1, i % 2 ? '#e3b93c' : '#c99a2a', (i % 3 - 1) * .15, .55, ((i / 3 | 0) - 1) * .15); k.rotation.set(((i / 3 | 0) - 1) * .22, 0, -(i % 3 - 1) * .22); box(g, .17, .34, .17, '#f2cf5a', (i % 3 - 1) * .27, 1.12, ((i / 3 | 0) - 1) * .27) } box(g, .56, .14, .56, '#8a5a2a', 0, .5, 0) }),
  balde: N(g => { box(g, .62, .55, .62, '#c3c9d4', 0, .3, 0); box(g, .72, .1, .72, '#e4e8ef', 0, .58, 0); box(g, .54, .06, .54, L('#ffffff'), 0, .63, 0); for (const s of [-1, 1]) box(g, .06, .42, .06, '#8d94a3', s * .33, .82, 0); box(g, .72, .06, .06, '#8d94a3', 0, 1.02, 0) }),
  gema: N(g => {
    const o = new T.MeshStandardMaterial({ color: '#4ff0e6', flatShading: true, roughness: .15, metalness: .1, emissive: '#0c8f9a', emissiveIntensity: .45 });
    const a = new T.Mesh(new T.CylinderGeometry(.28, .48, .22, 8), o), b = new T.Mesh(new T.ConeGeometry(.48, .6, 8), o);
    a.position.y = .75; b.position.y = .34; b.rotation.x = Math.PI; for (const k of [a, b]) { k.castShadow = true; g.add(k) }
  }),
  ilha: N(g => { for (let y = 0; y < 4; y++) { const r = 5 - y * 1.3; box(g, r * 2, 1, r * 2, y ? '#cfcf95' : '#e6e6a8', 0, -y, 0) } for (const [x, z] of [[-3, 1], [2, -2], [3, 2]]) box(g, 1, 4, 1, '#2a1f40', x, 2.4, z) }),
  abrigo: N(g => { for (let y = 0; y < 3; y++) for (let x = -2; x <= 2; x++) for (const z of [-2, -1, 0, 1]) if (Math.abs(x) === 2 || z === -2) box(g, 1, 1, 1, '#2b2142', x, y + .5, z); box(g, 5, 1, 4, '#2b2142', 0, 3.5, -.5) }),
  berco: N(g => { box(g, 1.4, .2, 1, '#fff', 0, .4, 0); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) box(g, .08, .7, .08, '#ffd3e6', -.65 + i * .26, .6, s * .48) }),
  sofa: N(g => { box(g, 4.4, .5, 1.1, '#d8456a', 0, .35, 0); box(g, 4.4, 1, .3, '#c03a5c', 0, .9, -.5); for (const s of [-1, 1]) box(g, .35, .8, 1.1, '#c03a5c', s * 2.2, .6, 0) }),
  tela: N((g, o) => { box(g, 3.2, 1.9, .2, '#16161c', 0, 1.9, 0); box(g, 3, 1.7, .1, letreiro(o.texto || '', 3, 1.7, o.fundo || '#1c57d8', o.tinta || '#ffffff'), 0, 1.9, .1); box(g, .3, 1, .2, '#16161c', 0, .5, 0) }),
  tnt: N(g => { box(g, 1, 1, 1, '#d8322a', 0, .5, 0); box(g, 1.02, .34, 1.02, letreiro('TNT', 1, .34, '#fff', '#111'), 0, .5, 0) }),
  pocao: N((g, o) => { box(g, .4, .5, .4, L(o.cor || '#ff4fd0'), 0, .25, 0); box(g, .16, .25, .16, '#dff', 0, .6, 0); box(g, .2, .1, .2, '#8a6238', 0, .75, 0) }),
  fogo: N(g => { for (const x of [-.6, 0, .6]) chama(g).position.x = x; const l = new T.PointLight(0xff7020, 14, 10, 1.6); l.position.y = 1; g.add(l) }),
  bolo: N(g => { box(g, 1.1, .5, 1.1, '#f7efe4', 0, .5, 0); box(g, 1.12, .2, 1.12, '#fff', 0, .75, 0); for (let i = 0; i < 4; i++) box(g, .16, .12, .16, '#e0303a', i % 2 ? .3 : -.3, .9, i < 2 ? .3 : -.3) }),
  carrinho: N(g => { box(g, 1.2, .2, 1.6, '#777', 0, .35, 0); for (const s of [-1, 1]) { box(g, .15, .7, 1.6, '#888', s * .55, .7, 0); box(g, 1.2, .7, .15, '#888', 0, .7, s * .75) } }),
};
for (const [k, t] of [['interroga', '?'], ['exclama', '!']]) OBJETOS[k] = (o = {}) => { const g = new T.Group(), c = pixel(64, x => { x.font = '64px Cap'; x.textAlign = 'center'; x.lineWidth = 9; x.strokeStyle = '#111'; x.strokeText(t, 32, 56); x.fillStyle = o.cor || '#fff'; x.fillText(t, 32, 56) }), s = new T.Sprite(new T.SpriteMaterial({ map: c, transparent: true, toneMapped: false })); s.scale.setScalar(.9); g.add(s); return g };
OBJETOS.chama = chama;
