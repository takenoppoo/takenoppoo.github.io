@echo off
setlocal
cd /d "%~dp0"
title make_voice_both
set PYTHONIOENCODING=utf-8
set PYTHONUTF8=1
echo ================================================
echo  SUU LAB voice maker (Zundamon + Mochiko at once)
echo ================================================
echo.

set PY=
py -3 --version >nul 2>&1 && set PY=py -3
if not defined PY (python --version >nul 2>&1 && set PY=python)
if not defined PY (
  echo [NG] Python was not found.
  echo      Install Python 3 from https://www.python.org/downloads/
  echo      and check "Add python.exe to PATH" in the installer.
  goto :end
)
echo [OK] Python: %PY%

where ffmpeg >nul 2>&1
if errorlevel 1 (
  echo [WARN] ffmpeg not found. Files will be WAV and larger.
) else (
  echo [OK] ffmpeg found
)

if not exist voice_texts.json (
  echo [NG] voice_texts.json was not found in this folder.
  goto :end
)

echo.
echo Checking VOICEVOX at http://127.0.0.1:50021 ...
%PY% -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:50021/version',timeout=5); print('[OK] VOICEVOX is running')"
if errorlevel 1 (
  echo [NG] Cannot connect to VOICEVOX.
  echo      Run start_engines.bat first, or start the VOICEVOX app.
  goto :end
)

echo.
echo Starting two windows: Zundamon and Mochiko. Both use all running engines.
echo Files that already exist are skipped, so you can stop and run again.
echo.
start "voice-zunda" cmd /c "%PY% gen_voice.py --all --voice=zunda --jobs=6 > voice_log_zunda.txt 2>&1 & echo Zundamon finished. & pause"
start "voice-mochiko" cmd /c "%PY% gen_voice.py --all --voice=mochiko --jobs=6 > voice_log_mochiko.txt 2>&1 & echo Mochiko finished. & pause"

echo Two windows were opened. Wait until both say "finished".
echo Output folders: audio (Zundamon) and audio_mochiko (Mochiko).
echo If something went wrong, send voice_log_zunda.txt and voice_log_mochiko.txt to Claude.

:end
echo.
pause
endlocal
