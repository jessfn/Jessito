import math, random
from PIL import Image, ImageDraw, ImageFilter
W,H=2400,1500
bg=Image.new('RGB',(W,H),(8,10,40)); d=ImageDraw.Draw(bg)
for y in range(H):
    t=y/H; d.line([(0,y),(W,y)],fill=(int(8+40*t),int(10+18*t),int(40+50*t)))
random.seed(7)
for i in range(120):
    x,y=random.randint(0,W),random.randint(0,int(H*.55)); r=random.choice([1,1,2,3]); d.ellipse([x-r,y-r,x+r,y+r],fill=(255,255,230))
# skyline
sk=Image.new('RGBA',(W,H),(0,0,0,0)); s=ImageDraw.Draw(sk); x=0
while x<W:
    w=random.randint(90,190); h=random.randint(260,620); s.rectangle([x,1180-h,x+w,1300],fill=(14,14,38,255))
    for wy in range(1180-h+20,1280,34):
        for wx in range(x+12,x+w-16,28):
            if random.random()<.45: s.rectangle([wx,wy,wx+12,wy+16],fill=(255,222,120,255))
    x+=w+random.randint(0,14)
bg.paste(sk,(0,0),sk)
# fireworks
fw=Image.new('RGBA',(W,H),(0,0,0,0)); f=ImageDraw.Draw(fw)
for (cx,cy,c) in [(330,230,(176,108,255)),(820,150,(255,220,60)),(1250,260,(80,230,120)),(1700,160,(90,170,255)),(2100,260,(255,70,90)),(1020,420,(255,255,255))]:
    for k in range(34):
        a=2*math.pi*k/34
        for j in range(8):
            r=60+j*14; f.ellipse([cx+math.cos(a)*r-4+j*0.3,cy+math.sin(a)*r-4,cx+math.cos(a)*r+4,cy+math.sin(a)*r+4],fill=c+(max(60,255-j*26),))
fw=fw.filter(ImageFilter.GaussianBlur(1.2)); bg.paste(fw,(0,0),fw)
# terraza
d=ImageDraw.Draw(bg); d.rectangle([0,1290,W,H],fill=(28,24,54)); d.rectangle([0,1290,W,1302],fill=(240,192,64))
for i in range(0,W,80): d.line([(i,1302),(i,1500)],fill=(38,34,70),width=2)
bg.save('../build/nye/_bg.png')
