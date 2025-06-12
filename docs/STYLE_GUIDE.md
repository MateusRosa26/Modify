# 🎨 Guia de Estilo - Modify

## 🚀 Metodologia Tailwind Utility-First

### Por que Utility-First?
- **Velocidade**: Desenvolvimento 3x mais rápido que metodologias tradicionais
- **Consistência**: Design system integrado no CSS framework
- **Manutenibilidade**: Zero CSS customizado para manter
- **Escalabilidade**: Componentes reutilizáveis com variants
- **Performance**: Purge automático remove CSS não utilizado

## ⚡ Filosofia Core

### Princípios Fundamentais
```tsx
// 1. Utility-first: Compose estilos com classes atômicas
<div className="bg-white rounded-lg shadow-md p-4 hover:shadow-lg">

// 2. Component-based: Encapsule complexity em componentes
<ProductCard variant="featured" size="large" />

// 3. Props-driven: Variants via props, não classes CSS
const variants = {
  featured: "border-2 border-blue-400 bg-blue-50"
}

// 4. Mobile-first: Design responsivo por padrão
<div className="text-sm md:text-base lg:text-lg">
```

## 🧱 Estrutura de Componentes

### Padrão de Component + Variants
```tsx
// 1. Interface TypeScript
interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  className?: string;
}

// 2. Variants Object
const buttonVariants = {
  variant: {
    primary: 'bg-blue-500 text-white hover:bg-blue-600',
    secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300',
    danger: 'bg-red-500 text-white hover:bg-red-600',
  },
  size: {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg',
  },
};

// 3. Component Implementation
const Button = ({ variant = 'primary', size = 'md', className, children }) => (
  <button 
    className={cn(
      'rounded-lg font-medium transition-colors focus:outline-none focus:ring-2',
      buttonVariants.variant[variant],
      buttonVariants.size[size],
      className
    )}
  >
    {children}
  </button>
);
```

## 🎨 Design System - Paleta de Cores

### Cores Principais (Moda Sustentável)
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        // Azul Sustentável (Primary)
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe', 
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',  // Main blue
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        
        // Laranja Vibrante (Secondary)  
        secondary: {
          50: '#fef7ee',
          100: '#fdedd3',
          200: '#fbd6a5',
          300: '#f8b86d',
          400: '#f59132',
          500: '#f2720c',  // Main orange
          600: '#e35807',
          700: '#bc4208',
          800: '#97350e',
          900: '#7c2d0f',
        },
        
        // Verde Eco (Accent)
        accent: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',  // Main green
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        }
      }
    }
  }
};
```

### Usage das Cores
```tsx
// Primary (Azul) - Actions principais
<button className="bg-primary-500 text-white hover:bg-primary-600">
  Comprar Agora
</button>

// Secondary (Laranja) - CTAs secundários  
<button className="bg-secondary-500 text-white hover:bg-secondary-600">
  Adicionar ao Carrinho
</button>

// Accent (Verde) - Sustentabilidade
<span className="bg-accent-100 text-accent-800 px-2 py-1 rounded-full">
  ♻️ Upcycling
</span>

// Gray Scale - Neutros
<div className="bg-gray-50 text-gray-900 border border-gray-200">
```

## 📐 Typography Scale

### Hierarquia Tipográfica
```tsx
// Headers
<h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900">
  Hero Title
</h1>

<h2 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-gray-900">
  Section Title  
</h2>

<h3 className="text-xl sm:text-2xl md:text-3xl font-medium text-gray-900">
  Subsection
</h3>

<h4 className="text-lg sm:text-xl md:text-2xl font-medium text-gray-800">
  Card Title
</h4>

// Body Text
<p className="text-base sm:text-lg text-gray-700 leading-relaxed">
  Corpo do texto principal
</p>

<p className="text-sm sm:text-base text-gray-600">
  Texto secundário
</p>

// Small Text
<small className="text-xs sm:text-sm text-gray-500">
  Metadados, timestamps
