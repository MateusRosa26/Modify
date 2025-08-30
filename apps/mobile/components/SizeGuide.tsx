import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface SizeMeasurement {
  size: string;
  bust: string;
  waist: string;
  hips: string;
  length?: string;
  description: string;
}

interface CustomSizeData {
  name: string;
  bust: string;
  waist: string;
  hips: string;
  length: string;
  description: string;
}

interface SizeGuideProps {
  selectedSizes: string[];
  onSizeToggle: (size: string) => void;
  onCustomSizeAdd: (customSize: CustomSizeData) => void;
  customSizes: CustomSizeData[];
  onCustomSizeRemove: (sizeName: string) => void;
}

const STANDARD_SIZES: SizeMeasurement[] = [
  {
    size: 'PP',
    bust: '78-82 cm',
    waist: '60-64 cm',
    hips: '84-88 cm',
    length: '60-65 cm',
    description: 'Muito pequeno - ideal para pessoas com medidas pequenas'
  },
  {
    size: 'P',
    bust: '82-86 cm',
    waist: '64-68 cm',
    hips: '88-92 cm',
    length: '62-67 cm',
    description: 'Pequeno - tamanho padrão para pessoas com medidas menores'
  },
  {
    size: 'M',
    bust: '86-90 cm',
    waist: '68-72 cm',
    hips: '92-96 cm',
    length: '64-69 cm',
    description: 'Médio - tamanho mais comum e versátil'
  },
  {
    size: 'G',
    bust: '90-94 cm',
    waist: '72-76 cm',
    hips: '96-100 cm',
    length: '66-71 cm',
    description: 'Grande - para pessoas com medidas maiores'
  },
  {
    size: 'GG',
    bust: '94-98 cm',
    waist: '76-80 cm',
    hips: '100-104 cm',
    length: '68-73 cm',
    description: 'Muito grande - tamanho plus size'
  },
  {
    size: 'XG',
    bust: '98-102 cm',
    waist: '80-84 cm',
    hips: '104-108 cm',
    length: '70-75 cm',
    description: 'Extra grande - tamanho plus size maior'
  }
];

