import numpy as np, subprocess, os, wave
SR=44100; OUT='build/dia30/music/'
def loop(src,dur,out):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-stream_loop','-1','-i',src,'-t',str(dur),'-af','afade=t=in:d=0.5','-q:a','3',OUT+out],check=True)
loop('build/dia29/music/m_sad.mp3',108,'m_tragic.mp3'); loop('build/dia28/music/station28.mp3',74,'m_invest.mp3')
loop('build/dia28/music/photo28.mp3',42,'m_jail.mp3'); loop('build/dia28/music/dawn28.mp3',100,'m_hope.mp3'); loop('build/dia29/music/m_outro.mp3',14,'m_end.mp3')
def env(n,a=0.002,d=0.2): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def kick(): n=int(.3*SR);t=np.arange(n)/SR;f=120*np.exp(-t*18)+45;return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.001,.12)*1.1
def clap(): n=int(.2*SR);return np.random.randn(n)*env(n,.001,.05)*.5
def hat(o=False): n=int((.18 if o else .05)*SR);x=np.random.randn(n);x=np.diff(x,prepend=0);return x*env(n,.001,.07 if o else .015)*.25
def saw(f,n,det=.004):
    t=np.arange(n)/SR;y=0
    for k in (-1,0,1): y=y+((t*f*(1+k*det))%1*2-1)
    return y/3
def note(m): return 440*2**((m-69)/12)
def render(bars,prog,style,bpm=120,drive=1.0):
    spb=60/bpm; n=int(bars*4*spb*SR)+SR; mix=np.zeros(n)
    def put(x,t,g=1.0):
        i=int(t*SR); x=x[:max(0,n-i)]; mix[i:i+len(x)]+=x*g
    for b in range(bars):
        root=prog[b%len(prog)]
        for s in range(16):
            t=(b*16+s)*spb/4
            if s%4==0 and drive>0.3: put(kick(),t,0.9)
            if s%8==4: put(clap(),t,0.7)
            if s%2==1 or style in('trap','funk'): put(hat(s%4==2),t,0.5 if style!='trap' else 0.4)
            if style=='trap' and s in(3,7,11,14): put(hat(),t+0.02,0.4)
            if style=='funk' and s in(0,3,6,10,12): put(kick(),t,0.7)
            # bajo
            if s in(2,6,10,14) or (style=='swing' and s%4==2):
                nn=int(spb/4*1.6*SR); y=np.sin(2*np.pi*note(root-12)*np.arange(nn)/SR)*env(nn,.003,.18); put(y,t,0.6*drive)
            # arpegio
            sc={'swing':[0,4,7,12],'trap':[0,3,7,10],'jp':[0,7,12,14],'arab':[0,1,4,7],'funk':[0,4,7,9],'str':[0,4,7,11],'uk':[0,3,7,12],'brass':[0,7,12,16],'ice':[0,4,7,12],'tropic':[0,4,7,9]}[style]
            if s%2==0:
                nn=int(spb/4*1.2*SR); m=root+12+sc[(s//2)%4]; y=saw(note(m),nn)*env(nn,.003,.14); put(y,t,0.28)
        # pad por compas
        nn=int(4*spb*SR);
        y=sum(saw(note(root+iv),nn,.006) for iv in (0,3 if style in('trap','jp','uk','arab') else 4,7))*np.minimum(1,np.arange(nn)/SR/0.3)*0.12; put(y,b*4*spb,1.0)
    mix=np.tanh(mix*1.3)*0.9; return mix
def save(x,name,dur):
    x=x[:int(dur*SR)]; fi=np.linspace(0,1,int(.05*SR)); x[:len(fi)]*=fi
    fo=np.linspace(1,0,int(.15*SR)); x[-len(fo):]*=fo
    w=wave.open('/tmp/_m.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32000).astype(np.int16).tobytes()); w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/_m.wav','-ac','2','-q:a','3',OUT+name],check=True)
np.random.seed(3)
save(np.concatenate([render(2,[57,57,60,55],'swing')[:int(4.4*SR)],render(2,[52,52,55,50],'trap')[:int(4.4*SR)]]),'m_epic1.mp3',9.1)
save(np.concatenate([render(2,[62,62,65,60],'jp')[:int(4.4*SR)],render(2,[57,58,57,55],'arab')[:int(4.4*SR)]]),'m_epic2.mp3',9.1)
save(np.concatenate([render(2,[58,58,61,56],'funk')[:int(4.4*SR)],render(2,[60,57,62,55],'str')[:int(4.4*SR)]]),'m_epic3.mp3',9.1)
save(np.concatenate([render(2,[55,55,58,53],'uk')[:int(4.4*SR)],render(2,[60,64,62,67],'brass')[:int(4.4*SR)]]),'m_epic4.mp3',9.1)
save(np.concatenate([render(2,[62,60,57,55],'ice')[:int(4.4*SR)],render(2,[60,64,62,57],'tropic')[:int(4.4*SR)]]),'m_epic5.mp3',9.1)
g=render(8,[62,59,60,57],'str',drive=1.2)
save(g,'m_gala.mp3',22)
print('ok')
