@echo off
title Christmas Days - Champ Studio Standalone EXE Builder
echo ======================================================
echo   Christmas Days - Single Standalone EXE Builder
echo   Studio: Champ Studio  ^|  Dev: wtfchampion
echo ======================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed. Please install Node.js LTS from https://nodejs.org/
    pause
    exit /b 1
)

if exist "logo.png" (
    echo [1/4] Syncing studio logo.png into public\logo.png...
    copy /Y "logo.png" "public\logo.png" >nul
)

echo [2/4] Installing dependencies and building game assets...
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
)

call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Vite build failed.
    pause
    exit /b 1
)

echo [3/4] Packaging single standalone Christmas-Days.exe...
call npm install --no-save electron electron-builder
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install electron-builder.
    pause
    exit /b 1
)

call npx electron-builder --win portable --config electron-builder.json
if %errorlevel% neq 0 (
    echo [ERROR] EXE packaging failed.
    pause
    exit /b 1
)

echo.
echo [4/4] Done! Single standalone EXE created:
echo       release\Christmas-Days.exe
if exist "release" start "" "release"
pause
