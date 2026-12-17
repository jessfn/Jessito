exec(open('logo_euph.py').read().split('# 1 morado')[0])
rgb0=a[...,:3].copy(); yy,xx=np.mgrid[0:H,0:W]
r,g_,b=rgb0[...,0],rgb0[...,1],rgb0[...,2]
yel=(r>190)&(g_>130)&(b<140)&(al>0.5)
dawns=yel&(yy>0.36*H)&~((xx>0.8*W)&(yy<0.46*H))&~((xx<0.21*W)&(yy<0.43*H))
# Dawns incluye su borde naranja/oscuro: dilata la máscara
dm=Image.fromarray((dawns*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)); dmk=(np.asarray(dm)>0)&(al>0.5)&(~((r>200)&(g_<120)&(b>120)))&(~(yel&~dawns))
dark=(lum<0.3)
def pal(l,stops): return ramp(np.clip(l,0,1),stops)
def build(style):
    out=rgb0.copy()
    lz=np.clip(lum*1.1,0,1)
    # Dawns morado epico
    L=np.clip((lum-0.35)/0.6,0,1)
    if style=='iri':
        ph=(xx/W*2.0+yy/H*1.2+L*0.6)%1; col=ramp(ph,[(0,(120,60,255)),(.3,(210,110,255)),(.55,(110,170,255)),(.8,(190,90,255)),(1,(120,60,255))])*(0.55+0.7*L[...,None])
    else: col=pal(L,[(0,(36,10,90)),(.35,(110,40,215)),(.75,(190,120,255)),(1,(250,235,255))])
    out=np.where(dmk[...,None],col,out)
    # contorno oscuro general -> morado profundo
    out=np.where(((lum<0.3)&(al>0.5))[...,None],np.array([60,22,125])*(0.5+lum[...,None]*2.2),out)
    gA=glitter(21,0.08,0.8)+glitter(22,0.02,1.6)*1.6
    gm=np.where(dmk,1.0,0.75)[...,None]
    out=out+gA[...,None]*np.where(dmk[...,None],np.array([240,215,255]),np.array([255,235,255]))*0.85*gm*(al[...,None]>0.5)
    return out
def epic(style,name,glow,rayc,flare):
    rgb=build(style); cv=finish(rgb,glow,'tmp.png',0)
    cw,ch=cv.size; big=Image.new('RGBA',(cw+400,ch+300),(0,0,0,0)); ox,oy=200,150
    # rayos de luz detras
    rays=Image.new('RGBA',big.size,(0,0,0,0)); rd=ImageDraw.Draw(rays); cx,cy=big.width//2,big.height//2+10
    for k in range(18):
        ang=k*math.pi*2/18+0.1; sp=0.05
        rd.polygon([(cx,cy),(cx+math.cos(ang-sp)*1400,cy+math.sin(ang-sp)*1400),(cx+math.cos(ang+sp)*1400,cy+math.sin(ang+sp)*1400)],fill=rayc+(46 if k%2 else 26,))
    rays=rays.filter(ImageFilter.GaussianBlur(10)); big.alpha_composite(rays)
    halo=Image.new('RGBA',big.size,(0,0,0,0)); ImageDraw.Draw(halo).ellipse((cx-640,cy-300,cx+640,cy+300),fill=glow+(70,)); big.alpha_composite(halo.filter(ImageFilter.GaussianBlur(90)))
    big.alpha_composite(cv,(ox,oy))
    # destellos epicos
    d=ImageDraw.Draw(big); r_=random.Random(5)
    def star(x,y,s,c):
        L=Image.new('RGBA',big.size,(0,0,0,0)); dd=ImageDraw.Draw(L)
        dd.polygon([(x,y-s),(x+s*.09,y-s*.09),(x+s,y),(x+s*.09,y+s*.09),(x,y+s),(x-s*.09,y+s*.09),(x-s,y),(x-s*.09,y-s*.09)],fill=c+(255,)); dd.ellipse((x-s*.18,y-s*.18,x+s*.18,y+s*.18),fill=(255,255,255,255))
        gl=L.filter(ImageFilter.GaussianBlur(s*0.12)); big.alpha_composite(gl); big.alpha_composite(L)
    for (x,y,s) in flare: star(ox+80+x*W/1000,oy+80+y*H/380,s,(255,255,255))
    for _ in range(30):
        x,y=r_.randint(0,big.width),r_.randint(0,big.height); s=r_.randint(6,16); star(x,y,s,(255,230,255))
    big.save(name); return big

rgb=build('pur'); cv=finish(rgb,(160,70,255),'tmp.png',0); cv=Image.open('tmp.png')
d=ImageDraw.Draw(cv)
r_=random.Random(5)
def star(im,x,y,s,c=(255,255,255)):
    L=Image.new('RGBA',im.size,(0,0,0,0)); dd=ImageDraw.Draw(L)
    dd.polygon([(x,y-s),(x+s*.09,y-s*.09),(x+s,y),(x+s*.09,y+s*.09),(x,y+s),(x-s*.09,y+s*.09),(x-s,y),(x-s*.09,y-s*.09)],fill=c+(255,)); dd.ellipse((x-s*.18,y-s*.18,x+s*.18,y+s*.18),fill=(255,255,255,255))
    im.alpha_composite(L.filter(ImageFilter.GaussianBlur(s*0.12))); im.alpha_composite(L)
for (x,y,s_) in ((150,120,70),(840,100,50),(480,230,46),(930,330,64)): star(cv,x+80,y+80,s_)
cv.save('../logo_lazydawns_euphoria.png'); cv.save('logo_final.png')
bg=Image.new('RGB',cv.size,(10,6,24)); bg.paste(cv,(0,0),cv); bg.save('/tmp/lf.png'); print(cv.size)
