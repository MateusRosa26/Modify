# 🏗️ Arquitetura do Sistema - Modify

## 📋 Visão Geral

O Modify é construído com arquitetura de microsserviços em monorepo, seguindo princípios de:
- **Separação de responsabilidades**
- **Escalabilidade horizontal**
- **Manutenibilidade**
- **Testabilidade**
- **Tailwind Utility-First** para styling moderno

## 🏛️ Diagrama de Arquitetura

```mermaid
graph TB
    subgraph "Frontend"
        WEB[Web App - Next.js] --estudar SPA e SSR
        MOBILE[Mobile App - React Native]
    end
    
    subgraph "Shared Packages"
        UI[UI Components]
        UTILS[Utils & Types]
    end
    
    subgraph "Backend Services"
        API[Django REST API]
        WS[WebSocket Server]
        DB[(PostgreSQL)]
        REDIS[(Redis Cache)]
    end
    
    subgraph "External Services"
        PAYMENT[Payment Gateway] -- Pesquisa de Gateway (stripe/pagarme etc)
        DELIVERY[Delivery API] --onhold (open telemetri)
        STORAGE[Cloud Storage] --onhold
    end
    
    WEB --> UI
    MOBILE --> UI
    UI --> UTILS
    
    WEB --> API
    MOBILE --> API
    WEB --> WS
    MOBILE --> WS
    
    API --> DB
    API --> REDIS
    WS --> DB
    
    API --> PAYMENT
    API --> DELIVERY
    API --> STORAGE
```

## 🗄️ Modelo de Dados

### Entidades Principais

```sql
-- Usuários
User {
  id: UUID PK
  email: String UNIQUE
  password_hash: String
  type: ENUM(CLIENT, DESIGNER)
  created_at: DateTime
  updated_at: DateTime
}

-- Perfil do Designer
DesignerProfile {
  id: UUID PK
  user_id: UUID FK -> User.id
  name: String
  bio: Text
  specialties: String[]
  verified: Boolean
  rating: Decimal
  portfolio_images: String[]
}

-- Produtos
Product {
  id: UUID PK
  designer_id: UUID FK -> DesignerProfile.id
  title: String
  description: Text
  category: String
  price: Decimal
  images: String[]
  tags: String[]
  is_upcycling: Boolean
  status: ENUM(ACTIVE, INACTIVE)
}

-- Pedidos
Order {
  id: UUID PK
  client_id: UUID FK -> User.id
  product_id: UUID FK -> Product.id
  status: ENUM(PENDING, CONFIRMED, IN_PROGRESS, DELIVERED, CANCELLED)
  total_amount: Decimal
  delivery_address: JSON
  created_at: DateTime
}

-- Chat/Mensagens
Message {
  id: UUID PK
  order_id: UUID FK -> Order.id
  sender_id: UUID FK -> User.id
  content: Text
  message_type: ENUM(TEXT, IMAGE, FILE)
  created_at: DateTime
}
```

## 🔄 Fluxo de Dados

### 1. Autenticação
```
Client → API → JWT Token → Redis (Session)
```

### 2. Pedido
```
Client → Select Product → Chat with Designer → 
Payment → Order Created → Real-time Updates via WebSocket
```

### 3. Chat em Tempo Real
```
Client Message → WebSocket → Django Channels → 
Database → Broadcast to Participants
```

## 🛠️ Tecnologias por Camada

### Frontend
- **Web**: Next.js 14 + TypeScript + Tailwind CSS
- **Mobile**: React Native + Expo Router + NativeWind
- **CSS Methodology**: Tailwind Utility-First
- **State Management**: Zustand + React Query
- **Forms**: React Hook Form + Zod validation
- **Styling**: 
  - Tailwind CSS como base principal
  - Utility-first approach
  - Component-based variants via props

### CSS/Styling Guidelines (Tailwind Utility-First)

#### Utility-First Approach
```tsx
// Utility-first styling
const ProductCard = ({ featured, size }) => (
  <div className={cn(
    "bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow",
    featured && "border-2 border-blue-400 bg-blue-50",
    size === 'large' && "p-6"
  )}>
    <img className="w-full h-48 object-cover rounded-md mb-3" />
    <h3 className="text-lg font-semibold text-gray-900 mb-2">Título</h3>
    <span className="text-xl font-bold text-green-600">R$ 100,00</span>
  </div>
);
```

