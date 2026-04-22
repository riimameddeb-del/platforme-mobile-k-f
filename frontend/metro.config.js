const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "..");

const config = getDefaultConfig(projectRoot);

// 1. Watch the monorepo root so Metro can resolve hoisted packages
config.watchFolders = [workspaceRoot];

// 2. Tell Metro where to look for node_modules (workspace root first, then project)
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];

// 3. Ensure web platform is included
config.resolver.platforms = ["ios", "android", "web"];

// 4. Support CSS files (required by NativeWind)
config.resolver.sourceExts = [
  ...config.resolver.sourceExts,
  "css",
  "mjs",
  "cjs",
];

module.exports = config;
