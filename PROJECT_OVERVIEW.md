# VIAA - Project Overview & Preview

## 📋 Project Structure

```
viaa/
├── 📁 backend/                  # Node.js + Express + TypeScript Backend
│   ├── src/
│   │   ├── config/             # Database, Redis, Environment config
│   │   ├── controllers/        # Auth controller
│   │   ├── middleware/         # Auth, error handling
│   │   ├── routes/             # API routes (auth, campaigns, calls, etc.)
│   │   ├── services/           # Business logic
│   │   │   ├── ai/            # OpenAI integration
│   │   │   ├── calling/       # Twilio call service
│   │   │   ├── queue/         # BullMQ job queue
│   │   │   └── voice/         # ElevenLabs voice service
│   │   ├── utils/             # Logger utility
│   │   └── server.ts          # Express server entry point
│   ├── prisma/
│   │   └── schema.prisma      # Database schema (PostgreSQL)
│   └── package.json
│
├── 📁 frontend/                 # Next.js 14 + React + TypeScript Frontend
│   ├── app/
│   │   ├── (auth)/            # Auth pages (login, signup)
│   │   ├── dashboard/         # Dashboard pages
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page (redirects to dashboard)
│   ├── lib/
│   │   ├── api.ts             # Axios API client
│   │   └── store/             # Zustand state management
│   └── package.json
│
└── 📄 Documentation
    ├── README.md              # Main documentation
    ├── ARCHITECTURE.md        # System architecture
    ├── SETUP.md               # Setup instructions
    ├── QUICKSTART.md          # Quick start guide
    └── PROJECT_OVERVIEW.md    # This file
```

## 🎯 Key Features Implemented

### ✅ Backend Features

1. **Authentication System**
   - JWT-based authentication
   - User signup/login
   - Password hashing (bcrypt)
   - Protected routes middleware

2. **Campaign Management**
   - Create, read, update, delete campaigns
   - Start/pause campaigns
   - Multiple languages (English, Hindi, Auto)
   - Call types (IVR, Interactive)

3. **Contact Management**
   - CSV upload for bulk contacts
   - Manual contact creation
   - Contact metadata storage

4. **Script Management**
   - Create custom scripts
   - AI-generated scripts (OpenAI GPT-4)
   - Script storage and reuse

5. **Calling Engine**
   - Parallel call processing (BullMQ)
   - Twilio integration
   - Call status tracking
   - Recording management

6. **AI Integration**
   - OpenAI GPT-4 for conversations
   - Script generation
   - Call summarization
   - Sales assistant

7. **Voice Services**
   - ElevenLabs integration
   - Text-to-speech
   - Multiple voice options

8. **Lead Management**
   - Automatic lead creation
   - Lead scoring
   - Interest level tracking
   - Status workflow

### ✅ Frontend Features

1. **Authentication Pages**
   - Login page
   - Signup page
   - Protected routes

2. **Dashboard**
   - Overview statistics
   - Quick actions
   - Recent activity

3. **Campaigns Page**
   - Campaign list
   - Create/edit campaigns
   - Start/pause/delete campaigns
   - Campaign statistics

4. **UI/UX**
   - Modern Tailwind CSS design
   - Responsive layout
   - Clean navigation
   - Error handling

## 📊 Database Schema

**Main Models:**
- `User` - User accounts, credits
- `Campaign` - Campaign configuration
- `Contact` - Contact information
- `Script` - Calling scripts
- `Call` - Call records, transcripts
- `Lead` - Qualified leads
- `Recording` - Call recordings
- `CreditTransaction` - Credit usage tracking

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Campaigns
- `GET /api/campaigns` - List campaigns
- `POST /api/campaigns` - Create campaign
- `GET /api/campaigns/:id` - Get campaign
- `PATCH /api/campaigns/:id` - Update campaign
- `POST /api/campaigns/:id/start` - Start campaign
- `POST /api/campaigns/:id/pause` - Pause campaign
- `DELETE /api/campaigns/:id` - Delete campaign

### Contacts
- `GET /api/contacts/campaign/:campaignId` - List contacts
- `POST /api/contacts` - Create contact
- `POST /api/contacts/upload` - Upload CSV
- `DELETE /api/contacts/:id` - Delete contact

### Scripts
- `GET /api/scripts` - List scripts
- `POST /api/scripts` - Create script
- `POST /api/scripts/generate` - Generate AI script
- `GET /api/scripts/:id` - Get script
- `PATCH /api/scripts/:id` - Update script
- `DELETE /api/scripts/:id` - Delete script

### Calls
- `GET /api/calls` - List calls
- `GET /api/calls/:id` - Get call details

### Leads
- `GET /api/leads` - List leads
- `GET /api/leads/:id` - Get lead
- `PATCH /api/leads/:id` - Update lead

### Assistant
- `POST /api/assistant/query` - AI assistant query

## 🚀 Tech Stack

### Backend
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Language:** TypeScript
- **Database:** PostgreSQL + Prisma ORM
- **Queue:** BullMQ + Redis
- **Real-time:** Socket.io
- **AI:** OpenAI GPT-4
- **Voice:** ElevenLabs
- **Telephony:** Twilio

### Frontend
- **Framework:** Next.js 14 (App Router)
- **UI Library:** React 18
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **State:** Zustand
- **HTTP Client:** Axios
- **Real-time:** Socket.io Client

## 📝 Code Highlights

### Backend Architecture
- Clean separation of concerns (routes, controllers, services)
- Type-safe with TypeScript
- Comprehensive error handling
- Environment-based configuration
- Scalable queue system for parallel processing

### Frontend Architecture
- Next.js App Router for modern routing
- Component-based React architecture
- State management with Zustand
- Type-safe API client
- Responsive design

## 🔐 Security Features

- JWT authentication
- Password hashing (bcrypt)
- Input validation (Zod schemas)
- SQL injection protection (Prisma ORM)
- CORS configuration
- Rate limiting (BullMQ)
- User-scoped data access

## 📈 Scalability

- Horizontal scaling support
- Stateless backend design
- Redis for caching and queues
- PostgreSQL for reliable data storage
- BullMQ for parallel job processing
- Socket.io for real-time updates

## 🎨 UI Preview Notes

The frontend includes:
- Modern, clean design
- Gradient backgrounds
- Card-based layouts
- Responsive tables
- Status badges
- Action buttons
- Form inputs with validation
- Navigation menu
- Dashboard statistics cards

## 📚 Next Steps to Run

1. **Install Dependencies**
   ```bash
   npm install
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. **Set up Database**
   - Install PostgreSQL
   - Create database
   - Run migrations

3. **Configure Environment**
   - Copy .env.example files
   - Add API keys

4. **Start Services**
   - Redis
   - Backend (port 3001)
   - Frontend (port 3000)

5. **Access Application**
   - Open http://localhost:3000
   - Sign up for account
   - Start using VIAA!

## 📖 Documentation Files

- **README.md** - Project overview and features
- **ARCHITECTURE.md** - Detailed system architecture
- **SETUP.md** - Step-by-step setup guide
- **QUICKSTART.md** - 5-minute quick start
- **PROJECT_OVERVIEW.md** - This overview document

---

**Status:** ✅ Complete application structure ready for setup and deployment!

