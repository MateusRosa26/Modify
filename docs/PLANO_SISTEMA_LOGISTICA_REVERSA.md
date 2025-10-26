# 🔄 SISTEMA DE LOGÍSTICA REVERSA - MODIFY
## Planejamento Completo de Implementação

---

## 📋 **VISÃO GERAL**

### **🎯 Objetivo**
Implementar um sistema completo de logística reversa que permite aos clientes solicitar devolução de produtos dentro de 7 dias após o recebimento, com workflow de aprovação, controle de prazos e processamento automático de estornos.

### **📅 Regras de Negócio**
- **Período de Arrependimento:** 7 dias após status `DELIVERED`
- **Prazo para Devolução:** X dias adicionais para postagem (a definir)
- **Estorno:** Apenas após confirmação de recebimento da devolução
- **Disponibilidade:** Botão só aparece durante o período válido

---

## 🏗️ **ARQUITETURA ATUAL IDENTIFICADA**

### **✅ Sistema de Pedidos Existente:**
```javascript
// Status atuais
'PENDING_PAYMENT' → 'PAYMENT_CONFIRMED' → 'IN_PRODUCTION' → 
'READY_TO_SHIP' → 'SHIPPED' → 'DELIVERED' → 'COMPLETED'

// Campos de data existentes
actual_delivery_date, shipped_date, production_start_date
```

### **✅ Sistema de Pagamentos Existente:**
```javascript
// Status de pagamento
'PENDING', 'PAID', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED'

// Métodos de pagamento
'CREDIT_CARD', 'DEBIT_CARD', 'PIX', 'BANK_TRANSFER', 'ESCROW'
```

### **✅ Sistema de Estoque Existente:**
- Controle de `stock_quantity` por produto
- Atualização automática após vendas
- Restauração de estoque em cancelamentos

---

## 🎯 **ESTRUTURA PROPOSTA**

### **1. Novos Status de Pedido**
```javascript
// Adicionar aos ENUMs existentes em Order.js
'RETURN_REQUESTED',     // Cliente solicitou devolução
'RETURN_APPROVED',      // Designer aprovou devolução
'RETURN_IN_TRANSIT',    // Devolução a caminho
'RETURN_RECEIVED',      // Devolução recebida pelo designer
'RETURN_REJECTED',      // Devolução rejeitada
'REFUND_PROCESSING',    // Estorno sendo processado
'REFUNDED'              // Já existe, mas será usado para estorno completo
```

