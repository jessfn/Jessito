# Capa de movimiento humano (regla permanente): respiración, cambio de peso, gestos con el habla,
# mirada hacia quien habla, cabeceos al escuchar, ritmo propio por personaje.
import numpy as np, math
def smooth(a,sec,FPS=60):
    n=max(1,int(sec*FPS)); k=np.hanning(2*n+1); k/=k.sum(); return np.convolve(a,k,'same')
class Human:
    def __init__(s,mouth,N,keys,xs,seeds,FPS=60):
        s.FPS=FPS; s.N=N; s.xs=xs; s.sd=seeds
        s.env={k:smooth(mouth[k][:N+60],0.45) for k in keys}      # energia del habla (suave)
        s.fast={k:smooth(mouth[k][:N+60],0.12) for k in keys}
        s.keys=keys
    def drift(s,k,t,amp=1.0,sd=0):
        a=s.sd[k]+sd; return amp*(0.6*math.sin(t*0.37+a)+0.4*math.sin(t*0.91+a*2.1))
    def fidget(s,k,t):
        # cambio de peso: escalon suave cada 4-7 s con ritmo propio
        per=4.3+s.sd[k]%2.6; u=(t/per+s.sd[k])%1.0; idx=int(t/per+s.sd[k]); sgn=1 if (idx*7+int(s.sd[k]*10))%2==0 else -1
        e=min(1,u/0.18); e=e*e*(3-2*e); return sgn*(e-0.5)
    def speaking(s,k,f): return s.env[k][f]
    def attention(s,k,f):
        # (direccion, fuerza) hacia quien habla mas fuerte entre los demas
        best=None;bv=0.12
        for o in s.keys:
            if o==k: continue
            v=s.env[o][f]
            if v>bv: bv=v;best=o
        if best is None: return 0,0
        return (1 if s.xs[best]>s.xs[k] else -1), min(1,bv*1.6)
    def pose(s,k,f,base,mouth_k):
        """base: dict aL1,aL2,aR1,aR2,tilt (pose en reposo). devuelve pose natural."""
        t=f/s.FPS; e=s.env[k][f]; fa=s.fast[k][f]
        g=min(1,e*2.0); phA=s.sd[k]*1.7; phB=s.sd[k]*2.9
        gest=0.55+0.45*math.sin(t*1.9+phA); gest2=0.5+0.5*math.sin(t*1.4+phB)
        d,att=s.attention(k,f)
        tilt=base['tilt']+s.drift(k,t,1.6)+2.2*d*att + 1.4*math.sin(t*0.7+phA)*g + 1.5*s.fidget(k,t)
        nod=1.6*att*math.sin(t*3.1+phB)*(1 if e<0.12 else 0)          # asiente al escuchar
        aL1=base['aL1']+s.drift(k,t,3.5,1)+ g*20*gest*(1+0.4*math.sin(t*5.5+phA)*fa) + 2*s.fidget(k,t)
        aR1=base['aR1']+s.drift(k,t,3.5,3)+ g*14*gest2*(1+0.4*math.sin(t*4.9+phB)*fa)
        aL2=base['aL2']+s.drift(k,t,3,5)+ g*10*gest2
        aR2=base['aR2']+s.drift(k,t,3,7)+ g*8*gest
        return dict(aL1=aL1,aL2=aL2,aR1=aR1,aR2=aR2,tilt=tilt+nod)
    def body(s,k,f):
        """desplazamiento (dx px, escala vertical) para el compositor: respiracion + peso"""
        t=f/s.FPS; br=1+0.006*math.sin(t*(1.45+0.1*(s.sd[k]%1))*2+s.sd[k]); dx=6*s.fidget(k,t)+3*s.drift(k,t,1,9)
        return dx,br
