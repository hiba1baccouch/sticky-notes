@echo off
echo ============================================
echo   Sticky Notes App - Auto Setup Script
echo ============================================
echo.

:: Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [1/3] Checking Node.js version...
node --version

echo.
echo [2/3] Installing dependencies...
call npm install

if %ERRORLEVEL% neq 0 (
    echo ERROR: Failed to install dependencies!
    pause
    exit /b 1
)

echo.
echo [3/3] Building shared package...
call npm run build:shared

echo.
echo ============================================
echo   Setup Complete!
echo ============================================
echo.
echo To run the desktop app:
echo   npm run dev:desktop
echo.
echo To build the Chrome extension:
echo   npm run build:extension
echo.
pause
