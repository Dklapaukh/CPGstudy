@echo off
rem Starts the backup (docs/backups.md). The first time, it fetches the one package it needs.
title Up to Scratch backup
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed yet. Get the LTS version from https://nodejs.org, then open this again.
  pause
  exit /b 1
)
if not exist node_modules\pg call npm ci --omit=dev --ignore-scripts --no-fund --no-audit
if errorlevel 1 (
  echo The set-up did not finish. Check the internet connection, then open this again.
  pause
  exit /b 1
)
node backup.js
echo.
pause
