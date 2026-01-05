# Creating the VIAA Database

## Quick Setup

Since PostgreSQL requires a password, please run one of these methods:

### Method 1: Using PowerShell Script (Recommended)

1. Open PowerShell
2. Navigate to the backend folder:
   ```powershell
   cd path\to\viaa\backend
   ```
3. Run the script:
   ```powershell
   .\create-database.ps1
   ```
4. Enter your PostgreSQL password when prompted

### Method 2: Manual Command

1. Open PowerShell
2. Run:
   ```powershell
   &"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -c "CREATE DATABASE viaa;"
   ```
3. Enter your PostgreSQL password when prompted

### Method 3: Using pgAdmin

1. Open pgAdmin 4
2. Connect to your PostgreSQL server
3. Right-click on "Databases" → Create → Database
4. Name it: `viaa`
5. Click Save

## After Creating the Database

1. Create `.env` file in the `backend` folder:
   ```powershell
   Copy-Item .env.example .env
   ```

2. Edit `.env` and update:
   - `DATABASE_URL` - Replace `YOUR_PASSWORD` with your PostgreSQL password
   - `JWT_SECRET` - Generate a random 32+ character string
   - `OPENAI_API_KEY` - Your OpenAI API key (optional for now)

3. Run migrations:
   ```powershell
   npx prisma migrate dev
   npx prisma generate
   ```

## Verify Database Creation

To verify the database was created:

```powershell
&"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -l
```

You should see `viaa` in the list of databases.

