# Script PowerShell para iniciar o servidor local
Write-Host "🚀 Iniciando servidor local para o site pessoal..." -ForegroundColor Green
Write-Host ""

# Verifica se Python está instalado
try {
    $pythonVersion = python --version 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "Python não encontrado"
    }
    Write-Host "✅ Python encontrado: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Python não encontrado!" -ForegroundColor Red
    Write-Host ""
    Write-Host "📥 Para instalar Python:" -ForegroundColor Yellow
    Write-Host "1. Acesse: https://www.python.org/downloads/" -ForegroundColor Cyan
    Write-Host "2. Baixe e instale a versão mais recente" -ForegroundColor Cyan
    Write-Host "3. Certifique-se de marcar 'Add Python to PATH' durante a instalação" -ForegroundColor Cyan
    Write-Host ""
    Read-Host "Pressione Enter para sair"
    exit 1
}

# Verifica se os arquivos necessários existem
$requiredFiles = @("index.html", "styles.css", "script.js")
$missingFiles = @()

foreach ($file in $requiredFiles) {
    if (-not (Test-Path $file)) {
        $missingFiles += $file
    }
}

if ($missingFiles.Count -gt 0) {
    Write-Host "❌ Arquivos não encontrados: $($missingFiles -join ', ')" -ForegroundColor Red
    Write-Host "Certifique-se de que todos os arquivos estão na mesma pasta." -ForegroundColor Yellow
    Read-Host "Pressione Enter para sair"
    exit 1
}

Write-Host "✅ Todos os arquivos encontrados!" -ForegroundColor Green
Write-Host "🌐 Iniciando servidor..." -ForegroundColor Cyan
Write-Host ""

# Inicia o servidor Python
try {
    python server.py
} catch {
    Write-Host "❌ Erro ao iniciar o servidor: $_" -ForegroundColor Red
    Read-Host "Pressione Enter para sair"
}

