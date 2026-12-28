@echo off
cd /d "%~dp0"
if exist "node_modules\.bin\electron.cmd" (
  call "node_modules\.bin\electron.cmd" .
) else (
  echo Run npm install in this folder to install Electron first.
  pause
  exit /b 1
)
