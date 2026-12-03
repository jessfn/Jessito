import json, subprocess, time, sys, os
S = 'build/dia22/sfx'; M = 'build/dia22/music'
SFX = [('station_amb', 'abandoned train station at night, cold wind through broken roof, slow water drips, distant metallic creaks, eerie low drone', 10),
 ('boutique_amb', 'quiet luxury boutique ambience, soft room tone, faint fabric rustle and soft footsteps on marble', 12),
 ('salon_amb', 'nail salon ambience, soft chatter far away, light electric buzz, gentle clinking of small bottles', 12),
 ('spa_amb', 'calm spa bathroom morning ambience, gentle water drip, soft birds outside, peaceful room tone', 12),
 ('nail_file', 'nail file rasping on a fingernail, short repeated strokes, close microphone', 3),
 ('polish_brush', 'nail polish brush stroking and bottle cap click, soft and close, satisfying', 3),
 ('uv_lamp', 'uv nail lamp switching on with a soft beep and electrical hum', 3),
 ('water_pour', 'water poured into a glass and a few sips, clean close sound', 3),
 ('cream_jar', 'opening a cosmetic cream jar and soft finger tapping on face, close, gentle', 3),
 ('spray_mist', 'facial mist spray bottle fine spray sound, two short pumps', 2),
 ('cleanser_foam', 'soft foaming face cleanser lather and gentle rinse with water splashes', 3),
 ('calendar_flip', 'paper calendar pages flipping quickly one after another, thirty fast page turns', 3),
 ('heartbeat_deep', 'slow deep ominous heartbeat bass thumps, two beats repeated, cinematic dread', 6),
 ('hard_cut', 'sudden sharp cinematic impact hit followed by absolute silence, abrupt cut', 1.5),
 ('door_chime', 'small shop door chime bell, soft elegant', 1.5),
 ('police_radio', 'distant police radio chatter with static and a far siren, short', 4)]
MUS = [('intro22', 'dark suspense instrumental, deep drones, slow heartbeat bass, abandoned train station at night, cinematic thriller, no vocals', 10000),
 ('love1', 'romantic gentle instrumental, soft piano and warm strings, hopeful new beginning, elegant boutique, cinematic love theme, no vocals', 20000),
 ('lovetense', 'romantic strings with a subtle undercurrent of tension, protective feeling, slow piano, cinematic, no vocals', 14000),
 ('mes2', 'playful romantic instrumental, light pizzicato strings and bright piano, happy girlfriends nail salon vibe, then a faint uneasy dissonant undertone, cinematic, no vocals', 20000),
 ('dustin22', 'uneasy suspicious instrumental, soft smiling melody with creeping dissonant strings and low heartbeat, cinematic, no vocals', 14000),
 ('mes3', 'luminous hopeful instrumental, bright piano arpeggios and warm strings, self care morning glow, with a hint of latent tension, cinematic, no vocals', 22000),
 ('anon22', 'tense dark suspense instrumental, tremolo strings, low heartbeat, ominous sting build, cliffhanger, cinematic thriller, no vocals', 16000),
 ('end22', 'rhythmic intrigue suspense instrumental pulse, mysterious synth plucks, moody playful tension loop, no vocals', 14000),
 ('outro22', 'dramatic dark cinematic trailer build, deep low drone and heartbeat with a rising crescendo ending in an abrupt cut, no vocals', 9000)]
which = sys.argv[1]
if which == 'sfx':
    for name, prompt, dur in SFX:
        if os.path.exists(f'{S}/{name}.mp3') and os.path.getsize(f'{S}/{name}.mp3') > 2000: print('cache', name); continue
        body = json.dumps({"text": prompt, "duration_seconds": dur, "prompt_influence": 0.6})
        for k in range(6):
            r = subprocess.run(["curl", "-sS", "-X", "POST", "https://api.elevenlabs.io/v1/sound-generation", "-H", "Content-Type: application/json", "-d", body, "-o", f"{S}/{name}.mp3", "-w", "%{http_code}"], capture_output=True, text=True)
            if r.stdout.strip() == '200': print('ok', name); break
            time.sleep(3 + 3 * k)
        else: print('FALLO', name, r.stdout)
else:
    for name, prompt, ms in MUS:
        if os.path.exists(f'{M}/{name}.mp3') and os.path.getsize(f'{M}/{name}.mp3') > 20000: print('cache', name); continue
        body = json.dumps({"prompt": prompt, "music_length_ms": ms})
        for k in range(6):
            r = subprocess.run(["curl", "-sS", "-X", "POST", "https://api.elevenlabs.io/v1/music", "-H", "Content-Type: application/json", "-d", body, "-o", f"{M}/{name}.mp3", "-w", "%{http_code}"], capture_output=True, text=True)
            print(name, r.stdout.strip())
            if r.stdout.strip() == '200': break
            time.sleep(5 + 5 * k)
