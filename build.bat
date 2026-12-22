@echo off
call npm run typecheck && call npm test && call npm run build
if errorlevel 1 (echo Build failed.& pause& exit /b 1)
echo Build complete.
pause
