@echo off
title QUANTUM-SHIELD Unified Launcher
cd /d "%~dp0"
echo ======================================================================
echo  QUANTUM-SHIELD: Launching Full Quantum Cybersecurity Platform
echo ======================================================================

echo [1/2] Starting Backend Daemon...
start "QUANTUM-SHIELD Backend" cmd /k "start_backend.bat"

echo [2/2] Starting Frontend Server...
start "QUANTUM-SHIELD Frontend" cmd /k "start_frontend.bat"

echo.
echo Waiting 3 seconds for servers to initialize...
timeout /t 3 /nobreak >nul

echo Opening browser at http://localhost:5173 ...
start http://localhost:5173

echo.
echo ======================================================================
echo  Both services are running!
echo  - Frontend: http://localhost:5173
echo  - Backend API: http://127.0.0.1:8000
echo  - API Docs: http://127.0.0.1:8000/docs
echo ======================================================================
pause
