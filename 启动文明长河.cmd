@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo 请安装 Node.js 22.12 或更新版本，然后再次运行本文件。
  pause
  exit /b 1
)
node scripts/serve.mjs --open
if errorlevel 1 pause
