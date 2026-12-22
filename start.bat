@echo off
if not exist .env (echo Configure .env first.& pause& exit /b 1)
call npm run dev
