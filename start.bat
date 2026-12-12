@echo off
REM # OWNER: Abid (Lead Developer - AI + backend core)
REM # PURPOSE: One-click setup (auto-installs missing Python/Node deps) + starts API & UI on Windows
REM # VIVA: be ready to explain the input, the processing and the output of this file.
setlocal enabledelayedexpansion

cd /d "%~dp0"

echo ========================================================
echo       Smart OS Guardian - One-Click Setup & Launch
echo ========================================================
echo.

where python >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH.
    pause
    exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js / npm is not installed or not in PATH.
    pause
    exit /b 1
)

python -c "import fastapi, uvicorn, psutil" >nul 2>nul
if errorlevel 1 (
    echo [1/3] Installing Python backend dependencies...
    python -m pip install -r backend\requirements.txt
    if errorlevel 1 (
        echo [ERROR] Failed to install backend dependencies.
        pause
        exit /b 1
    )
) else (
    echo [1/3] Backend dependencies already installed.
)

if not exist "frontend\node_modules" (
    echo [2/3] Installing Frontend Node dependencies...
    pushd frontend
    if exist "package-lock.json" (
        call npm ci
    ) else (
        call npm install
    )
    if errorlevel 1 (
        popd
        echo [ERROR] Failed to install frontend dependencies.
        pause
        exit /b 1
    )
    popd
) else (
    echo [2/3] Frontend dependencies already installed.
)

for /f "delims=" %%i in ('python -c "import secrets; print(secrets.token_hex(16))"') do set GUARDIAN_TOKEN=%%i

echo [3/3] Starting Guardian OS servers...
echo Token: %GUARDIAN_TOKEN%
echo Backend:  http://127.0.0.1:8000
echo Frontend: http://localhost:5173
echo.

start "Guardian Backend (FastAPI)" cmd /k "cd /d ""%~dp0backend"" && set GUARDIAN_TOKEN=%GUARDIAN_TOKEN% && python -m uvicorn app.main:app --host 127.0.0.1 --port 8000"

timeout /t 2 >nul

start "Guardian Frontend (Vite React)" cmd /k "cd /d ""%~dp0frontend"" && set GUARDIAN_TOKEN=%GUARDIAN_TOKEN% && npm run dev"

timeout /t 4 >nul

echo Opening dashboard in default browser...
start http://localhost:5173
