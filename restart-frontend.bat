@echo off
echo Stopping any running frontend processes...
taskkill /f /im node.exe 2>nul
timeout /t 2 /nobreak >nul

echo Clearing node_modules cache...
cd frontend
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json

echo Installing dependencies...
npm install

echo Starting frontend server...
npm run dev
