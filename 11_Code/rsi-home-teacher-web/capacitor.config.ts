import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Application Android de RSI Home Teacher : le site Angular, construit pour la production, embarqué dans l'application.
 *
 * L'application se présente avec l'adresse du site (https://hometeacher.ist-club.bf) : l'API
 * (api-hometeacher.ist-club.bf) la voit comme le site lui-même, si bien que CORS et le cookie de session
 * (SameSite=Strict, même domaine ist-club.bf) fonctionnent sans réglage supplémentaire.
 */
const config: CapacitorConfig = {
  appId: 'bf.ist.club.hometeacher',
  appName: 'RSI Home Teacher',
  webDir: 'dist/rsi-home-teacher-web/browser',
  // CAP_ESSAI=1 : version d'essai branchée sur l'API de recette locale (adb reverse tcp:8081), jamais distribuée.
  server: process.env['CAP_ESSAI']
    ? { androidScheme: 'http', hostname: 'localhost', cleartext: true }
    : { androidScheme: 'https', hostname: 'hometeacher.ist-club.bf' },
  android: {
    allowMixedContent: false,
    backgroundColor: '#0B1E3F',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      backgroundColor: '#0B1E3F',
      androidScaleType: 'CENTER_INSIDE',
      showSpinner: false,
    },
    StatusBar: {
      overlaysWebView: false,
      style: 'LIGHT',
      backgroundColor: '#F5F7FB',
    },
  },
};

export default config;
