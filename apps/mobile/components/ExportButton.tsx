import { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, Platform } from 'react-native';
import { useProfile } from '../hooks/use-profile';
import { supabase } from '../lib/supabase';
import Constants from 'expo-constants';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Buffer } from 'buffer';

interface ExportButtonProps {
  period: '7d' | '30d' | '60d';
}

export const ExportButton = ({ period }: ExportButtonProps) => {
  const [isExporting, setIsExporting] = useState(false);
  const { profile } = useProfile();

  const handleExport = async (format: 'csv' | 'excel' | 'pdf') => {
    if (!profile?.id) {
      Alert.alert('Erro', 'Usuário não autenticado');
      return;
    }

    setIsExporting(true);
    try {
      // Obter token de acesso
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session?.access_token) {
        throw new Error('Sessão inválida');
      }

      const supabaseUrl = Constants.expoConfig?.extra?.supabaseUrl;
      const supabaseAnonKey = Constants.expoConfig?.extra?.supabaseAnonKey;

      const response = await fetch(`${supabaseUrl}/functions/v1/analytics-export`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`,
          'apikey': supabaseAnonKey!,
        },
        body: JSON.stringify({ 
          format, 
          period, 
          sellerId: profile.id
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erro ao exportar dados');
      }
      
      // Converter resposta para base64
      const arrayBuffer = await response.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);
      const base64 = Buffer.from(uint8Array).toString('base64');
      
      // Criar arquivo temporário
      const fileName = `analytics-${period}.${format}`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      
      await FileSystem.writeAsStringAsync(fileUri, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      // Compartilhar arquivo
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: response.headers.get('content-type') || 'application/octet-stream',
          dialogTitle: `Exportar ${fileName}`,
        });
      } else {
        Alert.alert('Sucesso', `Arquivo salvo em: ${fileUri}`);
      }
      
    } catch (error) {
      console.error('Erro ao exportar:', error);
      Alert.alert('Erro', 'Falha ao exportar dados. Tente novamente.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <View className="flex-row space-x-2">
      <TouchableOpacity 
        onPress={() => handleExport('csv')}
        disabled={isExporting}
        className={`px-4 py-2 rounded-lg ${isExporting ? 'bg-gray-300' : 'bg-blue-500'}`}
      >
        <Text className={`text-center text-sm font-medium ${isExporting ? 'text-gray-600' : 'text-white'}`}>
          {isExporting ? 'Exportando...' : 'CSV'}
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        onPress={() => handleExport('excel')}
        disabled={isExporting}
        className={`px-4 py-2 rounded-lg ${isExporting ? 'bg-gray-300' : 'bg-green-500'}`}
      >
        <Text className={`text-center text-sm font-medium ${isExporting ? 'text-gray-600' : 'text-white'}`}>
          {isExporting ? 'Exportando...' : 'Excel'}
        </Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        onPress={() => handleExport('pdf')}
        disabled={isExporting}
        className={`px-4 py-2 rounded-lg ${isExporting ? 'bg-gray-300' : 'bg-red-500'}`}
      >
        <Text className={`text-center text-sm font-medium ${isExporting ? 'text-gray-600' : 'text-white'}`}>
          {isExporting ? 'Exportando...' : 'PDF'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};
