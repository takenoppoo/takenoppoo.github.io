数ラボ 例題12 ＋ 音声（VOICEVOX）パッケージ

■ 中身
 index.html / subject-1.html / unit-sankakuhi.html … 元のホーム・数学I・三角比のページ（三角比に「例題12」の入口を追加）
 ks06.html … 例題12（使う公式とコツ・3STEP・斜線つきの単位円・答案・練習）
 kaito-ks06.html … 例題12の別冊解答（STEP形式）
 voice.js / voice.css / sfx.js … 読み上げプレーヤー、効果音、BGM（基本情報サイトのBGMそのまま）
 voice_texts.json … 読み上げ台本（12件・約2,000字）
 gen_voice.py … VOICEVOXで音声(mp3)を作るプログラム（基本情報サイトの gen_voice.py と同じ仕組み）
 make_voice.bat / redo_voice.bat / rebuild_manifest.bat … 基本情報サイトと同じ使い方のバッチ
 audio/ … ここに音声ができます（今は空）

■ 音声の作り方（お手元のPC）
 1. VOICEVOX を起動する（話者は 3=ずんだもん。変えるなら bat の --speaker= の数字）
 2. make_voice.bat をダブルクリック → 何かキーを押す
 3. audio フォルダに mp3 と manifest.json ができる（12件、約5分・約1.4MB）
 4. audio フォルダを丸ごと Claude に渡す（または GitHub のサイトにそのままアップ）
 ・作ってあるものは飛ばして続きから作る。台本を直したら redo_voice.bat で作り直し
 ・Python 3 と ffmpeg が必要（ffmpegがないと wav になり重くなります）
 ・バッチは最初に Python / ffmpeg / VOICEVOX を調べ、足りないものを画面に表示して止まります（すぐ閉じません）
 ・うまくいかないときは画面の文字か voice_log.txt を Claude に送る

■ 音声の優先順位（voice.js）
 ① audio の音声ファイル（VOICEVOX）→ ② このPCで動いているVOICEVOX → ③ ブラウザの音声
 速度は 0.75〜3 倍。読み上げ中はBGMが小さくなる。右上 🎵=BGM（3曲）、🔔=効果音

■ 公開するとき
 ・VOICEVOXの音声を公開する場合は「VOICEVOX:ずんだもん」の表記が必要（バーに表示済み）
 ・今のサイトに入れるときは ks06.html / kaito-ks06.html / style.css / voice.js / voice.css / sfx.js / voice_texts.json / audio を上書き・追加
