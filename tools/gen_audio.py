#!/usr/bin/env python3
"""Generuje nagrania do zadań ze słuchania (audio/gen-<id>.mp3) neuronowym głosem Piper (Thorsten, high).
Nie jest potrzebne do działania apki, tylko do dopisywania nowych nagrań.

Wymagania:
  pip install sherpa-onnx==1.12.40 numpy      (ffmpeg w systemie)
  model: https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-de_DE-thorsten-high.tar.bz2
Użycie:
  python3 tools/gen_audio.py MODEL_DIR [id ...]    # bez id: wszystkie teksty z E.listening
"""
import json, pathlib, re, subprocess, sys, tempfile, wave
import numpy as np, sherpa_onnx

ROOT = pathlib.Path(__file__).resolve().parent.parent
model_dir = pathlib.Path(sys.argv[1])   # katalog z rozpakowanymi modelami vits-piper-de_DE-*
only = set(sys.argv[2:])

js = """const vm=require('vm'),fs=require('fs');const c={};c.window=c;vm.createContext(c);
for(const f of ['exam.js','exam-plus.js','exam-gen.js']) vm.runInContext(fs.readFileSync('data/'+f,'utf8'),c);
console.log(JSON.stringify(c.EXAM.listening.map(x=>({id:x.id,text:x.text}))));"""
items = json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT))

# głos na zadanie (różne, żeby nie nużył jeden); modele: katalogi vits-piper-de_DE-<głos> w MODEL_DIR
VOICE = {'h1': 'ramona-low', 'h2': 'karlsson-low', 'h3': 'kerstin-low', 'h4': 'pavoque-low',
         'h5': 'ramona-low', 'h6': 'karlsson-low', 'h7': 'pavoque-low', 'h8': 'kerstin-low'}
_tts = {}
def engine(name):
    if name not in _tts:
        d = model_dir / ('vits-piper-de_DE-' + name)
        onnx = next(d.glob('*.onnx'))
        _tts[name] = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
            vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=str(onnx), tokens=str(d / 'tokens.txt'),
                data_dir=str(d / 'espeak-ng-data'), length_scale=1.05), num_threads=2, provider='cpu')))
    return _tts[name]

def say(sentence, name):
    a = engine(name).generate(sentence, sid=0, speed=1.0)
    return np.array(a.samples, dtype=np.float32), a.sample_rate

for it in items:
    if only and it['id'] not in only: continue
    sentences = [s.strip() for s in re.split(r'(?<=[.!?])\s+', it['text']) if s.strip()]
    parts, sr = [], 22050
    for s in sentences:
        wav, sr = say(s, VOICE.get(it['id'], 'thorsten-high'))
        parts += [wav, np.zeros(int(sr * 0.45), dtype=np.float32)]   # krótka pauza między zdaniami
    pcm = (np.clip(np.concatenate(parts), -1, 1) * 32767).astype(np.int16)
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        with wave.open(t.name, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())
        out = ROOT / 'audio' / f"gen-{it['id']}.mp3"
        subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', t.name, '-ac', '1', '-af', 'highpass=f=80,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=3,loudnorm=I=-16:TP=-1.5', '-b:a', '64k', str(out)])
    print(out.name, round(len(pcm) / sr, 1), 's')
