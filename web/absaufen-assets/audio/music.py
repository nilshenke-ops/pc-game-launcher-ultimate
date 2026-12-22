"""Renders the wonky underwater swing: 4 synchronous stems (bass, brushes, vibes, trumpet) at one tempo.
Usage: music.py <bpm> <out dir>. The theme is original; 16 bars in D minor, seamless loop."""
import sys, os, subprocess
import numpy as np

BPM = int(sys.argv[1]); OUT = sys.argv[2]
SR = 44100
BEAT = 60 / BPM
BARS = 16
N = int(round(BARS * 4 * BEAT * SR))
rng = np.random.default_rng(11)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def add(buf, start, sig, gain=1.0):
    """Mixes a note into the loop; tails wrap around so the loop point is inaudible."""
    i = int(start * SR) % N
    idx = (np.arange(len(sig)) + i) % N
    np.add.at(buf, idx, sig * gain)

def lowpass(x, fc):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(np.fft.rfft(x) / np.sqrt(1 + (f / fc) ** 4), len(x))
def bandpass(x, lo, hi):
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(np.fft.rfft(x) * (1 / np.sqrt(1 + (f / hi) ** 6)) * (1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 6)), len(x))

def swing(beat):
    """Off-beats land late: eighths are played as two thirds and one third."""
    b, frac = divmod(beat, 1)
    return (b + (frac * 4 / 3 if frac <= 0.5 else 2 / 3 + (frac - 0.5) * 2 / 3)) * BEAT

# chord per bar: root, tones
C = {"Dm6": (38, [50, 53, 57, 59]), "A7": (33, [49, 52, 55, 57]), "D7": (38, [50, 54, 57, 60]), "Gm6": (31, [50, 52, 55, 58]),
     "E7": (40, [50, 52, 56, 59]), "Bb7": (34, [50, 53, 56, 58]), "F6": (41, [50, 53, 57, 60]), "C7": (36, [52, 55, 58, 60])}
FORM = ["Dm6", "Dm6", "A7", "Dm6", "Gm6", "Dm6", "E7", "A7", "Dm6", "D7", "Gm6", "C7", "F6", "Bb7", "A7", "Dm6"]

def bass_note(m, dur):
    t = np.arange(int(dur * SR)) / SR
    f = hz(m) * (1 + 0.012 * np.exp(-t * 28))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.55 * np.sin(2 * ph) * np.exp(-t * 5) + 0.28 * np.sin(3 * ph) * np.exp(-t * 9) + 0.12 * np.sin(5 * ph) * np.exp(-t * 16)
    env = np.minimum(1, t / 0.006) * np.exp(-t * 2.6) * np.minimum(1, (dur - t) / 0.03)
    return (s + rng.normal(0, 0.5, len(t)) * np.exp(-t * 130) * 0.4) * env

def vibe(m, dur=2.2, vel=1.0):
    t = np.arange(int(dur * SR)) / SR
    f = hz(m)
    trem = 1 - 0.35 * (0.5 + 0.5 * np.sin(2 * np.pi * 5.2 * t))
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 1.9) + 0.35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 7) + 0.1 * np.sin(2 * np.pi * f * 10 * t) * np.exp(-t * 22)
    return s * trem * np.minimum(1, t / 0.003) * np.minimum(1, (dur - t) / 0.1) * vel

def trumpet(m, dur, vel=1.0, bend=0.0):
    t = np.arange(int((dur + 0.06) * SR)) / SR
    vib = 0.006 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - 0.16) * 5, 0, 1)
    f = hz(m) * (1 + vib) * 2 ** (-bend * np.exp(-t * 16) / 12)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = sum(np.sin(k * ph) * a for k, a in ((1, .5), (2, .75), (3, .9), (4, .7), (5, .5), (6, .36), (7, .22), (8, .15), (9, .1)))
    wah = 0.55 + 0.45 * np.sin(np.pi * np.clip(t / max(dur, .01), 0, 1))
    env = np.minimum(1, t / 0.022) * np.clip((dur + 0.06 - t) / 0.06, 0, 1)
    return bandpass(s, 480, 2300) * env * wah * vel

