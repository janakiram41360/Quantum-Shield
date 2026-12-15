@echo off
title QUANTUM-SHIELD -- Laptop 1 (SENDER + CENTRAL HUB)
cd /d "%~dp0"
echo ======================================================================
echo  LAPTOP 1: CONTROL CENTER (SENDER) + NETWORK HUB SERVER
echo ======================================================================

echo Starting Central Hub Backend on 0.0.0.0:8000 ...
start "QUANTUM-SHIELD Hub Backend" cmd /k "python -m uvicorn backend.app.main:app --host 0.0.0.0 --port 8000"

echo Starting Frontend Server on 0.0.0.0:5173 ...
start "QUANTUM-SHIELD Frontend" cmd /k "cd /d "%~dp0frontend" && call npm.cmd run dev"

timeout /t 4 /nobreak >nul
echo Opening Laptop 1 SENDER Console...
start http://localhost:5173/?role=sender^&lock=1

echo.
echo Share the LAN URLs shown on screen with Laptop 2 (Hacker) and Laptop 3 (Receiver).
pause
