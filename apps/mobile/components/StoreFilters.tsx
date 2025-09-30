import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export interface StoreFilter {
  category?: string;
  gender?: 'FEMININO' | 'MASCULINO' | 'UNISEX';
  searchText?: string;
}

interface StoreFiltersProps {
  filters: StoreFilter;
  onFilterChange: (filters: StoreFilter) => void;
  categories: Array<{
    id: string;
    name: string;
    slug: string;
    productCount: number;
  }>;
  genderCounts: {
    FEMININO: number;
    MASCULINO: number;
    UNISEX: number;
  };
}

export function StoreFilters({ 
  filters, 
  onFilterChange, 
  categories, 
  genderCounts 
}: StoreFiltersProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  
  console.log('🎛️ StoreFilters - Categorias recebidas:', categories);

  const handleCategoryFilter = (categorySlug: string) => {
    if (filters.category === categorySlug) {
      onFilterChange({ ...filters, category: undefined });
    } else {
      onFilterChange({ ...filters, category: categorySlug });
    }
  };

  const handleGenderFilter = (gender: 'FEMININO' | 'MASCULINO' | 'UNISEX') => {
    if (filters.gender === gender) {
      onFilterChange({ ...filters, gender: undefined });
    } else {
      onFilterChange({ ...filters, gender });
    }
  };

  const clearAllFilters = () => {
    onFilterChange({});
  };

  const hasActiveFilters = filters.category || filters.gender || filters.searchText;

  return (
    <View className="bg-white border-b border-gray-200">
             {/* Cabeçalho Colapsável */}
       <View className="px-4 py-3 border-b border-gray-100">
         <View className="flex-row items-center justify-between mb-3">
           <View className="flex-row items-center">
             <Text className="text-base font-semibold text-gray-900 mr-2">
               Filtros
             </Text>
             {hasActiveFilters && (
               <View className="bg-blue-500 rounded-full w-2 h-2" />
             )}
           </View>
           <TouchableOpacity
             onPress={() => setIsCollapsed(!isCollapsed)}
             className="flex-row items-center"
             activeOpacity={0.7}
           >
             {hasActiveFilters && (
               <Text className="text-sm text-gray-600 mr-2">
                 Filtros ativos
               </Text>
             )}
             <Ionicons 
               name={isCollapsed ? "chevron-down" : "chevron-up"} 
               size={20} 
               color="#6B7280" 
             />
           </TouchableOpacity>
         </View>
         
         {/* Campo de Busca */}
         <View className="relative">
           <TextInput
             placeholder="Buscar produtos..."
             value={filters.searchText || ''}
             onChangeText={(text) => onFilterChange({ ...filters, searchText: text || undefined })}
             className="bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 pl-10 text-sm"
             placeholderTextColor="#9CA3AF"
           />
           <Ionicons 
             name="search" 
             size={18} 
             color="#9CA3AF" 
             style={{ position: 'absolute', left: 12, top: 10 }}
           />
         </View>
       </View>

      {/* Conteúdo dos Filtros - Colapsável */}
      {!isCollapsed && (
        <>
          {/* Filtros de Gênero */}
          <View className="px-4 py-3">
        <Text className="text-sm font-medium text-gray-700 mb-2">Gênero</Text>
                 <View className="flex-row" style={{ gap: 8 }}>
          {(['FEMININO', 'MASCULINO', 'UNISEX'] as const).map((gender) => (
            <TouchableOpacity
              key={gender}
              onPress={() => handleGenderFilter(gender)}
              className={`px-3 py-2 rounded-full border ${
                filters.gender === gender
                  ? 'bg-blue-500 border-blue-500'
                  : 'bg-white border-gray-300'
              }`}
            >
              <Text
                className={`text-sm font-medium ${
                  filters.gender === gender ? 'text-white' : 'text-gray-700'
                }`}
              >
                {gender === 'FEMININO' ? 'Feminino' : 
                 gender === 'MASCULINO' ? 'Masculino' : 'Unisex'}
                {' '}({genderCounts[gender]})
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Filtros de Categoria */}
      <View className="px-4 py-3">
        <Text className="text-sm font-medium text-gray-700 mb-2">Categorias</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingRight: 16 }}
        >
          <View className="flex-row" style={{ gap: 8 }}>
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                onPress={() => handleCategoryFilter(category.slug)}
                className={`px-3 py-2 rounded-full border ${
                  filters.category === category.slug
                    ? 'bg-blue-500 border-blue-500'
                    : 'bg-white border-gray-300'
                }`}
              >
                <Text
                  className={`text-sm font-medium ${
                    filters.category === category.slug ? 'text-white' : 'text-gray-700'
                  }`}
                >
                  {category.name} ({category.productCount})
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      {/* Botão Limpar Filtros */}
      {hasActiveFilters && (
        <View className="px-4 py-2 border-t border-gray-100">
          <TouchableOpacity
            onPress={clearAllFilters}
            className="bg-gray-100 px-4 py-2 rounded-lg self-start"
          >
            <Text className="text-sm text-gray-600 font-medium">
              Limpar Filtros
            </Text>
          </TouchableOpacity>
        </View>
      )}
        </>
      )}
    </View>
  );
}
