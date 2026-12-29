# Recordings for NULLPEGEL: shots, steps, reloading, doors, glass and impacts. Cuts single sounds out of free collections (all CC0, listed in
# CREDITS.md), mixes the layers and packs them into two MP3 files with an index that client/audio.ts reads.
#   python3 -I sounds.py <folder with the unpacked collections> <public/nullpegel/snd>
import glob, json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, resample, sosfilt

SR, GAP = 44100, 0.06
SRC, OUT = sys.argv[1:3]
rng = np.random.default_rng(5)
cache = {}


def load(name):
    if name not in cache:
        hit = glob.glob(os.path.join(glob.escape(SRC), "**", name), recursive=True)
        if not hit: raise SystemExit(f"missing: {name}")
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", hit[0], "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout; cache[name] = np.frombuffer(raw, "<f4").astype(float)
    return cache[name]


def filt(x, kind, f, n=2): return sosfilt(butter(n, f, kind, fs=SR, output="sos"), x)
def pitch(x, r): return resample(x, max(8, int(len(x) / r)))
def fade(x, sec, power=1.6): n = int(sec * SR); x = x[:n].copy() if len(x) >= n else np.pad(x, (0, n - len(x))); return x * (1 - np.arange(n) / n) ** power
def mix(*l): n = max(len(x) for x in l); return sum(np.pad(x, (0, n - len(x))) for x in l)
def later(x, sec): return np.concatenate([np.zeros(int(sec * SR)), x])


def onsets(x, gap):
    h = 220; n = len(x) // h; e = np.abs(x[:n * h]).reshape(n, h).max(1); m = e.max(); out, last = [], -1e9
    for i in range(n):
        if e[i] > 0.3 * m and i * h / SR - last > gap: k = i * h + int(np.argmax(np.abs(x[i * h:(i + 1) * h]) > 0.2 * m)); out.append(max(0, k - 60)); last = i * h / SR
    return out


def level(x, rms, over=0.15):
    """Same loudness for every take, the peak bent round instead of cut."""
    k = int(over * SR); x = x * rms / (np.sqrt(np.mean(x[:k] ** 2)) + 1e-9); return np.tanh(x * 1.05) * 0.97


def boom(f, dec, g): t = np.arange(int(dec * 5 * SR)) / SR; return np.sin(2 * np.pi * (f * t + f * 1.6 * (1 - np.exp(-t * 18)) / 18)) * np.exp(-t / dec) * g


# weapon: near take, take from a distance, pitch, loudness, low thump (Hz, share), brightness above 3 kHz, length; q = silenced
GUNS = {
    "moewe": ("R_35P", "R_30P", 0.92, 0.45, (90, 0.2), 0, 0.3, "q"), "krabbe": ("X_39P", "X_31P", 1, 0.7, (70, 0.25), 1, 0.6), "anker": ("A_42P", "A_34P", 0.82, 1, (48, 0.7), 1, 0.9),
    "sprotte": ("X_39P", "X_31P", 1.14, 0.68, (75, 0.2), 1.1, 0.55), "zwilling": ("A_42P", "A_34P", 1.08, 0.72, (62, 0.3), 1, 0.6), "lachs": ("X_39P", "X_31P", 0.88, 0.7, (60, 0.35), 0.9, 0.6), "aal": ("F_47P", "F_41P", 1.18, 0.7, (80, 0.15), 1.3, 0.5),
    "flunder": ("A_42P", "A_34P", 0.96, 0.76, (55, 0.35), 0.9, 0.65), "hering": ("F_47P", "F_41P", 0.98, 0.66, (72, 0.2), 1.1, 0.55), "poller": ("V_27P", "V_22P", 0.78, 1, (42, 0.8), 1, 0.95),
    "stint": ("G_31P", "G_20P", 1, 0.62, (68, 0.25), 1, 0.5), "seeschwalbe": ("P_30P", "P_16P", 1.12, 0.6, (76, 0.18), 1.1, 0.45), "barsch": ("G_31P", "G_20P", 0.88, 0.64, (58, 0.3), 0.9, 0.5), "nebelkraehe": ("G_31P", "G_20P", 0.9, 0.42, (85, 0.2), 0, 0.28, "q"),
    "dorsch": ("A_42P", "A_34P", 0.88, 0.74, (50, 0.4), 0.75, 0.6), "qualle": ("P_30P", "P_16P", 0.98, 0.6, (66, 0.2), 0.9, 0.45), "schwarm": ("X_39P", "X_31P", 1.26, 0.62, (84, 0.12), 1.2, 0.42),
    "kescher": ("N_30P", "N_26P", 0.94, 1, (44, 0.6), 0.9, 1.05), "brandungsbrecher": ("K_22P", "K_17P", 1, 0.95, (46, 0.5), 0.9, 0.85), "stummel": ("O_21P", "O_17P", 0.82, 1, (38, 0.8), 0.8, 1.15), "schott": ("H_21P", "H_16P", 0.98, 0.98, (45, 0.55), 1, 0.95),
    "lotse": ("D_32P", "D_24P", 1, 0.85, (56, 0.35), 1.1, 0.8), "brecher": ("C_28P", "C_31P", 0.96, 0.92, (50, 0.45), 1, 0.85), "kutter": ("C_28P", "C_31P", 1.07, 0.86, (55, 0.35), 0.95, 0.75), "barkasse": ("D_32P", "D_24P", 1.09, 0.83, (60, 0.3), 1.1, 0.75),
    "lotse_s": ("D_32P", "D_24P", 0.94, 0.52, (70, 0.25), 0, 0.32, "q"), "harpune": ("T_27P", "T_17P", 0.96, 0.92, (50, 0.45), 1, 0.9), "sextant": ("D_32P", "D_24P", 0.94, 0.84, (54, 0.4), 1, 0.85),
    "dorn": ("U_14P", "U_19P", 1.02, 0.95, (52, 0.4), 1.2, 1), "leuchtturm": ("B_24P", "B_16P", 0.86, 1, (36, 0.8), 1, 1.5), "sturmflut": ("M_21P", "M_26P", 0.92, 1, (40, 0.7), 1, 1.25), "deichgraf": ("W_29P", "W_24P", 0.94, 1, (42, 0.6), 1.1, 1.25),
    "walross": ("I_22P", "I_17P", 0.92, 0.95, (46, 0.5), 0.9, 0.75), "nebelhorn": ("E_25P", "E_18P", 0.9, 0.9, (44, 0.5), 0.8, 0.8),
}


