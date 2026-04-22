import { useRef } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useI18n } from "../hooks/useI18n";

interface FilePickerProps {
  onFileSelected: (file: { uri: string; name: string; type: string }) => void;
  accept?: "image" | "document" | "all";
}

export default function FilePicker({
  onFileSelected,
  accept = "all",
}: FilePickerProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const { t } = useI18n();

  const handleImageChange = (e: any) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onFileSelected({
          uri: event.target?.result as string,
          name: file.name,
          type: file.type,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDocumentChange = (e: any) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        onFileSelected({
          uri: event.target?.result as string,
          name: file.name,
          type: file.type,
        });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <View className="gap-2">
      {(accept === "image" || accept === "all") && (
        <>
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            style={{ display: "none" }}
          />
          <TouchableOpacity
            className="bg-gray-200 rounded-lg py-3"
            onPress={() => imageInputRef.current?.click()}
          >
            <Text className="text-black text-center font-semibold">
              Pick Image
            </Text>
          </TouchableOpacity>
        </>
      )}

      {(accept === "document" || accept === "all") && (
        <>
          <input
            ref={documentInputRef}
            type="file"
            accept=".pdf,.zip"
            onChange={handleDocumentChange}
            style={{ display: "none" }}
          />
          <TouchableOpacity
            className="bg-gray-200 rounded-lg py-3"
            onPress={() => documentInputRef.current?.click()}
          >
            <Text className="text-black text-center font-semibold">
              Pick Document
            </Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}
