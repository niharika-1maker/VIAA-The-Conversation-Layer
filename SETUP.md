# VIAA Setup Guide

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Redis 6+
- Git

## Step 1: Clone and Install

```bash
# Clone the repository
git clone <repo-url>
cd viaa

# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

## Step 2: Database Setup

1. **Create PostgreSQL database:**
```bash
createdb viaa
# Or using psql:
# psql -U postgres
# CREATE DATABASE viaa;
```

2. **Configure database URL in backend/.env:**
```env
DATABASE_URL="postgresql://username:password@localhost:5432/viaa"
```

3. **Run migrations:**
```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

## Step 3: Redis Setup

1. **Install Redis:**
   - macOS: `brew install redis`
   - Ubuntu: `sudo apt-get install redis-server`
   - Windows: Download from https://redis.io/download

2. **Start Redis:**
```bash
redis-server
# Or on macOS with Homebrew:
# brew services start redis
```

3. **Verify Redis is running:**
```bash
redis-cli ping
# Should return: PONG
```

## Step 4: Environment Configuration

1. **Backend environment (backend/.env):**
```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your values
```

**Required:**
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Random 32+ character string
- `OPENAI_API_KEY` - Your OpenAI API key
- `REDIS_URL` - Redis connection (default: redis://localhost:6379)

**Optional (for production calling):**
- `ELEVENLABS_API_KEY` - For voice synthesis
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` - For telephony
- `AWS_*` - For S3 storage of recordings

2. **Frontend environment (frontend/.env.local):**
```bash
cp frontend/.env.example frontend/.env.local
# Edit frontend/.env.local
```

Set:
- `NEXT_PUBLIC_API_URL=http://localhost:3001`
- `NEXT_PUBLIC_WS_URL=ws://localhost:3001`

## Step 5: Generate JWT Secret

```bash
# Generate a secure random secret
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output to `JWT_SECRET` in `backend/.env`.

## Step 6: Run the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Backend runs on http://localhost:3001

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend runs on http://localhost:3000

### Production Mode

**Build:**
```bash
# Build backend
cd backend
npm run build

# Build frontend
cd ../frontend
npm run build
```

**Start:**
```bash
# Backend
cd backend
npm start

# Frontend
cd frontend
npm start
```

## Step 7: Verify Installation

1. Open http://localhost:3000
2. Create an account (Sign Up)
3. Log in
4. You should see the dashboard

## Step 8: API Keys Setup (Optional but Recommended)

### OpenAI API Key
1. Sign up at https://platform.openai.com
2. Create an API key
3. Add to `backend/.env`: `OPENAI_API_KEY=sk-...`

### ElevenLabs API Key (for voice)
1. Sign up at https://elevenlabs.io
2. Get API key from dashboard
3. Add to `backend/.env`: `ELEVENLABS_API_KEY=...`

### Twilio (for actual calling)
1. Sign up at https://www.twilio.com
2. Get Account SID and Auth Token
3. Get a phone number (India: +91)
4. Add to `backend/.env`:
   ```
   TWILIO_ACCOUNT_SID=...
   TWILIO_AUTH_TOKEN=...
   TWILIO_PHONE_NUMBER=+91XXXXXXXXXX
   ```

## Troubleshooting

### Database Connection Error
- Verify PostgreSQL is running: `pg_isready`
- Check DATABASE_URL format
- Ensure database exists: `psql -l | grep viaa`

### Redis Connection Error
- Verify Redis is running: `redis-cli ping`
- Check REDIS_URL in .env
- Try: `redis-cli` to test connection

### Port Already in Use
- Backend: Change PORT in backend/.env
- Frontend: Change port: `npm run dev -- -p 3001`

### Module Not Found
- Run `npm install` in both backend and frontend
- Delete node_modules and package-lock.json, reinstall

### Prisma Errors
- Run `npx prisma generate` in backend/
- Check DATABASE_URL is correct
- Try `npx prisma migrate reset` (⚠️ deletes data)

## Next Steps

1. Create your first script
2. Create a campaign
3. Upload contacts
4. Start the campaign
5. Monitor calls and leads

## Support

For issues or questions, check:
- README.md for overview
- ARCHITECTURE.md for system design
- Backend logs: `backend/logs/`
- Frontend console: Browser DevTools

