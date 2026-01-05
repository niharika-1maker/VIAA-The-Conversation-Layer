# VIAA - The Conversation Layer
## Parallel AI Calling Assistant Web App

A world-class AI-powered web application that functions as a parallel AI call center for marketing and sales, specifically optimized for real estate agents and sales teams in India.

### 🚀 Features

- **Parallel AI Calling**: Handle 50-100 simultaneous outbound calls
- **Human-like Conversations**: Natural AI voice with dynamic responses
- **Campaign Management**: Upload contacts, configure scripts, and launch campaigns
- **Live Monitoring**: Real-time call tracking and status updates
- **AI Script Assistant**: Generate and customize calling scripts
- **Voice Cloning**: Support for custom voice profiles
- **Lead Management**: Comprehensive call history and lead qualification
- **AI Sales Assistant**: Context-aware assistant for insights and recommendations
- **Background Execution**: Set campaigns and forget - AI works independently

### 🛠️ Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- React 18
- TypeScript
- Tailwind CSS
- shadcn/ui components

**Backend:**
- Node.js + Express
- TypeScript
- PostgreSQL + Prisma ORM
- JWT Authentication
- WebSocket (Socket.io) for real-time updates

**AI & Voice:**
- OpenAI GPT-4 for conversation intelligence
- ElevenLabs API for voice synthesis
- Twilio for telephony (India-compatible)

**Infrastructure:**
- Redis for job queue and caching
- BullMQ for parallel call orchestration
- AWS S3 for call recordings storage

### 📦 Installation

1. **Clone the repository**
```bash
git clone <repo-url>
cd viaa
```

2. **Install dependencies**
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

3. **Set up environment variables**

Create `.env` files in both `backend` and `frontend` directories:

**backend/.env:**
```
DATABASE_URL="postgresql://user:password@localhost:5432/viaa"
JWT_SECRET="your-secret-key"
OPENAI_API_KEY="your-openai-key"
ELEVENLABS_API_KEY="your-elevenlabs-key"
TWILIO_ACCOUNT_SID="your-twilio-sid"
TWILIO_AUTH_TOKEN="your-twilio-token"
TWILIO_PHONE_NUMBER="+91XXXXXXXXXX"
REDIS_URL="redis://localhost:6379"
AWS_ACCESS_KEY_ID="your-aws-key"
AWS_SECRET_ACCESS_KEY="your-aws-secret"
AWS_S3_BUCKET="viaa-recordings"
PORT=3001
```

**frontend/.env.local:**
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

4. **Set up database**
```bash
cd backend
npx prisma migrate dev
npx prisma generate
```

5. **Run the application**

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

Visit `http://localhost:3000` to access the application.

### 🏗️ Project Structure

```
viaa/
├── backend/
│   ├── src/
│   │   ├── config/          # Configuration files
│   │   ├── controllers/     # Route controllers
│   │   ├── middleware/      # Auth, validation, etc.
│   │   ├── models/          # Database models (Prisma schema)
│   │   ├── services/        # Business logic
│   │   │   ├── ai/          # AI services (OpenAI, script generation)
│   │   │   ├── voice/       # Voice services (ElevenLabs)
│   │   │   ├── calling/     # Calling engine (Twilio integration)
│   │   │   └── queue/       # Job queue management
│   │   ├── routes/          # API routes
│   │   ├── utils/           # Utilities
│   │   └── server.ts        # Express server
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   └── package.json
├── frontend/
│   ├── app/                 # Next.js app router
│   │   ├── (auth)/          # Auth pages
│   │   ├── dashboard/       # Dashboard pages
│   │   ├── campaigns/       # Campaign pages
│   │   └── api/             # API routes (if needed)
│   ├── components/          # React components
│   ├── lib/                 # Utilities, hooks, etc.
│   ├── public/              # Static assets
│   └── package.json
└── README.md
```

### 🔐 Security & Compliance

- End-to-end encryption for sensitive data
- Role-based access control (RBAC)
- Secure JWT token management
- GDPR and Indian IT Act compliance
- Consent management for calls
- Secure storage of recordings

### 💰 Pricing Model

- Pay-as-you-go call credits
- Transparent pricing
- Usage-based billing
- Credit management system

### 📄 License

Proprietary - All rights reserved

### 🤝 Contributing

This is a proprietary project. For contributions, please contact the development team.

