# PowerShell script to create VIAA database
# Usage: .\create-database.ps1

$pgBin = "C:\Program Files\PostgreSQL\18\bin"
$psqlPath = "$pgBin\psql.exe"

if (-not (Test-Path $psqlPath)) {
    Write-Host "PostgreSQL not found at: $psqlPath" -ForegroundColor Red
    Write-Host "Please update the path in this script or add PostgreSQL to your PATH" -ForegroundColor Yellow
    exit 1
}

Write-Host "Creating VIAA database..." -ForegroundColor Green
Write-Host "You will be prompted for the PostgreSQL password for user 'postgres'" -ForegroundColor Yellow

& $psqlPath -U postgres -c "CREATE DATABASE viaa;" 2>&1

if ($LASTEXITCODE -eq 0) {
    Write-Host "Database 'viaa' created successfully!" -ForegroundColor Green
    Write-Host "Verifying database exists..." -ForegroundColor Green
    & $psqlPath -U postgres -lqt | Select-String "viaa"
} else {
    Write-Host "Failed to create database. Please check the error above." -ForegroundColor Red
    Write-Host "You may need to run this command manually:" -ForegroundColor Yellow
    Write-Host "  psql -U postgres -c `"CREATE DATABASE viaa;`"" -ForegroundColor Cyan
}

