"""Speaks the radio messages of Gezeitenwerk: gezeitenwerk-stimmen.py de|en [r01 r02 ...]
Needs ffmpeg with rubberband, `pip install piper-tts numpy` and the voice models named in CAST (.onnx and .onnx.json from
https://huggingface.co/rhasspy/piper-voices) in the folder of the variable PIPER_VOICES. Origin and licences: CREDITS.md."""
import re, sys, wave, subprocess, os, tempfile
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/games/gezeitenwerk/'); M=os.environ.get('PIPER_VOICES','m'); T=tempfile.mkdtemp(); lang=sys.argv[1]; out=f'{R}audio/voice/{lang}'; os.makedirs(out,exist_ok=True)
txt=dict(re.findall(r'"radio\.(r\d+)":\s*"((?:[^"\\]|\\.)*)"',open(f'{R}data/lang/story.{lang}.ts').read())); who=dict(re.findall(r'id: "(r\d+)", who: "(\w+)"',open(f'{R}data/story.ts').read()))
# voice, size of the head and extra pitch in semitones, tempo
CAST={'de':{'jorun':('de_DE-thorsten-high',2.6,3.6,1.1),'pim':('de_DE-thorsten-high',5.0,6.5,1.0),'echo':('de_DE-thorsten-high',-2.6,0,1.35)},'en':{'jorun':('en_GB-cori-high',-1.6,-1.2,1.1),'pim':('en_US-ljspeech-high',2.6,1.2,1.02),'echo':('en_US-norman-medium',-1.6,0,1.35)}}[lang]
V={}
def voice(n): 
    if n not in V:
        q=V[n]=PiperVoice.load(f'{M}/{n}.onnx'); ph=q.phonemize; ids=q.config.phoneme_id_map
        def fix(t,ph=ph,ids=ids):
            r=[]
            for s in ph(t):
                j=''.join(s); j=j if '\u0327' in ids else j.replace('c\u0327','\u00e7')
                r.append(list(j))
            return r
        q.phonemize=fix
    return V[n]
only=sys.argv[2:]
for i,t in txt.items():
    if only and i not in only: continue
    w=who[i]; n,semi,up,slow=CAST[w]; v=voice(n); sr=v.config.sample_rate; f=2**(semi/12)
    # pitch and size of the voice move together, the tempo is put back while speaking
    cfg=SynthesisConfig(length_scale=slow*f,noise_scale=0.6,noise_w_scale=0.75); parts=[p.strip(' .,') and p.strip() for p in re.split(r'(?:…|(?:\s\.){2,}|(?:\.\s){2,})',t)]; parts=[', '.join(re.sub(r'[ .,]+$','',p.strip()) for p in parts if p and re.search(r'\w',p))+'.'] if w=='echo' and '. .' in t else parts; pcm=[np.zeros(int(sr*0.06),np.int16)]; gap=0.7 if w=='echo' else 0.32; first=True
    for p in parts:
        if not p or not re.search(r'\w',p): continue
        if not first: pcm.append(np.zeros(int(sr*gap),np.int16))
        first=False
        p=re.sub(r'^[?!.,\s]+','',p).replace('‚','').replace('‘','')
        for c in v.synthesize(p,cfg): pcm+= [np.frombuffer(c.audio_int16_bytes,np.int16),np.zeros(int(sr*0.14*f),np.int16)]
    a=np.concatenate(pcm+[np.zeros(int(sr*0.1),np.int16)])
    with wave.open(f'{T}/{lang}.wav','wb') as o: o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes(a.tobytes())
    fx={'jorun':'highpass=f=130,lowpass=f=6800','pim':'highpass=f=200,lowpass=f=7200','echo':'highpass=f=45,lowpass=f=5200,aecho=0.8:0.7:90|210|430:0.22|0.15|0.09'}[w]
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{T}/{lang}.wav','-af',f'asetrate={int(sr*f)},aresample=24000,rubberband=pitch={2**(up/12)}:formant=preserved:pitchq=quality,{fx},acompressor=threshold=-20dB:ratio=3:attack=8:release=120,loudnorm=I=-18:TP=-2:LRA=9','-ar','24000','-ac','1','-c:a','libmp3lame','-b:a','40k','-map_metadata','-1',f'{out}/{i}.mp3'],check=True)
print(lang,len(txt))
