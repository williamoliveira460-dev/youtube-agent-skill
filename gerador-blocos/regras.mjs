// O que um roteiro pode usar. Compartilhado por gerar.js, mundo.mjs e som.mjs.
export const AVATARES = ['leo', 'noob', 'bia', 'bacon', 'rico', 'aluno', 'prof', 'diretor', 'dino', 'bebe', 'policial', 'vizinha'];
export const BLOCOS = ['heroi', 'steve', 'sombra', 'zumbi', 'esqueleto', 'aldeao', 'golem', 'creeper', 'vaca', 'porco', 'galinha', 'abelha', 'phantom', 'dragao', 'ghast'];
export const ANIME = ['kai', 'nix', 'gato', 'gatobola', 'drago', 'dragoasinha', 'dragoraiox', 'dragovoo', 'susanoo', 'susanoogolpe', 'princesa', 'aldeao', 'aldea', 'orochi', 'orochiolhos', 'orochibebe', 'pinguim', 'fenrir', 'fenrirquebra', 'fenrirferro', 'fenrircresce', 'fenrirdesconfia', 'fenrirpreso', 'tyr', 'tyrmao', 'odin', 'guerreiro', 'deusa', 'anao', 'anaob', 'kaioculos', 'kaiposte', 'nixcachecol'];
export const OBJETOS = ['predios', 'prediosvoam', 'prediosvoltam', 'vento', 'onda', 'setas', 'terratrava', 'terravolta', 'relogio', 'caudagolpe', 'kusanagi', 'atlas', 'atlas2', 'solimplode', 'terraorbita', 'buracocidade', 'terragelo', 'relogiolento', 'solfrio', 'bigorna', 'calendario', 'terra', 'lua', 'balanca', 'ossada', 'ossocheio', 'ossooco', 'quetzal', 'girafa', 'besouro', 'arvore', 'casa', 'tocha', 'cama', 'bau', 'portal', 'placa', 'botao', 'cadeira', 'cacto', 'flor', 'mesa', 'porta', 'vidro', 'bloco', 'diamante', 'livro', 'moeda', 'trofeu', 'ilha', 'abrigo', 'berco', 'sofa', 'tela', 'tnt', 'pocao', 'fogo', 'bolo', 'carrinho', 'interroga', 'exclama'];
export const LUGARES = { rua: 'bairro colorido', parque: 'árvores coloridas', escola: 'frente da escola', sala: 'sala de aula', quarto: 'quarto', corredor: 'corredor da escola', obby: 'plataformas no céu', vazio: 'mundo branco', campo: 'campo de blocos', vila: 'vila de blocos', caverna: 'caverna com minérios', base: 'cidade subterrânea', nether: 'mundo de lava', fim: 'ilha no escuro', espaco: 'espaço com nebulosa', nave: 'ponte da nave Aurora', ilhaceu: 'ilha flutuante', nuvens: 'voo entre nuvens', japao: 'vale japonês à noite', aldeia: 'aldeia japonesa à noite', tempestade: 'vale com raios', cidade: 'cidade brasileira à beira-mar', polo: 'polo gelado com iglu', norte: 'vale nevado nórdico com aurora', forja: 'forja dos anões na montanha', cidadegelo: 'a cidade congelada' };
export const ACOES = ['parado', 'anda', 'corre', 'pula', 'acena', 'gira', 'treme', 'pisca', 'desmonta', 'cai', 'voa', 'danca', 'soca', 'senta', 'deita', 'chora', 'cresce', 'encolhe', 'some', 'surge', 'comemora', 'aponta', 'tomba', 'sobe', 'queima', 'flutua', 'quebra', 'dano', 'afunda', 'enrola', 'abre', 'capota', 'cospe', 'espirra', 'lancado'];
export const ROSTOS = ['feliz', 'triste', 'bravo', 'susto', 'sorrisao', 'choro', 'serio', 'desconfiado', 'dormindo', 'apaixonado', 'acorda'];
export const EFEITOS = ['noite', 'tarde', 'chuva', 'neve', 'lava', 'terremoto', 'explosao', 'desaba', 'agua', 'chaolava', 'confete', 'glitch', 'branco', 'preto', 'vagalumes', 'fogo', 'apaga'];
export const CAMERAS = ['geral', 'medio', 'perto', 'baixo', 'alto', 'cima', 'lateral', 'orbita', 'costas', 'ombro'];

