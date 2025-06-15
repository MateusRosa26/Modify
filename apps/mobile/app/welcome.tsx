import { View, Text, ScrollView, SafeAreaView } from 'react-native';
import { Button } from '@modify/ui';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function WelcomePage() {
  const router = useRouter();

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <StatusBar style="dark" />
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="flex-1 px-6 py-8">
          {/* Logo/Header */}
          <View className="items-center mb-12 mt-8">
            <Text className="text-4xl font-bold text-primary-600 mb-2">Modify</Text>
            <Text className="text-lg text-gray-600 text-center">
              Conectando designers e clientes para criações únicas
            </Text>
          </View>

          {/* Hero Illustration Placeholder */}
          <View className="bg-primary-100 rounded-2xl h-64 mb-12 items-center justify-center">
            <Text className="text-primary-600 font-medium">Hero Illustration</Text>
          </View>

          {/* Features */}
          <View className="space-y-6 mb-12">
            <View className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <Text className="text-xl font-semibold text-gray-900 mb-2">
                Designers Únicos
              </Text>
              <Text className="text-gray-600">
                Conecte-se com designers talentosos e crie peças exclusivas para você
              </Text>
            </View>

            <View className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <Text className="text-xl font-semibold text-gray-900 mb-2">
                Sustentável
              </Text>
              <Text className="text-gray-600">
                Promovemos moda consciente através do upcycling e materiais sustentáveis
              </Text>
            </View>

            <View className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
              <Text className="text-xl font-semibold text-gray-900 mb-2">
                Personalizado
              </Text>
              <Text className="text-gray-600">
                Cada peça é única e feita especialmente para você
              </Text>
            </View>
          </View>

          {/* CTAs */}
          <View className="space-y-4">
            <Button
              variant="primary"
              size="lg"
              onPress={() => router.push('/signup')}
              className="w-full"
            >
              Começar Agora
            </Button>

            <Button
              variant="outline"
              size="lg"
              onPress={() => router.push('/login')}
              className="w-full border-primary-500 text-primary-600"
            >
              Já tenho conta
            </Button>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
} 