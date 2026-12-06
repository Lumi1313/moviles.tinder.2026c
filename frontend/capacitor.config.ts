// frontend/capacitor.config.ts
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.friendsapp',
  appName: 'FriendsApp',
  webDir: 'www/browser',
  android: { allowMixedContent: true },
  server: {
  androidScheme: 'http',
  cleartext: true,
}
};

export default config;