# 🛡️ HARDENING FASE 1 - PLANO DE SEGURANÇA CRÍTICA

## 📋 **ANÁLISE DO RESUMO**

### **✅ PONTOS VÁLIDOS E CRÍTICOS:**
1. **🔑 Chaves expostas em app.json** - **CRÍTICO**: Chaves Supabase hardcoded são um risco de segurança
2. **🌍 Variáveis de ambiente** - **CORRETO**: Usar .env para configurações sensíveis
3. **🔗 URLs fixas de Storage** - **VÁLIDO**: URLs hardcoded podem quebrar e são menos flexíveis
4. **📂 Pasta supabase/** - **QUESTIONÁVEL**: Já foi removida anteriormente

### **⚠️ PONTOS QUE PRECISAM DE AJUSTE:**
1. **Configuração Expo**: O projeto já usa `Constants.expoConfig?.extra` corretamente
2. **GitIgnore**: `.env` já está listado no .gitignore
3. **Arquitetura**: Precisa considerar build/deployment do Expo

---

## 🎯 **PLANO DE EXECUÇÃO DETALHADO**

### **FASE 1.1: CONFIGURAÇÃO DE VARIÁVEIS DE AMBIENTE**

#### **📝 Tarefa 1.1.1: Criar arquivo .env**
```bash
# apps/mobile/.env
SUPABASE_URL=https://ubbihsxoyvkprmtaqile.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InViYmloc3hveXZrcHJtdGFxaWxlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMzOTMzNTcsImV4cCI6MjA2ODk2OTM1N30.4_A_O953f8tOV5kpYA4DWjru44sfJZi9RIwHNlYL1DM
```

**🎯 Objetivo**: Centralizar configurações sensíveis
**⏱️ Tempo**: 2 minutos
**🔧 Complexidade**: Baixa

#### **📝 Tarefa 1.1.2: Criar app.config.ts**
```typescript
// apps/mobile/app.config.ts
import { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'Modify',
  slug: 'Modify',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'modify',
  userInterfaceStyle: 'automatic',
  newArchEnabled: true,
  ios: {
    supportsTablet: true
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/images/adaptive-icon.png',
      backgroundColor: '#ffffff'
    },
    edgeToEdgeEnabled: true
  },
  web: {
    bundler: 'metro',
    output: 'static',
    favicon: './assets/images/favicon.png'
  },
  plugins: [
    'expo-router',
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        imageWidth: 200,
        resizeMode: 'contain',
        backgroundColor: '#ffffff'
      }
    ],
    'expo-localization'
  ],
  experiments: {
    typedRoutes: true
  },
  extra: {
    supabaseUrl: process.env.SUPABASE_URL,
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY,
  }
});
```

**🎯 Objetivo**: Configuração dinâmica baseada em variáveis de ambiente
**⏱️ Tempo**: 10 minutos
**🔧 Complexidade**: Média

---

### **FASE 1.2: REMOÇÃO DE DADOS SENSÍVEIS**

#### **📝 Tarefa 1.2.1: Limpar app.json**
```json
{
  "expo": {
    "name": "Modify",
    "slug": "Modify",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "scheme": "modify",
    "userInterfaceStyle": "automatic",
    "newArchEnabled": true,
    "ios": {
      "supportsTablet": true
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      },
      "edgeToEdgeEnabled": true
    },
    "web": {
      "bundler": "metro",
      "output": "static",
      "favicon": "./assets/images/favicon.png"
    },
    "plugins": [
      "expo-router",
      [
        "expo-splash-screen",
        {
          "image": "./assets/images/splash-icon.png",
          "imageWidth": 200,
          "resizeMode": "contain",
          "backgroundColor": "#ffffff"
        }
      ],
      "expo-localization"
    ],
    "experiments": {
      "typedRoutes": true
    }
  }
}
```

**🎯 Objetivo**: Remover chaves hardcoded
**⏱️ Tempo**: 3 minutos
**🔧 Complexidade**: Baixa

---

### **FASE 1.3: CORREÇÃO DE URLs FIXAS DE STORAGE**

#### **📝 Tarefa 1.3.1: Criar utilitário de Storage**
```typescript
// apps/mobile/utils/storage-utils.ts
import { supabase } from '../lib/supabase';

/**
 * Gera URL pública do Supabase Storage
 * @param bucket Nome do bucket
 * @param path Caminho do arquivo
 * @returns URL pública completa
 */
export const getStoragePublicUrl = (bucket: string, path: string): string => {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
};

/**
 * URLs específicas para logos do projeto
 */
export const STORAGE_URLS = {
  LOGO_MAIN: () => getStoragePublicUrl('logos', 'LOGO C EFEITOS S_ BG.png'),
  LOGO_SMALL: () => getStoragePublicUrl('logos', 'LOGO C EFEITOS S_ BG.png'),
} as const;
```

**🎯 Objetivo**: Centralizar e dinamizar URLs de storage
**⏱️ Tempo**: 8 minutos
**🔧 Complexidade**: Média

#### **📝 Tarefa 1.3.2: Atualizar home.tsx**
```typescript
// apps/mobile/app/home.tsx - Linhas ~126 e ~369
import { STORAGE_URLS } from '../utils/storage-utils';