bass, drums, vibes, horn = (np.zeros(N) for _ in range(4))
for bar, name in enumerate(FORM):
    root, tones = C[name]
    nxt = C[FORM[(bar + 1) % BARS]][0]
    pcs = [root, root + (tones[1] - root) % 12, root + 7, nxt + (1 if bar % 2 else -1)]
    if bar % 4 == 2: pcs = [root, root + 7, root + 12, nxt + 1]
    for b, m in enumerate(pcs):
        m = m if m >= 28 else m + 12
        add(bass, (bar * 4 + b) * BEAT + rng.normal(0, 0.004), bass_note(m, BEAT * 0.94), 0.85 if b % 2 else 1.0)
    # brushes: a swish on every beat, taps on two and four, feathered kick
    for b in range(4):
        t0 = (bar * 4 + b) * BEAT
        L = int(BEAT * 0.95 * SR); t = np.arange(L) / SR
        add(drums, t0, bandpass(rng.normal(0, 1, L), 2200, 7000) * np.sin(np.pi * np.clip(t / (BEAT * 0.95), 0, 1)) ** 1.5, 0.12)
        if b % 2:
            L = int(0.16 * SR); t = np.arange(L) / SR
            add(drums, t0, bandpass(rng.normal(0, 1, L), 900, 6000) * np.exp(-t * 32) + 0.3 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 40), 0.75)
        L = int(0.22 * SR); t = np.arange(L) / SR
        add(drums, t0, np.sin(2 * np.pi * (52 * t + 5 * (1 - np.exp(-t * 30)))) * np.exp(-t * 16), 0.5 if b in (0, 2) else 0.22)
        L = int(0.4 * SR); t = np.arange(L) / SR
        ride = bandpass(rng.normal(0, 1, L), 6000, 13000) * np.exp(-t * 14)
        add(drums, t0, ride, 0.2)
        if b % 2: add(drums, swing(bar * 4 + b + 0.5), ride, 0.13)
    # vibraphone: syncopated chords plus a falling water-drop figure
    for beat, vel in (((0.5, .8), (2.0, .6)) if bar % 2 == 0 else ((1.5, .85), (3.5, .55))):
        for k, m in enumerate(tones): add(vibes, swing(bar * 4 + beat) + k * 0.009, vibe(m + 12, 1.8, vel), 0.26)
    if bar % 4 == 3:
        for k in range(4): add(vibes, swing(bar * 4 + 2 + k * 0.5), vibe(tones[3 - k] + 24, 1.4, 0.6), 0.3)

# melody (beat, midi, length in beats, bend); sings in 2 × 8 bars with a hiccup at the end
M = [(0, 69, .5, 1), (.5, 68, .5, 0), (1, 69, 1, 0), (2.5, 65, .5, 0), (3, 62, 1, 0), (5.5, 64, .5, 0), (6, 65, .5, 0), (6.5, 69, 1.2, 1),
     (8, 70, .5, 0), (8.5, 69, .5, 0), (9, 67, 1, 0), (10.5, 64, .5, 0), (11, 61, 1, 0), (12.5, 62, .5, 0), (13, 62, .4, 0), (14, 57, .4, 0), (14.5, 62, 1, 1),
     (16, 74, 1, 2), (17.5, 72, .5, 0), (18, 70, 1, 0), (19.5, 67, .5, 0), (20, 69, 1.5, 0), (22, 65, .5, 0), (22.5, 62, 1, 0),
     (24, 68, .5, 0), (24.5, 71, .5, 0), (25, 74, 1, 1), (26.5, 71, .5, 0), (27, 68, 1, 0), (28, 69, 2.2, 1), (31, 61, .3, 0), (31.5, 64, .4, 0),
     (32, 69, .5, 1), (32.5, 68, .5, 0), (33, 69, 1, 0), (34.5, 74, .5, 0), (35, 77, 1, 1), (36.5, 78, .5, 2), (37, 74, 1, 0), (38.5, 72, .5, 0), (39, 69, .8, 0),
     (40, 70, .5, 0), (40.5, 74, .5, 0), (41, 79, 1.4, 2), (43, 76, .8, 0), (44.5, 76, .5, 0), (45, 74, .5, 0), (45.5, 72, .5, 0), (46, 70, .5, 0), (46.5, 67, .8, 0),
     (48, 69, 1.5, 0), (50, 72, .5, 0), (50.5, 77, 1.2, 1), (52, 74, .5, 0), (52.5, 72, .5, 0), (53, 68, 1.4, 1), (56, 69, .3, 0), (56.5, 69, .3, 0), (57, 73, .5, 0), (57.5, 76, .8, 1), (59, 79, .8, 2),
     (60, 77, .5, 0), (60.5, 74, .5, 0), (61, 69, .5, 0), (61.5, 62, .6, 0), (63, 62, .3, 3)]
for beat, m, l, bend in M:
    add(horn, swing(beat) + 0.012, trumpet(m, l * BEAT * 0.92, 1.0, bend), 0.34)

def room(x, wet):
    """A short metallic ship's-hold reverb (circular, so the loop stays seamless)."""
    L = int(1.1 * SR); t = np.arange(L) / SR
    ir = np.zeros(N); ir[:L] = rng.normal(0, 1, L) * np.exp(-t * 5.5)
    ir /= np.sqrt(np.sum(ir ** 2))
    return x + wet * lowpass(np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(ir), N), 3200)

for name, sig, wet, level in (("bass", bass, .06, .62), ("drums", drums, .12, .5), ("vibes", vibes, .28, .42), ("trumpet", horn, .24, .42)):
    y = room(sig, wet)
    y = np.tanh(y / np.max(np.abs(y)) * 1.25) * level
    pad = int(0.1 * SR)  # wrapped lead-in/out: the client loops inside it, so MP3 encoder padding never matters
    y = np.concatenate([y[-pad:], y, y[:pad]])
    wav = (np.clip(y, -1, 1) * 32767).astype("<i2").tobytes()
    path = os.path.join(OUT, f"{name}_{BPM}.mp3")
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "72k", path], input=wav, check=True)
print(BPM, "loop seconds", N / SR)
