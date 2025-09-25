import * as React from "react";
import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { CategoryType } from "../types/search";

interface Props {
  onCategorySelect?: (category: CategoryType) => void;
  onSearch?: (text: string) => void;
  className?: string;
}

export const SearchBar: React.FC<Props> = ({ 
  onCategorySelect, 
  onSearch, 
  className = ""
}) => {
  const router = useRouter();
  
  const [searchText, setSearchText] = useState("");

  const handleSearchSubmit = () => {
    if (searchText.trim()) {
      onSearch?.(searchText.trim());
    }
  };

  const handleClear = () => {
    setSearchText("");
  };

  return (
    <View className={`mb-[18px] ${className}`}>
      {/* Search Input */}
      <View className="flex-row items-center bg-white border border-primary-light rounded-full px-4 py-2 mb-[18px]">
        <Ionicons name="search" size={20} color="#A3B18A" />
        <TextInput
          placeholder="Pesquisar produtos, vendedores..."
          placeholderTextColor="#9CA3AF"
          className="flex-1 ml-2 text-base text-gray-800"
          value={searchText}
          onChangeText={setSearchText}
          onSubmitEditing={handleSearchSubmit}
          returnKeyType="search"
        />
        {searchText && (
          <TouchableOpacity onPress={handleClear} className="mr-2">
            <Ionicons name="close-circle" size={20} color="#9CA3AF" />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => router.push("/sellers")}>
          <Ionicons name="options-outline" size={22} color="#7A8450" />
        </TouchableOpacity>
      </View>

    </View>
  );
}; 