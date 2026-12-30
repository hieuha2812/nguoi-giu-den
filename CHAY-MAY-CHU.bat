@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Nguoi giu den - may chu
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  Chua co Node.js. Tai ban LTS o https://nodejs.org, cai xong thi mo lai tep nay.
  echo.
  pause
  exit /b 1
)
if not exist node_modules\ws call npm install --omit=dev
start "" http://localhost:3000
echo  Dung dong cua so nay khi dang choi.
node server.js
pause
