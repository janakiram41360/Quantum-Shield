@echo off
title QUANTUM-SHIELD -- Laptop 2 (HACKER TERMINAL)
cd /d "%~dp0"
echo ======================================================================
echo  LAPTOP 2: HACKER / WIRETAPPER TERMINAL
echo ======================================================================
set /p HOST_IP="Enter Laptop 1 (Sender Host) IP address (e.g. 172.16.208.199): "

if exist "%~dp0frontend\node_modules" (
  echo Starting local Laptop 2 UI connected to Hub %HOST_IP%:8000 ...
  set VITE_HUB_TARGET=http://%HOST_IP%:8000
  start "Laptop 2 Hacker UI" cmd /k "cd /d "%~dp0frontend" && call npm.cmd run dev"
  timeout /t 3 /nobreak >nul
  start http://localhost:5173/?role=hacker^&lock=1^&hub=http://%HOST_IP%:8000
) else (
  echo Opening Laptop 2 Hacker Terminal directly from Host %HOST_IP%:5173 ...
  start http://%HOST_IP%:5173/?role=hacker^&lock=1
)
pause
