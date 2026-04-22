import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert } from "react-native";
import { getApi } from "../lib/api";
import { useI18n } from "../hooks/useI18n";

interface DonationFormProps {
  creatorId: string;
  currency: string;
  onSuccess?: () => void;
}

export default function DonationForm({
  creatorId,
  currency,
  onSuccess,
}: DonationFormProps) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  const handleDonate = async () => {
    if (!amount || parseFloat(amount) < 1 || parseFloat(amount) > 1000) {
      Alert.alert(t("common.error"), "Amount must be between 1 and 1000");
      return;
    }

    setLoading(true);
    try {
      const api = getApi();
      const response = await api.post("/donations/intent", {
        creatorId,
        amount: parseFloat(amount),
        currency,
      });

      // In a real app, you would pass this to Stripe payment sheet
      console.log("Payment intent created:", response.data.clientSecret);
      Alert.alert(t("common.success"), t("donation.donationSuccess"));
      setAmount("");
      onSuccess?.();
    } catch (error: any) {
      Alert.alert(t("common.error"), error.response?.data?.error?.message || "Donation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="bg-gray-50 rounded-lg p-4">
      <Text className="text-lg font-semibold mb-4">{t("donation.donate")}</Text>

      <View className="flex-row gap-2 mb-4">
        <TextInput
          className="flex-1 border border-gray-300 rounded-lg px-4 py-3"
          placeholder={t("donation.amount")}
          value={amount}
          onChangeText={setAmount}
          keyboardType="decimal-pad"
          editable={!loading}
        />
        <View className="border border-gray-300 rounded-lg px-4 py-3 justify-center">
          <Text className="font-semibold">{currency}</Text>
        </View>
      </View>

      <TouchableOpacity
        className="bg-black rounded-lg py-3"
        onPress={handleDonate}
        disabled={loading}
      >
        <Text className="text-white text-center font-semibold">
          {loading ? t("common.loading") : t("donation.donate")}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
