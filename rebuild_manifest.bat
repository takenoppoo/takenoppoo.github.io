@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
set PYTHONIOENCODING=utf-8
set PY=
py -3 --version >nul 2>&1 && set PY=py -3
if not defined PY (python --version >nul 2>&1 && set PY=python)
if not defined PY (
  echo [NG] Python was not found.
  goto :end
)
%PY% rebuild_manifest.py
echo.
echo Done. audio\manifest.json updated.
:end
echo.
pause
endlocal
