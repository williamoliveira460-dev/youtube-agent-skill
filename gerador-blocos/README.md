# Gerador "E se..." em blocos

Transforma um roteiro `.json` em um Short vertical com cenário 3D, personagens, narração em português, legendas, música e efeitos. Tem três visuais:

- **`"jogo": "roblox"`**: avatares arredondados, com expressões no rosto, em bairro, escola, quarto e obby.
- **`"jogo": "minecraft"`**: mundo de blocos com textura quadriculada, corações de vida na tela e monstros.
- **`"jogo": "animeverso"`**: Kai, Nix e o espaço, com traço de anime, contorno e olhos grandes. O código fica em `animeverso.mjs`, `cidade.mjs` e `norte.mjs`.

Não usa chave de API nem serviço pago.

### Filmes: visual de cinema

Com `"filme": "NOME"` no roteiro, o vídeo é desenhado por `filmes/NOME.mjs`, um filme dirigido plano a plano, no lugar do cenário automático. As `cenas` continuam mandando na voz e nas legendas.

- `filmes/cine.mjs` é a câmera: borrão de movimento, desfoque de fundo, brilho, correção de cor, fumaça e céu.
- `filmes/terra.mjs` é o exemplo: cidade que se quebra em pedaços, planeta com mapa real e polo com aurora.
- `filmes/NOME-som.py`, se existir, faz a trilha. Sem ele, vale o `som.mjs`.
- Confira planos soltos antes do vídeo todo: `node render.js 432 PASTA ROTEIRO 1.5,8,12 8` (o último número é a qualidade do borrão). O roteiro precisa já ter passado pelo `voz.py`.
- O render final é bem mais lento que o dos outros visuais.

Os mapas da Terra em `filmes/img` são imagens da NASA, tiradas do pacote `three-globe` (MIT). A letra é a Montserrat (OFL, licença em `filmes/legenda-LICENCA.txt`).

## Instalar

Precisa de Node 20+, Python 3.10+ e ffmpeg.

```bash
cd gerador-blocos
npm install
npm install --no-save playwright && npx playwright install chromium   # pule se já tiver o Playwright
python3 -m venv .venv && .venv/bin/pip install "sherpa-onnx<2" numpy
curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-pt_BR-cadu-medium.tar.bz2
tar xf vits-piper-pt_BR-cadu-medium.tar.bz2 && mv vits-piper-pt_BR-cadu-medium voz
```

## Usar

```bash
node gerar.js roteiros/semana-01/*.json --conferir     # só procura erros nos roteiros
node gerar.js roteiros/semana-01/01-*.json --rapido    # prévia pequena
node gerar.js roteiros/semana-01/01-*.json             # vídeo final, 1080x1920
```

O vídeo sai em `saida/NOME/`. No fim, o programa mostra o título e a descrição para colar no YouTube.

### Outra voz

Com `"narrador": "supertonic:6"` no roteiro, a narração usa o Supertonic 3 (licença MIT, dez vozes, de 0 a 9). `"narrador": "faber"` usa a voz Faber do Piper (domínio público). Sem esse campo, vale a voz padrão. O Supertonic sai um pouco diferente a cada gravação: grave algumas vezes, fique com a melhor e passe em `gerar.js ... --narracao=ARQ`. Para instalar:

```bash
curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2
tar xjf sherpa-onnx-supertonic-3-*.tar.bz2 && mkdir -p voz && mv sherpa-onnx-supertonic-3-*/ voz/supertonic
curl -LO https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-pt_BR-faber-medium.tar.bz2
tar xjf vits-piper-pt_BR-faber-medium.tar.bz2 && mv vits-piper-pt_BR-faber-medium voz/faber
```

## Escrever um roteiro

```json
{
  "titulo": "E se...?",
  "descricao": "Uma frase.",
  "hashtags": ["shorts", "minecraft"],
  "jogo": "minecraft",
  "cenas": [
    {
      "fala": "E se o Creeper só quisesse um *abraço*?",
      "lugar": "vila",
      "camera": "geral>perto:1",
      "atores": ["creeper .8,0 g-60", "heroi -1.2,0 g60 treme"],
      "objetos": ["flor 0,.7"],
      "efeitos": ["tarde"],
      "coracoes": [10, 4]
    }
  ]
}
```

