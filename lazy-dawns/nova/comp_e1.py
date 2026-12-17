exec(open('_e1_head.py').read()); import vote_layout as VL
import functools
BY={l['id']:l for l in DATA['lines']}; ST=lambda i:BY[i]['start']; EN=lambda i:BY[i]['end']
T_CLAQ=4.0; T_RUN_END=ST('a1')-0.2; T_DOOR=EN('a5')+0.05; T_SUE=ST('d1'); T_BUZZ=ST('s4')-0.3; T_INS=T_BUZZ+1.7; CARD0=ST('n3')-0.25
logoI=Image.open('../logo_lazydawns_euphoria.png').convert('RGBA')
def lg(w): return logoI.resize((w,int(logoI.height*w/logoI.width)),Image.LANCZOS)
def sparkle_layer(t,n,seed,cols,speed=30):
    sp=lay(W,H); d=ImageDraw.Draw(sp); r_=random.Random(seed)
    for i in range(n):
        x=r_.random()*W; y=((t*(speed+(i%7)*9)+r_.random()*2400)%2200)-100; tw=0.5+0.5*math.sin(t*3+i); R=2+3*r_.random()
        d.ellipse((x-R,y-R,x+R,y+R),fill=cols[i%len(cols)]+(int(60+170*tw),))
    return sp.filter(ImageFilter.GaussianBlur(1))
# ---------- CLAQUETA (animada, ambiente de pasarela dorada) ----------
o_=(10,6,26); SC=0.72
BW,BH=900,780
@functools.lru_cache(None)
def bar_img():
    cv=lay(1200,700); d=ImageDraw.Draw(cv); bx,by=100,520
    d.rounded_rectangle((bx,by-170,bx+BW,by),18,fill=(20,18,28),outline=(245,245,250),width=8)
    for i in range(-2,12): d.polygon([(bx+i*110,by-162),(bx+i*110+60,by-162),(bx+i*110+140,by-8),(bx+i*110+80,by-8)],fill=(245,245,250))
    m=lay(1200,700); ImageDraw.Draw(m).rounded_rectangle((bx,by-170,bx+BW,by),18,fill=(255,255,255,255)); cv.putalpha(ImageChops.multiply(cv.split()[3],m.split()[3])); return cv,(bx,by)
def board_img(t):
    cv=lay(BW+20,BH+20); d=ImageDraw.Draw(cv); d.rounded_rectangle((10,10,BW+10,BH+10),26,fill=(24,22,34),outline=(245,245,250),width=8)
    rows=[('SERIE','LAZY · EUPHORIA',0.9),('TEMPORADA','2',1.25),('DÍA','1',1.6),('TÍTULO','Siete años después',1.95)]
    for i,(k,v,t0) in enumerate(rows):
        yy=30+i*175; d.line((40,yy+160,BW-20,yy+160),fill=(245,245,250),width=3); d.text((60,yy+8),k,font=ImageFont.truetype(FONT,34),fill=(170,170,190))
        n=int(len(v)*max(0,min(1,(t-t0)/0.35)))
        if n>0: d.text((60,yy+140),v[:n],font=fitfont(d,v,780,84),fill=(255,216,107) if k=='TEMPORADA' else (255,255,255),anchor='ls')
    return cv
