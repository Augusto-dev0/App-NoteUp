// EtiquetaPrioridade.jsx
// Etiqueta colorida "Alta", "Média" ou "Baixa" usada nos cartões de lembrete.

import { View, Text } from 'react-native';
import { useTema } from '../hooks/useTema';
import { coresPrioridade } from '../theme';

export default function EtiquetaPrioridade({ prioridade, style }) {
  const { fontes } = useTema();
  const cor = coresPrioridade[prioridade];
  if (!cor) return null;

  return (
    <View
      style={[
        { backgroundColor: cor + '25', borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1, borderColor: cor },
        style,
      ]}
    >
      <Text style={{ fontSize: 11, fontFamily: fontes.medio, color: cor }}>
        {prioridade.charAt(0).toUpperCase() + prioridade.slice(1)}
      </Text>
    </View>
  );
}
