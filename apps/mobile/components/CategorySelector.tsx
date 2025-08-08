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
import { PRODUCT_CATEGORIES, ProductCategory, searchCategories } from '../constants/product-categories';

interface CategorySelectorProps {
  selectedCategory?: string;
  selectedSubcategory?: string;
  onSelectCategory: (category: string, subcategory?: string) => void;
  placeholder?: string;
  error?: string;
}

export default function CategorySelector({
  selectedCategory,
  selectedSubcategory,
  onSelectCategory,
  placeholder = 'Selecione uma categoria',
  error,
}: CategorySelectorProps) {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMainCategory, setSelectedMainCategory] = useState<ProductCategory | null>(null);

  const filteredCategories = searchQuery 
    ? searchCategories(searchQuery)
    : PRODUCT_CATEGORIES;

  const selectedCategoryData = selectedCategory 
    ? PRODUCT_CATEGORIES.find(cat => cat.id === selectedCategory)
    : null;

  const handleCategorySelect = (category: ProductCategory) => {
    if (category.subcategories && category.subcategories.length > 0) {
      setSelectedMainCategory(category);
    } else {
      onSelectCategory(category.name);
      setIsModalVisible(false);
      setSearchQuery('');
      setSelectedMainCategory(null);
    }
  };

  const handleSubcategorySelect = (subcategory: string) => {
    if (selectedMainCategory) {
      onSelectCategory(selectedMainCategory.name, subcategory);
      setIsModalVisible(false);
      setSearchQuery('');
      setSelectedMainCategory(null);
    }
  };

  const getDisplayText = () => {
    if (selectedSubcategory) {
      return `${selectedCategoryData?.name} - ${selectedSubcategory}`;
    }
    if (selectedCategory) {
      return selectedCategoryData?.name || selectedCategory;
    }
    return placeholder;
  };

  const renderCategoryItem = ({ item }: { item: ProductCategory }) => (
    <TouchableOpacity
      className="flex-row items-center p-4 border-b border-gray-100"
      onPress={() => handleCategorySelect(item)}
    >
      <View className="w-10 h-10 bg-gray-100 rounded-lg items-center justify-center mr-3">
        <Ionicons name={item.icon as any} size={20} color="#6B7280" />
      </View>
      <View className="flex-1">
        <Text className="font-medium text-gray-900">{item.name}</Text>
        <Text className="text-sm text-gray-500">{item.description}</Text>
        {item.subcategories && (
          <Text className="text-xs text-blue-600 mt-1">
            {item.subcategories.length} subcategorias
          </Text>
        )}
      </View>
      <Ionicons name="chevron-forward" size={20} color="#6B7280" />
    </TouchableOpacity>
  );

  const renderSubcategoryItem = ({ item }: { item: string }) => (
    <TouchableOpacity
      className="flex-row items-center p-4 border-b border-gray-100"
      onPress={() => handleSubcategorySelect(item)}
    >
      <View className="flex-1">
        <Text className="font-medium text-gray-900">{item}</Text>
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
          <Text className={`${selectedCategory ? 'text-gray-900' : 'text-gray-500'}`}>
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
                setSelectedMainCategory(null);
              }}
            >
              <Text className="text-blue-600 font-medium">Cancelar</Text>
            </TouchableOpacity>
            
            <Text className="text-lg font-semibold text-gray-900">
              {selectedMainCategory ? 'Selecionar Subcategoria' : 'Selecionar Categoria'}
            </Text>
            
            <View className="w-16" />
          </View>

          {/* Breadcrumb */}
          {selectedMainCategory && (
            <View className="flex-row items-center px-4 py-2 bg-gray-50">
              <TouchableOpacity
                onPress={() => setSelectedMainCategory(null)}
                className="flex-row items-center"
              >
                <Ionicons name="arrow-back" size={16} color="#6B7280" />
                <Text className="ml-1 text-blue-600">Categorias</Text>
              </TouchableOpacity>
              <Text className="mx-2 text-gray-400">›</Text>
              <Text className="text-gray-600">{selectedMainCategory.name}</Text>
            </View>
          )}

          {/* Search */}
          <View className="p-4 border-b border-gray-200">
            <View className="flex-row items-center bg-gray-100 rounded-lg px-3">
              <Ionicons name="search" size={20} color="#6B7280" />
              <TextInput
                className="flex-1 py-3 px-2 text-gray-900"
                placeholder={selectedMainCategory ? "Buscar subcategoria..." : "Buscar categoria..."}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
          </View>

          {/* Content */}
          <FlatList
            data={selectedMainCategory ? selectedMainCategory.subcategories || [] : filteredCategories}
            keyExtractor={(item) => typeof item === 'string' ? item : item.id}
            renderItem={selectedMainCategory ? renderSubcategoryItem : renderCategoryItem}
            ListEmptyComponent={
              <View className="flex-1 items-center justify-center py-12">
                <Ionicons name="search-outline" size={48} color="#9CA3AF" />
                <Text className="text-lg font-medium text-gray-900 mt-4">
                  Nenhuma categoria encontrada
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
