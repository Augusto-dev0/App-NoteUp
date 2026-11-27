// Endereço do backend.
// Com o Expo Go, o app descobre sozinho o IP do computador onde o Expo está rodando.
// Para usar outro endereço, crie o arquivo .env com EXPO_PUBLIC_API_URL (veja .env.example).
import Constants from 'expo-constants';

const hostDoExpo = Constants.expoConfig?.hostUri?.split(':')[0];

export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (hostDoExpo ? `http://${hostDoExpo}:3000` : 'http://localhost:3000');
