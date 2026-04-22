import { useState, useEffect } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, FlatList } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { getApi } from "../../lib/api";
import { useI18n } from "../../hooks/useI18n";

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  type: string;
  available: boolean;
}

export default function CreatorShopScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useI18n();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const api = getApi();
        const response = await api.get(`/products?creatorSlug=${slug}`);
        setProducts(response.data.products || []);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    };

    if (slug) fetchProducts();
  }, [slug]);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="px-6 py-8">
        <Text className="text-3xl font-bold mb-8">{t("shop.shop")}</Text>

        {products.length === 0 ? (
          <Text className="text-gray-600 text-center py-8">
            No products available
          </Text>
        ) : (
          products.map((product) => (
            <View
              key={product.id}
              className="bg-gray-50 rounded-lg p-4 mb-4"
            >
              <Text className="text-lg font-semibold">{product.title}</Text>
              <Text className="text-gray-600 text-sm mt-1">
                {product.description}
              </Text>
              <View className="flex-row justify-between items-center mt-3">
                <Text className="text-xl font-bold">€{product.price.toFixed(2)}</Text>
                <Text className="text-xs bg-gray-200 px-2 py-1 rounded">
                  {product.type}
                </Text>
              </View>
              <TouchableOpacity
                className={`rounded-lg py-2 mt-3 ${
                  product.available ? "bg-black" : "bg-gray-400"
                }`}
                disabled={!product.available}
              >
                <Text className="text-white text-center font-semibold">
                  {product.available ? t("shop.buy") : "Out of Stock"}
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}
