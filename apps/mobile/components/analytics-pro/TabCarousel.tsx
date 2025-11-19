import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Tab {
  key: string;
  label: string;
  icon?: string;
}

interface TabCarouselProps {
  tabs: Tab[];
  initialTab?: string;
  onTabChange?: (tabKey: string) => void;
  children: React.ReactNode[];
  className?: string;
}

export const TabCarousel = ({ 
  tabs, 
  initialTab, 
  onTabChange, 
  children, 
  className = "" 
}: TabCarouselProps) => {
  const [activeTab, setActiveTab] = useState(initialTab || tabs[0]?.key);

  // Função para mudar aba
  const handleTabChange = (tabKey: string) => {
    if (tabKey !== activeTab) {
      setActiveTab(tabKey);
      onTabChange?.(tabKey);
    }
  };

  // Encontrar o índice da aba ativa
  const activeIndex = tabs.findIndex(tab => tab.key === activeTab);

  return (
    <View style={{ flex: 1 }}>
      {/* Header com abas */}
      <View style={{ 
        backgroundColor: '#f5f5f5', 
        borderRadius: 8, 
        padding: 4, 
        marginBottom: 16 
      }}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            flexDirection: 'row',
            paddingHorizontal: 4,
          }}
        >
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 16,
                borderRadius: 6,
                backgroundColor: activeTab === tab.key ? '#ffffff' : 'transparent',
                shadowColor: activeTab === tab.key ? '#000' : 'transparent',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 2,
                elevation: activeTab === tab.key ? 2 : 0,
                marginRight: 4,
              }}
              onPress={() => handleTabChange(tab.key)}
            >
              <View style={{ 
                flexDirection: 'row', 
                alignItems: 'center', 
                justifyContent: 'center' 
              }}>
                {tab.icon && (
                  <Ionicons 
                    name={tab.icon as any} 
                    size={16} 
                    color={activeTab === tab.key ? "#3b82f6" : "#6b7280"} 
                    style={{ marginRight: 4 }}
                  />
                )}
                <Text
                  style={{
                    textAlign: 'center',
                    fontWeight: '500',
                    color: activeTab === tab.key ? "#3b82f6" : "#6b7280",
                    fontSize: 12
                  }}
                >
                  {tab.label}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Conteúdo - renderização condicional simples */}
      <View style={{ flex: 1 }}>
        {children[activeIndex]}
      </View>
    </View>
  );
};
