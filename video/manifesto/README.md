# Manifesto Prospect — "E se começar?"

Vídeo de 49 s para post horizontal (16:9). Termina com uma cena do site da Prospect, em que alguém digita uma ideia, e a logo animada da marca.

| Arquivo | O que é |
|---|---|
| `prospect-manifesto-16x9.mp4` | Entrega: 1920×1080, post horizontal |
| `PLANO_DE_MONTAGEM.md` | Linha do tempo plano a plano, fontes, licenças e créditos |

## Refazer

```
python tools/score.py                # trilha original + som + voz  -> build/mix.wav
python tools/render.py               # filme 16:9                   -> build/video.mp4
python tools/plan.py                 # atualiza PLANO_DE_MONTAGEM.md
```

Depois do render, `sh tools/finish.sh` junta a logo animada (`assets/brand/prospect_story_assinatura.mp4`) e o áudio.
A captura do site fica em `assets/brand/site_hero_2x.png`.

- `tools/shots.py`: lista de planos (tempos, enquadramento, movimento, cor) e textos na tela.
- `tools/timeline.py`: onde cada bloco de fala entra.
- `sources.json` + `assets/meta.json`: cada imagem e filme, com link e licença.
  `tools/fetch.py` baixa as fotos e `tools/vid.py cut` baixa só os trechos de vídeo usados.
  As pastas `assets/` e `build/` não vão para o git.

## Frase 1 da narração

O arquivo de teste do ElevenLabs não tem a frase "Alguém vai criar a próxima coisa que mudará a maneira como vivemos.".
Por enquanto ela aparece como texto na tela. Para usar o áudio, gere essa frase sozinha (mesma voz), salve como
`voice/frase1.mp3` e refaça os três passos acima. O áudio entra em 2,30 s e o texto provisório sai sozinho.
