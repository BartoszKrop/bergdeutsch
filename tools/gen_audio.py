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
model_dir = pathlib.Path(sys.argv[1])
only = set(sys.argv[2:])

js = """const vm=require('vm'),fs=require('fs');const c={};c.window=c;vm.createContext(c);
for(const f of ['exam.js','exam-plus.js','exam-gen.js']) vm.runInContext(fs.readFileSync('data/'+f,'utf8'),c);
console.log(JSON.stringify(c.EXAM.listening.map(x=>({id:x.id,text:x.text}))));"""
items = json.loads(subprocess.check_output(['node', '-e', js], cwd=ROOT))

cfg = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
    vits=sherpa_onnx.OfflineTtsVitsModelConfig(
        model=str(model_dir / 'de_DE-thorsten-high.onnx'), tokens=str(model_dir / 'tokens.txt'),
        data_dir=str(model_dir / 'espeak-ng-data'), length_scale=1.08),  # nieco wolniej, jak w nagraniu lektorskim
    num_threads=2, provider='cpu'))
tts = sherpa_onnx.OfflineTts(cfg)

def say(sentence):
    a = tts.generate(sentence, sid=0, speed=1.0)
    return np.array(a.samples, dtype=np.float32), a.sample_rate

for it in items:
    if only and it['id'] not in only: continue
    sentences = [s.strip() for s in re.split(r'(?<=[.!?])\s+', it['text']) if s.strip()]
    parts, sr = [], 22050
    for s in sentences:
        wav, sr = say(s)
        parts += [wav, np.zeros(int(sr * 0.45), dtype=np.float32)]   # krótka pauza między zdaniami
    pcm = (np.clip(np.concatenate(parts), -1, 1) * 32767).astype(np.int16)
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        with wave.open(t.name, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())
        out = ROOT / 'audio' / f"gen-{it['id']}.mp3"
        subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', t.name, '-ac', '1', '-b:a', '56k', str(out)])
    print(out.name, round(len(pcm) / sr, 1), 's')
