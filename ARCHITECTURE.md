# VIAA Architecture Overview

## System Architecture

VIAA is built as a modern full-stack application with clear separation between frontend and backend, designed for scalability and maintainability.

### Tech Stack

**Backend:**
- Node.js + Express + TypeScript
- PostgreSQL + Prisma ORM
- Redis + BullMQ for job queue
- Socket.io for real-time updates
- Twilio for telephony
- OpenAI for AI conversation
- ElevenLabs for voice synthesis

**Frontend:**
- Next.js 14 (App Router)
- React 18 + TypeScript
- Tailwind CSS
- Zustand for state management
- Axios for API calls
- Socket.io Client for real-time

### Key Components

#### 1. Authentication & Authorization
- JWT-based authentication
- Role-based access control (RBAC)
- Secure password hashing with bcrypt
- Token storage in localStorage (frontend)

#### 2. Campaign Management
- Create, read, update, delete campaigns
- Campaign status: DRAFT, ACTIVE, PAUSED, COMPLETED, CANCELLED
- Support for multiple languages (English, Hindi, Auto)
- Call types: IVR, INTERACTIVE

#### 3. Contact Management
- CSV upload for bulk contacts
- Manual contact creation
- Contact metadata storage
- Linked to campaigns

#### 4. Script Management
- User-written scripts (JSON structure)
- AI-generated scripts using OpenAI
- Script templates and branching logic
- Reusable across campaigns

#### 5. Parallel Calling Engine
- BullMQ job queue for call orchestration
- Redis for queue management
- Concurrent processing (up to 50 calls simultaneously)
- Rate limiting to prevent abuse
- Automatic retry on failure

#### 6. Call Execution Flow

```
User starts campaign
    ↓
Contacts added to call queue (BullMQ)
    ↓
Worker picks up call job
    ↓
CallService.initiateCall() creates Twilio call
    ↓
Twilio calls customer
    ↓
TwiML endpoint generates call flow
    ↓
Call proceeds (currently simplified - full AI integration pending)
    ↓
Status callbacks update call status
    ↓
Recording processed and stored
    ↓
Lead created/updated based on call outcome
```

#### 7. Real-time Updates
- Socket.io for live call monitoring
- Campaign status updates
- Call progress tracking
- Dashboard statistics

#### 8. AI Integration

**Script Generation:**
- Uses OpenAI GPT-4
- Generates structured JSON scripts
- Context-aware script creation

**Conversation Handling:**
- GPT-4 processes customer responses
- Determines sentiment and interest level
- Generates next response
- (Note: Full real-time conversation integration requires additional Twilio/WebSocket setup)

**Call Summarization:**
- AI-generated call summaries
- Key insights extraction
- Recommended actions

**Sales Assistant:**
- Context-aware AI assistant
- Access to user's campaigns, calls, leads
- Personalized recommendations

#### 9. Lead Management
- Automatic lead creation from calls
- Lead scoring (0-100)
- Interest level tracking
- Follow-up scheduling
- Status workflow: NEW → CONTACTED → QUALIFIED → CONVERTED/LOST

#### 10. Voice System
- ElevenLabs integration for text-to-speech
- Multiple voice options
- Language support (English, Hindi)
- Voice cloning capability (future)

#### 11. Credit System
- User credits for call usage
- Pay-as-you-go model
- Credit transactions tracking
- Usage-based billing

### Database Schema

Key entities:
- **User**: Account information, credits
- **Campaign**: Campaign configuration
- **Contact**: Contact information
- **Script**: Calling scripts
- **Call**: Call records and transcripts
- **Lead**: Qualified leads
- **Recording**: Call recordings
- **CreditTransaction**: Credit usage

### API Structure

```
/api/auth          - Authentication (signup, login, profile)
/api/campaigns     - Campaign CRUD, start/pause
/api/contacts      - Contact management, CSV upload
/api/scripts       - Script CRUD, AI generation
/api/calls         - Call listing, status webhooks
/api/leads         - Lead management
/api/assistant     - AI sales assistant
```

### Security Considerations

1. **Authentication**: JWT tokens, secure storage
2. **Authorization**: User-scoped data access
3. **Data Validation**: Zod schemas for input validation
4. **Error Handling**: Centralized error handling
5. **SQL Injection**: Prisma ORM prevents SQL injection
6. **XSS**: React automatically escapes content
7. **CORS**: Configured for frontend domain
8. **Rate Limiting**: BullMQ rate limiting on calls

### Scalability

1. **Horizontal Scaling**: Stateless backend, can run multiple instances
2. **Queue System**: BullMQ handles parallel processing
3. **Database**: PostgreSQL supports high concurrency
4. **Caching**: Redis for session/cache data
5. **CDN**: Static assets can be served via CDN
6. **Load Balancing**: Multiple backend instances behind load balancer

### Future Enhancements

1. **Real-time AI Conversation**: Full WebSocket integration for live AI conversations
2. **Voice Cloning**: User-uploaded voice samples
3. **Advanced Analytics**: Campaign performance metrics
4. **A/B Testing**: Script variations
5. **Integration APIs**: CRM integrations
6. **Mobile App**: React Native app
7. **Payment Gateway**: Stripe/Razorpay integration
8. **Advanced Reporting**: Dashboard charts and insights

### Deployment Considerations

**Backend:**
- Node.js environment (18+)
- PostgreSQL database
- Redis instance
- Environment variables configured
- SSL/TLS for production

**Frontend:**
- Next.js build and export
- Static hosting (Vercel, Netlify) or Node.js server
- Environment variables configured

**Infrastructure:**
- Database backups
- Redis persistence
- S3 for recordings storage
- Monitoring and logging (Winston)
- Error tracking (Sentry recommended)