| Campo | O que faz |
|---|---|
| `fala` | O que a voz diz. `*palavra*` fica vermelha na legenda. |
| `voz` | Opcional. A mesma fala escrita como se pronuncia, para corrigir palavras em inglês. |
| `camera` | `geral>perto:2` começa aberta e corta para o rosto do 2º ator. `:o1` mira o 1º objeto. |
| `coracoes` | `5` fixo, ou `[10, 4]` para cair durante a cena. |
| `contador` | `[1000000, 0, "ROBUX"]` |
| `texto` | Aviso no topo. `\|` quebra a linha. |

**Ator ou objeto**, nesta ordem: `nome x,z` e depois o que quiser: `ação`, `rosto`, `>x,z` (anda até lá), `g90` (gira), `e1.5` (tamanho), `h1` (altura do chão), `@.4` (começa em 40% da cena), `"TEXTO"` em placa, tela e botão, `#ff0000` (cor). O `x` vai da esquerda para a direita, e o `z` positivo chega mais perto da câmera.

| Lista | Opções |
|---|---|
| Avatares (estilo Roblox) | leo, noob, bia, bacon, rico, aluno, prof, diretor, dino, bebe, policial, vizinha |
| Animeverso | kai, nix, gato, gatobola, drago, dragoasinha, dragoraiox, dragovoo, susanoo, susanoogolpe, princesa, aldeao, aldea, orochi, orochiolhos, orochibebe, pinguim, fenrir, fenrirquebra, fenrirferro, fenrircresce, fenrirdesconfia, fenrirpreso, tyr, tyrmao, odin, guerreiro, deusa, anao, anaob, kaioculos, kaiposte, nixcachecol |
| Personagens de blocos | heroi, steve, sombra, zumbi, esqueleto, aldeao, golem, creeper, vaca, porco, galinha, abelha, phantom, dragao, ghast |
| Objetos | predios, prediosvoam, prediosvoltam, vento, onda, setas, terratrava, terravolta, relogio, caudagolpe, kusanagi, atlas, atlas2, solimplode, terraorbita, buracocidade, terragelo, relogiolento, solfrio, bigorna, calendario, terra, lua, balanca, ossada, ossocheio, ossooco, quetzal, girafa, besouro, arvore, casa, tocha, cama, bau, portal, placa, botao, cadeira, cacto, flor, mesa, porta, vidro, bloco, diamante, livro, moeda, trofeu, ilha, abrigo, berco, sofa, tela, tnt, pocao, fogo, bolo, carrinho, interroga, exclama |
| Lugares | rua, parque, escola, sala, quarto, corredor, obby, vazio, campo, vila, caverna, base, nether, fim, espaco, nave, ilhaceu, nuvens, japao, aldeia, tempestade, cidade, polo, norte, forja, cidadegelo |
| Ações | parado, anda, corre, pula, acena, gira, treme, pisca, desmonta, cai, voa, danca, soca, senta, deita, chora, cresce, encolhe, some, surge, comemora, aponta, tomba, sobe, queima, flutua, quebra, dano, lancado, afunda e enrola (só o gato), abre, capota, cospe e espirra (só o dragão) |
| Rostos (avatares e Animeverso) | feliz, triste, bravo, susto, sorrisao, choro, serio, desconfiado, dormindo, apaixonado, acorda (só gatos) |
| Câmeras | geral, medio, perto, baixo, alto, cima, lateral, orbita, costas, ombro |
| Efeitos | noite, tarde, chuva, neve, lava, terremoto, explosao, desaba, agua, chaolava, confete, glitch, branco, preto, vagalumes, fogo, apaga |

Efeito sonoro na hora certa: `"sons": [["boom", 0.9], ["sino", 2.1, 0.5]]` na cena (nome, segundo dentro da cena, volume). Nomes: boom, metal, sino, tic, sopro, suga, rosnado.

Narração do ElevenLabs: `narra.py` monta o par `.wav`/`.json` com o tempo real de cada palavra, e a legenda segue a voz.

## Licenças

- Fonte Luckiest Guy: Apache 2.0.
- Voz `pt_BR-cadu-medium`, do Piper: CC0.
- three.js: MIT.
- Personagens, cenários, música e efeitos sonoros são desenhados e gerados pelo código desta pasta. Nenhuma textura, som ou logotipo dos jogos foi copiado.

Conteúdo de fã, sem ligação com Roblox Corporation, Mojang ou Microsoft.
