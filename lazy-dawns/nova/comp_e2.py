exec(open('_e2_head.py').read()); import vote_layout2 as VL
exec(open('_e2_helpers.py').read())
import slate3d
BY={l['id']:l for l in DATA['lines']}; ST=lambda i:BY[i]['start']; EN=lambda i:BY[i]['end']
T_CQ=ST('c0')-0.1; T_PARTY=ST('n2'); CARD0=ST('n4')-0.25; T_SPILL=ST('p1')-0.12; TOT=DATA['total']-0.3
o_=(10,6,26)
# ---------- FIESTA ----------
@functools.lru_cache(None)
def party_static():
    random.seed(21); bg=vgrad((30,10,62),(7,4,22)).convert('RGBA'); d=ImageDraw.Draw(bg)
    for i,x in enumerate(range(60,1080,150)):
        c=(255,70,190) if i%2==0 else (90,230,255); g=lay(W,H); ImageDraw.Draw(g).line((x,120,x,1180),fill=c+(255,),width=10); bg.alpha_composite(g.filter(ImageFilter.GaussianBlur(14))); d.line((x,120,x,1180),fill=(255,255,255),width=4)
    FY=1330; d.rectangle((0,FY,W,H),fill=(14,8,30))
    for r in range(8):
        y0=FY+(H-FY)*(r/8)**1.3; y1=FY+(H-FY)*((r+1)/8)**1.3
        for c in range(-10,22):
            x0=540+(c*130-540)*(0.5+(y0-FY)/(H-FY)*1.4); x1=540+((c+1)*130-540)*(0.5+(y1-FY)/(H-FY)*1.4)
            col=((60,20,110) if (r+c)%2 else (20,60,120)); d.polygon([(540+(c*130-540)*(0.5+(y0-FY)/(H-FY)*1.4),y0),(540+((c+1)*130-540)*(0.5+(y0-FY)/(H-FY)*1.4),y0),(x1,y1),(540+(c*130-540)*(0.5+(y1-FY)/(H-FY)*1.4),y1)],fill=col)
    bg=bg.convert('RGBA'); d=ImageDraw.Draw(bg)
    for row,(y0,sh) in enumerate(((1090,(8,4,18)),(1170,(4,2,12)))):
        for i in range(24):
            x=i*48+random.randint(-10,10)+(24 if row else 0); r=random.randint(26,36); d.ellipse((x-r,y0-r,x+r,y0+r),fill=sh); d.rounded_rectangle((x-r-10,y0+r-8,x+r+10,y0+230),18,fill=sh)
            if random.random()<0.3: d.line((x+r-8,y0,x+r+30,y0-120),fill=sh,width=22)
    d.ellipse((470,40,610,180),fill=(210,210,230)); d.line((540,0,540,40),fill=(200,200,220),width=4)
    return bg
def party(t):
    bg=party_static().copy(); beat=0.508; ph=(t%beat)/beat; pul=math.exp(-ph*3)
    L=lay(W,H); ld=ImageDraw.Draw(L)
    cols=[(255,60,180),(70,220,255),(255,220,90),(160,90,255)]
    for i in range(6):
        x0=100+i*180; ang=math.sin(t*1.3+i*1.1)*0.35; ld.polygon([(x0,170),(x0-150+ang*1100,1500),(x0+150+ang*1100,1500)],fill=cols[i%4]+(34+int(26*pul),))
    bg.alpha_composite(L.filter(ImageFilter.GaussianBlur(26)))
    sp=lay(W,H); sd=ImageDraw.Draw(sp)
    for i in range(46):
        a=t*0.9+i*0.7; x=540+math.cos(a)*(340+(i%5)*120); y=500+math.sin(a*0.7+i)*430+i*5; R=5+(i%4)*3; sd.ellipse((x-R,y-R,x+R,y+R),fill=cols[i%4]+(150,))
    bg.alpha_composite(sp.filter(ImageFilter.GaussianBlur(2)))
    bokeh(bg,20,[(255,80,190),(80,230,255),(255,220,120)],14,48,200,1500,blur=8,op=100)
    fl=lay(W,H); ImageDraw.Draw(fl).rectangle((0,0,W,H),fill=cols[int(t/beat)%4]+(int(28*pul),)); bg.alpha_composite(fl)
    bg.alpha_composite(sparkle_layer(t,50,7,[(255,230,170),(255,255,255)],22)); return bg
