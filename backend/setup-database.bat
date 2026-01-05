@echo off
echo Creating VIAA database...
echo.
echo You will be prompted for your PostgreSQL password.
echo.
"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -c "CREATE DATABASE viaa;"
if %ERRORLEVEL% EQU 0 (
    echo.
    echo Database 'viaa' created successfully!
    echo.
    echo Next steps:
    echo 1. Copy .env.example to .env
    echo 2. Update DATABASE_URL with your PostgreSQL password
    echo 3. Run: npx prisma migrate dev
) else (
    echo.
    echo Failed to create database. Please check your PostgreSQL password and try again.
)
pause

