@echo off
title HomeFast 24H Remote Preview
echo ========================================================
echo Starting HomeFast Server + Cloudflare Global Edge Tunnel
echo ========================================================
cd /d "%~dp0"

start cmd /k "npm run dev"
timeout /t 3 /nobreak >nul

start cmd /k ""%USERPROFILE%\.gemini\antigravity-ide\scratch\cloudflared.exe" tunnel --url http://localhost:3000"
echo.
echo Server and Cloudflare Tunnel launched!
echo The tunnel URL will be printed in the Cloudflare window.
echo Keep both windows open to maintain 24-hour remote preview.
pause
