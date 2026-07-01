@echo off
setlocal EnableDelayedExpansion
color 1F
cls

:: ================================================================
::  HSE MANAGEMENT SYSTEM — INSTALLER
::  Developed by M de Wet
::  Run this BAT from the SAME folder as index.html, css\ and js\
::  No admin rights required.
:: ================================================================

echo.
echo  ================================================================
echo   HSE MANAGEMENT SYSTEM  -  INSTALLER
echo   Developed by M de Wet
echo  ================================================================
echo.
echo  This installer will:
echo    1.  Create the HSE System folder in your Documents
echo    2.  Copy all application files
echo    3.  Create a Desktop shortcut
echo    4.  Open the system in your browser
echo.
echo  No internet required.  No admin rights needed.
echo  All data stays on this computer only.
echo.
pause

:: ----------------------------------------------------------------
::  SOURCE  (folder this BAT lives in)
:: ----------------------------------------------------------------
set "SRC=%~dp0"
if "%SRC:~-1%"=="\" set "SRC=%SRC:~0,-1%"

:: ----------------------------------------------------------------
::  DESTINATION
:: ----------------------------------------------------------------
set "DEST=%USERPROFILE%\Documents\HSE_System"
if not "%~1"=="" set "DEST=%~1"

echo.
echo  Source      : %SRC%
echo  Destination : %DEST%
echo.

:: ----------------------------------------------------------------
::  STEP 1  -  Create folder structure
:: ----------------------------------------------------------------
echo [1/4]  Creating folders...

for %%D in (
    "%DEST%"
    "%DEST%\css"
    "%DEST%\js"
    "%DEST%\data"
    "%DEST%\backups"
    "%DEST%\exports"
    "%DEST%\uploads"
) do (
    if not exist %%D mkdir %%D
)

if errorlevel 1 (
    echo  ERROR: Cannot create folders. Check write permissions.
    pause
    exit /b 1
)
echo  Folders OK.

:: ----------------------------------------------------------------
::  STEP 2  -  Copy files using xcopy (robust, no quoting issues)
:: ----------------------------------------------------------------
echo.
echo [2/4]  Copying files...

set "COPYERR=0"

if exist "%SRC%\index.html" (
    xcopy /Y /Q "%SRC%\index.html" "%DEST%\" > nul
    echo  OK  index.html
) else ( echo  MISSING: index.html & set "COPYERR=1" )

if exist "%SRC%\css\style.css" (
    xcopy /Y /Q "%SRC%\css\style.css" "%DEST%\css\" > nul
    echo  OK  css\style.css
) else ( echo  MISSING: css\style.css & set "COPYERR=1" )

if exist "%SRC%\js\core.js" (
    xcopy /Y /Q "%SRC%\js\core.js" "%DEST%\js\" > nul
    echo  OK  js\core.js
) else ( echo  MISSING: js\core.js & set "COPYERR=1" )

if exist "%SRC%\js\setup.js" (
    xcopy /Y /Q "%SRC%\js\setup.js" "%DEST%\js\" > nul
    echo  OK  js\setup.js
) else ( echo  MISSING: js\setup.js & set "COPYERR=1" )

if exist "%SRC%\js\dashboard.js" (
    xcopy /Y /Q "%SRC%\js\dashboard.js" "%DEST%\js\" > nul
    echo  OK  js\dashboard.js
) else ( echo  MISSING: js\dashboard.js & set "COPYERR=1" )

if exist "%SRC%\js\modules.js" (
    xcopy /Y /Q "%SRC%\js\modules.js" "%DEST%\js\" > nul
    echo  OK  js\modules.js
) else ( echo  MISSING: js\modules.js & set "COPYERR=1" )

if exist "%SRC%\js\modules2.js" (
    xcopy /Y /Q "%SRC%\js\modules2.js" "%DEST%\js\" > nul
    echo  OK  js\modules2.js
) else ( echo  MISSING: js\modules2.js & set "COPYERR=1" )

if exist "%SRC%\js\reports.js" (
    xcopy /Y /Q "%SRC%\js\reports.js" "%DEST%\js\" > nul
    echo  OK  js\reports.js
) else ( echo  MISSING: js\reports.js & set "COPYERR=1" )

if exist "%SRC%\js\extras.js" (
    xcopy /Y /Q "%SRC%\js\extras.js" "%DEST%\js\" > nul
    echo  OK  js\extras.js
) else ( echo  MISSING: js\extras.js & set "COPYERR=1" )

