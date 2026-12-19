@echo off
cd /d "%~dp0"
where py >nul 2>&1
if errorlevel 1 (
 python assets\tools\update.py
) else (
 py -3 assets\tools\update.py
)
if errorlevel 1 (echo Kiem tra Python 3.10+ va thu lai.) else (echo Da cap nhat sw.js. Hay dang kem sw.js va tep tu vung da sua.)
pause
