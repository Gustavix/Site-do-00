@echo off
echo 🚀 Instalando dependências e iniciando servidor com banco de dados...
echo.

REM Verifica se Node.js está instalado
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js não encontrado!
    echo.
    echo 📥 Para instalar Node.js:
    echo 1. Acesse: https://nodejs.org/
    echo 2. Baixe e instale a versão LTS (recomendada)
    echo 3. Reinicie o terminal após a instalação
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js encontrado!
echo.

REM Instala as dependências
echo 📦 Instalando dependências...
npm install

if %errorlevel% neq 0 (
    echo ❌ Erro ao instalar dependências!
    pause
    exit /b 1
)

echo.
echo ✅ Dependências instaladas com sucesso!
echo.

REM Inicia o servidor
echo 🌐 Iniciando servidor com banco de dados...
echo.
echo 📊 O servidor irá:
echo    - Criar um banco de dados SQLite (contacts.db)
echo    - Salvar todos os contatos do formulário
echo    - Fornecer API para gerenciar contatos
echo    - Servir o site em http://localhost:3000
echo.

node server-node.js

pause