def guns():
    out = {}
    for w, g in GUNS.items():
        near, far, r, vol, (f, share), air, sec = g[:7]; quiet = len(g) > 7; x = load(near + ".wav"); at = onsets(x, 1.5); y = load(far + ".wav"); aty = onsets(y, 1.5)
        for n in range(2):
            a = at[n % len(at)]; s = pitch(x[a:a + int((sec + 0.3) * r * SR)], r * (1 if n < len(at) else 1.03)); s = s / np.abs(s).max(); hi = filt(s, "highpass", 3000)
            if quiet: s = filt(s, "lowpass", 1500, 3) * 1.5; s[int(0.02 * SR):] *= np.exp(-np.arange(len(s) - int(0.02 * SR)) / SR / 0.05); s = mix(s, later(pitch(load("clipload2.wav"), 1.3)[int(0.05 * SR):int(0.12 * SR)] * 0.35, 0.03), hi[:int(0.03 * SR)] * 0.25)
            else: s = s + hi * (air - 1) * 0.8
            b = boom(f, 0.055 if quiet else 0.08, share); out[f"gun:{w}:{n}"] = level(fade(mix(s, b), sec), 0.34 * vol)
        a = aty[0]; s = pitch(y[a:a + int(1.7 * r * SR)], r); s = s / np.abs(s).max(); s = filt(s, "lowpass", 900 if quiet else 3600); echo = filt(s, "lowpass", 900) * 0.35
        out[f"gun:{w}:2"] = level(fade(mix(s, later(echo, 0.17), later(echo * 0.6, 0.36), boom(f * 0.9, 0.12, share * 0.6)), 0.6 if quiet else 1.6, 1.3), 0.2 * vol, 0.4)
    return out


def cut(name, a=0.0, b=None, r=1.0): x = load(name); return pitch(x[int(a * SR):int(b * SR) if b else None], r)


