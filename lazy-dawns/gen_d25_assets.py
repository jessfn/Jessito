import json, subprocess, time, sys, os
S = 'build/dia25/sfx'; M = 'build/dia25/music'
SFX = [('lighter_flick', 'metal zippo lighter flick and flame ignition, close microphone, sharp click then soft whoosh of flame', 2),
 ('garage_amb', 'underground parking garage at night, low sub drone, distant dripping water, faint flickering fluorescent buzz, eerie reverb', 12),
 ('braam', 'massive cinematic trailer braam, huge low brass blast with sub bass impact, modern movie trailer hit', 4),
 ('sub_drop', 'deep cinematic sub bass drop, long rumbling low boom with reverb tail', 4),
 ('riser_long', 'tense cinematic riser, rising metallic synth and strings swell building to a peak, modern trailer riser', 6),
 ('impact_hit', 'hard cinematic impact hit with reverb and low thud, modern film stinger', 2.5),
 ('door_creak', 'slow creaking wooden door opening in a dark house, eerie, close', 3),
 ('creep_steps', 'slow careful quiet footsteps on wooden floor sneaking, tense', 4),
 ('fire_ignite', 'sudden whoomp of fire igniting, flames catching on fabric, crackle starting, cinematic', 3),
 ('fire_roar', 'large house fire roaring, intense crackling and wooden beams burning, loud flames, continuous', 12),
 ('fire_crackle', 'small fire crackling and popping softly, intimate close microphone', 8),
 ('smoke_alarm', 'smoke detector alarm beeping loudly, three rapid beeps repeating, piercing', 6),
 ('breath_weak', 'weak labored breathing and soft cough of a woman choking on smoke, close microphone, tense', 5),
 ('heartbeat_fast', 'fast pounding heartbeat thumps with low rumble, panic, cinematic', 8),
 ('door_kick', 'firefighter kicking open a door, heavy wood crash and splintering, impact', 2.5),
 ('fire_radio', 'firefighter radio chatter with static, urgent voice mumbling indistinct, walkie talkie squelch', 5),
 ('siren_amb', 'ambulance siren passing then idling in the street at night, wail and hum, distant', 10),
 ('explosion', 'huge explosion with deep boom, sub bass thump, debris and glass shattering, building explosion, cinematic', 6),
 ('debris_fall', 'burning debris and glass falling and crashing after an explosion, crackling fire, ringing ears', 6),
 ('collapse', 'wooden house beams collapsing in a fire, heavy crash, embers, smoke hiss', 4),
 ('night_amb', 'quiet suburban street at night, soft wind, distant crickets, very faint city hum, eerie calm', 12),
 ('airport_amb', 'airport terminal ambience, distant announcements murmur, rolling suitcases, jet taking off far away', 8),
 ('stamp_thud', 'rubber stamp hitting paper with a heavy thud, short and punchy', 1.2),
 ('glass_break', 'window glass shattering from heat, short, cinematic', 2),
 ('woosh_dark', 'dark cinematic whoosh transition with low rumble, fast', 1.5),
 ('hard_cut', 'sudden sharp cinematic impact hit followed by absolute silence, abrupt cut', 1.5)]
MUS = [('intro25', 'dark minimal suspense instrumental, deep sub drone, slow ticking clock, low tense strings, underground garage, modern thriller trailer opening, no vocals', 9000),
 ('hook25', 'modern hybrid trailer suspense, pulsing dark synth bass, ticking percussion, tense staccato strings, police investigation closing in, building, no vocals', 14000),
 ('look25', 'elegant glamorous yet unsettling instrumental, soft piano and sparkling strings with a dark undercurrent, fashion transformation, cinematic, no vocals', 18000),
 ('love25', 'tender romantic piano and warm strings with a creeping sense of dread underneath, bittersweet, cinematic, no vocals', 18000),
 ('night25', 'sparse eerie quiet instrumental, single piano notes, low drone, creeping tension, calm before the storm, modern cinematic horror, no vocals', 11000),
 ('tension25', 'rising dread, tremolo strings and deep pulsing bass, ominous heartbeat, building suspense into chaos, modern trailer, no vocals', 12000),
 ('fire25', 'intense hybrid orchestral trailer action music, pounding taiko drums, distorted brass hits, driving pulse, rising strings, fire and chaos, rescue, no vocals', 16000),
 ('after25', 'sad aftermath, mournful strings and sparse low piano, smoky silence, slowly rising unease, cinematic, no vocals', 9000),
 ('reveal25', 'massive dark trailer hit with sustained brass drone and low choir-like pads without words, ominous reveal of a villain, epic suspense, no vocals', 10000),
 ('end25', 'driving mysterious suspense pulse, pulsing synth bass, ticking, tense plucks, intriguing cliffhanger loop, modern thriller, no vocals', 14000)]
which = sys.argv[1]
if which == 'sfx':
    for name, prompt, dur in SFX:
        if os.path.exists(f'{S}/{name}.mp3') and os.path.getsize(f'{S}/{name}.mp3') > 2000 and name not in ('hard_cut',): print('cache', name); continue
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
