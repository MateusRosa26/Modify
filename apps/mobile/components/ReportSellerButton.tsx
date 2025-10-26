import React, { useState } from 'react';
import { TouchableOpacity, Text, Modal, View, Alert, TextInput, ScrollView } from 'react-native';
import { useAuthSupabase } from '../hooks/use-auth-supabase';
import { useReportSeller } from '../hooks/use-report-seller';

interface ReportSellerButtonProps {
  sellerId: string;
  sellerName: string;
}

const reportReasons = [
  { id: 'inappropriate_content', label: 'Conteúdo impróprio' },
  { id: 'fake_products', label: 'Produtos falsos ou enganosos' },
  { id: 'copyright_infringement', label: 'Violação de direitos autorais' },
  { id: 'harassment', label: 'Assédio ou bullying' },
  { id: 'scam', label: 'Golpe ou fraude' },
  { id: 'other', label: 'Outro motivo' },
];

export const ReportSellerButton: React.FC<ReportSellerButtonProps> = ({
  sellerId,
  sellerName,
}) => {
  const { user } = useAuthSupabase();
  const { submitReport, isSubmitting } = useReportSeller();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string>('');
  const [comments, setComments] = useState('');

  const handlePress = () => {
    console.log('🔍 Botão pressionado! User:', user ? 'logado' : 'não logado');
    
    // Verificar se o usuário está logado
    if (!user) {
      console.log('❌ Usuário não logado - não fazendo nada');
      return;
    }
    
    console.log('✅ Usuário logado - abrindo modal');
    // Usuário logado - mostrar modal de confirmação
    setIsModalVisible(true);
  };

  const handleSubmitReport = async () => {
    if (!selectedReason) {
      Alert.alert('Erro', 'Por favor, selecione um motivo para a denúncia.');
      return;
    }

    try {
      await submitReport({
        sellerId,
        sellerName,
        reason: selectedReason,
        comments,
      });

      Alert.alert(
        'Denúncia Enviada',
        'Sua denúncia foi enviada com sucesso. Nossa equipe irá analisar o caso.',
        [
          {
            text: 'OK',
            onPress: () => {
              setIsModalVisible(false);
              setSelectedReason('');
              setComments('');
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível enviar a denúncia. Tente novamente.');
    }
  };

  const handleCancelReport = () => {
    setIsModalVisible(false);
    setSelectedReason('');
    setComments('');
  };

  return (
    <>
      <TouchableOpacity
        onPress={handlePress}
        className="w-8 h-8 bg-red-100 rounded-full items-center justify-center border border-red-300"
        style={{
          opacity: 0.7, // Discreto
          zIndex: 1000, // Garantir que está no topo
        }}
        activeOpacity={0.6}
      >
        <Text className="text-red-600 font-bold text-xl">!</Text>
      </TouchableOpacity>

      {/* Modal de Denúncia */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={handleCancelReport}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-2xl p-6" style={{ maxHeight: '80%' }}>
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-xl font-bold text-text-primary">Denunciar Loja</Text>
              <TouchableOpacity onPress={handleCancelReport}>
                <Text className="text-gray-500 text-lg">✕</Text>
              </TouchableOpacity>
            </View>

            <Text className="text-text-secondary mb-4">
              Por favor, selecione o motivo da denúncia para a loja "{sellerName}":
            </Text>

            <ScrollView className="max-h-60">
              {reportReasons.map((reason) => (
                <TouchableOpacity
                  key={reason.id}
                  className={`flex-row items-center p-3 mb-2 rounded-lg border ${
                    selectedReason === reason.id ? 'border-red-500 bg-red-50' : 'border-gray-300'
                  }`}
                  onPress={() => setSelectedReason(reason.id)}
                >
                  <View
                    className={`w-4 h-4 rounded-full border-2 mr-3 ${
                      selectedReason === reason.id ? 'bg-red-500 border-red-500' : 'border-gray-400'
                    }`}
                  >
                    {selectedReason === reason.id && (
                      <View className="w-2 h-2 bg-white rounded-full m-0.5" />
                    )}
                  </View>
                  <Text className="text-base text-text-primary">{reason.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text className="text-text-secondary mt-4 mb-2">Comentários (opcional):</Text>
            <TextInput
              className="border border-gray-300 rounded-lg p-3 h-24 text-base"
              placeholder="Descreva o problema em detalhes..."
              multiline
              value={comments}
              onChangeText={setComments}
            />

            <TouchableOpacity
              onPress={handleSubmitReport}
              disabled={isSubmitting}
              className={`mt-6 py-4 rounded-lg flex-row items-center justify-center ${
                isSubmitting ? 'bg-gray-400' : 'bg-red-600'
              }`}
            >
              {isSubmitting ? (
                <Text className="text-white font-bold text-lg">Enviando...</Text>
              ) : (
                <Text className="text-white font-bold text-lg">Enviar Denúncia</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};
