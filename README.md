# 👗 Modify

Aplicativo para conectar designers de moda a clientes, com foco em personalização, sustentabilidade (upcycling), logística de entrega e gestão de pedidos.

## 🛠️ Stack Tecnológica

- **Frontend**: React Native (Expo) + Next.js + TypeScript
- **Backend**: Node.js + Express.js + PostgreSQL + Sequelize ORM
- **Monorepo**: Turborepo
- **Styling**: Tailwind CSS
- **Realtime**: Socket.IO (WebSocket)

## 📁 Estrutura do Projeto

```
modify/
├── apps/
│   ├── mobile/          # React Native com Expo
│   └── web/             # Next.js
├── backend/         # Node.js + Express.js
├── packages/
│   ├── ui/              # Componentes visuais reutilizáveis
│   └── utils/           # Funções auxiliares
├── docs/                # Documentação do projeto
├── .github/             # GitHub Actions para CI/CD
└── turbo.json           # Configuração do Turborepo
```

## 🚀 Quick Start

### Pré-requisitos

- Node.js 18+
- PostgreSQL 14+
- Docker (opcional)

### Instalação

1. **Clone o repositório**

```bash
git clone <repo-url>
cd modify
```

2. **Instale dependências**

```bash
npm install
```

3. **Configure o backend**

```bash
cd backend
npm install
cp .env.example .env
# Edite o arquivo .env com suas configurações
npm run migrate
npm run seed
```

4. **Inicie os serviços**

```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
npm run dev
```

## 📊 Roadmap - Sprints Ultra-Detalhadas

### **🏗️ Sprint 0: Foundation (7-10 dias) - ✅ INDEPENDENTE DE DESIGN**

**🎯 Objetivo:** Base sólida para desenvolvimento paralelo web/mobile

**Backend (5-6 dias):**

- [ ] **Day 1-2: Database Models**

  - User (Abstract + extensões)
  - DesignerProfile (portfolio, ratings)
  - Product (pricing, status, categories)
  - Order (state machine, tracking)
  - Message (chat, file types)
  - Category (hierárquica)

- [ ] **Day 3-4: Authentication System**

  - JWT tokens (access + refresh)
  - Permissions (Designer/Client/Owner)
  - Password reset + email verification
  - Rate limiting (brute force protection)
  - Social auth preparation

- [ ] **Day 5-6: Core APIs**
  - User CRUD + role management
  - Product CRUD + image upload
  - Order workflow + state transitions
  - Pagination (cursor-based)
  - Error handling + API versioning

**Frontend Foundation (2-3 dias):**

- [ ] **API Integration**

  - React Query setup + cache
  - Axios client + interceptors
  - Auth token management
  - Error boundaries + retry logic
  - Loading state patterns

- [ ] **Shared Infrastructure**
  - TypeScript types (API responses)
  - Zod validation schemas
  - Auth context + hooks
  - Protected route components
  - Error handling utilities

**DevOps (1 dia):**

- [ ] **CI/CD Pipeline**
  - GitHub Actions (lint, test, build)
  - Staging deployment
  - Database migrations
  - Environment configs
  - Monitoring setup (Sentry)

**✅ Critérios de Aceite:**

- 100% backend tests passing
- APIs documented (Swagger)
- Frontend can authenticate
- CI/CD pipeline working

---

### **🎨 Sprint 1: Design Integration (5-7 dias) - ⏳ AGUARDA WIREFRAMES**

**🎯 Objetivo:** Implementar design system + auth completo

**Design System (2 dias):**

- [ ] **Base Components**

  - Button (variants: primary, secondary, danger + sizes)
  - Input (text, email, password + validation states)
  - Card (product, profile + hover effects)
  - Avatar (sizes + fallback handling)
  - Loading (skeleton screens + spinners)

- [ ] **Layout System**
  - Header/Navigation (responsive)
  - Sidebar (desktop) + Bottom tabs (mobile)
  - Safe area handling
  - Grid system + breakpoints

**Authentication UI (2-3 dias):**

- [ ] **Auth Flows**

  - Login (email/password + validation)
  - Register (Client vs Designer selection)
  - Password reset (email flow)
  - Email verification
  - Onboarding wizard

