# =============================================================================
# MODIFY - Setup Script for Windows PowerShell
# =============================================================================
# Initial setup for the entire monorepo on Windows

$ErrorActionPreference = "Stop"

Write-Host "🚀 Starting Modify setup..." -ForegroundColor Blue

# =============================================================================
# HELPER FUNCTIONS
# =============================================================================
function Write-Step {
    param($Message)
    Write-Host "==> $Message" -ForegroundColor Blue
}

function Write-Success {
    param($Message)
    Write-Host "✓ $Message" -ForegroundColor Green
}

function Write-Warning {
    param($Message)
    Write-Host "⚠ $Message" -ForegroundColor Yellow
}

function Write-Error {
    param($Message)
    Write-Host "✗ $Message" -ForegroundColor Red
}

# =============================================================================
# CHECK PREREQUISITES
# =============================================================================
Write-Step "Checking prerequisites..."

# Check Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error "Node.js is not installed. Please install Node.js 18+"
    exit 1
}

$nodeVersion = (node --version) -replace "v", ""
$majorVersion = ($nodeVersion -split "\.")[0]
if ([int]$majorVersion -lt 18) {
    Write-Error "Node.js version must be 18 or higher. Current: $(node --version)"
    exit 1
}

Write-Success "Node.js $(node --version) found"

# Check Python
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Error "Python is not installed. Please install Python 3.11+"
    exit 1
}

$pythonVersion = python --version
Write-Success "$pythonVersion found"

# Check Docker
if (Get-Command docker -ErrorAction SilentlyContinue) {
    Write-Success "Docker found"
} else {
    Write-Warning "Docker not found. Some features may not work."
}

# =============================================================================
# SETUP ENVIRONMENT
# =============================================================================
Write-Step "Setting up environment variables..."

if (-not (Test-Path ".env")) {
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env"
        Write-Success "Created .env from .env.example"
        Write-Warning "Please edit .env with your actual values"
    } else {
        Write-Warning ".env.example not found. Creating basic .env"
        $envContent = @"
NODE_ENV=development
DATABASE_URL=postgresql://modify_user:password@localhost:5432/modify_db
DJANGO_SECRET_KEY=$([System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((New-Guid).ToString())))
JWT_SECRET_KEY=$([System.Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes((New-Guid).ToString())))
"@
        Set-Content -Path ".env" -Value $envContent
    }
} else {
    Write-Success ".env already exists"
}

# =============================================================================
# INSTALL DEPENDENCIES
# =============================================================================
Write-Step "Installing dependencies..."

Write-Step "Installing root dependencies..."
npm install
Write-Success "Root dependencies installed"

# =============================================================================
# SETUP BACKEND
# =============================================================================
Write-Step "Setting up backend..."

if (-not (Test-Path "backend")) {
    Write-Warning "Backend directory not found. Creating structure..."
    New-Item -ItemType Directory -Path "backend" -Force
}

Set-Location "backend"

# Create virtual environment
if (-not (Test-Path "venv")) {
    Write-Step "Creating Python virtual environment..."
    python -m venv venv
    Write-Success "Virtual environment created"
}

# Activate virtual environment and install dependencies
if (Test-Path "requirements.txt") {
    Write-Step "Installing Python dependencies..."
    & ".\venv\Scripts\activate.ps1"
    pip install -r requirements.txt
    Write-Success "Python dependencies installed"
} else {
    Write-Warning "requirements.txt not found in backend/"
}

Set-Location ".."

# =============================================================================
# SETUP DATABASE (Docker)
# =============================================================================
Write-Step "Setting up database..."

if (Get-Command docker -ErrorAction SilentlyContinue) {
    Write-Step "Starting PostgreSQL with Docker..."
    
    # Check if container already exists
    $containerExists = docker ps -a --filter "name=modify-postgres" --format "{{.Names}}"
    if ($containerExists -eq "modify-postgres") {
        Write-Step "Starting existing PostgreSQL container..."
        docker start modify-postgres
    } else {
        Write-Step "Creating new PostgreSQL container..."
        docker run -d `
            --name modify-postgres `
            -e POSTGRES_DB=modify_db `
            -e POSTGRES_USER=modify_user `
            -e POSTGRES_PASSWORD=password `
            -p 5432:5432 `
            postgres:14
    }
    Write-Success "PostgreSQL started with Docker"
} else {
    Write-Warning "Docker not found. Please install PostgreSQL manually."
}

# =============================================================================
# SETUP FRONTEND PACKAGES
# =============================================================================
Write-Step "Setting up frontend packages..."

# Build shared packages
Write-Step "Building shared packages..."
npm run build --if-present
Write-Success "Packages setup completed"

# =============================================================================
# FINAL SETUP
# =============================================================================
Write-Step "Final setup steps..."

# Create necessary directories
$directories = @("backend\media", "backend\static", "logs")
foreach ($dir in $directories) {
    if (-not (Test-Path $dir)) {
        New-Item -ItemType Directory -Path $dir -Force
    }
}

Write-Success "Directory structure created"

# =============================================================================
# COMPLETION MESSAGE
# =============================================================================
Write-Host ""
Write-Host "🎉 Setup completed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:"
Write-Host "1. Edit .env with your actual values"
Write-Host "2. Run 'npm run dev' to start development"
Write-Host "3. Visit http://localhost:3000 for web app"
Write-Host "4. Visit http://localhost:8000/admin for Django admin"
Write-Host ""
Write-Host "Available commands:"
Write-Host "  npm run dev          # Start all services"
Write-Host "  npm run dev:web      # Start only web app"
Write-Host "  npm run dev:mobile   # Start only mobile app"
Write-Host "  npm run dev:backend  # Start only backend"
Write-Host "  npm run test         # Run all tests"
Write-Host "  npm run lint         # Run linting"
Write-Host ""
Write-Success "Happy coding! 🚀" 