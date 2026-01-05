# VIAA Quick Start Guide

Get up and running with VIAA in 5 minutes!

## 🚀 Quick Setup

### 1. Prerequisites Check
```bash
node --version  # Should be 18+
npm --version   # Should be 9+
psql --version  # PostgreSQL 14+
redis-cli ping  # Should return PONG
```

### 2. Install Dependencies
```bash
# Root
npm install

# Backend
cd backend && npm install && cd ..

# Frontend  
cd frontend && npm install && cd ..
```

### 3. Database Setup
```bash
# Create database
createdb viaa  # or use psql to create

# Run migrations
cd backend
npx prisma migrate dev
npx prisma generate
cd ..
```

### 4. Configure Environment

**backend/.env:**
```env
DATABASE_URL="postgresql://user:password@localhost:5432/viaa"
JWT_SECRET="$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")"
OPENAI_API_KEY="sk-your-key-here"
REDIS_URL="redis://localhost:6379"
PORT=3001
```

**frontend/.env.local:**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

### 5. Start Services

**Terminal 1 - Redis:**
```bash
redis-server
```

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```

### 6. Access Application

Open http://localhost:3000

1. Click "Sign up"
2. Create an account
3. Start using VIAA!

## 📝 First Campaign

1. **Create a Script:**
   - Go to Scripts → Create Script
   - Use AI to generate or write manually
   
2. **Create a Campaign:**
   - Dashboard → Create Campaign
   - Select script and language
   - Set max calls

3. **Add Contacts:**
   - Upload CSV or add manually
   - Format: name, phone, email (optional)

4. **Start Campaign:**
   - Click "Start" on campaign
   - Calls will be queued and executed
   - Monitor in real-time

## 🎯 Key Features

✅ **Parallel Calling** - Handle 50-100 calls simultaneously  
✅ **AI Scripts** - Generate scripts with AI  
✅ **Lead Management** - Automatic lead qualification  
✅ **Real-time Monitoring** - Track calls live  
✅ **Multi-language** - Hindi and English support  
✅ **Background Execution** - Set and forget  

## 🔑 API Keys (Optional but Recommended)

### OpenAI (Required for AI features)
1. Get key from https://platform.openai.com
2. Add to `backend/.env`: `OPENAI_API_KEY=sk-...`

### ElevenLabs (Voice)
1. Get key from https://elevenlabs.io
2. Add to `backend/.env`: `ELEVENLABS_API_KEY=...`

### Twilio (Production Calling)
1. Sign up at https://www.twilio.com
2. Get credentials from dashboard
3. Add to `backend/.env`:
   ```
   TWILIO_ACCOUNT_SID=...
   TWILIO_AUTH_TOKEN=...
   TWILIO_PHONE_NUMBER=+91XXXXXXXXXX
   ```

## 🐛 Common Issues

**Port in use:**
- Change PORT in backend/.env
- Frontend: `npm run dev -- -p 3001`

**Database error:**
- Check PostgreSQL is running
- Verify DATABASE_URL format
- Run: `npx prisma migrate reset` (⚠️ deletes data)

**Redis error:**
- Start Redis: `redis-server`
- Check REDIS_URL

**Module not found:**
- Run `npm install` again
- Delete node_modules, reinstall

## 📚 Documentation

- **README.md** - Overview and features
- **ARCHITECTURE.md** - System design details
- **SETUP.md** - Detailed setup instructions

## 💡 Next Steps

1. Explore the dashboard
2. Create your first script
3. Test with a small campaign
4. Monitor calls and leads
5. Use AI assistant for insights

## 🆘 Need Help?

Check the logs:
- Backend: `backend/logs/`
- Frontend: Browser console (F12)
- Database: `npx prisma studio` (backend/)

Happy calling! 🎉

