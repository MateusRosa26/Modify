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
        {tabs.length > 4 ? (
          // Layout em duas fileiras para muitos botões
          <View>
            {/* Primeira fileira */}
            <View style={{ flexDirection: 'row', marginBottom: 4 }}>
              {tabs.slice(0, Math.ceil(tabs.length / 2)).map((tab, index) => (
                <TouchableOpacity
                  key={tab.key}
                  style={{
                    flex: 1,
                    paddingVertical: 8,
                    paddingHorizontal: 8,
                    borderRadius: 6,
                    backgroundColor: activeTab === tab.key ? '#ffffff' : 'transparent',
                    shadowColor: activeTab === tab.key ? '#000' : 'transparent',
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.1,
                    shadowRadius: 2,
                    elevation: activeTab === tab.key ? 2 : 0,
                    marginRight: index < Math.ceil(tabs.length / 2) - 1 ? 4 : 0,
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
                        size={18} 
                        color={activeTab === tab.key ? "#FFA368" : "#6b7280"} 
                        style={{ marginRight: 4 }}
                      />
                    )}
                    <Text
                      numberOfLines={1}
                      style={{
                        textAlign: 'center',
                        fontWeight: '500',
                        color: activeTab === tab.key ? "#FFA368" : "#6b7280",
                        fontSize: 13
                      }}
                    >
                      {tab.label}
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
            {/* Segunda fileira */}
            {tabs.length > Math.ceil(tabs.length / 2) && (
              <View style={{ flexDirection: 'row' }}>
                {tabs.slice(Math.ceil(tabs.length / 2)).map((tab, index) => (
                  <TouchableOpacity
                    key={tab.key}
                    style={{
                      flex: 1,
                      paddingVertical: 8,
                      paddingHorizontal: 8,
                      borderRadius: 6,
                      backgroundColor: activeTab === tab.key ? '#ffffff' : 'transparent',
                      shadowColor: activeTab === tab.key ? '#000' : 'transparent',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: 0.1,
                      shadowRadius: 2,
                      elevation: activeTab === tab.key ? 2 : 0,
                      marginRight: index < tabs.slice(Math.ceil(tabs.length / 2)).length - 1 ? 4 : 0,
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
                          size={18} 
                          color={activeTab === tab.key ? "#FFA368" : "#6b7280"} 
                          style={{ marginRight: 4 }}
                        />
                      )}
                      <Text
                        numberOfLines={1}
                        style={{
                          textAlign: 'center',
                          fontWeight: '500',
                          color: activeTab === tab.key ? "#FFA368" : "#6b7280",
                          fontSize: 13
                        }}
                      >
                        {tab.label}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        ) : (
          // Layout flex para poucos botões
          <View style={{ 
            flexDirection: 'row'
          }}>
            {tabs.map((tab, index) => (
              <TouchableOpacity
                key={tab.key}
                style={{
                  flex: 1,
                  paddingVertical: 8,
                  paddingHorizontal: 8,
                  borderRadius: 6,
                  backgroundColor: activeTab === tab.key ? '#ffffff' : 'transparent',
                  shadowColor: activeTab === tab.key ? '#000' : 'transparent',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.1,
                  shadowRadius: 2,
                  elevation: activeTab === tab.key ? 2 : 0,
                  marginRight: index < tabs.length - 1 ? 4 : 0,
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
                      color={activeTab === tab.key ? "#FFA368" : "#6b7280"} 
                      style={{ marginRight: 4 }}
                    />
                  )}
                  <Text
                    numberOfLines={1}
                    style={{
                      textAlign: 'center',
                      fontWeight: '500',
                      color: activeTab === tab.key ? "#FFA368" : "#6b7280",
                      fontSize: 12
                    }}
                  >
                    {tab.label}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Conteúdo - renderização condicional simples */}
      <View style={{ flex: 1 }}>
        {children[activeIndex]}
      </View>
    </View>
  );
};
