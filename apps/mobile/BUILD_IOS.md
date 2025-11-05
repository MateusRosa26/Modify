# Guia de Build iOS

## 📱 Sim, é possível criar builds iOS da mesma forma que Android!

Este guia explica como criar builds iOS usando EAS Build, similar ao processo de criação de APKs para Android.

## 🎯 Situação Atual: TestFlight Aguardando Aprovação

Enquanto espera a aprovação da Apple para TestFlight, você tem duas opções principais:
1. **Ad-Hoc Build** - Instalação direta em dispositivos específicos (MAIS RÁPIDO AGORA)
2. **Development Build** - Para testes com atualizações OTA via QR code

## 🚀 Comandos Disponíveis

### 1️⃣ Build Ad-Hoc (RECOMENDADO enquanto aguarda TestFlight)
**O que é?** Ad-Hoc permite instalar o app diretamente no iPhone/iPad sem App Store, sem TestFlight - só precisa registrar o UDID do dispositivo.

```bash
npm run build:ios:adhoc
# ou
eas build --platform ios --profile preview-adhoc
```

**Como funciona:**
- ✅ Você registra o UDID do iPhone/iPad no EAS
- ✅ Gera o build com certificado Ad-Hoc
- ✅ Baixa o `.ipa` e instala diretamente no dispositivo
- ✅ **Funciona SEM precisar esperar aprovação da Apple**
- ⚠️ Limite: Até 100 dispositivos por certificado (suficiente para testes)

**Passo a passo completo abaixo ↓**

### 2️⃣ Build Development (Para desenvolvimento ativo)
Permite instalar via QR code e receber atualizações OTA (como Expo Go, mas com seu app customizado):

```bash
npm run build:ios:simulator
# ou para dispositivo real:
eas build --platform ios --profile development
```

**Como funciona:**
- ✅ Gera um app que se conecta ao servidor de desenvolvimento
- ✅ Você escaneia QR code para instalar
- ✅ Mudanças no código aparecem automaticamente (como Expo Go)
- ⚠️ Requer servidor Expo rodando para funcionar

### 3️⃣ Build Preview (Internal Distribution)
Equivalente ao APK preview do Android (mas requer TestFlight):
```bash
npm run build:ios:preview
# ou
eas build --platform ios --profile preview
```
- ⚠️ **Requer TestFlight** (você ainda está aguardando aprovação)
- ✅ Útil depois que a Apple aprovar sua conta

### 4️⃣ Build Production (App Store)
Para publicar na App Store (depois da aprovação):
```bash
npm run build:ios:production
# ou
eas build --platform ios --profile production
```
- ✅ Pronto para submissão na App Store
- ✅ Gera automaticamente incremento de versão

## ⚙️ Diferenças Importantes: iOS vs Android

### Android (APK)
- ✅ Pode baixar APK e instalar diretamente
- ✅ Não precisa de registro de dispositivos
- ✅ Instalação simples via arquivo

### iOS (IPA)
- ⚠️ **Não pode instalar diretamente como APK**
- ⚠️ Precisa de distribuição via:
  - **TestFlight** (recomendado - fácil e gratuito)
  - **Ad-Hoc** (requer UDIDs registrados)
  - **App Store** (para produção)
- ⚠️ Requer conta Apple Developer ($99/ano)

## 📋 Passos para Build iOS

### 1. Configurar Certificados (Primeira vez)
O EAS Build gerencia automaticamente, mas na primeira vez você precisará:
- Ter uma conta Apple Developer ativa
- Autorizar o EAS a gerenciar certificados
- O EAS vai fazer isso automaticamente quando você rodar o primeiro build

### 2. Build Preview (Recomendado para testes)
```bash
cd apps/mobile
npm run build:ios:preview
```

### 3. Acessar o Build
Após o build completar:
1. Acesse https://expo.dev/accounts/[seu-usuario]/projects/Modify/builds
2. Baixe o arquivo `.ipa`
3. Para instalar:
   - **TestFlight**: Use `eas submit --platform ios` ou faça upload manual no App Store Connect
   - **Ad-Hoc**: Instale via link direto (se configurado)

## 🔧 Passo a Passo Completo: Build Ad-Hoc (ENQUANTO AGUARDA TESTFLIGHT)

### Passo 1: Descobrir o UDID do iPhone/iPad

**📖 Veja o guia completo:** `COMO_DESCOBRIR_UDID.md`

**Resumo rápido:**

**Opção A - Via Mac (MAIS FÁCIL):**
1. Conecte iPhone/iPad ao Mac via USB
2. Abra **Finder**
3. Clique no dispositivo
4. Procure "Identificador" ou "UDID"
5. Clique para copiar automaticamente

**Opção B - Via iPhone (Sem Mac):**
1. Safari > https://www.udid.tech/
2. Toque "Get UDID"
3. Instale o perfil (seguro)
4. Copie o UDID exibido

**Formato do UDID:** `00008030-001A1D2A1E38002E` (40 caracteres com hífens)

### Passo 2: Registrar o UDID no EAS

**📖 Veja o guia completo:** `COMO_REGISTRAR_DISPOSITIVO.md`

**Resumo rápido:**

```bash
cd apps/mobile
eas device:create
```

