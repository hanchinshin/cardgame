@echo off
setlocal

cd /d "%~dp0"

where node.exe >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found on PATH.
  echo Install Node.js, then run this file again.
  pause
  exit /b 1
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo npm was not found on PATH.
  echo Reinstall Node.js with npm enabled, then run this file again.
  pause
  exit /b 1
)

if not exist node_modules (
  echo node_modules was not found. Installing dependencies from npmjs...
  call npm.cmd install --registry=https://registry.npmjs.org/
  if errorlevel 1 (
    echo Dependency install failed.
    pause
    exit /b 1
  )
)

start "" /b cmd /c "timeout /t 2 /nobreak >nul && start "" http://127.0.0.1:5173/"

echo Starting Texas Hold'em at http://127.0.0.1:5173/
echo Keep this window open while playing.
echo.

call npm.cmd run dev -- --host 127.0.0.1 --port 5173

echo.
echo Server stopped.
pause
