import sys; ARGV=['x']; sys.argv=['x']
exec(open('comp_e1.py').read().split("if __name__")[0])
bg=runway(8.4); bg=place(bg,'g',700,540,0.95,True)
bg=bg.convert('RGBA'); ImageDraw.Draw(bg).rectangle((124,134,956,556),fill=(18,10,40)); bg=Image.alpha_composite(bg,OVER)
bg.alpha_composite(lg(700),(190,200))
d=ImageDraw.Draw(bg)
for txt,y,sz,col in (('TEMPORADA 2',1560,84,(255,255,255)),('EUPHORIA',1670,150,(200,140,255))):
    F=fitfont(d,txt,900,sz); d.text((540,y),txt,font=F,fill=col,anchor='mm',stroke_width=10,stroke_fill=o_)
d.rounded_rectangle((300,1760,780,1850),45,fill=(255,225,77),outline=o_,width=8); d.text((540,1806),'DÍA 1',font=ImageFont.truetype(FONT,70),fill=o_,anchor='mm')
bg.convert('RGB').save('Portada_E1.png')