// "leo 0,1 anda feliz >2,1 g90 e1.5 h3 @.4" ou: placa 2,0 "FASE 1" surge
export function ler(s) {
  const o = { acao: 'parado', x: 0, z: 0 }; s = s.replace(/"([^"]*)"/, (_, t) => { o.texto = t.replace(/\|/g, '\n'); return '' });
  s.trim().split(/\s+/).forEach((w, i) => {
    const p = w => w.split(',').map(Number);
    if (!i) o.quem = w; else if (/^-?[\d.]+,-?[\d.]+$/.test(w)) [o.x, o.z] = p(w); else if (/^>-?[\d.]+,-?[\d.]+$/.test(w)) o.para = p(w.slice(1));
    else if (/^g-?[\d.]+$/.test(w)) o.giro = +w.slice(1) * Math.PI / 180; else if (/^e[\d.]+$/.test(w)) o.esc = +w.slice(1); else if (/^h-?[\d.]+$/.test(w)) o.h = +w.slice(1); else if (/^@[\d.]+$/.test(w)) o.em = +w.slice(1);
    else if (/^#[0-9a-f]{6}$/i.test(w)) o.cor = w; else if (ACOES.includes(w)) o.acao = w; else if (ROSTOS.includes(w)) o.rosto = w; else throw Error(`não entendi "${w}" em "${s.trim()}"`);
  }); return o;
}
export function validar(r) {
  const e = [], n = (i, m) => e.push(`Cena ${i + 1}: ${m}`);
  if (!r.titulo) e.push('Falta o título'); if (!r.cenas?.length) e.push('Faltam as cenas');
  (r.cenas || []).forEach((c, i) => {
    if (!c.fala?.trim()) n(i, 'sem fala'); if (!Object.hasOwn(LUGARES, c.lugar)) n(i, `lugar inválido (${c.lugar})`);
    for (const [k, l] of [['atores', [...AVATARES, ...BLOCOS, ...ANIME]], ['objetos', OBJETOS]]) for (const s of c[k] || []) try { const o = ler(s); if (!l.includes(o.quem)) n(i, `${k}: não existe "${o.quem}"`) } catch (x) { n(i, x.message) }
    for (const f of c.efeitos || []) if (!EFEITOS.includes(f)) n(i, `efeito inválido (${f})`);
    for (const k of (c.camera || 'geral').split('>')) { const [a, b] = k.split(':'); if (!CAMERAS.includes(a)) n(i, `câmera inválida (${k})`); if (b && !(b[0] === 'o' ? c.objetos?.[b.slice(1) - 1] : c.atores?.[b - 1])) n(i, `câmera sem alvo (${k})`) }
  }); return e;
}
// Cada fala vira 1 ou mais planos: "geral>perto" corta no meio da fala.
export const planos = cenas => cenas.flatMap((c, i) => { const k = (c.camera || 'geral').split('>'), d = (c.fim - c.inicio) / k.length; return k.map((cam, j) => ({ i, cam, a: c.inicio + d * j, b: c.inicio + d * (j + 1) })) });
export const limpa = s => s.replace(/\*/g, '');
// Legenda: 1 ou 2 palavras por vez. *palavra* sai em destaque.
export const legendas = cenas => cenas.flatMap(c => {
  const g = []; for (const w of c.fala.trim().split(/\s+/)) { const u = g.at(-1); if (u && !/[.,!?:]$/.test(u) && (limpa(u).length <= 3 || limpa(w).length <= 2) && limpa(u + w).length <= 11 && u.split(' ').length < 2) g[g.length - 1] += ' ' + w; else g.push(w) }
  const p = g.map(x => limpa(x).length + 2 + (/[.!?]$/.test(x) ? 4 : /[,:]$/.test(x) ? 2 : 0)), tot = p.reduce((a, b) => a + b); let t = c.inicio;
  return g.map((x, i) => { const a = t; t += (c.fimFala - c.inicio) * p[i] / tot; return { a, b: i === g.length - 1 ? c.fim : t, s: limpa(x).replace(/[.,:]+$/, '').toUpperCase(), d: x.includes('*') } });
});
