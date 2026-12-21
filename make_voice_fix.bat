@echo off
setlocal
cd /d "%~dp0"
title make_voice_fix
set PYTHONIOENCODING=utf-8
set PYTHONUTF8=1
echo ================================================
echo  SUU LAB voice FIX (fills the MISSING files)
echo  Zundamon first, then Mochiko. Retries up to 5 times.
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
  echo [NG] voice_texts.json was not found in this folder.
  goto :end
)
dir /b *.html >nul 2>&1
if errorlevel 1 (
  echo [NG] No .html pages in this folder. Put this file in the SITE folder.
  goto :end
)

%PY% -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:50021/version',timeout=5); print('[OK] VOICEVOX is running')"
if errorlevel 1 (
  echo [NG] Cannot connect to VOICEVOX. Run start_engines.bat first.
  goto :end
)

echo.
echo Close the voice-zunda / voice-mochiko windows first if they are still open.
echo.

for /l %%i in (1,1,5) do (
  echo.
  echo ===== Round %%i of 5 : Zundamon =====
  %PY% gen_voice.py --fromjson --voice=zunda
  echo ===== Round %%i of 5 : Mochiko =====
  %PY% gen_voice.py --fromjson --voice=mochiko
)

echo.
echo ===== Count =====
%PY% count_voice.py

:end
echo.
pause
endlocal
