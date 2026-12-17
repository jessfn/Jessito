import sys; ARGV=['x']; sys.argv=['x']
exec(open('comp_e1.py').read().split("if __name__")[0])
bg=runway(8.4); bg=place(bg,'g',700,540,0.95,True)
bg=bg.convert('RGBA'); bg=Image.alpha_composite(bg,OVER)
L=lg(520); bg.alpha_composite(L,(540-L.width//2,1290))
d=ImageDraw.Draw(bg)
F=fitfont(d,'TEMPORADA 2',600,52); d.text((540,1610),'TEMPORADA 2',font=F,fill=(255,255,255),anchor='mm',stroke_width=6,stroke_fill=o_)
F=fitfont(d,'DÍA 1',800,170); d.text((540,1790),'DÍA 1',font=F,fill=(255,225,77),anchor='mm',stroke_width=12,stroke_fill=o_)
bg.convert('RGB').save('Portada_E1.png')
