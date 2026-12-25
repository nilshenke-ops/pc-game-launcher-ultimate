"""Turns single notes of a free sound font (FluidR3 GM by Frank Wen, MIT license) into the instruments of the ship's band.
Needs: apt-get install fluidsynth fluid-soundfont-gm ffmpeg. Run: python3 absaufen-assets/music/samples.py
Writes public/absaufen/music/band.mp3 (all notes in one file, a click at the start to find the exact place) and
src/absaufen/client/engine/band.json (voice -> [note, start, length])."""
import subprocess, struct, os, json, sys, wave
import numpy as np
import tempfile; W=tempfile.mkdtemp(); WEB=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..",".."); SF="/usr/share/sounds/sf2/FluidR3_GM.sf2"; SR=44100
# voice: program, first note, last note, step, seconds, velocity, channel
V={"pluck":(32,28,52,6,1.3,105),"tuba":(58,28,46,6,1.2,100),"drone":(43,28,48,7,3.2,85),"vibes":(11,62,92,6,1.8,88),"celesta":(8,62,92,6,1.3,95),"musicbox":(10,62,92,6,1.5,95),
"trumpet":(56,55,85,5,1.8,100),"muted":(59,52,82,5,1.7,100),"clarinet":(71,52,82,5,1.8,95),"accordion":(21,52,82,6,1.6,92),"brass":(61,50,74,6,1.1,100),"piano":(0,50,80,6,1.4,96),
"strings":(48,50,80,6,1.5,92),"pad":(49,50,68,6,3.4,80),"glass":(52,58,82,6,3.0,90)}
def var(n):
    b=[n&127]; n>>=7
    while n: b.insert(0,(n&127)|128); n>>=7
    return bytes(b)
def midi(events,path): # events: (tick, bytes), 480 per beat at 120
    d=b"";t=0
    for at,e in sorted(events,key=lambda x:x[0]): d+=var(at-t)+e; t=at
    d+=var(960)+b"\xff\x2f\x00"; open(path,"wb").write(b"MThd"+struct.pack(">IHHH",6,0,1,480)+b"MTrk"+struct.pack(">I",len(d))+d)
T=lambda s:int(s*960)
def play(ev,name):
    midi(ev,f"{W}/{name}.mid"); subprocess.run(["fluidsynth","-ni","-q","-R","0","-C","0","-g","0.6","-r",str(SR),"-F",f"{W}/{name}.wav",SF,f"{W}/{name}.mid"],check=True,capture_output=True)
    with wave.open(f"{W}/{name}.wav") as w: return np.frombuffer(w.readframes(w.getnframes()),np.int16).reshape(-1,2).astype(np.float32)/32768
def attack(x): # first sample that is loud enough
    m=np.abs(x); p=m.max(); return max(0,int(np.argmax(m>p*0.02))-40)
click=np.zeros(int(0.2*SR),np.float32); click[int(0.1*SR):int(0.1*SR)+12]=0.9
out={}; pcm=[click]; pos=len(click)
def add(voice,note,x,sec):
    global pos
    x=x.mean(1) if x.ndim==2 else x; a=attack(x); x=x[a:a+int(sec*SR)].copy()
    n=min(int(0.05*SR),len(x)//4); x[-n:]*=np.linspace(1,0,n); pcm.append(x); pcm.append(np.zeros(int(0.06*SR),np.float32)); out.setdefault(voice,[]).append([note,round(pos/SR,5),round(len(x)/SR,4)]); pos+=len(x)+int(0.06*SR); return x
for v,(prog,lo,hi,step,sec,vel) in V.items():
    ev=[(0,bytes([0xC0,prog])),(0,bytes([0xB0,91,0])),(0,bytes([0xB0,93,0]))]; notes=list(range(lo,hi+1,step)); gap=sec+1.2
    for i,m in enumerate(notes): ev+=[(T(0.2+i*gap),bytes([0x90,m,vel])),(T(0.2+i*gap+sec+0.05),bytes([0x80,m,0]))]
    x=play(ev,v); k=len(pcm)
    for i,m in enumerate(notes): add(v,m,x[int((0.18+i*gap)*SR):int((0.2+(i+1)*gap-0.05)*SR)],sec)
    part=pcm[k::2]; ref=np.sqrt(np.mean(np.concatenate([p[:int(0.5*SR)] for p in part])**2)) # every instrument equally loud, notes keep their balance halfway
    for i in range(k,len(pcm),2): own=np.sqrt(np.mean(pcm[i][:int(0.5*SR)]**2)); pcm[i]*=0.13/np.sqrt(ref*own)
D={"kick":(0,36,.4),"snare":(0,38,.3),"tap":(0,37,.25),"ride":(32,51,.9),"swish":(40,40,.35),"brush":(40,38,.3),"hat":(0,44,.25),"shaker":(0,70,.14),"wood":(0,76,.2),"clank":(0,56,.4),"cymbal":(0,49,1.8),"tom":(0,45,.5),"timp":(None,38,1.3)}
for d,(kit,key,sec) in D.items():
    ch=0 if kit is None else 9; ev=[(0,bytes([0xC0|ch,47 if kit is None else kit])),(0,bytes([0xB0|ch,91,0])),(T(.2),bytes([0x90|ch,key,110])),(T(.2+sec),bytes([0x80|ch,key,0]))]
    x=add(d,0,play(ev,"d_"+d)[int(.18*SR):],sec); pcm[-2]*=0.5/max(1e-4,np.abs(pcm[-2]).max())
a=np.concatenate(pcm); pk=np.abs(a).max(); a=a/pk*0.95; print("Sekunden",round(len(a)/SR))
with wave.open(f"{W}/band.wav","wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((a*32767).astype(np.int16).tobytes())
os.makedirs(f"{WEB}/public/absaufen/music",exist_ok=True)
subprocess.run(["ffmpeg","-loglevel","error","-y","-i",f"{W}/band.wav","-c:a","libmp3lame","-b:a","80k","-ar","32000",f"{WEB}/public/absaufen/music/band.mp3"],check=True)
json.dump({"gain":round(float(pk/0.95),4),"voices":out},open(f"{WEB}/src/absaufen/client/engine/band.json","w"),separators=(",",":"))
