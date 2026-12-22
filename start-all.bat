@echo off
setlocal
where node >nul 2>nul || (echo Install Node.js 20.11+ first.& pause& exit /b 1)
if not exist .env copy .env.example .env >nul
if not exist node_modules (
  echo Installing SKINOVA backend dependencies...
  call npm install
  if errorlevel 1 (echo Backend install failed.& pause& exit /b 1)
)
if not exist dashboard\node_modules (
  echo Installing dashboard dependencies...
  call npm run dashboard:install
  if errorlevel 1 (echo Dashboard install failed.& pause& exit /b 1)
)
start "SKINOVA API" cmd /k "npm run dev"
start "SKINOVA Dashboard" cmd /k "npm run dashboard:dev"
timeout /t 3 >nul
start http://localhost:5173
echo.
echo SKINOVA is starting. Keep both terminal windows open.
echo Dashboard: http://localhost:5173
echo API health: http://localhost:3000/health
