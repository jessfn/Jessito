import sys; ARGV=['x']; sys.argv=['x']
_src=open('comp_e1.py').read().split("if __name__")[0]
_src='\n'.join(l for l in _src.split('\n') if not any(k in l for k in ("d.rectangle((120,130,960,560)","d.line((120+i,130","'FASHION'","'WEEK'")))
exec(_src)
bg=runway(8.4); bg=place(bg,'g',700,540,0.95,True)
bg=bg.convert('RGBA'); bg=Image.alpha_composite(bg,OVER)
L=lg(340); bg.alpha_composite(L,(540-L.width//2,190))
ov=Image.new('RGBA',bg.size,(0,0,0,0)); od=ImageDraw.Draw(ov)
od.rounded_rectangle((250,1430,830,1680),44,fill=(16,8,36,215),outline=(255,225,77,255),width=5)
od.rounded_rectangle((350,1405,730,1465),30,fill=(255,60,170,255),outline=(255,255,255,255),width=4)
bg=Image.alpha_composite(bg,ov); d=ImageDraw.Draw(bg)
F=fitfont(d,'TEMPORADA 2',330,36); d.text((540,1435),'TEMPORADA 2',font=F,fill=(255,255,255),anchor='mm')
F=fitfont(d,'DÍA 1',480,150); d.text((540,1577),'DÍA 1',font=F,fill=(255,225,77),anchor='mm')
bg.convert('RGB').save('Portada_E1.png')
