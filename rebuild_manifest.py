# audio フォルダの中身から audio/manifest.json を作り直す
import os, json
man = {}
for fn in os.listdir("audio"):
    b, e = os.path.splitext(fn)
    if e in (".mp3", ".wav") and (b not in man or e == ".mp3"): man[b] = fn
json.dump(man, open("audio/manifest.json", "w"), ensure_ascii=False)
print("manifest.json:", len(man), "files")
