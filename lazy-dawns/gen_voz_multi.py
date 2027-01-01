# Genera la voz de un episodio con varias voces (narrador + personajes). Uso: python3 gen_voz_multi.py script.json carpeta
import json, subprocess, base64, sys, time, os
script, out = sys.argv[1], sys.argv[2]
VOICES = {'L': 'cgSgspJ2msm6clMCkdW9', 'SIL': '',
          'N': 'cgSgspJ2msm6clMCkdW9',   # Narrador: Jessica (FIJA, no cambiar)
          'M': 'FGY2WhTYpPnrIDTdsKH5',   # Mari: Laura
          'D': 'nPczCjzI2devNBz1zQrb',   # Dr. Mendoza: Brian (voz grave)
          'V': 'pFZP5JQG7iQjIQuC4Bku',   # Vero (estilista): Lily
          'E': 'TX3LPaxmHKxFdv7VOQHJ',   # Memo (ayudante): Liam
          'T': 'onwK4e9ZLuTAKqWW03F9',   # Dante (estilista): Daniel
          'B': 'hpp4J3VqNfWAUOO0d1Us',   # Karla (cejista): Bella
          'S': 'Xb7hH8MSUJpSbSDYk0k2',   # Dra. Valentina: Alice
          'K': 'EXAVITQu4vr4xnSDxMaL',
          'C': 'IKne3meq5aSn9XLyUdCD',   # Coach Tadeo: Charlie (natural, relajado)
          'W': 'XrExE9yKIg1WjnnlVkGX',
          'R': '21m00Tcm4TlvDq8ikWAM',   # Dra. Renata (dermatologa): Rachel
          'I': 'MF3mGyEYCl7XYWbV9V6O',
          'G': 'XB0fDUnXU5powFXDhCwa',
          'Z': '9BWtsMINqrJLrRacOk9x',   # Zoe (estilista de neon): Aria
          'Y': 'bIHbv24MWmeRgasZH58o',
          'Q': 'JBFqnCBsd6RMkjVDRZzb',   # Dr. Montes: George
          'H': 'SOYHLrjzK2X1ezoPC6cr',   # Don Chuy (conserje): Harry
          'F': 'jsCqWAovK2LkecY7zXl4',   # Bruna (lash artist): Freya
          'X': 'iP95p4xoKVk53GoZ742B',   # Dustin: Chris (joven moderno)
          'J': 'AZnzlk1XvdvUeBnXmlld',   # Yaz (manicurista): Domi
          'P': 'SAz9YHcvj6GT2YYXdXww',   # Detective (nueva): River
          'A': 'pqHfZKP75CvOlQylNhV4',   # Papa de Lazy (nuevo): Bill
          'O': 'cjVigY5qzO86Huf0OWal',   # Oficial de policia (nuevo): Eric
          'E2': 'ThT5KcBeYPX3keUQqHPh', 'R2': 'Xb7hH8MSUJpSbSDYk0k2', 'DM': 'XrExE9yKIg1WjnnlVkGX', 'WN': 'TX3LPaxmHKxFdv7VOQHJ', 'NI': 'pFZP5JQG7iQjIQuC4Bku',
          'J2': 'CwhRBWXzGAHq8TQ4Fs17', 'PS': 'N2lVS1w4EtoT3dr4eOWO', 'G2': 'MF3mGyEYCl7XYWbV9V6O',
          'U': 'piTKgcLEGmPE4e6mEKli', 'SU': '22VndfJPBU7AZORAZZTT', 'NO': 'AMBVcbDUrtlxvHXHb36e', 'HA': 'uJRya9QW0tEsF3aRjqJR', 'SA': 'Gqe8GJJLg3haJkTwYj2L', 'MA': 'AqTsqzKuY71B3KFBr39g'}  # Nuria: Nicole  # Kai (colorista): Will   # Greta (modista): Charlotte  # Isa (esteticista): Elli  # Mei (recepcion): Matilda (calida)   # Nina (maquilladora): Sarah
