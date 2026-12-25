// Campo, vila e fim: lago, montanhas, flores, árvores variadas. Entram em LUGARES (lugares.mjs).
import * as T from 'three';
import { OBJETOS, M, L, box, mt, pixel, ruido } from './pecas.mjs';
import { LUGARES, terreno, morro, texGrama } from './lugares.mjs';
import { cubos, rnd, tabua } from './bichos.mjs';
const por = (g, n, x, z, o = {}, y = 0, r = 0, e = 1) => { const k = OBJETOS[n](o); k.position.set(x, y, z); k.rotation.y = r; k.scale.setScalar(e); g.add(k); return k };
const liso = (x, z) => Math.sin(x * .37 + z * .11) + Math.cos(z * .31 - x * .17) + Math.sin((x - z) * .23 + 2);
const LAGO = [-6.5, -7.5, 3], noLago = (x, z, f = 0) => Math.hypot((x - LAGO[0]) / 1.35, z - LAGO[1]) < LAGO[2] + f;
const pintar = (k, l) => { const m = new T.Matrix4(), c = new T.Color(); for (let i = 0; i < k.count; i++) { k.getMatrixAt(i, m); const x = m.elements[12], z = m.elements[14], q = liso(x, z); c.setRGB(.98 + q * .07, 1 + q * .025, .9 - q * .05).multiplyScalar(.93 + rnd() * .12); k.setColorAt(i, c) } };
// nuvens de blocos com volume
const nuvens = g => { const m = new T.MeshBasicMaterial({ color: '#ffffff', fog: false }), s = new T.MeshBasicMaterial({ color: '#dcebfb', fog: false }), geo = new T.BoxGeometry(1, 1, 1); for (let i = 0; i < 13; i++) { const n = new T.Group(), a = i * .5, w = 7 + rnd() * 7; [[w, 1.5, 5, 0, 0], [w * .6, 1.5, 4, w * .08, 1.4], [w * .3, 1.2, 3, -w * .1, 2.6]].forEach(([x, y, z, u, v], j) => { const k = new T.Mesh(geo, m); k.scale.set(x, y, z); k.position.set(u, v, 0); n.add(k); if (!j) { const b = new T.Mesh(geo, s); b.scale.set(x * .96, .3, z * .96); b.position.set(u, -.85, 0); n.add(b) } }); n.position.set(Math.sin(a) * 62, 20 + rnd() * 13, Math.cos(a) * 62); n.rotation.y = a; n.traverse(k => k.nuvem = k.isMesh && (k.material === m ? '#ffffff' : '#dcebfb')); g.add(n) } };
// montanhas ao fundo, com neve no topo
const montanhas = g => { const l = []; for (let i = 0; i < 80; i++) { const a = Math.PI + (i / 79 - .5) * 4.6, pico = (c, w, k) => Math.max(0, k * (1 - Math.abs(i - c) / w)), h = 4 + Math.max(pico(12, 9, 13), pico(25, 7, 9), pico(35, 8, 15), pico(46, 7, 10), pico(55, 9, 14), pico(69, 9, 11)) + Math.sin(i * 1.7); for (let j = 0; j < 3; j++) { const r = 44 + j * 5, y = h * (.45 + j * .28); for (let b = 0; b * 2.5 < y; b++) l.push([Math.sin(a) * r, b * 2.5, Math.cos(a) * r, 5, 2.5, 5, b * 2.5 / 16]) } } cubos(g, M('#ffffff'), l, p => p[6] > .72 ? '#f4f9ff' : p[6] > .4 ? '#7f9bc4' : p[6] > .2 ? '#6f9aa8' : '#6da36a').castShadow = false };
// capim, tufos baixos e flores
const lamina = (cor, alto) => new T.MeshLambertMaterial({ side: 2, alphaTest: .5, map: pixel(16, (q, p) => { for (let i = 0; i < 11; i++) { const x = 1 + rnd() * 14 | 0, h = (alto ? 6 : 4) + rnd() * (alto ? 10 : 6) | 0; for (let y = 0; y < h; y++) p(x + (y > h * .6 ? i % 3 - 1 : 0), 15 - y, '#' + new T.Color(cor).multiplyScalar(.7 + y / h * .6).getHexString()) } }) });
const FL = ['#ff4d5e', '#ffd93d', '#ffffff', '#c77dff', '#ff8fd0', '#4d9bff'];
const flor = c => new T.MeshLambertMaterial({ side: 2, alphaTest: .5, map: pixel(16, (q, p) => { p(7, 7, '#3f8f35', 2, 9); p(5, 11, '#4fae45', 2, 1); p(9, 9, '#4fae45', 2, 1); p(5, 2, c, 6, 4); p(6, 1, c, 4, 6); p(7, 3, '#ffe27a', 2, 2) }) });
const cruz = (g, mat, l) => { const k = new T.InstancedMesh(new T.PlaneGeometry(1, 1), mat, l.length * 2), m = new T.Matrix4(), r = new T.Matrix4(); l.forEach(([x, y, z, e], i) => { for (const j of [0, 1]) k.setMatrixAt(i * 2 + j, m.makeTranslation(x, y + e / 2, z).multiply(r.makeRotationY(Math.PI / 4 + j * Math.PI / 2)).scale(new T.Vector3(e, e, e))) }); k.frustumCulled = false; k.receiveShadow = true; g.add(k) };
const verde = (g, livre) => { const pega = (n, R, e0, e1) => { const l = []; while (l.length < n) { const x = rnd() * R * 2 - R, z = rnd() * R * 1.7 - R * 1.15; if (livre(x, z)) continue; l.push([x, morro(Math.round(x), Math.round(z)), z, e0 + rnd() * (e1 - e0)]) } return l }; cruz(g, lamina('#74c247', 1), pega(190, 15, .7, 1.1).filter(p => p[2] < 0 && Math.hypot(p[0], p[2]) > 4)); cruz(g, lamina('#86d455'), pega(170, 8, .3, .55)); FL.forEach(c => cruz(g, flor(c), pega(17, 11, .4, .62).filter(p => Math.hypot(p[0], p[2]) > 2.2 && (p[2] < 1.2 || Math.abs(p[0]) > 2.4 && p[2] < 3.5)))) };
const lago = g => { const a = new T.Mesh(new T.PlaneGeometry(11, 9).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ roughness: .12, transparent: true, opacity: .88, map: pixel(32, (q, p) => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) p(x, y, '#' + new T.Color('#3d9be8').multiplyScalar(Math.sin(x * .5 + Math.sin(y * .7) * 2) > .82 ? 1.45 : .9 + rnd() * .12).getHexString()) }) })); a.position.set(LAGO[0], -.22, LAGO[1]); a.receiveShadow = true; g.add(a); for (const [x, z] of [[-7.6, -6.6], [-5.2, -8.2], [-6.4, -5.6]]) { box(g, .7, .05, .7, '#3f9a45', x, -.17, z); box(g, .22, .16, .22, '#ff9ad0', x + .1, -.08, z) } const j = []; for (let x = -13; x <= 0; x++) for (let z = -13; z <= -2; z++) if (!noLago(x, z) && noLago(x, z, 1.1)) j.push([x, -.44, z, 1.01, 1, 1.01]); cubos(g, mt(ruido('#ecd9a0', .08)), j) };

