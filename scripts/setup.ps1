# Modify Setup Script - Node.js Backend
# Configura o ambiente de desenvolvimento completo

param(
    [switch]$SkipDB = $false
)

Write-Host "🚀 Configurando ambiente Modify..." -ForegroundColor Green

function Write-Status {
    param([string]$Message)
    Write-Host "✅ $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "⚠️  $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "❌ $Message" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ️  $Message" -ForegroundColor Blue
}

# Verificar se Node.js está instalado
try {
    $nodeVersion = node --version
    $versionNumber = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
    
    if ($versionNumber -lt 18) {
        Write-Error "Node.js versão 18+ é necessária. Versão atual: $nodeVersion"
        exit 1
    }
    
    Write-Status "Node.js $nodeVersion encontrado"
} catch {
    Write-Error "Node.js não encontrado. Instale Node.js 18+ primeiro."
    exit 1
}

# Verificar se PostgreSQL está instalado
$postgresInstalled = $false
try {
    psql --version | Out-Null
    $postgresInstalled = $true
    Write-Status "PostgreSQL encontrado"
} catch {
    Write-Warning "PostgreSQL não encontrado. Instale PostgreSQL 12+ para usar o backend."
    Write-Info "Continuando sem configuração de banco..."
    $SkipDB = $true
}

# Instalar dependências do projeto principal
Write-Info "Instalando dependências do projeto principal..."
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Error "Erro ao instalar dependências do projeto principal"
    exit 1
}
Write-Status "Dependências do projeto principal instaladas"

# Configurar backend Node.js
Write-Info "Configurando backend Node.js..."
Set-Location backendNode

# Instalar dependências do backend
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Error "Erro ao instalar dependências do backend"
    exit 1
}
Write-Status "Dependências do backend instaladas"

# Configurar variáveis de ambiente
if (-not (Test-Path .env)) {
    Write-Info "Criando arquivo .env..."
    
    # Gerar JWT secret
    $JWT_SECRET = [System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((New-Guid).ToString()))
    
    $envContent = @"
# Configuração do Servidor
NODE_ENV=development
PORT=3333

# Configuração do Banco de Dados PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=modify_db
DB_USER=postgres
DB_PASS=password

# JWT Secret
JWT_SECRET=$JWT_SECRET
JWT_EXPIRES_IN=7d

# URLs do Frontend
FRONTEND_URL=http://localhost:3000

# Upload de Arquivos
UPLOAD_PATH=uploads/
MAX_FILE_SIZE=10485760

# Email (opcional)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password

# Redis (opcional)
REDIS_URL=redis://localhost:6379

# Logs
LOG_LEVEL=info
"@
    
    $envContent | Out-File -FilePath .env -Encoding UTF8
    Write-Status "Arquivo .env criado"
} else {
    Write-Info "Arquivo .env já existe"
}

# Configurar banco de dados (se PostgreSQL estiver disponível)
if (-not $SkipDB -and $postgresInstalled) {
    Write-Info "Configurando banco de dados..."
    
    # Criar banco de dados
    try {
        createdb modify_db 2>$null
        Write-Status "Banco modify_db criado"
    } catch {
        Write-Warning "Banco modify_db já existe ou erro ao criar"
    }
    
    # Executar migrações
    try {
        npm run migrate
        if ($LASTEXITCODE -eq 0) {
            Write-Status "Migrações executadas com sucesso"
            
            # Executar seeds
            try {
                npm run seed
                if ($LASTEXITCODE -eq 0) {
                    Write-Status "Seeds executados com sucesso"
                } else {
                    Write-Warning "Erro ao executar seeds (opcional)"
                }
            } catch {
                Write-Warning "Erro ao executar seeds (opcional)"
            }
        } else {
            Write-Warning "Erro ao executar migrações. Configure o banco manualmente."
        }
    } catch {
        Write-Warning "Erro ao executar migrações. Configure o banco manualmente."
    }
} else {
    Write-Warning "Configuração de banco pulada. Configure PostgreSQL e execute:"
    Write-Info "cd backendNode; npm run migrate; npm run seed"
}

Set-Location ..

# Criar diretórios necessários
Write-Info "Criando diretórios necessários..."
New-Item -ItemType Directory -Force -Path "backendNode/uploads" | Out-Null
New-Item -ItemType Directory -Force -Path "backendNode/logs" | Out-Null
Write-Status "Diretórios criados"

# Configurar Git hooks (se git estiver disponível)
if (Get-Command git -ErrorAction SilentlyContinue) {
    if (Test-Path .git) {
        Write-Info "Configurando Git hooks..."
        try {
            npx husky install
            Write-Status "Git hooks configurados"
        } catch {
            Write-Warning "Erro ao configurar husky"
        }
    }
}

Write-Host ""
Write-Status "🎉 Configuração concluída!"
Write-Host ""
Write-Info "Para iniciar o desenvolvimento:"
Write-Host "1. npm run dev (inicia frontend + packages)"
Write-Host "2. npm run dev:backend (inicia apenas backend)"
Write-Host "3. Acesse http://localhost:3000 (web) ou http://localhost:3333/health (API)"
Write-Host ""

if ($SkipDB) {
    Write-Warning "⚠️  Lembre-se de configurar PostgreSQL para usar o backend completo"
}

Write-Info "📚 Documentação completa: README.md" 