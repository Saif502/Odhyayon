@echo off
setlocal
title Odhyayon - BCS Preparation
cd /d "%~dp0" || goto fail
where node >nul 2>&1 || goto missing
where npm >nul 2>&1 || goto missing
node -e "const [a,b]=process.versions.node.split('.').map(Number); if(a<22 || a===22 && b<13) process.exit(1)"
if errorlevel 1 goto missing
if exist "node_modules\.bin\vite.cmd" goto ready
echo Installing packages. Please keep this window open.
call npm ci --no-fund --no-audit
if errorlevel 1 goto fail
:ready
call npm run check
if errorlevel 1 goto fail
echo Sign in with Google in the browser. Press Ctrl+C here to stop.
call npm run dev -- --host localhost --open
if errorlevel 1 goto fail
exit /b 0
:missing
echo Please install Node.js 24 from https://nodejs.org/ and run this file again.
pause
exit /b 1
:fail
echo Could not start. Check the message above and read START-HERE.txt.
pause
exit /b 1
