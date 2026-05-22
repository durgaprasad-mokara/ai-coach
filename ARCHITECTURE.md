# AI Communication Coach - Architecture Overview

## System Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        WEB["🌐 Web App<br/>React/Next.js"]
        MOBILE["📱 Mobile App<br/>React Native/Flutter"]
    end

    subgraph "Frontend Services"
        AUTH["Authentication<br/>Service"]
        UI["UI Components<br/>Library"]
        STATE["State Management<br/>Redux/Context"]
    end

    subgraph "API Gateway"
        GATEWAY["API Gateway<br/>Express/Node.js"]
    end

    subgraph "Core Services"
        subgraph "Communication Services"
            VOICE["🎤 Voice Processing<br/>Speech-to-Text"]
            TTS["🔊 Text-to-Speech<br/>Voice Synthesis"]
            TRANS["🌐 Translation<br/>Multilingual Engine"]
        end

        subgraph "AI/ML Services"
            NLP["NLP Engine<br/>Grammar Analysis"]
            SENTIMENT["Sentiment Analysis<br/>Tone Detection"]
            FEEDBACK["Feedback Generator<br/>AI Coach"]
        end

        subgraph "Phase Services"
            P1["Phase 1: Voice<br/>Practice"]
            P2["Phase 2: Conversation<br/>& Presentation"]
            P3["Phase 3: Storytelling"]
            P4["Phase 4: Grammar<br/>& Spelling"]
            P5["Phase 5: Business<br/>Communication"]
            P6["Phase 6: Analytics<br/>& Reports"]
            P7["Phase 7: Translation"]
        end
    end

    subgraph "Data Processing"
        AUDIO["Audio Processing<br/>WebRTC/FFmpeg"]
        TEXT["Text Processing<br/>Tokenization"]
        VIDEO["Video Processing<br/>Body Language"]
    end

    subgraph "AI Models"
        GPT["Claude API<br/>LLM"]
        WHISPER["Whisper Model<br/>Speech Recognition"]
        BERT["BERT/Transformers<br/>Language Understanding"]
    end

    subgraph "Database Layer"
        USERS["👤 User Database<br/>PostgreSQL"]
        SESSIONS["📊 Session Data<br/>MongoDB"]
        CACHE["⚡ Cache Layer<br/>Redis"]
    end

    subgraph "Analytics & Storage"
        ANALYTICS["📈 Analytics Engine<br/>Data Analysis"]
        REPORTS["📄 Report Generator"]
        STORAGE["☁️ File Storage<br/>AWS S3/GCS"]
    end

    subgraph "External APIs"
        GOOGLE["Google Auth<br/>OAuth 2.0"]
        CLAUDE["Anthropic Claude<br/>API"]
        TRANSLATE["Google Translate<br/>API"]
    end

    %% Connections
    WEB --> AUTH
    MOBILE --> AUTH
    AUTH --> GATEWAY
    GATEWAY --> VOICE
    GATEWAY --> TTS
    GATEWAY --> TRANS
    GATEWAY --> NLP
    GATEWAY --> SENTIMENT
    GATEWAY --> FEEDBACK

    VOICE --> AUDIO
    TTS --> AUDIO
    TRANS --> TEXT

    P1 --> VOICE
    P2 --> VOICE
    P2 --> VIDEO
    P3 --> VOICE
    P4 --> NLP
    P5 --> FEEDBACK
    P6 --> ANALYTICS
    P7 --> TRANS

    AUDIO --> WHISPER
    TEXT --> BERT
    NLP --> GPT
    FEEDBACK --> GPT
    TRANS --> TRANSLATE

    GATEWAY --> USERS
    GATEWAY --> SESSIONS
    GATEWAY --> CACHE

    ANALYTICS --> REPORTS
    REPORTS --> STORAGE

    AUTH --> GOOGLE
    NLP --> CLAUDE
    FEEDBACK --> CLAUDE
    TRANS --> TRANSLATE

    style WEB fill:#4A90E2
    style MOBILE fill:#4A90E2
    style GATEWAY fill:#F5A623
    style GPT fill:#7ED321
    style USERS fill:#BD10E0
    style CACHE fill:#FF6B6B
