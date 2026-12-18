import sys; sys.argv=['x']
src=open('comp_e1.py').read().split("if __name__")[0].replace("chip2(b2,t,who,Ls); ","pass; ").replace("if c and t<CARD0:","if False:")
exec(src)
Image.fromarray(frame(int(44*60))).save('../build/subs/base.png')
