# 🚚 PLANO DE INTEGRAÇÃO - SISTEMA DE LOGÍSTICA REVERSA

## 📋 **VISÃO GERAL**

Este documento define a implementação completa do sistema de logística reversa no Modify, incluindo:
- Botões de cancelamento antes do envio
- Botões de devolução + estorno após recebimento (7 dias)
- Redesign da página "Meus Pedidos" para melhor organização
- Estrutura de banco de dados necessária

---

## 🎯 **REQUISITOS FUNCIONAIS**

### **1. Estados dos Pedidos e Ações Disponíveis**

| Status do Pedido | Ação Disponível | Prazo | Descrição |
|------------------|-----------------|-------|-----------|
| `pending` | **Cancelar Pedido** | Ilimitado | Cliente pode cancelar antes do processamento |
| `processing` | **Cancelar Pedido** | Ilimitado | Cliente pode cancelar antes do envio |
| `shipped` | **Rastrear** | - | Apenas rastreamento disponível |
| `delivered` | **Avaliar + Devolver** | 7 dias | Cliente pode avaliar e solicitar devolução |
| `cancelled` | **Ver Detalhes** | - | Apenas visualização |
| `returned` | **Ver Detalhes** | - | Apenas visualização |

### **2. Fluxo de Logística Reversa**

```
┌─────────────────┐
│  Pedido Entregue │
└─────────┬───────┘
          │
          ▼
    ┌─────────────┐
    │ Cliente quer │
    │  devolver?  │
    └─────┬───────┘
          │
    ┌─────┴─────┐
    │           │
    ▼           ▼
┌─────────┐ ┌─────────┐
│   Sim   │ │   Não   │
└────┬────┘ └────┬────┘
     │           │
     ▼           ▼
┌─────────┐ ┌─────────┐
│Solicitar│ │ Apenas  │
│Devolução│ │Avaliar  │
└────┬────┘ └─────────┘
     │
     ▼
┌─────────────┐
│ 7 dias      │
│ expiraram?  │
└─────┬───────┘
      │
  ┌───┴───┐
  │       │
  ▼       ▼
┌─────┐ ┌─────┐
│ Não │ │ Sim │
└──┬──┘ └──┬──┘
   │       │
   ▼       ▼
┌─────┐ ┌─────┐
│Ativo│ │Inativo│
└──┬──┘ └─────┘
   │
   ▼
┌─────────────┐
│Preencher    │
│Formulário   │
└─────┬───────┘
      │
      ▼
┌─────────────┐
│Aguardar     │
│Aprovação    │
└─────┬───────┘
      │
      ▼
┌─────────────┐
│ Aprovado?   │
└─────┬───────┘
      │
  ┌───┴───┐
  │       │
  ▼       ▼
┌─────┐ ┌─────┐
│ Sim │ │ Não │
└──┬──┘ └──┬──┘
   │       │
   ▼       ▼
┌─────┐ ┌─────┐
│Enviar│ │Rejeitado│
│Produto│ └─────┘
└──┬───┘
   │
   ▼
┌─────────────┐
│Designer     │
│Recebe       │
└─────┬───────┘
      │
      ▼
┌─────────────┐
│Processar    │
│Estorno      │
└─────┬───────┘
      │
      ▼
┌─────────────┐
│Devolução    │
│Concluída    │
└─────────────┘
```

---

## 🗄️ **ESTRUTURA DO BANCO DE DADOS**

### **1. Atualização da Tabela `orders`**

```sql
-- Adicionar campos para controle de logística reversa
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS return_eligible_until TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS can_cancel_until TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS shipped_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS delivered_at TIMESTAMP WITH TIME ZONE;
```

### **2. Nova Tabela: `order_returns`**

