@echo off
REM Kill any process on port 5000
echo Checking port 5000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5000') do (
    echo Killing process %%a on port 5000...
    taskkill /PID %%a /F 2>nul
)

REM Start Backend
echo.
echo Starting Backend Server...
echo.
cd /d "c:\Users\srivi\Desktop\hackthon\backend"
call npm start

pause