- [ ] **Auth State Management**
  - Context + persistence
  - Auto-login on app start
  - Token refresh logic
  - Logout + session cleanup
  - Route protection

**Navigation (1 dia):**

- [ ] **Route Architecture**
  - Public routes (/login, /register, /about)
  - Protected routes (/dashboard, /profile)
  - Role-specific routes (/designer/_, /client/_)
  - Deep linking (mobile)

**✅ Critérios de Aceite:**

- Design system 100% consistent
- Auth flow zero bugs
- Responsive on all devices
- Performance score > 85

---

### **👤 Sprint 2: Profiles & Onboarding (7-10 dias)**

**🎯 Objetivo:** Onboarding completo + gestão de perfis

**Designer Profile (4-5 dias):**

- [ ] **Profile Creation (Multi-step)**

  - Basic info (name, bio, location)
  - Specialties (searchable tags)
  - Portfolio upload (drag&drop, multiple)
  - Social links + website
  - Verification request

- [ ] **Public Profile**
  - Portfolio gallery (lightbox)
  - Specialties badges
  - Rating + reviews display
  - Contact designer CTA
  - Recent products preview

**Client Profile (2-3 dias):**

- [ ] **Profile Management**
  - Basic info + preferences
  - Style preferences (tags)
  - Budget range settings
  - Multiple delivery addresses
  - Order history preview

**Onboarding (2 dias):**

- [ ] **Progressive Onboarding**
  - Welcome sequence
  - Role selection wizard
  - Profile completion tracker
  - Tutorial tooltips
  - Skip/complete later options

**✅ Critérios de Aceite:**

- Profile completion rate > 80%
- Image upload success rate > 95%
- Mobile onboarding smooth
- Forms auto-save drafts

---

### **🛍️ Sprint 3: Product Catalog (8-10 dias)**

**🎯 Objetivo:** CRUD completo + display otimizado

**Product Management (4-5 dias):**

- [ ] **Designer Dashboard**

  - Product list (published/draft/archived)
  - Quick stats (views, likes, orders)
  - Bulk actions (edit, delete, duplicate)
  - Analytics preview

- [ ] **Product Creation**
  - Rich text editor (description)
  - Multiple image upload + reorder
  - Category selection (hierarchical)
  - Pricing + availability
  - Upcycling toggle + story

**Product Display (3-4 dias):**

- [ ] **Product Cards**

  - Grid/list view toggle
  - Lazy loading + virtualization
  - Quick actions (save, share)
  - Upcycling badges
  - Designer attribution

- [ ] **Product Details**
  - Image gallery (zoom, fullscreen)
  - Product specifications
  - Designer info section
  - Related products
  - Contact designer flow

**Categories (1 dia):**

- [ ] **Taxonomy System**
  - Clothing categories
  - Style tags
  - Material types
  - Color palette
  - Size standards

**✅ Critérios de Aceite:**

- Product creation < 5 minutes
- Image optimization automatic
- Search indexing working
- Zero upload failures

---

### **🔍 Sprint 4: Search & Discovery (6-8 dias)**

**🎯 Objetivo:** Busca robusta + recomendações

**Search Engine (3-4 dias):**

- [ ] **Backend Search**

  - PostgreSQL full-text search
  - Fuzzy matching + typo tolerance
  - Search analytics + tracking
  - Performance optimization

- [ ] **Advanced Filters**
  - Price range slider
  - Category checkboxes
  - Designer location radius
  - Upcycling only toggle
  - Availability status

**Discovery (2-3 dias):**

- [ ] **Recommendation Engine**
  - Similar products (ML-based)
  - Popular products (trending)
  - Designer recommendations
  - User preference learning
  - Seasonal suggestions

**Search UI (1 dia):**

- [ ] **Search Interface**
  - Auto-complete suggestions
  - Search history
  - Filter sidebar (collapsible)
  - Sort options
  - Infinite scroll results

**✅ Critérios de Aceite:**

- Search response < 500ms
- Filters work in combination
- Zero empty result bugs
- Mobile search optimized

