@echo off
cd /d "%~dp0"
set PYTHONIOENCODING=utf-8
set PY=
py -3 --version >nul 2>&1 && set PY=py -3
if not defined PY (python --version >nul 2>&1 && set PY=python)
if not defined PY (
  echo Python was not found.
  pause
  exit /b 1
)
%PY% count_voice.py
echo.
pause