// Linha ~126
<Image
  source={{ uri: STORAGE_URLS.LOGO_MAIN() }}
  className="w-24 h-24"
  resizeMode="contain"
/>

// Linha ~369
<Image
  source={{ uri: STORAGE_URLS.LOGO_SMALL() }}
  className="w-10 h-10"
  resizeMode="contain"
/>
```

**🎯 Objetivo**: Substituir URLs hardcoded
**⏱️ Tempo**: 5 minutos
**🔧 Complexidade**: Baixa

---

### **FASE 1.4: VALIDAÇÃO E TESTES**

#### **📝 Tarefa 1.4.1: Verificar configuração**
```bash
# Testar se as variáveis estão sendo lidas corretamente
npx expo start --clear
```

#### **📝 Tarefa 1.4.2: Verificar URLs de Storage**
```typescript
// Teste no console do app
console.log('Supabase URL:', Constants.expoConfig?.extra?.supabaseUrl);
console.log('Storage Logo:', STORAGE_URLS.LOGO_MAIN());
```

**🎯 Objetivo**: Garantir que tudo funciona corretamente
**⏱️ Tempo**: 10 minutos
**🔧 Complexidade**: Baixa

---

## ⚠️ **CONSIDERAÇÕES IMPORTANTES**

### **🚨 PROBLEMA POTENCIAL: EXPO BUILD**
O Expo pode não conseguir ler variáveis de ambiente durante o build em produção. 

**💡 SOLUÇÕES:**
1. **Opção A**: Usar `expo-constants` com `app.config.ts` (implementado acima)
2. **Opção B**: Usar EAS Build com variáveis de ambiente
3. **Opção C**: Manter configuração no `app.config.ts` mas com valores diferentes por ambiente

### **🔐 SEGURANÇA REAL vs PERCEBIDA**
- **Chave ANON**: É pública por natureza, pode ser vista no client
- **Segurança real**: Vem das políticas RLS no Supabase
- **Benefício**: Facilita rotação de chaves e diferentes ambientes

### **📱 DEPLOYMENT CONSIDERATIONS**
- **Development**: Lê do .env local
- **Production**: Precisa configurar no EAS Build ou similar
- **Testing**: Pode usar diferentes chaves por ambiente

---

## 📊 **CRONOGRAMA DE EXECUÇÃO**

| Fase | Tarefa | Tempo | Prioridade | Risco |
|------|--------|-------|------------|-------|
| 1.1.1 | Criar .env | 2min | 🔴 Alta | Baixo |
| 1.1.2 | Criar app.config.ts | 10min | 🔴 Alta | Médio |
| 1.2.1 | Limpar app.json | 3min | 🔴 Alta | Baixo |
| 1.3.1 | Utilitário Storage | 8min | 🟡 Média | Baixo |
| 1.3.2 | Atualizar home.tsx | 5min | 🟡 Média | Baixo |
| 1.4.1 | Testes config | 10min | 🔴 Alta | Médio |
| 1.4.2 | Testes Storage | 5min | 🟡 Média | Baixo |

**⏱️ TEMPO TOTAL ESTIMADO: 43 minutos**

---

## ✅ **CHECKLIST DE VALIDAÇÃO**

### **Antes da Implementação:**
- [ ] Backup do projeto atual
- [ ] Verificar se .env está no .gitignore (✅ já está)
- [ ] Anotar chaves atuais para referência

### **Durante a Implementação:**
- [ ] .env criado com variáveis corretas
- [ ] app.config.ts criado e funcionando
- [ ] app.json limpo (sem extra.supabaseUrl/supabaseAnonKey)
- [ ] utils/storage-utils.ts criado
- [ ] home.tsx atualizado
- [ ] Testes realizados

### **Após a Implementação:**
- [ ] App funciona em desenvolvimento
- [ ] URLs de Storage carregam corretamente
- [ ] Supabase conecta normalmente
- [ ] Commit realizado com mensagem apropriada
- [ ] .env adicionado ao .gitignore (se necessário)

---

## 🎯 **PRÓXIMOS PASSOS (FASE 2)**

1. **Configuração EAS Build** para produção
2. **Rotação de chaves** Supabase (se necessário)
3. **Diferentes ambientes** (dev/staging/prod)
4. **Monitoramento de segurança** adicional
5. **Auditoria de outras URLs hardcoded** no projeto

---

## 📝 **MENSAGEM DE COMMIT SUGERIDA**

```bash
git add .
git commit -m "security: remover chaves do app.json; ler Supabase via env; substituir URLs fixas de Storage

- Move configurações Supabase de app.json para variáveis de ambiente
- Cria app.config.ts para configuração dinâmica
- Adiciona utilitário para URLs de Storage dinâmicas
- Remove URLs hardcoded do Supabase Storage
- Melhora segurança e flexibilidade de configuração"
```

---

**🎯 STATUS**: Pronto para implementação
**🔒 IMPACTO DE SEGURANÇA**: Alto (remove exposição de chaves)
**⚡ IMPACTO DE FUNCIONALIDADE**: Baixo (mudanças transparentes)
**🚀 PRIORIDADE**: Alta (implementar antes do próximo deploy)
