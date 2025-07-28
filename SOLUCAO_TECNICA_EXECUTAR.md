# 🛠️ GUIA TÉCNICO: Execução da Correção de Infraestrutura

**⚡ SOLUÇÃO:** Downgrade Controlado para Stack Estável  
**⏱️ TEMPO ESTIMADO:** 2 horas  
**👥 RESPONSÁVEL:** DevOps/Tech Lead  

---

## 📋 **PRÉ-REQUISITOS**

```bash
# ✅ Verificar se está no diretório correto
cd apps/mobile

# ✅ Backup do package.json atual
cp package.json package.json.backup

# ✅ Verificar git clean
git status
# ⚠️ Commit todas as mudanças pendentes antes de prosseguir
```

---

## 🚀 **EXECUÇÃO PASSO-A-PASSO**

### **📦 ETAPA 1: React Downgrade (10min)**

```bash
# 1.1 Remover React 19
npm uninstall react react-dom

# 1.2 Instalar React 18.2 (Estável)
npm install react@18.2.0 react-dom@18.2.0

# 1.3 Verificar instalação
npm list react react-dom
```

**✅ Resultado esperado:**
```
├── react@18.2.0
└── react-dom@18.2.0
```

### **📝 ETAPA 2: TypeScript Types (5min)**

```bash
# 2.1 Remover tipos React 19
npm uninstall @types/react

# 2.2 Instalar tipos React 18
npm install --save-dev @types/react@~18.2.0

# 2.3 Verificar instalação
npm list @types/react
```

**✅ Resultado esperado:**
```
└── @types/react@18.2.xx
```

### **🔧 ETAPA 3: TypeScript Downgrade (5min)**

```bash
# 3.1 Remover TypeScript 5.8
npm uninstall typescript

# 3.2 Instalar TypeScript 5.3 (Estável)
npm install --save-dev typescript@~5.3.0

# 3.3 Verificar instalação
npx tsc --version
```

**✅ Resultado esperado:**
```
Version 5.3.x
```

### **📱 ETAPA 4: Expo Fix Automático (15min)**

```bash
# 4.1 Limpar cache
npx expo install --fix

# 4.2 Verificar compatibilidade
npx expo doctor

# 4.3 Limpar node_modules se necessário
rm -rf node_modules package-lock.json
npm install
```

### **🧪 ETAPA 5: Verificação (20min)**

```bash
# 5.1 Verificar TypeScript (CRÍTICO)
npx tsc --noEmit

# ✅ Resultado esperado: ZERO erros
# ❌ Se houver erros, revisar etapas anteriores

# 5.2 Verificar Build
npm run build

# 5.3 Testar Aplicação
npm start
```

### **📊 ETAPA 6: Validação Completa (15min)**

```bash
# 6.1 Verificar componentes críticos
npx tsc --noEmit components/SearchBar.tsx
npx tsc --noEmit components/PriceFilter.tsx

# 6.2 Verificar hooks
npx tsc --noEmit hooks/use-search.ts

# 6.3 Verificar páginas principais
npx tsc --noEmit app/home.tsx
npx tsc --noEmit app/search-results.tsx
```

**✅ Todos devem retornar ZERO erros**

---

## 🎯 **VALIDAÇÃO DE SUCESSO**

### **📊 Checklist de Validação:**

| ✅ Check | Comando | Resultado Esperado |
|----------|---------|-------------------|
| **TypeScript Errors** | `npx tsc --noEmit` | 0 errors ✅ |
| **React Version** | `npm list react` | 18.2.0 ✅ |
| **Types Version** | `npm list @types/react` | ~18.2.0 ✅ |
| **TypeScript Version** | `npx tsc --version` | 5.3.x ✅ |
| **Expo Doctor** | `npx expo doctor` | All green ✅ |
| **App Builds** | `npm run build` | Success ✅ |
| **App Starts** | `npm start` | No errors ✅ |

### **🧪 Teste de Funcionalidade:**

```bash
# Testar SearchBar (nossa implementação)
# 1. Abrir app
# 2. Tocar em categoria (ex: Feminino)
# 3. Verificar navegação para search-results
# 4. Verificar filtros funcionando
# 5. Verificar busca por texto
```

---

## 🚨 **TROUBLESHOOTING**

### **❌ Problema: Ainda há erros TypeScript**

```bash
# Solução 1: Limpar cache TypeScript
rm -rf node_modules/.cache
npx tsc --build --clean

# Solução 2: Resetar completamente
rm -rf node_modules package-lock.json
npm install

# Solução 3: Verificar versões
npm list react @types/react typescript
```

### **❌ Problema: Expo não reconhece React 18**

```bash
# Solução: Force fix
npx expo install --fix
npx expo install react@18.2.0 react-dom@18.2.0
```

### **❌ Problema: IDE ainda mostra erros**

```bash
# Solução: Restart TypeScript Language Server
# VS Code: Ctrl+Shift+P > "TypeScript: Restart TS Server"
# Ou reiniciar IDE completamente
```

### **❌ Problema: App não inicia**

```bash
# Solução: Limpar cache Metro
npx expo start --clear
# ou
npx react-native start --reset-cache
```

---

## 📝 **ARQUIVO DE CONFIGURAÇÃO FINAL**

### **📦 package.json (seções relevantes):**

```json
{
  "dependencies": {
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "react-native": "0.74.x", // (via expo install --fix)
    // ... outras dependências mantidas
  },
  "devDependencies": {
    "@types/react": "~18.2.0", 
    "typescript": "~5.3.0",
    // ... outras devDependencies mantidas
  }
}
```

### **⚙️ tsconfig.json (otimizado):**

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "jsx": "react-jsx",
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "skipLibCheck": true
  }
}
```

---

## 🔄 **ROLLBACK (SE NECESSÁRIO)**

### **⏪ Como reverter mudanças:**

```bash
# 1. Restaurar package.json original
cp package.json.backup package.json

# 2. Reinstalar dependências originais
rm -rf node_modules package-lock.json
npm install

# 3. Verificar restauração
npm list react @types/react typescript
```

---

## 📈 **PRÓXIMOS PASSOS PÓS-CORREÇÃO**

### **🔍 Monitoramento:**

```bash
# Configurar alerts para quando React 19 ecosystem estiver maduro
# GitHub: Watch releases de:
# - nativewind
# - expo
# - @types/react-native
```

### **📅 Plano de Upgrade Futuro:**

```
Q2 2025:
├── 🔍 Verificar NativeWind v5 + React 19 support
├── 🧪 Testar em branch experimental
└── 📊 Avaliar stability do ecosystem

Q3 2025:
├── ⬆️ Executar upgrade controlado
├── 🧪 Extensive testing
└── 🚀 Deploy to production
```

---

## 📞 **SUPORTE**

**🆘 Em caso de problemas:**

1. **Primeiro:** Verificar checklist de validação
2. **Segundo:** Consultar troubleshooting
3. **Terceiro:** Executar rollback se necessário
4. **Último recurso:** Restaurar backup e contactar equipe

---

**🎯 OBJETIVO:** Zero erros TypeScript + Stack estável + Maximum productivity

**⚡ RESULTADO ESPERADO:** Team volta ao desenvolvimento sem interferências do linter

---

*Guia técnico - Dezembro 2024* 