# Simulación: tela (masa-resorte con Verlet), olas de Gerstner, sistema de partículas, esqueleto y malla (diagramas)
import numpy as np, math
from PIL import Image, ImageDraw, ImageFilter
# ---------------- tela ----------------
def cloth_disp(t,nx,ny,w,h,seed=0,amp=1.0,sway=0.0,steps=90):
    """Devuelve desplazamientos (ny,nx,2) en px de una malla de tela simulada (estado calculado desde reposo cada vez)."""
    gx,gy=np.meshgrid(np.linspace(0,w,nx),np.linspace(0,h,ny)); rest=np.dstack([gx,gy]).astype(np.float64); p=rest.copy(); q=p.copy()
    dt=1.0/steps; T0=max(0.0,t-1.4); n=int((t-T0)*steps); r=np.random.RandomState(seed); ph=r.rand(4)*6.28
    pin=np.zeros((ny,nx),bool); pin[0]=True; rl_x=w/(nx-1); rl_y=h/(ny-1)
    for i in range(n+1):
        tt=T0+i*dt; wy=np.linspace(0,1,ny)[:,None]
        wind=amp*(np.sin(tt*1.7+ph[0]+wy*3.0)*22+np.sin(tt*3.1+ph[1]+gx/60.0)*9)
        F=np.zeros_like(p); F[...,0]=wind*wy**1.3*np.ones((1,nx)); F[...,1]=260*wy*0.35+amp*np.sin(tt*2.3+ph[2]+gx/40.0)*14*wy
        F[...,0]+=amp*sway*60*np.sin(tt*0.9+ph[3])*wy
        a=F; nxp=2*p-q+a*dt*dt*900; nxp=p+(p-q)*0.975+a*dt*dt*900; q=p; p=nxp
        for _ in range(5):
            d=p[:,1:]-p[:,:-1]; L=np.linalg.norm(d,axis=2,keepdims=True)+1e-6; c=(L-rl_x)/L*0.5*d; m=(~pin[:,1:])[...,None]; p[:,1:]-=c*m; m2=(~pin[:,:-1])[...,None]; p[:,:-1]+=c*m2
            d=p[1:]-p[:-1]; L=np.linalg.norm(d,axis=2,keepdims=True)+1e-6; c=(L-rl_y)/L*0.5*d; m=(~pin[1:])[...,None]; p[1:]-=c*m; m2=(~pin[:-1])[...,None]; p[:-1]+=c*m2
            p+=(rest-p)*0.015*(~pin)[...,None]; p[pin]=rest[pin]
    return (p-rest)
def warp_cloth(im,box,t,seed,amp=1.0,sway=0.0,nx=8,ny=10):
    """Deforma la región box=(x0,y0,x1,y1) del sprite usando la tela simulada (malla con transformación MESH)."""
    x0,y0,x1,y1=[int(v) for v in box]; w,h=x1-x0,y1-y0
    if w<8 or h<8: return im
    D=cloth_disp(t,nx,ny,w,h,seed,amp,sway); xs=np.linspace(0,w,nx); ys=np.linspace(0,h,ny); mesh=[]
    reg=im.crop((x0,y0,x1,y1)); pad=24; big=Image.new('RGBA',(w+2*pad,h+2*pad),(0,0,0,0)); big.paste(reg,(pad,pad))
    for j in range(ny-1):
        for i in range(nx-1):
            tb=(int(xs[i])+pad,int(ys[j])+pad,int(xs[i+1])+pad,int(ys[j+1])+pad)
            def S(jj,ii): return (xs[ii]-D[jj,ii,0]+pad,ys[jj]-D[jj,ii,1]+pad)
            q=(*S(j,i),*S(j+1,i),*S(j+1,i+1),*S(j,i+1)); mesh.append((tb,q))
    out=big.transform(big.size,Image.MESH,mesh,Image.BILINEAR); res=im.copy(); res.paste(Image.new('RGBA',(w,h),(0,0,0,0)),(x0,y0)); res.alpha_composite(out.crop((pad,pad,pad+w,pad+h)),(x0,y0)); return res
# ---------------- olas de Gerstner ----------------
WAVES=[((1.0,0.35),0.9,170.0,26.0,0.55),((0.6,1.0),0.6,110.0,21.0,0.5),((-0.8,0.7),0.4,70.0,17.0,0.45),((0.2,-1.0),0.3,45.0,13.0,0.4)]
def gerstner(X,Y,t,amp=1.0):
    """Superficie de Gerstner: devuelve (altura, normal_x, normal_y)."""
    X,Y=np.broadcast_arrays(np.asarray(X,np.float32),np.asarray(Y,np.float32)); h=np.zeros(X.shape,np.float32); gx=h.copy(); gy=h.copy()
    for (d,a,wl,sp,q) in WAVES:
        dn=math.hypot(*d); dx,dy=d[0]/dn,d[1]/dn; k=2*math.pi/wl; ph=k*(dx*X+dy*Y)-sp*k*t*0.9
        h+=a*amp*np.cos(ph)+q*a*amp*0.25*np.cos(2*ph); gx+=-a*amp*k*np.sin(ph)*dx*(1+q*0.5*np.cos(ph)); gy+=-a*amp*k*np.sin(ph)*dy*(1+q*0.5*np.cos(ph))
    return h,gx,gy
# ---------------- partículas ----------------
def particles(t,origin,I,seed=1,n=170):
    """Sistema de partículas sin estado (trayectorias cerradas): chispas que salen del orbe, flotan con flotabilidad y se desvanecen."""
    r=np.random.RandomState(seed); u0=r.rand(n); ang=r.rand(n)*2*math.pi; sp=60+r.rand(n)*170; life=1.6+r.rand(n)*1.8; size=2+r.rand(n)*5; hue=r.rand(n)
    L=Image.new('RGBA',(1080,1920),(0,0,0,0)); d=ImageDraw.Draw(L)
    for i in range(n):
        age=((t/life[i]+u0[i])%1.0)*life[i]; k=age/life[i]; drag=1-math.exp(-age*1.6)
        x=origin[0]+math.cos(ang[i])*sp[i]*drag*0.9+math.sin(t*0.9+i)*6*k; y=origin[1]+math.sin(ang[i])*sp[i]*drag*0.6-110*k*k*(0.4+I*0.6)-30*age
        al=int(255*min(1,k*6)*(1-k)**1.5*min(1,0.35+I)); s=size[i]*(1-0.6*k)
        c=(int(180+75*hue[i]),int(140+90*(1-hue[i])),255) if hue[i]<0.8 else (255,230,150)
        d.ellipse((x-s,y-s,x+s,y+s),fill=c+(al,))
    return L
