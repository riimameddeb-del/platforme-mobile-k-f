/**
 * Patches react-native-css-interop/babel.js to remove the
 * "react-native-worklets/plugin" entry which is not installed
 * and causes Metro bundling to fail on web.
 */
const fs = require("fs");
const path = require("path");

const target = path.resolve(
  __dirname,
  "../node_modules/react-native-css-interop/babel.js"
);

if (!fs.existsSync(target)) {
  console.log("patch-css-interop: file not found, skipping.");
  process.exit(0);
}

const original = fs.readFileSync(target, "utf8");
const patched = original.replace(
  /\s*\/\/.*worklets.*\n\s*"react-native-worklets\/plugin",?/g,
  "\n      // react-native-worklets/plugin removed by patch"
);

if (original === patched) {
  console.log("patch-css-interop: already patched or pattern not found.");
} else {
  fs.writeFileSync(target, patched, "utf8");
  console.log("patch-css-interop: patched successfully.");
}
