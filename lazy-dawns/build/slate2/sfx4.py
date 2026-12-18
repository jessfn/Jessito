import numpy as np, wave, subprocess, sys
SR=44100; N=int(4.6*SR); rng=np.random.default_rng(1)
def place(buf,x,t,g=1.0):
    i=int(t*SR); n=min(len(x),len(buf)-i); buf[i:i+n]+=x[:n]*g
def noise(d): return rng.standard_normal(int(d*SR))
def lp(x,fc):
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); s=0
    for i in range(len(x)): s=(1-a)*x[i]+a*s; y[i]=s
    return y
def whoosh(d,f0=300,f1=5000):
    n=noise(d); t=np.linspace(0,1,len(n)); env=np.sin(np.pi*t)**1.5
    # sweeping band via time-varying mix of two lowpasses
    a=lp(n,f0); b=lp(n,f1); y=(a*(1-t)+b*t)*env; return y/np.abs(y).max()*0.8
def tick(): 
    t=np.arange(int(0.04*SR))/SR; return (np.sin(2*np.pi*1800*t)*np.exp(-t*120)+0.3*noise(0.04)*np.exp(-t*150))*0.5
def shimmer(d=1.2,base=1568):
    y=np.zeros(int(d*SR)); t=np.arange(len(y))/SR
    for k,m in enumerate((1,1.25,1.5,2,2.5,3)):
        s=np.sin(2*np.pi*base*m*t)*np.exp(-(t-k*0.06).clip(0)*4)*(t>=k*0.06); y+=s*0.12
    return y
def hit(d=0.9):
    t=np.arange(int(d*SR))/SR; f=60+120*np.exp(-t*14); return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*5)+0.2*noise(d)*np.exp(-t*20))*0.9
def riser(d):
    t=np.arange(int(d*SR))/SR; f=200+1800*(t/d)**2; return np.sin(2*np.pi*np.cumsum(f)/SR)*0.25*(t/d)+lp(noise(d),3000)*0.25*(t/d)
def zap(d=0.25):
    t=np.arange(int(d*SR))/SR; f=2400*np.exp(-t*12)+200; return np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*0.25*np.exp(-t*8)
def glitch(d=0.35):
    x=np.zeros(int(d*SR)); 
    for k in range(6):
        i=int(rng.random()*len(x)*0.8); L=int(0.02*SR*(1+rng.random()*2)); x[i:i+L]=np.sign(rng.standard_normal(L))*0.25
    return x
clap=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','../e1/sfx/clap.mp3','-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,dtype=np.int16)/32768.0
def save(name,buf):
    buf=np.tanh(buf*1.2); buf/=max(1e-6,np.abs(buf).max()); buf*=0.9
    with wave.open(name,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((buf*32767).astype('int16').tobytes())
def a1():
    b=np.zeros(N); place(b,whoosh(0.6),0.0,0.8)
    for i in range(4): place(b,tick(),0.95+i*0.18,0.8)
    place(b,riser(0.9),1.0,0.5); place(b,clap,1.9,1.0); place(b,hit(),1.9,0.7); place(b,shimmer(),1.95,0.8); return b
def a2():
    b=np.zeros(N); place(b,glitch(),0.0,0.8); place(b,whoosh(0.6,500,7000),0.1,0.6)
    for i in range(4): place(b,zap(0.08),0.95+i*0.18,0.7)
    place(b,riser(0.9),1.0,0.5); place(b,clap,1.9,1.0); place(b,zap(),1.9,1.0); place(b,hit(),1.9,0.8); place(b,glitch(),2.0,0.6); place(b,shimmer(1.2,1318),2.0,0.7); return b
def a3():
    b=np.zeros(N); place(b,whoosh(1.2,200,6000),0.3,0.8); place(b,shimmer(),1.0,0.6); place(b,shimmer(1.2,2093),1.3,0.5)
    place(b,riser(1.1),1.4,0.6); place(b,whoosh(0.5),2.3,0.7)
    place(b,tick(),2.3,0.8); place(b,tick(),2.55,0.8); place(b,hit(1.2),2.5,1.0); place(b,shimmer(1.5,1760),2.55,0.9); return b

def a4():
    b=np.zeros(N); place(b,glitch(),0.0,0.7); place(b,whoosh(0.9,300,6000),0.05,0.8)
    for i in range(4): place(b,tick(),1.0+i*0.16,0.8)
    place(b,riser(0.9),1.1,0.5); place(b,clap,2.0,1.0); place(b,hit(),2.0,0.8); place(b,zap(),2.0,0.8)
    place(b,whoosh(0.6,2000,9000),2.1,0.5); place(b,shimmer(1.3,1568),2.1,0.8); return b
save('a4.wav',a4())
subprocess.run(['ffmpeg','-y','-v','error','-i','v4.mp4','-i','a4.wav','-c:v','copy','-c:a','aac','-b:a','160k','-shortest','Opcion4_3D.mp4'])
