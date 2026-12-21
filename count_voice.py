# -*- coding: utf-8 -*-
# Count Zundamon (audio) and Mochiko (audio_mochiko) voice files and how many are missing.
import json, os, sys
try:
    texts = json.load(open("voice_texts.json", encoding="utf-8"))
except Exception as e:
    print("voice_texts.json was not found in this folder."); sys.exit(1)
need = set(texts.keys())
print("Needed voice parts (voice_texts.json):", len(need))
for name, d in (("Zundamon", "audio"), ("Mochiko", "audio_mochiko")):
    if not os.path.isdir(d):
        print("%-9s folder '%s' not found: have 0, missing %d" % (name, d, len(need))); continue
    have = set()
    mf = os.path.join(d, "manifest.json")
    if os.path.exists(mf):
        try:
            have = set(json.load(open(mf, encoding="utf-8")).keys())
        except Exception:
            pass
    files = set(os.path.splitext(f)[0] for f in os.listdir(d) if f.lower().endswith((".mp3", ".wav")))
    have |= files
    ok = need & have
    print("%-9s files: %d  | needed and present: %d  | MISSING: %d" % (name, len(files), len(ok), len(need) - len(ok)))
