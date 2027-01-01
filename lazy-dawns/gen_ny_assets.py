import json, subprocess, os, time, sys
from concurrent.futures import ThreadPoolExecutor
M='build/ny/music'; S='build/ny/sfx'
MUS=[('ny_a','Upbeat elegant New Year party instrumental, sparkling piano, swing drums, light brass and strings, joyful glamorous celebration, no vocals',52000),
 ('ny_b','Countdown build-up instrumental, rising tension then bright triumphant release, pulsing strings, snare roll, cinematic, festive, no vocals',26000),
 ('ny_c','Warm emotional cinematic instrumental for New Year midnight, soft piano and strings, heartfelt hopeful, gentle uplifting, no vocals',44000),
 ('ny_rev','Lonely cold ambient night rooftop instrumental, low drone, distant soft piano notes, melancholic mysterious, no vocals',16000)]
SFX=[('fw_launch','fireworks rocket whistle launching into the sky',1.6),('fw_boom','big fireworks explosion crackle in the night sky',2.5),('crowd_cheer','crowd of friends cheering and clapping at a party',3.5),
 ('champagne_pop','champagne bottle cork pop and fizz',1.8),('glass_clink','two champagne glasses clinking toast',1.2),('clock_tick','loud clock ticking countdown tick tock',2.0),
 ('clock_chime','big clock tower bell chime midnight strike',4.0),('party_horn','party horn blower and confetti popper',1.5),('balloon_pop','balloon pop',0.8),('fw_crackle','fireworks crackling sparkle rain',3.0)]
def sfx(a):
    n,p,d=a; f=f'{S}/{n}.mp3'
    if os.path.exists(f) and os.path.getsize(f)>3000: return n,'cache'
    body=json.dumps({"text":p,"duration_seconds":d,"prompt_influence":0.5})
    for k in range(6):
        r=subprocess.run(["curl","-sS","-X","POST","https://api.elevenlabs.io/v1/sound-generation","-H","Content-Type: application/json","-d",body,"-o",f,"-w","%{http_code}"],capture_output=True,text=True)
        if r.stdout.strip()=='200': return n,'ok'
        time.sleep(4+4*k)
    return n,'FALLO '+r.stdout
def mus(a):
    n,p,ms=a; f=f'{M}/{n}.mp3'
    if os.path.exists(f) and os.path.getsize(f)>20000: return n,'cache'
    body=json.dumps({"prompt":p,"music_length_ms":ms})
    for k in range(6):
        r=subprocess.run(["curl","-sS","-X","POST","https://api.elevenlabs.io/v1/music","-H","Content-Type: application/json","-d",body,"-o",f,"-w","%{http_code}"],capture_output=True,text=True)
        if r.stdout.strip()=='200': return n,'ok'
        time.sleep(6+6*k)
    return n,'FALLO '+r.stdout
with ThreadPoolExecutor(2) as ex:
    for r in ex.map(mus,MUS): print(r,flush=True)
    for r in ex.map(sfx,SFX): print(r,flush=True)
