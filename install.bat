@echo off
where node >nul 2>nul || (echo Install Node.js 20.11+ first.& pause& exit /b 1)
call npm install
if errorlevel 1 (echo Install failed.& pause& exit /b 1)
if not exist .env copy .env.example .env
echo Done. Configure .env, then run start.bat.
pause
