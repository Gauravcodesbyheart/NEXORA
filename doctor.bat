@echo off
setlocal EnableDelayedExpansion
title NEXORA - Startup Doctor
cd /d "%~dp0"
color 0B

echo ============================================================
echo   NEXORA - Startup Doctor
echo   (works no matter which folder you double-click it from)
echo ============================================================
echo.

REM ---------- Node check ----------
where node >nul 2>nul
if errorlevel 1 (
  color 0C
  echo [X] Node.js is not installed or not on PATH.
  echo     Install the LTS version from https://nodejs.org, close this window,
  echo     open a NEW terminal and run doctor.bat again.
  echo.
  pause
  exit /b 1
)
for /f "delims=" %%v in ('node -v') do echo Node.js found: %%v
echo.

REM ---------- Locate the API folder ----------
if exist "server\utils\doctor.js" (
  set "SRV=%CD%\server"
) else if exist "utils\doctor.js" (
  set "SRV=%CD%"
) else (
  color 0C
  echo [X] Could not find the project files.
  echo     Put doctor.bat in the NEXORA folder - the one that contains "server" and "client" -
  echo     and run it again from there.
  echo.
  pause
  exit /b 1
)
echo Project folder: !SRV!
echo.

REM ---------- Dependencies first (the doctor needs the server folder intact) ----------
if not exist "!SRV!\node_modules\express\package.json" (
  echo [i] Backend dependencies are missing - installing now ^(2-5 minutes, once^)...
  pushd "!SRV!"
  call npm install --no-audit --no-fund
  set "RC=!errorlevel!"
  popd
  if not "!RC!"=="0" (
    color 0C
    echo [X] npm install failed. Check your internet connection, then run doctor.bat again.
    pause
    exit /b 1
  )
  echo.
)

REM ---------- Run the doctor directly with node (never depends on npm scripts) ----------
echo Running the checks...
echo.
node "!SRV!\utils\doctor.js"
set "RC=!errorlevel!"
echo.

if not "!RC!"=="0" (
  color 0E
  echo The doctor exited with code !RC! - read the [FAIL] lines and their "fix:" hints above.
) else (
  color 0A
  echo Next: double-click local-start.bat to install, start and open NEXORA in one step.
)

echo.
pause
