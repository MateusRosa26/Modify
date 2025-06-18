# 🧪 Guia de Testes - Modify

Este guia explica como testar a aplicação Modify tanto na versão web quanto mobile.

## 📋 Pré-requisitos

- Node.js 18+ instalado
- PostgreSQL rodando (para backend)
- Expo CLI instalado globalmente: `npm install -g @expo/cli`
- Dispositivo móvel com Expo Go app OU emulador Android/iOS

## 🚀 Iniciando os Serviços

### 1. Backend (Node.js)

```bash
# Terminal 1 - Backend
cd backend
npm install
npm start
```

O backend estará disponível em: `http://localhost:3333`

### 2. Frontend Web

```bash
# Terminal 2 - Web App
npm run dev:web
```

O web app estará disponível em: `http://localhost:3001` (ou próxima porta disponível)

### 3. Mobile App

```bash
# Terminal 3 - Mobile App
npm run dev:mobile
# ou
cd apps/mobile && expo start
```

## 🔧 Teste de Integração Automatizado

Execute o script de teste para verificar se tudo está funcionando:

```bash
node scripts/test-integration.js
```

Este script verifica:

- ✅ Saúde do backend
- ✅ Disponibilidade do web app
- ✅ Funcionalidade de registro de usuário

## 🌐 Testando a Aplicação Web

### Fluxo de Teste Completo:

1. **Acesse**: `http://localhost:3001`
2. **Welcome Page**: Deve redirecionar automaticamente para `/welcome`
3. **Navegação**: Teste os botões "Começar Agora" e "Já tenho conta"
4. **Registro**:
   - Vá para `/signup`
   - Preencha: Nome, Email, Senha, Confirmar Senha
   - Clique em "SIGN UP"
   - Deve redirecionar para `/dashboard` após sucesso
5. **Login**:
   - Vá para `/login`
   - Use as credenciais criadas no registro
   - Clique em "LOG IN"
   - Deve redirecionar para `/dashboard`
6. **Dashboard**:
   - Verifique se mostra informações do usuário
   - Teste o botão "Logout"

### Indicadores Visuais:

- **Backend Status**: Canto superior direito mostra "Backend: online/offline"
- **Loading States**: Botões mostram "LOGGING IN..." durante requisições
- **Error Messages**: Mensagens de erro aparecem em vermelho

## 📱 Testando a Aplicação Mobile

### Opções de Teste:

#### Opção 1: Dispositivo Físico (Recomendado)

1. **Instale o Expo Go**:

   - iOS: [App Store](https://apps.apple.com/app/expo-go/id982107779)
   - Android: [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. **Execute o app**:

   ```bash
   cd apps/mobile
   expo start
   ```

3. **Conecte**:
   - **iOS**: Abra a câmera e escaneie o QR code
   - **Android**: Abra o Expo Go e escaneie o QR code

#### Opção 2: Emulador Android

1. **Configure Android Studio** e crie um AVD
2. **Inicie o emulador**
3. **Execute**:
   ```bash
   cd apps/mobile
   expo start --android
   ```

#### Opção 3: Simulador iOS (apenas macOS)

1. **Instale Xcode** da App Store
2. **Execute**:
   ```bash
   cd apps/mobile
   expo start --ios
   ```

#### Opção 4: Web (para desenvolvimento rápido)

```bash
cd apps/mobile
expo start --web
```

Acesse: `http://localhost:19006`

### Fluxo de Teste Mobile:

1. **Welcome Screen**: Verifique layout mobile-first
2. **Navegação**: Teste botões "Começar Agora" e "Já tenho conta"
3. **Formulários**: Teste registro e login
4. **Responsividade**: Verifique em diferentes tamanhos de tela
5. **Performance**: Observe tempo de carregamento

## 🔍 Debugging e Troubleshooting

### Backend Issues:

```bash
# Verificar logs do backend
cd backend
npm start

# Testar endpoint diretamente
curl http://localhost:3333/health
```

### Frontend Issues:

```bash
# Limpar cache do Next.js
npm run clean:web

# Verificar logs do browser
# Abra DevTools (F12) -> Console
```

### Mobile Issues:

```bash
# Limpar cache do Expo
cd apps/mobile
expo start --clear

# Verificar logs
# No terminal onde rodou expo start
# Ou no Expo DevTools que abre no browser
```

### Problemas Comuns:

#### 1. "Backend: offline"

- ✅ Verifique se o backend está rodando na porta 3333
- ✅ Confirme se PostgreSQL está ativo
- ✅ Verifique variáveis de ambiente

#### 2. "CORS Error"

- ✅ Backend configurado para aceitar requests do frontend
- ✅ Verifique FRONTEND_URL no .env do backend

#### 3. Mobile não conecta

- ✅ Dispositivo e computador na mesma rede WiFi
- ✅ Firewall não está bloqueando a porta
- ✅ Use tunnel se necessário: `expo start --tunnel`

## 📊 Métricas de Performance

### Web App:

- **First Load**: < 3s
- **Navigation**: < 500ms
- **API Calls**: < 1s

### Mobile App:

- **App Launch**: < 5s
- **Screen Transitions**: < 300ms
- **API Calls**: < 2s (considerando rede móvel)

## 🧪 Testes Automatizados

### Executar testes unitários:

```bash
# Web
cd apps/web
npm test

# Mobile
cd apps/mobile
npm test
```

### Executar testes E2E (quando implementados):

```bash
npm run test:e2e
```

## 📝 Checklist de Teste

### ✅ Funcionalidades Básicas:

- [ ] Backend responde em /health
- [ ] Web app carrega em localhost
- [ ] Mobile app conecta via Expo
- [ ] Navegação entre páginas funciona
- [ ] Formulários enviam dados
- [ ] Autenticação funciona
- [ ] Dashboard mostra dados do usuário
- [ ] Logout funciona

### ✅ UX/UI:

- [ ] Design responsivo (mobile-first)
- [ ] Loading states visíveis
- [ ] Error messages claras
- [ ] Navegação intuitiva
- [ ] Cores da paleta aplicadas
- [ ] Tipografia consistente

### ✅ Performance:

- [ ] Carregamento rápido
- [ ] Transições suaves
- [ ] Sem memory leaks
- [ ] API calls otimizadas

## 🚀 Próximos Passos

Após confirmar que tudo está funcionando:

1. **Implementar mais funcionalidades**:

   - Perfil de usuário
   - Catálogo de produtos
   - Sistema de chat
   - Pagamentos

2. **Melhorar testes**:

   - Testes E2E com Playwright/Cypress
   - Testes de performance
   - Testes de acessibilidade

3. **Deploy**:
   - Backend: Railway, Heroku, ou DigitalOcean
   - Web: Vercel ou Netlify
   - Mobile: Expo EAS Build

---

**💡 Dica**: Mantenha os 3 terminais abertos durante o desenvolvimento para monitorar logs em tempo real!
