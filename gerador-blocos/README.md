# Gerador "E se..." em blocos

Transforma um roteiro `.json` em um Short vertical com cenário 3D, personagens, narração em português, legendas, música e efeitos. Tem dois visuais:

- **`"jogo": "roblox"`**: avatares arredondados, com expressões no rosto, em bairro, escola, quarto e obby.
- **`"jogo": "minecraft"`**: mundo de blocos com textura quadriculada, corações de vida na tela e monstros.

Não usa chave de API nem serviço pago.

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
| `narracao` | Opcional, no roteiro (fora das cenas). Pasta com `01.mp3`, `02.mp3`..., uma fala gravada por cena. Substitui a voz do Piper. |
| `voz` | Opcional. A mesma fala escrita como se pronuncia, para corrigir palavras em inglês. |
| `pausa` | Opcional. Segundos de silêncio depois da fala. |
| `mudo` | Cena sem `fala`: a duração em segundos. |
| `camera` | `geral>perto:2` começa aberta e corta para o rosto do 2º ator. `:o1` mira o 1º objeto. |
| `coracoes` | `5` fixo, ou `[10, 4]` para cair durante a cena. |
| `contador` | `[1000000, 0, "ROBUX"]` |
| `texto` | Aviso no topo. `\|` quebra a linha. |

**Ator ou objeto**, nesta ordem: `nome x,z` e depois o que quiser: `ação`, `rosto`, `>x,z` (anda até lá), `g90` (gira), `e1.5` (tamanho), `h1` (altura do chão), `@.4` (começa em 40% da cena), `"TEXTO"` em placa, tela e botão, `#ff0000` (cor). O `x` vai da esquerda para a direita, e o `z` positivo chega mais perto da câmera.

| Lista | Opções |
|---|---|
| Avatares (estilo Roblox) | leo, noob, bia, bacon, rico, aluno, prof, diretor, dino, bebe, policial, vizinha, leo27 (o leo do futuro) |
| Personagens de blocos | heroi, steve, sombra, zumbi, esqueleto, aldeao, golem, creeper, vaca, porco, galinha, abelha, phantom, dragao, ghast |
| Objetos | arvore, casa, tocha, cama, bau, portal, placa, botao, cadeira, cacto, flor, mesa, porta, vidro, bloco, diamante, gema, semaforo (cor da luz acesa), trigo, balde, livro, moeda, trofeu, ilha, abrigo, berco, sofa, tela, tnt, pocao, fogo, bolo, carrinho, interroga, exclama, ovo, cerca, lampiao, celular (texto TRAVA, HORAS, CERTO, CALENDARIO, RELOGIO ou ABRIR), dedo, etiqueta |
| Lugares | rua, parque, escola, sala, quarto, corredor, obby, vazio, campo, vila, cabana (casa de madeira por dentro), caverna, base, nether, fim, mapa |
| Ações | parado, anda, corre, pula, acena, gira, treme, pisca, desmonta, cai, voa, danca, soca, senta, deita, chora, cresce, encolhe, some, surge, comemora, aponta, tomba, sobe, queima, flutua, quebra, dano, cospe (só o dragão: fogo pela boca), vira (de costas para a frente) |
| Rostos (só avatares) | feliz, triste, bravo, susto, sorrisao, choro, serio, desconfiado, dormindo, apaixonado |
| Câmeras | geral, medio, perto, baixo, alto, cima, lateral, orbita, costas, ombro |
| Efeitos | noite, tarde, chuva, neve, lava, terremoto, explosao, desaba, agua, chaolava, confete, glitch, branco, preto, vagalumes, fogo, foto, susto |

## Licenças

- Fonte Luckiest Guy: Apache 2.0.
- Voz `pt_BR-cadu-medium`, do Piper: CC0.
- three.js: MIT.
- Personagens, cenários, música e efeitos sonoros são desenhados e gerados pelo código desta pasta. Nenhuma textura, som ou logotipo dos jogos foi copiado.

Conteúdo de fã, sem ligação com Roblox Corporation, Mojang ou Microsoft.
