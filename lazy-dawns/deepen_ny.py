# Voz de Revenge (Kate 'MA'): mas gruesa y con rencor, por procesado. Reemplaza los segmentos MA dentro de voces.wav.
import json, subprocess, numpy as np, shutil, os
R='audio_ny/'; d=json.load(open(R+'lines.json'))
if not os.path.exists(R+'voces_raw.wav'): shutil.copy(R+'voces.wav',R+'voces_raw.wav')
def rd(p): return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-f','s16le','-ac','2','-ar','44100','-']),dtype=np.int16).reshape(-1,2).astype(np.float32)
V=rd(R+'voces_raw.wav')
for L in d['lines']:
    if L['who']!='MA': continue
    p=R+f"lines/{L['id']}.mp3"; n=len(rd(p))
    f="asetrate=44100*0.76,aresample=44100,atempo=1/0.76,equalizer=f=110:t=q:w=1.2:g=9,equalizer=f=70:t=q:w=1.5:g=5,asoftclip=type=tanh:threshold=0.6:output=1.0,tremolo=f=5:d=0.12,equalizer=f=3500:t=q:w=1.5:g=-3,acompressor=threshold=0.06:ratio=3:attack=5:release=90:makeup=2,aecho=0.8:0.6:45|90:0.3|0.18,volume=1.5"
    y=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',p,'-af',f,'-f','s16le','-ac','2','-ar','44100','-']),dtype=np.int16).reshape(-1,2).astype(np.float32)
    y=np.concatenate([y,np.zeros((max(0,n-len(y)),2),np.float32)])[:n]; s=int(round(L['start']*44100)); e=min(len(V),s+n); V[s:e]=y[:e-s]
    print(L['id'],n,len(y))
import wave
w=wave.open(R+'voces.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(44100); w.writeframes(np.clip(V,-32768,32767).astype(np.int16).tobytes()); w.close()