def claq(t):
    bg=vgrad((20,12,42),(6,4,16)).convert('RGBA'); L=lay(W,H); ld=ImageDraw.Draw(L)
    for i,x in enumerate((140,540,940)):
        ang=math.sin(t*1.6+i*1.7)*0.16; ld.polygon([(x,-60),(x-280+ang*1400,1900),(x+280+ang*1400,1900)],fill=(255,214,140,40) if i!=1 else (255,245,225,48))
    bg.alpha_composite(L.filter(ImageFilter.GaussianBlur(34)))
    bokeh(bg,14,[(255,215,140),(255,160,210)],14,40,1300,1750,blur=8,op=90)
    bg.alpha_composite(sparkle_layer(t,70,2,[(255,230,170),(255,255,255)]))
    # flash de cámaras estilo pasarela
    fl=lay(W,H); fd=ImageDraw.Draw(fl); r_=random.Random(int(t*7))
    for _ in range(3):
        if r_.random()<0.35:
            x,y=r_.randint(60,1020),r_.randint(1500,1850)
            for rr,a in ((70,50),(30,130),(10,255)): fd.ellipse((x-rr,y-rr,x+rr,y+rr),fill=(255,255,255,a))
    bg.alpha_composite(fl.filter(ImageFilter.GaussianBlur(5)))
    drop=ease(t/0.55); yoff=(1-drop)*-1100+(math.sin(max(0,t-0.5)*30)*14*math.exp(-(max(0,t-0.5))*6) if t>0.5 else 0)
    bg.alpha_composite(lg(560),(260,int(230+yoff*0.6)))
    bd=board_img(t); angle=22*(1-ease((t-0.6)/0.5)) if t<2.3 else 22*(1-ease((t-0.6)/0.5))
    if t>=2.3: angle=-1.5*math.exp(-(t-2.3)*18)*math.cos((t-2.3)*40)
    elif t>1.1: angle=14+4*math.sin(t*3)
    else: angle=22*(1-ease((t-0.6)/0.5))+14*ease((t-0.6)/0.5)
    if t>=2.3: angle=3*math.exp(-(t-2.3)*14)*math.cos((t-2.3)*36)
    cv,(hx,hy)=bar_img(); cv2=cv.rotate(angle,center=(hx,hy),resample=Image.BICUBIC)
    slate=lay(1200,1250); slate.alpha_composite(bd,(90,500+10)); slate.alpha_composite(cv2,(0,-30+0)); 
    # reposicion: bar sobre el tablero
    sl=slate.resize((int(1200*SC),int(1250*SC)),Image.LANCZOS)
    X=(W-sl.width)//2-5; Y=int(560+yoff-0)
    bg.alpha_composite(sl,(X,Y))
    if 2.28<=t<2.5:
        u=(t-2.28)/0.22; fl2=lay(W,H); ImageDraw.Draw(fl2).rectangle((0,0,W,H),fill=(255,255,255,int(150*(1-u)))); bg.alpha_composite(fl2)
    return bg.convert('RGB')
# ---------- PASARELA ----------
@functools.lru_cache(None)
def runway_static():
    random.seed(3); bg=vgrad((10,6,24),(34,14,48)).convert('RGBA'); d=ImageDraw.Draw(bg)
    d.rectangle((120,130,960,560),fill=(18,10,40),outline=(255,200,110),width=6)
    for i in range(0,840,40): d.line((120+i,130,120+i,560),fill=(255,200,110,30),width=2)
    d.text((540,285),'FASHION',font=ImageFont.truetype(FONT,140),fill=(255,255,255),anchor='mm',stroke_width=7,stroke_fill=o_)
    d.text((540,430),'WEEK',font=ImageFont.truetype(FONT,140),fill=(255,200,110),anchor='mm',stroke_width=7,stroke_fill=o_)
    bg.alpha_composite(lay(W,H))
    # pasarela en perspectiva con brillo
    d.polygon([(400,760),(680,760),(1060,1920),(20,1920)],fill=(236,230,244)); d.polygon([(400,760),(680,760),(700,800),(380,800)],fill=(196,184,216))
    for k in range(1,9):
        y=760+(1920-760)*(k/9)**1.7; sp_=(y-760)/1160; d.line((400-380*sp_,y,680+380*sp_,y),fill=(176,164,196),width=2)
    gl=lay(W,H); gd=ImageDraw.Draw(gl); gd.polygon([(400,760),(680,760),(1060,1920),(20,1920)],fill=(255,210,140,40)); gd.ellipse((200,1500,880,1900),fill=(255,230,180,70)); bg.alpha_composite(gl.filter(ImageFilter.GaussianBlur(40)))
    # publico (siluetas con luz de pantallas)
    d=ImageDraw.Draw(bg)
    for row,(y0,sh) in enumerate(((1020,(8,6,16)),(1090,(5,4,12)))):
        for i in range(30):
            x=i*38+random.randint(-8,8)+(18 if row else 0); r=random.randint(24,34); d.ellipse((x-r,y0-r,x+r,y0+r),fill=sh); d.rounded_rectangle((x-r-8,y0+r-8,x+r+8,y0+220),16,fill=sh)
    bg=bg.convert('RGBA'); return bg