</small>
```

### Font Weights
```tsx
<span className="font-light">    // 300
<span className="font-normal">   // 400 (default)
<span className="font-medium">   // 500
<span className="font-semibold"> // 600
<span className="font-bold">     // 700
<span className="font-extrabold">// 800
```

## 📱 Layout & Spacing

### Container System
```tsx
// Page containers
<div className="container mx-auto px-4 sm:px-6 lg:px-8">
  <div className="max-w-7xl mx-auto"> // Max width container
    <div className="max-w-4xl mx-auto"> // Content container
      <div className="max-w-2xl mx-auto"> // Reading container
```

### Spacing Scale (Tailwind)
```tsx
// Padding/Margin scale (base: 0.25rem = 4px)
className="p-1"    // 4px
className="p-2"    // 8px  
className="p-3"    // 12px
className="p-4"    // 16px (most common)
className="p-6"    // 24px
className="p-8"    // 32px
className="p-12"   // 48px
className="p-16"   // 64px
className="p-20"   // 80px
className="p-24"   // 96px

// Responsive spacing
className="p-4 sm:p-6 md:p-8 lg:p-12"
```

## 🎛️ Componentes Base

### Button Variants
```tsx
// Primary Button
<button className="bg-primary-500 text-white hover:bg-primary-600 focus:ring-primary-500 px-4 py-2 rounded-lg font-medium transition-colors">
  Primary Action
</button>

// Secondary Button  
<button className="bg-white border-2 border-primary-500 text-primary-500 hover:bg-primary-50 px-4 py-2 rounded-lg font-medium transition-colors">
  Secondary Action
</button>

// Danger Button
<button className="bg-red-500 text-white hover:bg-red-600 focus:ring-red-500 px-4 py-2 rounded-lg font-medium transition-colors">
  Delete
</button>

// Ghost Button
<button className="text-gray-700 hover:bg-gray-100 hover:text-gray-900 px-4 py-2 rounded-lg font-medium transition-colors">
  Cancel
</button>
```

### Input Fields
```tsx
// Text Input
<input className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 placeholder-gray-500" />

// Invalid State
<input className="w-full px-3 py-2 border-2 border-red-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-red-50" />

// Disabled State  
<input className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-gray-500 cursor-not-allowed" disabled />
```

### Card Components
```tsx
// Base Card
<div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
  
// Interactive Card  
<div className="bg-white rounded-lg shadow-md border border-gray-200 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer">

// Featured Card
<div className="bg-primary-50 rounded-lg shadow-md border-2 border-primary-400 overflow-hidden">
```

## 📱 Responsive Design

### Breakpoints (Tailwind)
```javascript
// tailwind.config.js breakpoints
sm: '640px',   // Tablet portrait
md: '768px',   // Tablet landscape  
lg: '1024px',  // Desktop
xl: '1280px',  // Large desktop
2xl: '1536px', // Extra large
```

### Mobile-First Examples
```tsx
// Typography responsiva
<h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl">

// Spacing responsivo  
<div className="p-4 sm:p-6 md:p-8 lg:p-12">

// Grid responsivo
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">

// Flex direction
<div className="flex flex-col sm:flex-row items-center gap-4">

