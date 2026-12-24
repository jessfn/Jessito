from PIL import Image,ImageDraw,ImageFilter
import random,math
W,H=2400,1500; random.seed(3)
bg=Image.new('RGB',(W,H)); d=ImageDraw.Draw(bg)
for y in range(H):
    k=y/H; d.line([0,y,W,y],fill=(int(18+30*k),int(14+12*k),int(52+40*k)))
bg=bg.convert('RGBA'); d=ImageDraw.Draw(bg); cx=W//2
for i,(w,y0) in enumerate([(1500,150),(1250,420),(980,700)]):
    d.polygon([(cx,y0-150),(cx-w//2,y0+330),(cx+w//2,y0+330)],fill=(14,92+i*8,56,255),outline=(6,50,30,255))
d.rectangle([cx-70,1000,cx+70,1180],fill=(90,52,28,255))
for _ in range(90):
    y=random.randint(200,1000); half=(y-60)*0.62; x=cx+random.randint(-int(half),int(half)); r=random.randint(10,18)
    d.ellipse([x-r,y-r,x+r,y+r],fill=random.choice([(230,40,60,255),(240,200,70,255),(80,180,255,255),(255,120,200,255)]))
for _ in range(120):
    y=random.randint(160,1050); half=(y-100)*0.6; x=cx+random.randint(-int(half),int(half)); g=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(g).ellipse([x-14,y-14,x+14,y+14],fill=(255,230,140,200)); bg.alpha_composite(g.filter(ImageFilter.GaussianBlur(8)))
pts=[]
for i in range(10):
    a=-math.pi/2+i*math.pi/5; rr=95 if i%2==0 else 43; pts.append((cx+math.cos(a)*rr,70+math.sin(a)*rr))
d=ImageDraw.Draw(bg); d.polygon(pts,fill=(255,226,100,255),outline=(255,255,255,255))
g=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(g).ellipse([cx-160,-30,cx+160,190],fill=(255,230,120,140)); bg.alpha_composite(g.filter(ImageFilter.GaussianBlur(50)))
d=ImageDraw.Draw(bg); d.ellipse([-400,1230,W+400,1900],fill=(236,240,255,255))
names=['lazy','mari','sue','hanna','noni','dustin','will']; xs=[230+i*323 for i in range(7)]; sc=0.62
for x,k in zip(xs,names):
    im=Image.open(f'../build/xmas/{k}.png').convert('RGBA'); im=im.resize((int(im.width*sc),int(im.height*sc)),Image.LANCZOS)
    sh=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(sh).ellipse([x-150,1352,x+150,1392],fill=(0,0,0,70)); bg.alpha_composite(sh.filter(ImageFilter.GaussianBlur(6)))
    bg.alpha_composite(im,(x-im.width//2,1370-int(im.height*0.965)))
sn=Image.new('RGBA',(W,H),(0,0,0,0)); sd=ImageDraw.Draw(sn)
for _ in range(220):
    x=random.randint(0,W);y=random.randint(0,H);r=random.randint(2,7); sd.ellipse([x-r,y-r,x+r,y+r],fill=(255,255,255,random.randint(120,230)))
bg.alpha_composite(sn); bg.convert('RGB').save('Reparto_Navidad.png')
Image.open('Reparto_Navidad.png').resize((1200,750)).save('/tmp/claude-0/s/915962965382/scratchpad/sheet.png')
