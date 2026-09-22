import type { CapacitorConfig } from '@capacitor/cli';

// App nativa Android / iOS. Empaqueta el build web (dist/) dentro de la app:
// funciona 100% offline y los datos quedan guardados en el teléfono.
const config: CapacitorConfig = {
  appId: 'com.emilianost.marketinglab',
  appName: 'Marketing Lab',
  webDir: 'dist',
  backgroundColor: '#08080a',
  android: {
    backgroundColor: '#08080a',
    // Android 15+ dibuja la app bajo la barra de estado: Capacitor ajusta los márgenes.
    adjustMarginsForEdgeToEdge: 'auto',
  },
  ios: {
    backgroundColor: '#08080a',
    contentInset: 'never',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: false,
      backgroundColor: '#08080a',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#08080a',
    },
  },
};

export default config;