O EAS vai perguntar:
1. **Platform:** Selecione `iOS`
2. **Name:** Dê um nome descritivo (ex: "iPhone João")
3. **UDID:** Cole o UDID que você copiou

**Ver dispositivos registrados:**
```bash
eas device:list
```

**💡 Dica:** Cada dispositivo precisa ser registrado apenas UMA VEZ. Depois, você pode usar em todos os builds Ad-Hoc futuros!

### Passo 3: Criar o Build Ad-Hoc

```bash
npm run build:ios:adhoc
```

Ou diretamente:
```bash
eas build --platform ios --profile preview-adhoc
```

O EAS vai:
1. Gerar automaticamente o certificado Ad-Hoc
2. Compilar seu app
3. Criar o arquivo `.ipa` com os dispositivos registrados

**Tempo:** ~15-30 minutos na primeira vez, depois ~10-15 minutos

### Passo 4: Baixar e Instalar o Build

**Opção A - Via Dashboard do EAS:**
1. Após o build completar, você verá um link
2. Acesse o dashboard: https://expo.dev/accounts/[seu-usuario]/projects/Modify/builds
3. Baixe o arquivo `.ipa`
4. No Mac:
   - Conecte o iPhone/iPad
   - Abra **Finder**
   - Arraste o `.ipa` para o dispositivo
   - O app será instalado automaticamente

**Opção B - Via Link Direto:**
1. No dashboard do EAS, há um link de instalação
2. Abra esse link no iPhone/iPad
3. Siga as instruções para instalar

**Opção C - Via AirDrop:**
1. Baixe o `.ipa` no Mac
2. Arraste para o iPhone/iPad na janela do AirDrop
3. No iPhone, toque em "Instalar"

### Passo 5: Confiar no Desenvolvedor (Primeira Instalação)

Na primeira vez que instalar um app Ad-Hoc:
1. No iPhone/iPad, vá em **Settings** > **General** > **VPN & Device Management**
2. Encontre o perfil do desenvolvedor
3. Toque em **Trust** [Nome do Desenvolvedor]
4. Confirme clicando em **Trust** novamente
5. O app agora deve abrir normalmente

## ⚙️ Comparação: Ad-Hoc vs APK Android

| Recurso | Android APK | iOS Ad-Hoc |
|---------|-------------|------------|
| Instalação direta | ✅ Sim | ✅ Sim |
| Precisa registro? | ❌ Não | ✅ Sim (UDID) |
| Limite dispositivos | Ilimitado | 100 por certificado |
| Precisa aprovação? | ❌ Não | ❌ Não |
| Tempo primeiro build | ~10min | ~15-30min |
| Próximos builds | ~5min | ~10-15min |

**Conclusão:** Ad-Hoc é a melhor alternativa enquanto aguarda TestFlight! Funciona quase igual ao APK, só precisa registrar os UDIDs uma vez.

## 📝 Notas Importantes

1. **Expo Go não funciona para builds customizados**: Diferente do desenvolvimento, os builds iOS/Android não podem rodar no Expo Go. Eles são apps standalone.

2. **Build time**: Builds iOS levam mais tempo que Android (geralmente 15-30 minutos)

3. **Primeiro build**: O primeiro build iOS pode levar mais tempo pois o EAS precisa configurar certificados

4. **Simulador vs Dispositivo Real**: Builds para simulador são diferentes de builds para dispositivos reais

## 🆘 Troubleshooting

### Erro de Certificado
Se tiver problemas com certificados:
```bash
eas credentials
```
E gerencie os certificados manualmente se necessário.

### Verificar Status do Build
```bash
eas build:list
```

### Ver Logs do Build
Acesse o link fornecido após iniciar o build ou:
```bash
eas build:view [BUILD_ID]
```

## 🎯 Resumo Rápido: Build iOS ENQUANTO AGUARDA TESTFLIGHT

**Situação:** TestFlight aguardando aprovação da Apple

**Solução:** Use Ad-Hoc Build (funciona AGORA mesmo!)

```bash
# 1. Descobrir UDID do iPhone/iPad
#    - Mac: Finder > Dispositivo > Identificador
#    - iPhone: https://www.udid.tech/

# 2. Registrar dispositivo no EAS
cd apps/mobile
eas device:create

# 3. Criar build Ad-Hoc
npm run build:ios:adhoc

# 4. Baixar .ipa do dashboard do EAS
# 5. Instalar no iPhone (drag & drop ou link)
# 6. Settings > General > VPN & Device Management > Trust
```

**Pronto!** O app está instalado e funcionando, sem precisar esperar TestFlight! 🎉

---

## 🔄 Quando TestFlight for Aprovado

Depois que a Apple aprovar:
1. Use `npm run build:ios:preview` ou `build:ios:production`
2. Submeta via `eas submit --platform ios`
3. Testers podem instalar pelo TestFlight (mais fácil que Ad-Hoc)

---

## 📚 Comandos Úteis

```bash
# Ver dispositivos registrados
eas device:list

# Ver builds recentes
eas build:list

# Ver detalhes de um build específico
eas build:view [BUILD_ID]

# Gerenciar certificados (se tiver problemas)
eas credentials
```

---

**💡 Dica**: Ad-Hoc é perfeito para testes enquanto espera TestFlight! Funciona igual ao APK, só precisa registrar os UDIDs uma vez.
