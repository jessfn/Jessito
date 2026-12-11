import json, subprocess, time, sys, os
S = 'build/dia30/sfx'; M = 'build/dia30/music'
SFX = [
 ('applause', 'big audience applauding enthusiastically in a large hall, cheering and whistles, fashion show, cinematic', 12),
 ('crowd_chant', 'large stadium crowd cheering and chanting excitedly, rhythmic stomping and clapping, euphoric', 12),
 ('confetti_pop', 'confetti cannon pop with sparkling shimmer, celebration', 2),
 ('cam_flashes', 'many camera shutters clicking rapidly with flashes, paparazzi at a red carpet', 6),
 ('school_bell', 'school bell ringing in a hallway, short', 3),
 ('kids_play', 'children playing and laughing in a school playground, distant, warm daytime ambience', 14),
 ('kids_laugh', 'group of children laughing and mocking in a classroom, loud', 4),
 ('pencils_drop', 'many wooden pencils falling and scattering on a floor', 2.5),
 ('kitchen_amb', 'home kitchen ambience, pan sizzling softly and gentle stirring, warm', 14),
 ('car_crash_far', 'car tires skidding on wet road then a muffled distant crash, rain, no screams, cinematic', 4),
 ('ambulance', 'ambulance siren approaching through heavy rain, distant, cinematic', 10),
 ('umbrella_rain', 'rain falling on many umbrellas at a quiet funeral, soft, somber ambience', 14),
 ('mask_fall', 'hollow plastic mask falling and clattering on wet concrete with slow echo, rain, cinematic', 4),
 ('gavel', 'wooden judge gavel strike in a courtroom with echo', 2),
 ('hospital_beep', 'hospital monitor beeping calmly with soft ambience', 12),
 ('jail_phone', 'prison visiting room ambience with muffled voices and a buzzer', 10),
 ('kid_sob', 'young child crying softly in a quiet room, emotional, close microphone', 5),
 ('paper_tear2', 'small piece of paper being torn slowly', 2),
 ('marker_x', 'felt marker drawing a thick X on a photo paper', 2),
 ('swell_up', 'epic cinematic riser with drums and rising synth swell building over four seconds then cutting to silence', 4),
 ('drop_hit', 'massive electronic bass drop impact with sub boom and crash cymbal, epic', 3),
 ('rewind_vhs', 'VHS tape fast rewind whirring with tracking noise and tape hiss, lo-fi', 4),
 ('wind_chimes_soft', 'soft magical shimmer chimes sparkle swell, warm', 3),
]
MUS = [
 ('m_roofA', 'tense rooftop suspense film score in heavy rain: low strings, ominous pulsing sub, sparse piano, building dread, no vocals', 40000),
 ('m_title', 'dark suspense opening, low sub drone and slow heartbeat pulse, camera-recording tension, cinematic trailer, no vocals', 8000),
 ('m_child', 'tender nostalgic film score: gentle music box melody with soft piano and warm strings, innocent childhood, sweet and a little sad, slow, gradually swelling with hope, no vocals', 70000),
 ('m_class', 'emotional cinematic cue: hopeful warm strings and piano, nervous heartbeat, builds anticipation, then a sudden drop to heartbreak, no vocals', 30000),
 ('m_dread', 'dread film score: low trembling strings, rain, ominous pulse, tension building to an abrupt stop, no vocals', 18000),
 ('m_cello', 'lonely sad film score: solo cello and muted piano, rain ambience, grief and loneliness, slow, fragile, slowly building melancholy, no vocals', 42000),
 ('m_tragic', 'tragic cinematic strings and piano, emotional apology scene, aching violin melody, trembling, slowly swelling and fading, heartbreaking, no vocals', 100000),
 ('m_invest', 'quiet investigative suspense underscore, low pulsing synth, sparse piano notes, tape-flicker textures, serious and sad, no vocals', 76000),
 ('m_jail', 'sad slow piano with soft strings, melancholy farewell, hopeful undertone, very emotional, no vocals', 30000),
 ('m_hope', 'hopeful warm film score: gentle strings and piano slowly lifting, healing and forgiveness, a new beginning, sunrise feeling, building to light triumph, no vocals', 94000),
 ('m_epic1', 'modern epic fashion runway electro-swing house track, 120 BPM, driving four on the floor kick, French accordion flavor, then trap hi-hats and 808 bass for New York, cinematic risers, no vocals', 9000),
 ('m_epic2', 'modern epic runway track 120 BPM: Japanese synthwave arpeggios and J-pop energy, then Arabic scale electronic with darbuka drums and strings for Dubai, big drops, no vocals', 9000),
 ('m_epic3', 'modern epic runway track 120 BPM: Brazilian funk carioca electro beat with samba percussion for Rio, then Italian elegant strings with house bass for Milan, euphoric, no vocals', 9000),
 ('m_epic4', 'modern epic runway track 120 BPM: UK garage shuffle beat with deep bass for London, then triumphant Hollywood brass and big drums for Los Angeles, cinematic, no vocals', 9000),
 ('m_epic5', 'modern epic runway track 120 BPM: icy cinematic synths with sleigh bells for winter, then tropical house with steel drums for the beach, joyful, no vocals', 9000),
 ('m_gala', 'huge triumphant finale: full orchestra with epic electronic drums and soaring choir-like pads, emotional, victorious, 120 BPM, builds to a massive climax, then a gentle resolving end, no vocals', 36000),
 ('m_end', 'dark ambient cliffhanger outro: low evolving drone, tape rewind textures, mysterious pulse, then abrupt hit, no vocals', 14000),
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
            print(name, r.stdout.strip(), flush=True)
            if r.stdout.strip() == '200': break
            time.sleep(5 + 5 * k)
