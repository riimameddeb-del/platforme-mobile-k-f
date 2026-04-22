import { Platform } from "react-native";

// Platform-specific storage implementation
let TokenStorage: any;

if (Platform.OS === "web") {
  TokenStorage = require("./storage.web").TokenStorage;
} else {
  TokenStorage = require("./storage.native").TokenStorage;
}

export { TokenStorage };