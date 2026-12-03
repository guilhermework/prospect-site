"""Shared timing for the Prospect manifesto (seconds). Both render.py and score.py import this."""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 24
W, H = 1920, 1080   # the film itself is 16:9; it is laid flat inside the 9:16 reel
REEL_W, REEL_H = 1080, 1920
REEL_FILM_W = 994      # film width inside the reel (the reference: 530 of 576 px)
REEL_BG = '0x1d1d1d'   # dark grey surround, as in the reference

NARRATION_MP3 = r"C:\Users\guidu\Downloads\ElevenLabs_2026-12-01T00_56_51_Oliver Silk - Deep Gravel Narrative_eleven_v4.mp3"
# The test take has no sentence 1. Drop an ElevenLabs take of it here and re-render:
#   "Alguém vai criar a próxima coisa que mudará a maneira como vivemos."
SENTENCE1_FILE = os.path.join(ROOT, 'voice', 'frase1.mp3')

# (cut from the test take: src_in, src_out) -> placed at `at` on the video timeline
VOICE = [
    dict(id='b1b', src=(0.00, 3.10), at=5.55),   # Alguém vai tentar aquela ideia que parece absurda.
    dict(id='b2',  src=(3.30, 9.00), at=12.00),  # Esse é um pequeno passo para o homem. Até dar certo. Eles não vão começar com certezas.
    dict(id='b3',  src=(9.08, 16.38), at=23.20), # Vão começar com um pensamento... Essa pessoa está viva. Se perguntando se deveria começar.
    dict(id='b4',  src=(16.64, 18.05), at=35.00),# E se começar?
]
SENTENCE1_AT = 2.30  # slot for sentence 1 (about 3.0 s, ends before 5.4)

# Archive quotes (public domain) laid into the gaps without narration: (src_in, src_out) segments joined by `gap` seconds.
QUOTES = [
    dict(id='q_jfk', who='JOHN F. KENNEDY, 1962', segs=[(532.60, 536.00)], at=8.55,
         text='Not because they are easy, but because they are hard.'),
    dict(id='q_fdr', who='FRANKLIN D. ROOSEVELT, 1933', segs=[(4.30, 7.98), (8.80, 10.12)], gap=0.35, at=17.80,
         text='The only thing we have to fear is... fear itself.'),
    dict(id='q_armstrong', who='NEIL ARMSTRONG, 1969', segs=[(19.05, 23.55)], at=30.25,
         text='One giant leap for mankind.'),
]
QUOTE_DIR = os.path.join(ROOT, 'assets', 'quotes')

# Cut bursts (rajadas): start times, used for whooshes in the mix
BURSTS = [7.00, 9.55, 16.40, 22.80, 31.95, 36.10]
# Sub impacts
IMPACTS = [12.00, 23.20, 36.10]

# Ending: the Prospect site (real capture of the hero), someone types an idea, clicks; then the brand's animated logo.
SITE_AT = 37.90
SITE_LEN = 4.20
SITE_IMAGE = os.path.join(ROOT, 'assets', 'brand', 'site_hero_2x.png')   # 3840x2160 capture of prospect-site-tan.vercel.app
IDEA = 'Uma marca de café que nasce no meu bairro'
TYPE_START = 0.85      # seconds after SITE_AT
CLICK_AT = 3.52        # seconds after SITE_AT
LOGO_AT = SITE_AT + SITE_LEN
LOGO_CLIP = os.path.join(ROOT, 'assets', 'brand', 'prospect_story_assinatura.mp4')   # the brand's own 9:16 logo animation
LOGO_IN, LOGO_LEN = 0.30, 7.20
DURATION = LOGO_AT + LOGO_LEN

def typing_times():
    """time (after SITE_AT) at which each character of IDEA appears; human rhythm, deterministic"""
    import random
    r = random.Random(11); t = TYPE_START; out = []
    for ch in IDEA:
        out.append(t)
        t += 0.034 + r.random() * 0.022 + (0.025 if ch == ' ' else 0)
    return out

