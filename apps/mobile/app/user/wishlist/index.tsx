import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { WishlistCard } from '../../../components/WishlistCard';
import { useWishlist } from '../../../mock/hooks/useWishlist';
import { WishlistItem } from '../../../mock/types/user';

const sortOptions = [
  { key: 'recent', label: 'Mais Recentes', icon: 'time-outline' },
  { key: 'price-low', label: 'Menor Preço', icon: 'arrow-down-outline' },
  { key: 'price-high', label: 'Maior Preço', icon: 'arrow-up-outline' },
  { key: 'name', label: 'Nome A-Z', icon: 'text-outline' },
];

const filterOptions = [
  { key: 'all', label: 'Todos', icon: 'list-outline' },
  { key: 'available', label: 'Disponíveis', icon: 'checkmark-circle-outline' },
  { key: 'unavailable', label: 'Indisponíveis', icon: 'close-circle-outline' },
];

export default function WishlistPage() {
  const router = useRouter();
  const { data: wishlistItems = [] } = useWishlist();
  const [selectedSort, setSelectedSort] = useState('recent');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const filteredAndSortedItems = useMemo(() => {
    let filtered = wishlistItems;

    // Aplicar filtros
    if (selectedFilter === 'available') {
      filtered = filtered.filter(item => item.available);
    } else if (selectedFilter === 'unavailable') {
      filtered = filtered.filter(item => !item.available);
    }

    // Aplicar ordenação
    const sorted = [...filtered].sort((a, b) => {
      switch (selectedSort) {
        case 'recent':
          return new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime();
        case 'price-low':
          return a.price - b.price;
        case 'price-high':
          return b.price - a.price;
        case 'name':
          return a.productName.localeCompare(b.productName);
        default:
          return 0;
      }
    });

    return sorted;
  }, [wishlistItems, selectedSort, selectedFilter]);

  const handleRemoveFromWishlist = (itemId: string) => {
    Alert.alert(
      'Item Removido',
      'O item foi removido da sua lista de desejos.',
      [{ text: 'OK' }]
    );
    // Implementar lógica de remoção
    console.log('Removing from wishlist:', itemId);
  };

  const handleAddToCart = (item: WishlistItem) => {
    Alert.alert(
      'Adicionado ao Carrinho',
      `${item.productName} foi adicionado ao carrinho.`,
      [{ text: 'OK' }]
    );
    // Implementar lógica de adicionar ao carrinho
    console.log('Adding to cart:', item);
  };

  const handleClearWishlist = () => {
    Alert.alert(
      'Limpar Lista de Desejos',
      'Tem certeza que deseja remover todos os itens da sua lista de desejos?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Limpar', style: 'destructive', onPress: () => {
          console.log('Clearing wishlist');
        }},
      ]
    );
  };

  const renderWishlistItem = ({ item }: { item: WishlistItem }) => (
    <WishlistCard
      item={item}
      onRemove={handleRemoveFromWishlist}
      onAddToCart={handleAddToCart}
    />
  );

  const renderSortOption = ({ item }: { item: typeof sortOptions[0] }) => {
    const isSelected = selectedSort === item.key;
    return (
      <TouchableOpacity
        onPress={() => {
          setSelectedSort(item.key);
          setShowFilters(false);
        }}
        className={`mr-3 px-4 py-3 rounded-full border flex-row items-center ${
          isSelected 
            ? 'bg-primary border-primary' 
            : 'bg-white border-gray-200'
        }`}
      >
        <Ionicons 
          name={item.icon as any} 
          size={16} 
          color={isSelected ? 'white' : '#7A8450'} 
        />
        <Text className={`ml-2 font-medium ${
          isSelected ? 'text-white' : 'text-primary'
        }`}>
          {item.label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderFilterOption = ({ item }: { item: typeof filterOptions[0] }) => {
    const isSelected = selectedFilter === item.key;
    const count = item.key === 'all' ? wishlistItems.length :
                  item.key === 'available' ? wishlistItems.filter(i => i.available).length :
                  wishlistItems.filter(i => !i.available).length;
    
    return (
      <TouchableOpacity
        onPress={() => setSelectedFilter(item.key)}
        className={`mr-3 px-4 py-3 rounded-full border flex-row items-center ${
          isSelected 
            ? 'bg-secondary border-secondary' 
            : 'bg-white border-gray-200'
        }`}
      >
        <Ionicons 
          name={item.icon as any} 
          size={16} 
          color={isSelected ? 'white' : '#E6A57E'} 
        />
        <Text className={`ml-2 font-medium ${
          isSelected ? 'text-white' : 'text-secondary'
        }`}>
          {item.label}
        </Text>
        <View className={`ml-2 px-2 py-1 rounded-full ${
          isSelected ? 'bg-white/20' : 'bg-gray-100'
        }`}>
          <Text className={`text-xs font-bold ${
            isSelected ? 'text-white' : 'text-gray-600'
          }`}>
            {count}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-white px-5 py-6 border-b border-gray-100">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <TouchableOpacity 
              onPress={() => router.back()}
              className="mr-3"
            >
              <Ionicons name="arrow-back" size={24} color="#7A8450" />
            </TouchableOpacity>
            <Text className="text-2xl font-bold text-primary">Lista de Desejos</Text>
          </View>
          <View className="flex-row items-center">
            <TouchableOpacity 
              onPress={() => setShowFilters(!showFilters)}
              className="mr-3"
            >
              <Ionicons name="options-outline" size={24} color="#7A8450" />
            </TouchableOpacity>
            {wishlistItems.length > 0 && (
              <TouchableOpacity onPress={handleClearWishlist}>
                <Ionicons name="trash-outline" size={24} color="#EF4444" />
              </TouchableOpacity>
            )}
          </View>
        </View>
        
        {/* Estatísticas */}
        {wishlistItems.length > 0 && (
          <View className="flex-row justify-around mt-6 bg-gray-50 rounded-xl p-4">
            <View className="items-center">
              <Text className="text-lg font-bold text-primary">{wishlistItems.length}</Text>
              <Text className="text-gray-600 text-sm">Total</Text>
            </View>
            <View className="items-center">
              <Text className="text-lg font-bold text-green-600">
                {wishlistItems.filter(item => item.available).length}
              </Text>
              <Text className="text-gray-600 text-sm">Disponíveis</Text>
            </View>
          </View>
        )}
      </View>

      {/* Filtros e Ordenação */}
      {showFilters && wishlistItems.length > 0 && (
        <View className="bg-white px-5 py-4 border-b border-gray-100">
          <Text className="text-base font-semibold text-primary mb-3">Filtros</Text>
          <FlatList
            data={filterOptions}
            renderItem={renderFilterOption}
            keyExtractor={(item) => item.key}
            horizontal
            showsHorizontalScrollIndicator={false}
            className="mb-4"
          />
          
          <Text className="text-base font-semibold text-primary mb-3">Ordenar por</Text>
          <FlatList
            data={sortOptions}
            renderItem={renderSortOption}
            keyExtractor={(item) => item.key}
            horizontal
            showsHorizontalScrollIndicator={false}
          />
        </View>
      )}

      {/* Lista de itens */}
      <View className="flex-1 px-5 py-6">
        {filteredAndSortedItems.length > 0 ? (
          <FlatList
            data={filteredAndSortedItems}
            renderItem={renderWishlistItem}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        ) : wishlistItems.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-4">
              <Ionicons name="heart-outline" size={32} color="#A3B18A" />
            </View>
            <Text className="text-xl font-semibold text-primary mb-2">
              Lista de desejos vazia
            </Text>
            <Text className="text-gray-600 text-center mb-6 px-8">
              Adicione produtos à sua lista de desejos para salvá-los para depois.
            </Text>
            <TouchableOpacity 
              onPress={() => router.push('/sellers')}
              className="bg-primary px-6 py-3 rounded-full"
            >
              <Text className="text-white font-medium">Explorar Produtos</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View className="flex-1 items-center justify-center">
            <View className="w-20 h-20 bg-gray-100 rounded-full items-center justify-center mb-4">
              <Ionicons name="filter-outline" size={32} color="#A3B18A" />
            </View>
            <Text className="text-xl font-semibold text-primary mb-2">
              Nenhum item encontrado
            </Text>
            <Text className="text-gray-600 text-center mb-6 px-8">
              Nenhum item corresponde aos filtros selecionados.
            </Text>
            <TouchableOpacity 
              onPress={() => {
                setSelectedFilter('all');
                setSelectedSort('recent');
              }}
              className="bg-primary px-6 py-3 rounded-full"
            >
              <Text className="text-white font-medium">Limpar Filtros</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
} 