```

---

## Data Flow Diagram

```mermaid
graph LR
    A["User Input<br/>Voice/Text/Image"] --> B["Processing<br/>Audio/Text Conversion"]
    B --> C["AI Analysis<br/>Grammar, Tone, Clarity"]
    C --> D["Feedback Generation<br/>Corrections & Tips"]
    D --> E["User Output<br/>Score, Report, Suggestions"]
    E --> F["Data Storage<br/>Session History"]
    F --> G["Analytics<br/>Progress Tracking"]
    
    style A fill:#FFE5B4
    style B fill:#FFD9B3
    style C fill:#7ED321
    style D fill:#4A90E2
    style E fill:#F5A623
    style F fill:#BD10E0
    style G fill:#FF6B6B
```

---

## Module Structure

### 1. Frontend Architecture

```
frontend/
├── web/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Splash.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── Onboarding.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Phase1.tsx (Voice Practice)
│   │   │   ├── Phase2.tsx (Conversation)
│   │   │   ├── Phase3.tsx (Storytelling)
│   │   │   ├── Phase4.tsx (Grammar)
│   │   │   ├── Phase5.tsx (Business)
│   │   │   ├── Phase6.tsx (Reports)
│   │   │   ├── Phase7.tsx (Translation)
│   │   │   └── Settings.tsx
│   │   ├── pages/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   └── styles/
│   └── package.json
│
└── mobile/
    ├── src/
    │   ├── screens/
    │   ├── components/
    │   ├── navigation/
    │   └── services/
    └── package.json
```

### 2. Backend Architecture

```
backend/
├── src/
│   ├── server.js (Express App)
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   └── corsHandler.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── voice.routes.js
│   │   ├── grammar.routes.js
│   │   ├── translation.routes.js
│   │   ├── reports.routes.js
│   │   └── phases.routes.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── voiceController.js
│   │   ├── grammarController.js
│   │   ├── translationController.js
│   │   ├── reportController.js
│   │   └── phaseController.js
│   ├── services/
│   │   ├── voiceService.js (Whisper API)
│   │   ├── nlpService.js (BERT/Claude)
│   │   ├── translationService.js
│   │   ├── feedbackService.js
│   │   ├── analyticsService.js
│   │   └── reportService.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Session.js
│   │   ├── Progress.js
│   │   └── Feedback.js
│   ├── utils/
│   │   ├── validators.js
│   │   ├── helpers.js
│   │   └── constants.js
│   └── config/
│       ├── database.js
│       ├── claude.js
│       └── env.js
├── Dockerfile
├── package.json
└── .env.example
```

### 3. Database Schema

```
PostgreSQL (Users & Structured Data):
- users
  - id (PK)
  - email
  - name
  - phone
  - category
  - goal
  - language
  - credits
  - profile_image
  - created_at
  - updated_at

- user_settings
  - id (PK)
  - user_id (FK)
  - theme
  - language
  - notifications_enabled
  - updated_at

MongoDB (Session & Analytics Data):
- sessions
  - _id (PK)
  - user_id (FK)
  - phase
  - input (text/voice)
  - transcript
  - analysis
  - feedback
  - score
  - duration
  - created_at

- analytics
  - _id (PK)
  - user_id (FK)
  - event_type
  - metadata
  - timestamp

- progress
  - _id (PK)
  - user_id (FK)
  - phase_id
  - completion_status
  - score_history
  - improvements
  - last_updated

Redis (Cache):
- user_sessions (TTL: 24h)
- api_rate_limit (TTL: 1h)
- translation_cache (TTL: 7d)
- user_credits (TTL: 1h)
```

---

## API Endpoints

```javascript
// Authentication
POST   /api/v1/auth/login
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh
POST   /api/v1/auth/google

// User
GET    /api/v1/user/profile
PUT    /api/v1/user/profile
DELETE /api/v1/user/profile
GET    /api/v1/user/credits
POST   /api/v1/user/settings

// Phases
GET    /api/v1/phases
GET    /api/v1/phases/:id
POST   /api/v1/phases/:id/start
POST   /api/v1/phases/:id/submit
GET    /api/v1/phases/:id/progress

// Voice & Speech
POST   /api/v1/voice/transcribe
POST   /api/v1/voice/analyze
POST   /api/v1/voice/feedback
POST   /api/v1/voice/listen

// Grammar & Text
POST   /api/v1/grammar/check
POST   /api/v1/grammar/correct
POST   /api/v1/grammar/explain

// Translation
POST   /api/v1/translate
GET    /api/v1/translate/languages
POST   /api/v1/translate/meaning
POST   /api/v1/translate/word-breakdown

// Reports
GET    /api/v1/reports/daily
GET    /api/v1/reports/weekly
GET    /api/v1/reports/monthly
GET    /api/v1/reports/overall
GET    /api/v1/reports/dashboard

