@echo off
setlocal enabledelayedexpansion
title start_engines
echo ===== Start multiple VOICEVOX engines =====
echo Close the VOICEVOX app first, including the tray icon.
echo.

set /a N=%NUMBER_OF_PROCESSORS%/2
if %N% lss 2 set N=2
if %N% gtr 6 set N=6
set GPU=
where nvidia-smi >nul 2>nul
if not errorlevel 1 set GPU=--use_gpu
if defined GPU set N=2
if defined GPU echo NVIDIA GPU found. Using GPU.

set ENGINE=
rem If the engine is not found, remove "rem" on the next line and write the path of run.exe
rem set ENGINE=C:\path\to\run.exe
if defined ENGINE goto found
echo Searching for the engine. This may take a while.
call :scan "%LOCALAPPDATA%\Programs\VOICEVOX"
call :scan "%LOCALAPPDATA%\voicevox-engine"
call :scan "%LOCALAPPDATA%\VOICEVOX"
call :scan "%APPDATA%\voicevox"
call :scan "%APPDATA%\VOICEVOX"
call :scan "%ProgramFiles%\VOICEVOX"
:found
if not defined ENGINE goto notfound
echo Engine: %ENGINE%

set /a T=%NUMBER_OF_PROCESSORS%/%N%
if %T% lss 1 set T=1
if defined GPU set T=2
for /l %%i in (1,1,%N%) do call :launch %%i
echo.
echo Started %N% engine(s). Waiting until ready (max 2 minutes).

set TRY=0
:wait
set /a TRY+=1
curl -s -o nul http://127.0.0.1:50021/version
if not errorlevel 1 goto ready
if %TRY% geq 60 goto timeout
timeout /t 2 /nobreak >nul
goto wait

:ready
echo.
echo READY. Keep this window open and run make_voice_mochiko.bat (or gen_voice.py).
echo When finished, close the voicevox-* windows.
pause
exit /b 0

:timeout
echo.
echo The engine did not answer in 2 minutes. Read the text in the voicevox-* windows.
pause
exit /b 1

:notfound
echo.
echo [NG] run.exe of the VOICEVOX engine was not found.
echo      Start VOICEVOX, open Task Manager, Details tab, find run.exe,
echo      right-click and "Open file location". Then write that path
echo      on the "set ENGINE=" line of this file.
pause
exit /b 1

:scan
if defined ENGINE exit /b
if not exist "%~1" exit /b
for /f "delims=" %%F in ('dir /s /b "%~1\run.exe" 2^>nul') do if not defined ENGINE set "ENGINE=%%F"
exit /b

:launch
set /a P=50020+%1
echo Starting engine %P% with %T% threads
start "voicevox-%P%" /min "%ENGINE%" --host 127.0.0.1 --port %P% --cpu_num_threads %T% %GPU%
exit /b
