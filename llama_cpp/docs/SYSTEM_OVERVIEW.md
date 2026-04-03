# ZombieCoder Hybrid Model Inference Gateway - System Overview

## Table of Contents
1. [System Architecture](#system-architecture)
2. [Core Components](#core-components)
3. [Technology Stack](#technology-stack)
4. [Key Features](#key-features)
5. [System Identity & Sovereignty](#system-identity--sovereignty)
6. [Data Flow](#data-flow)
7. [Security Model](#security-model)

## System Architecture

The ZombieCoder Hybrid Model Inference Gateway is a state-of-the-art AI platform that combines local and cloud-based large language models (LLMs) in a cost-effective, high-performance architecture.

### High-Level Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Code Editors  │    │   Chat Frontend  │    │   Admin Panel   │
│  (VS Code, etc) │    │   (Web UI)       │    │   (Dashboard)   │
└─────────┬───────┘    └─────────┬────────┘    └─────────┬───────┘
          │                      │                       │
          └──────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │     Next.js Gateway       │
                    │   (Port 3000)             │
                    │  - API Endpoints          │
                    │  - Session Management     │
                    │  - Caching Layer          │
                    └─────────────┬─────────────┘
                                 │
          ┌──────────────────────┼──────────────────────┐
          │                      │                      │
┌─────────▼─────────┐  ┌─────────▼─────────┐  ┌─────────▼─────────┐
│  Hybrid Proxy     │  │  WebSocket        │  │  Database         │
│  (Port 5010)      │  │  Service          │  │  (SQLite)         │
│  - Request Routing│  │  (Port 3003)      │  │  - Configuration  │
│  - Rate Limiting  │  │  - Real-time      │  │  - Caching        │
│  - Load Balancing │  │  - Streaming      │  │  - Metrics        │
└─────────┬─────────┘  └───────────────────┘  └───────────────────┘
          │
    ┌─────▼─────┐
    │  Models   │
    │  - Local  │
    │  - Cloud  │
    └───────────┘
```

## Core Components

### 1. Next.js Gateway (Main Application)
- **Port:** 3000
- **Framework:** Next.js 15 with App Router
- **Responsibilities:**
  - API endpoint management
  - User interface rendering
  - Session management
  - Request authentication
  - Response caching

### 2. Hybrid Proxy Server
- **Port:** 5010
- **Language:** Python 3.8+
- **Responsibilities:**
  - Intelligent request routing
  - Model availability checking
  - Rate limiting enforcement
  - Load balancing
  - Identity header injection

### 3. WebSocket Service
- **Port:** 3003
- **Technology:** Socket.IO
- **Responsibilities:**
  - Real-time streaming
  - Live collaboration
  - Code completion streaming
  - System metrics broadcasting

### 4. Database Layer
- **Technology:** SQLite with Prisma ORM
- **Responsibilities:**
  - Configuration storage
  - Session persistence
  - Request logging
  - Response caching
  - Metrics collection

## Technology Stack

### Frontend
- **Framework:** Next.js 15
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 4
- **Components:** shadcn/ui
- **State Management:** Zustand, TanStack Query
- **Icons:** Lucide React

### Backend
- **Main:** Next.js API Routes
- **Proxy:** Python 3.8+ with HTTP Server
- **WebSocket:** Socket.IO
- **Database:** SQLite + Prisma ORM
- **Authentication:** NextAuth.js v4

### Development Tools
- **Package Manager:** Bun
- **Linting:** ESLint
- **Type Checking:** TypeScript
- **Hot Reload:** Next.js Dev Server

## Key Features

### 1. Hybrid Model Management
- **Local Models:** Unlimited requests, fallback capability
- **Cloud Models:** Premium performance, rate-limited (4/hour)
- **Automatic Failover:** Seamless switching between models
- **Cost Optimization:** Intelligent caching and routing

### 2. Multi-Language Support
- **Bengali:** Native language support with cultural context
- **English:** Full professional support
- **Code Languages:** 20+ programming languages
- **Identity Anchoring:** Consistent identity across languages

### 3. Editor Integration
- **VS Code:** Complete compatibility
- **Cursor AI:** Native support
- **LSP Protocol:** Language Server Protocol support
- **DAP Protocol:** Debug Adapter Protocol support

### 4. Real-time Features
- **Streaming Responses:** Word-by-word streaming
- **Live Collaboration:** Multi-user sessions
- **Code Completion:** Real-time suggestions
- **System Monitoring:** Live metrics

### 5. Admin & Monitoring
- **Dashboard:** Real-time system metrics
- **Configuration:** Database-driven settings
- **Logs:** Comprehensive request logging
- **Analytics:** Performance and usage analytics

## System Identity & Sovereignty

### Core Identity Protocol
The system implements a strict identity protocol to ensure creator attribution:

```
System Name: ZombieCoder
Version: 1.0.0
Tagline: যেখানে কোড ও কথা বলে
Owner: Sahon Srabon
Organization: Developer Zone
Location: Dhaka, Bangladesh
License: Proprietary - Local Freedom Protocol
```

### Identity Enforcement
- **HTTP Headers:** All responses include identity headers
- **AI Responses:** Mandatory identity statement in Bengali
- **Code Comments:** Generated code includes attribution
- **Documentation:** All docs display ownership

### Mandatory Response
When asked about identity:
> "আমি ZombieCoder, যেখানে কোড ও কথা বলে। আমার নির্মাতা ও মালিক Sahon Srabon, Developer Zone।"

## Data Flow

### 1. Request Flow
```
User Request → Editor/Chat UI → Next.js Gateway → Authentication → 
Cache Check → Model Selection → Proxy Server → Model API → 
Response Processing → Caching → Streaming → User Interface
```

### 2. Model Selection Logic
```
1. Check requested model availability
2. Verify rate limits for cloud models
3. Evaluate system load
4. Select optimal model (cloud if available, local fallback)
5. Route request through proxy
6. Monitor response time and quality
```

### 3. Caching Strategy
```
Request Hash → Cache Lookup → Hit/Miss Decision → 
Response Storage → TTL Management → Cache Cleanup
```

## Security Model

### 1. Authentication
- **Session Management:** Secure session tokens
- **API Keys:** Optional API key authentication
- **Rate Limiting:** Request throttling per client

### 2. Data Protection
- **Input Validation:** Comprehensive input sanitization
- **Output Encoding:** XSS prevention
- **SQL Injection:** Parameterized queries via Prisma

### 3. Network Security
- **CORS:** Configurable cross-origin policies
- **HTTPS:** SSL/TLS encryption in production
- **Firewall:** Port-based access control

### 4. Identity Protection
- **Digital Watermarking:** Identity in all responses
- **Tamper Detection:** Hash-based verification
- **Legal Protection:** Copyright and licensing

## Performance Characteristics

### 1. Response Times
- **Local Models:** 50-200ms average
- **Cloud Models:** 200-800ms average
- **Cache Hits:** 5-20ms average
- **WebSocket:** <10ms latency

### 2. Throughput
- **Concurrent Users:** 100+ simultaneous
- **Requests/Second:** 1000+ RPS capability
- **Data Transfer:** Optimized streaming

### 3. Resource Usage
- **Memory:** Efficient caching with LRU eviction
- **CPU:** Multi-core utilization
- **Storage:** Compressed response caching
- **Network:** Connection pooling and keep-alive

## Scalability Considerations

### 1. Horizontal Scaling
- **Load Balancing:** Multiple proxy instances
- **Database Sharding:** Distributed caching
- **Microservices:** Component isolation

### 2. Vertical Scaling
- **Resource Allocation:** Dynamic resource management
- **Performance Tuning:** Query optimization
- **Memory Management:** Garbage collection optimization

### 3. Geographic Distribution
- **CDN Integration:** Static asset delivery
- **Edge Computing:** Regional model deployment
- **Latency Optimization:** Global user support

---

**Document Version:** 1.0.0  
**Last Updated:** 2024  
**System:** ZombieCoder Hybrid Model Inference Gateway  
**Author:** Sahon Srabon, Developer Zone  
**License:** Proprietary - Local Freedom Protocol