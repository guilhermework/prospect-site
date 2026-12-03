"""Writes PLANO_DE_MONTAGEM.md from shots.py + assets/meta.json, so the document always matches the render."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from timeline import *
from shots import SHOTS, TEXTS

meta = json.load(open(os.path.join(ROOT, 'assets', 'meta.json'), encoding='utf-8'))

WHO = {  # source -> (o que aparece, data/local)
    'v_earth4k': ('Terra vista da ISS', 'Expedições 67-68, 2022-23'),
    'jobs1984': ('Steve Jobs com o Macintosh', 'jan. 1984, foto de Bernard Gotfryd'),
    'edison1877': ('Thomas Edison com o fonógrafo de folha de estanho', 'c. 1877-78, estúdio de Mathew Brady'),
    'v_santos_rolls': ('Santos-Dumont explica seu dirigível a C. S. Rolls (filme de mutoscópio)', 'c. 1900-1906, acervo do Museu Paulista da USP'),
    'wright1903': ('Primeiro voo do Wright Flyer', '17 dez. 1903, Kitty Hawk, foto de John T. Daniels'),
    'v_reel1': ('Arquivo NASA (programa Gemini)', '1965'),
    'v_moonwalk': ('Neil Armstrong desce a escada do módulo lunar', '20 jul. 1969, Apollo 11'),
    'v_wright1909': ('O Wright Flyer em solo, antes de decolar', '1909, Itália'),
    'kjohnson1966': ('Katherine Johnson à mesa de trabalho', '1966, NASA Langley'),
    'einstein1931': ('Albert Einstein escreve no quadro-negro', '14 jan. 1931, Pasadena (AP)'),
    'march1963': ('Multidão na Marcha sobre Washington', '28 ago. 1963, foto de Warren K. Leffler'),
    'bsbworkers1957': ('Trabalhadores da construção de Brasília', '14 mar. 1957, Arquivo Nacional (Correio da Manhã)'),
    'eniac1946': ('Duas programadoras operam o ENIAC', '1946, Exército dos EUA'),
    'hine1920': ('Mecânico em casa de força, de Lewis Hine', '1920'),
    'niemeyer2008': ('Oscar Niemeyer', '11 dez. 2008, Brasília, foto de Valter Campanato/ABr'),
    'v_robotics2026': ('Estudantes na FIRST Robotics Competition', 'abr. 2026, Laurel (EUA), NASA Stennis'),
    'senna_box': ('Ayrton Senna no box da McLaren', 'c. 1988-89, Instituto Ayrton Senna'),
    'bsbcongresso1960': ('Congresso Nacional, Brasília', 'c. 1960, Arquivo Nacional (Agência Nacional)'),
    'v_artemis': ('Lançamento do Artemis I', '16 nov. 2022, Cabo Canaveral'),
    'ali1967': ('Muhammad Ali', '1967, foto de Ira Rosenberg (World Journal Tribune)'),
    'santos1902': ('Santos-Dumont', '1902, foto de Zaida Ben-Yusuf'), 'bis1906': ('Voo do 14-Bis', '1906, Bagatelle'),
    'tesla1899': ('Nikola Tesla no laboratório de Colorado Springs', '1899, foto de Dickenson V. Alley'),
    'einstein1921': ('Albert Einstein', '1921, Viena, foto de Ferdinand Schmutzer'),
    'senna1988': ('Ayrton Senna', '1988, Instituto Ayrton Senna'),
    'mlk1963': ('Martin Luther King Jr. na Marcha sobre Washington', '28 ago. 1963, NARA (restauração de Adam Cuerden)'),
    'lebron_dunk': ('LeBron James em enterrada', 'Tim Shelby, CC BY 2.0'),
    'lebron_gsw': ('LeBron James contra o Golden State', 'Steve Jurvetson, CC BY 2.0'),
    'lebron_portrait': ('LeBron James', 'Erik Drost, CC BY 2.0, 2022'),
}
REEL = {2099.2: 'Técnicos da McDonnell selam a escotilha da Gemini', 2172.0: 'Espectadores na praia olham o lançamento da Gemini',
        1915.0: 'Ed White, primeira caminhada espacial americana (Gemini 4, 3 jun. 1965)', 2149.0: 'Lançamento da Gemini visto de longe',
        2149.5: 'Lançamento da Gemini visto de longe'}
GOAL = {
    0.00: 'Abrir no escuro, como a referência: o planeta antes da ideia. A borda da Terra surge do preto.',
    2.30: 'Primeiro rosto. Quem cria alguma coisa que muda o dia a dia.',
    3.85: 'Outro inventor, outro século: a "próxima coisa" sempre existiu.',
    5.45: 'Santos-Dumont explica uma máquina que ainda não voava: "alguém vai tentar".',
    7.42: 'A ideia que parecia absurda, no ar.',
    8.90: 'Sem fala. A cor de arquivo entra: gente trabalhando para a ideia virar coisa.',
    9.80: 'Quem assiste também faz parte: rostos olhando para cima.',
    11.05: 'Quadro inteiro de impacto, a ideia já fora da Terra.',
    12.00: 'O pequeno passo, sincronizado com a frase.',
    14.30: '"Até dar certo": a tentativa antes do voo.',
    15.60: '"Eles não vão começar com certezas": a matemática feita à mão.',
    16.70: 'O pensamento no quadro-negro.',
    17.70: 'Flash e volta ao P&B. A Terra de novo, agora como pergunta.',
    19.30: 'Montagem de motivação: MLK, LeBron, Ali, e um astronauta em treino. Cortes rápidos, batida na trilha.',
    23.25: '"Um pensamento que não conseguem abandonar": trabalho de mão, de perto.',
    24.70: 'Niemeyer aos 100 anos: a ideia que acompanha a vida inteira.',
    26.20: '"Essa pessoa está viva": jovens de hoje, construindo.',
    28.10: '"Se perguntando se deveria começar": o olhar que hesita.',
    30.40: 'Sem fala. O azul começa. Brasília: uma cidade que era só desenho.',
    32.40: 'Plano de maior energia, cor forte. "Alguém."',
    33.70: 'Plano P&B de impacto antes da pergunta.',
    35.00: '"E se começar?": as mãos de quem está começando agora.',
    36.60: 'Respiro. O sol nasce sobre a borda da Terra, fechando o círculo da abertura.',
}

def voice_at(t0, t1):
    spans = [(v['at'], v['at'] + v['src'][1] - v['src'][0]) for v in VOICE] + [(SENTENCE1_AT, 5.40)]
    return 'fala' if any(a < t1 - 0.15 and b > t0 + 0.15 for a, b in spans) else 'sem fala'

def lic(key):
    m = meta[key]; return m['license']

def link(key):
    return meta[key]['page']

def look_pt(l): return {'bw': 'P&B', 'warm': 'cor de arquivo', 'mute': 'cor dessaturada', 'blue': 'azul', 'bluebw': 'monocromático azul'}[l]

def move_pt(s):
    if s['src'].startswith('v_'):
        sp = s.get('speed', 1.0)
        return 'sem movimento extra' + (f', câmera lenta {sp:g}x' if sp != 1 else '') if s.get('move', (1, 1))[0] == s.get('move', (1, 1))[1] else 'reenquadramento lento'
    z0, z1, cx0, cy0, cx1, cy1 = s['move']
    parts = []
    if z1 > z0 + 0.01: parts.append('aproximação lenta')
    elif z1 < z0 - 0.01: parts.append('afastamento')
    if abs(cx1 - cx0) > 0.02: parts.append('pan horizontal')
    if abs(cy1 - cy0) > 0.02: parts.append('pan vertical' if not parts else 'subida/descida')
    return ', '.join(parts) or 'estático'

rows, n, bursts = [], 0, []
main = [s for s in SHOTS if not s.get('burst') and not s.get('flash')]
for s in SHOTS:
    if s.get('burst'):
        if not bursts or abs(bursts[-1]['t1'] - s['t0']) > 1e-3: bursts.append(dict(t0=s['t0'], t1=s['t1'], items=[s]))
        else: bursts[-1]['t1'] = s['t1']; bursts[-1]['items'].append(s)
n_video = sum(1 for s in main if s['src'].startswith('v_')); n_photo = len(main) - n_video

def text_for(s):
    return '; '.join(f"“{t['text']}” ({'serifa' if t['style']=='serif' else 'sans pesada'})" for t in TEXTS
                     if s['t0'] - 0.05 <= t['t0'] < s['t1']) or '—'

L = []
w = L.append
w('# Prospect — manifesto “E se começar?”\n')
w('Plano de montagem gerado a partir do projeto de edição (`video/manifesto/tools/shots.py`). Tempos, fontes e licenças abaixo são os mesmos do vídeo renderizado.\n')
w(f'**Formato:** post horizontal 16:9, 1920×1080, sem bordas. 24 fps, {DURATION:.1f} s.'); w(f' **Planos:** {len(main) + 2} (incluindo a cena do site e a logo animada) e {len(bursts)} rajadas. '
  f'**Proporção vídeo/foto nos planos:** {n_video} vídeos e {n_photo} fotografias (≈{100*n_video/len(main):.0f}% vídeo).\n')
w('## 1. O que a análise da referência mostrou\n')
w('- O arquivo da referência é uma gravação de tela de celular (576×1024). O filme em si é **16:9**, ocupando uma faixa central de cerca de 530×298 px, com a marca d’água e o contador do aplicativo por cima. As “janelas com halo” que a análise viu são, em parte, esse 16:9 dentro do celular. O vídeo é entregue nesse formato 16:9, como post horizontal, sem a moldura do celular. Dentro do filme, as fotos entram como janelas (4:5, 3:2, 4:3, 16:9) sobre preto, com vinheta e um halo feito da própria luz da imagem, alternando com planos de quadro inteiro. Os textos curtos ficam ao lado das janelas verticais, como na referência. Marca d’água, contador e tela de produto da referência não foram copiados.')
w('- Cortes medidos na referência: 37 mudanças de imagem, com rajadas em 7,0 s, 9,5 s, 16,3 s, 23,0-23,6 s, 29,2-30,1 s e 32,0-32,5 s. O texto aparece palavra por palavra, ao lado da janela ou sobre a foto.')
w('- Volume da referência: começa perto de -90 dB, sobe até cerca de -9 dB entre 19 e 23 s e cai em fade até -46 dB no fim. Não há silêncio no meio.\n')
w('## 2. Narração\n')
w('A versão de teste do ElevenLabs (18,05 s) foi transcrita palavra por palavra. **Ela não contém a primeira frase**, “Alguém vai criar a próxima coisa que mudará a maneira como vivemos.” O arquivo começa em “Alguém vai tentar aquela ideia que parece absurda.” A fala não foi acelerada nem alterada. Ela foi cortada nas pausas naturais e montada em blocos:\n')
w('| Bloco | No vídeo | Trecho do arquivo de teste | Texto |')
w('|---|---|---|---|')
txt = {'b1b': 'Alguém vai tentar aquela ideia que parece absurda.', 'b2': 'Esse é um pequeno passo para o homem. Até dar certo. Eles não vão começar com certezas.',
       'b3': 'Vão começar com um pensamento que não conseguem abandonar. Essa pessoa está viva. Se perguntando se deveria começar.', 'b4': 'E se começar?'}
w(f'| 1a | {SENTENCE1_AT:.2f}-5,40 s | **faltando no arquivo** | Alguém vai criar a próxima coisa que mudará a maneira como vivemos. |')
for v, lab in zip(VOICE, ['1b', '2', '3', '4']):
    d = v['src'][1] - v['src'][0]
    w(f"| {lab} | {v['at']:.2f}-{v['at']+d:.2f} s | {v['src'][0]:.2f}-{v['src'][1]:.2f} s | {txt[v['id']]} |".replace('.', ','))
w('\nEnquanto a frase 1 não existir em áudio, ela aparece na tela em quatro trechos de 2 a 4 palavras, em serifa, como a referência faz com o texto. **Para trocar pelo áudio:** gere só essa frase no ElevenLabs (mesma voz, Oliver Silk, eleven_v4), salve como `video/manifesto/voice/frase1.mp3` e rode `python tools/score.py` e depois `python tools/render.py`. O áudio entra em 2,30 s e os textos provisórios saem sozinhos. O espaço reservado tem cerca de 3,1 s, e a versão de teste fala nesse ritmo.\n')
w('## 3. Linha do tempo\n')
w('Legenda: **J** janela (tamanho no quadro 1920×1080 do filme), **Q** quadro inteiro do filme 16:9. Todo áudio original das filmagens foi descartado (mudo). Transição padrão: corte seco.\n')
w('| # | Tempo | Dur. | Tipo | Imagem / trecho | Moldura | Movimento | Tratamento | Fala | Texto na tela | Fonte e licença | Objetivo |')
w('|---|---|---|---|---|---|---|---|---|---|---|---|')
burst_i = 0
for s in SHOTS:
    if s.get('flash'): continue
    if s.get('burst'):
        b = bursts[burst_i] if burst_i < len(bursts) and abs(bursts[burst_i]['t0'] - s['t0']) < 1e-3 else None
        if not b: continue
        burst_i += 1
        items = []
        for it in b['items']:
            k = it['src']; who = REEL.get(it.get('vin'), WHO.get(k, (k,))[0]) if k == 'v_reel1' else WHO.get(k, (k,))[0]
            items.append(f"[{who}]({link(k)}) ({lic(k)})")
        w(f"| R{burst_i} | {b['t0']:.2f}-{b['t1']:.2f} | {b['t1']-b['t0']:.2f} | rajada, {len(b['items'])} planos de {(b['items'][0]['t1']-b['items'][0]['t0']):.2f} s | " +
          '; '.join(items) + f" | Q | leve aproximação | {look_pt(b['items'][0]['look'])} | {voice_at(b['t0'], b['t1'])} | — | ver cada item | Acelerar e ligar épocas. Whoosh discreto na trilha. |")
        continue
    n += 1
    k = s['src']; who, when = WHO.get(k, (k, ''))
    if k == 'v_reel1': who = REEL.get(s['vin'], who)
    if k.startswith('v_'):
        dur = (s['t1'] - s['t0']) * s.get('speed', 1.0)
        trecho = f"{who} — trecho {s['vin']:.1f}-{s['vin']+dur:.1f} s do original"
        tipo = 'vídeo'
    else:
        trecho = who; tipo = 'foto'
    fr = 'Q' if s['frame'] == 'full' else f"J {s['win'][0]}×{s['win'][1]}"
    fade = ' fade do preto' if s.get('fade_in') else (' fade para preto' if s.get('fade_out') else '')
    w(f"| {n} | {s['t0']:.2f}-{s['t1']:.2f} | {s['t1']-s['t0']:.2f} | {tipo} | {trecho}. {when} | {fr} | {move_pt(s)}{fade} | {look_pt(s.get('look','bw'))} | "
      f"{voice_at(s['t0'], s['t1'])} | {text_for(s)} | [{meta[k].get('title','')[:60] or k}]({link(k)}) — {lic(k)} | {GOAL.get(s['t0'], '')} |")
n += 1
w(f"| {n} | {SITE_AT:.2f}-{LOGO_AT:.2f} | {SITE_LEN:.2f} | captura do site + animação | Site da Prospect (captura real do topo de prospect-site-tan.vercel.app em 3840×2160). Os dois botões dão lugar a um campo no estilo do site, onde alguém digita “{IDEA}”. O cursor clica em COMEÇAR (laranja #ff5a1f) | Q | aproximação lenta da câmera até o campo | cores do site | sem fala | texto digitado | site da marca | A ideia sai da cabeça e vai para a tela: o “E se começar?” respondido. |")
n += 1
w(f"| {n} | {LOGO_AT:.2f}-{DURATION:.2f} | {LOGO_LEN:.2f} | vídeo da marca | Logo animada da Prospect (`prospect_story_assinatura.mp4`, trecho {LOGO_IN:.2f}-{LOGO_IN+LOGO_LEN:.2f} s): estrela desenhada, PROSPECT e “Sua estrela brilhando como nunca antes”. Recortada do 9:16 e centralizada em 16:9 sobre preto, com o som original | Q | animação original | original | sem fala | do próprio arquivo | material da marca | Assinatura. |")
w('\nO flash branco de 2 quadros em 17,70 s marca a volta ao P&B (a referência faz o mesmo antes do plano da Terra).\n')
w('## Falas de arquivo\n')
w('Nos trechos sem narração entram três frases históricas em domínio público, com legenda em português e o nome de quem fala. A música abaixa por baixo delas, como faz sob a narração.\n')
w('| No vídeo | Quem | Frase original | Legenda | Trecho do original | Fonte e licença |')
w('|---|---|---|---|---|---|')
PT = {'q_jfk': 'não porque é fácil, / mas porque é difícil.', 'q_fdr': 'a única coisa que devemos temer / é o próprio medo.',
      'q_armstrong': 'um salto gigante para a humanidade.'}
for q in QUOTES:
    m = meta[q['id']]
    segs = ' + '.join(f'{a:.2f}-{b:.2f} s' for a, b in q['segs'])
    w(f"| {q['at']:.2f} s | {q['who'].title()} | “{q['text']}” | “{PT[q['id']]}” | {segs} | [{m['title']}]({m['page']}) — {m['license']} |")
w('\nO “I Have a Dream”, de Martin Luther King, ficou de fora: a gravação é protegida por direitos autorais da família King até 2038.\n')
w('## 4. Cor\n')
w('P&B no início (Terra, retratos) → cor de arquivo quente e granulada no meio (técnicos, praia, caminhada espacial) → P&B de novo no ápice conceitual (Terra, multidão, Brasília, quadro-negro) → azul a partir de 30,4 s (Congresso, Artemis I, mãos no robô, nascer do sol) e assinatura com brilho azul. Ali, em P&B, é o plano de respiro antes da pergunta.\n')
w('## 5. Trilha e som\n')
w('- **Trilha original**, composta e sintetizada para este vídeo (`tools/score.py`), sem licença de terceiros. Ré menor, pads graves e uma pulsação discreta. Começa quase inaudível, sobe forte entre 17,7 e 23,2 s (pulsação dobra, arpejo agudo entra), volta para baixo da voz, sobe de novo entre 30,4 e 35 s, quase some na pergunta (mas não para) e resolve em Fá maior no fim, “algo está começando”, e fica por baixo da cena do site até sumir na entrada da logo, que traz o som original dela. Não há silêncio no meio.')
w('- **Som:** ruído e cliques de projetor nos trechos P&B, ar espacial sob a Terra, ronco de foguete no trecho Gemini e no Artemis I, whoosh discreto em cada rajada, impactos graves sutis em 12,0, 23,2 e 36,1 s, batida de 120 bpm na montagem motivacional (19,3-23,25 s), teclas na digitação, clique do mouse e um whoosh para a logo. A música abaixa cerca de 6 dB sob a voz.')
w('- **Mix final** normalizado para -14 LUFS (padrão de Instagram/YouTube), pico de -1,5 dBTP.\n')
w('## 6. Trocas e decisões registradas\n')
w('- **Musk, Zuckerberg, Walt Disney e Paulo Freire** não entraram. Não achei filmagem ou foto deles com licença clara que acrescentasse algo à sequência. As figuras usadas cobrem invenção, ciência, espaço, esporte e arquitetura.')
w('- **Filmagens de palco ou entrevista** (como Jobs e Altman na referência) não têm licença aberta. No lugar delas entraram filmes de arquivo de domínio público: NASA, Museu Paulista e Wright 1909.')
w('- **Documentário “A Day with Thomas A. Edison” (1922)**, domínio público, ficou de fora por tamanho (190 MB) e limite de download do Wikimedia. No lugar entrou a foto de Edison com o fonógrafo e um pan no ENIAC.')
w('- **Vídeo de abertura da Terra**: a NASA tem a mesma peça (Earth in 4K, Exp. 67-68) e por isso dispensa a cópia do Commons. Os trechos foram baixados da NASA Image and Video Library.')
w('- **Mergulho** não entrou. Não achei registro em domínio público que se encaixasse. O papel de “corte de arquivo em cor” ficou com o rolo Gemini da NASA.')
w('- **Marca d’água:** o vídeo da FIRST Robotics tem o logo da NASA no canto superior direito. Ele fica fora do recorte 4:5 usado.')
w('- **Wright Flyer 1909:** a fonte tem 320×240. A granulação foi mantida de propósito, já que combina com a estética.')
w('- **Santos-Dumont:** a fonte é a digitalização de um cartão de mutoscópio. O recorte isola só a imagem e deixa fora a borda do cartão.\n')
w('## 7. Créditos exigidos (CC BY)\n')
for k in sorted({s['src'] for s in SHOTS}):
    m = meta[k]
    if 'CC' in m['license']:
        w(f"- {WHO.get(k, (k,))[0]}: {m.get('artist') or m.get('credit')}, {m['license']}, {m['page']}")
w('\nOs demais materiais são de domínio público (NASA, Library of Congress, NARA, Arquivo Nacional, Museu Paulista e fotografias anteriores a 1929). Uma linha de créditos na legenda do post basta.\n')
w('## 8. Todas as fontes\n')
for k in sorted({s['src'] for s in SHOTS}):
    m = meta[k]
    w(f"- **{WHO.get(k, (k,))[0]}** — {m.get('title','')} — {m['license']} — {m['page']}")
open(os.path.join(ROOT, 'PLANO_DE_MONTAGEM.md'), 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print('written', len(L), 'lines')
