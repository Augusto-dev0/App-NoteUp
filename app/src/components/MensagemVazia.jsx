// MensagemVazia.jsx
// Texto mostrado quando uma lista não tem nenhum item.

import { Text } from 'react-native';
import { useTema } from '../hooks/useTema';

export default function MensagemVazia({ texto }) {
  const { cores, fontes } = useTema();

  return (
    <Text style={{ textAlign: 'center', color: cores.textoClaro, fontFamily: fontes.regular, marginTop: 40, fontSize: 15 }}>
      {texto}
    </Text>
  );
}
