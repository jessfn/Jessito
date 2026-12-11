import json,subprocess,time,os
ex=json.load(open('/tmp/claude-0/s/915962965382/scratchpad/extra.json'))
for n,(p,d) in ex.items():
    out=f'build/dia30/sfx/{n}.mp3'
    if os.path.exists(out) and os.path.getsize(out)>2000: continue
    body=json.dumps({"text":p,"duration_seconds":d,"prompt_influence":0.6})
    for k in range(6):
        r=subprocess.run(["curl","-sS","-X","POST","https://api.elevenlabs.io/v1/sound-generation","-H","Content-Type: application/json","-d",body,"-o",out,"-w","%{http_code}"],capture_output=True,text=True)
        if r.stdout.strip()=='200': print('ok',n,flush=True);break
        time.sleep(3+3*k)
    else: print('FALLO',n)
