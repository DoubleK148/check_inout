@echo off
echo ========================================
echo    CLEAR CACHE & RESTART PROJECT
echo ========================================

echo.
echo [1/4] Stopping all processes...
taskkill /f /im node.exe 2>nul
timeout /t 3 /nobreak >nul

echo.
echo [2/4] Clearing browser cache...
echo Please manually clear browser cache (Ctrl+Shift+Delete)
echo Or visit: http://localhost:5173/clear-notifications.html
echo Or visit: http://localhost:5173/reset-pwa.html
timeout /t 5 /nobreak >nul

echo.
echo [3/4] Clearing frontend cache...
cd frontend
if exist node_modules rmdir /s /q node_modules
if exist package-lock.json del package-lock.json
if exist .vite rmdir /s /q .vite
cd ..

echo.
echo [4/4] Starting backend...
cd backend
start cmd /k "npm start"
cd ..

echo.
echo Waiting for backend to start...
timeout /t 5 /nobreak >nul

echo.
echo Starting frontend...
cd frontend
npm install
npm run dev

echo.
echo ========================================
echo    PROJECT RESTARTED SUCCESSFULLY!
echo ========================================
echo.
echo If you still see WebSocket errors:
echo 1. Clear browser cache completely
echo 2. Close all browser tabs
echo 3. Restart browser
echo 4. Visit: http://localhost:5173
echo.
pause