### **2. Nova Tabela: `order_returns`**
```sql
CREATE TABLE order_returns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  
  -- Dados da solicitação
  return_reason TEXT NOT NULL,
  return_type ENUM('FULL_RETURN', 'PARTIAL_RETURN') DEFAULT 'FULL_RETURN',
  requested_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Controle de prazos
  return_deadline TIMESTAMP WITH TIME ZONE NOT NULL, -- 7 dias após entrega
  shipping_deadline TIMESTAMP WITH TIME ZONE, -- Prazo para postagem
  
  -- Status da devolução
  status ENUM(
    'PENDING_APPROVAL',    -- Aguardando aprovação do designer
    'APPROVED',           -- Aprovado pelo designer
    'REJECTED',           -- Rejeitado pelo designer
    'SHIPPED_BY_CUSTOMER', -- Cliente postou devolução
    'RECEIVED_BY_DESIGNER', -- Designer recebeu
    'REFUNDED',           -- Estorno processado
    'EXPIRED'             -- Prazo expirado
  ) DEFAULT 'PENDING_APPROVAL',
  
  -- Dados de envio
  return_tracking_code VARCHAR(100),
  return_shipping_method VARCHAR(50),
  return_shipping_cost DECIMAL(8,2),
  
  -- Aprovação/Rejeição
  approved_at TIMESTAMP WITH TIME ZONE,
  approved_by UUID REFERENCES users(id),
  rejection_reason TEXT,
  
  -- Recebimento
  received_at TIMESTAMP WITH TIME ZONE,
  received_by UUID REFERENCES users(id),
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

### **3. Campos Adicionais na Tabela `orders`**
```sql
-- Adicionar campos para controle de logística reversa
ALTER TABLE orders ADD COLUMN return_eligible_until TIMESTAMP WITH TIME ZONE;
ALTER TABLE orders ADD COLUMN return_shipping_deadline TIMESTAMP WITH TIME ZONE;
ALTER TABLE orders ADD COLUMN has_active_return BOOLEAN DEFAULT FALSE;
```

---

## 🔄 **WORKFLOW DETALHADO**

### **Fase 1: Solicitação de Devolução (Cliente)**

#### **1.1 Verificação de Elegibilidade**
```javascript
// Lógica de verificação
const isEligibleForReturn = (order) => {
  return (
    order.status === 'DELIVERED' &&
    order.actual_delivery_date &&
    new Date() < order.return_eligible_until &&
    !order.has_active_return
  );
};
```

#### **1.2 Interface do Cliente**
- **Botão Condicional:** Aparece apenas se elegível
- **Formulário de Solicitação:**
  - Motivos pré-definidos (tamanho, cor, defeito, etc.)
  - Upload de fotos (opcional)
  - Campo de observações
  - Confirmação de termos

#### **1.3 Processamento da Solicitação**
```javascript
// Endpoint: POST /api/orders/:id/return-request
const createReturnRequest = async (orderId, userId, returnData) => {
  // 1. Verificar elegibilidade
  // 2. Criar registro em order_returns
  // 3. Atualizar order.has_active_return = true
  // 4. Enviar notificação para designer
  // 5. Definir prazo de resposta (48h)
};
```

### **Fase 2: Aprovação (Designer)**

#### **2.1 Notificação para Designer**
- **Email:** Template personalizado com dados do pedido
- **Push Notification:** Via sistema existente
- **Dashboard:** Nova seção "Devoluções Pendentes"

#### **2.2 Interface do Designer**
```tsx
// Componente: ReturnApprovalCard
const ReturnApprovalCard = ({ returnRequest }) => (
  <View className="bg-white rounded-lg p-4 shadow-sm border">
    <Text className="text-lg font-semibold mb-2">
      Solicitação de Devolução #{returnRequest.id}
    </Text>
    
    <View className="mb-4">
      <Text className="font-medium">Motivo:</Text>
      <Text className="text-gray-600">{returnRequest.return_reason}</Text>
    </View>
    
    <View className="mb-4">
      <Text className="font-medium">Prazo para Resposta:</Text>
      <Text className="text-red-600">
        {formatDate(returnRequest.response_deadline)}
      </Text>
    </View>
    
    <View className="flex-row space-x-2">
      <TouchableOpacity 
        onPress={() => approveReturn(returnRequest.id)}
        className="bg-green-500 px-4 py-2 rounded-lg flex-1"
      >
        <Text className="text-white font-semibold text-center">Aprovar</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        onPress={() => rejectReturn(returnRequest.id)}
        className="bg-red-500 px-4 py-2 rounded-lg flex-1"
      >
        <Text className="text-white font-semibold text-center">Rejeitar</Text>
      </TouchableOpacity>
    </View>
  </View>
);
```

#### **2.3 Ações do Designer**
```javascript
// Aprovar devolução
const approveReturn = async (returnId, shippingDeadline) => {
  // 1. Atualizar status para 'APPROVED'
  // 2. Definir prazo para postagem
  // 3. Enviar instruções para cliente
  // 4. Notificar cliente
};

