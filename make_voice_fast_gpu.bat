@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"
title make_voice_fast_gpu
set PYTHONIOENCODING=utf-8
set PYTHONUTF8=1
rem ===== GPU version: N=2 engines with --use_gpu. If GPU errors appear, use make_voice_fast.bat (CPU) instead =====
set N=2
set GPU=--use_gpu
echo ================================================
echo  SUU LAB voice FAST GPU (Zundamon + Mochiko)
echo  Only missing voices are made. You can stop and run again.
echo ================================================
echo.

set PY=
py -3 --version >nul 2>&1 && set PY=py -3
if not defined PY (python --version >nul 2>&1 && set PY=python)
if not defined PY (
  echo [NG] Python was not found.
  goto :end
)
if not exist voice_texts.json (
  echo [NG] voice_texts.json not found. Put this file in the SITE folder.
  goto :end
)

%PY% -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:50021/version',timeout=3)" >nul 2>&1
if not errorlevel 1 (
  echo [OK] VOICEVOX is already running. Using the running engine^(s^).
  echo      For more speed, close VOICEVOX and run this file again.
  goto :run
)

set ENGINE=%LOCALAPPDATA%\Programs\VOICEVOX\vv-engine\run.exe
if not exist "%ENGINE%" (
  echo [NG] run.exe not found: %ENGINE%
  echo      Write the path of vv-engine\run.exe after "set ENGINE=" in this file.
  goto :end
)
set /a T=%NUMBER_OF_PROCESSORS%/%N%
if %T% lss 1 set T=1
for /l %%i in (1,1,%N%) do (
  set /a P=50020+%%i
  echo starting engine !P! ...
  start "voicevox-!P!" /min "%ENGINE%" --host 127.0.0.1 --port !P! --cpu_num_threads %T% %GPU%
)
echo waiting for the engines ^(up to 90 sec^) ...
%PY% wait_engines.py %N%

:run
echo.
echo Starting two windows: Zundamon and Mochiko.
start "voice-zunda" cmd /c "%PY% gen_voice.py --all --voice=zunda > voice_log_zunda.txt 2>&1 & echo Zundamon finished. & pause"
start "voice-mochiko" cmd /c "%PY% gen_voice.py --all --voice=mochiko > voice_log_mochiko.txt 2>&1 & echo Mochiko finished. & pause"
echo.
echo Wait until both windows say "finished".
echo Then commit the audio and audio_mochiko folders with GitHub Desktop.
echo If anything fails, run this file again (it continues), or send voice_log_*.txt to Claude.
:end
echo.
pause
endlocal
