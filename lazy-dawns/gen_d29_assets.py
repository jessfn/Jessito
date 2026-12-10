import json, subprocess, time, sys, os
S = 'build/dia29/sfx'; M = 'build/dia29/music'
SFX = [
 ('gas_hiss', 'pressurized gas hissing out of a wall vent, steady eerie hiss with faint rattle, cinematic thriller, close microphone', 8),
 ('body_thud', 'heavy body falling and thudding onto a carpet floor, short, cinematic', 1.5),
 ('wind_roof', 'strong wind howling across a high rooftop with distant city hum and metal rattling, stormy night', 14),
 ('rain_heavy', 'extremely heavy storm rain hammering on concrete rooftop with puddle splashes and wind gusts, cinematic ambience', 14),
 ('thunder_big', 'huge close thunderclap with deep long rumble, storm directly overhead, cinematic', 5),
 ('sob_woman', 'two women crying and sobbing together softly, emotional, trembling breaths, close microphone', 8),
 ('sob_single', 'young woman sobbing and trying to breathe, emotional, close microphone', 6),
 ('stairs_steps', 'person walking up concrete stairwell stairs carefully, echoing footsteps, tense', 6),
 ('stairs_heavy', 'heavy footsteps climbing metal stairs while carrying a weight, echo, tense', 6),
 ('knife_sheath', 'knife blade slowly drawn from a sheath, metallic scrape, tense cinematic, close microphone', 2),
 ('rope_strain', 'thick rope tightly stretched and straining with creaking fibers, wind in background', 6),
 ('door_crash', 'heavy metal rooftop door being kicked open with huge bang, echo, cinematic', 2.5),
 ('police_shout_amb', 'several police officers boots running and radio chatter bursting onto a rooftop, urgent, cinematic', 5),
 ('glitch_noise', 'digital glitch and static noise burst with signal loss and tape distortion then abrupt silence, cinematic', 3),
 ('vhs_rewind', 'old VHS tape rewinding squeal and tracking noise, short, lo-fi', 2.5),
 ('cam_beep', 'security camera recording beep and tape hiss, short', 2),
 ('heartbeat_slow', 'slow deep heartbeat thumping in empty silence, very close, dramatic, cinematic', 8),
 ('silence_tone', 'high pitched ringing tinnitus fading, shock after explosion, cinematic', 4),
 ('building_amb', 'quiet apartment building hallway at night, distant elevator hum, faint TV muffled, low electrical buzz', 14),
 ('radio_chat', 'police radio walkie talkie short crackly chatter and beep', 3),
 ('whoosh_slow', 'slow cinematic whoosh pass-by, deep, trailer', 2.5),
 ('breath_scared', 'woman holding her breath and shaky exhale, fearful, close microphone', 3),
 ('phone_buzz2', 'smartphone vibration buzzing quickly twice on a wall, then silence', 2),
]
MUS = [
 ('intro29', 'dark suspense instrumental, low sub drone, slow pulsing beat, distant tolling bell, creeping strings, ominous trailer opening, rain, no vocals', 9000),
 ('hall29', 'tense modern thriller underscore, pulsing synth bass, soft tight percussion beats, urgent low strings ostinato, police briefing, ticking, building suspense, no vocals', 36000),
 ('gas29', 'creeping dread horror suspense, slow detuned drones, ominous heartbeat pulse, low piano notes, hissing textures, rising tremolo strings, drugged dizzy feeling, no vocals', 24000),
 ('roofA29', 'intense cinematic thriller, pounding war-drum pulse and heartbeat beats, low brass drones, tense staccato strings, storm night rooftop interrogation, dark and relentless, trailer style, no vocals', 52000),
 ('memory29', 'muted nostalgic memory, warbling tape-wobble piano with low drone, distant reversed pads, eerie and fragile, sepia flashback, security camera atmosphere, no vocals', 24000),
 ('roofB29', 'escalating suspense, driving percussive beats and rising ostinato strings, anxious ticking, brass hits, climax approaching, modern action thriller, no vocals', 40000),
 ('sad29', 'devastating emotional score, solo cello and slow piano, trembling strings, tragedy and farewell, tears, cinematic sadness, no vocals', 28000),
 ('climax29', 'extreme tension climax, rising riser with heartbeat and strings screech building to a sudden drop into total silence, cinematic trailer, no vocals', 16000),
 ('end29', 'mysterious cliffhanger outro, pulsing synth bass, heartbeat, ticking, dark ambient glitchy textures that break up, intriguing modern thriller, no vocals', 14000),
]
which = sys.argv[1]
if which == 'sfx':
    for name, prompt, dur in SFX:
        p = f'{S}/{name}.mp3'
        if os.path.exists(p) and os.path.getsize(p) > 2000: print('cache', name); continue
        body = json.dumps({"text": prompt, "duration_seconds": dur, "prompt_influence": 0.6})
        for k in range(6):
            r = subprocess.run(["curl", "-sS", "-X", "POST", "https://api.elevenlabs.io/v1/sound-generation", "-H", "Content-Type: application/json", "-d", body, "-o", p, "-w", "%{http_code}"], capture_output=True, text=True)
            if r.stdout.strip() == '200': print('ok', name); break
            time.sleep(3 + 3 * k)
        else: print('FALLO', name, r.stdout)
else:
    for name, prompt, ms in MUS:
        p = f'{M}/{name}.mp3'
        if os.path.exists(p) and os.path.getsize(p) > 20000: print('cache', name); continue
        body = json.dumps({"prompt": prompt, "music_length_ms": ms})
        for k in range(6):
            r = subprocess.run(["curl", "-sS", "-X", "POST", "https://api.elevenlabs.io/v1/music", "-H", "Content-Type: application/json", "-d", body, "-o", p, "-w", "%{http_code}"], capture_output=True, text=True)
            print(name, r.stdout.strip())
            if r.stdout.strip() == '200': break
            time.sleep(5 + 5 * k)
