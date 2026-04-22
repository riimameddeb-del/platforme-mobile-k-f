import { View, Text, TouchableOpacity, FlatList } from "react-native";
import { useI18n } from "../hooks/useI18n";

interface SubscriptionTierCardProps {
  id: string;
  name: string;
  price: number;
  currency: string;
  benefits: string[];
  onSubscribe: (tierId: string) => void;
  loading?: boolean;
}

export default function SubscriptionTierCard({
  id,
  name,
  price,
  currency,
  benefits,
  onSubscribe,
  loading = false,
}: SubscriptionTierCardProps) {
  const { t } = useI18n();

  return (
    <View className="bg-gray-50 rounded-lg p-4 mb-4">
      <Text className="text-xl font-semibold mb-2">{name}</Text>
      <Text className="text-2xl font-bold mb-4">
        {currency} {price.toFixed(2)}/{t("subscription.monthly")}
      </Text>

      <Text className="text-sm font-semibold mb-3">{t("subscription.benefits")}:</Text>
      <FlatList
        data={benefits}
        keyExtractor={(item, index) => index.toString()}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <Text className="text-gray-600 text-sm mb-2">• {item}</Text>
        )}
      />

      <TouchableOpacity
        className="bg-black rounded-lg py-3 mt-4"
        onPress={() => onSubscribe(id)}
        disabled={loading}
      >
        <Text className="text-white text-center font-semibold">
          {loading ? t("common.loading") : t("subscription.subscribe")}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
