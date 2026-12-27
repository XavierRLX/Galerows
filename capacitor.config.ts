import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.galerows.app',
  appName: 'Galerows',
  webDir: 'dist',
  backgroundColor: '#101014',
  android: {
    // LAN invite/resume/rekey credentials pass through the Capacitor bridge. Its debug
    // logger includes complete plugin arguments and WebView console payloads in logcat.
    // Disable bridge logging even for the isolated secureProbe APK; never log secrets.
    loggingBehavior: 'none',
    // This is enabled only while building the dedicated LAN diagnostic APK.
    // Capacitor's https://localhost origin otherwise blocks ws:// LAN sockets.
    allowMixedContent: process.env.VITE_LAN_POC_CLEARTEXT === '1',
    // The first store release has no monetization. Keep AdMob and RevenueCat
    // out of the native binary until their respective Play Console releases.
    includePlugins: [
      '@capacitor/app',
      '@capacitor/haptics',
      '@capacitor/network',
      '@capacitor/preferences',
      '@capacitor/splash-screen',
      '@capacitor/status-bar',
    ],
  },
  ios: {
    // Free MVP: exclude monetization SDKs from the iOS native binary.
    // Shared TypeScript modules remain installed for future releases.
    includePlugins: [
      '@capacitor/app',
      '@capacitor/haptics',
      '@capacitor/network',
      '@capacitor/preferences',
      '@capacitor/splash-screen',
      '@capacitor/status-bar',
    ],
  },
  plugins: {
    SystemBars: {
      insetsHandling: 'css',
      style: 'DARK',
      hidden: false,
    },
    StatusBar: {
      overlaysWebView: true,
      style: 'DARK',
      backgroundColor: '#101014',
    },
  },
}

export default config