```sql
CREATE TABLE order_returns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  
  -- Dados da solicitação
  return_reason TEXT NOT NULL,
  return_type VARCHAR(20) DEFAULT 'FULL_RETURN' CHECK (return_type IN ('FULL_RETURN', 'PARTIAL_RETURN')),
  requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Controle de prazos
  return_deadline TIMESTAMP WITH TIME ZONE NOT NULL, -- 7 dias após entrega
  shipping_deadline TIMESTAMP WITH TIME ZONE, -- Prazo para postagem
  
  -- Status da devolução
  status VARCHAR(30) DEFAULT 'PENDING_APPROVAL' CHECK (status IN (
    'PENDING_APPROVAL',    -- Aguardando aprovação do designer
    'APPROVED',           -- Aprovado pelo designer
    'REJECTED',           -- Rejeitado pelo designer
    'SHIPPED_BY_CUSTOMER', -- Cliente postou devolução
    'RECEIVED_BY_DESIGNER', -- Designer recebeu
    'REFUNDED',           -- Estorno processado
    'EXPIRED'             -- Prazo expirado
  )),
  
  -- Dados de envio
  return_tracking_code VARCHAR(100),
  return_shipping_method VARCHAR(50),
  return_shipping_cost DECIMAL(8,2),
  
  -- Aprovação/Rejeição
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES auth.users(id),
  rejection_reason TEXT,
  
  -- Recebimento
  received_at TIMESTAMP WITH TIME ZONE,
  received_by UUID REFERENCES auth.users(id),
  condition_notes TEXT, -- Estado do produto recebido
  
  -- Estorno
  refund_amount DECIMAL(10,2),
  refund_method VARCHAR(50),
  refund_processed_at TIMESTAMP WITH TIME ZONE,
  
  -- Metadados
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### **3. Nova Tabela: `order_cancellations`**

```sql
CREATE TABLE order_cancellations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  
  -- Dados da solicitação
  cancellation_reason TEXT NOT NULL,
  requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Status do cancelamento
  status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN (
    'PENDING',      -- Aguardando processamento
    'APPROVED',     -- Aprovado
    'REJECTED',     -- Rejeitado
    'PROCESSED'     -- Processado (estorno feito)
  )),
  
  -- Processamento
  processed_at TIMESTAMP WITH TIME ZONE,
  processed_by UUID REFERENCES auth.users(id),
  refund_amount DECIMAL(10,2),
  refund_method VARCHAR(50),
  
  -- Metadados
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 🎨 **REDESIGN DA PÁGINA "MEUS PEDIDOS"**

### **1. Estrutura Atual vs. Nova Estrutura**

#### **ANTES (Atual)**
```
┌─────────────────────────────────────┐
│ [Pedido #123456] [Status: Entregue] │
│ Data: 15/01/2024    R$ 299,90      │
│ [Produto 1] [Produto 2]            │
│ ─────────────────────────────────── │
│ [Ver Detalhes] [Avaliar] [Visitar] │
└─────────────────────────────────────┘
```

#### **DEPOIS (Novo Design)**
```
┌─────────────────────────────────────┐
│ [Pedido #123456] [Status: Entregue] │
│ Data: 15/01/2024    R$ 299,90      │
│ [Produto 1] [Produto 2]            │
│ ─────────────────────────────────── │
│ [Ver Detalhes] [Rastrear]          │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ ⭐ AVALIAR PRODUTO              │ │
│ │ [Avaliar Agora]                 │ │
│ └─────────────────────────────────┘ │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ 🔄 DEVOLVER PRODUTO             │ │
│ │ [Solicitar Devolução]           │ │
│ │ Prazo: 5 dias restantes         │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ [Pedido #789012] [Status: Pendente] │
│ Data: 15/01/2024    R$ 199,90      │
│ [Produto 3]                        │
│ ─────────────────────────────────── │
│ [Ver Detalhes]                     │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ ❌ CANCELAR PEDIDO               │ │
│ │ [Cancelar Agora]                │ │
│ │ Disponível até o envio          │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│ [Pedido #345678] [Status: Enviado]  │
│ Data: 10/01/2024    R$ 399,90      │
│ [Produto 4] [Produto 5]            │
│ ─────────────────────────────────── │
│ [Ver Detalhes] [Rastrear]          │
│                                     │
│ ┌─────────────────────────────────┐ │
│ │ 📦 RASTREAR ENVIO               │ │
│ │ [Acompanhar Entrega]            │ │
│ │ Código: BR123456789             │ │
│ └─────────────────────────────────┘ │
└─────────────────────────────────────┘
```

