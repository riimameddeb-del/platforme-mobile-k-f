import { useState } from "react";
import { View, Text, TouchableOpacity, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as DocumentPicker from "expo-document-picker";
import { useI18n } from "../hooks/useI18n";

interface FilePickerProps {
  onFileSelected: (file: { uri: string; name: string; type: string }) => void;
  accept?: "image" | "document" | "all";
}

export default function FilePicker({
  onFileSelected,
  accept = "all",
}: FilePickerProps) {
  const [loading, setLoading] = useState(false);
  const { t } = useI18n();

  const pickImage = async () => {
    setLoading(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        onFileSelected({
          uri: asset.uri,
          name: asset.fileName || "image",
          type: asset.type || "image/jpeg",
        });
      }
    } catch (error) {
      Alert.alert(t("common.error"), "Failed to pick image");
    } finally {
      setLoading(false);
    }
  };

  const pickDocument = async () => {
    setLoading(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "application/zip"],
      });

      if (result.assets && result.assets[0]) {
        const asset = result.assets[0];
        onFileSelected({
          uri: asset.uri,
          name: asset.name,
          type: asset.mimeType || "application/octet-stream",
        });
      }
    } catch (error) {
      Alert.alert(t("common.error"), "Failed to pick document");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="gap-2">
      {(accept === "image" || accept === "all") && (
        <TouchableOpacity
          className="bg-gray-200 rounded-lg py-3"
          onPress={pickImage}
          disabled={loading}
        >
          <Text className="text-black text-center font-semibold">
            {loading ? t("common.loading") : "Pick Image"}
          </Text>
        </TouchableOpacity>
      )}

      {(accept === "document" || accept === "all") && (
        <TouchableOpacity
          className="bg-gray-200 rounded-lg py-3"
          onPress={pickDocument}
          disabled={loading}
        >
          <Text className="text-black text-center font-semibold">
            {loading ? t("common.loading") : "Pick Document"}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}
