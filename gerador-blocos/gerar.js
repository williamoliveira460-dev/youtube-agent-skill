// Roteiro pronto -> vídeo. Uso: node gerar.js roteiros/ARQUIVO.json [--rapido] [--conferir]
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'); const arqs = process.argv.slice(2).filter(a => !a.startsWith('--')).map(a => path.resolve(a)), op = f => process.argv.includes(f); process.chdir(__dirname);
(async () => {
  const { validar } = await import('./regras.mjs'); let ruim = 0; if (!arqs.length) throw Error('Uso: node gerar.js ROTEIRO.json [--rapido] [--conferir]');
  for (const a of arqs) { const e = validar(JSON.parse(fs.readFileSync(a, 'utf8'))); if (e.length) { ruim = 1; console.error(path.basename(a) + '\n  ' + e.join('\n  ')) } } if (ruim) process.exit(1); if (op('--conferir')) return console.log(`${arqs.length} roteiro(s) sem erro.`);
  if (!fs.existsSync('voz/tokens.txt')) throw Error('Falta a voz. Veja "Instalar" no README.');
  for (const a of arqs) {
    const slug = path.basename(a, '.json'), d = `saida/${slug}`, run = (c, ...x) => execFileSync(c, x, { stdio: 'inherit' }), py = fs.existsSync('.venv/bin/python') ? '.venv/bin/python' : 'python3'; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); fs.copyFileSync(a, `${d}/roteiro.json`);
    run(py, 'voz.py', 'voz', `${d}/voz.wav`, `${d}/roteiro.json`); run(process.execPath, 'som.mjs', `${d}/roteiro.json`, `${d}/som.wav`); console.log(`Desenhando ${slug}...`); run(process.execPath, 'render.js', op('--rapido') ? '360' : '1080', `${d}/quadros`, `${d}/roteiro.json`); const mp4 = `${d}/${slug}${op('--rapido') ? '-previa' : ''}.mp4`;
    run('ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', `${d}/quadros/%05d.jpg`, '-i', `${d}/som.wav`, '-i', `${d}/voz.wav`, '-filter_complex', '[2]aresample=44100,asplit[v][k];[1]aresample=44100,volume=0.55[s];[s][k]sidechaincompress=threshold=0.04:ratio=4:attack=15:release=200[f];[f][v]amix=inputs=2:duration=longest:normalize=0,loudnorm=I=-14:TP=-1.5,aresample=44100[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', mp4);
    fs.rmSync(`${d}/quadros`, { recursive: true }); const r = JSON.parse(fs.readFileSync(a, 'utf8')); console.log(`\nPronto: ${mp4}\nTítulo: ${r.titulo}\nDescrição: ${r.descricao || ''} ${(r.hashtags || []).map(h => '#' + h).join(' ')}\n`);
  }
})().catch(e => { console.error('Erro: ' + e.message); process.exit(1) });