### **2. Componentes de UI**

#### **A. OrderCard Redesenhado**

```tsx
// apps/mobile/components/OrderCard.tsx
interface OrderCardProps {
  order: Order;
  showReorderButton?: boolean;
  showReturnButton?: boolean;
  showCancelButton?: boolean;
}

export const OrderCard: React.FC<OrderCardProps> = ({ 
  order, 
  showReorderButton = true,
  showReturnButton = true,
  showCancelButton = true
}) => {
  const canCancel = order.status === 'pending' || order.status === 'processing';
  const canReturn = order.status === 'delivered' && isWithinReturnPeriod(order);
  const canRate = order.status === 'delivered';
  
  return (
    <View className="bg-cardBg-primary rounded-xl p-4 mb-4 shadow-sm border border-neutral-100">
      {/* Header e informações básicas */}
      <OrderHeader order={order} />
      
      {/* Itens do pedido */}
      <OrderItems items={order.items} />
      
      {/* Ações principais */}
      <OrderActions 
        order={order}
        canCancel={canCancel}
        canReturn={canReturn}
        canRate={canRate}
      />
      
      {/* Seção de logística reversa */}
      {canReturn && (
        <ReturnSection order={order} />
      )}
    </View>
  );
};
```

#### **B. Seção de Logística Reversa**

```tsx
// apps/mobile/components/ReturnSection.tsx
export const ReturnSection: React.FC<{ order: Order }> = ({ order }) => {
  const daysRemaining = getDaysRemaining(order.return_eligible_until);
  
  return (
    <View className="mt-4 p-4 bg-orange-50 rounded-lg border border-orange-200">
      <View className="flex-row items-center mb-2">
        <Ionicons name="refresh" size={20} color="#F59E0B" />
        <Text className="text-orange-800 font-bold ml-2 text-base">
          DEVOLVER PRODUTO
        </Text>
      </View>
      
      <Text className="text-orange-700 text-sm mb-3">
        Você tem {daysRemaining} dias para solicitar a devolução
      </Text>
      
      <TouchableOpacity
        onPress={() => handleReturnRequest(order)}
        className="bg-orange-500 px-4 py-3 rounded-lg"
      >
        <Text className="text-white font-semibold text-center">
          Solicitar Devolução
        </Text>
      </TouchableOpacity>
    </View>
  );
};
```

---

## ⚙️ **IMPLEMENTAÇÃO TÉCNICA**

### **1. Hooks para Logística Reversa**

```tsx
// apps/mobile/hooks/use-order-returns.ts
export const useOrderReturns = () => {
  const { user } = useAuthSupabase();
  
  const requestReturn = async (orderId: string, reason: string) => {
    const { data, error } = await supabase
      .from('order_returns')
      .insert({
        order_id: orderId,
        return_reason: reason,
        return_deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      });
    
    if (error) throw error;
    return data;
  };
  
  const cancelOrder = async (orderId: string, reason: string) => {
    const { data, error } = await supabase
      .from('order_cancellations')
      .insert({
        order_id: orderId,
        cancellation_reason: reason
      });
    
    if (error) throw error;
    return data;
  };
  
  return { requestReturn, cancelOrder };
};
```

### **2. Utilitários de Validação**

```tsx
// apps/mobile/utils/order-utils.ts
export const isWithinReturnPeriod = (order: Order): boolean => {
  if (!order.return_eligible_until) return false;
  return new Date() <= new Date(order.return_eligible_until);
};

export const getDaysRemaining = (deadline: string): number => {
  const now = new Date();
  const deadlineDate = new Date(deadline);
  const diffTime = deadlineDate.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
};

export const canCancelOrder = (order: Order): boolean => {
  return order.status === 'pending' || order.status === 'processing';
};
```

### **3. Páginas de Formulário**

#### **A. Solicitação de Devolução**

