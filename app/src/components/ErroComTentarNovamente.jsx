// ErroComTentarNovamente.jsx
// Mensagem de erro de carregamento com botão para tentar de novo (RF09).

import { View, Text, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTema } from '../hooks/useTema';

export default function ErroComTentarNovamente({ mensagem, onTentarNovamente }) {
  const { cores, fontes } = useTema();

  return (
    <View style={{ alignItems: 'center', marginTop: 40, paddingHorizontal: 24, gap: 12 }}>
      <Feather name="wifi-off" size={36} color={cores.textoClaro} />
      <Text style={{ textAlign: 'center', fontSize: 15, fontFamily: fontes.regular, color: cores.textoClaro }}>
        {mensagem}
      </Text>
      <TouchableOpacity
        onPress={onTentarNovamente}
        style={{ paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: cores.primaria }}
      >
        <Text style={{ fontSize: 14, fontFamily: fontes.medio, color: cores.primaria }}>Tentar novamente</Text>
      </TouchableOpacity>
    </View>
  );
}