export default function SizeGuide({
  selectedSizes,
  onSizeToggle,
  onCustomSizeAdd,
  customSizes,
  onCustomSizeRemove,
}: SizeGuideProps) {
  const [isTableVisible, setIsTableVisible] = useState(false);
  const [showCustomSizeModal, setShowCustomSizeModal] = useState(false);
  const [customSizeData, setCustomSizeData] = useState<CustomSizeData>({
    name: '',
    bust: '',
    waist: '',
    hips: '',
    length: '',
    description: '',
  });

  const handleAddCustomSize = () => {
    if (!customSizeData.name.trim()) {
      Alert.alert('Erro', 'Digite um nome para o tamanho personalizado');
      return;
    }

    if (customSizeData.name.trim().length < 2) {
      Alert.alert('Erro', 'O nome do tamanho deve ter pelo menos 2 caracteres');
      return;
    }

    if (!customSizeData.bust.trim() || !customSizeData.waist.trim() || !customSizeData.hips.trim()) {
      Alert.alert('Erro', 'Preencha todas as medidas obrigatórias (Busto, Cintura e Quadril)');
      return;
    }

    if (STANDARD_SIZES.some(size => size.size === customSizeData.name.trim().toUpperCase())) {
      Alert.alert('Erro', 'Este tamanho já existe na tabela padrão');
      return;
    }

    if (customSizes.some(size => size.name === customSizeData.name.trim().toUpperCase())) {
      Alert.alert('Erro', 'Este tamanho personalizado já foi adicionado');
      return;
    }

    const newCustomSize: CustomSizeData = {
      name: customSizeData.name.trim().toUpperCase(),
      bust: customSizeData.bust.trim(),
      waist: customSizeData.waist.trim(),
      hips: customSizeData.hips.trim(),
      length: customSizeData.length.trim(),
      description: customSizeData.description.trim() || 'Tamanho personalizado',
    };

    onCustomSizeAdd(newCustomSize);
    setCustomSizeData({
      name: '',
      bust: '',
      waist: '',
      hips: '',
      length: '',
      description: '',
    });
    setShowCustomSizeModal(false);
  };

  const resetCustomSizeForm = () => {
    setCustomSizeData({
      name: '',
      bust: '',
      waist: '',
      hips: '',
      length: '',
      description: '',
    });
    setShowCustomSizeModal(false);
  };

  const allSizes = [...STANDARD_SIZES.map(s => s.size), ...customSizes.map(s => s.name)];

  return (
    <View className="mb-6">
      <View className="flex-row items-center justify-between mb-4">
        <Text className="text-lg font-semibold text-gray-900">
          Tamanhos Disponíveis
        </Text>
        <TouchableOpacity
          onPress={() => setIsTableVisible(!isTableVisible)}
          className="flex-row items-center bg-blue-50 px-3 py-2 rounded-lg"
        >
          <Ionicons 
            name={isTableVisible ? "chevron-up" : "chevron-down"} 
            size={16} 
            color="#3B82F6" 
          />
          <Text className="text-blue-600 font-medium ml-1">
            {isTableVisible ? 'Ocultar' : 'Ver'} Tabela
          </Text>
        </TouchableOpacity>
      </View>

      {/* Guia de Tamanhos Colapsável */}
      {isTableVisible && (
        <View className="bg-gray-50 p-4 rounded-lg mb-4">
          <Text className="text-sm text-gray-800 font-medium mb-3">
            📏 Tabela de Medidas Padrão
          </Text>
          
                     <ScrollView horizontal showsHorizontalScrollIndicator={false}>
             <View className="min-w-full">
               {/* Cabeçalho da Tabela */}
               <View className="flex-row bg-white border-b border-gray-200">
                 <View className="w-16 p-2 border-r border-gray-200">
                   <Text className="text-xs font-bold text-gray-700 text-center">Tamanho</Text>
                 </View>
                 <View className="flex-1 p-2 border-r border-gray-200">
                   <Text className="text-xs font-bold text-gray-700 text-center">Busto</Text>
                 </View>
                 <View className="flex-1 p-2 border-r border-gray-200">
                   <Text className="text-xs font-bold text-gray-700 text-center">Cintura</Text>
                 </View>
                 <View className="flex-1 p-2 border-r border-gray-200">
                   <Text className="text-xs font-bold text-gray-700 text-center">Quadril</Text>
                 </View>
                 <View className="flex-1 p-2">
                   <Text className="text-xs font-bold text-gray-700 text-center">Comprimento</Text>
                 </View>
               </View>

               {/* Linhas da Tabela - Tamanhos Padrão */}
               {STANDARD_SIZES.map((size, index) => (
                 <View key={size.size} className="flex-row bg-white border-b border-gray-100">
                   <View className="w-16 p-2 border-r border-gray-200">
                     <Text className="text-xs font-medium text-gray-900 text-center">
                       {size.size}
                     </Text>
                   </View>
                   <View className="flex-1 p-2 border-r border-gray-200">
                     <Text className="text-xs text-gray-700 text-center">{size.bust}</Text>
                   </View>
                   <View className="flex-1 p-2 border-r border-gray-200">
                     <Text className="text-xs text-gray-700 text-center">{size.waist}</Text>
                   </View>
                   <View className="flex-1 p-2 border-r border-gray-200">
                     <Text className="text-xs text-gray-700 text-center">{size.hips}</Text>
                   </View>
                   <View className="flex-1 p-2">
                     <Text className="text-xs text-gray-700 text-center">{size.length}</Text>
                   </View>
                 </View>
               ))}

               {/* Linhas da Tabela - Tamanhos Personalizados */}
               {customSizes.length > 0 && (
                 <>
                   {/* Separador */}
                   <View className="flex-row bg-purple-50 border-b border-purple-200">
                     <View className="flex-1 p-2">
                       <Text className="text-xs font-bold text-purple-700 text-center">
                         Tamanhos Personalizados
                       </Text>
                     </View>
                   </View>
                   
                   {customSizes.map((size) => (
                     <View key={size.name} className="flex-row bg-purple-50 border-b border-purple-100">
                       <View className="w-16 p-2 border-r border-purple-200">
                         <Text className="text-xs font-medium text-purple-900 text-center">
                           {size.name}
                         </Text>
                       </View>
                       <View className="flex-1 p-2 border-r border-purple-200">
                         <Text className="text-xs text-purple-700 text-center">{size.bust}</Text>
                       </View>
                       <View className="flex-1 p-2 border-r border-purple-200">
                         <Text className="text-xs text-purple-700 text-center">{size.waist}</Text>
                       </View>
                       <View className="flex-1 p-2 border-r border-purple-200">
                         <Text className="text-xs text-purple-700 text-center">{size.hips}</Text>
                       </View>
                       <View className="flex-1 p-2">
                         <Text className="text-xs text-purple-700 text-center">{size.length || '-'}</Text>
                       </View>
                     </View>
                   ))}
                 </>
               )}
             </View>
           </ScrollView>

          {/* Dicas de Medição */}
          <View className="mt-4 bg-blue-50 p-3 rounded-lg">
            <Text className="text-sm text-blue-800 font-medium mb-2">
              💡 Como medir corretamente:
            </Text>
            <Text className="text-xs text-blue-700 leading-4">
              • <Text className="font-medium">Busto:</Text> Circunferência na parte mais larga do peito{'\n'}
              • <Text className="font-medium">Cintura:</Text> Circunferência na parte mais estreita{'\n'}
              • <Text className="font-medium">Quadril:</Text> Circunferência na parte mais larga{'\n'}
              • <Text className="font-medium">Comprimento:</Text> Do ombro até a altura desejada
            </Text>
          </View>
        </View>
      )}

      {/* Seleção de Tamanhos */}
      <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 mb-3">
          Tamanhos Padrão
        </Text>
        <View className="flex-row flex-wrap">
          {STANDARD_SIZES.map((size) => (
            <TouchableOpacity
              key={size.size}
              onPress={() => onSizeToggle(size.size)}
              className={`mr-2 mb-2 px-4 py-2 rounded-full border ${
                selectedSizes.includes(size.size)
                  ? 'bg-green-500 border-green-500'
                  : 'bg-white border-gray-300'
              }`}
            >
              <Text
                className={`font-medium text-sm ${
                  selectedSizes.includes(size.size)
                    ? 'text-white'
                    : 'text-gray-700'
                }`}
              >
                {size.size}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

             {/* Tamanhos Personalizados */}
       {customSizes.length > 0 && (
         <View className="mb-4">
           <Text className="text-sm font-medium text-gray-700 mb-3">
             Tamanhos Personalizados
           </Text>
           <View className="flex-row flex-wrap">
             {customSizes.map((size) => (
               <View key={size.name} className="mr-2 mb-2 flex-row items-center">
                 <TouchableOpacity
                   onPress={() => onSizeToggle(size.name)}
                   className={`px-4 py-2 rounded-full border ${
                     selectedSizes.includes(size.name)
                       ? 'bg-purple-500 border-purple-500'
                       : 'bg-white border-purple-300'
                   }`}
                 >
                   <Text
                     className={`font-medium text-sm ${
                       selectedSizes.includes(size.name)
                         ? 'text-white'
                         : 'text-purple-700'
                     }`}
                   >
                     {size.name}
                   </Text>
                 </TouchableOpacity>
                 <TouchableOpacity
                   onPress={() => onCustomSizeRemove(size.name)}
                   className="ml-1 p-1"
                 >
                   <Ionicons name="close-circle" size={16} color="#EF4444" />
                 </TouchableOpacity>
               </View>
             ))}
           </View>
         </View>
       )}

      {/* Botão para Adicionar Tamanho Personalizado */}
      <TouchableOpacity
        onPress={() => setShowCustomSizeModal(true)}
        className="flex-row items-center justify-center bg-purple-50 border border-purple-200 rounded-lg py-3"
      >
        <Ionicons name="add-circle-outline" size={20} color="#7C3AED" />
        <Text className="text-purple-700 font-medium ml-2">
          Adicionar Tamanho Personalizado
        </Text>
      </TouchableOpacity>

             {/* Modal para Adicionar Tamanho Personalizado */}
       <Modal
         visible={showCustomSizeModal}
         transparent
         animationType="slide"
         onRequestClose={resetCustomSizeForm}
       >
         <View className="flex-1 bg-black bg-opacity-50 justify-center items-center p-4">
           <ScrollView className="w-full max-w-md" showsVerticalScrollIndicator={false}>
             <View className="bg-white rounded-lg p-6">
               <Text className="text-lg font-semibold text-gray-900 mb-4">
                 Adicionar Tamanho Personalizado
               </Text>
               
               <Text className="text-sm text-gray-600 mb-4">
                 Preencha as informações do novo tamanho para que os clientes possam entender as medidas exatas.
               </Text>

               {/* Nome do Tamanho */}
               <View className="mb-4">
                 <Text className="text-sm font-medium text-gray-700 mb-2">
                   Nome do Tamanho *
                 </Text>
                 <TextInput
                   className="border border-gray-300 rounded-lg px-3 py-3 text-gray-900"
                   value={customSizeData.name}
                   onChangeText={(text) => setCustomSizeData(prev => ({ ...prev, name: text }))}
                   placeholder="Ex: 2G, ÚNICO, ESPECIAL"
                   autoFocus
                   maxLength={10}
                 />
               </View>

               {/* Medidas Obrigatórias */}
               <View className="mb-4">
                 <Text className="text-sm font-medium text-gray-700 mb-3">
                   Medidas Obrigatórias *
                 </Text>
                 
                 <View className="space-y-3">
                   <View>
                     <Text className="text-xs text-gray-600 mb-1">Busto (cm)</Text>
                     <TextInput
                       className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900"
                       value={customSizeData.bust}
                       onChangeText={(text) => setCustomSizeData(prev => ({ ...prev, bust: text }))}
                       placeholder="Ex: 95-99"
                       keyboardType="numeric"
                     />
                   </View>
                   
                   <View>
                     <Text className="text-xs text-gray-600 mb-1">Cintura (cm)</Text>
                     <TextInput
                       className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900"
                       value={customSizeData.waist}
                       onChangeText={(text) => setCustomSizeData(prev => ({ ...prev, waist: text }))}
                       placeholder="Ex: 78-82"
                       keyboardType="numeric"
                     />
                   </View>
                   
                   <View>
                     <Text className="text-xs text-gray-600 mb-1">Quadril (cm)</Text>
                     <TextInput
                       className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900"
                       value={customSizeData.hips}
                       onChangeText={(text) => setCustomSizeData(prev => ({ ...prev, hips: text }))}
                       placeholder="Ex: 100-104"
                       keyboardType="numeric"
                     />
                   </View>
                 </View>
               </View>

               {/* Medidas Opcionais */}
               <View className="mb-4">
                 <Text className="text-sm font-medium text-gray-700 mb-3">
                   Medidas Opcionais
                 </Text>
                 
                 <View className="space-y-3">
                   <View>
                     <Text className="text-xs text-gray-600 mb-1">Comprimento (cm)</Text>
                     <TextInput
                       className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900"
                       value={customSizeData.length}
                       onChangeText={(text) => setCustomSizeData(prev => ({ ...prev, length: text }))}
                       placeholder="Ex: 70-75"
                       keyboardType="numeric"
                     />
                   </View>
                   
                   <View>
                     <Text className="text-xs text-gray-600 mb-1">Descrição</Text>
                     <TextInput
                       className="border border-gray-300 rounded-lg px-3 py-2 text-gray-900"
                       value={customSizeData.description}
                       onChangeText={(text) => setCustomSizeData(prev => ({ ...prev, description: text }))}
                       placeholder="Ex: Tamanho plus size especial"
                       multiline
                       numberOfLines={2}
                     />
                   </View>
                 </View>
               </View>

               {/* Dicas */}
               <View className="bg-blue-50 p-3 rounded-lg mb-4">
                 <Text className="text-xs text-blue-800 font-medium mb-1">
                   💡 Dicas para medidas:
                 </Text>
                 <Text className="text-xs text-blue-700 leading-3">
                   • Use intervalos (ex: 95-99 cm){'\n'}
                   • Mantenha consistência com a tabela padrão{'\n'}
                   • Inclua descrição clara para o cliente
                 </Text>
               </View>

               <View className="flex-row space-x-3">
                 <TouchableOpacity
                   onPress={resetCustomSizeForm}
                   className="flex-1 bg-gray-200 py-3 rounded-lg items-center"
                 >
                   <Text className="text-gray-700 font-medium">Cancelar</Text>
                 </TouchableOpacity>
                 
                 <TouchableOpacity
                   onPress={handleAddCustomSize}
                   className="flex-1 bg-purple-600 py-3 rounded-lg items-center"
                 >
                   <Text className="text-white font-medium">Adicionar</Text>
                 </TouchableOpacity>
               </View>
             </View>
           </ScrollView>
         </View>
       </Modal>
    </View>
  );
}
