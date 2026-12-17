exec(open('logo_euph.py').read().split('# 1 morado')[0])
rgb0=a[...,:3].copy(); yy,xx=np.mgrid[0:H,0:W]
# rol de cada pixel: borde oscuro (outline) vs relleno
isdark=(lum<0.28)
def sat(rgb): return rgb.max(-1)-rgb.min(-1)
def outline_to(rgb,col):
    out=rgb.copy(); m=(lum<0.3)[...,None]; return np.where(m,np.array(col,np.float32)*(0.4+lum[...,None]*1.5),out)
# A: colores originales + glitter multicolor y contorno morado
A=outline_to(rgb0,(120,50,210)); g=glitter(11,0.06,0.85)+glitter(12,0.014,1.6)*1.4; A=A*1.05+g[...,None]*np.array([255,235,255])*0.75*(al[...,None]>0.5)
finish(A,(170,80,255),'logo_m1.png',0); i=Image.open('logo_m1.png'); stars(i,13,28,[(255,255,255),(230,190,255)]).save('logo_m1.png')
# B: original + brillo morado degradado sobre el rosa/amarillo (mezcla)
t=(yy/H); mix=np.array([150,70,255],np.float32); B=outline_to(rgb0,(90,30,170)); k=(0.22+0.28*np.sin(xx/W*6+yy/H*2)**2)[...,None]
B=B*(1-k)+mix*k*(B.mean(-1,keepdims=True)/160); g=glitter(14,0.07,0.8)+glitter(15,0.016,1.7)*1.5; B=B+g[...,None]*255*0.8*(al[...,None]>0.5)
finish(B,(200,90,255),'logo_m2.png',0); i=Image.open('logo_m2.png'); stars(i,16,34,[(255,255,255),(255,200,245),(200,200,255)]).save('logo_m2.png')
# C: original + glitter holográfico morado-azul solo en luces, resplandor rosa/morado
ph=(xx/W*2.4+yy/H)%1; irid=ramp(ph,[(0,(160,90,255)),(.33,(255,130,220)),(.66,(130,190,255)),(1,(160,90,255))])
C=outline_to(rgb0,(70,24,140)); g=(glitter(17,0.08,0.75)+glitter(18,0.018,1.5)*1.6)[...,None]; C=C+g*irid*1.1+g*60*(al[...,None]>0.5)
finish(C,(255,90,200),'logo_m3.png',0); i=Image.open('logo_m3.png'); stars(i,19,40,[(255,255,255),(190,170,255),(255,190,240)]).save('logo_m3.png')
S=Image.new('RGB',(1160,3*(H+170)),(10,6,24))
for k,n in enumerate(('logo_m1.png','logo_m2.png','logo_m3.png')):
    im=Image.open(n); S.paste(im,(0,k*(H+170)),im)
S.save('logos_mix.png')
