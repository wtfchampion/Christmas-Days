@echo off
title Christmas Days - Clean Build Cache
echo ======================================================
echo   Christmas Days - Clean Build ^& Electron Caches
echo   Studio: Champ Studio  ^|  Dev: wtfchampion
echo ======================================================
echo.

echo [1/4] Removing dist and release output folders...
if exist "dist" rmdir /S /Q "dist"
if exist "release" rmdir /S /Q "release"

echo [2/4] Removing Vite and Node build caches...
if exist ".vite" rmdir /S /Q ".vite"
if exist "node_modules\.vite" rmdir /S /Q "node_modules\.vite"
if exist "node_modules\.cache" rmdir /S /Q "node_modules\.cache"

echo [3/4] Cleaning Electron and electron-builder local caches...
if exist "%LOCALAPPDATA%\electron\Cache" rmdir /S /Q "%LOCALAPPDATA%\electron\Cache"
if exist "%LOCALAPPDATA%\electron-builder\Cache" rmdir /S /Q "%LOCALAPPDATA%\electron-builder\Cache"

echo [4/4] Cleaning temporary electron-builder staging folders...
for /d %%D in ("%TEMP%\electron-builder-*") do rmdir /S /Q "%%D"
for /d %%D in ("%TEMP%\t-*") do (
    if exist "%%D\Christmas-Days.exe" rmdir /S /Q "%%D"
)

echo.
echo All build caches cleaned! You can now run build-exe.bat for a fresh build.
pause
