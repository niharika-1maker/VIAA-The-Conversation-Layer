# VIAA Preview Guide

To preview the application, you have a few options:

## Option 1: Quick Preview (Code Only)

The application structure is complete. You can:
1. Review the codebase structure
2. Check the documentation files
3. Examine the API routes and components

## Option 2: Full Setup Preview

To run the application, you need:

1. **Install Dependencies:**
   ```bash
   npm install
   cd backend && npm install && cd ..
   cd frontend && npm install && cd ..
   ```

2. **Set up Database:**
   - Install PostgreSQL
   - Create database: `createdb viaa`
   - Run migrations: `cd backend && npx prisma migrate dev`

3. **Configure Environment:**
   - Create `backend/.env` with minimal config (see .env.example)
   - Create `frontend/.env.local` with API URL

4. **Start Services:**
   - Redis: `redis-server`
   - Backend: `cd backend && npm run dev`
   - Frontend: `cd frontend && npm run dev`

5. **Access:** http://localhost:3000

## Option 3: Development Preview (Without Full Setup)

For a quick preview without database:
- You can review the code structure
- Check the UI components
- Examine the API design
- Review the architecture documentation

## Current Status

✅ **Completed:**
- Full backend API structure
- Frontend pages and components
- Database schema
- Authentication system
- Campaign management
- Script management
- AI integration services
- Calling engine architecture
- Documentation

⚠️ **Requires Setup:**
- Database (PostgreSQL)
- Redis
- API keys (OpenAI, etc.)
- Environment configuration

## Quick File Tour

**Backend:**
- `backend/src/server.ts` - Main server
- `backend/src/routes/` - API routes
- `backend/src/services/` - Business logic
- `backend/prisma/schema.prisma` - Database schema

**Frontend:**
- `frontend/app/` - Next.js pages
- `frontend/app/dashboard/` - Dashboard pages
- `frontend/lib/` - Utilities and API client

**Documentation:**
- `README.md` - Overview
- `ARCHITECTURE.md` - System design
- `SETUP.md` - Detailed setup
- `QUICKSTART.md` - Quick start guide