```tsx
// apps/mobile/app/user/orders/return-request.tsx
export default function ReturnRequestScreen() {
  const [reason, setReason] = useState('');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  
  const returnReasons = [
    'Produto não atendeu às expectativas',
    'Produto com defeito',
    'Tamanho incorreto',
    'Produto diferente do anunciado',
    'Mudança de ideia',
    'Outro motivo'
  ];
  
  return (
    <SafeLayout>
      <View className="p-4">
        <Text className="text-xl font-bold mb-4">Solicitar Devolução</Text>
        
        {/* Seleção de itens */}
        <ItemSelection 
          items={order.items}
          selectedItems={selectedItems}
          onSelectionChange={setSelectedItems}
        />
        
        {/* Motivo da devolução */}
        <ReasonSelection
          reasons={returnReasons}
          selectedReason={reason}
          onReasonChange={setReason}
        />
        
        {/* Botão de confirmação */}
        <TouchableOpacity
          onPress={handleSubmit}
          className="bg-orange-500 p-4 rounded-lg mt-6"
        >
          <Text className="text-white font-bold text-center">
            Solicitar Devolução
          </Text>
        </TouchableOpacity>
      </View>
    </SafeLayout>
  );
}
```

#### **B. Cancelamento de Pedido**

```tsx
// apps/mobile/app/user/orders/cancel-order.tsx
export default function CancelOrderScreen() {
  const [reason, setReason] = useState('');
  
  const cancellationReasons = [
    'Mudança de ideia',
    'Encontrei preço melhor',
    'Produto indisponível',
    'Problema no pagamento',
    'Outro motivo'
  ];
  
  return (
    <SafeLayout>
      <View className="p-4">
        <Text className="text-xl font-bold mb-4">Cancelar Pedido</Text>
        
        {/* Aviso importante */}
        <View className="bg-red-50 p-4 rounded-lg mb-4 border border-red-200">
          <Text className="text-red-800 font-semibold mb-2">
            ⚠️ Atenção
          </Text>
          <Text className="text-red-700 text-sm">
            Esta ação não pode ser desfeita. O estorno será processado em até 5 dias úteis.
          </Text>
        </View>
        
        {/* Motivo do cancelamento */}
        <ReasonSelection
          reasons={cancellationReasons}
          selectedReason={reason}
          onReasonChange={setReason}
        />
        
        {/* Botão de confirmação */}
        <TouchableOpacity
          onPress={handleCancel}
          className="bg-red-500 p-4 rounded-lg mt-6"
        >
          <Text className="text-white font-bold text-center">
            Confirmar Cancelamento
          </Text>
        </TouchableOpacity>
      </View>
    </SafeLayout>
  );
}
```

---

## 📱 **MELHORIAS DE UX/UI**

### **1. Hierarquia Visual**

- **Avaliação**: Destaque máximo (cor laranja, ícone de estrela)
- **Devolução**: Destaque médio (cor laranja suave, ícone de refresh)
- **Cancelamento**: Destaque baixo (cor vermelha, ícone de X)
- **Rastreamento**: Destaque baixo (cor azul, ícone de localização)

### **2. Estados dos Botões**

```tsx
// Estados dos botões baseados no status do pedido
const getButtonStates = (order: Order) => {
  switch (order.status) {
    case 'pending':
    case 'processing':
      return {
        cancel: { visible: true, enabled: true, color: 'red' },
        return: { visible: false, enabled: false },
        rate: { visible: false, enabled: false }
      };
    
    case 'shipped':
      return {
        cancel: { visible: false, enabled: false },
        return: { visible: false, enabled: false },
        rate: { visible: false, enabled: false },
        track: { visible: true, enabled: true, color: 'blue' }
      };
    
    case 'delivered':
      return {
        cancel: { visible: false, enabled: false },
        return: { visible: true, enabled: isWithinReturnPeriod(order), color: 'orange' },
        rate: { visible: true, enabled: true, color: 'orange' }
      };
    
    default:
      return {
        cancel: { visible: false, enabled: false },
        return: { visible: false, enabled: false },
        rate: { visible: false, enabled: false }
      };
  }
};
```

### **3. Notificações Push**

