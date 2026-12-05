@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
    set "PYTHON_CMD=py"
) else (
    where python >nul 2>nul
    if %errorlevel%==0 (
        set "PYTHON_CMD=python"
    ) else (
        echo Python 3 was not found. Please install Python 3 and try again.
        pause
        exit /b 1
    )
)
echo Starting Darsh Portfolio server on port 8010...
start "Darsh Portfolio Server" /min %PYTHON_CMD% run_portfolio_server.py
timeout /t 2 /nobreak >nul
start "" http://localhost:8010/
echo.
echo Website: http://localhost:8010/
echo Admin:   http://localhost:8010/admin-local/
echo.
echo This is the FIXED server with direct JSON saving.
echo Keep the server window running. Close it to stop the server.
endlocal
