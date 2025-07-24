import React from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface TimelineStep {
  id: string;
  label: string;
  description: string;
  completed: boolean;
  current: boolean;
  timestamp?: string;
  icon: any;
}

interface OrderStatusTimelineProps {
  currentStatus: string;
  orderDate: string;
  estimatedDelivery?: string;
  deliveredDate?: string;
  productionStartDate?: string;
  shippedDate?: string;
  paymentDate?: string;
}

export const OrderStatusTimeline: React.FC<OrderStatusTimelineProps> = ({
  currentStatus,
  orderDate,
  estimatedDelivery,
  deliveredDate,
  productionStartDate,
  shippedDate,
  paymentDate,
}) => {
  const getTimelineSteps = (): TimelineStep[] => {
    const steps: TimelineStep[] = [
      {
        id: 'PENDING_PAYMENT',
        label: 'Pagamento Pendente',
        description: 'Aguardando confirmação do pagamento',
        completed: ['PAYMENT_CONFIRMED', 'IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED'].includes(currentStatus),
        current: currentStatus === 'PENDING_PAYMENT',
        timestamp: orderDate,
        icon: 'card-outline'
      },
      {
        id: 'PAYMENT_CONFIRMED',
        label: 'Pagamento Confirmado',
        description: 'Pagamento aprovado com sucesso',
        completed: ['IN_PRODUCTION', 'READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED'].includes(currentStatus),
        current: currentStatus === 'PAYMENT_CONFIRMED',
        timestamp: paymentDate,
        icon: 'checkmark-circle-outline'
      },
      {
        id: 'IN_PRODUCTION',
        label: 'Em Produção',
        description: 'Seu pedido está sendo preparado',
        completed: ['READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'COMPLETED'].includes(currentStatus),
        current: currentStatus === 'IN_PRODUCTION',
        timestamp: productionStartDate,
        icon: 'build-outline'
      },
      {
        id: 'READY_TO_SHIP',
        label: 'Pronto para Envio',
        description: 'Pedido finalizado e pronto para despacho',
        completed: ['SHIPPED', 'DELIVERED', 'COMPLETED'].includes(currentStatus),
        current: currentStatus === 'READY_TO_SHIP',
        timestamp: undefined,
        icon: 'cube-outline'
      },
      {
        id: 'SHIPPED',
        label: 'Enviado',
        description: 'Pedido despachado para entrega',
        completed: ['DELIVERED', 'COMPLETED'].includes(currentStatus),
        current: currentStatus === 'SHIPPED',
        timestamp: shippedDate,
        icon: 'car-outline'
      },
      {
        id: 'DELIVERED',
        label: 'Entregue',
        description: 'Pedido entregue com sucesso',
        completed: currentStatus === 'COMPLETED',
        current: currentStatus === 'DELIVERED',
        timestamp: deliveredDate,
        icon: 'home-outline'
      },
      {
        id: 'COMPLETED',
        label: 'Concluído',
        description: 'Pedido finalizado',
        completed: currentStatus === 'COMPLETED',
        current: currentStatus === 'COMPLETED',
        timestamp: undefined,
        icon: 'checkmark-done-outline'
      }
    ];

    // Filter out cancelled, refunded, disputed for normal flow
    if (['CANCELLED', 'REFUNDED', 'DISPUTED'].includes(currentStatus)) {
      return steps.slice(0, 2).concat([{
        id: currentStatus,
        label: currentStatus === 'CANCELLED' ? 'Cancelado' : 
               currentStatus === 'REFUNDED' ? 'Reembolsado' : 'Em Disputa',
        description: currentStatus === 'CANCELLED' ? 'Pedido cancelado' : 
                    currentStatus === 'REFUNDED' ? 'Valor reembolsado' : 'Pedido em disputa',
        completed: false,
        current: true,
        timestamp: undefined,
        icon: currentStatus === 'CANCELLED' ? 'close-circle-outline' :
              currentStatus === 'REFUNDED' ? 'return-up-back-outline' : 'alert-circle-outline'
      }]);
    }

    return steps;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStepColor = (step: TimelineStep) => {
    if (step.completed) return '#22C55E'; // green-500
    if (step.current) return '#F59E0B'; // amber-500
    return '#D1D5DB'; // gray-300
  };

  const getStepBackgroundColor = (step: TimelineStep) => {
    if (step.completed) return '#DCFCE7'; // green-100
    if (step.current) return '#FEF3C7'; // amber-100
    return '#F3F4F6'; // gray-100
  };

  const getStepTextColor = (step: TimelineStep) => {
    if (step.completed) return '#15803D'; // green-700
    if (step.current) return '#D97706'; // amber-600
    return '#6B7280'; // gray-500
  };

  const steps = getTimelineSteps();

  return (
    <View className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
      <Text className="text-lg font-bold text-primary mb-6">Status do Pedido</Text>
      
      {steps.map((step, index) => (
        <View key={step.id} className="flex-row items-start mb-6 last:mb-0">
          {/* Timeline indicator */}
          <View className="items-center mr-4">
            <View 
              className="w-10 h-10 rounded-full items-center justify-center"
              style={{ backgroundColor: getStepBackgroundColor(step) }}
            >
              <Ionicons 
                name={step.icon} 
                size={20} 
                color={getStepColor(step)} 
              />
            </View>
            {index < steps.length - 1 && (
              <View 
                className="w-0.5 h-8 mt-2"
                style={{ backgroundColor: step.completed ? '#22C55E' : '#E5E7EB' }}
              />
            )}
          </View>

          {/* Step content */}
          <View className="flex-1">
            <View className="flex-row items-center justify-between mb-1">
              <Text 
                className="font-semibold text-base"
                style={{ color: getStepTextColor(step) }}
              >
                {step.label}
              </Text>
              {step.timestamp && (
                <Text className="text-xs text-gray-500">
                  {formatDate(step.timestamp)}
                </Text>
              )}
            </View>
            <Text className="text-sm text-gray-600 mb-2">
              {step.description}
            </Text>
            
            {/* Additional info for current step */}
            {step.current && step.id === 'SHIPPED' && estimatedDelivery && (
              <View className="bg-blue-50 p-3 rounded-lg">
                <Text className="text-blue-800 text-sm font-medium">
                  Previsão de entrega: {formatDate(estimatedDelivery)}
                </Text>
              </View>
            )}
            
            {step.current && step.id === 'IN_PRODUCTION' && (
              <View className="bg-amber-50 p-3 rounded-lg">
                <Text className="text-amber-800 text-sm font-medium">
                  Seu pedido está sendo preparado com carinho pelo designer
                </Text>
              </View>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}; 