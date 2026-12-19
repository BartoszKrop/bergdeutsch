#!/usr/bin/env python3
"""Generuje nagrania słówek, zdań przykładowych, dialogów i tekstów prasowych różnymi głosami Piper
(audio/v/<hash>.mp3) i spis data/voices.js. Apka działa też bez nich (wtedy czyta głos przeglądarki).

  pip install sherpa-onnx==1.12.40 numpy      (ffmpeg w systemie)
  modele: https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-de_DE-<głos>.tar.bz2
  python3 tools/gen_voices.py MODELS_DIR [--shard i/n]     # MODELS_DIR zawiera rozpakowane katalogi vits-piper-de_DE-*
Wygenerowane pliki są pomijane przy kolejnym uruchomieniu. Spis (data/voices.js) buduje się z plików na dysku.
"""
import json, pathlib, re, subprocess, sys, wave, tempfile
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'audio' / 'v'
VOICES = {  # id: (katalog, plik modelu, length_scale)
    'th': ('thorsten-high', 'de_DE-thorsten-high.onnx', 1.05),
    'ra': ('ramona-low', 'de_DE-ramona-low.onnx', 1.0),
    'ka': ('karlsson-low', 'de_DE-karlsson-low.onnx', 1.0),
    'ke': ('kerstin-low', 'de_DE-kerstin-low.onnx', 1.0),
    'pa': ('pavoque-low', 'de_DE-pavoque-low.onnx', 1.0),
    'tm': ('thorsten-medium', 'de_DE-thorsten-medium.onnx', 1.05),
}
ROT = ['th', 'ra', 'ka', 'ke', 'pa', 'tm']          # rotacja głosów dla pojedynczych słów i zdań
FEMALE = {'Lena', 'Verkäuferin', 'Mia', 'Ärztin', 'Sophie', 'Kassiererin', 'Beamtin', 'Nina'}

def h(s):  # FNV-1a po jednostkach UTF-16 — to samo liczy js/core.js
    x = 0x811c9dc5
    for u in re.findall(r'[\s\S]', s):
        for c in (ord(u),) if ord(u) < 0x10000 else (0xD800 + ((ord(u) - 0x10000) >> 10), 0xDC00 + ((ord(u) - 0x10000) & 0x3FF)):
            x = ((x ^ c) * 0x01000193) & 0xffffffff
    return format(x, 'x')

def norm(t): return re.sub(r'\s+', ' ', re.sub(r'[\[\]]', '', t)).strip()

JS = r"""const vm=require('vm'),fs=require('fs');const c={};c.window=c;vm.createContext(c);c.addDeck=()=>{};
for(const f of fs.readdirSync('data').sort((a,b)=>(a==='exam.js'?-2:a==='exam-plus.js'?-1:0)-(b==='exam.js'?-2:b==='exam-plus.js'?-1:0))) if(f.endsWith('.js')&&f!=='voices.js') try{vm.runInContext(fs.readFileSync('data/'+f,'utf8'),c)}catch(e){}
const L=t=>t.split('\n').map(s=>s.trim()).filter(Boolean).map(s=>s.split('|'));
const out=[];const add=(t,kind,voice)=>{ if(t&&t.trim()) out.push({t,kind,voice}); };
for(const k of c.VOCAB) for(const [de,pl,ex] of L(k.text)){ add(de.split('~')[0],'w'); add(ex,'w'); }
c.DIALOGS.forEach((d,i)=>{ for(const [who,t] of L(d.text)) add(t,'d',who+'#'+i); });
for(const g of c.SENTENCES) for(const [pl,de] of L(g.text)) (de||'').split('##').forEach(x=>add(x,'w'));
for(const [de,pl,ex] of L(c.SLANG)){ add(de,'w'); add(ex,'w'); }
(c.EXAM.press||[]).forEach(p=>{ add(p.text,'w'); (p.ask||[]).forEach(q=>add(q,'w')); });
console.log(JSON.stringify(out));"""
items = json.loads(subprocess.check_output(['node', '-e', JS], cwd=ROOT))
if not items:  # E.press jest w exam-gen.js, który potrzebuje EXAM — wczytujemy po kolei
    sys.exit('brak tekstów')

def voice_for(it, hh):
    if it['kind'] == 'd':
        who, d = it['voice'].split('#')
        if who == 'Du': return 'th'
        i = int(d)
        return (['ra', 'ke'] if who in FEMALE else ['ka', 'pa'])[i % 2]
    return ROT[int(hh, 16) % len(ROT)]

todo = {}
for it in items:
    t = norm(it['t']); hh = h(t)
    todo.setdefault(hh, (t, voice_for(it, hh)))

def write_manifest():
    names = sorted(p.stem for p in OUT.glob('*.mp3'))
    (ROOT / 'data' / 'voices.js').write_text("/* spis nagrań audio/v (tools/gen_voices.py) */\nconst VOICE_HASH=new Set('" + ' '.join(names) + "'.split(' '));\n")

if len(sys.argv) < 2:
    print(len(todo), 'nagrań, znaków:', sum(len(t) for t, _ in todo.values())); sys.exit()
models = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
shard = (0, 1)
if '--shard' in sys.argv: shard = tuple(int(x) for x in sys.argv[sys.argv.index('--shard') + 1].split('/'))
if '--manifest' in sys.argv: write_manifest(); sys.exit()
import sherpa_onnx
engines = {}
def engine(v):
    if v not in engines:
        d, f, ls = VOICES[v]; m = models / ('vits-piper-de_DE-' + d)
        engines[v] = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(
            vits=sherpa_onnx.OfflineTtsVitsModelConfig(model=str(m / f), tokens=str(m / 'tokens.txt'),
                data_dir=str(m / 'espeak-ng-data'), length_scale=ls), num_threads=1, provider='cpu')))
    return engines[v]
n = 0
for k, (hh, (t, v)) in enumerate(sorted(todo.items())):
    if k % shard[1] != shard[0]: continue
    out = OUT / (hh + '.mp3')
    if out.exists(): continue
    a = engine(v).generate(t, sid=0, speed=1.0)
    pcm = np.concatenate([np.array(a.samples, dtype=np.float32), np.zeros(int(a.sample_rate * 0.15), dtype=np.float32)])
    with tempfile.NamedTemporaryFile(suffix='.wav') as w:
        with wave.open(w.name, 'wb') as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(a.sample_rate)
            f.writeframes((np.clip(pcm, -1, 1) * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', w.name, '-ac', '1', '-b:a', '40k', str(out)], check=True)
    n += 1
    if n % 100 == 0: print(n, flush=True)
write_manifest(); print('gotowe', n)
