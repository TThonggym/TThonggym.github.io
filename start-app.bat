@echo off
cd /d "%~dp0"
netstat -ano | findstr ":3456" | findstr "LISTENING" >nul 2>&1
if %errorlevel%==0 (
  echo IronLab GymCoach dang chay san tai http://localhost:3456
  start "" "http://localhost:3456"
  exit /b 0
)
echo Dang khoi dong IronLab GymCoach tai http://localhost:3456 ...
start "" /b cmd /c "timeout /t 2 /nobreak >nul & start \"\" \"http://localhost:3456\""
node --no-warnings server.js
pause
