# Records the narrator of the story film with Piper (free, runs on this machine): one mp3 per language and scene.
#   node absaufen-assets/film/texts.mjs texts.json          (from web/)
#   pip install "piper-tts[ja]"; put the voices below (.onnx and .onnx.json from huggingface.co/rhasspy/piper-voices) into one folder
#   python absaufen-assets/film/voice.py texts.json <voices> public/absaufen/film/voice
# Only voices whose recordings are free to pass on are used; see CREDITS.md in that folder.
import json, sys, wave, subprocess, tempfile, os
from piper import PiperVoice, SynthesisConfig
VOICES = {'de': 'de_DE-thorsten-high', 'en': 'en_US-ljspeech-high', 'es': 'es_ES-davefx-medium', 'es-419': 'es_MX-claude-high', 'fr': 'fr_FR-siwis-medium',
          'it': 'it_IT-paola-medium', 'ja': 'ja_JP-kokoro-medium', 'pl': 'pl_PL-darkman-medium', 'pt-BR': 'pt_BR-faber-medium', 'ru': 'ru_RU-dmitri-medium', 'uk': 'uk_UA-ukrainian_tts-medium'}
texts, voices, out = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
for lang, name in VOICES.items():
    voice = PiperVoice.load(os.path.join(voices, name + '.onnx'))
    for i, text in enumerate(texts[lang]):
        with tempfile.NamedTemporaryFile(suffix='.wav') as raw:
            # the Ukrainian voice knows small letters only
            with wave.open(raw.name, 'wb') as w: voice.synthesize_wav(text.lower() if lang == 'uk' else text, w, syn_config=SynthesisConfig(length_scale=0.98))
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', raw.name, '-ac', '1', '-ar', '44100', '-b:a', '56k', '-af', 'loudnorm=I=-17:TP=-1.5', os.path.join(out, f'{lang}-{i}.mp3')], check=True)
    print(lang, 'ok', flush=True)
