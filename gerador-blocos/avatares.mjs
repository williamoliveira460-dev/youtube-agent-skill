// Avatares arredondados com expressão no rosto (visual próprio, feito por código).
import * as T from 'three';
import { RoundedBoxGeometry as RB } from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
const ch = {}, memo = (k, f) => ch[k] ??= f();
export const S = (c, r = .6) => memo('s' + c + r, () => new T.MeshStandardMaterial({ color: c, roughness: r }));
export const rb = (g, w, h, d, m, x = 0, y = 0, z = 0, r = .07) => { const k = new T.Mesh(memo(`${w},${h},${d},${r}`, () => new RB(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1))), typeof m === 'string' ? S(m) : m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; g.add(k); return k };
const bola = (g, r, m, x, y, z) => { const k = new T.Mesh(memo('b' + r, () => new T.SphereGeometry(r, 14, 10)), S(m, .5)); k.position.set(x, y, z); k.castShadow = true; g.add(k); return k };
export const tela = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d')); const t = new T.CanvasTexture(k); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t };
function rosto(e) {
  return memo('r' + e, () => new T.MeshBasicMaterial({ transparent: true, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, map: tela(256, 256, g => {
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = '#161616'; const l = (w, ...p) => { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke() }, arco = (x, y, r, a, b, w = 9) => { g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a, b); g.stroke() }, P = Math.PI;
    const olho = (x, y, r = 20, dx = 0, dy = 0, cor = '#2b6fe0') => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y, r, r * 1.2, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke(); g.fillStyle = cor; g.beginPath(); g.arc(x + dx, y + dy, r * .55, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(x + dx, y + dy, r * .3, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + dx - 4, y + dy - 5, r * .16, 0, 7); g.fill(); g.fillStyle = '#161616' };
    const ponto = (x, y) => { g.beginPath(); g.ellipse(x, y, 12, 18, 0, 0, 7); g.fill() };
    const dentes = (x, y, w, h) => { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + h * .3, x + w, y); g.quadraticCurveTo(x + w * .8, y + h, x, y + h * 1.1); g.quadraticCurveTo(x - w * .8, y + h, x - w, y); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 7; g.stroke(); g.save(); g.clip(); for (let i = -4; i <= 4; i++) l(3, x + i * w / 4.5, y - 5, x + i * w / 4.5, y + h * 1.2); l(3, x - w, y + h * .55, x + w, y + h * .55); g.restore(); g.fillStyle = '#161616' };
    if (e === 'feliz') { arco(80, 112, 20, P * 1.1, P * 1.9); arco(176, 112, 20, P * 1.1, P * 1.9); g.beginPath(); g.moveTo(84, 148); g.quadraticCurveTo(128, 162, 172, 148); g.quadraticCurveTo(160, 212, 128, 212); g.quadraticCurveTo(96, 212, 84, 148); g.fillStyle = '#7a1f28'; g.fill(); g.lineWidth = 7; g.stroke(); g.fillStyle = '#ff7f8c'; g.beginPath(); g.ellipse(128, 198, 22, 11, 0, 0, 7); g.fill() }
    else if (e === 'triste') { olho(82, 112, 22, 0, 7); olho(174, 112, 22, 0, 7); l(8, 52, 82, 98, 66); l(8, 204, 82, 158, 66); arco(128, 208, 30, P * 1.15, P * 1.85) }
    else if (e === 'choro') { olho(82, 112, 24, 0, 5); olho(174, 112, 24, 0, 5); l(8, 50, 78, 100, 62); l(8, 206, 78, 156, 62); g.fillStyle = '#53c4ff'; for (const x of [70, 186]) { g.beginPath(); g.roundRect(x - 11, 138, 22, 100, 11); g.fill() } g.fillStyle = '#7a1f28'; g.beginPath(); g.ellipse(128, 194, 28, 20, 0, P, 0); g.fill(); g.stroke() }
    else if (e === 'bravo') { l(11, 48, 84, 106, 108); l(11, 208, 84, 150, 108); ponto(86, 126); ponto(170, 126); arco(128, 216, 38, P * 1.15, P * 1.85, 10) }
    else if (e === 'susto') { olho(80, 108, 30, 0, 0, '#111'); olho(176, 108, 30, 0, 0, '#111'); l(7, 50, 58, 96, 50); l(7, 206, 58, 160, 50); g.beginPath(); g.ellipse(128, 194, 20, 30, 0, 0, 7); g.fillStyle = '#5a1720'; g.fill(); g.lineWidth = 7; g.stroke() }
    else if (e === 'sorrisao') { l(9, 48, 76, 102, 92); l(9, 208, 76, 154, 92); ponto(82, 114); ponto(174, 114); dentes(128, 144, 76, 54) }
    else if (e === 'desconfiado') { olho(82, 116, 20, 9, 2); olho(174, 116, 20, 9, 2); l(12, 56, 98, 108, 98); l(12, 148, 98, 200, 98); l(9, 100, 190, 156, 182) }
    else if (e === 'dormindo') { arco(82, 104, 20, P * .1, P * .9); arco(174, 104, 20, P * .1, P * .9); g.beginPath(); g.ellipse(128, 180, 12, 9, 0, 0, 7); g.fill() }
    else if (e === 'apaixonado') { g.fillStyle = '#ff3b5c'; for (const x of [80, 176]) { g.beginPath(); g.arc(x - 12, 100, 15, 0, 7); g.arc(x + 12, 100, 15, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 27, 106); g.lineTo(x + 27, 106); g.lineTo(x, 138); g.fill() } arco(128, 150, 38, P * .15, P * .85) }
    else { ponto(84, 114); ponto(172, 114); if (e === 'serio') l(9, 98, 186, 158, 186); else arco(128, 148, 42, P * .15, P * .85) }
  }) }));
}
const camisa = (cor, t, pele) => memo('c' + cor + t, () => new T.MeshStandardMaterial({ roughness: .65, map: tela(128, 128, g => {
  g.fillStyle = cor; g.fillRect(0, 0, 128, 128);
  if (t === 'listras') { g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) g.fillRect(0, 8 + i * 32, 128, 15) }
  if (t === 'raio') { g.fillStyle = '#ffe14a'; g.beginPath(); [[70, 24], [42, 70], [62, 70], [52, 106], [88, 54], [66, 54], [82, 24]].forEach(p => g.lineTo(...p)); g.fill() }
  if (t === 'terno') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(40, 0); g.lineTo(88, 0); g.lineTo(64, 74); g.fill(); g.fillStyle = '#d8262f'; g.fillRect(58, 4, 12, 58) }
  if (t === 'coracao') { g.fillStyle = '#fff'; g.beginPath(); g.arc(52, 54, 14, 0, 7); g.arc(76, 54, 14, 0, 7); g.fill(); g.beginPath(); g.moveTo(39, 60); g.lineTo(89, 60); g.lineTo(64, 92); g.fill() }
  if (t === 'moleton') { g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(30, 76, 68, 34); g.fillStyle = '#fff'; g.fillRect(50, 0, 5, 40); g.fillRect(73, 0, 5, 40) }
  if (t === 'policia') { g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(88, 40, 11, 0, 7); g.fill(); g.fillStyle = '#111'; g.fillRect(60, 0, 9, 80); g.fillRect(0, 108, 128, 14) }
}) }));
const CAB = {
  cachos: (g, c) => { for (let i = 0; i < 34; i++) { const a = i * 2.4, k = i / 34, r = Math.sqrt(1 - (1 - k) ** 2) * .38; const y = .70 - k * .3, z = Math.cos(a) * r - .05; if (z > .22 && y < .54) continue; bola(g, .13, c, Math.sin(a) * r, y, z) } for (let i = 0; i < 12; i++) bola(g, .13, c, (i % 4 - 1.5) * .19, .16 + (i / 4 | 0) * .15, -.33) },
  bacon: (g, c, c2) => { rb(g, .74, .26, .74, c, 0, .62, -.02, .12); rb(g, .7, .5, .2, c, 0, .36, -.32, .09); for (let i = 0; i < 6; i++) { const k = rb(g, .15, .34 + (i % 3) * .07, .1, i % 2 ? c : c2, -.31 + i * .125, .64, .34, .05); k.rotation.z = (i - 2.5) * .12 } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) rb(g, .1, .4 + i * .05, .17, i % 2 ? c2 : c, s * .36, .42, .18 - i * .18, .05) },
  longo: (g, c) => { rb(g, .76, .28, .76, c, 0, .6, -.02, .13); rb(g, .76, 1, .22, c, 0, .16, -.33, .1); for (const s of [-1, 1]) rb(g, .13, .8, .4, c, s * .36, .24, -.12, .06); rb(g, .62, .15, .12, c, .04, .55, .33, .06) },
  curto: (g, c) => { rb(g, .72, .22, .72, c, 0, .62, -.02, .1); rb(g, .7, .36, .16, c, 0, .42, -.31, .07); for (const s of [-1, 1]) rb(g, .08, .22, .5, c, s * .345, .48, -.06, .04) },
  topete: (g, c) => { CAB.curto(g, c); for (let i = 0; i < 4; i++) rb(g, .2, .26, .3, c, -.24 + i * .16, .74, .2 - i * .03, .09).rotation.x = -.5 },
  bone: (g, c) => { rb(g, .74, .28, .74, c, 0, .62, -.01, .13); rb(g, .6, .06, .4, c, 0, .52, .46, .03); rb(g, .68, .25, .12, '#4a2f1c', 0, .38, -.31, .05) },
  coroa: (g, c) => { CAB.curto(g, c); rb(g, .72, .14, .72, '#ffc928', 0, .74, 0, .03); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; rb(g, .12, .22, .12, '#ffc928', Math.sin(a) * .31, .88, Math.cos(a) * .31, .03) } },
  dino: g => { for (let i = 0; i < 5; i++) rb(g, .12, .24, .2, '#ffb03a', 0, .76 - i * .17, .1 - i * .11, .04); rb(g, .5, .22, .3, '#4fb868', 0, .1, .36, .08) },
  chuca: g => { bola(g, .09, '#6b4526', 0, .68, 0) },
  coque: (g, c) => { CAB.curto(g, c); bola(g, .22, c, 0, .88, -.12) },
};
const D = {
  leo: { pele: '#c98f62', cab: ['cachos', '#2f1d14'], cor: '#4a90e8', est: 'listras', calca: '#1f2a55', pe: '#ff6a2a', moch: '#ffc928' },
  leo27: { pele: '#b98a68', cab: ['cachos', '#1c120d'], cor: '#2c3560', est: 'listras', calca: '#15182c', pe: '#7a3418', moch: '#9a7a1c' },
  noob: { pele: '#ffd93b', cor: '#1f6fe0', calca: '#6cc03c', pe: '#6cc03c' },
  bia: { pele: '#f3c9a5', cab: ['longo', '#ff5fa2'], cor: '#8a4fe0', est: 'coracao', calca: '#ffffff', pe: '#ff5fa2' },
  bacon: { pele: '#eec39a', cab: ['bacon', '#8a4a22', '#c98238'], cor: '#2b2b33', est: 'moleton', calca: '#2b2b33', pe: '#ffffff' },
  rico: { pele: '#f3c9a5', cab: ['coroa', '#2b1c16'], cor: '#16161c', est: 'terno', calca: '#16161c', pe: '#ffc928' },
  aluno: { pele: '#8a5a3c', cab: ['topete', '#17110e'], cor: '#e8343f', est: 'raio', calca: '#2d3f7a', pe: '#ffffff', moch: '#2fae5a' },
  prof: { pele: '#f3c9a5', cab: ['coque', '#9a5a2a'], cor: '#1f9a8a', calca: '#47305c', pe: '#33213f' },
  diretor: { pele: '#eec39a', cab: ['curto', '#9a9aa2'], cor: '#5a2230', est: 'terno', calca: '#33222a', pe: '#111111' },
  dino: { pele: '#4fb868', cab: ['dino'], cor: '#3d9e55', est: 'terno', calca: '#2f7f46', pe: '#2f7f46', rabo: 1 },
  bebe: { pele: '#c98f62', cab: ['chuca'], cor: '#9fdcff', calca: '#ffffff', pe: '#c98f62', esc: .5 },
  policial: { pele: '#c98f62', cab: ['bone', '#1b2d6b'], cor: '#27449a', est: 'policia', calca: '#1b2d6b', pe: '#111111' },
  vizinha: { pele: '#ffd93b', cab: ['longo', '#e8a81e'], cor: '#ffe14a', calca: '#8fd3f5', pe: '#ffffff' },
};
export function avatar(n) {
  const d = D[n], G = new T.Group(), E = new T.Group(), c = G.corpo = new T.Group(); E.scale.setScalar(.66); G.add(E); E.add(c); G.p = {}; G.alt = 2.02; if (d.esc) G.esc = d.esc;
  const parte = (k, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); g.base = g.position.clone(); c.add(g); G.p[k] = g; return g };
  const cab = parte('cab', 0, 2.02, 0); cab.scale.setScalar(1.42); rb(cab, .64, .62, .62, d.pele, 0, .33, 0, .13);
  const f = new T.Mesh(memo('pl', () => new T.PlaneGeometry(.56, .56)), rosto('normal')); f.position.set(0, .32, .316); cab.add(f); G.rosto = e => { f.material = rosto(e || 'normal') };
  if (d.cab) CAB[d.cab[0]](cab, d.cab[1], d.cab[2]);
  const t = parte('tronco', 0, 1.5, 0), m = S(d.cor); rb(t, 1, 1.02, .52, m); if (d.est) { const k = new T.Mesh(memo('plt', () => new T.PlaneGeometry(.9, .92)), camisa(d.cor, d.est)); k.position.z = .263; t.add(k); if (d.est === 'listras') { const b = k.clone(); b.rotation.y = Math.PI; b.position.z = -.263; t.add(b) } }
  if (d.moch) { rb(t, .78, .85, .34, d.moch, 0, .02, -.42, .12); rb(t, .5, .32, .12, d.moch, 0, -.16, -.62, .05); for (const s of [-1, 1]) rb(t, .1, .9, .06, d.moch, s * .33, .05, .27, .02) } if (d.rabo) for (let i = 0; i < 4; i++) rb(t, .4 - i * .07, .4 - i * .07, .4, d.pele, 0, -.4 - i * .06, -.4 - i * .28, .1);
  for (const s of [-1, 1]) { const b = parte(s < 0 ? 'be' : 'bd', s * .76, 1.92, 0); rb(b, .48, .5, .5, d.est === 'listras' ? camisa(d.cor, 'listras') : m, 0, -.15, 0); rb(b, .46, .58, .48, d.pele, 0, -.62, 0); const p = parte(s < 0 ? 'pe' : 'pd', s * .255, 1, 0); rb(p, .49, .82, .5, d.calca, 0, -.4, 0); rb(p, .5, .22, .54, d.pe, 0, -.88, .02) }
  return G;
}
