@echo off
echo ===================================================
echo   Starting BhuRaksha AI (भूरक्षा AI) Dev Stack
echo ===================================================

start "BhuRaksha Backend (FastAPI)" cmd /k "cd backend && venv\Scripts\uvicorn app.main:app --reload --port 8000"
start "BhuRaksha Frontend (Vite)" cmd /k "cd frontend && npm run dev"

echo Backend URL: http://localhost:8000/docs
echo Frontend URL: http://localhost:5173
