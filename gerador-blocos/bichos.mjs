// Dragão, bichos, ovo, árvore e casa com mais detalhe. Entram em ATORES e OBJETOS (pecas.mjs).
import * as T from 'three';
import { ATORES, OBJETOS, M, L, box, mt, pixel, ruido } from './pecas.mjs';
let s0 = 77; export const rnd = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
const tom = (c, f) => '#' + new T.Color(c).multiplyScalar(f).getHexString();
const grupo = (p, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g };
const luz = (g, w, h, d, c, x, y, z) => { const k = box(g, w, h, d, L(c), x, y, z); k.castShadow = false; return k };
const memo = {}, uma = (k, f) => memo[k] ??= f();
const corpo = alt => { const G = new T.Group(), c = G.corpo = grupo(G); G.p = {}; G.quad = 1; G.alt = alt; return [G, (n, x, y, z) => { const g = grupo(c, x, y, z); g.base = g.position.clone(); return G.p[n] = g }] };
// olho grande com brilho, na frente da cabeça
const olho = (g, s, x, y, z, e = 1, iris = '#1a1420', branco = '#ffffff') => { luz(g, .15 * e, .16 * e, .03, branco, s * x, y, z); luz(g, .09 * e, .13 * e, .03, iris, s * (x - .02 * e), y - .01, z + .012); luz(g, .035 * e, .04 * e, .03, '#ffffff', s * (x - .02 * e) + .02 * e, y + .035 * e, z + .02) };
// manchas grandes, como as de uma vaca malhada
const malhado = (a, b, n = 5) => mt(pixel(16, (g, p) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, tom(a, .95 + rnd() * .1)); for (let i = 0; i < n; i++) { const x = rnd() * 13 | 0, y = rnd() * 13 | 0, w = 3 + rnd() * 4 | 0, h = 3 + rnd() * 3 | 0; for (let v = 0; v < h; v++) for (let u = 0; u < w; u++) if (!((u === 0 || u === w - 1) && (v === 0 || v === h - 1))) p(x + u, y + v, tom(b, .92 + rnd() * .16)) } }));
const escamas = c => mt(pixel(16, (g, p) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const u = (x + (y >> 2) % 2 * 2) % 4, v = y % 4; p(x, y, tom(c, (v === 3 || u === 0 ? .74 : v === 0 && u === 2 ? 1.3 : 1.04) * (.93 + rnd() * .14))) } }));
const caneco = (t, a) => new T.MeshLambertMaterial({ map: ruido(t, .1), side: 2, emissive: a, emissiveIntensity: .35 });

