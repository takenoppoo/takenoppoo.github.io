@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul
title start_engines
rem ===== VOICEVOXのエンジンを複数起動して、音声づくりを速くする（自動設定版） =====
rem 先に VOICEVOX アプリは完全に閉じてください（ポート50021を使うため）。
rem 起動したら、このウィンドウは開いたまま make_voice.bat / make_voice_mochiko.bat を実行します。

rem --- エンジンの数：CPUは コア数/2（2〜6個）、GPUがあれば2個 ---
set /a N=%NUMBER_OF_PROCESSORS%/2
if %N% lss 2 set N=2
if %N% gtr 6 set N=6
set GPU=
where nvidia-smi >nul 2>nul && (set GPU=--use_gpu& set N=2& echo NVIDIA GPU を見つけました。GPUで動かします。)
rem 手動で決めたいときは、次の行の rem を消して数を書く
rem set N=4

set ENGINE=%LOCALAPPDATA%\Programs\VOICEVOX\vv-engine\run.exe
if not exist "%ENGINE%" (
  echo [NG] run.exe が見つかりません: %ENGINE%
  echo      VOICEVOX のインストール先の vv-engine\run.exe の場所を、このファイルの ENGINE= に書いてください。
  pause & exit /b 1
)
set /a T=%NUMBER_OF_PROCESSORS%/%N%
if %T% lss 1 set T=1
for /l %%i in (1,1,%N%) do (
  set /a P=50020+%%i
  echo engine !P! を起動 ^(スレッド %T%^)...
  start "voicevox-!P!" /min "%ENGINE%" --host 127.0.0.1 --port !P! --cpu_num_threads %T% %GPU%
)
echo.
echo %N% 個のエンジンを起動しました。30秒ほど待ってから make_voice_mochiko.bat を実行してください。
echo 終わったら、開いた voicevox-* のウィンドウを閉じます。
pause
endlocal
