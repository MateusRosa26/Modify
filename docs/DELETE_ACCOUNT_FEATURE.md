# 🗑️ Funcionalidade de Deletar Conta - Modify

## 📋 **Visão Geral**

Esta funcionalidade permite que usuários e vendedores deletem suas contas permanentemente, removendo todos os dados associados do sistema.

## 🔧 **Implementação Técnica**

### **Backend (Node.js + Sequelize)**

#### **Endpoint:**
```
DELETE /users/account
```

#### **Autenticação:**
- Requer token JWT válido
- Usuário só pode deletar sua própria conta

#### **Processo de Exclusão:**
1. **Verificação de permissões** - Confirma que o usuário pode deletar a conta
2. **Transação de banco** - Garante consistência dos dados
3. **Exclusão em cascata** - Remove dados relacionados na ordem correta:
   - Pedidos (como cliente e vendedor)
   - Produtos (se vendedor)
   - Avaliações de produtos
   - Lista de desejos
   - Carrinho
   - Endereços
   - Medidas corporais
   - Perfis sociais
   - Perfil de designer (se vendedor)
   - Usuário (dados principais)

#### **Arquivos Modificados:**
- `backend/src/routes/user-routes.js` - Nova rota DELETE
- `backend/src/controllers/user-controller.js` - Controller deleteAccount
- `backend/src/services/user-service.js` - Lógica de exclusão

### **Frontend (React Native + Expo)**

#### **Componentes Criados:**
- `DeleteAccountModal.tsx` - Modal de confirmação
- `use-delete-account.ts` - Hook para gerenciar exclusão

#### **Telas Modificadas:**
- `apps/mobile/app/user/index.tsx` - Botão na área do usuário
- `apps/mobile/app/seller-dashboard/settings/index.tsx` - Botão no seller dashboard

## 🎯 **Fluxo de Uso**

### **Para Usuários (CLIENT):**
1. Acessar perfil do usuário
2. Clicar em "Deletar Conta"
3. Ler avisos sobre consequências
4. Digitar "DELETAR" para confirmar
5. Confirmar ação final
6. Conta e dados são removidos permanentemente

### **Para Vendedores (SELLER/DESIGNER):**
1. Acessar configurações do seller dashboard
2. Ir para seção "Zona de Perigo"
3. Clicar em "Deletar Conta"
4. Seguir mesmo processo de confirmação

## ⚠️ **Avisos Importantes**

### **Dados Removidos:**
- **Usuários:** Dados pessoais, endereços, pedidos, avaliações, lista de desejos, carrinho
- **Vendedores:** Todos os dados acima + perfil profissional, produtos criados, pedidos recebidos

### **Consequências:**
- **Irreversível** - Não pode ser desfeito
- **Pedidos em andamento** - Serão cancelados (vendedores)
- **Clientes notificados** - Sobre cancelamentos
- **Dados de vendas** - Removidos permanentemente

## 🔒 **Segurança**

### **Validações:**
- Confirmação dupla (texto + botão)
- Verificação de autenticação
- Transações de banco para consistência
- Logs de auditoria

### **Proteções:**
- Usuário só pode deletar própria conta
- Confirmação obrigatória
- Avisos claros sobre consequências

## 🧪 **Testes Recomendados**

### **Cenários de Teste:**
1. **Usuário comum** - Deletar conta com pedidos
2. **Vendedor** - Deletar conta com produtos e vendas
3. **Confirmação incorreta** - Tentar com texto errado
4. **Sem autenticação** - Tentar sem login
5. **Transação falha** - Simular erro de banco

### **Verificações:**
- Dados realmente removidos
- Relacionamentos limpos
- Cache local limpo
- Logout automático
- Redirecionamento correto

## 📱 **Interface do Usuário**

### **Design:**
- **Cores vermelhas** - Para indicar perigo
- **Avisos claros** - Sobre consequências
- **Confirmação dupla** - Texto + botão
- **Loading states** - Durante processo
- **Feedback visual** - Confirmação de sucesso

### **Acessibilidade:**
- Textos claros e objetivos
- Contraste adequado
- Botões grandes e fáceis de tocar
- Avisos em destaque

## 🚀 **Deploy e Configuração**

### **Variáveis de Ambiente:**
```env
EXPO_PUBLIC_API_URL=http://localhost:3001
```

### **Dependências:**
- Backend: Sequelize, Express
- Frontend: React Native, Expo, AsyncStorage

## 📊 **Monitoramento**

### **Logs Importantes:**
- Tentativas de exclusão
- Sucessos e falhas
- Dados removidos
- Tempo de processamento

### **Métricas:**
- Taxa de exclusão por tipo de usuário
- Motivos de falha
- Tempo médio de processamento

## 🔄 **Manutenção**

### **Atualizações Futuras:**
- Adicionar período de carência (ex: 30 dias)
- Implementar backup temporário
- Adicionar motivos de exclusão
- Melhorar logs de auditoria

### **Considerações:**
- LGPD compliance
- Backup de dados críticos
- Notificações para administradores
- Relatórios de exclusão
