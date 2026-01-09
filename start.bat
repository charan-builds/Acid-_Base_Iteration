@echo off
REM Start the development server
echo 🚀 Starting Virtual Chemistry Lab Dev Server...
echo Opening at http://localhost:3000
cd /d "%~dp0"
call npm run dev
pause
