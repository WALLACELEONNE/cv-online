export default {
  expo: {
    name: "AgroCRM (Dev)",
    slug: "agrocrm-dev",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#2E7D32"
    },
    assetBundlePatterns: [
      "**/*"
    ],
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.agrocrm.app.dev"
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#2E7D32"
      },
      package: "com.agrocrm.app.dev"
    },
    plugins: [
      "expo-camera",
      "expo-location",
      "expo-media-library",
      "expo-secure-store"
    ]
  }
};