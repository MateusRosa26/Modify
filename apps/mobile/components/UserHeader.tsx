import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { User } from '../mock/types/user';
import { ProfileEditModal } from './ProfileEditModal';
import { UserAvatar } from './UserAvatar';

interface UserHeaderProps {
  user: User;
  showEditButton?: boolean;
  showNotifications?: boolean;
  notificationCount?: number;
}

export const UserHeader: React.FC<UserHeaderProps> = ({
  user,
  showEditButton = true,
  showNotifications = true,
  notificationCount = 0,
}) => {
  const router = useRouter();
  const [showEditModal, setShowEditModal] = useState(false);

  const handleEditProfile = () => {
    setShowEditModal(true);
  };

  const handleNotifications = () => {
    router.push('/notifications');
  };

  return (
    <SafeAreaView 
      className="bg-background-surface px-5 border-b border-neutral-100"
      edges={['left', 'right', 'bottom']}
    >
      {/* Header com notificações */}
      <View className="flex-row items-center justify-between mb-6 pt-4">
        <Text className="text-2xl font-bold text-text-primary">Meu Perfil</Text>
        {showNotifications && (
          <TouchableOpacity 
            onPress={handleNotifications}
            className="relative"
          >
            <Ionicons name="notifications-outline" size={24} color="currentColor" />
            {notificationCount > 0 && (
              <View className="absolute -top-2 -right-2 bg-red-500 rounded-full w-5 h-5 items-center justify-center">
                <Text className="text-white text-xs font-bold">
                  {notificationCount > 9 ? '9+' : notificationCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Avatar e informações principais */}
      <View className="items-center mb-6">
        <View className="relative">
          <UserAvatar
            name={user.name}
            avatarUrl={user.avatar}
            size="large"
          />
          {user.verified && (
            <View className="absolute -bottom-1 -right-1 bg-green-500 rounded-full w-8 h-8 items-center justify-center">
              <Ionicons name="checkmark" size={16} color="white" />
            </View>
          )}
        </View>
        
        <Text className="text-xl font-bold text-text-primary mt-4">{user.name}</Text>
        <Text className="text-text-secondary text-base">{user.email}</Text>
        
        {showEditButton && (
          <TouchableOpacity
            onPress={handleEditProfile}
            className="mt-4 bg-primary-light px-6 py-3 rounded-full flex-row items-center"
          >
            <Ionicons name="create-outline" size={16} color="white" />
            <Text className="text-white font-medium ml-2">Editar Perfil</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Stats */}
      <View className="flex-row justify-around bg-neutral-50 rounded-xl p-4">
        <View className="items-center">
          <Text className="text-xl font-bold text-black">{user.stats.totalOrders}</Text>
          <Text className="text-text-secondary text-sm">Pedidos</Text>
        </View>
        <View className="items-center">
          <Text className="text-xl font-bold text-black">{user.stats.wishlistItems}</Text>
          <Text className="text-text-secondary text-sm">Favoritos</Text>
        </View>
        <View className="items-center">
          <Text className="text-xl font-bold text-black">{user.stats.loyaltyPoints}</Text>
          <Text className="text-text-secondary text-sm">Pontos</Text>
        </View>
      </View>

      {/* Profile Edit Modal */}
      <ProfileEditModal
        visible={showEditModal}
        onClose={() => setShowEditModal(false)}
        user={user}
             />
     </SafeAreaView>
   );
}; 