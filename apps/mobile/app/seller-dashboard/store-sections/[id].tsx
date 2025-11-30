import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
  Image,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeLayout } from "../../../components/SafeLayout";
import { useSellerStoreSections } from "../../../hooks/use-seller-store-sections";
import { useSellerProducts } from "../../../hooks/products/seller-products";

export default function SectionDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    sections,
    updateSection,
    deleteSection,
    addProductToSection,
    removeProductFromSection,
    useSectionProducts,
    isUpdating,
    isDeleting,
  } = useSellerStoreSections();
  const { products } = useSellerProducts();

  const section = sections.find((s) => s.id === id);
  const { data: sectionProducts, isLoading: isLoadingProducts, refetch: refetchProducts } = useSectionProducts(id || "");

  const [showEditModal, setShowEditModal] = useState(false);
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  useEffect(() => {
    if (section) {
      setEditName(section.name);
      setEditDescription(section.description || "");
    }
  }, [section]);

  if (!section) {
    return (
      <SafeLayout>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#FFA368" />
          <Text className="mt-4 text-text-secondary">Carregando seção...</Text>
        </View>
      </SafeLayout>
    );
  }

  const handleUpdateSection = async () => {
    if (!editName.trim() && section.section_type !== "AUTO") {
      Alert.alert("Erro", "O nome da seção é obrigatório");
      return;
    }

    try {
      const updates: any = {
        description: editDescription.trim() || undefined,
      };

      // Só atualizar nome se não for AUTO
      if (section.section_type !== "AUTO") {
        updates.name = editName.trim();
      }

      await updateSection({
        sectionId: id!,
        updates,
      });
      setShowEditModal(false);
      Alert.alert("Sucesso", "Seção atualizada com sucesso!");
    } catch (error: any) {
      Alert.alert("Erro", error.message || "Erro ao atualizar seção");
    }
  };

  const handleAddProduct = async (productId: string) => {
    try {
      await addProductToSection({
        sectionId: id!,
        productId,
      });
      refetchProducts();
      setShowAddProductModal(false);
      Alert.alert("Sucesso", "Produto adicionado à seção!");
    } catch (error: any) {
      Alert.alert("Erro", error.message || "Erro ao adicionar produto");
    }
  };

  const handleRemoveProduct = (productId: string, productName: string) => {
    Alert.alert(
      "Remover produto",
      `Tem certeza que deseja remover "${productName}" desta seção?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Remover",
          style: "destructive",
          onPress: async () => {
            try {
              await removeProductFromSection({
                sectionId: id!,
                productId,
              });
              refetchProducts();
              Alert.alert("Sucesso", "Produto removido da seção!");
            } catch (error: any) {
              Alert.alert("Erro", error.message || "Erro ao remover produto");
            }
          },
        },
      ]
    );
  };

  // Filtrar produtos que ainda não estão na seção
  const availableProducts = products?.filter(
    (product) =>
      product.status === "ACTIVE" &&
      !sectionProducts?.some((sp) => sp.product_id === product.id)
  ) || [];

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

  return (
    <SafeLayout>
      <ScrollView className="flex-1 bg-background">
        {/* Header */}
        <View className="bg-background-surface px-6 py-6 border-b border-neutral-200">
          <TouchableOpacity onPress={() => router.back()} className="mb-4">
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
            {section.name}
          </Text>
          <Text className="text-text-secondary mt-2">
            {getSectionTypeLabel(section.section_type)}
          </Text>
        </View>

        {/* Conteúdo */}
        <View className="px-6 py-6">
          {/* Informações da Seção */}
          <View className="bg-background-surface rounded-xl p-4 mb-6 border border-neutral-200">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text-primary">
                Informações
              </Text>
              <TouchableOpacity
                onPress={() => setShowEditModal(true)}
                className="flex-row items-center"
              >
                <Ionicons name="create-outline" size={20} color="#6B7280" />
                <Text className="text-text-secondary ml-1">Editar</Text>
              </TouchableOpacity>
            </View>

            {section.description && (
              <Text className="text-text-secondary mb-3">
                {section.description}
              </Text>
            )}

            <Text className="text-text-secondary text-sm">
              {sectionProducts?.length || 0} produtos nesta seção
            </Text>
          </View>

          {/* Produtos da Seção */}
          <View className="mb-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-semibold text-text-primary">
                Produtos
              </Text>
              {section.section_type === "MANUAL" && (
                <TouchableOpacity
                  onPress={() => setShowAddProductModal(true)}
                  className="bg-brand-400 px-4 py-2 rounded-lg flex-row items-center"
                >
                  <Ionicons name="add" size={20} color="white" />
                  <Text className="text-white font-semibold ml-1">
                    Adicionar
                  </Text>
                </TouchableOpacity>
              )}
              {section.section_type === "AUTO" && (
                <View className="bg-blue-50 px-3 py-1 rounded-full">
                  <Text className="text-blue-700 text-xs font-medium">
                    Automática
                  </Text>
                </View>
              )}
            </View>

            {isLoadingProducts ? (
              <View className="items-center py-8">
                <ActivityIndicator size="large" color="#FFA368" />
              </View>
            ) : sectionProducts && sectionProducts.length > 0 ? (
              <View className="space-y-3">
                {sectionProducts.map((item) => {
                  const product = item.product;
                  if (!product) return null;

                  const productImage = product.images?.[0]?.image;

                  return (
                    <View
                      key={item.id}
                      className="bg-background-surface rounded-xl p-4 border border-neutral-200 flex-row items-center"
                    >
                      {productImage && (
                        <Image
                          source={{ uri: productImage }}
                          className="w-16 h-16 rounded-lg mr-4"
                        />
                      )}
                      <View className="flex-1">
                        <Text className="font-semibold text-text-primary">
                          {product.name}
                        </Text>
                        <Text className="text-text-secondary text-sm">
                          R$ {product.price.toFixed(2)}
                        </Text>
                      </View>
                      {section.section_type === "MANUAL" && (
                        <TouchableOpacity
                          onPress={() =>
                            handleRemoveProduct(product.id, product.name)
                          }
                          className="p-2"
                        >
                          <Ionicons name="trash-outline" size={20} color="#EF4444" />
                        </TouchableOpacity>
                      )}
                      {section.section_type === "AUTO" && (
                        <View className="p-2">
                          <Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" />
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            ) : (
              <View className="bg-background-surface rounded-xl p-8 items-center border border-neutral-200">
                <Ionicons name="cube-outline" size={48} color="#9CA3AF" />
                <Text className="text-text-secondary mt-4 text-center">
                  Nenhum produto nesta seção
                </Text>
                {section.section_type === "MANUAL" && (
                  <TouchableOpacity
                    onPress={() => setShowAddProductModal(true)}
                    className="bg-brand-400 px-6 py-3 rounded-lg mt-4"
                  >
                    <Text className="text-white font-semibold">
                      Adicionar Produtos
                    </Text>
                  </TouchableOpacity>
                )}
                {section.section_type === "AUTO" && (
                  <Text className="text-text-secondary text-sm mt-2 text-center">
                    Produtos são adicionados automaticamente baseados na categoria
                  </Text>
                )}
              </View>
            )}
          </View>

          {/* Botão Deletar */}
          <TouchableOpacity
            onPress={() =>
              Alert.alert(
                "Confirmar exclusão",
                `Tem certeza que deseja excluir a seção "${section.name}"?`,
                [
                  { text: "Cancelar", style: "cancel" },
                  {
                    text: "Excluir",
                    style: "destructive",
                    onPress: async () => {
                      try {
                        await deleteSection(id!);
                        router.back();
                        Alert.alert("Sucesso", "Seção excluída com sucesso!");
                      } catch (error: any) {
                        Alert.alert("Erro", error.message || "Erro ao excluir seção");
                      }
                    },
                  },
                ]
              )
            }
            disabled={isDeleting}
            className="bg-error-500 rounded-xl p-4 items-center"
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <>
                <Ionicons name="trash-outline" size={20} color="white" />
                <Text className="text-white font-semibold mt-1">
                  Excluir Seção
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal de Edição */}
      <Modal
        visible={showEditModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowEditModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-background-surface rounded-t-3xl p-6 max-h-[80%]">
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-2xl font-bold text-text-primary">
                Editar Seção
              </Text>
              <TouchableOpacity onPress={() => setShowEditModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="Nome da seção"
              value={editName}
              onChangeText={setEditName}
              editable={section.section_type !== "AUTO"}
              className={`p-4 rounded-xl border border-neutral-200 text-text-primary mb-3 ${
                section.section_type === "AUTO" ? "bg-neutral-100" : "bg-white"
              }`}
              placeholderTextColor="#737373"
            />
            {section.section_type === "AUTO" && (
              <Text className="text-text-secondary text-xs mb-3">
                O nome de seções automáticas não pode ser alterado
              </Text>
            )}

            <TextInput
              placeholder="Descrição (opcional)"
              value={editDescription}
              onChangeText={setEditDescription}
              className="bg-white p-4 rounded-xl border border-neutral-200 text-text-primary mb-6"
              placeholderTextColor="#737373"
              multiline
              numberOfLines={3}
            />

            <View className="flex-row gap-3">
              <TouchableOpacity
                onPress={() => setShowEditModal(false)}
                className="flex-1 bg-neutral-100 rounded-xl p-3 items-center"
              >
                <Text className="text-text-secondary font-semibold">
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleUpdateSection}
                disabled={isUpdating}
                className={`flex-1 rounded-xl p-3 items-center ${
                  isUpdating ? "bg-neutral-400" : "bg-brand-400"
                }`}
              >
                {isUpdating ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text className="text-white font-semibold">Salvar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Adicionar Produto */}
      <Modal
        visible={showAddProductModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddProductModal(false)}
      >
        <View className="flex-1 bg-black/50">
          <View className="flex-1 bg-background-surface rounded-t-3xl mt-20">
            <View className="px-6 py-4 border-b border-neutral-200 flex-row items-center justify-between">
              <Text className="text-2xl font-bold text-text-primary">
                Adicionar Produtos
              </Text>
              <TouchableOpacity onPress={() => setShowAddProductModal(false)}>
                <Ionicons name="close" size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            {availableProducts.length === 0 ? (
              <View className="flex-1 items-center justify-center p-6">
                <Ionicons name="checkmark-circle-outline" size={64} color="#9CA3AF" />
                <Text className="text-text-secondary mt-4 text-center">
                  Todos os produtos já estão nesta seção
                </Text>
              </View>
            ) : (
              <FlatList
                data={availableProducts}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => {
                  const productImage = item.images?.[0]?.image;

                  return (
                    <TouchableOpacity
                      onPress={() => handleAddProduct(item.id)}
                      className="bg-white border-b border-neutral-200 p-4 flex-row items-center"
                    >
                      {productImage && (
                        <Image
                          source={{ uri: productImage }}
                          className="w-16 h-16 rounded-lg mr-4"
                        />
                      )}
                      <View className="flex-1">
                        <Text className="font-semibold text-text-primary">
                          {item.name}
                        </Text>
                        <Text className="text-text-secondary text-sm">
                          R$ {item.price.toFixed(2)}
                        </Text>
                      </View>
                      <Ionicons name="add-circle-outline" size={24} color="#FFA368" />
                    </TouchableOpacity>
                  );
                }}
                contentContainerStyle={{ paddingBottom: 20 }}
              />
            )}
          </View>
        </View>
      </Modal>
    </SafeLayout>
  );
}

