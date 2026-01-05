# Setup Next Steps

## ✅ What's Done

1. ✅ Backend dependencies installed
2. ✅ `.env` file created (with placeholder password)
3. ✅ JWT secret generated
4. ✅ Environment config updated

## ⚠️ What You Need to Do

### Step 1: Update Database Password in .env

Open `backend\.env` file and replace `YOUR_PASSWORD` with your actual PostgreSQL password:

```env
DATABASE_URL="postgresql://postgres:YOUR_ACTUAL_PASSWORD_HERE@localhost:5432/viaa"
```

**Example:** If your password is `mypass123`, it should look like:
```env
DATABASE_URL="postgresql://postgres:mypass123@localhost:5432/viaa"
```

### Step 2: Create the Database (if not done)

If you haven't created the database yet, run:

```powershell
cd backend
.\setup-database.bat
```

Or manually:
```powershell
&"C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -c "CREATE DATABASE viaa;"
```

### Step 3: Run Prisma Migrations

After updating the password and creating the database:

```powershell
cd backend
npx prisma migrate dev --name init
npx prisma generate
```

### Step 4: Verify Everything Works

Test the database connection:
```powershell
cd backend
npx prisma db pull
```

If this works, you're all set! 🎉

## Quick Commands Summary

```powershell
# 1. Create database (if needed)
cd backend
.\setup-database.bat

# 2. Edit .env file - replace YOUR_PASSWORD with actual password
notepad .env

# 3. Run migrations
npx prisma migrate dev --name init
npx prisma generate

# 4. Start the backend server
npm run dev
```

## Troubleshooting

**"Authentication failed" error:**
- Make sure you updated the password in `.env`
- Verify your PostgreSQL password is correct
- Check that PostgreSQL service is running

**"Database does not exist" error:**
- Run `.\setup-database.bat` to create it
- Or create manually: `psql -U postgres -c "CREATE DATABASE viaa;"`

**"Connection refused" error:**
- Make sure PostgreSQL service is running
- Check that port 5432 is not blocked

