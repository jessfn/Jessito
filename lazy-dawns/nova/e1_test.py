import sys; TS=[float(x) for x in sys.argv[2:]]; ARGV=['x']; sys.argv=['x']
exec(open('comp_e1.py').read().split("if __name__")[0])
ims=[Image.fromarray(frame(int(t*60))).resize((405,720)) for t in TS]
S=Image.new('RGB',(405*len(ims)+10*(len(ims)-1),720)); 
for i,im in enumerate(ims): S.paste(im,(i*415,0))
S.save('/tmp/ts.png')
