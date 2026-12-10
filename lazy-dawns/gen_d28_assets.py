import json, subprocess, time, sys, os
S = 'build/dia28/sfx'; M = 'build/dia28/music'
SFX = [
 ('rain_roof', 'heavy rain falling on a rooftop at night, steady downpour with wind and distant rolling thunder, cinematic ambience', 12),
 ('thunder_crack', 'single huge close thunder crack with long rumbling tail, cinematic', 4),
 ('pocket_pat', 'hands frantically patting jacket pockets, cloth rustling, zipper, tense, close microphone', 3),
 ('fist_rail', 'fist slamming on a metal railing, dull metallic clang with reverb', 1.5),
 ('distant_fire', 'distant house fire crackling far away with faint sirens in the night wind, eerie', 10),
 ('paper_burn', 'paper slowly burning with soft crackle and small flame hiss, close microphone', 4),
 ('ruins_dawn', 'burnt house ruins at gray dawn, soft cold wind, creaking charred wood, ash settling, distant birds far away, desolate', 14),
 ('debris_dig', 'shovel scraping and moving charred wood and debris, crunching ash, close', 4),
 ('flashlight_click', 'flashlight switch click on, short', 1),
 ('paper_rustle', 'delicate old paper being picked up and rustled, brittle burnt paper, close microphone', 2.5),
 ('desk_slide', 'photograph in plastic evidence bag sliding on a wooden desk, short, close', 1.5),
 ('marker_circle', 'felt marker squeaking drawing a circle on glossy paper, close microphone', 1.6),
 ('marker_scribble', 'felt marker squeaking scribbling a big X on paper, two fast strokes, close', 1.6),
 ('office_amb', 'police station office at night, fluorescent hum, distant keyboard typing, muffled phone ringing, low murmur', 14),
 ('chair_creak', 'old office chair creaking as someone leans back, short', 2),
 ('gasp_soft', 'woman soft shaky intake of breath fearful, close microphone', 2),
 ('patrol_rain', 'police patrol car driving slowly on wet street at night in rain, tires hissing on water, wipers, distant siren chirp', 8),
 ('poster_tear', 'paper poster flapping and tearing off a wall in the wind and rain', 3),
 ('page_swipe', 'quick paper page flipping and slap, short, cinematic transition', 1),
 ('phone_ring', 'smartphone ringing and vibrating on a wooden table in a quiet dark room, three rings, tense', 6),
 ('phone_pick', 'phone picked up and answered click, short soft', 1),
 ('hotel_amb', 'dark empty hotel room at night, low electrical hum of a flickering neon sign, dripping water, faint pipes, eerie, horror ambience', 14),
 ('bulb_swing', 'old hanging light bulb on a wire swaying and creaking with faint electrical buzz', 8),
 ('rope_creak', 'tight rope straining and creaking against a wooden chair, struggling', 4),
 ('hoarse_breath', 'exhausted man breathing hoarsely with trembling whimper and dry cough, scared, close microphone', 7),
 ('swat_steps', 'several police boots running quickly down a hotel corridor, urgent', 4),
 ('tape_rip', 'duct tape ripping off, short', 1.5),
 ('chair_scrape', 'wooden chair scraping and rattling on floor as someone struggles, short', 2),
 ('reverse_swell', 'reverse cymbal swell building into a sudden stop, cinematic trailer', 3),
 ('heart_stop', 'heartbeat thumping then abruptly stopping into silence with deep low thud, cinematic', 4),
 ('whisper_hiss', 'ghostly whispering wind hiss, ominous, short', 4),
 ('radio_static', 'police radio static squelch and breaking chatter, short', 3),
 ('camera_flash', 'old camera flash pop and shutter click', 1.5),
 ('light_buzz', 'fluorescent tube flickering buzz and hum, short', 3),
 ('lens_whoosh', 'cinematic fast whoosh swish transition, medium, modern film', 1.2),
 ('stinger_hit', 'short dark cinematic stinger hit with sub thud, violins screech', 2),
 ('car_door', 'car door slam and engine starting in rain', 3),
]
MUS = [
 ('intro28', 'dark suspense instrumental for a rainy rooftop at night, low sub drone, distant bell tolling, creeping tense strings, ominous trailer opening, no vocals', 9000),
 ('dawn28', 'bleak mournful cinematic score, sparse slow piano and low cello, desolate gray dawn over burnt ruins, loss and grief with creeping unease, no vocals', 20000),
 ('photo28', 'tense minimalist suspense, slow ticking, deep heartbeat pulse, rising high tremolo strings, a mysterious discovery, building dread, modern thriller, no vocals', 12000),
 ('station28', 'investigative noir thriller underscore, low cello ostinato, subtle pulsing synth bass, soft ticking percussion, tense and mysterious, police detective, modern, no vocals', 30000),
 ('search28', 'driving urgent time-lapse montage music, pulsing strings staccato, tight percussion, rising tension, manhunt search, modern thriller, no vocals', 8000),
 ('will28', 'tender worried piano with a low dark drone, protective love and fear, rain night, bittersweet cinematic, no vocals', 11000),
 ('phone28', 'building dread, ticking clock, low pulsing bass, rising tremolo strings and metallic riser, sudden cliffhanger tension, modern thriller, no vocals', 15000),
 ('hotel28', 'horror suspense drone, discordant strings, deep heartbeat, scraping metallic textures, dark claustrophobic hotel room, trailer, no vocals', 16000),
 ('end28', 'driving mysterious cliffhanger pulse, pulsing synth bass, ticking, tense plucks and strings, intriguing modern thriller loop, no vocals', 14000),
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
