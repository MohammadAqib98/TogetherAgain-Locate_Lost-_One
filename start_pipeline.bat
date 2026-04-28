@echo off
echo =======================================================
echo    Project Antigravity (TogetherAgain) Pipeline Tool
echo =======================================================

echo.
echo [1/3] Checking Backend (Node.js/Express)...
cd backend
if not exist "node_modules\" (
    echo Installing backend dependencies...
    call npm install
)
cd ..

echo.
echo [2/3] Checking Frontend (React/Vite)...
cd frontend
if not exist "node_modules\" (
    echo Installing frontend dependencies...
    call npm install --legacy-peer-deps
)
cd ..

echo.
echo [3/3] Checking AI Service (Python FastAPI)...
cd ai_service
if not exist "venv\" (
    echo Creating virtual environment...
    python -m venv venv
    echo Installing AI Service dependencies...
    call venv\Scripts\activate.bat
    pip install -r requirements.txt
    deactivate
)
cd ..

echo.
echo =======================================================
echo    All dependencies are ready. Starting services...
echo =======================================================
echo.

:: We use 'start' to open separate command prompt windows for each service
echo Starting up Backend Service (Port 5000)...
start "Backend API" cmd /k "cd backend && node server.js"

echo Starting up AI Service (Port 8000)...
start "AI Service" cmd /k "cd ai_service && venv\Scripts\python.exe main.py"

echo Starting up Frontend (Port 5173)...
start "Frontend Web App" cmd /k "cd frontend && node node_modules\vite\bin\vite.js --host"

echo.
echo Services are booting up in separate windows. 
echo Once they finish starting, visit http://localhost:5173 in your browser.
pause
