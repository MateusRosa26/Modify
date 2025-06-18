# 🚀 Quick Start - Modify

## ⚡ Início Rápido (3 comandos)

```bash
# 1. Instalar dependências
npm run setup

# 2. Iniciar todos os serviços
npm run dev:all

# 3. Testar integração
npm run test:integration
```

## 🌐 URLs de Acesso

- **Backend API**: http://localhost:3333
- **Web App**: http://localhost:3001 (ou próxima porta disponível)
- **Mobile**: Escaneie QR code no terminal

## 📱 Teste Mobile - Opções Rápidas

### Opção 1: Dispositivo Físico (Mais Rápido)

1. Instale **Expo Go** no seu celular
2. Execute: `npm run dev:mobile`
3. Escaneie o QR code

### Opção 2: Web (Para teste rápido)

1. Execute: `cd apps/mobile && expo start --web`
2. Acesse: http://localhost:19006

### Opção 3: Emulador

- **Android**: `cd apps/mobile && expo start --android`
- **iOS**: `cd apps/mobile && expo start --ios` (apenas macOS)

## ✅ Checklist de Teste Rápido

### Web App:

- [ ] Acesse http://localhost:3001
- [ ] Vá para `/signup` e crie uma conta
- [ ] Faça login em `/login`
- [ ] Verifique o dashboard

### Mobile App:

- [ ] Conecte via Expo Go
- [ ] Teste navegação entre telas
- [ ] Teste formulários de login/signup

## 🔧 Comandos Úteis

```bash
# Iniciar apenas backend
npm run dev:backend

# Iniciar apenas web
npm run dev:web

# Iniciar apenas mobile
npm run dev:mobile

# Limpar cache
npm run clean

# Testar integração
npm run test:integration
```

## 🚨 Problemas Comuns

### Backend não inicia:

```bash
cd backend
npm install
npm start
```

### Web app não carrega:

```bash
npm run clean:web
npm run dev:web
```

### Mobile não conecta:

- Verifique se está na mesma rede WiFi
- Use: `expo start --tunnel`

## 📊 Status dos Serviços

Verifique se tudo está funcionando:

- ✅ Backend: http://localhost:3333/health
- ✅ Web: Indicador "Backend: online" no canto superior direito
- ✅ Mobile: Conecta sem erros no Expo Go

---

**🎯 Meta**: Em 5 minutos você deve ter tudo rodando e testando!