Object.assign(ATORES, {
  dragao() {
    const [G, parte] = corpo(1.85), pele = uma('dp', () => escamas('#4b4270')), escuro = uma('de', () => escamas('#352e54')), barriga = uma('db', () => mt(pixel(16, (g, p) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, tom('#b58ae0', y % 4 === 0 ? .7 : .95 + rnd() * .1)) }))), osso = M('#cfc6e6'), asa = uma('da', () => caneco('#9a4fe0', '#5a1fa0'));
    const t = parte('tronco', 0, 1.05, 0);
    box(t, 1.02, .86, 1.15, pele, 0, .04, .5); box(t, .86, .74, 1.1, pele, 0, -.01, -.55); box(t, .74, .1, 2.1, barriga, 0, -.41, .02); box(t, .7, .6, .1, barriga, 0, -.08, 1.08);
    for (let i = 0; i < 6; i++) { box(t, .16, .24 - Math.abs(i - 2) * .02, .2, osso, 0, .55 - i * .035, .95 - i * .38); box(t, .09, .12, .12, osso, 0, .7 - i * .035, .9 - i * .38) }
    // cabeça e pescoço
    const cab = parte('cab', 0, 1.35, 1.0); [[.6, 0, 0], [.54, .26, .14], [.48, .5, .26]].forEach(([w, y, z], i) => { box(cab, w, .42, w, i % 2 ? escuro : pele, 0, y, z); box(cab, w * .7, .36, .06, barriga, 0, y - .02, z + w / 2 + .01); box(cab, .12, .2, .14, osso, 0, y + .22, z - w / 2 - .03) });
    const h = grupo(cab, 0, .78, .42); box(h, .84, .58, .78, pele, 0, .1, 0); box(h, .58, .3, .52, pele, 0, .02, .6); box(h, .5, .05, .5, escuro, 0, .19, .6);
    for (const s of [-1, 1]) {
      luz(h, .1, .07, .03, '#1a1230', s * .15, .1, .865); // narinas
      box(h, .28, .07, .12, escuro, s * .24, .435, .38).rotation.z = -s * .1; // sobrancelha
      olho(h, s, .25, .28, .405, 1.6, '#3a0a66', '#f3a6ff'); const l = luz(h, .03, .2, .2, '#f3a6ff', s * .425, .19, .22); l.position.x = s * .425; luz(h, .035, .16, .08, '#3a0a66', s * .43, .18, .25);
      const c = grupo(h, s * .27, .4, -.14); c.rotation.set(-.5, 0, -s * .2); box(c, .17, .3, .17, osso, 0, .14, 0); box(c, .13, .26, .13, osso, 0, .38, -.05); box(c, .08, .2, .08, '#fff6ff', 0, .57, -.12);
      const o = grupo(h, s * .42, .08, -.18); o.rotation.y = s * .5; box(o, .32, .22, .06, asa, s * .14, .04, 0); box(o, .2, .1, .07, escuro, s * .1, .18, 0);
      box(h, .06, .1, .06, '#fff', s * .22, -.15, .8); box(h, .05, .07, .05, '#fff', s * .25, -.14, .6);
    }
    const boca = grupo(h, 0, -.12, .28); box(boca, .52, .13, .58, escuro, 0, -.07, .28); box(boca, .4, .03, .48, '#d8406a', 0, .005, .28); box(boca, .2, .05, .34, '#ff7a9c', 0, .03, .32); for (const s of [-1, 1]) for (const z of [.2, .5]) box(boca, .05, .09, .05, '#fff', s * .22, .03, z);
    // fogo da boca (ação "cospe")
    const jato = grupo(h, 0, -.02, .9), brasas = Array.from({ length: 90 }, (_, i) => { const k = luz(jato, .17, .17, .17, ['#ff5a14', '#ffb52e', '#fff0a0', '#ff7a1a'][i % 4], 0, 0, 0); k.f = i / 90; k.a = rnd() * 6.28; k.r = rnd(); return k });
    // patas
    [['pe', -1, .62], ['pd', 1, .62], ['be', -1, -.72], ['bd', 1, -.72]].forEach(([n, s, z]) => { const p = parte(n, s * .42, .78, z); box(p, .38, .5, .46, pele, 0, -.12, 0); box(p, .28, .36, .3, escuro, 0, -.48, .02); box(p, .36, .16, .46, pele, 0, -.7, .1); for (const x of [-.11, 0, .11]) box(p, .07, .09, .12, '#fff6ff', x, -.73, .36) });
    // asas em duas partes, com ossos e membrana recortada
    G.asas = []; G.pontas = []; for (const s of [-1, 1]) {
      const a = grupo(t, s * .46, .42, .45); a.s = s; G.asas.push(a); box(a, 1.5, .16, .18, escuro, s * .72, .02, .1); [1.25, 1.42, 1.3, 1.5].forEach((d, i) => { const k = box(a, .36, .05, d, asa, s * (.18 + i * .36), 0, -d / 2 + .1) }); for (const x of [.55, 1.1]) box(a, .07, .08, 1.35, escuro, s * x, .03, -.58);
      const b = grupo(a, s * 1.46, 0, 0); b.s = s; G.pontas.push(b); box(b, 1.5, .12, .14, escuro, s * .72, .02, .08); [1.42, 1.2, .98, .62].forEach((d, i) => box(b, .37, .045, d, asa, s * (.18 + i * .36), 0, -d / 2 + .08)); for (const x of [.36, .9]) box(b, .06, .07, 1.1 - x * .3, escuro, s * x, .03, -.46); box(b, .12, .3, .12, osso, s * .02, .12, .14); box(b, .2, .09, .1, osso, s * 1.5, .02, .08);
    }
    // rabo articulado
    G.rabo = []; let r = grupo(t, 0, 0, -1.05); for (let i = 0; i < 8; i++) { const w = .56 - i * .055; box(r, w, w * .9, .42, i % 2 ? escuro : pele, 0, 0, -.16); box(r, .1, .16, .14, osso, 0, w * .45 + .05, -.16); G.rabo.push(r); r = grupo(r, 0, 0, -.36) } box(r, .5, .08, .34, asa, 0, 0, -.12); box(r, .24, .1, .3, osso, 0, 0, -.34);
    G.voa = 1; G.asaLenta = 1;
    G.anima = (q, A, u) => {
      G.pontas.forEach(b => b.rotation.z = b.s * (Math.sin(q * 5 - .9) * .45 - .12)); G.rabo.forEach((k, i) => { k.rotation.y = Math.sin(q * 2.2 - i * .55) * .13; k.rotation.x = -.05 + Math.sin(q * 1.6 - i * .4) * .05 });
      const cospe = A === 'cospe'; boca.rotation.x = cospe ? .62 : A === 'corre' ? .3 + .28 * Math.sin(q * 16) : .1 + .06 * Math.sin(q * 2); if (cospe) G.p.cab.rotation.x = .16;
      jato.visible = cospe; if (cospe) brasas.forEach(k => { const f = (u * 1.7 + k.f) % 1, w = f * 1.05 * Math.sqrt(k.r); k.visible = u * 1.7 > k.f || u > .6; k.position.set(Math.sin(k.a) * w, Math.cos(k.a) * w * .7 - f * .5, f * 3.8); k.rotation.set(f * 5, k.a, f * 3); k.scale.setScalar(.6 + f * 1.1 * (1 - f * .6)) });
    }; return G;
  },
  vaca() {
    const [G, parte] = corpo(1.5), pele = malhado('#f4ede2', '#5a3a26', 6), m = M('#5a3a26'), b = M('#f4ede2'), t = parte('tronco', 0, .92, 0); box(t, .82, .74, 1.3, pele); box(t, .72, .1, 1.1, b, 0, -.38, 0); box(t, .34, .16, .32, '#f2a7b0', 0, -.42, -.36); for (const s of [-1, 1]) box(t, .06, .1, .06, '#e58a98', s * .09, -.53, -.36);
    const rabo = grupo(t, 0, .26, -.66); box(rabo, .09, .62, .09, m, 0, -.3, -.03); box(rabo, .17, .2, .17, '#3a2518', 0, -.66, -.03);
    const c = parte('cab', 0, 1.24, .72); box(c, .54, .54, .46, m, 0, .08, .1); box(c, .16, .5, .03, b, 0, .1, .34); box(c, .46, .24, .2, '#f2b3b4', 0, -.12, .38); for (const s of [-1, 1]) { luz(c, .08, .06, .02, '#a85a66', s * .12, -.1, .485); olho(c, s, .19, .15, .335, 1); const o = grupo(c, s * .33, .16, .02); o.rotation.z = -s * .25; box(o, .24, .14, .08, m, s * .05, 0, 0); box(o, .16, .08, .03, '#f2b3b4', s * .06, 0, .045); box(c, .1, .13, .1, '#e8dcc0', s * .2, .4, .04); box(c, .08, .12, .08, '#fffaf0', s * .24, .5, .04) } box(c, .2, .14, .2, b, 0, .38, .1);
    box(c, .56, .07, .3, '#c8323a', 0, -.24, .02); luz(c, .15, .16, .12, '#ffcf3a', 0, -.33, .2);
    [['pe', -1, .45], ['pd', 1, .45], ['be', -1, -.45], ['bd', 1, -.45]].forEach(([n, s, z], i) => { const p = parte(n, s * .27, .58, z); box(p, .23, .46, .23, i % 3 ? b : m, 0, -.2, 0); box(p, .25, .16, .25, '#33241c', 0, -.5, .01) });
    G.anima = q => { rabo.rotation.z = Math.sin(q * 3.1) * .35; rabo.rotation.x = .18 }; return G;
  },
  porco() {
    const [G, parte] = corpo(1.15), pele = uma('pp', () => mt(ruido('#f5a3ad', .07))), e = M('#e2808f'), t = parte('tronco', 0, .68, 0); box(t, .74, .62, 1.08, pele); box(t, .62, .08, .9, '#ffc4ca', 0, -.32, 0); const rabo = grupo(t, 0, .16, -.56); box(rabo, .08, .08, .14, e, 0, 0, -.04); box(rabo, .08, .16, .08, e, .05, .08, -.1); box(rabo, .13, .07, .07, e, .02, .17, -.1);
    const c = parte('cab', 0, .9, .6); box(c, .56, .52, .46, pele, 0, .04, .08); box(c, .3, .2, .14, e, 0, -.05, .36); for (const s of [-1, 1]) { luz(c, .06, .08, .02, '#8a3a4a', s * .07, -.05, .435); olho(c, s, .19, .12, .315, .95); const o = grupo(c, s * .2, .32, .1); o.rotation.set(.45, 0, -s * .3); box(o, .18, .2, .07, e, 0, .04, 0); luz(c, .1, .05, .02, '#ff8a9a', s * .22, -.06, .315) }
    [['pe', -1, .36], ['pd', 1, .36], ['be', -1, -.36], ['bd', 1, -.36]].forEach(([n, s, z]) => { const p = parte(n, s * .24, .4, z); box(p, .22, .3, .22, pele, 0, -.14, 0); box(p, .23, .11, .23, '#8a4a52', 0, -.34, 0) }); G.anima = q => { rabo.rotation.z = Math.sin(q * 9) * .4 }; return G;
  },
  galinha() {
    const [G, parte] = corpo(1), pena = uma('gp', () => mt(pixel(16, (g, p) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, tom('#fffdf6', y % 4 === 3 && (x + (y >> 2) * 2) % 4 < 3 ? .86 : 1)) }))), am = M('#ff9f1f'), vm = M('#e2262f'), t = parte('tronco', 0, .5, 0); box(t, .46, .42, .56, pena); box(t, .38, .3, .12, pena, 0, .02, .32); [[0, .22, -.32, .5], [-.1, .16, -.3, .38], [.1, .16, -.3, .38]].forEach(([x, y, z, h]) => { const k = box(t, .11, h, .13, pena, x, y, z); k.rotation.x = -.5 });
    const as = [-1, 1].map(s => { const a = grupo(t, s * .24, .12, .04); a.s = s; box(a, .07, .28, .4, pena, s * .03, -.12, 0); box(a, .07, .12, .26, '#e8e2d4', s * .035, -.25, -.09); return a });
    const c = parte('cab', 0, .72, .25); box(c, .28, .44, .28, pena, 0, .14, 0); box(c, .2, .07, .17, am, 0, .16, .2); box(c, .16, .05, .13, '#e0820f', 0, .1, .18); box(c, .1, .14, .07, vm, 0, .02, .16); [[.09, .13], [0, .19], [-.09, .13]].forEach(([z, h]) => box(c, .08, h, .1, vm, 0, .36 + h / 2, z)); for (const s of [-1, 1]) { olho(c, s, .085, .25, .145, .62); const k = luz(c, .02, .08, .08, '#1a1420', s * .145, .25, .06) }
    [['pe', -1], ['pd', 1]].forEach(([n, s]) => { const p = parte(n, s * .12, .3, 0); box(p, .06, .28, .06, am, 0, -.14, 0); for (const x of [-.07, 0, .07]) box(p, .045, .04, .18, am, x, -.28, .07) });
    G.anima = (q, A) => as.forEach(a => a.rotation.z = a.s * (A === 'corre' || A === 'treme' ? .9 + Math.sin(q * 34) * .6 : .08 + Math.max(0, Math.sin(q * 2.2)) * .12)); return G;
  },
});

