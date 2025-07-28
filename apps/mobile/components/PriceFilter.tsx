import * as React from "react";
import { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useSearch } from "../hooks/use-search";

interface Props {
  onPriceChange?: (range: [number, number] | undefined) => void;
  className?: string;
}

const PRICE_RANGES = [
  { label: "Até R$ 50", min: 0, max: 50 },
  { label: "R$ 51 - R$ 100", min: 51, max: 100 },
  { label: "R$ 101 - R$ 200", min: 101, max: 200 },
  { label: "R$ 201 - R$ 500", min: 201, max: 500 },
  { label: "Acima de R$ 500", min: 501, max: 9999 },
];

export const PriceFilter: React.FC<Props> = ({ 
  onPriceChange, 
  className = "" 
}) => {
  const { filters, updateFilter } = useSearch();
  const [selectedRange, setSelectedRange] = useState<number | undefined>();

  const handlePriceSelect = (index: number) => {
    const range = PRICE_RANGES[index];
    const priceRange: [number, number] = [range.min, range.max];
    
    if (selectedRange === index) {
      // Deselecionar se já estiver selecionado
      setSelectedRange(undefined);
      updateFilter('priceRange', undefined);
      onPriceChange?.(undefined);
    } else {
      setSelectedRange(index);
      updateFilter('priceRange', priceRange);
      onPriceChange?.(priceRange);
    }
  };

  return (
    <View className={`${className}`}>
      <Text className="text-base font-semibold text-gray-900 mb-3">
        Faixa de Preço
      </Text>
      <View className="flex-row flex-wrap">
        {PRICE_RANGES.map((range, index) => {
          const isSelected = selectedRange === index;
          return (
            <TouchableOpacity
              key={index}
              onPress={() => handlePriceSelect(index)}
              className={`mr-2 mb-2 px-4 py-2 rounded-lg border ${
                isSelected 
                  ? 'bg-primary border-primary' 
                  : 'bg-white border-gray-200'
              }`}
              activeOpacity={0.7}
            >
              <Text 
                className={`font-medium ${
                  isSelected ? 'text-white' : 'text-gray-700'
                }`}
              >
                {range.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}; 