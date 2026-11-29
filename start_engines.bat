@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul
title start_engines
rem ===== VOICEVOXのエンジンを複数起動して、音声づくりを速くする =====
rem 先に VOICEVOX アプリは閉じてください（ポート50021を使うため）。
rem 起動したら、このウィンドウは開いたまま make_voice.bat を実行します。
rem N = 同時に起動するエンジンの数（CPUが多いほど増やせる。目安: コア数 / 2）
set N=4
rem GPU(NVIDIA)があるなら、次の行の rem を消す → 大幅に速くなります
rem set GPU=--use_gpu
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
  echo engine !P! を起動...
  start "voicevox-!P!" /min "%ENGINE%" --host 127.0.0.1 --port !P! --cpu_num_threads %T% %GPU%
)
echo.
echo %N% 個のエンジンを起動しました。少し待ってから make_voice.bat を実行してください。
echo 終わったら、開いた voicevox-* のウィンドウを閉じます。
pause
endlocal
