# Quick Setup Script for VIAA Backend
# This script guides you through the setup process

Write-Host "=== VIAA Backend Setup ===" -ForegroundColor Cyan
Write-Host ""

# Check if .env exists
$envFile = Join-Path $PSScriptRoot ".env"
if (-not (Test-Path $envFile)) {
    Write-Host "Creating .env file..." -ForegroundColor Yellow
    & "$PSScriptRoot\create-env.ps1"
}

# Check if password needs to be updated
$envContent = Get-Content $envFile -Raw
if ($envContent -match "YOUR_PASSWORD") {
    Write-Host "⚠️  IMPORTANT: Update your PostgreSQL password in .env file!" -ForegroundColor Red
    Write-Host "   File location: $envFile" -ForegroundColor Yellow
    Write-Host ""
    $openFile = Read-Host "Open .env file now? (Y/n)"
    if ($openFile -ne "n" -and $openFile -ne "N") {
        notepad $envFile
    }
    Write-Host ""
    $continue = Read-Host "Have you updated the password? (Y/n)"
    if ($continue -eq "n" -or $continue -eq "N") {
        Write-Host "Please update the password and run this script again." -ForegroundColor Yellow
        exit 0
    }
}

# Check if database exists
Write-Host "Checking if database exists..." -ForegroundColor Cyan
$pgPath = "C:\Program Files\PostgreSQL\18\bin\psql.exe"
if (Test-Path $pgPath) {
    $dbExists = & $pgPath -U postgres -t -c "SELECT 1 FROM pg_database WHERE datname='viaa';" 2>&1 | Select-String "1"
    if (-not $dbExists) {
        Write-Host "Database 'viaa' does not exist. Creating it..." -ForegroundColor Yellow
        & $pgPath -U postgres -c "CREATE DATABASE viaa;" 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Database created successfully!" -ForegroundColor Green
        } else {
            Write-Host "❌ Failed to create database. Please create it manually." -ForegroundColor Red
            Write-Host "   Run: .\setup-database.bat" -ForegroundColor Yellow
            exit 1
        }
    } else {
        Write-Host "✅ Database 'viaa' already exists!" -ForegroundColor Green
    }
} else {
    Write-Host "⚠️  PostgreSQL not found at default location." -ForegroundColor Yellow
}

# Run migrations
Write-Host ""
Write-Host "Running Prisma migrations..." -ForegroundColor Cyan
Set-Location $PSScriptRoot
npx prisma migrate dev --name init

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Migrations completed successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Generating Prisma client..." -ForegroundColor Cyan
    npx prisma generate
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "🎉 Setup complete!" -ForegroundColor Green
        Write-Host ""
        Write-Host "Next steps:" -ForegroundColor Cyan
        Write-Host "  1. Start backend: npm run dev" -ForegroundColor White
        Write-Host "  2. Start frontend: cd ../frontend; npm run dev" -ForegroundColor White
    }
} else {
    Write-Host ""
    Write-Host "❌ Migration failed. Please check:" -ForegroundColor Red
    Write-Host "  - Database password in .env is correct" -ForegroundColor Yellow
    Write-Host "  - Database 'viaa' exists" -ForegroundColor Yellow
    Write-Host "  - PostgreSQL service is running" -ForegroundColor Yellow
}

