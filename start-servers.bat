@echo off
REM UIDAI Intelligence - Start Frontend and Backend

title UIDAI Intelligence - Frontend & Backend Server
color 0A

echo.
echo ============================================================
echo   UIDAI Intelligence - Full Stack Startup
echo ============================================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

REM Start Backend Server
echo [1/2] Starting Backend Server...
echo.
start "UIDAI Backend Server" cmd /k "cd server && npm run dev"

echo Waiting 3 seconds for backend to start...
timeout /t 3 /nobreak

REM Start Frontend Server
echo [2/2] Starting Frontend Server...
echo.
start "UIDAI Frontend Server" cmd /k "npm run dev"

echo.
echo ============================================================
echo   ✅ Both servers started!
echo   
echo   Backend:  http://localhost:5000
echo   Frontend: http://localhost:5173
echo   
echo   Make sure PostgreSQL is running:
echo   - Check Services (services.msc)
echo   - Start "postgresql-x64-XX" service
echo ============================================================
echo.

pause
