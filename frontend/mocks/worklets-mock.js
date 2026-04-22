// Mock for react-native-worklets-core and react-native-worklets
// These packages require native code not available in Expo Go
module.exports = {
  useSharedValue: (val) => ({ value: val }),
  useAnimatedStyle: (fn) => ({}),
  runOnJS: (fn) => fn,
  runOnUI: (fn) => fn,
  makeMutable: (val) => ({ value: val }),
  makeShareable: (val) => val,
  WorkletsModule: {},
};