// Analytics
POST   /api/v1/analytics/track
GET    /api/v1/analytics/summary
GET    /api/v1/analytics/trends
```

---

## Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React/Next.js + TypeScript | Web Application |
| **Mobile** | React Native / Flutter | Mobile App |
| **Backend** | Node.js + Express | API Server |
| **Database** | PostgreSQL | User & Structured Data |
| **Database** | MongoDB | Sessions & Analytics |
| **Cache** | Redis | Performance & Rate Limiting |
| **AI/ML** | Claude API | Content Generation & Feedback |
| **Speech** | OpenAI Whisper | Speech-to-Text |
| **NLP** | BERT / Transformers | Language Understanding |
| **Translation** | Google Translate API | Multilingual Support |
| **Auth** | OAuth 2.0 + JWT | Authentication |
| **Storage** | AWS S3 / GCS | File & Audio Storage |
| **Real-time** | WebSocket / Socket.io | Live Communication |
| **Containerization** | Docker | Application Deployment |
| **Orchestration** | Kubernetes | Container Management |
| **CI/CD** | GitHub Actions | Automated Deployment |
| **Monitoring** | Prometheus + Grafana | Performance Monitoring |
| **Logging** | ELK Stack | Centralized Logging |

---

## Deployment Architecture

```mermaid
graph TB
    subgraph "Client"
        WEB["🌐 Web Browser"]
        MOBILE["📱 Mobile Device"]
    end

    subgraph "CDN"
        CDN["CloudFlare/AWS CloudFront<br/>Static Assets"]
    end

    subgraph "Load Balancer"
        LB["AWS ELB / Google LB"]
    end

    subgraph "Kubernetes Cluster"
        POD1["API Pod 1"]
        POD2["API Pod 2"]
        POD3["API Pod 3"]
    end

    subgraph "Microservices"
        SVC1["Voice Service"]
        SVC2["NLP Service"]
        SVC3["AI Service"]
        SVC4["Translation Service"]
    end

    subgraph "Data Layer"
        DB1["PostgreSQL"]
        DB2["MongoDB"]
        CACHE["Redis Cluster"]
    end

    subgraph "External Services"
        CLAUDE["Claude API"]
        GOOGLE["Google Services"]
        WHISPER["Whisper API"]
    end

    subgraph "Storage"
        S3["AWS S3<br/>Audio/Files"]
    end

    WEB --> CDN
    MOBILE --> CDN
    CDN --> LB
    LB --> POD1
    LB --> POD2
    LB --> POD3

    POD1 --> SVC1
    POD2 --> SVC2
    POD3 --> SVC3

    SVC1 --> DB1
    SVC2 --> DB2
    SVC4 --> CACHE

    SVC1 --> WHISPER
    SVC2 --> CLAUDE
    SVC3 --> CLAUDE
    SVC4 --> GOOGLE

    SVC1 --> S3
    SVC3 --> S3

    style LB fill:#FF6B6B
    style CDN fill:#FFD9B3
    style CACHE fill:#4A90E2
    style CLAUDE fill:#7ED321
```

---

## Environment Configuration

```bash
# .env.example

# Server
NODE_ENV=production
PORT=5000
API_URL=https://api.communication-coach.com

# Database
POSTGRES_URL=postgresql://user:pass@localhost:5432/ai_coach
MONGODB_URL=mongodb+srv://user:pass@cluster.mongodb.net/ai_coach
REDIS_URL=redis://:password@localhost:6379

# Authentication
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
JWT_SECRET=your_jwt_secret

# AI Services
CLAUDE_API_KEY=your_claude_key
OPENAI_API_KEY=your_openai_key
GOOGLE_TRANSLATE_API_KEY=your_translate_key

# Storage
AWS_ACCESS_KEY=your_access_key
AWS_SECRET_KEY=your_secret_key
AWS_S3_BUCKET=ai-communication-coach
AWS_REGION=us-east-1

# Analytics
SENTRY_DSN=your_sentry_dsn

