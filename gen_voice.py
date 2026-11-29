# -*- coding: utf-8 -*-
# 数ラボの読み上げ音声を、VOICEVOXで作る。
# 使い方: VOICEVOXを起動したまま、サイトのフォルダ（voice_texts.json がある場所）で
#   python gen_voice_math.py                  … 例題（問題・解き方・STEP・答案）の音声を作る
#   python gen_voice_math.py --all            … 練習問題・別冊も含めて全部
#   python gen_voice_math.py --only=ks,kq      … ファイル名がこれで始まるページだけ（例: k=図形と計量）
#   python gen_voice_math.py --limit=200      … 今回作る数の上限（試しに少しだけ）
# 出力: audio/<ハッシュ>.mp3 と audio/manifest.json（作ってあるものは飛ばすので、途中で止めても続きから）
import time, json, re, io, wave, shutil, subprocess, urllib.request, urllib.parse, os, sys, glob, threading
from concurrent.futures import ThreadPoolExecutor
HOST = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--host=")), "http://127.0.0.1:50021")
SPEAKER = int(next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--speaker=")), 3))   # 3=ずんだもん（ノーマル）
_cpu = os.cpu_count() or 4
JOBS = int(next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--jobs=")), min(16, max(6, _cpu))))   # 同時に作る数（既定: CPUの数、6〜16）
LIMIT = int(next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--limit=")), 10**9))
ONLY = next((a.split("=", 1)[1].split(",") for a in sys.argv if a.startswith("--only=")), None)
ALL = "--all" in sys.argv
FORCE = "--force" in sys.argv
BITRATE = next((a.split("=", 1)[1] for a in sys.argv if a.startswith("--bitrate=")), "40k")
ffmpeg = shutil.which("ffmpeg")
os.makedirs("audio", exist_ok=True)

def post(path, data=None, ctype=None):
    req = urllib.request.Request(HOST + path, data=data, method="POST")
    if ctype: req.add_header("Content-Type", ctype)
    return urllib.request.urlopen(req, timeout=120).read()


# --- 読みの辞書（yomi_dict.json）をVOICEVOXに登録する。読み間違いはこのファイルに足すだけで直せる ---
def register_dict():
    try:
        words = json.load(open("yomi_dict.json", encoding="utf-8"))
    except Exception:
        return
    try:
        have = {w["surface"] for w in json.loads(urllib.request.urlopen(HOST + "/user_dict", timeout=30).read().decode()).values()}
    except Exception:
        have = set()
    ok = 0
    for surface, yomi_ in words.items():
        if surface in have: continue
        try:
            post("/user_dict_word?" + urllib.parse.urlencode(dict(surface=surface, pronunciation=yomi_, accent_type=1, priority=9))); ok += 1
        except Exception as e:
            print("  辞書登録できず:", surface, e)
    if ok: print("読みの辞書を %d 語登録しました" % ok)

register_dict()

def synth(line):
    for t in range(3):
        try:
            q = post("/audio_query?" + urllib.parse.urlencode({"text": line, "speaker": SPEAKER}))
            return post("/synthesis?speaker=%d" % SPEAKER, q, "application/json")
        except Exception:
            if t == 2: raise

LINE_POOL = ThreadPoolExecutor(max_workers=JOBS * 2)   # 1つの音声の中の文も並列で合成する
def speak(text):
    lines = [l.strip() for l in text.split("\n") if l.strip()]
    out = io.BytesIO(); w = None
    for data in LINE_POOL.map(synth, lines):
        wav = wave.open(io.BytesIO(data))
        if w is None:
            w = wave.open(out, "wb"); w.setparams(wav.getparams())
        w.writeframes(wav.readframes(wav.getnframes()))
        w.writeframes(b"\x00\x00" * int(wav.getframerate() * 0.4))   # 文のあいだの間（ま）
    w.close(); return out.getvalue()

def make(h, text):
    fn = h + (".mp3" if ffmpeg else ".wav")
    if not FORCE and os.path.exists("audio/" + fn): return h, fn
    wav = speak(text)
    if ffmpeg:
        wav = subprocess.run([ffmpeg, "-y", "-loglevel", "error", "-i", "-", "-ac", "1", "-b:a", BITRATE, "-f", "mp3", "-"], input=wav, capture_output=True, check=True).stdout
    tmp = "audio/" + fn + ".tmp"
    open(tmp, "wb").write(wav); os.replace(tmp, "audio/" + fn)   # 途中で止めても壊れたファイルを残さない
    return h, fn

try:
    urllib.request.urlopen(HOST + "/version", timeout=5).read()
except Exception as e:
    print("VOICEVOXにつながりません。VOICEVOXを起動してから、もう一度実行してください。\n(", e, ")"); sys.exit(1)

texts = json.load(open("voice_texts.json", encoding="utf-8"))
# どのページのどの部分かを調べて、作る対象を決める
want = {}
for f in sorted(glob.glob("*.html")):
    if ONLY and not any(f.startswith(o) or f.startswith("kaito-" + o) for o in ONLY): continue
    m = re.search(r'id="voice-data">(.*?)</script>', open(f, encoding="utf-8").read(), re.S)
    if not m: continue
    for p in json.loads(m.group(1).replace("<\\/", "</"))["parts"]:
        core = p["id"] in ("q", "h", "a") or re.match(r"s\d+$", p["id"])
        if ALL or (core and not f.startswith("kaito-")): want[p["h"]] = texts.get(p["h"]) or p["text"]
todo = [(h, t) for h, t in want.items() if FORCE or not (os.path.exists("audio/%s.mp3" % h) or os.path.exists("audio/%s.wav" % h))]
print("対象 %d 件のうち、これから作るのは %d 件" % (len(want), len(todo)))
todo = todo[:LIMIT]
done = 0
t0 = time.time()
def safe(t):
    global done
    try:
        r = make(*t)
    except Exception as e:
        print("失敗", t[0], e, flush=True); return None
    done += 1
    if done % 20 == 0:
        el = time.time() - t0
        print("  %d / %d  （残り およそ %d 分）" % (done, len(todo), int(el / done * (len(todo) - done) / 60) + 1), flush=True)
    return r
with ThreadPoolExecutor(max_workers=JOBS) as ex:
    list(ex.map(safe, todo))
man = {}
for fn in os.listdir("audio"):
    b, e = os.path.splitext(fn)
    if e in (".mp3", ".wav") and (b not in man or e == ".mp3"): man[b] = fn
json.dump(man, open("audio/manifest.json", "w"), ensure_ascii=False)
print("完了: 目録に %d ファイル（%d 秒）" % (len(man), int(time.time() - t0)))
