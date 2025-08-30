import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  TextInput,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { 
  MAIN_CATEGORIES, 
  SUBCATEGORIES,
  getMainCategoryById, 
  getSubcategoriesByMainCategory,
  searchMainCategories,
  searchSubcategories,
  getSubcategoryById,
  type ProductMainCategory,
  type ProductSubcategory
} from '../constants/product-categories';

interface CategorySelectorProps {
  selectedMainCategory?: string;
  selectedSubcategory?: string;
  onSelectCategory: (mainCategory: string, subcategory?: string) => void;
  placeholder?: string;
  error?: string;
}

export default function CategorySelector({
  selectedMainCategory,
  selectedSubcategory,
  onSelectCategory,
  placeholder = 'Selecione uma categoria',
  error,
}: CategorySelectorProps) {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMainCategoryData, setSelectedMainCategoryData] = useState<ProductMainCategory | null>(null);

  const filteredMainCategories = searchQuery 
    ? searchMainCategories(searchQuery)
    : MAIN_CATEGORIES;

  const filteredSubcategories = selectedMainCategoryData 
    ? (searchQuery 
        ? searchSubcategories(searchQuery, selectedMainCategoryData.id)
        : getSubcategoriesByMainCategory(selectedMainCategoryData.id))
    : [];

  const selectedMainCategoryData_Display = selectedMainCategory 
    ? getMainCategoryById(selectedMainCategory)
    : null;

  const selectedSubcategoryData = selectedSubcategory 
    ? getSubcategoryById(selectedSubcategory)
    : null;

  const handleMainCategorySelect = (category: ProductMainCategory) => {
    const subcategories = getSubcategoriesByMainCategory(category.id);
    if (subcategories.length > 0) {
      setSelectedMainCategoryData(category);
      setSearchQuery(''); // Limpar busca ao selecionar categoria principal
    } else {
      // Se não tem subcategorias, seleciona diretamente a categoria principal
      onSelectCategory(category.id);
      setIsModalVisible(false);
      setSearchQuery('');
      setSelectedMainCategoryData(null);
    }
  };

  const handleSubcategorySelect = (subcategory: ProductSubcategory) => {
    if (selectedMainCategoryData) {
      onSelectCategory(selectedMainCategoryData.id, subcategory.id);
      setIsModalVisible(false);
      setSelectedMainCategoryData(null);
      setSearchQuery('');
    }
  };

  const handleSkipSubcategory = () => {
    if (selectedMainCategoryData) {
      onSelectCategory(selectedMainCategoryData.id);
      setIsModalVisible(false);
      setSelectedMainCategoryData(null);
      setSearchQuery('');
    }
  };

  const handleBackToMainCategories = () => {
    setSelectedMainCategoryData(null);
    setSearchQuery('');
  };

  const getDisplayText = () => {
    if (selectedSubcategoryData && selectedMainCategoryData_Display) {
      return `${selectedMainCategoryData_Display.name} - ${selectedSubcategoryData.name}`;
    }
    if (selectedMainCategoryData_Display) {
      return selectedMainCategoryData_Display.name;
    }
    return placeholder;
  };

  const renderMainCategoryItem = ({ item }: { item: ProductMainCategory }) => {
    const subcategoriesCount = getSubcategoriesByMainCategory(item.id).length;
    
    return (
      <TouchableOpacity
        className="flex-row items-center p-4 border-b border-gray-100"
        onPress={() => handleMainCategorySelect(item)}
      >
        <View className="w-10 h-10 bg-gray-100 rounded-lg items-center justify-center mr-3">
          <Ionicons name={item.icon as any} size={20} color="#6B7280" />
        </View>
        <View className="flex-1">
          <Text className="font-medium text-gray-900">{item.name}</Text>
          <Text className="text-sm text-gray-500">{item.description}</Text>
          {subcategoriesCount > 0 && (
            <Text className="text-xs text-blue-600 mt-1">
              {subcategoriesCount} subcategorias disponíveis
            </Text>
          )}
        </View>
        <Ionicons name="chevron-forward" size={20} color="#6B7280" />
      </TouchableOpacity>
    );
  };

  const renderSubcategoryItem = ({ item }: { item: ProductSubcategory }) => (
    <TouchableOpacity
      className="flex-row items-center p-4 border-b border-gray-100"
      onPress={() => handleSubcategorySelect(item)}
    >
      <View className="flex-1">
        <Text className="font-medium text-gray-900">{item.name}</Text>
        <Text className="text-sm text-gray-500">{item.description}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#6B7280" />
    </TouchableOpacity>
  );

  return (
    <View>
      <TouchableOpacity
        className={`border rounded-lg px-3 py-3 flex-row items-center justify-between ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
        onPress={() => setIsModalVisible(true)}
      >
        <View className="flex-1">
          <Text className={`${selectedMainCategory ? 'text-gray-900' : 'text-gray-500'}`}>
            {getDisplayText()}
          </Text>
        </View>
        <Ionicons name="chevron-down" size={20} color="#6B7280" />
      </TouchableOpacity>

      {error && (
        <Text className="text-red-500 text-sm mt-1">{error}</Text>
      )}

      <Modal
        visible={isModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View className="flex-1 bg-white">
          {/* Header */}
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <TouchableOpacity
              onPress={() => {
                setIsModalVisible(false);
                setSearchQuery('');
                setSelectedMainCategoryData(null);
              }}
            >
              <Text className="text-blue-600 font-medium">Cancelar</Text>
            </TouchableOpacity>
            
            <Text className="text-lg font-semibold text-gray-900">
              {selectedMainCategoryData ? 'Subcategoria (Opcional)' : 'Categoria Principal'}
            </Text>
            
            <View className="w-16" />
          </View>

          {/* Breadcrumb */}
          {selectedMainCategoryData && (
            <View className="flex-row items-center px-4 py-2 bg-gray-50">
              <TouchableOpacity
                onPress={handleBackToMainCategories}
                className="flex-row items-center"
              >
                <Ionicons name="arrow-back" size={16} color="#6B7280" />
                <Text className="ml-1 text-blue-600">Categorias</Text>
              </TouchableOpacity>
              <Text className="mx-2 text-gray-400">›</Text>
              <Text className="text-gray-600 font-medium">{selectedMainCategoryData.name}</Text>
            </View>
          )}

          {/* Informação sobre subcategorias opcionais */}
          {selectedMainCategoryData && (
            <View className="p-4 bg-blue-50 border-b border-blue-100">
              <View className="flex-row items-start">
                <Ionicons name="information-circle" size={20} color="#3B82F6" className="mt-0.5 mr-2" />
                <View className="flex-1">
                  <Text className="text-blue-800 font-medium text-sm">
                    Subcategoria é opcional
                  </Text>
                  <Text className="text-blue-700 text-xs mt-1">
                    Você pode pular esta etapa ou escolher uma subcategoria para ser mais específico.
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Search */}
          <View className="p-4 border-b border-gray-200">
            <View className="flex-row items-center bg-gray-100 rounded-lg px-3">
              <Ionicons name="search" size={20} color="#6B7280" />
              <TextInput
                className="flex-1 py-3 px-2 text-gray-900"
                placeholder={selectedMainCategoryData ? "Buscar subcategoria..." : "Buscar categoria..."}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>

          {/* Botão para pular subcategoria */}
          {selectedMainCategoryData && (
            <View className="p-4 border-b border-gray-200">
              <TouchableOpacity
                className="bg-gray-100 py-3 px-4 rounded-lg flex-row items-center justify-center"
                onPress={handleSkipSubcategory}
              >
                <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                <Text className="ml-2 text-gray-700 font-medium">
                  Usar apenas "{selectedMainCategoryData.name}"
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Content */}
          <FlatList
            data={selectedMainCategoryData ? filteredSubcategories : filteredMainCategories}
            keyExtractor={(item) => item.id}
            renderItem={selectedMainCategoryData ? renderSubcategoryItem : renderMainCategoryItem}
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center py-12">
                <Ionicons name="search-outline" size={48} color="#9CA3AF" />
                <Text className="text-lg font-medium text-gray-900 mt-4">
                  Nenhuma {selectedMainCategoryData ? 'subcategoria' : 'categoria'} encontrada
                </Text>
                <Text className="text-gray-500 text-center mt-2">
                  Tente buscar por outro termo
                </Text>
              </View>
            }
          />
        </View>
      </Modal>
    </View>
  );
}