@echo off
setlocal
cd /d "%~dp0"
title GradeLab AI 3.0
if not exist "static\app.js" goto extract
if not exist "app.py" goto extract
if not exist "requirements.txt" goto extract
if exist ".venv\Scripts\python.exe" goto packages
echo Looking for Python 3.13 or 3.12...
for %%V in (3.13 3.12 3.11) do (
 py -%%V -c "import sys" >nul 2>&1
 if not errorlevel 1 (
  py -%%V -m venv .venv
  goto packages
 )
)
python -m venv .venv
:packages
if not exist ".venv\Scripts\python.exe" goto missing
echo Installing libraries. Internet is needed the first time.
".venv\Scripts\python.exe" -m pip install -r requirements.txt
if errorlevel 1 goto failed
".venv\Scripts\python.exe" app.py %*
if errorlevel 1 goto failed
exit /b 0
:extract
echo Extract the whole ZIP first. Keep START.bat in the folder with app.py.
goto failed
:missing
echo Install 64-bit Python 3.13 with pip and retry.
:failed
echo Take a screenshot of the error above.
pause
exit /b 1
