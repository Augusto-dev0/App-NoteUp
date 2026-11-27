// BotaoPrincipal.jsx
// Botão grande de ação (Entrar, Cadastrar, Salvar...). Mostra outro texto enquanto carrega.

import { Text, TouchableOpacity } from 'react-native';
import { useTema } from '../hooks/useTema';

export default function BotaoPrincipal({
  titulo,
  tituloCarregando,
  carregando = false,
  onPress,
  estilo,
  corTexto,
}) {
  const { cores, fontes } = useTema();

  return (
    <TouchableOpacity
      style={[
        { backgroundColor: cores.primaria, padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 4, opacity: carregando ? 0.7 : 1 },
        estilo,
      ]}
      onPress={onPress}
      disabled={carregando}
    >
      <Text style={{ color: corTexto || cores.fundo, fontSize: 16, fontFamily: fontes.negrito }}>
        {carregando && tituloCarregando ? tituloCarregando : titulo}
      </Text>
    </TouchableOpacity>
  );
}
