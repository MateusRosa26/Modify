import React from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView,
  Dimensions 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const { width: screenWidth } = Dimensions.get('window');

const storySlides = [
  {
    id: 1,
    title: 'Nossa História',
    subtitle: 'Como tudo começou',
    content: 'A Modify nasceu da paixão por moda sustentável e personalizada. Em 2023, um grupo de designers e desenvolvedores se uniu para criar uma plataforma que conectasse criadores talentosos com clientes que valorizam qualidade e exclusividade.',
    icon: 'heart-outline',
    color: '#7A8450'
  },
  {
    id: 2,
    title: 'Nossa Missão',
    subtitle: 'O que nos move',
    content: 'Democratizar a moda personalizada, oferecendo produtos únicos e sustentáveis. Queremos que cada pessoa possa expressar sua individualidade através de peças feitas especialmente para ela.',
    icon: 'star-outline',
    color: '#E6A57E'
  },
  {
    id: 3,
    title: 'Nossos Valores',
    subtitle: 'O que acreditamos',
    content: 'Sustentabilidade, qualidade, inovação e comunidade. Acreditamos que a moda pode ser ética, bonita e acessível. Cada produto é feito com materiais responsáveis e técnicas artesanais.',
    icon: 'leaf-outline',
    color: '#A3B18A'
  },
  {
    id: 4,
    title: 'Nossa Visão',
    subtitle: 'Para onde vamos',
    content: 'Ser a principal plataforma de moda personalizada do Brasil, conectando milhares de criadores com milhões de clientes que buscam produtos únicos e de qualidade.',
    icon: 'rocket-outline',
    color: '#6B7280'
  }
];

export default function Storytelling() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-background">
      {/* Header */}
      <View className="bg-white px-6 py-4 border-b border-gray-200">
        <View className="flex-row items-center">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="mr-4"
          >
            <Ionicons name="arrow-back" size={24} color="#7A8450" />
          </TouchableOpacity>
          <View className="flex-row items-center flex-1">
            <Ionicons name="book-outline" size={28} color="#7A8450" />
            <Text className="text-2xl font-bold text-gray-900 ml-3">
              Nossa História
            </Text>
          </View>
        </View>
        <Text className="text-gray-600 mt-2 ml-12">
          Conheça a Modify por dentro
        </Text>
      </View>

      {/* Storytelling Horizontal */}
      <ScrollView 
        horizontal 
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        className="flex-1"
        contentContainerStyle={{ paddingVertical: 20 }}
      >
        {storySlides.map((slide, index) => (
          <View 
            key={slide.id}
            style={{ width: screenWidth - 48 }}
            className="mx-6"
          >
            <View className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
              {/* Ícone e Título */}
              <View className="items-center mb-8">
                <View 
                  className="w-20 h-20 rounded-full items-center justify-center mb-4"
                  style={{ backgroundColor: `${slide.color}20` }}
                >
                  <Ionicons 
                    name={slide.icon} 
                    size={40} 
                    color={slide.color} 
                  />
                </View>
                <Text className="text-3xl font-bold text-gray-900 text-center mb-2">
                  {slide.title}
                </Text>
                <Text className="text-lg text-gray-600 text-center">
                  {slide.subtitle}
                </Text>
              </View>

              {/* Conteúdo */}
              <Text className="text-gray-700 text-lg leading-7 text-center">
                {slide.content}
              </Text>

              {/* Indicador de slide */}
              <View className="flex-row justify-center mt-8">
                {storySlides.map((_, i) => (
                  <View
                    key={i}
                    className={`w-3 h-3 rounded-full mx-1 ${
                      i === index ? 'bg-primary' : 'bg-gray-300'
                    }`}
                  />
                ))}
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Footer */}
      <View className="bg-white px-6 py-4 border-t border-gray-200">
        <Text className="text-center text-gray-500 text-sm">
          Deslize para conhecer mais sobre a Modify
        </Text>
      </View>
    </SafeAreaView>
  );
}

