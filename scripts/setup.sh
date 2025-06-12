#!/bin/bash

# =============================================================================
# MODIFY - Setup Script
# =============================================================================
# Initial setup for the entire monorepo

set -e  # Exit on any error

echo "🚀 Starting Modify setup..."

# =============================================================================
# COLORS FOR OUTPUT
# =============================================================================
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# =============================================================================
# HELPER FUNCTIONS
# =============================================================================
print_step() {
    echo -e "${BLUE}==>${NC} $1"
}

print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

# =============================================================================
# CHECK PREREQUISITES
# =============================================================================
print_step "Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+"
    exit 1
fi

NODE_VERSION=$(node --version | cut -d 'v' -f 2 | cut -d '.' -f 1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js version must be 18 or higher. Current: $(node --version)"
    exit 1
fi

print_success "Node.js $(node --version) found"

# Check Python
if ! command -v python3 &> /dev/null; then
    print_error "Python 3 is not installed. Please install Python 3.11+"
    exit 1
fi

PYTHON_VERSION=$(python3 --version | cut -d ' ' -f 2 | cut -d '.' -f 1,2)
print_success "Python $(python3 --version) found"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    print_warning "PostgreSQL not found. You may need to install it."
fi

# Check Docker
if ! command -v docker &> /dev/null; then
    print_warning "Docker not found. Some features may not work."
else
    print_success "Docker found"
fi

# =============================================================================
# SETUP ENVIRONMENT
# =============================================================================
print_step "Setting up environment variables..."

if [ ! -f .env ]; then
    if [ -f .env.example ]; then
        cp .env.example .env
        print_success "Created .env from .env.example"
        print_warning "Please edit .env with your actual values"
    else
        print_warning ".env.example not found. Creating basic .env"
        cat > .env << EOF
NODE_ENV=development
DATABASE_URL=postgresql://modify_user:password@localhost:5432/modify_db
DJANGO_SECRET_KEY=$(openssl rand -base64 32)
JWT_SECRET_KEY=$(openssl rand -base64 32)
EOF
    fi
else
    print_success ".env already exists"
fi

# =============================================================================
# INSTALL DEPENDENCIES
# =============================================================================
print_step "Installing dependencies..."

# Root dependencies
print_step "Installing root dependencies..."
npm install
print_success "Root dependencies installed"

# =============================================================================
# SETUP BACKEND
# =============================================================================
print_step "Setting up backend..."

cd backend

# Create virtual environment
if [ ! -d "venv" ]; then
    print_step "Creating Python virtual environment..."
    python3 -m venv venv
    print_success "Virtual environment created"
fi

# Activate virtual environment
source venv/bin/activate

# Install Python dependencies
if [ -f "requirements.txt" ]; then
    print_step "Installing Python dependencies..."
    pip install -r requirements.txt
    print_success "Python dependencies installed"
else
    print_warning "requirements.txt not found in backend/"
fi

cd ..

# =============================================================================
# SETUP DATABASE
# =============================================================================
print_step "Setting up database..."

# Check if PostgreSQL is running
if command -v pg_isready &> /dev/null; then
    if pg_isready -q; then
        print_success "PostgreSQL is running"
        
        # Create database if it doesn't exist
        if ! psql -lqt | cut -d \| -f 1 | grep -qw modify_db; then
            print_step "Creating database..."
            createdb modify_db
            print_success "Database created"
        else
            print_success "Database already exists"
        fi
    else
        print_warning "PostgreSQL is not running. Start it manually or use Docker"
    fi
else
    print_warning "PostgreSQL tools not found. Using Docker instead..."
    
    # Start PostgreSQL with Docker
    if command -v docker &> /dev/null; then
        print_step "Starting PostgreSQL with Docker..."
        docker run -d \
            --name modify-postgres \
            -e POSTGRES_DB=modify_db \
            -e POSTGRES_USER=modify_user \
            -e POSTGRES_PASSWORD=password \
            -p 5432:5432 \
            postgres:14
        print_success "PostgreSQL started with Docker"
    fi
fi

# =============================================================================
# RUN MIGRATIONS
# =============================================================================
if [ -f "backend/manage.py" ]; then
    print_step "Running database migrations..."
    cd backend
    source venv/bin/activate
    python manage.py migrate
    print_success "Migrations completed"
    cd ..
fi

# =============================================================================
# SETUP FRONTEND PACKAGES
# =============================================================================
print_step "Setting up frontend packages..."

# Build shared packages
print_step "Building shared packages..."
npm run build --workspace=packages/config --if-present
npm run build --workspace=packages/utils --if-present
npm run build --workspace=packages/ui --if-present
print_success "Shared packages built"

# =============================================================================
# FINAL SETUP
# =============================================================================
print_step "Final setup steps..."

# Create necessary directories
mkdir -p backend/media
mkdir -p backend/static
mkdir -p logs

print_success "Directory structure created"

# =============================================================================
# COMPLETION MESSAGE
# =============================================================================
echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Edit .env with your actual values"
echo "2. Run 'npm run dev' to start development"
echo "3. Visit http://localhost:3000 for web app"
echo "4. Visit http://localhost:8000/admin for Django admin"
echo ""
echo "Available commands:"
echo "  npm run dev          # Start all services"
echo "  npm run dev:web      # Start only web app"
echo "  npm run dev:mobile   # Start only mobile app"
echo "  npm run dev:backend  # Start only backend"
echo "  npm run test         # Run all tests"
echo "  npm run lint         # Run linting"
echo ""
print_success "Happy coding! 🚀" 