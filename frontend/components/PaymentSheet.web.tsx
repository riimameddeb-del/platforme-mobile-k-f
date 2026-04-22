import { useState } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import { useI18n } from "../hooks/useI18n";

interface PaymentSheetProps {
  clientSecret: string;
  amount: number;
  currency: string;
  onSuccess?: () => void;
  onError?: (error: string) => void;
}

export default function PaymentSheet({
  clientSecret,
  amount,
  currency,
  onSuccess,
  onError,
}: PaymentSheetProps) {
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  const handlePayment = async () => {
    setLoading(true);
    try {
      // In a real implementation, you would use @stripe/stripe-js
      // and Stripe Elements to handle the payment
      console.log("Processing payment with client secret:", clientSecret);

      Alert.alert(t("common.success"), t("donation.donationSuccess"));
      onSuccess?.();
    } catch (error: any) {
      const errorMessage = error.message || "Payment failed";
      Alert.alert(t("common.error"), errorMessage);
      onError?.(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="bg-gray-50 rounded-lg p-4">
      <Text className="text-lg font-semibold mb-2">{t("donation.donate")}</Text>
      <Text className="text-gray-600 mb-4">
        {currency} {amount.toFixed(2)}
      </Text>

      <TouchableOpacity
        className="bg-black rounded-lg py-3"
        onPress={handlePayment}
        disabled={loading}
      >
        <Text className="text-white text-center font-semibold">
          {loading ? t("common.loading") : "Pay with Card"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
