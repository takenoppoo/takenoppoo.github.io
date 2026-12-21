@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul
title start_engines
echo ===== VOICEVOXのエンジンを複数起動します =====
echo 先に VOICEVOX アプリは完全に閉じてください。タスクトレイも含みます。
echo.

set /a N=%NUMBER_OF_PROCESSORS%/2
if %N% lss 2 set N=2
if %N% gtr 6 set N=6
set GPU=
where nvidia-smi >nul 2>nul
if not errorlevel 1 set GPU=--use_gpu
if defined GPU set N=2
if defined GPU echo NVIDIAのGPUを見つけました。GPUで動かします。

set ENGINE=
rem 見つからないときは、次の行の rem を消して run.exe の場所を書く
rem set ENGINE=C:\ここに\run.exe の場所
if defined ENGINE goto found
echo エンジンの場所を探しています。少し時間がかかります。
call :scan "%LOCALAPPDATA%\Programs\VOICEVOX"
call :scan "%LOCALAPPDATA%\voicevox-engine"
call :scan "%LOCALAPPDATA%\VOICEVOX"
call :scan "%APPDATA%\voicevox"
call :scan "%APPDATA%\VOICEVOX"
call :scan "%ProgramFiles%\VOICEVOX"
:found
if not defined ENGINE goto notfound
echo エンジン: %ENGINE%

set /a T=%NUMBER_OF_PROCESSORS%/%N%
if %T% lss 1 set T=1
for /l %%i in (1,1,%N%) do call :launch %%i
echo.
echo %N% 個のエンジンを起動しました。準備ができるまで待ちます。最大2分です。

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
echo 準備ができました。このウィンドウは開いたままにして、make_voice_mochiko.bat を実行してください。
echo 終わったら、開いた voicevox-* のウィンドウを閉じます。
pause
exit /b 0

:timeout
echo.
echo 2分待ってもエンジンが応答しません。voicevox-* のウィンドウに出ている文章を見てください。
pause
exit /b 1

:notfound
echo.
echo [NG] エンジンの run.exe が見つかりません。
echo      VOICEVOXを起動した状態で、タスクマネージャーの 詳細 タブから run.exe を探し、
echo      右クリックして ファイルの場所を開く で場所を調べてください。
echo      その場所を、このファイルの set ENGINE= の行に書きます。
pause
exit /b 1

:scan
if defined ENGINE exit /b
if not exist "%~1" exit /b
for /f "delims=" %%F in ('dir /s /b "%~1\run.exe" 2^>nul') do if not defined ENGINE set "ENGINE=%%F"
exit /b

:launch
set /a P=50020+%1
echo engine %P% を起動します。スレッド数 %T%
start "voicevox-%P%" /min "%ENGINE%" --host 127.0.0.1 --port %P% --cpu_num_threads %T% %GPU%
exit /b
