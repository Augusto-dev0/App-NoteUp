// Carregando.jsx
// Indicador de carregamento centralizado, com texto opcional.

import { View, Text, ActivityIndicator } from 'react-native';
import { useTema } from '../hooks/useTema';

export default function Carregando({ texto }) {
  const { cores, fontes } = useTema();

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', marginTop: 40, gap: 12 }}>
      <ActivityIndicator size="large" color={cores.primaria} />
      {texto ? <Text style={{ fontSize: 14, fontFamily: fontes.regular, color: cores.textoClaro }}>{texto}</Text> : null}
    </View>
  );
}
