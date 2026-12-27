@echo off
setlocal
title WorkSphere Project Launcher

set "ROOT_DIR=%~dp0"
set "BACKEND_DIR=%ROOT_DIR%backend"
set "FRONTEND_DIR=%ROOT_DIR%frontend"

echo ================================================
echo   Starting WorkSphere (Backend + Frontend)
echo ================================================
echo.

if not exist "%BACKEND_DIR%\.env" (
    echo [Note] backend\.env not found. Copy backend\.env.example to backend\.env for Neon PostgreSQL.
    echo.
)

if not exist "%FRONTEND_DIR%\node_modules" (
    echo [Setup] Installing frontend dependencies...
    pushd "%FRONTEND_DIR%"
    call npm install
    popd
    echo.
)

echo [1/3] Starting Spring Boot Backend on http://localhost:8080 ...
start "WorkSphere Backend (Spring Boot)" cmd /k "cd /d "%BACKEND_DIR%" && mvnw.cmd spring-boot:run"

echo [2/3] Starting React Frontend on http://localhost:5173 ...
start "WorkSphere Frontend (Vite)" cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev"

echo [3/3] Opening http://localhost:5173 in your browser...
timeout /t 4 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo Both servers are launching in separate windows.
echo Close those two terminal windows when you want to stop the project.
endlocal
