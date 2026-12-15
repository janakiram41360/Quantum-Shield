@echo off
title QUANTUM-SHIELD Backend (FastAPI)
cd /d "%~dp0"
echo ======================================================================
echo  QUANTUM-SHIELD: Starting FastAPI Quantum Backend on http://127.0.0.1:8000
echo ======================================================================
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
pause