// instâncias de cubos com cor própria: leve mesmo com muitos blocos
const cubo = new T.BoxGeometry(1, 1, 1);
export function cubos(g, mat, l, cor) { const k = new T.InstancedMesh(cubo, mat, l.length), m = new T.Matrix4(), c = new T.Color(), q = new T.Quaternion(), v = new T.Vector3(), e = new T.Vector3(); l.forEach((p, i) => { k.setMatrixAt(i, m.compose(v.set(p[0], p[1], p[2]), q, e.set(p[3] ?? 1, p[4] ?? 1, p[5] ?? 1))); k.setColorAt(i, cor ? c.set(cor(p, i)) : c.setScalar(.86 + rnd() * .28)) }); k.castShadow = k.receiveShadow = true; k.frustumCulled = false; g.add(k); return k }
const casca = c => uma('casca' + c, () => mt(pixel(16, (g, p) => { for (let x = 0; x < 16; x++) { const f = [1, .78, 1.1, .9, .7][x * 7 % 5]; for (let y = 0; y < 16; y++) p(x, y, tom(c, f * (.93 + rnd() * .14))) } }))), betula = () => uma('bet', () => mt(pixel(16, (g, p) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, tom('#e9e6dc', .95 + rnd() * .1)); for (let i = 0; i < 9; i++) p(rnd() * 13 | 0, rnd() * 16 | 0, '#3a3632', 2 + rnd() * 3 | 0) })));
const folhas = c => uma('fo' + c, () => mt(pixel(16, (g, p) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (rnd() > .1) p(x, y, tom(c, [.62, .85, 1, 1.18, 1.35][rnd() * 5 | 0])) }), { alphaTest: .5, side: 2 }));
export const tabua = c => uma('tab' + c, () => mt(pixel(16, (g, p) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, tom(c, (y % 4 === 3 ? .62 : 1) * (x === (y >> 2) * 5 % 16 ? .72 : 1) * (.94 + rnd() * .12))) })));
const tijolo = c => uma('tij' + c, () => mt(pixel(16, (g, p) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, tom(c, y % 4 === 3 || (x + (y >> 2) % 2 * 4) % 8 === 7 ? .66 : .9 + rnd() * .2)) })));
const N = f => (o = {}) => { const g = new T.Group(); f(g, o); return g };

