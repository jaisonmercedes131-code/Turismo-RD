@echo off
REM Script de inicio para ViajaMundo - Windows
REM Haz doble clic o ejecuta en cmd.exe

setlocal enabledelayedexpansion

echo ╔════════════════════════════════════════════╗
echo ║     ViajaMundo - Setup Script (Windows)    ║
echo ║     Agencia de Turismo Profesional         ║
echo ╚════════════════════════════════════════════╝
echo.

REM Verificar Python
python --version >nul 2>&1
if !errorlevel! equ 0 (
    echo ✓ Python encontrado
    set PYTHON=python
) else (
    echo ✗ Python no está instalado
    echo   Descárgalo desde: https://www.python.org
    pause
    exit /b 1
)

REM Verificar Node.js
node --version >nul 2>&1
if !errorlevel! equ 0 (
    echo ✓ Node.js encontrado
    for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
    echo   Versión: !NODE_VERSION!
)

echo.
echo Opciones:
echo 1. Iniciar servidor con Python (recomendado)
echo 2. Iniciar servidor con Node.js
echo 3. Ver archivos del proyecto
echo 4. Abrir en Explorer
echo 5. Limpiar cache
echo 6. Salir
echo.

set /p option="Selecciona una opción (1-6): "

if "%option%"=="1" (
    echo.
    echo ▶ Iniciando servidor Python en http://localhost:8000
    echo   Presiona Ctrl+C para detener
    echo.
    python -m http.server 8000
) else if "%option%"=="2" (
    echo.
    node --version >nul 2>&1
    if !errorlevel! equ 0 (
        echo ▶ Iniciando servidor con NPX
        echo   http://localhost:8080
        npx http-server
    ) else (
        echo ✗ Node.js no está instalado
        pause
        exit /b 1
    )
) else if "%option%"=="3" (
    echo.
    echo Archivos del proyecto:
    echo.
    dir /b
    echo.
    pause
) else if "%option%"=="4" (
    echo.
    echo ▶ Abriendo carpeta...
    start .
) else if "%option%"=="5" (
    echo.
    echo ▶ Limpiando cache...
    del /f /s /q Thumbs.db >nul 2>&1
    del /f /s /q .DS_Store >nul 2>&1
    echo ✓ Cache limpio
    pause
) else if "%option%"=="6" (
    echo Adiós!
    exit /b 0
) else (
    echo Opción no válida
    pause
    exit /b 1
)

echo.
echo ✓ Completado
pause
