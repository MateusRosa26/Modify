import React from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  SafeAreaView,
  Switch 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../../hooks/use-auth';

const SettingItem = ({ 
  icon, 
  title, 
  subtitle, 
  onPress, 
  rightComponent,
  showChevron = true 
}: {
  icon: string;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  rightComponent?: React.ReactNode;
  showChevron?: boolean;
}) => (
  <TouchableOpacity 
    className="bg-white rounded-xl p-4 mb-3 shadow-sm border border-gray-100"
    onPress={onPress}
    activeOpacity={0.7}
    disabled={!onPress}
  >
    <View className="flex-row items-center">
      <View className="w-10 h-10 bg-primary/10 rounded-lg items-center justify-center mr-4">
        <Ionicons name={icon as any} size={20} color="#E6A57E" />
      </View>
      
      <View className="flex-1">
        <Text className="font-medium text-text">{title}</Text>
        {subtitle && (
          <Text className="text-sm text-text-secondary mt-1">{subtitle}</Text>
        )}
      </View>
      
      {rightComponent && (
        <View className="mr-2">
          {rightComponent}
        </View>
      )}
      
      {showChevron && (
        <Ionicons name="chevron-forward" size={20} color="#6B7280" />
      )}
    </View>
  </TouchableOpacity>
);

const SettingSection = ({ title, children }: { 
  title: string; 
  children: React.ReactNode 
}) => (
  <View className="mb-6">
    <Text className="text-lg font-semibold text-text mb-3 px-4">{title}</Text>
    <View className="px-4">
      {children}
    </View>
  </View>
);

export default function SellerSettings() {
  const router = useRouter();
  const { user, logout } = useAuth();
  
  const [notifications, setNotifications] = React.useState(true);
  const [emailMarketing, setEmailMarketing] = React.useState(false);
  const [autoReply, setAutoReply] = React.useState(true);

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-4 pt-4 pb-6">
          <Text className="text-2xl font-bold text-text mb-1">Configurações</Text>
          <Text className="text-text-secondary">Gerencie seu perfil e preferências</Text>
        </View>

        {/* Profile Section */}
        <SettingSection title="Perfil">
          <SettingItem
            icon="person-outline"
            title="Informações Pessoais"
            subtitle="Nome, email, telefone"
            onPress={() => router.push('/seller-dashboard/settings/profile')}
          />
          
          <SettingItem
            icon="business-outline"
            title="Perfil do Negócio"
            subtitle="Especialidades, bio, portfólio"
            onPress={() => router.push('/seller-dashboard/settings/business')}
          />
          
          <SettingItem
            icon="card-outline"
            title="Informações Bancárias"
            subtitle="Conta para recebimento"
            onPress={() => router.push('/seller-dashboard/settings/banking')}
          />
        </SettingSection>

        {/* Business Section */}
        <SettingSection title="Negócio">
          <SettingItem
            icon="storefront-outline"
            title="Loja Pública"
            subtitle="Visualizar como os clientes veem"
            onPress={() => router.push('/seller/current-seller-id')}
          />
          
          <SettingItem
            icon="pricetag-outline"
            title="Preços e Comissões"
            subtitle="Configurar markup e taxas"
            onPress={() => router.push('/seller-dashboard/settings/pricing')}
          />
          
          <SettingItem
            icon="time-outline"
            title="Horário de Atendimento"
            subtitle="Seg-Sex: 9h-18h"
            onPress={() => router.push('/seller-dashboard/settings/hours')}
          />
        </SettingSection>

        {/* Notifications Section */}
        <SettingSection title="Notificações">
          <SettingItem
            icon="notifications-outline"
            title="Notificações Push"
            subtitle="Novos pedidos e mensagens"
            rightComponent={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: '#F3F4F6', true: '#E6A57E' }}
                thumbColor={notifications ? '#FFFFFF' : '#9CA3AF'}
              />
            }
            showChevron={false}
          />
          
          <SettingItem
            icon="mail-outline"
            title="Email Marketing"
            subtitle="Promoções e novidades"
            rightComponent={
              <Switch
                value={emailMarketing}
                onValueChange={setEmailMarketing}
                trackColor={{ false: '#F3F4F6', true: '#E6A57E' }}
                thumbColor={emailMarketing ? '#FFFFFF' : '#9CA3AF'}
              />
            }
            showChevron={false}
          />
          
          <SettingItem
            icon="chatbubble-outline"
            title="Resposta Automática"
            subtitle="Mensagem padrão para clientes"
            rightComponent={
              <Switch
                value={autoReply}
                onValueChange={setAutoReply}
                trackColor={{ false: '#F3F4F6', true: '#E6A57E' }}
                thumbColor={autoReply ? '#FFFFFF' : '#9CA3AF'}
              />
            }
            showChevron={false}
          />
        </SettingSection>

        {/* Support Section */}
        <SettingSection title="Suporte">
          <SettingItem
            icon="help-circle-outline"
            title="Central de Ajuda"
            subtitle="FAQ e tutoriais"
            onPress={() => router.push('/faq')}
          />
          
          <SettingItem
            icon="headset-outline"
            title="Falar com Suporte"
            subtitle="Contato direto"
            onPress={() => router.push('/seller-dashboard/settings/support')}
          />
          
          <SettingItem
            icon="document-text-outline"
            title="Termos e Políticas"
            subtitle="Condições de uso"
            onPress={() => router.push('/seller-dashboard/settings/terms')}
          />
        </SettingSection>

        {/* Account Section */}
        <SettingSection title="Conta">
          <SettingItem
            icon="shield-checkmark-outline"
            title="Privacidade e Segurança"
            subtitle="Senha, verificação"
            onPress={() => router.push('/seller-dashboard/settings/security')}
          />
          
          <SettingItem
            icon="download-outline"
            title="Exportar Dados"
            subtitle="Relatórios e analytics"
            onPress={() => router.push('/seller-dashboard/settings/export')}
          />
          
          <TouchableOpacity 
            className="bg-red-50 rounded-xl p-4 mb-3 border border-red-200"
            onPress={handleLogout}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-red-100 rounded-lg items-center justify-center mr-4">
                <Ionicons name="log-out-outline" size={20} color="#DC2626" />
              </View>
              
              <View className="flex-1">
                <Text className="font-medium text-red-600">Sair da Conta</Text>
                <Text className="text-sm text-red-500 mt-1">Desconectar do dashboard</Text>
              </View>
            </View>
          </TouchableOpacity>
        </SettingSection>

        {/* App Info */}
        <View className="px-4 pb-8">
          <View className="bg-gray-50 rounded-xl p-4">
            <Text className="text-center text-text-secondary text-sm mb-2">
              Modify - Dashboard do Vendedor
            </Text>
            <Text className="text-center text-text-secondary text-xs">
              Versão 1.0.0 • Build 001
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
} 