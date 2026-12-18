import sys; ARGV=sys.argv[:]; sys.argv=['x']
exec(open('_e2_head.py').read())
LG=Image.open('../logo_lazydawns_euphoria.png').convert('RGBA')
o_=(10,6,26)
def wrap(d,txt,F,maxw):
    out=[];cur=''
    for w in txt.split():
        t=(cur+' '+w).strip()
        if d.textlength(t,font=F)<=maxw: cur=t
        else: out.append(cur); cur=w
    return out+[cur]
def optcard(w,h,letter,txt,col,icon,t):
    L=lay(w+40,h+40); d=ImageDraw.Draw(L)
    d.rounded_rectangle((20,32,w+20,h+32),44,fill=(0,0,0,120)); d.rounded_rectangle((20,20,w+20,h+20),44,fill=col,outline=o_,width=9)
    d.rounded_rectangle((52,34,w-12,74),20,fill=(255,255,255,70))
    r=min(w,h)*0.17; cx,cy=20+w/2,20+h*0.30
    d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=(255,255,255),outline=o_,width=7)
    d.text((cx,cy-4),letter,font=ImageFont.truetype(FONT,int(r*1.5)),fill=o_,anchor='mm')
    F=ImageFont.truetype(FONT,int(min(60,w*0.13)))
    ls=wrap(d,txt,F,w-90)
    while len(ls)>3 or any(d.textlength(x,font=F)>w-90 for x in ls): F=ImageFont.truetype(FONT,F.size-4); ls=wrap(d,txt,F,w-90)
    n0=len(ls); mw=w-90
    while mw>120 and len(wrap(d,txt,F,mw-12))==n0: mw-=12
    ls=wrap(d,txt,F,mw)
    y0=20+h*0.62
    for i,x in enumerate(ls): d.text((20+w/2,y0+i*(F.size+8)),x,font=F,fill=o_ if col[0]>200 and col[1]>200 else (255,255,255),anchor='mm',stroke_width=0)
    return L
TON=None
def vote2(t,layout,Q,A,B,ctas,t0=0.0):
    im=card_bg(t); u=t-t0; rects=[]
    items=[]  # (layer,t_on,tag,gap_before)
    bd=lay(760,70); d=ImageDraw.Draw(bd); d.rounded_rectangle((0,0,759,69),35,fill=(255,70,190),outline=o_,width=6); d.text((380,36),'TEMPORADA 2 · EUPHORIA · DÍA 2',font=fitfont(d,'TEMPORADA 2 · EUPHORIA · DÍA 2',700,38),fill=(255,255,255),anchor='mm'); items.append((bd,0.0,'insignia',0))
    sz=88 if layout==1 else 80
    for i,(txt,col) in enumerate(Q):
        L=lay(1000,sz+50); d=ImageDraw.Draw(L); F=fitfont(d,txt,900,sz); d.text((500,(sz+50)//2),txt,font=F,fill=col,anchor='mm',stroke_width=12,stroke_fill=o_); items.append((L,(TON['q'][i] if TON else 0.15+0.2*i),'q%d'%i,70 if i==0 else -6))
    if layout==1:
        items+= [(pill('A',A,(52,211,153),'yes',t),0.9,'A',80),(pill('B',B,(248,113,113),'no',t),1.3,'B',34)]
    elif layout==2:
        items.append((optcard(420,520,'A',A,(52,211,153),'yes',t),(TON['A'] if TON else 0.9),'rowA',80)); items.append((optcard(420,520,'B',B,(248,113,113),'no',t),(TON['B'] if TON else 1.3),'rowB',0))
    else:
        items+= [(pill('A',A,(52,211,153),'yes',t),0.9,'A',70)]
        v=lay(150,150); d=ImageDraw.Draw(v); d.ellipse((6,6,144,144),fill=(255,225,77),outline=o_,width=8); d.text((75,78),'VS',font=ImageFont.truetype(FONT,68),fill=o_,anchor='mm'); items+=[(v,1.1,'VS',10),(pill('B',B,(248,113,113),'no',t),1.3,'B',10)]
    for i,(lab,col,ic) in enumerate(ctas): items.append((cta(lab,col,ic,t),(TON['c'][i] if TON else 1.5+0.5*i),'cta%d'%i,70 if i==0 else 8))
    bbs=[it[0].getbbox() for it in items]; hs=[bb[3]-bb[1] for bb in bbs]; total=sum(h for h,it in zip(hs,items) if it[2]!='rowB')+sum(it[3] for it in items[1:])
    y=max(150,(150+1760-total)//2 if total<1500 else 150)
    ytop=0
    for (L,t_on,tag,g),bb,h in zip(items,bbs,hs):
        if tag=='rowB': y=ytop
        else: y+=g if tag!='insignia' else 0
        ytop=y
        cy=y+h/2; cxs=540-((bb[0]+bb[2])/2-L.width/2)+(-240 if tag=='rowA' else 240 if tag=='rowB' else 0)
        rects.append((cxs-(bb[2]-bb[0])/2,y,cxs+(bb[2]-bb[0])/2,y+h,tag))
        p=pop(u,t_on,0.35)
        if p>0: put(im,L,cxs,cy-((bb[1]+bb[3])/2-L.height/2),min(1.06,p),min(1,p))
        if tag!='rowA': y+=h
    return im.convert('RGB'),rects
def check(rects):
    bad=[]
    for i,a in enumerate(rects):
        if a[0]<60 or a[2]>1020 or a[1]<150 or a[3]>1780: bad.append(('fuera',a[4]))
        for b in rects[i+1:]:
            if a[0]<b[2] and b[0]<a[2] and a[1]<b[3] and b[1]<a[3]: bad.append((a[4],b[4]))
    return bad
Q=[('¿LAZY VA A',(255,255,255)),('LA CAFETERÍA O',(255,176,64)),('INVESTIGA?',(255,255,255))]
A_='ACEPTA IR A LA CAFETERÍA'; B_='INVESTIGA A LA MUJER'
CT=[('COMENTA A O B',(255,225,77),((255,150,40),'chat')),('COMPARTE ESTE VIDEO',(125,255,207),((31,208,160),'share')),('SÍGUEME PARA EL DÍA 3',(255,255,255),((255,77,141),'plus'))]
if __name__=='__main__':
    ims=[]
    for k in (1,2,3):
        im,rc=vote2(8.0,k,Q,A_,B_,CT); print(k,check(rc),int(rc[-1][3])); ims.append(im.resize((540,960)))
    S=Image.new('RGB',(540*3+40,960),(0,0,0))
    for i,im in enumerate(ims): S.paste(im,(i*560,0))
    S.save('votos_opciones.png')
