import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

interface FAQCategory {
  id: string;
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  count: number;
}

const faqData: FAQItem[] = [
  // Conta e Perfil
  {
    id: '1',
    question: 'Como criar uma conta no Modify?',
    answer: 'Para criar uma conta, toque em "Cadastrar" na tela inicial. Você pode se registrar usando seu email ou através das redes sociais (Google, Facebook, Apple). Após o cadastro, você receberá um email de confirmação.',
    category: 'account',
  },
  {
    id: '2',
    question: 'Como alterar minha foto de perfil?',
    answer: 'Vá para "Meu Perfil" > "Editar Perfil". Toque na foto atual e escolha "Galeria" ou "Câmera" para selecionar uma nova imagem. A foto será atualizada automaticamente.',
    category: 'account',
  },
  {
    id: '3',
    question: 'Esqueci minha senha. Como recuperar?',
    answer: 'Na tela de login, toque em "Esqueci minha senha". Digite seu email e você receberá um link para redefinir sua senha. Verifique também sua caixa de spam.',
    category: 'account',
  },
  
  // Pedidos e Compras
  {
    id: '4',
    question: 'Como faço um pedido personalizado?',
    answer: 'Navegue pelos designers, encontre um que atenda seu estilo e toque em "Solicitar Orçamento". Descreva detalhadamente o que deseja, inclua referências e aguarde a resposta do designer.',
    category: 'orders',
  },
  {
    id: '5',
    question: 'Quanto tempo demora para receber meu pedido?',
    answer: 'O prazo varia conforme a complexidade da peça e o designer escolhido. Geralmente, peças simples levam 7-14 dias, enquanto peças mais elaboradas podem levar 21-30 dias. O prazo será informado pelo designer.',
    category: 'orders',
  },
  {
    id: '6',
    question: 'Posso cancelar meu pedido?',
    answer: 'Você pode cancelar pedidos até 24 horas após a confirmação pelo designer. Após esse período, entre em contato com o designer para negociar. Pedidos já em produção não podem ser cancelados.',
    category: 'orders',
  },

  // Pagamentos
  {
    id: '7',
    question: 'Quais formas de pagamento são aceitas?',
    answer: 'Aceitamos cartões de crédito (Visa, Mastercard, Elo), débito, PIX, boleto bancário e carteiras digitais como PayPal e PicPay. O pagamento é processado de forma segura.',
    category: 'payment',
  },
  {
    id: '8',
    question: 'Quando serei cobrado?',
    answer: 'O pagamento é processado após a confirmação do orçamento pelo designer. Para pedidos personalizados, pode ser solicitado um sinal de 50% para iniciar a produção.',
    category: 'payment',
  },
  {
    id: '9',
    question: 'Como solicitar reembolso?',
    answer: 'Reembolsos são processados conforme nossa política de devolução. Entre em contato através do suporte dentro de 7 dias após o recebimento para solicitar reembolso por defeito ou não conformidade.',
    category: 'payment',
  },

  // Entrega
  {
    id: '10',
    question: 'Como acompanhar meu pedido?',
    answer: 'Acesse "Meus Pedidos" no menu principal. Você verá o status atualizado e, quando enviado, o código de rastreamento dos Correios ou transportadora.',
    category: 'shipping',
  },
  {
    id: '11',
    question: 'Qual o custo de entrega?',
    answer: 'O frete é calculado automaticamente baseado no seu CEP, peso e dimensões da peça. Oferecemos frete grátis para pedidos acima de R$ 200 em algumas regiões.',
    category: 'shipping',
  },
  {
    id: '12',
    question: 'Entregam em todo o Brasil?',
    answer: 'Sim, entregamos em todo território nacional através dos Correios e transportadoras parceiras. Algumas regiões remotas podem ter prazo estendido.',
    category: 'shipping',
  },

  // Suporte
  {
    id: '13',
    question: 'Como entrar em contato com o suporte?',
    answer: 'Você pode nos contatar através do chat no app, email suporte@modify.com ou WhatsApp (11) 99999-9999. Nosso horário de atendimento é de segunda a sexta, das 9h às 18h.',
    category: 'support',
  },
  {
    id: '14',
    question: 'O app está com problemas. O que fazer?',
    answer: 'Primeiro, tente fechar e reabrir o app. Se persistir, verifique se há atualizações disponíveis na loja. Caso continue com problemas, entre em contato com nosso suporte técnico.',
    category: 'support',
  },
];

const categories: FAQCategory[] = [
  { id: 'all', name: 'Todas', icon: 'apps-outline', count: faqData.length },
  { id: 'account', name: 'Conta e Perfil', icon: 'person-outline', count: faqData.filter(item => item.category === 'account').length },
  { id: 'orders', name: 'Pedidos', icon: 'bag-outline', count: faqData.filter(item => item.category === 'orders').length },
  { id: 'payment', name: 'Pagamentos', icon: 'card-outline', count: faqData.filter(item => item.category === 'payment').length },
  { id: 'shipping', name: 'Entrega', icon: 'bicycle-outline', count: faqData.filter(item => item.category === 'shipping').length },
  { id: 'support', name: 'Suporte', icon: 'help-circle-outline', count: faqData.filter(item => item.category === 'support').length },
];

