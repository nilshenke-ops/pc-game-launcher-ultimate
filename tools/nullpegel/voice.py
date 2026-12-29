# Radio voices for NULLPEGEL. Speaks every piece of a message once per voice and packs the pieces into a few MP3 files with an index.
#   voice.py <pieces.json from voice-pieces.ts> <folder with the Piper voices> <public/nullpegel/voice>
# Voices: Thorsten (CC0, for the second team tuned lower), Joe (CC0), Kristin (LibriVox, public domain) – see CREDITS.md. Speech program: Piper, `pip install piper-tts`.
import json, os, re, subprocess, sys
import numpy as np
from piper import PiperVoice, SynthesisConfig
from scipy.signal import butter, sosfilt, resample_poly

FILES = {"thorsten": "de_DE-thorsten-medium", "tief": "de_DE-thorsten-medium", "joe": "en_US-joe-medium", "kristin": "en_US-kristin-medium"}
DEEP = {"tief": 0.91}  # tuned down by this much and spoken faster by the same, so it stays clear
SR, GAP = 22050, 0.12  # silence between pieces, so that the slack of the MP3 format never cuts one off
WORDS = {"de": [(r"\bLkw\b", "L K W"), (r"\bA\b", "Ah"), (r"\bB\b", "Beh")], "en": [(r"\bA\b", "A,")]}


def trim(x):
    e = np.sqrt(np.convolve(x * x, np.ones(220) / 220, "same")); on = np.where(e > 0.012)[0]
    if not len(on): raise SystemExit("silent piece")
    x = x[max(0, on[0] - 250):on[-1] + 900].copy(); f = 200; x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); return x


def radio(x, low=280):
    """Small loudspeaker: narrow band, pressed together, a little rough."""
    x = sosfilt(butter(3, [low, 4600], "bandpass", fs=SR, output="sos"), x); env = np.sqrt(np.convolve(x * x, np.ones(660) / 660, "same")) + 0.015
    x = x / env ** 0.4; x = np.tanh(x / np.percentile(np.abs(x), 99) * 1.35); x = sosfilt(butter(2, 5200, fs=SR, output="sos"), x); return x * 0.13 / np.sqrt(np.mean(x * x))


def main(src, voices, out):
    data = json.load(open(src)); os.makedirs(out, exist_ok=True)
    for lang, d in data.items():
        for n, name in enumerate(d["voices"]):
            v = PiperVoice.load(os.path.join(voices, FILES[name] + ".onnx")); rate = v.config.sample_rate; done = {}; index = {}
            def speak(key, text):
                if key in done: return done[key]
                text = re.sub(r"\s*\((A|B)\)", r" \1", text)
                for a, b in WORDS[lang]: text = re.sub(a, b, text)
                if text[-1] not in ".!?:": text += "." if key != "ich mache für" else ""
                np.random.seed(7); x = np.concatenate([c.audio_float_array for c in v.synthesize(text, SynthesisConfig(length_scale=DEEP[name] * 1.02 if name in DEEP else 0.9, noise_scale=0.5, noise_w_scale=0.6))])
                if round(rate * DEEP.get(name, 1)) != SR: x = resample_poly(x, SR // 10, round(rate * DEEP.get(name, 1) / 10))
                done[key] = radio(trim(x), 180 if name in DEEP else 280); return done[key]
            for pack, pieces in [("base", d["base"]), *d["maps"].items()]:
                at, parts, idx = 0.0, [], {}
                for key, text in pieces:
                    if key in idx: continue
                    x = speak(key, text); parts += [np.zeros(int(GAP * SR)), x]; at += int(GAP * SR) / SR; idx[key] = [round(at, 3), round(len(x) / SR, 3)]; at += len(x) / SR
                parts.append(np.zeros(int(GAP * SR))); pcm = (np.clip(np.concatenate(parts), -1, 1) * 32000).astype("<i2").tobytes()
                subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "40k", os.path.join(out, f"{name}-{pack}.mp3")], input=pcm, check=True); index[pack] = idx
            json.dump(index, open(os.path.join(out, f"{name}.json"), "w"), ensure_ascii=False, separators=(",", ":")); print(name, sum(len(i) for i in index.values()), "pieces")


main(*sys.argv[1:4])
