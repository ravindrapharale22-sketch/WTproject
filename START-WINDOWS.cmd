@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 20 or newer, then run this file again.
  pause
  exit /b 1
)
if not exist node_modules (
  call npm ci
  if errorlevel 1 goto failure
)
call npm run build
if errorlevel 1 goto failure
echo Open http://localhost:3000 in your browser.
call npm start
if errorlevel 1 goto failure
exit /b 0
:failure
echo Startup failed. See the error above or README.md.
pause
exit /b 1
