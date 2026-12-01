import type { ExpoConfig } from 'expo/config';

const BUNDLE_ID = 'com.essenam97.mapriere';

const config: ExpoConfig = {
  name: 'Ma prière',
  slug: 'ma-priere',
  // Version affichée dans les stores. Les numéros de build sont gérés par EAS (appVersionSource: remote).
  version: '1.0.0',
  scheme: 'mapriere',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: BUNDLE_ID,
    // Je ne cible que l'iPhone pour la V1 : pas de captures iPad à fournir.
    supportsTablet: false,
    config: { usesNonExemptEncryption: false },
    privacyManifests: {
      NSPrivacyTracking: false,
      NSPrivacyTrackingDomains: [],
      NSPrivacyCollectedDataTypes: [],
      NSPrivacyAccessedAPITypes: [
        {
          // AsyncStorage et les modules Expo lisent les préférences de l'app.
          NSPrivacyAccessedAPIType: 'NSPrivacyAccessedAPICategoryUserDefaults',
          NSPrivacyAccessedAPITypeReasons: ['CA92.1'],
        },
      ],
    },
  },
  android: {
    package: BUNDLE_ID,
    adaptiveIcon: {
      backgroundColor: '#3D6657',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
    // Je n'ai besoin d'aucune autre permission que celles des modules (notifications, tâche de fond).
    blockedPermissions: [
      'android.permission.SCHEDULE_EXACT_ALARM',
      'android.permission.USE_EXACT_ALARM',
      'android.permission.RECORD_AUDIO',
    ],
  },
  web: { favicon: './assets/favicon.png' },
  plugins: [
    'expo-router',
    'expo-background-task',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 180,
        resizeMode: 'contain',
        backgroundColor: '#F7F5F0',
        dark: { image: './assets/splash-icon-dark.png', backgroundColor: '#141715' },
      },
    ],
    '@react-native-community/datetimepicker',
    ['expo-notifications', { icon: './assets/notification-icon.png', color: '#3D6657' }],
  ],
};

export default config;
