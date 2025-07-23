import React from "react";
import { View, Text, FlatList, TouchableOpacity, Image } from "react-native";
import { useWishlist } from "../hooks/use-wishlist";
import { Ionicons } from "@expo/vector-icons";

export default function WishlistScreen() {
  const { items, removeItem } = useWishlist();

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#fff" }}>
      <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 16 }}>
        Wishlist
      </Text>
      {items.length === 0 ? (
        <Text>Sua lista de favoritos está vazia.</Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 16,
                borderBottomWidth: 1,
                borderColor: "#eee",
                paddingBottom: 8,
              }}
            >
              {item.image && (
                <Image
                  source={{ uri: item.image }}
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: 8,
                    marginRight: 12,
                  }}
                />
              )}
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: "bold", fontSize: 16 }}>
                  {item.name}
                </Text>
                <Text style={{ color: "#7A8450", fontWeight: "bold" }}>
                  R$ {item.price.toFixed(2)}
                </Text>
              </View>
              <TouchableOpacity onPress={() => removeItem(item.id)}>
                <Ionicons name="trash-outline" size={22} color="red" />
              </TouchableOpacity>
            </View>
          )}
        />
      )}
    </View>
  );
}