_v=dict(stability=0.35, similarity_boost=0.8, style=0.45, use_speaker_boost=True)
VS = {k: _v for k in ['NO','SU','L', 'SIL', 'E2','R2','DM','WN','NI','J2','PS','G2']}
VS.update({'MA': dict(stability=0.45, similarity_boost=0.8, style=0.5, use_speaker_boost=True), 'SA': dict(stability=0.4, similarity_boost=0.8, style=0.6, use_speaker_boost=True), 'HA': dict(stability=0.55, similarity_boost=0.8, style=0.3, use_speaker_boost=True),
      'O': dict(stability=0.4, similarity_boost=0.75, style=0.35, use_speaker_boost=True),
      'P': dict(stability=0.5, similarity_boost=0.75, style=0.2, use_speaker_boost=True),
      'A': dict(stability=0.5, similarity_boost=0.75, style=0.2, use_speaker_boost=True),
      'N': dict(stability=0.5, similarity_boost=0.75, style=0.0, use_speaker_boost=True),
      'M': dict(stability=0.4, similarity_boost=0.75, style=0.3, use_speaker_boost=True),
      'D': dict(stability=0.55, similarity_boost=0.75, style=0.15, use_speaker_boost=True),
      'V': dict(stability=0.4, similarity_boost=0.75, style=0.35, use_speaker_boost=True),
      'E': dict(stability=0.35, similarity_boost=0.75, style=0.4, use_speaker_boost=True),
      'T': dict(stability=0.45, similarity_boost=0.75, style=0.3, use_speaker_boost=True),
      'B': dict(stability=0.4, similarity_boost=0.75, style=0.35, use_speaker_boost=True),
      'S': dict(stability=0.55, similarity_boost=0.75, style=0.15, use_speaker_boost=True),
      'K': dict(stability=0.4, similarity_boost=0.75, style=0.4, use_speaker_boost=True),
      'C': dict(stability=0.42, similarity_boost=0.8, style=0.22, use_speaker_boost=True),
      'R': dict(stability=0.5, similarity_boost=0.8, style=0.2, use_speaker_boost=True),
      'I': dict(stability=0.38, similarity_boost=0.8, style=0.4, use_speaker_boost=True),
      'G': dict(stability=0.45, similarity_boost=0.8, style=0.3, use_speaker_boost=True),
      'Z': dict(stability=0.4, similarity_boost=0.8, style=0.4, use_speaker_boost=True),
      'Y': dict(stability=0.38, similarity_boost=0.8, style=0.35, use_speaker_boost=True),
      'Q': dict(stability=0.5, similarity_boost=0.8, style=0.25, use_speaker_boost=True),
      'U': dict(stability=0.42, similarity_boost=0.8, style=0.35, use_speaker_boost=True),
      'H': dict(stability=0.4, similarity_boost=0.8, style=0.4, use_speaker_boost=True),
      'F': dict(stability=0.4, similarity_boost=0.8, style=0.4, use_speaker_boost=True),
      'X': dict(stability=0.35, similarity_boost=0.8, style=0.4, use_speaker_boost=True),
      'J': dict(stability=0.4, similarity_boost=0.8, style=0.4, use_speaker_boost=True),
      'W': dict(stability=0.45, similarity_boost=0.8, style=0.2, use_speaker_boost=True)})
lines = json.load(open(script)); os.makedirs(out + '/lines', exist_ok=True)
EMO = {  # emociones: ajustes de voz (el tono se escucha en cada linea)
 'grito':   dict(stability=0.15, style=1.0),
 'feliz':   dict(stability=0.25, style=0.85),
 'suspenso':dict(stability=0.4, style=0.6),
 'triste':  dict(stability=0.3, style=0.8),
 'enojo':   dict(stability=0.2, style=0.85),
 'miedo':   dict(stability=0.25, style=0.8),
 'susurro': dict(stability=0.5, style=0.5),
 'calmo':   dict(stability=0.55, style=0.3),
}
DEF_TEMPO = os.environ.get('TEMPO', '1')
for L in lines:
    os.environ['TEMPO'] = str(L['tempo']) if 'tempo' in L else DEF_TEMPO
    if L['who'] == 'SIL': L['words'] = []; L['dur'] = L['sil']; continue
    cache = f"{out}/lines/{L['id']}.json"
    if os.path.exists(cache) and os.path.exists(f"{out}/lines/{L['id']}.mp3"):
        c = json.load(open(cache))
        if c['text'] == L['text'] and c['who'] == L['who'] and c.get('vs') == L.get('vs') and c.get('emo') == L.get('emo'):
            TP = float(os.environ.get('TEMPO', '1')); ct = c.get('tempo', 1.0)
            if abs(TP - ct) > 1e-6:
                r_ = TP / ct; src = f"{out}/lines/{L['id']}.mp3"
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-filter:a', f'atempo={r_}', src + '.t.mp3'], check=True); os.replace(src + '.t.mp3', src)
                c['words'] = [[w_, s_ / r_, e_ / r_] for w_, s_, e_ in c['words']]; c['dur'] = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]).decode()); c['tempo'] = TP
                json.dump(c, open(cache, 'w'), ensure_ascii=False); print(L['id'], 'tempo', r_)
            L['words'] = c['words']; L['dur'] = c['dur']; print(L['id'], 'cache'); continue
    body = json.dumps({"text": L['text'], "model_id": "eleven_v4", "language_code": "es", "voice_settings": {**VS[L['who']], **EMO.get(L.get('emo'), {}), **L.get('vs', {})}})
    for k in range(6):
        r = subprocess.run(["curl", "-sS", "-X", "POST", f"https://api.elevenlabs.io/v1/text-to-speech/{VOICES[L['who']]}/with-timestamps", "-H", "Content-Type: application/json", "-d", body], capture_output=True, text=True)
        try: d = json.loads(r.stdout)
        except Exception: d = {}
        if 'audio_base64' in d: break
        time.sleep(3 + 2 * k)
    else: print('FALLO', L['id'], r.stdout[:200]); sys.exit(1)
    open(f"{out}/lines/{L['id']}.mp3", 'wb').write(base64.b64decode(d['audio_base64']))
    a = d['alignment']; words = []; cur = ''; s = e = None
    inb = False
    for c, x, y in zip(a['characters'], a['character_start_times_seconds'], a['character_end_times_seconds']):
        if c == '[': inb = True; continue
        if c == ']': inb = False; continue
        if inb: continue
        if c in ' \n':
            if cur: words.append([cur, s, e]); cur = ''
        else:
            if not cur: s = x
            cur += c; e = y
    if cur: words.append([cur, s, e])
    TEMPO = float(os.environ.get('TEMPO', '1'))
    if TEMPO != 1:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f"{out}/lines/{L['id']}.mp3", '-filter:a', f'atempo={TEMPO}', f"{out}/lines/{L['id']}_t.mp3"], check=True); os.replace(f"{out}/lines/{L['id']}_t.mp3", f"{out}/lines/{L['id']}.mp3")
        words = [[w_, s_ / TEMPO, e_ / TEMPO] for w_, s_, e_ in words]
    L['words'] = words
    L['dur'] = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f"{out}/lines/{L['id']}.mp3"]).decode())
    json.dump({'vs': L.get('vs'), 'emo': L.get('emo'), 'text': L['text'], 'who': L['who'], 'words': L['words'], 'dur': L['dur'], 'tempo': TEMPO}, open(cache, 'w'), ensure_ascii=False)
    print(L['id'], L['who'], round(L['dur'], 2))
