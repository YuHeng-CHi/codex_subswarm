@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "quiet="
if not "%~1"=="" set "quiet=1"
where py.exe >nul 2>&1
if not errorlevel 1 (
  for %%V in (3.15 3.14 3.13 3.12 3.11 3) do (
    py.exe -%%V -I -B -c "import sys;sys.exit(sys.version_info < (3,11))" >nul 2>&1
    if not errorlevel 1 (
      set "runner=py.exe -%%V"
      goto run
    )
  )
)
python.exe -I -B -c "import sys;sys.exit(sys.version_info < (3,11))" >nul 2>&1
if errorlevel 1 (
  echo Please install Python 3.11 or later from https://www.python.org/downloads/windows/
  if not defined quiet pause
  exit /b 1
)
set "runner=python.exe"
:run
%runner% -I -B -X utf8 "%~dp0install.py" %*
set "result=%errorlevel%"
if not defined quiet pause
exit /b %result%
