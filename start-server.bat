@echo off
echo 🚀 Iniciando servidor local para o site pessoal...
echo.

REM Verifica se Python está instalado
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python não encontrado!
    echo.
    echo 📥 Para instalar Python:
    echo 1. Acesse: https://www.python.org/downloads/
    echo 2. Baixe e instale a versão mais recente
    echo 3. Certifique-se de marcar "Add Python to PATH" durante a instalação
    echo.
    pause
    exit /b 1
)

REM Verifica se os arquivos necessários existem
if not exist "index.html" (
    echo ❌ Arquivo index.html não encontrado!
    echo Certifique-se de que todos os arquivos estão na mesma pasta.
    pause
    exit /b 1
)

if not exist "styles.css" (
    echo ❌ Arquivo styles.css não encontrado!
    pause
    exit /b 1
)

if not exist "script.js" (
    echo ❌ Arquivo script.js não encontrado!
    pause
    exit /b 1
)

echo ✅ Todos os arquivos encontrados!
echo 🌐 Iniciando servidor...
echo.

REM Inicia o servidor Python
python server.py

pause

