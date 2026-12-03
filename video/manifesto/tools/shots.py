"""Shot list for the Prospect manifesto. Times in seconds on the output timeline.
frame: 'full' (whole 16:9 film frame) or 'win' (window inside it, size `win` at 1920x1080).
move: (zoom_start, zoom_end, cx_start, cy_start, cx_end, cy_end) with centres as fractions of the source.
look: bw | warm (colour archive) | mute | blue | bluebw.  Video shots: vin = in-point in the source, speed < 1 = slow motion."""

PORTRAIT = (560, 700)    # 4:5
LAND = (1140, 760)       # 3:2
TV = (1000, 750)         # 4:3 archive film
WIDE = (1280, 720)       # 16:9

def burst(t0, keys, step=2 / 24, look='bw', frame='full'):
    out = []
    for i, k in enumerate(keys):
        s = dict(t0=round(t0 + i * step, 4), t1=round(t0 + (i + 1) * step, 4), src=k, frame=frame, look=look,
                 move=(1.25, 1.3, .5, .4, .5, .4), burst=True)
        if isinstance(k, tuple): s.update(src=k[0], **k[1])
        out.append(s)
    return out

SHOTS = [
    # 00 – opening, no voice: Earth's limb comes out of the dark
    dict(t0=0.00, t1=2.30, src='v_earth4k', vin=2934.5, speed=0.6, frame='full', look='bw', fade_in=1.2, gain=1.9, move=(1.1, 1.18, .5, .64, .5, .64)),
    # block 1 (sentence 1 slot)
    dict(t0=2.30, t1=3.85, src='jobs1984', frame='win', win=PORTRAIT, look='bw', move=(1.0, 1.12, .5, .42, .5, .38)),
    dict(t0=3.85, t1=5.45, src='edison1877', frame='win', win=PORTRAIT, look='bw', move=(1.05, 1.25, .5, .62, .5, .38)),
    # "Alguém vai tentar aquela ideia..."
    dict(t0=5.45, t1=7.00, src='v_santos_rolls', vin=9.0, frame='win', win=TV, look='bw', move=(2.0, 2.08, .49, .285, .495, .285)),
] + burst(7.00, ['santos1902', 'bis1906', 'tesla1899', 'einstein1921', 'wright1903']) + [
    # "...que parece absurda."
    dict(t0=7.42, t1=8.90, src='wright1903', frame='win', win=LAND, look='bw', move=(1.1, 1.2, .5, .45, .62, .43)),
    # gap 1 – colour archive enters: Apollo 11
    dict(t0=8.90, t1=9.55, src='v_reel1', vin=2099.2, frame='win', win=PORTRAIT, look='warm', move=(1.0, 1.0, .55, .5, .55, .5)),
] + burst(9.55, [('v_reel1', dict(vin=2149.0)), 'eniac1946', 'hine1920'], look='warm') + [
    dict(t0=9.80, t1=11.05, src='v_reel1', vin=2172.0, frame='win', win=TV, look='warm'),
    dict(t0=11.05, t1=12.00, src='v_reel1', vin=1915.0, frame='full', look='warm', move=(1.0, 1.0, .5, .5, .5, .5)),
    # block 2
    dict(t0=12.00, t1=14.30, src='v_moonwalk', vin=40.0, frame='win', win=TV, look='bw'),
    dict(t0=14.30, t1=15.60, src='v_wright1909', vin=0.3, frame='win', win=TV, look='bw', move=(1.12, 1.16, .5, .5, .5, .5)),
    dict(t0=15.60, t1=16.40, src='kjohnson1966', frame='win', win=PORTRAIT, look='bw', move=(1.05, 1.18, .5, .45, .5, .4)),
] + burst(16.40, ['eniac1946', 'einstein1921', 'tesla1899'], step=0.1) + [
    dict(t0=16.70, t1=17.70, src='einstein1931', frame='win', win=PORTRAIT, look='bw', move=(1.1, 1.18, .45, .5, .55, .45)),
    # gap 2 – back to black and white: Earth, crowd, builders
    dict(t0=17.70, t1=17.78, src='v_earth4k', vin=3058.2, frame='win', win=LAND, look='bw', flash=True),
    dict(t0=17.78, t1=19.30, src='v_earth4k', vin=3058.3, frame='win', win=LAND, look='bw', move=(1.0, 1.08, .5, .5, .5, .55)),
    # motivation montage: fast photo cuts, then an archive clip, then slow holds (upbeat groove in score.py)
    dict(t0=19.30, t1=19.42, src='mlk1963', frame='win', win=PORTRAIT, look='bw', move=(1.0, 1.1, .5, .4, .5, .4), burst=True),
    dict(t0=19.42, t1=19.54, src='lebron_dunk', frame='win', win=LAND, look='bw', move=(1.1, 1.2, .4, .5, .6, .5), burst=True),
    dict(t0=19.54, t1=19.66, src='lebron_gsw', frame='win', win=PORTRAIT, look='bw', move=(1.0, 1.15, .5, .45, .5, .4), burst=True),
    dict(t0=19.66, t1=19.78, src='ali1967', frame='win', win=PORTRAIT, look='bw', move=(1.1, 1.2, .5, .4, .5, .35), burst=True),
    dict(t0=19.78, t1=19.90, src='lebron_portrait', frame='win', win=PORTRAIT, look='bw', move=(1.0, 1.12, .5, .45, .5, .4), burst=True),
    dict(t0=19.90, t1=21.10, src='v_reel1', vin=1847.5, frame='win', win=TV, look='bw', move=(1.0, 1.08, .5, .5, .5, .5)),
    dict(t0=21.10, t1=22.10, src='mlk1963', frame='win', win=LAND, look='bw', move=(1.2, 1.35, .5, .42, .5, .36)),
    dict(t0=22.10, t1=22.80, src='lebron_dunk', frame='win', win=LAND, look='bw', move=(1.05, 1.2, .5, .5, .6, .45)),
] + burst(22.80, ['hine1920', 'wright1903', 'einstein1921', 'edison1877', 'santos1902'], step=0.09) + [
    # block 3
    dict(t0=23.25, t1=24.70, src='hine1920', frame='win', win=PORTRAIT, look='bw', move=(1.0, 1.12, .5, .35, .5, .5)),
    dict(t0=24.70, t1=26.20, src='niemeyer2008', frame='win', win=PORTRAIT, look='bw', move=(1.15, 1.35, .5, .4, .5, .33)),
    dict(t0=26.20, t1=28.10, src='v_robotics2026', vin=39.5, frame='win', win=PORTRAIT, look='mute', move=(1.0, 1.06, .3, .5, .34, .5)),
    dict(t0=28.10, t1=30.40, src='senna_box', frame='win', win=PORTRAIT, look='bw', move=(1.0, 1.15, .5, .45, .5, .4)),
    # gap 3 – colour returns, blue starts
    dict(t0=30.40, t1=31.95, src='bsbcongresso1960', frame='full', look='bluebw', move=(1.0, 1.12, .5, .55, .5, .45)),
] + burst(31.95, [('senna_box', dict(look='warm')), 'jobs1984', ('v_reel1', dict(vin=2149.5, look='warm')), 'niemeyer2008', 'ali1967'], step=0.09) + [
    dict(t0=32.40, t1=33.70, src='v_artemis', vin=50.5, frame='full', look='blue', move=(1.0, 1.0, .5, .5, .5, .5)),
    dict(t0=33.70, t1=35.00, src='ali1967', frame='win', win=PORTRAIT, look='bw', move=(1.05, 1.3, .5, .4, .5, .3)),
    # block 4 – "E se começar?"
    dict(t0=35.00, t1=36.10, src='v_robotics2026', vin=143.8, frame='win', win=PORTRAIT, look='blue', move=(1.0, 1.0, .5, .5, .5, .5)),
] + burst(36.10, ['jobs1984', 'santos1902', 'tesla1899', 'kjohnson1966', 'senna_box', 'einstein1931'], look='bluebw') + [
    # breath before the signature
    dict(t0=36.60, t1=37.90, src='v_earth4k', vin=3007.3, frame='full', look='blue', fade_out=0.4, move=(1.1, 1.2, .5, .5, .5, .5)),
]

