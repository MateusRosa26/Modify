import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

interface GuideSection {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  description: string;
  content: string;
  isExternal?: boolean;
}

const guideSections: GuideSection[] = [
  {
    id: 'storytelling',
    title: 'Storytelling da Modify',
    icon: 'book-outline',
    description: 'Conheça nossa história e missão',
    content: 'Página dedicada ao storytelling da Modify...',
    isExternal: true
  },
  {
    id: 'size-tables',
    title: 'Guia de Tabelas de Tamanho',
    icon: 'resize-outline',
    description: 'Como entender e usar as tabelas de tamanho',
    content: 'As tabelas de tamanho são essenciais para garantir o ajuste perfeito...'
  },
  {
    id: 'quality-tags',
    title: 'Guia de Tags de Qualidade/Quantidade',
    icon: 'pricetag-outline',
    description: 'Entenda as tags de qualidade dos produtos',
    content: 'As tags de qualidade indicam o nível de acabamento...'
  },
  {
    id: 'refund',
    title: 'Informações sobre Refund/Devolução',
    icon: 'refresh-outline',
    description: 'Política de devolução e reembolso',
    content: 'Nossa política de devolução garante sua satisfação...'
  },
  {
    id: 'faq',
    title: 'FAQ',
    icon: 'help-circle-outline',
    description: 'Perguntas frequentes',
    content: 'Respostas para as principais dúvidas...'
  }
];

export default function Guide() {
  const router = useRouter();
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const toggleSection = (sectionId: string) => {
    if (expandedSection === sectionId) {
      setExpandedSection(null);
    } else {
      setExpandedSection(sectionId);
    }
  };

  const handleSectionPress = (section: GuideSection) => {
    if (section.isExternal) {
      // Para o storytelling, navegar para página separada
      router.push('/guide/storytelling');
    } else {
      toggleSection(section.id);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-6 py-4 border-b border-gray-200">
        <View className="flex-row items-center">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="mr-4"
          >
            <Ionicons name="arrow-back" size={24} color="#7A8450" />
          </TouchableOpacity>
          <View className="flex-row items-center flex-1">
            <Ionicons name="library-outline" size={28} color="#7A8450" />
            <Text className="text-2xl font-bold text-gray-900 ml-3">
              Guia Modify
            </Text>
          </View>
        </View>
        <Text className="text-gray-600 mt-2 ml-12">
          Tudo que você precisa saber sobre a Modify
        </Text>
      </View>

      {/* Conteúdo */}
      <ScrollView className="flex-1 px-6 py-4">
        {guideSections.map((section) => (
          <View key={section.id} className="mb-4">
            <TouchableOpacity
              onPress={() => handleSectionPress(section)}
              className="bg-white rounded-lg border border-gray-200 overflow-hidden"
              activeOpacity={0.7}
            >
              {/* Header da seção */}
              <View className="flex-row items-center justify-between p-4">
                <View className="flex-row items-center flex-1">
                  <Ionicons 
                    name={section.icon} 
                    size={24} 
                    color="#7A8450" 
                  />
                  <View className="ml-3 flex-1">
                    <Text className="text-lg font-semibold text-gray-900">
                      {section.title}
                    </Text>
                    <Text className="text-sm text-gray-600 mt-1">
                      {section.description}
                    </Text>
                  </View>
                </View>
                
                {/* Ícone de seta ou link externo */}
                {section.isExternal ? (
                  <Ionicons name="open-outline" size={20} color="#7A8450" />
                ) : (
                  <Ionicons 
                    name={expandedSection === section.id ? 'chevron-up' : 'chevron-down'} 
                    size={20} 
                    color="#7A8450" 
                  />
                )}
              </View>

              {/* Conteúdo expandido */}
              {!section.isExternal && expandedSection === section.id && (
                <View className="px-4 pb-4 border-t border-gray-100">
                  <Text className="text-gray-700 leading-6 mt-3">
                    {section.content}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