# ---------- subtitulos opcion 2 (neon) ----------
WHO={'K':('LAZY',(255,200,90)),'M':('MARI',(80,220,255)),'SU':('SUE',(255,110,200)),'NO':('NONI',(130,160,255)),'W':('WILL',(120,255,170)),'N':('NARRADORA',(255,200,80))}
FN=ImageFont.truetype(FONT,28); FS=ImageFont.truetype(FONT,44)
def subbox(base,t,L):
    nm,col=WHO[L['who']]; ch=words_at(t)
    if not ch: return base
    k=min(ease((t-L['start'])/0.2),1) if t<L['start']+0.3 else 1
    k=max(k,0.0); 
    if t>L['end']: k=max(0,1-(t-L['end'])/0.25)
    if k<=0: return base
    d0=ImageDraw.Draw(base); txt=' '.join(w[0] for w in ch); F=FS
    while d0.textlength(txt,font=F)>700: F=ImageFont.truetype(FONT,F.size-3)
    bw=int(d0.textlength(txt,font=F))+80; box=(540-bw//2,1500,540+bw//2,1608); yo=int((1-k)*26)
    box=(box[0],box[1]+yo,box[2],box[3]+yo)
    m=Image.new('L',base.size,0); ImageDraw.Draw(m).rounded_rectangle(box,26,fill=int(255*k))
    bl=base.filter(ImageFilter.GaussianBlur(14)); base.paste(bl,(0,0),m)
    g=lay(W,H); ImageDraw.Draw(g).rounded_rectangle(box,26,outline=col+(int(255*k),),width=6); base.alpha_composite(g.filter(ImageFilter.GaussianBlur(8)))
    tm=Image.composite(Image.new('RGBA',base.size,(14,8,34,int(175*k))),Image.new('RGBA',base.size,(0,0,0,0)),m); base.alpha_composite(tm)
    d=ImageDraw.Draw(base); d.rounded_rectangle(box,26,outline=col+(int(255*k),),width=4)
    tw=int(d.textlength(nm,font=FN))+48; tab=(box[0]+28,box[1]-44,box[0]+28+tw,box[1]+3); d.rounded_rectangle(tab,16,fill=col+(int(255*k),)); d.text(((tab[0]+tab[2])/2,tab[1]+24),nm,font=FN,fill=(14,8,34),anchor='mm')
    x=540-d0.textlength(txt,font=F)/2; sp=d.textlength(' ',font=F)
    for w in ch:
        on=w[1]-0.03<=t<=w[2]+0.1; d.text((x,(box[1]+box[3])/2+4),w[0],font=F,fill=(110,240,255) if on else (255,255,255),anchor='lm'); x+=d.textlength(w[0]+' ',font=F)
    return base
def speaker(t):
    for L in DATA['lines']:
        if L['start']-0.02<=t<=L['end']+0.25: return L
    return None
# ---------- camara ----------
S2=lambda i,o=-0.05:ST(i)+o
CAMK=[(0,1,540,960,0),(T_CQ,1,540,960,0),(T_CQ,1.3,420,940,1),(S2('c1'),1.42,560,900,1),(S2('w2'),1.5,300,920,1),(S2('c2'),1.45,300,900,1),(S2('w3'),1.5,330,920,1),(S2('s1'),1.45,720,920,1),(EN('s1')+0.1,1.15,540,960,1),
(T_PARTY,1.0,540,960,1),(T_PARTY+1.2,1.1,540,980,0),(S2('p1',-0.6),1.4,760,950,0),(S2('p1',0.0),1.55,820,930,1),(S2('p2'),1.5,260,920,1),(S2('p3'),1.55,820,930,1),(S2('p4'),1.5,600,920,1),(S2('p5'),1.4,520,920,1),(S2('p6'),1.5,820,930,1),(S2('p7'),1.75,260,880,1),(S2('n3'),1.25,700,900,0),(EN('n3')+0.3,1.3,700,900,0),(CARD0,1.0,540,960,1)]
def cam(t):
    ks=CAMK
    for i in range(len(ks)-1):
        a,b=ks[i],ks[i+1]
        if a[0]<=t<b[0]:
            if b[4]: return a[1:4]
            u=ease((t-a[0])/max(1e-6,b[0]-a[0])); return tuple(a[j]+(b[j]-a[j])*u for j in (1,2,3))
    return ks[-1][1:4]
GLT=[(0,0.2,0.4),(T_CQ-0.05,T_CQ+0.2,0.5),(T_PARTY-0.05,T_PARTY+0.25,0.6),(ST('w3')+0.1,ST('w3')+0.3,0.4),(T_SPILL,T_SPILL+0.12,0.3),(ST('n3')-0.05,ST('n3')+0.15,0.5),(CARD0-0.1,CARD0,0.5)]
def gl2(t):
    m=0
    for a,b,x in GLT:
        if a<=t<b: m=max(m,x*(1-0.5*(t-a)/(b-a)))
    return m
def silhouette(im,a):
    arr=np.array(im).astype(np.float32); al=arr[...,3]*a; yy=np.linspace(0,1,arr.shape[0])[:,None]
    arr[...,0]=170-60*yy; arr[...,1]=10; arr[...,2]=35; arr[...,3]=al; return Image.fromarray(arr.astype(np.uint8))
def splash(base,t):
    u=t-T_SPILL
    if not (0<=u<0.7): return base
    L=lay(W,H); d=ImageDraw.Draw(L); r_=random.Random(5)
    for i in range(34):
        a=r_.uniform(-2.6,-0.5); v=r_.uniform(250,700); x=XP['l']+120+math.cos(a)*v*u; y=1250+math.sin(a)*v*u+700*u*u; R=r_.uniform(5,13)*(1-u*0.6)
        d.ellipse((x-R,y-R,x+R,y+R),fill=(255,120,170,int(230*(1-u/0.7))))
    base=base.convert('RGBA'); base.alpha_composite(L); return base
XA={'l':200,'m':535,'s':865}; XP={'l':130,'m':365,'s':600,'n':835}; SA=0.78; SP_=0.66
def frame(f):
    t=f/FPS
    if t<T_CQ: _s=slate3d.frame(t,2,'La llamada').resize((W,H),Image.LANCZOS).convert('RGBA'); base=Image.new('RGBA',(W,H),(0,0,0,255)); base.paste(_s,(0,-70)); z,cx,cy=1.0,540,960
    elif t>=CARD0+0.3: base=Image.new('RGBA',(W,H),(0,0,0,255)); z,cx,cy=1.0,540,960
    else:
        if t<T_PARTY:
            base=apt(t); dark=0
            for k in ('l','m','s'): base=place(base,k,f,XA[k],SA,True)
        else:
            base=party(t); xs=dict(XP); u=ease((t-(ST('p1')-1.3))/1.2); xs['n']=1450+(XP['n']-1450)*u
            if t>=ST('p5')-0.3 and t<ST('n3')+0.6:
                aW=min(1,(t-(ST('p5')-0.3))/0.6)*(1-max(0,(t-ST('n3'))/0.6))
                w_=silhouette(spr('m',f),aW).resize((int(700*0.44),int(1760*0.44)),Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
                gl=lay(W,H); ImageDraw.Draw(gl).ellipse((860,1000,1180,1500),fill=(255,20,60,int(70*aW))); base.alpha_composite(gl.filter(ImageFilter.GaussianBlur(60)))
                base.alpha_composite(w_,(int(1010-w_.width/2),int(1510-w_.height)))
            for k in ('l','m','s','n'):
                if k=='n' and t<ST('p1')-1.4: continue
                base=place(base,k,f,xs[k],SP_,False)
            base=splash(base,t)
        base=Image.alpha_composite(base.convert('RGBA'),OVER)
        z,cx,cy=cam(t)
    if t>=CARD0-0.01: z,cx,cy=1.0,540,960
    cy=max(cy,960/z); cx=min(max(cx,540/z),W-540/z); cy=min(cy,H-960/z)
    if z!=1.0 or cx!=540 or cy!=960: base=base.convert('RGB').transform((W,H),Image.AFFINE,(1/z,0,cx-540/z,0,1/z,cy-960/z),Image.BICUBIC).convert('RGBA')
    ga=gl2(t)
    if ga>0.02: base=glitch(base.convert('RGB'),ga,f//3).convert('RGBA')
    if t<CARD0:
        L=speaker(t)
        if L: base=subbox(base.convert('RGBA'),t,L)
        if ST('c0')-0.4<=t<ST('s1'):
            b=lay(W,H); d=ImageDraw.Draw(b); F=ImageFont.truetype(FONT,34); d.rounded_rectangle((330,250,750,318),34,fill=(14,8,34,190),outline=(120,255,170,255),width=5); d.ellipse((352,270,380,298),fill=(120,255,170)); d.text((545,284),'WILL · EN LLAMADA',font=F,fill=(255,255,255),anchor='mm'); base=base.convert('RGBA'); base.alpha_composite(b)
    if t>=CARD0:
        u=ease((t-CARD0)/0.25); base=Image.blend(base.convert('RGB'),VL.vote2(t-CARD0,2,VL.Q,VL.A_,VL.B_,VL.CT,0.0)[0],u).convert('RGBA')
        if t<CARD0+0.25: base=Image.blend(base.convert('RGB'),Image.new('RGB',(W,H),(255,255,255)),0.5*(1-u)).convert('RGBA')
    base=base.convert('RGB')
    if t<0.3: base=Image.blend(Image.new('RGB',(W,H),(0,0,0)),base,ease(t/0.3))
    if t>TOT-0.4: base=Image.blend(base,Image.new('RGB',(W,H),(0,0,0)),min(1,(t-(TOT-0.4))/0.4))
    n=np.random.RandomState(f).normal(0,7,(H,W,1)); return np.clip(np.asarray(base).astype(np.float32)+n,0,255).astype(np.uint8)
_w={w[0].strip(',.'):w[1] for w in BY['n4']['words']}; _ws=BY['n4']['words']
def _wt(k): return [w[1] for w in _ws if w[0].strip(',.')==k][0]-CARD0
VL.TON=dict(q=[0.1,0.4,0.7],A=_wt('A'),B=_wt('B'),c=[_wt('Comenta'),_wt('comparte'),_wt('sígueme')])
if __name__=='__main__':
    a,b,out=int(ARGV[1]),int(ARGV[2]),ARGV[3]
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','60','-i','-','-c:v','libx264','-preset','fast','-crf','16','-pix_fmt','yuv420p',out],stdin=subprocess.PIPE)
    for f in range(a,b): p.stdin.write(frame(f).tobytes())
    p.stdin.close(); p.wait(); print('ok',a,b)