# On-screen text, as in the reference: serif lowercase beside a portrait window or over the picture,
# heavy sans for one closing word. x/y in 1920x1080 film coordinates.
TEXTS = [
    # Interim: the test narration has no sentence 1, so it reads on screen until the voice take exists.
    dict(t0=2.40, t1=3.15, text='alguém vai criar', style='serif', x=360, y=540, size=78, only_without_sentence1=True),
    dict(t0=3.15, t1=3.90, text='a próxima coisa', style='serif', x=1560, y=540, size=78, only_without_sentence1=True),
    dict(t0=3.90, t1=4.62, text='que mudará a maneira', style='serif', x=360, y=540, size=66, only_without_sentence1=True),
    dict(t0=4.62, t1=5.40, text='como vivemos.', style='serif', x=1560, y=540, size=78, only_without_sentence1=True),
    dict(t0=14.38, t1=15.55, text='até dar certo.', style='serif', y=540, size=110),
    # archive quotes: Portuguese subtitle (serif) + who and when (small sans)
    dict(t0=8.62, t1=10.20, text='não porque é fácil,', style='serif', y=975, size=58),
    dict(t0=10.20, t1=11.98, text='mas porque é difícil.', style='serif', y=975, size=58),
    dict(t0=8.62, t1=11.98, text='John F. Kennedy, 1962', style='sans', y=1038, size=22, color=(0.72, 0.72, 0.72), track=0.16),
    dict(t0=17.85, t1=21.50, text='a única coisa que devemos temer', style='serif', y=975, size=58),
    dict(t0=21.50, t1=23.15, text='é o próprio medo.', style='serif', y=975, size=58),
    dict(t0=17.85, t1=23.15, text='Franklin D. Roosevelt, 1933', style='sans', y=1038, size=22, color=(0.72, 0.72, 0.72), track=0.16),
    dict(t0=30.45, t1=34.75, text='um salto gigante para a humanidade.', style='serif', y=975, size=58),
    dict(t0=30.45, t1=34.75, text='Neil Armstrong, 1969', style='sans', y=1038, size=22, color=(0.72, 0.72, 0.72), track=0.16),
    dict(t0=35.05, t1=36.08, text='e se começar?', style='serif', x=1560, y=540, size=80),
]
