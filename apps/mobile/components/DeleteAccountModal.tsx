import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useDeleteAccount } from "../hooks/use-delete-account";

interface DeleteAccountModalProps {
  visible: boolean;
  onClose: () => void;
  userType: "CLIENT" | "DESIGNER" | "SELLER";
}

export function DeleteAccountModal({ visible, onClose, userType }: DeleteAccountModalProps) {
  const [confirmationText, setConfirmationText] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);
  const { deleteAccount, isDeleting } = useDeleteAccount();

  const isSeller = userType === "DESIGNER" || userType === "SELLER";

  const handleDelete = async () => {
    if (!isConfirmed || confirmationText !== "DELETAR") {
      Alert.alert("Erro", "Por favor, digite 'DELETAR' para confirmar a exclusão.");
      return;
    }

    Alert.alert(
      "Confirmação Final",
      "Tem certeza absoluta? Esta ação não pode ser desfeita e todos os seus dados serão removidos permanentemente.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sim, deletar conta",
          style: "destructive",
          onPress: () => {
            deleteAccount({ confirmationText });
            onClose();
          },
        },
      ]
    );
  };

  const handleClose = () => {
    setConfirmationText("");
    setIsConfirmed(false);
    onClose();
  };

  const dataToBeDeleted = isSeller
    ? [
        "Dados pessoais e de perfil",
        "Endereços cadastrados",
        "Medidas corporais",
        "Lista de desejos",
        "Carrinho de compras",
        "Avaliações de produtos",
        "Pedidos realizados",
        "Perfil de vendedor",
        "Produtos criados",
        "Pedidos recebidos",
        "Dados de vendas e analytics",
      ]
    : [
        "Dados pessoais e de perfil",
        "Endereços cadastrados",
        "Medidas corporais",
        "Lista de desejos",
        "Carrinho de compras",
        "Avaliações de produtos",
        "Pedidos realizados",
      ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-background">
        {/* Header */}
        <View className="flex-row items-center justify-between p-4 border-b border-neutral-200">
          <TouchableOpacity onPress={handleClose} disabled={isDeleting}>
            <Ionicons name="close" size={24} color="#737373" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-text-primary">
            Deletar Conta
          </Text>
          <View className="w-6" />
        </View>

        <ScrollView className="flex-1 p-4">
          {/* Aviso importante */}
          <View className="bg-error-50 border border-error-200 rounded-lg p-4 mb-6">
            <View className="flex-row items-start">
              <Ionicons name="warning" size={24} color="#DC2626" />
              <View className="ml-3 flex-1">
                <Text className="text-error-800 font-semibold text-base mb-2">
                  ⚠️ Ação Irreversível
                </Text>
                <Text className="text-error-700 text-sm leading-5">
                  Esta ação não pode ser desfeita. Todos os seus dados serão removidos permanentemente do nosso sistema.
                </Text>
              </View>
            </View>
          </View>

          {/* O que será deletado */}
          <View className="mb-6">
            <Text className="text-text-primary font-semibold text-base mb-3">
              Os seguintes dados serão removidos:
            </Text>
            <View className="bg-neutral-50 rounded-lg p-4">
              {dataToBeDeleted.map((item, index) => (
                <View key={index} className="flex-row items-center mb-2">
                  <Ionicons name="trash-outline" size={16} color="#737373" />
                  <Text className="text-text-secondary text-sm ml-2">{item}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Aviso sobre pedidos em andamento */}
          {isSeller && (
            <View className="bg-warning-50 border border-warning-200 rounded-lg p-4 mb-6">
              <View className="flex-row items-start">
                <Ionicons name="information-circle" size={20} color="#D97706" />
                <View className="ml-3 flex-1">
                  <Text className="text-warning-800 font-semibold text-sm mb-1">
                    Pedidos em Andamento
                  </Text>
                  <Text className="text-warning-700 text-xs leading-4">
                    Se você tem pedidos em andamento, eles serão cancelados e os clientes serão notificados.
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Confirmação */}
          <View className="mb-6">
            <Text className="text-text-primary font-semibold text-base mb-3">
              Confirmação de Exclusão
            </Text>
            <Text className="text-text-secondary text-sm mb-4">
              Para confirmar a exclusão da sua conta, digite <Text className="font-bold text-error-600">DELETAR</Text> no campo abaixo:
            </Text>
            
            <TextInput
              value={confirmationText}
              onChangeText={(text) => {
                setConfirmationText(text);
                setIsConfirmed(text === "DELETAR");
              }}
              placeholder="Digite DELETAR para confirmar"
              className="border border-neutral-200 rounded-lg p-3 text-text-primary bg-background-surface"
              autoCapitalize="characters"
              autoCorrect={false}
              editable={!isDeleting}
            />
          </View>

          {/* Botões */}
          <View className="space-y-3">
            <TouchableOpacity
              onPress={handleDelete}
              disabled={!isConfirmed || isDeleting}
              className={`rounded-lg p-4 ${
                isConfirmed && !isDeleting
                  ? "bg-error-600"
                  : "bg-neutral-300"
              }`}
            >
              <View className="flex-row items-center justify-center">
                {isDeleting ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Ionicons name="trash" size={20} color="white" />
                )}
                <Text className="text-white font-semibold text-base ml-2">
                  {isDeleting ? "Deletando..." : "Deletar Conta Permanentemente"}
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleClose}
              disabled={isDeleting}
              className="border border-neutral-200 rounded-lg p-4"
            >
              <Text className="text-text-primary font-semibold text-base text-center">
                Cancelar
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}