#### Component Variants Pattern
```tsx
// Variants definidos via props e objetos
const variants = {
  size: {
    small: "p-3 text-sm",
    medium: "p-4 text-base", 
    large: "p-6 text-lg"
  },
  variant: {
    default: "bg-white border border-gray-200",
    featured: "bg-blue-50 border-2 border-blue-400",
    danger: "bg-red-50 border-2 border-red-400"
  }
};

const Button = ({ size = 'medium', variant = 'default', children }) => (
  <button className={cn(
    "rounded-lg font-medium transition-colors",
    variants.size[size],
    variants.variant[variant]
  )}>
    {children}
  </button>
);
```

#### Responsive Design
```tsx
// Mobile-first responsive utilities
<div className="text-sm sm:text-base md:text-lg lg:text-xl">
  <img className="w-full h-32 sm:h-48 md:h-56 lg:h-64 object-cover" />
  <div className="p-3 sm:p-4 md:p-6">
    <h3 className="text-base sm:text-lg md:text-xl font-semibold">
      Título Responsivo
    </h3>
  </div>
</div>
```

## 📦 Packages Compartilhados

### @modify/ui
```typescript
// Componentes cross-platform com Tailwind
export const Button = ({ variant, size, children, ...props }) => (
  <Pressable 
    className={cn(
      "rounded-lg font-medium transition-colors",
      buttonVariants[variant],
      sizeVariants[size]
    )}
    {...props}
  >
    <Text className="text-center">{children}</Text>
  </Pressable>
);
```

### @modify/utils
```typescript
// Utility para combinar classes
export const cn = (...classes: (string | undefined | false)[]) => {
  return clsx(classes);
};

// Variants helper
export const createVariants = (variants: Record<string, Record<string, string>>) => {
  return variants;
};
```

## 🎨 Design System

### Paleta de Cores (Tailwind)
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          500: '#0ea5e9',
          900: '#0c4a6e',
        },
        secondary: {
          50: '#fef7ee', 
          500: '#f2720c',
          900: '#7c2d0f',
        },
        accent: {
          50: '#f0fdf4',
          500: '#22c55e',
          900: '#14532d',
        }
      }
    }
  }
};
```

### Typography Scale
```tsx
// Classes utilitárias para tipografia
<h1 className="text-2xl sm:text-3xl md:text-4xl font-bold">
<h2 className="text-xl sm:text-2xl md:text-3xl font-semibold">
<h3 className="text-lg sm:text-xl md:text-2xl font-medium">
<p className="text-base sm:text-lg text-gray-600">
<small className="text-sm text-gray-500">
```

## 🚀 Performance & Otimizações

### Build Otimizations
```javascript
// Tailwind purge para reduzir bundle size
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}',
  ],
  // Classes não utilizadas são removidas automaticamente
};
```

### Mobile Optimizations
```tsx
// Lazy loading e optimizations
const ProductCard = lazy(() => import('./ProductCard'));

// Responsive images
<img 
  className="w-full h-48 object-cover"
  src={image}
  loading="lazy"
  srcSet={`${image}?w=300 300w, ${image}?w=600 600w`}
  sizes="(max-width: 640px) 300px, 600px"
/>
```

## 🔒 Segurança

### Autenticação
- **JWT Tokens** com refresh mechanism
- **OAuth2** para login social (Google, Apple)
- **Rate limiting** por endpoint

### Dados
- **HTTPS obrigatório**
- **Validação rigorosa** de inputs
- **Sanitização** contra XSS
- **CORS configurado** adequadamente

### Pagamentos
- **PCI-DSS compliant**
- **Tokenização** de dados sensíveis
- **Webhooks** para confirmação de pagamentos

## 📊 Performance

### Caching Strategy
```
Browser Cache → CDN → Redis → Database
```

### Otimizações
- **Lazy loading** de imagens
- **Paginação** em listas
- **Compression** de assets
- **Database indexing** em queries frequentes

## 🔄 Deploy Strategy

### Environments
1. **Development** - Local + Docker
2. **Staging** - Railway (API) + Vercel (Web)
3. **Production** - Railway (API) + Vercel (Web) + App Stores

### CI/CD Pipeline
```
Git Push → GitHub Actions → Tests → Build → Deploy → Health Check
```

## 🧪 Estratégia de Testes

### Frontend
- **Unit**: Jest + Testing Library
- **E2E**: Playwright (web) + Maestro (mobile)

### Backend
- **Unit**: Pytest + Factory Boy
- **Integration**: Pytest + TestClient
- **Load**: K6 scripts

## 📈 Monitoring & Observability

### Metrics
- **Application**: Sentry (errors)
- **Performance**: DataDog (APM)
- **Business**: Mixpanel (analytics)

### Logging
- **Structured logs** (JSON format)
- **Centralized** via DataDog
- **Alert rules** para erros críticos 