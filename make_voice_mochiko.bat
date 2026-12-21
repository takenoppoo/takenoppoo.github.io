@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
title make_voice
set PYTHONIOENCODING=utf-8
set PYTHONUTF8=1
echo ================================================
echo  SUU LAB voice maker (Mochiko)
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
  echo        Install ffmpeg and add it to PATH for mp3.
) else (
  echo [OK] ffmpeg found
)

echo.
echo Checking VOICEVOX at http://127.0.0.1:50021 ...
%PY% -c "import urllib.request,sys; urllib.request.urlopen('http://127.0.0.1:50021/version',timeout=5); print('[OK] VOICEVOX is running')" 
if errorlevel 1 (
  echo [NG] Cannot connect to VOICEVOX.
  echo      Start the VOICEVOX app first, wait until its window appears,
  echo      then run this file again.
  goto :end
)

echo.
echo Generating voice in parallel... (all running engines are used; run start_engines.bat first for more speed)
echo.
%PY% gen_voice.py --all --voice=mochiko --jobs=8 2>&1 | %PY% -c "import sys; f=open('voice_log.txt','w',encoding='utf-8'); [ (sys.stdout.write(l), f.write(l), sys.stdout.flush()) for l in sys.stdin ]"
echo.
echo ================================================
echo  Finished. Check the audio_mochiko folder.
echo  If something went wrong, send voice_log.txt to Claude.
echo ================================================

:end
echo.
pause
endlocal
