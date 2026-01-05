# Database Setup Guide - Quick Steps

## Step 1: Create the Database

Choose ONE of these methods:

### Option A: Double-click the batch file (Easiest!)
Just double-click `setup-database.bat` in the backend folder and enter your PostgreSQL password when prompted.

### Option B: Run PowerShell script
```powershell
cd backend
.\create-database.ps1
```

### Option C: Manual command
Open PowerShell and run:
```powershell
&"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -c "CREATE DATABASE viaa;"
```

## Step 2: Create .env File

After the database is created, create a `.env` file in the `backend` folder:

```powershell
# In the backend folder
notepad .env
```

Paste this content (replace YOUR_PASSWORD with your PostgreSQL password):

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/viaa"
JWT_SECRET="dev-secret-key-change-this-to-random-32-chars-minimum"
OPENAI_API_KEY=""
ELEVENLABS_API_KEY=""
TWILIO_ACCOUNT_SID=""
TWILIO_AUTH_TOKEN=""
TWILIO_PHONE_NUMBER=""
REDIS_URL="redis://localhost:6379"
PORT=3001
NODE_ENV=development
API_BASE_URL="http://localhost:3001"
FRONTEND_URL="http://localhost:3000"
```

**Important:** Replace `YOUR_PASSWORD` with your actual PostgreSQL password!

## Step 3: Run Database Migrations

```powershell
cd backend
npx prisma migrate dev
npx prisma generate
```

## Verify It Worked

Check that the database exists:
```powershell
&"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -l
```

You should see `viaa` in the list!

---

**Need help?** Check `README-DATABASE.md` for more detailed instructions.