# CORS
CORS_ORIGIN=https://communication-coach.com
```

---

## Security Architecture

```mermaid
graph TB
    subgraph "Security Layers"
        AUTH["OAuth 2.0<br/>Authentication"]
        JWT["JWT Token<br/>Authorization"]
        HTTPS["HTTPS/TLS 1.3<br/>Encryption"]
        CORS["CORS Policy<br/>Access Control"]
        RATE["Rate Limiting<br/>DDoS Protection"]
        VALID["Input Validation<br/>Sanitization"]
    end

    subgraph "Data Protection"
        ENC["Data Encryption<br/>at Rest & Transit"]
        PRIV["Privacy Policy<br/>Compliance"]
        BACKUP["Automated Backups"]
        DATA["Data Deletion<br/>Policy"]
    end

    USER["User Request"] --> AUTH
    AUTH --> JWT
    JWT --> HTTPS
    HTTPS --> CORS
    CORS --> RATE
    RATE --> VALID
    VALID --> ENC
    ENC --> PRIV
    PRIV --> BACKUP
    BACKUP --> DATA

    style AUTH fill:#7ED321
    style JWT fill:#4A90E2
    style HTTPS fill:#F5A623
    style ENC fill:#BD10E0
    style RATE fill:#FF6B6B
```

---

## CI/CD Pipeline

```mermaid
graph LR
    PUSH["Git Push"] --> TEST["Run Tests<br/>Jest/Pytest"]
    TEST --> BUILD["Build Docker<br/>Image"]
    BUILD --> PUSH_REGISTRY["Push to<br/>Registry"]
    PUSH_REGISTRY --> DEPLOY_STAGING["Deploy to<br/>Staging"]
    DEPLOY_STAGING --> SMOKE["Smoke Tests"]
    SMOKE --> DEPLOY_PROD["Deploy to<br/>Production"]
    DEPLOY_PROD --> MONITOR["Monitor<br/>Health"]

    style PUSH fill:#FF6B6B
    style TEST fill:#FFD9B3
    style BUILD fill:#7ED321
    style DEPLOY_PROD fill:#4A90E2
    style MONITOR fill:#F5A623
```

---

## Monitoring & Observability

```javascript
// Metrics to Track
- API Response Time (P50, P95, P99)
- Error Rate by Endpoint
- Database Query Performance
- Cache Hit Ratio
- Voice Processing Latency
- AI Model Response Time
- User Session Duration
- Active Users Count

// Logs
- Application Logs (ELK Stack)
- Access Logs (Nginx)
- Error Logs (Sentry)
- Performance Logs

// Alerts
- High Error Rate (> 5%)
- High Latency (> 500ms)
- Database Connection Issues
- API Rate Limit Exceeded
- Low Cache Hit Ratio (< 60%)
- Service Downtime
- Unusual Traffic Patterns
```

---

## Scalability Strategy

- **Horizontal Scaling**: Kubernetes auto-scaling based on CPU/Memory
- **Load Balancing**: Round-robin with health checks
- **Caching**: Redis for DB queries and session data
- **CDN**: CloudFlare for static assets globally
- **Database Sharding**: By user_id for MongoDB
- **Read Replicas**: PostgreSQL read replicas for analytics
- **Async Processing**: Job queue for heavy operations
- **Rate Limiting**: Per-user and per-IP limits

---

## Performance Targets

| Metric | Target |
|--------|--------|
| API Response Time | < 200ms (P95) |
| Voice Transcription | < 500ms |
| Page Load Time | < 2s |
| Database Query | < 100ms (P95) |
| Cache Hit Ratio | > 80% |
| Uptime | 99.9% |
| Error Rate | < 0.5% |

---

## Phase Implementation Timeline

```
Month 1-2:   Phase 1 (Voice Practice) + Phase 2 (Conversation)
Month 3:     Phase 3 (Storytelling)
Month 4:     Phase 4 (Grammar) + Phase 5 (Business)
Month 5:     Phase 6 (Reports) + Phase 7 (Translation)
Month 6:     Testing, Optimization, Launch
```

---

## File Storage Structure

```
AWS S3 Bucket: ai-communication-coach

/users/{user_id}/
  - profile_image.jpg
  - audio_recordings/
    - {session_id}.mp3
  - transcripts/
    - {session_id}.txt

/cache/
  - translations/
  - feedback/

/analytics/
  - reports/
  - exports/
```

---

## Disaster Recovery Plan

- **Backup Frequency**: Daily at 2 AM UTC
- **Backup Location**: Multi-region S3
- **RTO (Recovery Time Objective)**: < 1 hour
- **RPO (Recovery Point Objective)**: < 15 minutes
- **Failover**: Automatic to standby cluster
- **Data Replication**: Real-time to secondary region

---

**Last Updated**: May 22, 2026  
**Version**: 1.0  
**Status**: Active Development