Object.assign(OBJETOS, {
  arvore: N((g, o) => {
    const tipo = o.tipo ?? (rnd() < .28 ? 'betula' : rnd() < .25 ? 'pinheiro' : 'carvalho'), alt = 3 + (rnd() * 2.4 | 0), l = [];
    if (tipo === 'pinheiro') { box(g, .8, alt + 2, .8, casca('#5a3d28'), 0, alt / 2 + 1, 0); for (let y = 0; y < 7; y++) { const r = [2, 1, 2, 1, 1, 0, 0][y] + (y < 1 ? 1 : 0); for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (Math.abs(x) + Math.abs(z) <= r + (r > 1 ? 1 : 0)) l.push([x, 2.2 + y, z]) } cubos(g, folhas('#2f7a4a'), l); return }
    box(g, .86, alt + 1, .86, tipo === 'betula' ? betula() : casca('#7d5836'), 0, (alt + 1) / 2, 0); if (tipo === 'carvalho') for (const [x, z] of [[.5, 0], [-.5, .1], [0, .52]]) box(g, .5, .5, .5, casca('#7d5836'), x, .22, z);
    for (let y = 0; y < 5; y++) { const r = [2, 2.6, 2.3, 1.6, .8][y]; for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) { const d = Math.hypot(x, z); if (d <= r + rnd() * .5 && (d > r - 1.3 || y > 2 || y === 0)) l.push([x, alt + y, z]) } }
    if (tipo === 'carvalho') for (let i = 0; i < 4; i++) { const a = rnd() * 6.28; luz(g, .26, .28, .26, '#e8323a', Math.round(Math.sin(a) * 2), alt - .62, Math.round(Math.cos(a) * 2)) }
    cubos(g, folhas(tipo === 'betula' ? '#7fc24a' : '#4fa83c'), l);
  }),
  casa: N((g, o) => {
    const p = tabua(o.cor || '#c9975c'), v = casca('#6b4a2e'), te = tijolo(o.teto || '#b8463c'), pd = tijolo('#8f8f96');
    box(g, 5.2, .5, 5.2, pd, 0, .24, 0); for (const s of [-1, 1]) { box(g, .3, 2.6, 4.6, p, s * 2.3, 1.75, 0); for (const z of [-1, 1]) box(g, .5, 3.1, .5, v, s * 2.35, 1.55, z * 2.35); box(g, 1.55, 2.6, .3, p, s * 1.5, 1.75, 2.3) } box(g, 4.6, 2.6, .3, p, 0, 1.75, -2.3); box(g, 1.5, .55, .3, p, 0, 2.75, 2.3); box(g, 5.2, .3, .5, v, 0, 3.05, 2.35); box(g, 5.2, .3, .5, v, 0, 3.05, -2.35);
    for (const s of [-1, 1]) { const w = grupo(g, s * 1.5, 1.85, 2.46); luz(w, .95, .95, .06, '#ffe9a0', 0, 0, 0); for (const [a, b, x, y] of [[1.15, .1, 0, .5], [1.15, .1, 0, -.5], [.1, 1.1, .53, 0], [.1, 1.1, -.53, 0], [.07, 1, 0, 0], [1, .07, 0, 0]]) box(w, a, b, .12, v, x, y, .03); box(w, 1.15, .24, .32, v, 0, -.68, .16); for (let i = -1; i <= 1; i++) { box(w, .3, .2, .24, '#4fa83c', i * .34, -.5, .17); luz(w, .15, .15, .15, ['#ff5a6a', '#ffd23f', '#ff9ad0'][i + 1], i * .34, -.36, .2) } luz(g, .06, .9, .9, '#ffe9a0', s * 2.47, 1.85, 0); for (const y of [-.5, .5]) box(g, .12, .1, 1.1, v, s * 2.48, 1.85 + y, 0) }
    box(g, 1.1, 2.1, .16, tabua('#7d4f2c'), 0, 1.4, 2.3); box(g, .1, .1, .1, '#ffd23f', .36, 1.35, 2.42); box(g, 1.7, .25, .8, pd, 0, .12, 2.85); luz(g, .24, .3, .24, '#ffd45a', .95, 2.35, 2.62); box(g, .3, .08, .3, '#33333a', .95, 2.54, 2.62);
    for (let i = 0; i < 4; i++) { for (const s of [-1, 1]) box(g, .86, .5, 6.1, te, s * (2.75 - i * .78), 3.3 + i * .52, 0); if (i < 3) for (const s of [-1, 1]) box(g, 4.7 - i * 1.56, .52, .3, p, 0, 3.4 + i * .52, s * 2.3) } box(g, .7, .3, 6.2, v, 0, 5.18, 0); luz(g, .6, .6, .06, '#ffe9a0', 0, 3.75, 2.47); box(g, .75, .08, .1, v, 0, 3.75, 2.5); box(g, .08, .75, .1, v, 0, 3.75, 2.5);
    box(g, .9, 2.2, .9, tijolo('#a85a48'), -1.5, 4.9, -1.1); box(g, 1.1, .22, 1.1, pd, -1.5, 6.05, -1.1); [[0, .3], [.2, .8], [.5, 1.4]].forEach(([x, y], i) => { const k = box(g, .5 + i * .16, .4 + i * .1, .5 + i * .16, new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55 - i * .13 }), -1.5 + x, 6.2 + y, -1.1); k.castShadow = false });
  }),
  ovo: N((g, o) => { const m = i => uma('ovo' + i + o.cor, () => mt(pixel(16, (c, p) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, tom(o.cor || '#3a2560', .8 + rnd() * .4)); for (let i = 0; i < 9; i++) p(rnd() * 15 | 0, rnd() * 15 | 0, o.cor ? tom(o.cor, .72) : ['#a04fe8', '#c98aff', '#7a35c0'][i % 3], 1 + rnd() * 2 | 0, 1 + rnd() * 2 | 0) }))); [[.62, .14], [.88, .2], [1.04, .34], [1.08, .3], [.98, .24], [.82, .2], [.62, .16], [.38, .12]].reduce((y, [w, h], i) => { box(g, w, h, w, m(i), 0, y + h / 2, 0); return y + h }, 0); if (!o.cor) { const a = new T.PointLight(0xb060ff, 3, 5, 1.6); a.position.set(0, 1, 1.4); g.add(a) } }),
  cerca: N(g => { const m = tabua('#a8763f'); for (const x of [-1, 1]) { box(g, .22, 1.15, .22, m, x, .57, 0); box(g, .28, .1, .28, '#7d5836', x, 1.18, 0) } for (const y of [.45, .85]) box(g, 2, .16, .1, m, 0, y, 0) }),
  lampiao: N(g => { box(g, .4, .2, .4, '#55555e', 0, .1, 0); box(g, .16, 2.3, .16, casca('#5a3d28'), 0, 1.25, 0); luz(g, .36, .42, .36, '#ffd86a', 0, 2.55, 0); box(g, .5, .1, .5, '#33333a', 0, 2.82, 0); for (const [x, z] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) box(g, .05, .44, .05, '#33333a', x * .19, 2.55, z * .19) }),
});
