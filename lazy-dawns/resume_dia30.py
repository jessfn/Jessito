import subprocess, os, sys, concurrent.futures as cf
N=int(subprocess.check_output(['node','r30_main.mjs','info']).decode().split()[1]); CH=600; D='build/dia30/chunks'; os.makedirs(D,exist_ok=True)
def run(a,b,out): return subprocess.run(['node','r30_main.mjs',str(a),str(b),out],capture_output=True).returncode==0
def job(a):
    b=min(N,a+CH); out=f'{D}/c{a:06d}.mp4'
    if os.path.exists(out): return
    if run(a,b,out+'.tmp.mp4'): os.replace(out+'.tmp.mp4',out); return
    # aislar frames malos: subchunks de 30, luego de 1
    parts=[]
    for s in range(a,b,60):
        e=min(b,s+60); p=f'{D}/s{s:06d}.mp4'
        if run(s,e,p): parts.append(p); continue
        for k in range(s,e):
            q=f'{D}/f{k:06d}.mp4'
            if not run(k,k+1,q):
                prev=parts[-1] if parts else None; q=f'{D}/f{k-1:06d}.mp4'; 
                if not os.path.exists(q): run(k-1,k,q) or run(k+1,k+2,q)
            parts.append(q)
    open(f'{D}/l{a}.txt','w').write(''.join(f"file '{os.path.abspath(p)}'\n" for p in parts))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',f'{D}/l{a}.txt','-c','copy',out],check=True)
with cf.ThreadPoolExecutor(4) as ex: list(ex.map(job,range(0,N,CH)))
open('build/dia30/render_done.txt','w').write('ok')