if exist "%SRC%\js\report-style.js" (
    xcopy /Y /Q "%SRC%\js\report-style.js" "%DEST%\js\" > nul
    echo  OK  js\report-style.js
) else ( echo  MISSING: js\report-style.js & set "COPYERR=1" )

if "%COPYERR%"=="1" (
    echo.
    echo  ================================================================
    echo   FILE COPY ERROR
    echo   Ensure INSTALL_HSE.bat is in the SAME folder as:
    echo     index.html
    echo     css\style.css
    echo     js\core.js        js\setup.js      js\dashboard.js
    echo     js\modules.js     js\modules2.js   js\reports.js
    echo     js\extras.js      js\report-style.js
    echo  ================================================================
    pause
    exit /b 1
)

:: Write README
(
echo HSE MANAGEMENT SYSTEM
echo =====================
echo Developed by M de Wet
echo.
echo HOW TO OPEN:
echo   Desktop shortcut: HSE System
echo   OR open %DEST%\index.html in Chrome or Edge
echo.
echo FIRST TIME:
echo   1. Open the system
echo   2. Go to System Setup in the left menu
echo   3. Enter your system name, company details and branding
echo   4. Define your departments, work areas, permit types,
echo      inspection types, document types, contractor checklist
echo      items, induction sections and reward types
echo   5. Save and start using the system
echo.
echo MODULES:
echo   System Setup          Dashboard
echo   Risk Register         Legal Register
echo   Legal Appointments    Incidents
echo   Inspections           Permit to Work
echo   Audits                NCR / Corrective Actions
echo   Checklists            PPE Register
echo   Training              Medical Surveillance
echo   Personnel Register    Inductions
echo   HSE Rewards           Environmental Monitoring
echo   Emergency Prep        SHE Committee
echo   Contractors           Document Register
echo   Document Uploads      Custom Registers
echo   Monthly Report        Annual Report
echo.
echo EXPORTS (fully offline - no internet needed):
echo   PDF   - opens print dialog - choose Save as PDF
echo   Word  - .doc opens in Word or LibreOffice
echo   Excel - .xls SpreadsheetML opens in Excel
echo   Print - direct browser print
echo.
echo DATA:
echo   Stored in browser localStorage on this PC only.
echo   Use Backup in the sidebar to save .json backups.
echo   Store backups in: %DEST%\backups\
echo.
echo DEVELOPED BY M DE WET
echo.
) > "%DEST%\README.txt"
echo  README.txt written.

:: ----------------------------------------------------------------
::  STEP 3  -  Desktop shortcut
:: ----------------------------------------------------------------
echo.
echo [3/4]  Creating Desktop shortcut...

powershell -NoProfile -ExecutionPolicy Bypass -Command "$ws=New-Object -ComObject WScript.Shell;$s=$ws.CreateShortcut([System.IO.Path]::Combine($env:USERPROFILE,'Desktop','HSE System.lnk'));$s.TargetPath='%DEST%\index.html';$s.WorkingDirectory='%DEST%';$s.Description='HSE Management System - Developed by M de Wet';$s.Save()"

if exist "%USERPROFILE%\Desktop\HSE System.lnk" (
    echo  Shortcut created on Desktop.
) else (
    echo  NOTE: Shortcut not created - open manually:
    echo  %DEST%\index.html
)

:: ----------------------------------------------------------------
::  STEP 4  -  Verify and launch
:: ----------------------------------------------------------------
echo.
echo [4/4]  Verifying installation...

set "ERRS=0"
for %%F in (
    index.html
    css\style.css
    js\core.js
    js\setup.js
    js\dashboard.js
    js\modules.js
    js\modules2.js
    js\reports.js
    js\extras.js
    js\report-style.js
    README.txt
) do (
    if exist "%DEST%\%%F" (
        echo  OK       %%F
    ) else (
        echo  MISSING  %%F
        set /a ERRS+=1
    )
)

echo.
if %ERRS% gtr 0 (
    echo  ================================================================
    echo   INSTALL INCOMPLETE  --  %ERRS% file(s) missing
    echo  ================================================================
    pause
    exit /b 1
)

echo  ================================================================
echo   INSTALLATION COMPLETE
echo.
echo   Location : %DEST%
echo   Shortcut : Desktop  HSE System
echo   Backups  : %DEST%\backups\
echo   Uploads  : %DEST%\uploads\
echo.
echo   NEXT STEP:
echo   Open System Setup and configure your lists before using.
echo.
echo   Developed by M de Wet
echo  ================================================================
echo.

timeout /t 2 /nobreak > nul
start "" "%DEST%\index.html"

echo  Press any key to close this window.
pause > nul
exit /b 0