export default function FAQPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const filteredFAQs = faqData.filter(item => {
    const matchesSearch = item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const toggleExpanded = (id: string) => {
    setExpandedItems(prev => 
      prev.includes(id) 
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const handleContactSupport = () => {
    Alert.alert(
      'Contato',
      'Escolha uma opção:',
      [
        { text: 'WhatsApp', onPress: () => {} },
        { text: 'Email', onPress: () => {} },
        { text: 'Chat', onPress: () => {} },
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-5 py-6 bg-background-surface border-b border-neutral-100">
          <View className="flex-row items-center mb-4">
            <TouchableOpacity onPress={() => router.back()} className="mr-3">
              <Text className="text-icon-primary">
                <Ionicons name="arrow-back" size={24} color="currentColor" />
              </Text>
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-text-primary">FAQ</Text>
          </View>
          
          <Text className="text-text-muted text-base mb-4">
            Encontre respostas para as dúvidas mais comuns sobre o Modify
          </Text>

          {/* Search Bar */}
          <View className="flex-row items-center bg-neutral-50 rounded-xl px-4 py-3">
            <Text className="text-icon-neutral">
              <Ionicons name="search" size={20} color="currentColor" />
            </Text>
            <TextInput
              className="flex-1 ml-3 text-base text-text-primary"
              placeholder="Buscar nas perguntas..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#9CA3AF"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text className="text-icon-neutral">
                  <Ionicons name="close-circle" size={20} color="currentColor" />
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Categories */}
        <View className="px-5 py-4 bg-background-surface border-b border-neutral-100">
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-3">
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  onPress={() => setSelectedCategory(category.id)}
                  className={`flex-row items-center px-4 py-2 rounded-full border ${
                    selectedCategory === category.id
                      ? 'bg-cta border-cta'
                      : 'bg-background-surface border-neutral-200'
                  }`}
                >
                  <Text className={selectedCategory === category.id ? 'text-white' : 'text-icon-primary'}>
                    <Ionicons
                      name={category.icon}
                      size={16}
                      color="currentColor"
                    />
                  </Text>
                  <Text className={`ml-2 text-sm font-medium ${
                    selectedCategory === category.id ? 'text-white' : 'text-text-primary'
                  }`}>
                    {category.name} ({category.count})
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* FAQ Items */}
        <View className="px-5 py-4">
          {filteredFAQs.length === 0 ? (
            <View className="items-center py-12">
              <Text className="text-icon-neutral">
              <Ionicons name="search-outline" size={48} color="currentColor" />
            </Text>
              <Text className="text-text-muted text-lg mt-4 text-center">
                Nenhuma pergunta encontrada
              </Text>
              <Text className="text-text-muted text-sm mt-2 text-center">
                Tente usar outras palavras-chave
              </Text>
            </View>
          ) : (
            <View className="space-y-3">
              {filteredFAQs.map((item) => (
                <View key={item.id} className="bg-cardBg-primary rounded-xl border border-neutral-100 overflow-hidden">
                  <TouchableOpacity
                    onPress={() => toggleExpanded(item.id)}
                    className="p-4 flex-row items-center justify-between"
                  >
                    <Text className="flex-1 text-base font-medium text-text-primary mr-3">
                      {item.question}
                    </Text>
                    <Text className="text-icon-primary">
                      <Ionicons
                        name={expandedItems.includes(item.id) ? 'chevron-up' : 'chevron-down'}
                        size={20}
                        color="currentColor"
                      />
                    </Text>
                  </TouchableOpacity>
                  
                  {expandedItems.includes(item.id) && (
                    <View className="px-4 pb-4 border-t border-neutral-100">
                      <Text className="text-text-muted text-base leading-6 mt-3">
                        {item.answer}
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Contact Support Section */}
        <View className="mx-5 my-6 bg-brand-50 rounded-xl p-6 border border-brand-100">
          <View className="items-center">
            <View className="w-16 h-16 bg-brand-100 rounded-full items-center justify-center mb-4">
              <Text className="text-icon-primary">
                <Ionicons name="chatbubbles-outline" size={32} color="currentColor" />
              </Text>
            </View>
            
            <Text className="text-xl font-bold text-brand-500 mb-2">
              Não encontrou sua resposta?
            </Text>
            
            <Text className="text-text-muted text-center mb-6">
              Nossa equipe de suporte está pronta para ajudar você com qualquer dúvida
            </Text>
            
            <TouchableOpacity
              onPress={handleContactSupport}
              className="bg-cta px-8 py-3 rounded-full flex-row items-center"
            >
              <Ionicons name="headset-outline" size={20} color="white" />
              <Text className="text-white font-medium ml-2">
                Falar com Suporte
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Footer Info */}
        <View className="px-5 pb-8">
          <View className="bg-neutral-50 rounded-xl p-4">
            <Text className="text-text-muted text-sm text-center">
              Horário de atendimento: Segunda a Sexta, 9h às 18h
            </Text>
            <Text className="text-text-muted text-xs text-center mt-1">
              Respondemos em até 24 horas úteis
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
} 