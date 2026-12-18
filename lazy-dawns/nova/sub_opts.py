from PIL import Image, ImageDraw, ImageFilter, ImageFont
FONT='/home/user/Jessito/assets/fonts/Anton-Regular.ttf'; F=lambda s: ImageFont.truetype(FONT,s)
base=Image.open('../build/subs/base.png').convert('RGBA'); W,H=base.size
def glass(im,box,r,tint,alpha,blur=22):
    m=Image.new('L',im.size,0); ImageDraw.Draw(m).rounded_rectangle(box,r,fill=255)
    bl=im.filter(ImageFilter.GaussianBlur(blur)); im.paste(bl,(0,0),m)
    t=Image.new('RGBA',im.size,tint+(alpha,)); tm=Image.composite(t,Image.new('RGBA',im.size,(0,0,0,0)),m); im.alpha_composite(tm); return m
def words(d,x,y,ws,hi,font,col,hcol,anchor_center=None,gap=14):
    wd=[d.textlength(w,font=font) for w in ws]; tot=sum(wd)+gap*(len(ws)-1); x0=anchor_center-tot/2 if anchor_center else x
    for i,w in enumerate(ws):
        d.text((x0,y),w,font=font,fill=hcol if i==hi else col,anchor='lm'); x0+=wd[i]+gap
def o1(im,name,ncol,ws,hi):
    box=(110,1370,970,1560); glass(im,box,44,(255,255,255),46)
    d=ImageDraw.Draw(im); d.rounded_rectangle(box,44,outline=(255,255,255,150),width=3)
    d.ellipse((150,1408,178,1436),fill=ncol); d.text((196,1422),name,font=F(36),fill=(255,255,255),anchor='lm')
    d.line((150,1458,930,1458),fill=(255,255,255,110),width=2)
    words(d,0,1512,ws,hi,F(56),(255,255,255),(255,226,100),anchor_center=540)
def o2(im,name,ncol,ws,hi):
    box=(100,1390,980,1560); g=Image.new('RGBA',im.size,(0,0,0,0)); gd=ImageDraw.Draw(g)
    gd.rounded_rectangle(box,34,outline=ncol+(255,),width=8); im.alpha_composite(g.filter(ImageFilter.GaussianBlur(10))); 
    glass(im,box,34,(14,8,34),170,14); d=ImageDraw.Draw(im); d.rounded_rectangle(box,34,outline=ncol+(255,),width=5)
    tab=(140,1330,140+int(d.textlength(name,font=F(40)))+70,1396); d.rounded_rectangle(tab,22,fill=ncol+(255,)); d.text(((tab[0]+tab[2])/2,1364),name,font=F(40),fill=(14,8,34),anchor='mm')
    words(d,0,1478,ws,hi,F(58),(255,255,255),(110,240,255),anchor_center=540)
def o3(im,name,ncol,ws,hi):
    d=ImageDraw.Draw(im); nw=int(d.textlength(name,font=F(38)))+110; nb=(540-nw//2,1370,540+nw//2,1444)
    glass(im,nb,37,(0,0,0),120,10); d=ImageDraw.Draw(im); d.ellipse((nb[0]+22,1392,nb[0]+22+30,1422),fill=ncol); d.text((nb[0]+68,1407),name,font=F(38),fill=(255,255,255),anchor='lm')
    box=(130,1462,950,1580); glass(im,box,30,(0,0,0),140,10); d=ImageDraw.Draw(im)
    f=F(54); gap=14; wd=[d.textlength(w,font=f) for w in ws]; x0=540-(sum(wd)+gap*(len(ws)-1))/2
    for i,w in enumerate(ws):
        if i==hi: d.rounded_rectangle((x0-8,1521-34,x0+wd[i]+8,1521+34),14,fill=ncol)
        d.text((x0,1521),w,font=f,fill=(255,255,255),anchor='lm'); x0+=wd[i]+gap
ws=['Hola,','chicas.','¡Qué','bonitas','están!']
out=[]
for fn in (o1,o2,o3):
    im=base.copy(); fn(im,'SUE',(255,90,200),ws,3); out.append(im.convert('RGB'))
S=Image.new('RGB',(W*3+80,H),(10,8,22))
for i,im in enumerate(out): S.paste(im,(i*(W+40),0)); im.save(f'../build/subs/opcion{i+1}.png')
S.resize((1620,960)).save('../build/subs/sheet.png')