// Hidden/shown
<div className="hidden sm:block">  // Hidden on mobile
<div className="block sm:hidden">  // Only on mobile
```

## 🛍️ Componentes Específicos E-commerce

### Product Card
```tsx
const ProductCard = ({ product, featured = false, size = 'medium' }) => (
  <div className={cn(
    "bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow",
    featured && "border-2 border-primary-400 bg-primary-50",
    size === 'small' && "max-w-xs",
    size === 'large' && "max-w-md"
  )}>
    <div className="relative">
      <img className="w-full h-48 object-cover" src={product.image} />
      {product.isUpcycling && (
        <span className="absolute top-2 left-2 bg-accent-100 text-accent-800 px-2 py-1 text-xs font-medium rounded-full">
          ♻️ Upcycling
        </span>
      )}
    </div>
    
    <div className="p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
        {product.title}
      </h3>
      
      <div className="flex items-center gap-2 mb-2">
        <span className="text-sm font-medium text-gray-600">
          {product.designer.name}
        </span>
        {product.designer.verified && (
          <span className="text-primary-500 text-sm">✓</span>
        )}
      </div>
      
      <div className="text-xl font-bold text-primary-600">
        R$ {product.price.toFixed(2)}
      </div>
    </div>
  </div>
);
```

### Designer Profile Card
```tsx
const DesignerProfile = ({ designer, compact = false }) => (
  <div className={cn(
    "bg-white rounded-lg shadow-md border border-gray-200 p-4",
    !compact && "p-6"
  )}>
    <div className="flex items-center gap-4">
      <img 
        className={cn(
          "rounded-full object-cover",
          compact ? "w-12 h-12" : "w-16 h-16"
        )} 
        src={designer.avatar} 
      />
      
      <div className="flex-1">
        <div className="flex items-center gap-2">
          <h3 className={cn(
            "font-semibold text-gray-900",
            compact ? "text-base" : "text-lg"
          )}>
            {designer.name}
          </h3>
          {designer.verified && (
            <span className="text-primary-500">✓</span>
          )}
        </div>
        
        <p className="text-sm text-gray-600 mb-2">
          {designer.specialties.join(", ")}
        </p>
        
        <div className="flex items-center gap-2">
          <div className="flex text-yellow-400">
            {'★'.repeat(Math.floor(designer.rating))}
          </div>
          <span className="text-sm text-gray-600">
            {designer.rating} ({designer.reviewCount} avaliações)
          </span>
        </div>
      </div>
    </div>
    
    {!compact && (
      <p className="text-gray-700 mt-4 text-sm leading-relaxed">
        {designer.bio}
      </p>
    )}
  </div>
);
```

## 🔧 Utilities e Helpers

### cn() Utility (Class Names)
```tsx
// packages/utils/src/cn.ts
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...classes: (string | undefined | false)[]) => {
  return twMerge(clsx(classes));
};

// Usage:
<div className={cn(
  "base-classes",
  condition && "conditional-classes",
  anotherCondition ? "true-classes" : "false-classes",
  className // prop override
)} />
```

### Variant Creator Helper
```tsx
// packages/utils/src/variants.ts
export const createVariants = <T extends Record<string, Record<string, string>>>(
  variants: T
) => variants;

// Usage:
const buttonVariants = createVariants({
  variant: {
    primary: 'bg-blue-500 text-white',
    secondary: 'bg-gray-200 text-gray-900',
  },
  size: {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-base',
  }
});
```

## 📚 Checklists de Desenvolvimento

### ✅ Component Checklist
- [ ] TypeScript interfaces definidas?
- [ ] Variants via props implementados?
- [ ] Responsividade mobile-first?
- [ ] Estados (hover, focus, disabled) incluídos?
- [ ] Acessibilidade (ARIA) considerada?
- [ ] Testes unitários escritos?
- [ ] Storybook stories criadas?

### ✅ Performance Checklist  
- [ ] Classes Tailwind purgadas corretamente?
- [ ] Imagens otimizadas (lazy loading)?
- [ ] Bundle size analisado?
- [ ] Core Web Vitals verificados?

### ✅ UX Checklist
- [ ] Loading states implementados?
- [ ] Error states tratados?
- [ ] Animations suaves (transition-*)?
- [ ] Feedback visual para interactions?

## 🎯 VS Code Extensions Recomendadas

```json
// .vscode/extensions.json
{
  "recommendations": [
    "bradlc.vscode-tailwindcss",      // Tailwind IntelliSense
    "formulahendry.auto-rename-tag",   // Auto rename paired tags
    "christian-kohler.path-intellisense", // Path autocomplete
    "ms-vscode.vscode-typescript-next"  // TypeScript support
  ]
}
```

## 📖 Referências e Recursos

- **Tailwind CSS Docs**: https://tailwindcss.com/docs
- **Headless UI**: https://headlessui.com/ (Accessible components)
- **Radix UI**: https://www.radix-ui.com/ (Primitive components)
- **CVA (Class Variance Authority)**: https://cva.style/ (Advanced variant patterns) 