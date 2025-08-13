import * as React from "react";
import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import {
  Ionicons,
  FontAwesome5,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSearch } from "../hooks/use-search";
import { CATEGORIES } from "../constants/search-data";
import { CategoryType } from "../types/search";

interface Props {
  onCategorySelect?: (category: CategoryType) => void;
  onSearch?: (text: string) => void;
  className?: string;
  navigateOnSubmit?: boolean;
  resetSignal?: number;
  selectedCategoryOverride?: CategoryType;
}

export const SearchBar: React.FC<Props> = ({
  onCategorySelect,
  onSearch,
  className = "",
  navigateOnSubmit = true,
  resetSignal,
  selectedCategoryOverride,
}) => {
  const router = useRouter();
  const { searchByCategory, filters, clearFilters } = useSearch();

  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    CategoryType | undefined
  >(filters.category);
  const currentCategory = selectedCategoryOverride ?? selectedCategory;

  React.useEffect(() => {
    if (resetSignal !== undefined) {
      setSearchText("");
      setSelectedCategory(undefined);
    }
  }, [resetSignal]);

  // Manter seleção sincronizada com o estado global de filtros (ex.: quando a tela de resultados aplica a categoria)
  React.useEffect(() => {
    setSelectedCategory(filters.category);
  }, [filters.category]);

  const handleCategoryPress = (category: CategoryType) => {
    setSelectedCategory(category);
    onCategorySelect?.(category);
    if (navigateOnSubmit) {
      searchByCategory(category);
      router.push("/search-results");
    }
  };

  const handleSearchSubmit = () => {
    if (searchText.trim()) {
      if (navigateOnSubmit) {
        onSearch?.(searchText.trim());
        router.push("/search-results");
      } else {
        onSearch?.(searchText.trim());
      }
    }
  };

  const handleClear = () => {
    setSearchText("");
    setSelectedCategory(undefined);
    clearFilters();
  };

  const renderCategoryIcon = (
    category: (typeof CATEGORIES)[0],
    isSelected: boolean
  ) => {
    const iconColor = isSelected ? "#fff" : "#A3B18A";
    const iconSize = 24;

    if (category.iconLib === "mci") {
      return (
        <MaterialCommunityIcons
          name={category.icon as any}
          size={iconSize}
          color={iconColor}
          style={
            category.value === "sob-medida"
              ? { transform: [{ rotate: "90deg" }] }
              : undefined
          }
        />
      );
    }

    return (
      <FontAwesome5
        name={category.icon as any}
        size={iconSize}
        color={iconColor}
      />
    );
  };

  return (
    <View className={`mb-[18px] ${className}`}>
      {/* Search Input */}
      <View className="flex-row items-center bg-white border border-primary-light rounded-full px-4 py-2 mb-[18px]">
        <Ionicons name="search" size={20} color="#A3B18A" />
        <TextInput
          placeholder="Pesquisar produtos, designers..."
          placeholderTextColor="#9CA3AF"
          className="flex-1 ml-2 text-base text-gray-800"
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={handleSearchSubmit}
          returnKeyType="search"
        />
        {(searchText || currentCategory) && (
          <TouchableOpacity onPress={handleClear} className="mr-2">
            <Ionicons name="close-circle" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => router.push("/sellers")}>
          <Ionicons name="options-outline" size={22} color="#7A8450" />
        </TouchableOpacity>
      </View>

      {/* Categories */}
      <View className="flex-row justify-between items-center">
        {CATEGORIES.map((category) => {
          const isSelected = currentCategory === category.value;
          return (
            <TouchableOpacity
              key={category.value}
              className="items-center"
              onPress={() => handleCategoryPress(category.value)}
              activeOpacity={0.8}
            >
              <View
                className={`w-[54px] h-[54px] rounded-full justify-center items-center mb-[6px] ${
                  isSelected
                    ? "bg-primary"
                    : "bg-white border border-primary-light"
                }`}
              >
                {renderCategoryIcon(category, isSelected)}
              </View>
              <Text
                className={`text-xs font-medium ${
                  isSelected ? "text-black" : "text-gray-500"
                }`}
                numberOfLines={1}
              >
                {category.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};
