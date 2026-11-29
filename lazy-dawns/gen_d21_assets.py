import json, subprocess, time, sys, os
S = 'build/dia21/sfx'; M = 'build/dia21/music'
SFX = [('roof_amb', 'rooftop at night, distant city traffic hum, soft wind, faint sirens far away, low ominous drone', 10),
 ('many_notifs', 'smartphone receiving dozens of rapid notification pings and buzzes in a row, escalating', 5),
 ('counter_tick', 'digital counter ticking up rapidly, fast soft clicks, tense', 4),
 ('delete_beep', 'smartphone delete confirmation soft whoosh and low thud, final', 1.5),
 ('swipe_ui', 'phone screen swipe and tap ui sound, soft', 1),
 ('shop_bell', 'small shop door bell ring with door opening, warm', 2),
 ('tape_measure', 'retractable cloth tape measure being pulled out and snapping back, short', 2),
 ('scissors_cut', 'sharp fabric scissors cutting through thick velvet fabric, two long snips', 2.5),
 ('sewing_machine', 'electric sewing machine stitching fast and steady, workshop, then stops', 4),
 ('gold_clink', 'small gold buckle and chain clink, shiny, elegant', 1.5),
 ('sparkle_magic', 'magical transformation sparkle shimmer rising chime, glamorous', 3),
 ('camera_shutter', 'smartphone camera shutter click with flash sound', 1),
 ('like_pops', 'many social media like pop sounds, bubbly, quick succession', 3),
 ('alert_dark', 'dark alert warning sting, low synth hit with distorted notification tone', 2.5),
 ('door_open21', 'wooden door opening with a creak and footsteps stopping, tense', 2.5),
 ('taller_amb', 'quiet fashion workshop ambience, soft room tone, faint fabric rustle, ticking clock', 12)]
MUS = [('roof21', 'dark suspense instrumental for a night city rooftop, low drones, slow ominous cello, subtle ticking counter, cinematic thriller, no vocals', 10000),
 ('notif21', 'tense urgent suspense instrumental for a viral crisis, pulsing bass, ticking percussion, rising strings, modern thriller, no vocals', 18000),
 ('delete21', 'anxious suspense instrumental, shrinking tension, heartbeat bass pulse, cold piano notes, builds then pauses, cinematic, no vocals', 15000),
 ('taller21', 'elegant playful suspense instrumental, pizzicato strings, light percussion, stylish fashion workshop vibe with an undercurrent of tension, cinematic, no vocals', 16000),
 ('reveal21', 'glamorous transformation reveal instrumental, rising strings and harp glissando into a confident beautiful theme with a hint of suspense, cinematic, no vocals', 8000),
 ('anon21', 'tense dark suspense instrumental, tremolo strings, low heartbeat, ominous sting build, cliffhanger, cinematic thriller, no vocals', 18000),
 ('end21', 'rhythmic intrigue suspense instrumental pulse, mysterious synth plucks, moody playful tension loop, no vocals', 12000)]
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