def foley():
    out = {}; pack = "bfh1_"
    stone = [cut(f"Fantozzi-Stone{s}{i}.flac") for i in (1, 2, 3) for s in "LR"]; sand = [cut(f"Fantozzi-Sand{s}{i}.flac") for i in (1, 2, 3) for s in "LR"]
    shoe = [cut(f"metal_steps_{i:02d}.wav") for i in (7, 10, 11, 14, 19, 21)]; splash = [cut("splash1_0.wav", 0.64, 1.15), cut("splash2_0.wav", 0.66, 1.2)]
    tick = lambda x: x / np.abs(x).max()
    for i in range(6):
        st, sa, sh = tick(stone[i]), tick(sand[i]), tick(shoe[i]); r = 1 + (i % 3 - 1) * 0.04; ring = tick(cut(f"metal_sheet_0{1 + i % 5}.ogg", r=1.5 * r)); wood = tick(cut(f"{pack}wood_hit_0{1 + i % 2}.ogg", r=0.78 * r)); drop = tick(pitch(splash[i % 2], 1.15 * r * (1 + i * 0.03)))
        kinds = {"concrete": mix(st, sh * 0.25), "metal": mix(st * 0.45, sh * 0.8, filt(ring, "bandpass", [500, 5000]) * 0.4), "grate": mix(st * 0.35, sh * 0.6, filt(pitch(ring, 1.35), "highpass", 1100) * 0.6), "wood": mix(filt(st, "lowpass", 3400) * 0.7, wood * 0.75),
                 "sand": mix(sa, filt(st, "lowpass", 400) * 0.3), "snow": mix(filt(pitch(sa, 0.8), "bandpass", [700, 4200]), later(filt(pitch(sa, 1.25), "highpass", 1800) * 0.4, 0.05)), "water": mix(drop, filt(st, "lowpass", 700) * 0.5), "rail": mix(st * 0.3, sh, filt(pitch(ring, 0.9), "bandpass", [700, 6000]) * 0.5)}
        for k, x in kinds.items(): sec = 0.42 if k == "water" else 0.3; out[f"foot:{k}:{i}"] = level(fade(filt(x, "highpass", 70), sec, 1.2), 0.16, 0.2)  # every ground equally loud
    one = lambda x, sec, v, over=0.08: level(fade(x, sec), v, over)
    out["magout"] = one(cut("gun_reload.2.ogg", 0.2, 0.5), 0.28, 0.2); out["magin"] = one(mix(cut("clipload1.wav", 0.05), cut("clipload2.wav", 0.04) * 0.6), 0.25, 0.24); out["bolt"] = one(cut("shotguncock_0.wav", 0.02), 0.42, 0.22, 0.2); out["cock"] = one(cut("equipment_clicks3.wav", 0.19, 0.4), 0.16, 0.2)
    out["pin"] = one(mix(cut("lock_open_01.ogg", 0.02, 0.25, 1.35), later(cut("equipment_clicks3.wav", 0.86, 1.05, 1.2) * 0.6, 0.1)), 0.3, 0.16); out["scope"] = one(mix(cut("equipment_clicks3.wav", 2.16, 2.36, 1.15), later(cut("equipment_clicks3.wav", 3.26, 3.42, 1.4) * 0.6, 0.07)), 0.22, 0.12)
    keys = [cut("equipment_clicks3.wav", t - 0.02, t + 0.13, r) for t, r in ((0.21, 1.2), (0.88, 1.0), (2.18, 1.3), (3.73, 1.1), (4.34, 0.9))]; out["arm"] = one(mix(*[later(k, t) for k, t in zip(keys, (0, 0.18, 0.32, 0.55, 0.78))]), 1.05, 0.12, 0.9)
    out["door:wood"] = one(mix(cut("door_open_01.ogg", 0.04), later(cut("wood_squeak_01.ogg") * 0.3, 0.06)), 0.6, 0.2, 0.2); out["door:metal"] = one(mix(cut("metal_open_01.ogg"), cut("metal_slam_01.ogg", 0.03, r=0.9) * 0.4), 0.8, 0.2, 0.2)
    out["glass"] = one(mix(cut(pack + "glass_breaking_06.ogg"), later(cut(pack + "glass_falling_02.ogg") * 0.6, 0.12), later(cut(pack + "glass_falling_04.ogg") * 0.4, 0.3)), 1.1, 0.24, 0.2); out["cover"] = one(mix(cut(pack + "wood_breaking_02.ogg"), later(cut("wood_falling_02.ogg") * 0.5, 0.1)), 0.8, 0.24, 0.2)
    for k, n in (("concrete", pack + "rock_hit_01.ogg"), ("metal", pack + "metal_hit_01.ogg"), ("wood", pack + "wood_hit_03.ogg"), ("grate", "metal_hit_02.ogg"), ("rail", pack + "metal_hit_03.ogg")): out[f"imp:{k}"] = one(cut(n, r=1.12), 0.3, 0.17)
    return out


def pack(name, sounds, rate, index):
    at, parts = 0, []; index[name] = {}
    for k, x in sounds.items():
        if not np.isfinite(x).all(): raise SystemExit(k)
        g = np.zeros(int(GAP * SR)); parts += [g, x]; at += len(g); index[name][k] = [round(at / SR, 4), round(len(x) / SR, 3)]; at += len(x)
    parts.append(np.zeros(int(GAP * SR))); pcm = (np.clip(np.concatenate(parts), -1, 1) * 32000).astype("<i2").tobytes(); f = os.path.join(OUT, name + ".mp3")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", rate, f], input=pcm, check=True); print(name, len(sounds), f"{at / SR:.0f} s", os.path.getsize(f) // 1024, "KB")


os.makedirs(OUT, exist_ok=True); index = {}
pack("foley", foley(), "80k", index); pack("guns", guns(), "72k", index)
json.dump(index, open(os.path.join(OUT, "index.json"), "w"), separators=(",", ":"))