// Rejeitar devolução
const rejectReturn = async (returnId, rejectionReason) => {
  // 1. Atualizar status para 'REJECTED'
  // 2. Registrar motivo da rejeição
  // 3. Notificar cliente
  // 4. Liberar pedido para outras ações
};
```

### **Fase 3: Devolução (Cliente)**

#### **3.1 Após Aprovação**
```tsx
// Componente: ReturnInstructions
const ReturnInstructions = ({ returnRequest }) => (
  <View className="bg-blue-50 rounded-lg p-4 mb-4">
    <Text className="text-lg font-semibold text-blue-800 mb-2">
      Instruções para Devolução
    </Text>
    
    <View className="mb-2">
      <Text className="font-medium">Prazo para Postagem:</Text>
      <Text className="text-red-600 font-semibold">
        {formatDate(returnRequest.shipping_deadline)}
      </Text>
    </View>
    
    <View className="mb-2">
      <Text className="font-medium">Endereço de Devolução:</Text>
      <Text className="text-gray-700">
        {returnRequest.designer.return_address}
      </Text>
    </View>
    
    <View className="mb-2">
      <Text className="font-medium">Instruções:</Text>
      <Text className="text-gray-700">
        • Embalar produto com cuidado
        • Incluir nota de devolução
        • Manter etiquetas originais
      </Text>
    </View>
  </View>
);
```

#### **3.2 Controle de Prazo**
```javascript
// Job/Cron para verificar prazos
const checkReturnDeadlines = async () => {
  const expiredReturns = await OrderReturn.findAll({
    where: {
      status: 'APPROVED',
      shipping_deadline: { [Op.lt]: new Date() }
    }
  });
  
  for (const returnRequest of expiredReturns) {
    await returnRequest.update({ status: 'EXPIRED' });
    await sendExpirationNotification(returnRequest);
  }
};
```

### **Fase 4: Recebimento (Designer)**

#### **4.1 Confirmação de Recebimento**
```tsx
// Componente: ReturnReceivedConfirmation
const ReturnReceivedConfirmation = ({ returnRequest }) => (
  <View className="bg-white rounded-lg p-4 shadow-sm border">
    <Text className="text-lg font-semibold mb-4">
      Confirmar Recebimento da Devolução
    </Text>
    
    <View className="mb-4">
      <Text className="font-medium">Código de Rastreamento:</Text>
      <Text className="text-gray-600">{returnRequest.return_tracking_code}</Text>
    </View>
    
    <View className="mb-4">
      <Text className="font-medium">Estado do Produto:</Text>
      <View className="flex-row space-x-2">
        <TouchableOpacity className="bg-green-100 px-3 py-1 rounded">
          <Text className="text-green-800">Excelente</Text>
        </TouchableOpacity>
        <TouchableOpacity className="bg-yellow-100 px-3 py-1 rounded">
          <Text className="text-yellow-800">Bom</Text>
        </TouchableOpacity>
        <TouchableOpacity className="bg-red-100 px-3 py-1 rounded">
          <Text className="text-red-800">Danificado</Text>
        </TouchableOpacity>
      </View>
    </View>
    
    <TextInput
      placeholder="Observações sobre o estado do produto"
      className="border rounded-lg p-3 mb-4"
      multiline
    />
    
    <TouchableOpacity 
      onPress={() => confirmReceipt(returnRequest.id)}
      className="bg-green-500 px-4 py-3 rounded-lg"
    >
      <Text className="text-white font-semibold text-center">
        Confirmar Recebimento
      </Text>
    </TouchableOpacity>
  </View>
);
```

#### **4.2 Processamento Automático**
```javascript
const confirmReceipt = async (returnId, conditionNotes) => {
  // 1. Atualizar status para 'RECEIVED_BY_DESIGNER'
  // 2. Registrar observações sobre estado
  // 3. Iniciar processo de estorno
  // 4. Restaurar estoque
  // 5. Notificar cliente sobre estorno
};
```

### **Fase 5: Estorno**

#### **5.1 Processamento Automático**
```javascript
const processRefund = async (returnRequest) => {
  // 1. Calcular valor do estorno
  const refundAmount = calculateRefundAmount(returnRequest);
  
  // 2. Processar estorno via gateway de pagamento
  const refundResult = await processPaymentRefund({
    orderId: returnRequest.order_id,
    amount: refundAmount,
    method: returnRequest.order.payment_method
  });
  
  // 3. Atualizar status do pedido
  await returnRequest.order.update({
    status: 'REFUNDED',
    payment_status: 'REFUNDED'
  });
  
  // 4. Restaurar estoque
  await restoreInventory(returnRequest.order);
  
  // 5. Notificar cliente
  await sendRefundConfirmation(returnRequest);
};
```

#### **5.2 Restauração de Estoque**
```javascript
const restoreInventory = async (order) => {
  const orderItems = await OrderItem.findAll({
    where: { order_id: order.id },
    include: [{ model: Product, as: 'product' }]
  });
  
  for (const item of orderItems) {
    if (item.product.track_inventory) {
      await item.product.increment('stock_quantity', {
        by: item.quantity
      });
    }
  }
};
```

---

## 🎨 **INTERFACE E COMPONENTES**

### **1. Tela de Pedido (Cliente)**
```tsx
// apps/mobile/app/user/orders/[id].tsx
const OrderDetail = () => {
  const { order } = useOrder(id);
  
  return (
    <View>
      {/* Status atual do pedido */}
      <OrderStatusCard order={order} />
      
      {/* Botão de devolução condicional */}
      {order.status === 'DELIVERED' && 
       order.returnEligibleUntil > new Date() && 
       !order.hasActiveReturn && (
        <ReturnRequestButton order={order} />
      )}
      
      {/* Status de devolução se ativa */}
      {order.hasActiveReturn && (
        <ReturnStatusCard order={order} />
      )}
    </View>
  );
};
```

### **2. Modal de Solicitação**
```tsx
const ReturnRequestModal = ({ order, onClose }) => {
  const [reason, setReason] = useState('');
  const [photos, setPhotos] = useState([]);
  const [notes, setNotes] = useState('');
  
  const returnReasons = [
    'Tamanho incorreto',
    'Cor diferente do esperado',
    'Defeito no produto',
    'Não gostei do produto',
    'Produto não corresponde à descrição',
    'Outro motivo'
  ];
  
  return (
    <Modal visible={true} animationType="slide">
      <View className="flex-1 bg-white">
        <View className="p-4 border-b">
          <Text className="text-xl font-bold">Solicitar Devolução</Text>
        </View>
        
        <ScrollView className="p-4">
          <View className="mb-4">
            <Text className="text-lg font-semibold mb-2">
              Motivo da Devolução
            </Text>
            {returnReasons.map((reasonOption) => (
              <TouchableOpacity
                key={reasonOption}
                onPress={() => setReason(reasonOption)}
                className={`p-3 rounded-lg mb-2 ${
                  reason === reasonOption ? 'bg-blue-100' : 'bg-gray-100'
                }`}
              >
                <Text className={reason === reasonOption ? 'text-blue-800' : 'text-gray-800'}>
                  {reasonOption}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <View className="mb-4">
            <Text className="text-lg font-semibold mb-2">
              Fotos (Opcional)
            </Text>
            <PhotoUpload photos={photos} onPhotosChange={setPhotos} />
          </View>
          
          <View className="mb-4">
            <Text className="text-lg font-semibold mb-2">
              Observações Adicionais
            </Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Descreva o problema ou motivo da devolução..."
              multiline
              className="border rounded-lg p-3 h-20"
            />
          </View>
        </ScrollView>
        
        <View className="p-4 border-t">
          <TouchableOpacity 
            onPress={() => submitReturnRequest()}
            className="bg-red-500 py-3 rounded-lg"
          >
            <Text className="text-white font-semibold text-center">
              Solicitar Devolução
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};
```

### **3. Dashboard do Designer**
```tsx
// apps/mobile/app/seller-dashboard/returns.tsx
const ReturnsDashboard = () => {
  const { returns, loading } = useSellerReturns();
  
  return (
    <View className="flex-1 bg-gray-50">
      <View className="p-4 bg-white border-b">
        <Text className="text-2xl font-bold">Devoluções</Text>
      </View>
      
      <ScrollView className="flex-1 p-4">
        {returns.map((returnRequest) => (
          <ReturnApprovalCard 
            key={returnRequest.id} 
            returnRequest={returnRequest} 
          />
        ))}
      </ScrollView>
    </View>
  );
};
```

---

## ⚙️ **IMPLEMENTAÇÃO TÉCNICA**

### **1. Novos Endpoints (Backend)**
```javascript
// backend/src/routes/return-routes.js
const express = require('express');
const router = express.Router();
const returnController = require('../controllers/return-controller');

// Solicitar devolução
router.post('/orders/:id/return-request', returnController.createReturnRequest);

// Obter status da devolução
router.get('/orders/:id/return-status', returnController.getReturnStatus);

// Aprovar devolução (designer)
router.put('/returns/:id/approve', returnController.approveReturn);

// Rejeitar devolução (designer)
router.put('/returns/:id/reject', returnController.rejectReturn);

// Confirmar envio (cliente)
router.put('/returns/:id/shipped', returnController.confirmShipped);

// Confirmar recebimento (designer)
router.put('/returns/:id/received', returnController.confirmReceived);

module.exports = router;
```

### **2. Controller de Devoluções**
```javascript
// backend/src/controllers/return-controller.js
const returnService = require('../services/return-service');

const returnController = {
  async createReturnRequest(req, res) {
    try {
      const { orderId } = req.params;
      const { return_reason, return_type, photos, notes } = req.body;
      const userId = req.user.id;
      
      const returnRequest = await returnService.createReturnRequest({
        orderId,
        userId,
        return_reason,
        return_type,
        photos,
        notes
      });
      
      res.json({
        message: 'Return request created successfully',
        returnRequest
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  },
  
  async approveReturn(req, res) {
    try {
      const { returnId } = req.params;
      const { shipping_deadline } = req.body;
      const userId = req.user.id;
      
      const returnRequest = await returnService.approveReturn({
        returnId,
        userId,
        shipping_deadline
      });
      
      res.json({
        message: 'Return approved successfully',
        returnRequest
      });
    } catch (error) {
      res.status(400).json({ error: error.message });
    }
  }
  // ... outros métodos
};

module.exports = returnController;
```

### **3. Service de Devoluções**
```javascript
// backend/src/services/return-service.js
const { Order, OrderReturn, User, DesignerProfile } = require('../models');
const { Op } = require('sequelize');

const returnService = {
  async createReturnRequest({ orderId, userId, return_reason, return_type, photos, notes }) {
    // 1. Verificar se pedido existe e pertence ao usuário
    const order = await Order.findByPk(orderId, {
      where: { customer_id: userId }
    });
    
    if (!order) {
      throw new Error('Order not found');
    }
    
    // 2. Verificar elegibilidade
    if (!this.isEligibleForReturn(order)) {
      throw new Error('Order is not eligible for return');
    }
    
    // 3. Criar solicitação de devolução
    const returnRequest = await OrderReturn.create({
      order_id: orderId,
      return_reason,
      return_type,
      return_deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 dias
      status: 'PENDING_APPROVAL',
      photos: JSON.stringify(photos),
      notes
    });
    
    // 4. Atualizar pedido
    await order.update({ has_active_return: true });
    
    // 5. Enviar notificação para designer
    await this.notifyDesigner(returnRequest);
    
    return returnRequest;
  },
  
  async approveReturn({ returnId, userId, shipping_deadline }) {
    // 1. Verificar se devolução existe
    const returnRequest = await OrderReturn.findByPk(returnId, {
      include: [{ model: Order, as: 'order' }]
    });
    
    if (!returnRequest) {
      throw new Error('Return request not found');
    }
    
    // 2. Verificar se usuário é o designer
    const designer = await DesignerProfile.findOne({
      where: { user_id: userId }
    });
    
    if (returnRequest.order.designer_id !== designer.id) {
      throw new Error('Not authorized to approve this return');
    }
    
    // 3. Aprovar devolução
    await returnRequest.update({
      status: 'APPROVED',
      approved_at: new Date(),
      approved_by: userId,
      shipping_deadline: new Date(shipping_deadline)
    });
    
    // 4. Notificar cliente
    await this.notifyCustomer(returnRequest);
    
    return returnRequest;
  },
  
  isEligibleForReturn(order) {
    return (
      order.status === 'DELIVERED' &&
      order.actual_delivery_date &&
      new Date() < order.return_eligible_until &&
      !order.has_active_return
    );
  }
  // ... outros métodos
};

module.exports = returnService;
```

### **4. Jobs/Cron para Controle de Prazos**
```javascript
// backend/src/jobs/return-jobs.js
const cron = require('node-cron');
const { OrderReturn } = require('../models');
const { Op } = require('sequelize');

// Verificar prazos expirados (executa a cada hora)
cron.schedule('0 * * * *', async () => {
  console.log('Checking expired return deadlines...');
  
  const expiredReturns = await OrderReturn.findAll({
    where: {
      status: 'APPROVED',
      shipping_deadline: { [Op.lt]: new Date() }
    }
  });
  
  for (const returnRequest of expiredReturns) {
    await returnRequest.update({ status: 'EXPIRED' });
    await sendExpirationNotification(returnRequest);
  }
});

// Verificar prazos de resposta (executa a cada 30 minutos)
cron.schedule('*/30 * * * *', async () => {
  const pendingReturns = await OrderReturn.findAll({
    where: {
      status: 'PENDING_APPROVAL',
      created_at: { [Op.lt]: new Date(Date.now() - 24 * 60 * 60 * 1000) } // 24h atrás
    }
  });
  
  for (const returnRequest of pendingReturns) {
    await sendReminderNotification(returnRequest);
  }
});
```

### **5. Hooks para Frontend**
```typescript
// apps/mobile/hooks/use-return-request.ts
export function useReturnRequest() {
  const [isLoading, setIsLoading] = useState(false);
  
  const createReturnRequest = async (orderId: string, returnData: ReturnRequestData) => {
    setIsLoading(true);
    try {
      const response = await api.post(`/orders/${orderId}/return-request`, returnData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to create return request');
    } finally {
      setIsLoading(false);
    }
  };
  
  const getReturnStatus = async (orderId: string) => {
    try {
      const response = await api.get(`/orders/${orderId}/return-status`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Failed to get return status');
    }
  };
  
  return {
    createReturnRequest,
    getReturnStatus,
    isLoading
  };
}
```

---

## 📊 **RELATÓRIOS E ANALYTICS**

### **1. Métricas de Devolução**
```sql
-- Taxa de devolução por produto
SELECT 
  p.name,
  COUNT(o.id) as total_orders,
  COUNT(r.id) as total_returns,
  (COUNT(r.id)::float / COUNT(o.id) * 100) as return_rate
FROM products p
LEFT JOIN order_items oi ON p.id = oi.product_id
LEFT JOIN orders o ON oi.order_id = o.id
LEFT JOIN order_returns r ON o.id = r.order_id
GROUP BY p.id, p.name
ORDER BY return_rate DESC;
```

### **2. Motivos Mais Comuns**
```sql
-- Análise de motivos de devolução
SELECT 
  return_reason,
  COUNT(*) as frequency,
  (COUNT(*)::float / (SELECT COUNT(*) FROM order_returns) * 100) as percentage
FROM order_returns
GROUP BY return_reason
ORDER BY frequency DESC;
```

### **3. Tempo Médio de Processamento**
```sql
-- Tempo médio de processamento por fase
SELECT 
  status,
  AVG(EXTRACT(EPOCH FROM (updated_at - created_at))/3600) as avg_hours
FROM order_returns
GROUP BY status;
```

---

## 🚀 **CRONOGRAMA DE IMPLEMENTAÇÃO**

### **Fase 1: Estrutura Base (Semana 1)**
- [ ] Criar tabela `order_returns`
- [ ] Adicionar campos na tabela `orders`
- [ ] Criar modelos e associações
- [ ] Implementar endpoints básicos

### **Fase 2: Workflow Cliente (Semana 2)**
- [ ] Interface de solicitação de devolução
- [ ] Modal de formulário
- [ ] Upload de fotos
- [ ] Validações de elegibilidade

### **Fase 3: Workflow Designer (Semana 3)**
- [ ] Dashboard de devoluções
- [ ] Interface de aprovação/rejeição
- [ ] Sistema de notificações
- [ ] Controle de prazos

### **Fase 4: Processamento Automático (Semana 4)**
- [ ] Jobs de verificação de prazos
- [ ] Processamento de estornos
- [ ] Restauração de estoque
- [ ] Notificações automáticas

### **Fase 5: Testes e Refinamentos (Semana 5)**
- [ ] Testes de integração
- [ ] Ajustes de UX
- [ ] Relatórios e analytics
- [ ] Documentação final

---

## ❓ **QUESTÕES PARA DISCUSSÃO**

### **1. Prazos e Regras**
- **Prazo para Postagem:** Quantos dias após aprovação o cliente tem para postar?
- **Custos de Devolução:** Quem paga o frete de volta?
- **Produtos Customizados:** Regras especiais para produtos sob medida?

### **2. Funcionalidades**
- **Devolução Parcial:** Permitir devolução de apenas alguns itens?
- **Estado do Produto:** Critérios para aceitar/rejeitar devolução?
- **Reembolso Parcial:** Estorno proporcional baseado no estado?

### **3. Integração**
- **Gateway de Pagamento:** Como integrar com Mercado Pago para estornos?
- **Notificações:** Email, push, SMS ou todos?
- **Relatórios:** Que métricas são mais importantes?

---

## 📝 **PRÓXIMOS PASSOS**

1. **Definir prazos específicos** para postagem de devolução
2. **Escolher gateway de pagamento** para processamento de estornos
3. **Definir critérios de aceitação** baseados no estado do produto
4. **Criar templates de notificação** para email e push
5. **Definir métricas de sucesso** para o sistema

---

*Este documento será atualizado conforme refinamos o plano e tomamos decisões sobre as questões em aberto.*