---

### **💬 Sprint 5: Communication & Orders (10-12 dias)**

**🎯 Objetivo:** Chat tempo real + workflow pedidos

**Real-time Chat (5-6 dias):**

- [ ] **WebSocket Infrastructure**

  - Django Channels setup
  - Chat rooms (1:1 client-designer)
  - Message types (text, image, file)
  - Online/offline status
  - Message history pagination

- [ ] **Chat UI**
  - Message bubbles (sent/received)
  - Typing indicators
  - File upload + preview
  - Emoji reactions
  - Message status (sent/delivered/read)

**Order System (4-5 dias):**

- [ ] **Order Workflow**

  - Custom product request
  - Designer quote submission
  - Client approval/rejection
  - Payment processing
  - Order tracking

- [ ] **Payment Integration**
  - Stripe/PagSeguro setup
  - Multiple payment methods
  - Webhook handling
  - Refund logic
  - Payment status updates

**Notifications (1 dia):**

- [ ] **Multi-channel Notifications**
  - Push notifications (mobile)
  - Email notifications
  - In-app notification center
  - Notification preferences
  - Real-time updates

**✅ Critérios de Aceite:**

- Chat latency < 100ms
- Payment success rate > 98%
- Message delivery guaranteed
- Offline message queue

---

### **🚚 Sprint 6: Logistics & Reviews (7-9 dias)**

**🎯 Objetivo:** Entrega + sistema avaliações

**Logistics (4-5 dias):**

- [ ] **Shipping Integration**

  - Correios API + transportadoras
  - Shipping cost calculation
  - Address validation
  - Tracking number generation
  - Delivery status updates

- [ ] **Tracking System**
  - Real-time tracking updates
  - Delivery notifications
  - Photo confirmation
  - Delivery issues reporting

**Review System (3-4 dias):**

- [ ] **Rating & Feedback**
  - Order rating (1-5 stars)
  - Written reviews + photos
  - Designer response system
  - Review moderation
  - Aggregate rating calculation

**✅ Critérios de Aceite:**

- Shipping cost accuracy 100%
- Tracking updates real-time
- Review submission smooth
- Anti-spam measures active

---

### **♻️ Sprint 7: Sustainability & Launch (8-10 dias)**

**🎯 Objetivo:** Features sustentáveis + produção

**Sustainability (3-4 dias):**

- [ ] **Environmental Impact**
  - Carbon footprint calculator
  - Material reuse scoring
  - Sustainability badges
  - Impact metrics dashboard
  - Eco-friendly designer rewards

**Production Readiness (4-5 dias):**

- [ ] **Performance Optimization**

  - Bundle size analysis
  - Image optimization (WebP, lazy loading)
  - Caching strategies
  - Core Web Vitals optimization
  - Database query optimization

- [ ] **Security & QA**
  - Security audit + fixes
  - Load testing
  - Accessibility testing
  - Cross-browser testing
  - Mobile device testing

**Launch (1 dia):**

- [ ] **Deployment**
  - Production environment setup
  - Domain + SSL configuration
  - CDN configuration
  - Monitoring + alerts
  - Backup strategies

**✅ Critérios de Aceite:**

- Performance score > 90
- Zero security vulnerabilities
- Accessibility AA compliant
- 99.9% uptime ready

---

## 📈 KPIs & Métricas de Sucesso

| Sprint | Métrica Principal      | Target |
| ------ | ---------------------- | ------ |
| 0      | Tests passing          | 100%   |
| 1      | Auth success rate      | 99%    |
| 2      | Profile completion     | >80%   |
| 3      | Product upload success | >95%   |
| 4      | Search response time   | <500ms |
| 5      | Chat message delivery  | 100%   |
| 6      | Shipping accuracy      | 100%   |
| 7      | Performance score      | >90    |

> **🔄 Metodologia:** Scrum com sprints 1-2 semanas, reviews semanais, retrospectivas e ajustes contínuos baseados em feedback real.

## 🤝 Contribuindo

Este projeto segue metodologia Scrum com sprints de 1-2 semanas.

## 📄 Licença

MIT License