def runway(t):
    bg=runway_static().copy(); L=lay(W,H); ld=ImageDraw.Draw(L)
    for i,x0 in enumerate((120,420,720,980)):
        ang=math.sin(t*1.1+i*1.3)*0.18; ld.polygon([(x0,0),(x0-200+ang*1500,1900),(x0+200+ang*1500,1900)],fill=(255,236,200,36))
    bg.alpha_composite(L.filter(ImageFilter.GaussianBlur(26)))
    bokeh(bg,22,[(255,230,150),(255,120,200),(120,230,255)],12,40,950,1500,blur=6,op=110)
    fl=lay(W,H); fd=ImageDraw.Draw(fl); r_=random.Random(int(t*9)+3)
    for _ in range(6):
        if r_.random()<0.4:
            x,y=r_.randint(30,1050),r_.randint(1000,1120)
            for rr,a in ((90,60),(44,140),(14,255)): fd.ellipse((x-rr,y-rr,x+rr,y+rr),fill=(255,255,255,a))
    bg.alpha_composite(fl.filter(ImageFilter.GaussianBlur(6)))
    bg.alpha_composite(sparkle_layer(t,40,9,[(255,230,170),(255,255,255)],20))
    return bg
# ---------- DEPARTAMENTO (noche cálida, nuevo) ----------
@functools.lru_cache(None)
def apt_static():
    random.seed(11); bg=vgrad((98,78,86),(52,40,50)).convert('RGBA'); d=ImageDraw.Draw(bg)
    # papel/pared con luz suave
    g=lay(W,H); ImageDraw.Draw(g).ellipse((-200,200,900,1300),fill=(255,214,170,60)); bg.alpha_composite(g.filter(ImageFilter.GaussianBlur(120)))
    # ventanal piso-techo derecha con ciudad al atardecer
    wx0,wy0,wx1,wy1=520,120,1060,1340
    sky=vgrad((255,160,96),(70,42,120),wy1-wy0,wx1-wx0).convert('RGBA')
    mid=vgrad((255,120,150),(255,200,120),(wy1-wy0)//2,wx1-wx0).convert('RGBA'); sky.alpha_composite(Image.eval(mid,lambda v:v).point(lambda v:v) if False else Image.new('RGBA',sky.size,(0,0,0,0)))
    bg.paste(sky,(wx0,wy0)); 
    skyline(bg,wy1-80,3,(34,24,56),(255,214,140),160,430,60,120); skyline(bg,wy1,5,(18,12,36),(255,226,150),240,560,70,150)
    bokeh(bg,28,[(255,200,120),(255,150,190),(160,200,255)],14,46,wy0+300,wy1-60,blur=9,op=110)
    d=ImageDraw.Draw(bg)
    for x in (wx0,wx0+(wx1-wx0)//3,wx0+2*(wx1-wx0)//3,wx1): d.rectangle((x-7,wy0-7,x+7,wy1+7),fill=(22,18,28))
    d.rectangle((wx0-7,wy0-7,wx1+7,wy0+7),fill=(22,18,28)); d.rectangle((wx0-7,wy1-7,wx1+7,wy1+7),fill=(22,18,28))
    # cuadros + repisa
    for (x,y,w,h,c) in ((70,300,200,280,(196,96,120)),(300,360,150,200,(240,200,110)),(70,640,380,24,(40,28,34))):
        d.rectangle((x-6,y-6,x+w+6,y+h+6),fill=(30,22,28)); d.rectangle((x,y,x+w,y+h),fill=c)
    d.ellipse((120,350,230,460),fill=(255,230,200)); d.polygon([(90,580),(170,430),(250,580)],fill=(120,60,90))
    # piso madera en perspectiva
    FY=1330; d.rectangle((0,FY,W,H),fill=(86,58,46))
    for i in range(-12,26):
        x=540+(i*120-540)*1.0; d.line((540+(x-540)*0.45,FY,540+(x-540)*1.9,H),fill=(60,40,32),width=3)
    for k in range(1,9):
        y=FY+(H-FY)*(k/9)**1.4; d.line((0,y,W,y),fill=(70,48,38),width=2)
    d.rectangle((0,FY-34,W,FY),fill=(60,48,56)); d.line((0,FY,W,FY),fill=(30,22,30),width=4)
    # reflejo de ventana en piso + alfombra
    fl=lay(W,H); fd=ImageDraw.Draw(fl); fd.polygon([(560,FY),(1040,FY),(1080,1760),(380,1760)],fill=(255,190,130,52)); bg.alpha_composite(fl.filter(ImageFilter.GaussianBlur(30)))
    d=ImageDraw.Draw(bg); d.ellipse((60,1560,1020,1860),fill=(120,70,90)); d.ellipse((120,1590,960,1830),fill=(142,86,108))
    # sofá izquierda al fondo, consola/TV, lámpara y planta
    sc=(76,52,70); d.rounded_rectangle((30,1000,520,1340),50,fill=sc); d.rounded_rectangle((0,1090,110,1350),40,fill=(62,42,58)); d.rounded_rectangle((420,1090,540,1350),40,fill=(62,42,58)); d.rounded_rectangle((70,1180,480,1330),34,fill=(92,64,84))
    d.rounded_rectangle((120,1050,220,1170),26,fill=(220,150,120)); d.rounded_rectangle((300,1060,400,1170),26,fill=(120,170,190))
    d.line((980,1340,980,780),fill=(28,22,30),width=9); d.ellipse((920,700,1040,820),fill=(255,214,150)); 
    d.polygon([(960,1340),(930,1160),(1010,1340)],fill=(34,96,70)); d.polygon([(1010,1340),(1050,1130),(1080,1340)],fill=(44,122,88)); d.rectangle((940,1300,1050,1340),fill=(90,60,50))
    lamp=lay(W,H); ImageDraw.Draw(lamp).ellipse((760,520,1200,980),fill=(255,190,120,110)); bg.alpha_composite(lamp.filter(ImageFilter.GaussianBlur(90)))
    return bg
def apt(t,dim=0,glow=0):
    bg=apt_static().copy(); L=lay(W,H); ld=ImageDraw.Draw(L)
    for i,x0 in enumerate((640,820,980)): ld.polygon([(x0,200),(x0-330,1500),(x0+60,1500)],fill=(255,200,140,22+int(6*math.sin(t+i))))
    bg.alpha_composite(L.filter(ImageFilter.GaussianBlur(30))); bg.alpha_composite(sparkle_layer(t,30,5,[(255,226,170)],8))
    return bg
# ---------- Personajes ----------
def prep_c(im,warm):
    im=rim(im,(255,200,130) if warm else (160,190,255),-3,0,4,1.1); im=rim(im,(255,140,190),3,0,4,0.8); im=tint_side(im,(255,170,110),0.16,True); return shade_dark(im,0.25,False)
@functools.lru_cache(maxsize=64)
def spr(k,f): return Image.open(f'../build/e1/spr/{k}_{f:05d}.png').convert('RGBA')
def place(base,k,f,x,sc,warm=True,dy=0):
    im=prep_c(spr(k,f),warm)
    if sc!=1: im=im.resize((int(im.width*sc),int(im.height*sc)),Image.LANCZOS)
    FLOOR=1880 if k!='g' else 1880; fr=(1566 if k!='g' else 1612)*sc
    base=base.convert('RGBA'); cast_shadow(base,im,int(x-350*sc-40*sc),int(FLOOR+dy),0.9,0.16,150,16); base.alpha_composite(im,(int(x-350*sc),int(FLOOR+dy-fr))); return base
# ---------- cámara ----------
CAMK=[(0,1,540,960,0),
(T_CLAQ,1.0,540,960,0),(T_CLAQ,1.0,540,980,1),(T_RUN_END,1.12,540,1000,0),
(T_RUN_END,1.12,380,1000,1),(ST('a1')+0.2,1.28,420,980,0),
(ST('a2')-0.05,1.42,300,900,1),(ST('a3')-0.05,1.4,560,900,1),(ST('a4')-0.05,1.42,300,900,1),(ST('a5')-0.05,1.4,560,900,1),(EN('a5')+0.05,1.1,420,990,1),(ST('d1')-0.05,1.45,560,900,1),(ST('d1')+0.9,1.05,540,990,0),(ST('s1')-0.05,1.45,700,930,1),(ST('s2')-0.05,1.45,560,920,1),(ST('s3')-0.05,1.45,300,900,1),(ST('s4')-0.05,1.45,700,930,1),(T_BUZZ,1.5,300,860,1),(T_INS,1.0,540,960,1),(ST('c1')-0.05,1.55,560,900,1),(ST('c2')-0.05,1.7,300,830,1),(EN('c2')+0.3,1.7,300,830,0),(ST('n2'),1.7,300,830,1),(CARD0,2.0,300,810,0),(200,2.0,300,810,0)]
def cam(t):
    ks=CAMK
    for i in range(len(ks)-1):
        a,b=ks[i],ks[i+1]
        if a[0]<=t<b[0]:
            if b[4]: return a[1:4]
            u=ease((t-a[0])/max(1e-6,b[0]-a[0])); return tuple(a[j]+(b[j]-a[j])*u for j in (1,2,3))
    return ks[-1][1:4]
GLT=[(0,0.25,0.5),(T_CLAQ-0.1,T_CLAQ+0.15,0.5),(T_RUN_END-0.05,T_RUN_END+0.2,0.45),(T_DOOR,T_DOOR+0.15,0.2),(T_BUZZ-0.05,T_BUZZ+0.2,0.5),(T_INS-0.05,T_INS+0.2,0.5),(CARD0-0.1,CARD0,0.4)]
def gl2(t):
    m=0
    for a,b,x in GLT:
        if a<=t<b: m=max(m,x*(1-0.5*(t-a)/(b-a)))
    return m
CHIPS={'K':('LAZY',(255,200,90)),'M':('MARI',(80,220,255)),'SU':('SUE',(255,140,200)),'N':('NARRADORA',(255,200,80))}
def chip2(base,t,who,L):
    nm,col=CHIPS[who]; d0=ImageDraw.Draw(base); F=ImageFont.truetype(FONT,42); w=int(d0.textlength(nm,font=F)+84); h=66
    k=min(ease((t-L['start'])/0.18),1-ease((t-(L['end']-0.12))/0.12))
    if k<=0: return
    C=lay(w+20,h+20); d=ImageDraw.Draw(C); d.rounded_rectangle((10,16,w+10,h+16),h//2,fill=(0,0,0,120)); d.rounded_rectangle((10,10,w+10,h+10),h//2,fill=col,outline=o_,width=7)
    d.ellipse((26,25,52,51),fill=(255,255,255),outline=o_,width=4); d.text((10+w//2+22,10+h//2),nm,font=F,fill=o_,anchor='mm'); put(base,C,540,1376-14*(1-k),0.85+0.15*k,k)
def speaker(t):
    for L in DATA['lines']:
        if L['start']-0.02<=t<=L['end']: return L['who'],L
    return None,None
# ---------- inserto del celular ----------
def phone_insert(t):
    bg=vgrad((14,10,26),(4,4,10)).convert('RGBA'); gl=lay(W,H); p=0.6+0.4*math.sin(t*14); ImageDraw.Draw(gl).ellipse((140,380,940,1480),fill=(74,108,240,int(120*p))); bg.alpha_composite(gl.filter(ImageFilter.GaussianBlur(110)))
    ph=lay(560,1060); d=ImageDraw.Draw(ph); d.rounded_rectangle((10,10,550,1050),70,fill=(18,18,26),outline=(70,70,90),width=8); d.rounded_rectangle((34,34,526,1026),52,fill=(30,36,70))
    d.ellipse((190,210,370,390),fill=(120,150,255),outline=(255,255,255),width=6); d.text((280,300),'W',font=ImageFont.truetype(FONT,130),fill=(255,255,255),anchor='mm')
    d.text((280,470),'Will',font=ImageFont.truetype(FONT,110),fill=(255,255,255),anchor='mm'); d.text((280,560),'llamada entrante…',font=ImageFont.truetype(FONT,42),fill=(200,210,255),anchor='mm')
    d.ellipse((100,820,240,960),fill=(240,70,80)); d.ellipse((320,820,460,960),fill=(60,220,130))
    d.line((140,860,200,920),fill=(255,255,255),width=12); d.line((200,860,140,920),fill=(255,255,255),width=12)
    jit=int(6*math.sin(t*90)); ph=ph.rotate(-8+2*math.sin(t*50),resample=Image.BICUBIC,expand=True); bg.alpha_composite(ph,(260+jit,330))
    rg=lay(W,H); rd=ImageDraw.Draw(rg)
    for i in range(3):
        u=((t*1.4+i/3)%1); R=300+u*340; rd.ellipse((540-R,880-R,540+R,880+R),outline=(130,170,255,int(170*(1-u))),width=6)
    bg.alpha_composite(rg); return bg.convert('RGB')
_w={w[0].strip(',.'):w[1] for w in BY['n3']['words']}; _ws=BY['n3']['words']
def _wt(k): return [w[1] for w in _ws if w[0].strip(',.')==k][0]-CARD0
VL.TON=dict(q=[0.1,0.4,0.7],A=_wt('A'),B=_wt('B'),c=[_wt('Comenta'),_wt('comparte'),_wt('sígueme')])
def vote_final(t): return VL.vote2(t-CARD0,2,VL.Q,VL.A_,VL.B_,VL.CT,0.0)[0]
OVER2=OVER
def frame(f):
    t=f/FPS; z=cx=cy=None
    if t<T_CLAQ: base=claq(t).convert('RGBA')
    elif t<T_RUN_END:
        base=runway(t); u=(t-T_CLAQ)/(T_RUN_END-T_CLAQ); sc=0.6+0.2*ease(u); bob=math.sin(t*7.5)*9*sc; sway=math.sin(t*3.75)*22*sc
        base=place(base,'g',f,540+sway,sc,True,dy=bob+ (1-ease(u))*-60)
    elif t>=CARD0+0.3: base=Image.new('RGBA',(W,H),(0,0,0,255))
    elif T_INS-0.0>t>=T_BUZZ: base=phone_insert(t).convert('RGBA')
    else:
        dark=0
        if t>=ST('c2'): dark=min(0.5,(t-ST('c2'))/3.0)
        base=apt(t)
        xs={'l':200,'m':535,'s':865}; scl=0.78; k_in=ease((t-T_RUN_END)/1.1)
        xl=-260+(200+260)*k_in if t<T_RUN_END+1.2 else 200
        base=place(base,'l',f,xl,scl,True,dy=(math.sin(t*9)*8*(1-k_in) if t<T_RUN_END+1.2 else 0)); base=place(base,'m',f,xs['m'],scl,True)
        if t>=T_SUE-0.2:
            u=ease((t-T_SUE)/1.3); xs_=1350+(xs['s']-1350)*u; base=place(base,'s',f,xs_,scl,True,dy=(math.sin(t*9)*7*(1-u)))
        if dark>0:
            a=np.asarray(base.convert('RGB')).astype(np.float32); pl=0.55+0.25*math.sin(t*9) if t>=T_BUZZ else 0; a*=np.array([1-dark*0.7,1-dark*0.7,1-dark*0.3]); base=Image.fromarray(np.clip(a,0,255).astype(np.uint8)).convert('RGBA')
            if t>=ST('c1')-0.3:
                g=lay(W,H); ImageDraw.Draw(g).ellipse((70,700,620,1250),fill=(80,120,255,int(70*pl))); base.alpha_composite(g.filter(ImageFilter.GaussianBlur(80)))
    base=Image.alpha_composite(base.convert('RGBA'),OVER).convert('RGB')
    if t<T_CLAQ or T_BUZZ<=t<T_INS: z,cx,cy=1.0,540,960
    else: z,cx,cy=cam(t)
    if t>=CARD0-0.01: z,cx,cy=1.0,540,960
    if T_CLAQ<=t<T_CLAQ+0.35:   # entrada: zoom-out suave desde la claqueta
        pass
    sh=0
    if T_BUZZ<=t<T_BUZZ+0.5: sh=8*(1 if int(t*60)%2 else -1)
    cy=max(cy,960/z); cx=min(max(cx,540/z),W-540/z); cy=min(cy,H-960/z)
    base=base.transform((W,H),Image.AFFINE,(1/z,0,cx-540/z+sh,0,1/z,cy-960/z+sh*0.6),Image.BICUBIC)
    ga=gl2(t)
    if ga>0.02: base=glitch(base,ga,f//3)
    if t>=T_CLAQ and t<CARD0:
        who,Ls=speaker(t)
        if who:
            b2=base.convert('RGBA'); chip2(b2,t,who,Ls); base=b2.convert('RGB')
    if t>=CARD0:
        u=ease((t-CARD0)/0.25); base=Image.blend(base,vote_final(t),u)
        if t<CARD0+0.25: base=Image.blend(base,Image.new('RGB',(W,H),(255,255,255)),0.5*(1-u))
    d=ImageDraw.Draw(base)
    c=words_at(t)
    if c and t<CARD0:
        txt=' '.join(w[0] for w in c); wd=d.textlength(txt,font=F_CAP); Fc=F_CAP
        while wd>940: Fc=ImageFont.truetype(FONT,int(Fc.size*940/wd)-1); wd=d.textlength(txt,font=Fc)
        x=540-wd/2
        for w in c:
            on=w[1]<=t<=w[2]+0.12; col=(255,224,90) if on else (255,255,255)
            d.text((x,1480),w[0],font=Fc,fill=col,anchor='ls',stroke_width=5,stroke_fill=(10,6,26)); x+=d.textlength(w[0]+' ',font=Fc)
    if t<0.5: base=Image.blend(Image.new('RGB',(W,H),(0,0,0)),base,ease(t/0.5))
    if t>TOT-0.4: base=Image.blend(base,Image.new('RGB',(W,H),(0,0,0)),min(1,(t-(TOT-0.4))/0.4))
    n=np.random.RandomState(f).normal(0,7,(H,W,1)); return np.clip(np.asarray(base).astype(np.float32)+n,0,255).astype(np.uint8)
if __name__=='__main__':
    a,b,out=int(ARGV[1]),int(ARGV[2]),ARGV[3]
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','60','-i','-','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    for f in range(a,b): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); p.wait(); print('ok',a,b)
