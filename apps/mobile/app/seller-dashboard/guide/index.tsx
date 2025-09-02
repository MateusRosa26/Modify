import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeLayout } from '../../../components/SafeLayout';

export default function SellerGuideScreen() {
  const router = useRouter();

  const guideSections = [
    {
      title: 'Primeiros Passos',
      icon: 'rocket-outline',
      items: [
        'Como configurar sua loja',
        'Adicionar produtos',
        'Configurar métodos de pagamento',
        'Entender as comissões'
      ]
    },
    {
      title: 'Gestão de Produtos',
      icon: 'cube-outline',
      items: [
        'Criar e editar produtos',
        'Gerenciar estoque',
        'Configurar variações (tamanho, cor)',
        'Upload de imagens'
      ]
    },
    {
      title: 'Pedidos e Vendas',
      icon: 'bag-outline',
      items: [
        'Visualizar pedidos recebidos',
        'Atualizar status de entrega',
        'Gerenciar devoluções',
        'Relatórios de vendas'
      ]
    },
    {
      title: 'Marketing e Promoções',
      icon: 'megaphone-outline',
      items: [
        'Criar cupons de desconto',
        'Promoções sazonais',
        'Estratégias de preço',
        'Fidelização de clientes'
      ]
    },
    {
      title: 'Suporte e Dúvidas',
      icon: 'help-circle-outline',
      items: [
        'Central de ajuda',
        'Contato com suporte',
        'FAQ frequentes',
        'Comunidade de vendedores'
      ]
    }
  ];

  return (
    <SafeLayout className="flex-1 bg-background-subtle">
      {/* Header */}
      <View className="bg-cardBg-primary px-4 py-3 border-b border-neutral-200">
        <View className="flex-row items-center justify-between">
          <TouchableOpacity 
            onPress={() => router.push('/seller-dashboard')}
            className="p-2"
          >
            <Ionicons name="arrow-back" size={24} color="#7A8450" />
          </TouchableOpacity>
          <Text className="text-xl font-bold text-text-primary">Guia do Vendedor</Text>
          <View style={{ width: 40 }} />
        </View>
      </View>

      {/* Content */}
      <ScrollView className="flex-1 px-4 py-6" showsVerticalScrollIndicator={false}>
        <Text className="text-lg text-text-secondary mb-6 text-center leading-6">
          Aprenda tudo sobre como usar a plataforma e maximizar suas vendas
        </Text>

        {guideSections.map((section, index) => (
          <View key={index} className="mb-6">
            <View className="flex-row items-center mb-3">
              <View className="w-10 h-10 bg-brand-100 rounded-full items-center justify-center mr-3">
                <Ionicons name={section.icon as any} size={20} color="#FFA368" />
              </View>
              <Text className="text-lg font-semibold text-text-primary">
                {section.title}
              </Text>
            </View>
            
            <View className="ml-13">
              {section.items.map((item, itemIndex) => (
                <View key={itemIndex} className="flex-row items-center mb-2">
                  <View className="w-2 h-2 bg-brand-400 rounded-full mr-3" />
                  <Text className="text-text-secondary flex-1 leading-5">
                    {item}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ))}

        {/* CTA Section */}
        <View className="bg-brand-50 p-6 rounded-2xl mt-6">
          <Text className="text-lg font-semibold text-text-primary mb-3 text-center">
            Precisa de mais ajuda?
          </Text>
          <Text className="text-text-secondary text-center mb-4 leading-6">
            Nossa equipe está sempre disponível para te ajudar a crescer
          </Text>
          <TouchableOpacity 
            className="bg-brand-400 py-3 rounded-xl items-center"
            onPress={() => router.push('/seller-dashboard/chat')}
          >
            <Text className="text-white font-semibold text-lg">
              Falar com Suporte
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeLayout>
  );
}

