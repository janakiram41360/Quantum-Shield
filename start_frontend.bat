@echo off
title QUANTUM-SHIELD Frontend (Vite)
cd /d "%~dp0frontend"
echo ======================================================================
echo  QUANTUM-SHIELD: Starting Vite Frontend on http://localhost:5173
echo ======================================================================
call npm.cmd run dev
pause