Object.assign(LUGARES, {
  campo() {
    const g = new T.Group(), alt = (x, z) => noLago(x, z) ? -1 : morro(x, z); pintar(terreno(g, alt, texGrama())); lago(g); nuvens(g); montanhas(g); g.ceu = ['#3f8ff0', '#cfeaff'];
    for (let i = 0; i < 17; i++) { const a = i * .4 + 1.1, r = 13 + rnd() * 12, x = Math.round(Math.sin(a) * r), z = Math.round(Math.cos(a) * r); if (z > 8 && Math.abs(x) < 8 || noLago(x, z, 1.5)) continue; por(g, 'arvore', x, z, {}, morro(x, z), 0, .85 + rnd() * .3) }
    for (let i = 0; i < 5; i++) por(g, 'cerca', 1 + i * 2, -9.2); for (const [x, z, e] of [[8.4, -6, 1], [-3, -10.4, .8], [6.8, -10.6, 1.2]]) { box(g, e * 1.3, e * .8, e, M('#8c9096'), x, e * .4, z); box(g, e * .7, e * .5, e * .7, M('#a2a6ad'), x + e * .2, e, z) }
    verde(g, (x, z) => noLago(x, z, .9)); g.bloco = 1; return g;
  },
  vila() {
    const g = new T.Group(), rua = x => Math.abs(x) < 2.6; pintar(terreno(g, morro, texGrama())); nuvens(g); montanhas(g); g.ceu = ['#3f8ff0', '#cfeaff'];
    for (const [x, z, r, c, t] of [[-8, -9, .4, '#d8ad70', '#a8503a'], [0, -14, 0, '#c9c0b0', '#4f79b8'], [8, -9, -.4, '#d8ad70', '#4f9a6a'], [-13, 0, 1.4, '#c9975c', '#b8463c'], [13, 0, -1.4, '#c9c0b0', '#c9803a']]) por(g, 'casa', x, z, { cor: c, teto: t }, morro(x, z), r);
    const l = []; for (let x = -2; x <= 2; x++) for (let z = -11; z < 10; z++) if (Math.abs(x) < 2 || rnd() < .6) l.push([x, .03, z, 1, .06, 1]); cubos(g, mt(ruido('#c9ab70', .13)), l, () => ['#ffffff', '#f6f0e2', '#eee6d4', '#fff8ea'][rnd() * 4 | 0]).castShadow = false;
    for (const [x, z] of [[-3.3, -3], [3.3, -6.5], [3.3, 1]]) por(g, 'lampiao', x, z); for (const z of [-2.5, -.5]) por(g, 'cerca', 4.2, z, {}, 0, Math.PI / 2); for (const x of [5.3, 7.3]) por(g, 'cerca', x, -3.6);
    for (let i = 0; i < 12; i++) { const x = 5 + i % 4 * .9, z = -2.8 + (i / 4 | 0); box(g, .88, .1, .98, '#6b4526', x, .04, z); box(g, .5, .5, .5, '#ff8f1f', x, .3, z); box(g, .1, .14, .1, '#3f8f35', x, .6, z) } // abóboras
    { const p = new T.Group(), t = M('#8f8f96'); for (const s of [-1, 1]) { box(p, 2, .9, .3, t, 0, .45, s * .85); box(p, .3, .9, 1.4, t, s * .85, .45, 0); box(p, .18, 2, .18, tabua('#7d5836'), s * .8, 1.6, 0) } box(p, 1.4, .1, 1.4, L('#3d9be8'), 0, .6, 0); box(p, 2.4, .25, 1.8, tabua('#a8503a'), 0, 2.65, 0); box(p, 1.4, .25, 1.1, tabua('#a8503a'), 0, 2.9, 0); p.position.set(-4.8, 0, -4.6); g.add(p) } // poço
    for (const [x, z] of [[-4.5, -12], [5, -13], [-11, -5], [11, -5], [-16, -12], [16, -13]]) por(g, 'arvore', x, z, {}, morro(x, z), 0, .85);
    verde(g, x => rua(x)); g.bloco = 1; return g;
  },
  fim() {
    const g = new T.Group(), chao = mt(pixel(16, (q, p) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, '#' + new T.Color('#e6e3a6').multiplyScalar(rnd() < .16 ? .74 : .92 + rnd() * .14).getHexString()) })), ob = mt(pixel(16, (q, p) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p(x, y, ['#1c1430', '#2a1d48', '#3a2766', '#5a3a96'][Math.min(3, rnd() * rnd() * 5 | 0)]) }));
    terreno(g, (x, z) => Math.hypot(x, z) > 15 + Math.sin(x) ? null : 0, chao);
    for (const [x, z, h] of [[-9, -8, 8], [7.5, -10, 11], [-2.5, -13, 6], [12, -2, 8]]) { for (let y = 0; y < h; y++) { const w = 2.6 + (y % 3 === 0 ? .24 : 0); box(g, w, 1, w, ob, x, y + .5, z) } box(g, 1.5, .3, 1.5, M('#77777f'), x, h + .15, z); const k = box(g, .85, .85, .85, L('#ff9af5'), x, h + 1.1, z); k.rotation.set(.7, .7, 0); const v = box(g, 1.25, 1.25, 1.25, new T.MeshBasicMaterial({ color: '#d9a8ff', transparent: true, opacity: .35 }), x, h + 1.1, z); v.rotation.set(.7, .3, .4); v.castShadow = false }
    for (const [x, z, h] of [[-5, -4.5, 3], [4.6, -5.5, 4], [6.5, -3, 2], [-7, -2, 2]]) { for (let y = 0; y < h; y++) box(g, .4, 1, .4, '#8a5a9a', x, y + .5, z); box(g, 1.2, .35, .35, '#8a5a9a', x, h - .6, z); for (const s of [-1, 1]) { box(g, .35, .7, .35, '#8a5a9a', x + s * .5, h - .2, z); box(g, .6, .5, .6, L('#d9a0f0'), x + s * .5, h + .35, z) } } // plantas roxas
    for (const [x, y, z, r] of [[-20, 5, -30, 5], [18, 9, -36, 6], [2, 14, -44, 7]]) for (let i = 0; i < 4; i++) box(g, (r - i * 1.3) * 2, 1.2, (r - i * 1.3) * 2, chao, x, y - i * 1.2, z);
    for (let i = 0; i < 60; i++) { const k = box(g, .07, .07, .07, L('#d880ff'), rnd() * 22 - 11, .3 + rnd() * 6, rnd() * 16 - 13); k.castShadow = false }
    g.ceu = ['#0d0720', '#4a2a78']; g.escuro = .6; g.bloco = 1; return g;
  },
});
