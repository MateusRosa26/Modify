import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Image,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeLayout } from "../../../components/SafeLayout";
import { useSellerStoreSections } from "../../../hooks/use-seller-store-sections";

export default function StoreSectionsScreen() {
  const router = useRouter();
  const {
    sections,
    isLoading,
    error,
    createSection,
    updateSection,
    deleteSection,
    isCreating,
    isDeleting,
  } = useSellerStoreSections();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newSectionName, setNewSectionName] = useState("");
  const [newSectionDescription, setNewSectionDescription] = useState("");

  const handleCreateSection = async () => {
    if (!newSectionName.trim()) {
      Alert.alert("Erro", "O nome da seção é obrigatório");
      return;
    }

    try {
      await createSection({
        name: newSectionName.trim(),
        description: newSectionDescription.trim() || undefined,
        section_type: "MANUAL",
      });

      setNewSectionName("");
      setNewSectionDescription("");
      setShowCreateForm(false);
      Alert.alert("Sucesso", "Seção criada com sucesso!");
    } catch (error: any) {
      Alert.alert("Erro", error.message || "Erro ao criar seção");
    }
  };

  const handleDeleteSection = (sectionId: string, sectionName: string) => {
    Alert.alert(
      "Confirmar exclusão",
      `Tem certeza que deseja excluir a seção "${sectionName}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteSection(sectionId);
              Alert.alert("Sucesso", "Seção excluída com sucesso!");
            } catch (error: any) {
              Alert.alert("Erro", error.message || "Erro ao excluir seção");
            }
          },
        },
      ]
    );
  };

  const getSectionTypeLabel = (type: string) => {
    switch (type) {
      case "AUTO":
        return "Automática";
      case "MANUAL":
        return "Manual";
      case "FILTER":
        return "Com Filtro";
      default:
        return type;
    }
  };

  const getSectionTypeColor = (type: string) => {
    switch (type) {
      case "AUTO":
        return "bg-blue-100 text-blue-700";
      case "MANUAL":
        return "bg-green-100 text-green-700";
      case "FILTER":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (isLoading) {
    return (
      <SafeLayout>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#FFA368" />
          <Text className="mt-4 text-text-secondary">Carregando seções...</Text>
        </View>
      </SafeLayout>
    );
  }

  if (error) {
    return (
      <SafeLayout>
        <View className="flex-1 items-center justify-center p-4">
          <Ionicons name="alert-circle-outline" size={48} color="#EF4444" />
          <Text className="text-lg font-semibold text-text-primary mt-4 text-center">
            Erro ao carregar seções
          </Text>
          <Text className="text-text-secondary mt-2 text-center">
            {error instanceof Error ? error.message : "Erro desconhecido"}
          </Text>
        </View>
      </SafeLayout>
    );
  }

  return (
    <SafeLayout>
      <ScrollView className="flex-1 bg-background">
        {/* Header */}
        <View className="bg-background-surface px-6 py-6 border-b border-neutral-200">
          <TouchableOpacity
            onPress={() => router.back()}
            className="mb-4"
          >
            <Image
              source={require("../../../assets/Icons/Icones Principais/Voltar.webp")}
              style={{ 
                width: 32, 
                height: 32,
                tintColor: '#1F2937'
              }}
              resizeMode="contain"
            />
          </TouchableOpacity>

          <Text className="text-3xl font-bold text-text-primary">
            Seções da Loja
          </Text>
          <Text className="text-text-secondary mt-2">
            Organize seus produtos em seções personalizadas
          </Text>
        </View>

        {/* Conteúdo */}
        <View className="px-6 py-6">
          {/* Botão Criar Nova Seção */}
          {!showCreateForm && (
            <TouchableOpacity
              onPress={() => setShowCreateForm(true)}
              className="bg-brand-400 rounded-xl p-4 mb-6 flex-row items-center justify-center"
            >
              <Ionicons name="add-circle-outline" size={24} color="white" />
              <Text className="text-white font-semibold text-lg ml-2">
                Nova Seção
              </Text>
            </TouchableOpacity>
          )}

          {/* Formulário de Criação */}
          {showCreateForm && (
            <View className="bg-background-surface rounded-xl p-4 mb-6 border border-neutral-200">
              <Text className="text-lg font-semibold text-text-primary mb-4">
                Criar Nova Seção
              </Text>

              <TextInput
                placeholder="Nome da seção (ex: Promoções, Novidades)"
                value={newSectionName}
                onChangeText={setNewSectionName}
                className="bg-white p-4 rounded-xl border border-neutral-200 text-text-primary mb-3"
                placeholderTextColor="#737373"
              />

              <TextInput
                placeholder="Descrição (opcional)"
                value={newSectionDescription}
                onChangeText={setNewSectionDescription}
                className="bg-white p-4 rounded-xl border border-neutral-200 text-text-primary mb-4"
                placeholderTextColor="#737373"
                multiline
                numberOfLines={3}
              />

              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => {
                    setShowCreateForm(false);
                    setNewSectionName("");
                    setNewSectionDescription("");
                  }}
                  className="flex-1 bg-neutral-100 rounded-xl p-3 items-center"
                >
                  <Text className="text-text-secondary font-semibold">
                    Cancelar
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleCreateSection}
                  disabled={isCreating}
                  className={`flex-1 rounded-xl p-3 items-center ${
                    isCreating ? "bg-neutral-400" : "bg-brand-400"
                  }`}
                >
                  {isCreating ? (
                    <ActivityIndicator size="small" color="white" />
                  ) : (
                    <Text className="text-white font-semibold">Criar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Lista de Seções */}
          <Text className="text-lg font-semibold text-text-primary mb-4">
            Suas Seções ({sections.length})
          </Text>

          {sections.length === 0 ? (
            <View className="bg-background-surface rounded-xl p-8 items-center border border-neutral-200">
              <Ionicons name="grid-outline" size={48} color="#9CA3AF" />
              <Text className="text-text-secondary mt-4 text-center">
                Você ainda não tem seções criadas.
              </Text>
              <Text className="text-text-secondary mt-2 text-center">
                Crie seções para organizar seus produtos na loja.
              </Text>
            </View>
          ) : (
            <View className="space-y-3">
              {sections.map((section) => (
                <View
                  key={section.id}
                  className="bg-background-surface rounded-xl p-4 border border-neutral-200"
                >
                  <View className="flex-row items-start justify-between mb-3">
                    <View className="flex-1">
                      <View className="flex-row items-center mb-2">
                        <Text className="text-lg font-semibold text-text-primary mr-2">
                          {section.name}
                        </Text>
                        <View
                          className={`px-2 py-1 rounded-full ${getSectionTypeColor(
                            section.section_type
                          )}`}
                        >
                          <Text className="text-xs font-medium">
                            {getSectionTypeLabel(section.section_type)}
                          </Text>
                        </View>
                      </View>
                      {section.description && (
                        <Text className="text-text-secondary text-sm mb-2">
                          {section.description}
                        </Text>
                      )}
                      <Text className="text-text-secondary text-xs">
                        {section.products_count || 0} produtos
                      </Text>
                    </View>

                    <View className="flex-row gap-2">
                      <TouchableOpacity
                        onPress={() => router.push(`/seller-dashboard/store-sections/${section.id}`)}
                        className="p-2"
                      >
                        <Ionicons name="eye-outline" size={20} color="#6B7280" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() =>
                          handleDeleteSection(section.id, section.name)
                        }
                        disabled={isDeleting}
                        className="p-2"
                      >
                        <Ionicons name="trash-outline" size={20} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  {!section.is_active && (
                    <View className="bg-amber-50 p-2 rounded-lg mt-2">
                      <Text className="text-amber-700 text-xs">
                        Esta seção está desativada
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeLayout>
  );
}