```tsx
// Notificações para logística reversa
const logisticsNotifications = {
  returnDeadline: {
    title: "⏰ Prazo de devolução expira em breve",
    message: "Você tem apenas 2 dias para solicitar a devolução do pedido #123456"
  },
  
  returnApproved: {
    title: "✅ Devolução aprovada",
    message: "Sua solicitação de devolução foi aprovada. Envie o produto de volta."
  },
  
  returnRejected: {
    title: "❌ Devolução rejeitada",
    message: "Sua solicitação de devolução foi rejeitada. Entre em contato para mais informações."
  },
  
  refundProcessed: {
    title: "💰 Estorno processado",
    message: "Seu estorno de R$ 299,90 foi processado e estará disponível em até 5 dias úteis."
  }
};
```

---

## 🚀 **CRONOGRAMA DE IMPLEMENTAÇÃO**

### **Fase 1: Estrutura Base (Semana 1)**
- [ ] Criar tabelas do banco de dados
- [ ] Implementar hooks básicos
- [ ] Criar utilitários de validação

### **Fase 2: UI/UX (Semana 2)**
- [ ] Redesenhar OrderCard
- [ ] Criar componentes de logística reversa
- [ ] Implementar páginas de formulário

### **Fase 3: Integração (Semana 3)**
- [ ] Integrar botões na página de pedidos
- [ ] Implementar lógica de estados
- [ ] Testes de validação de prazos

### **Fase 4: Polimento (Semana 4)**
- [ ] Notificações push
- [ ] Testes de usabilidade
- [ ] Ajustes finais de UI

---

## 📊 **MÉTRICAS DE SUCESSO**

### **KPIs Principais**
- **Taxa de cancelamento**: < 5% dos pedidos
- **Taxa de devolução**: < 10% dos pedidos entregues
- **Tempo de processamento**: < 24h para aprovação
- **Satisfação do cliente**: > 4.5/5 nas avaliações

### **Métricas de UX**
- **Tempo para encontrar botão de devolução**: < 3 segundos
- **Taxa de conclusão do formulário**: > 90%
- **Redução de tickets de suporte**: -30%

---

## 🔒 **CONSIDERAÇÕES DE SEGURANÇA**

### **1. Validações**
- Verificar se o usuário é o dono do pedido
- Validar prazos no backend (não confiar apenas no frontend)
- Rate limiting para solicitações de devolução

### **2. Auditoria**
- Log de todas as ações de logística reversa
- Rastreamento de mudanças de status
- Backup de dados de devolução

### **3. Conformidade LGPD**
- Consentimento explícito para processamento de dados
- Direito ao esquecimento após 2 anos
- Transparência no uso dos dados

---

## 📝 **PRÓXIMOS PASSOS**

1. **Aprovação do Design**: Validar o novo layout com stakeholders
2. **Implementação do Backend**: Criar as tabelas e APIs necessárias
3. **Desenvolvimento Frontend**: Implementar os componentes de UI
4. **Testes**: Testes unitários e de integração
5. **Deploy**: Implementação gradual com feature flags

---

## 📋 **RESUMO EXECUTIVO**

### **O que será implementado:**
1. **Botão de Cancelamento**: Disponível para pedidos `pending` e `processing`
2. **Botão de Devolução**: Disponível para pedidos `delivered` por 7 dias
3. **Redesign da página "Meus Pedidos"**: Layout mais organizado e intuitivo
4. **Sistema de validação de prazos**: Controle automático de disponibilidade dos botões

### **Benefícios:**
- ✅ **Melhor UX**: Interface mais clara e organizada
- ✅ **Redução de suporte**: Menos tickets relacionados a devoluções
- ✅ **Conformidade legal**: Atendimento ao Código de Defesa do Consumidor
- ✅ **Satisfação do cliente**: Processo de devolução mais simples

### **Cronograma:**
- **4 semanas** para implementação completa
- **Implementação gradual** com feature flags
- **Testes de usabilidade** em cada fase

### **Próximos passos:**
1. Aprovar o design proposto
2. Implementar estrutura do banco de dados
3. Desenvolver componentes de UI
4. Integrar com sistema existente

---

*Este documento será atualizado conforme o progresso da implementação.*