t = 0.0
byid = {}
for L in lines:
    if 'with' in L:
        ts = byid[L['with']]['start'] + L.get('off', 0)
        L['start'] = round(ts, 3); L['end'] = round(ts + L['dur'], 3); byid[L['id']] = L
        L['words'] = [[w, round(L['start'] + s_, 3), round(L['start'] + e_, 3)] for w, s_, e_ in L['words']]
        continue
    if 'from' in L:
        ts = byid[L['from']]['end'] + L['off']
        L['start'] = round(ts, 3); L['end'] = round(ts + L['dur'], 3); byid[L['id']] = L
        L['words'] = [[w, round(L['start'] + s_, 3), round(L['start'] + e_, 3)] for w, s_, e_ in L['words']]
        continue
    t += L.get('pad', 0.3); L['start'] = round(t, 3); L['end'] = round(t + L['dur'], 3); t = L['end']; byid[L['id']] = L
    L['words'] = [[w, round(L['start'] + s, 3), round(L['start'] + e, 3)] for w, s, e in L['words']]
total = round(max([t] + [x['end'] for x in lines if 'end' in x]) + 1.0, 2)
json.dump({'lines': lines, 'total': total}, open(out + '/lines.json', 'w'), ensure_ascii=False)
# voces mezcladas (cada linea normalizada y colocada en su momento)
inp = []; fc = []; labs = []; i = -1
for L in lines:
    if L['who'] == 'SIL': continue
    i += 1
    inp += ['-i', f"{out}/lines/{L['id']}.mp3"]; ms = int(L['start'] * 1000)
    gain = {'N': 1.0, 'M': 1.0, 'D': 1.1, 'V': 1.05, 'E': 1.0, 'S': 1.05, 'K': 1.05, 'B': 1.05, 'T': 1.05, 'C': 1.05, 'W': 1.05, 'R': 1.05, 'I': 1.05, 'G': 1.05, 'Z': 1.05, 'Y': 1.05, 'Q': 1.05, 'U': 1.05, 'X': 1.05, 'J': 1.05, 'F': 1.05, 'H': 1.05, 'P': 1.05, 'A': 1.05, 'O': 1.05}.get(L['who'], 1.05)
    fx = (',' + L['fx']) if L.get('fx') else ''
    fc.append(f"[{i}:a]loudnorm=I=-17:TP=-1.5:LRA=7,aresample=44100{fx},pan=stereo|c0=c0|c1=c0,volume={gain},adelay={ms}|{ms}[v{i}]"); labs.append(f"[v{i}]")
fc.append(''.join(labs) + f"amix=inputs={len(labs)}:normalize=0:duration=longest,apad=whole_dur={total}[a]")
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error'] + inp + ['-filter_complex', ';'.join(fc), '-map', '[a]', '-ar', '44100', out + '/voces.wav'], check=True)
print('TOTAL', total)
