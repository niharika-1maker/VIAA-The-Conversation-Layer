# PowerShell script to create .env file
# Usage: .\create-env.ps1

$envContent = @"
# Database
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/viaa"

# JWT Secret (generated secure key)
JWT_SECRET="e00fcdfcdd1412673df1039a4b00c61f7c82cbf4c9cdce393d53b24350ff0346"

# OpenAI (Required for AI features - leave empty for now)
OPENAI_API_KEY=""

# ElevenLabs (Optional - for voice synthesis)
ELEVENLABS_API_KEY=""

# Twilio (Optional - for production calling)
TWILIO_ACCOUNT_SID=""
TWILIO_AUTH_TOKEN=""
TWILIO_PHONE_NUMBER=""

# Redis
REDIS_URL="redis://localhost:6379"

# AWS S3 (Optional - for call recordings)
AWS_ACCESS_KEY_ID=""
AWS_SECRET_ACCESS_KEY=""
AWS_S3_BUCKET="viaa-recordings"
AWS_REGION="ap-south-1"

# Server
PORT=3001
NODE_ENV=development
API_BASE_URL="http://localhost:3001"

# Frontend (for CORS)
FRONTEND_URL="http://localhost:3000"
"@

$envFile = Join-Path $PSScriptRoot ".env"

if (Test-Path $envFile) {
    Write-Host ".env file already exists!" -ForegroundColor Yellow
    $overwrite = Read-Host "Do you want to overwrite it? (y/N)"
    if ($overwrite -ne "y" -and $overwrite -ne "Y") {
        Write-Host "Skipping .env file creation." -ForegroundColor Yellow
        exit 0
    }
}

Write-Host "Creating .env file..." -ForegroundColor Green
$envContent | Out-File -FilePath $envFile -Encoding utf8

Write-Host ".env file created successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "IMPORTANT: Please edit .env and replace 'YOUR_PASSWORD' with your PostgreSQL password!" -ForegroundColor Yellow
Write-Host "File location: $envFile" -ForegroundColor Cyan

