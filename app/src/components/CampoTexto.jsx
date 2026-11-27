// CampoTexto.jsx
// Campo de formulário com rótulo, ícone, mensagem de erro e (opcional) botão de mostrar senha.
// Recebe as mesmas props de um TextInput (value, onChangeText, onBlur, placeholder...).

import { useState, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTema } from '../hooks/useTema';

export default function CampoTexto({ rotulo, icone, erro, senha = false, ...propsDoInput }) {
  const { cores, fontes } = useTema();
  const [visivel, setVisivel] = useState(false);

  const s = useMemo(() => StyleSheet.create({
    label: { fontSize: 14, fontFamily: fontes.medio, color: cores.texto, marginBottom: 6 },
    container: { flexDirection: 'row', alignItems: 'center', backgroundColor: cores.fundoCard, borderWidth: 1, borderColor: cores.borda, borderRadius: 10, marginBottom: 4 },
    containerErro: { borderColor: cores.erro },
    input: { flex: 1, padding: 14, fontSize: 16, fontFamily: fontes.regular, color: cores.texto },
    olho: { padding: 14 },
    textoErro: { fontSize: 12, color: cores.erro, marginBottom: 12, marginLeft: 2 },
  }), [cores, fontes]);

  return (
    <>
      <Text style={s.label}>{rotulo}</Text>
      <View style={[s.container, erro && s.containerErro]}>
        <Feather name={icone} size={18} color={cores.textoClaro} style={{ marginLeft: 14 }} />
        <TextInput
          style={s.input}
          placeholderTextColor={cores.textoClaro}
          secureTextEntry={senha && !visivel}
          {...propsDoInput}
        />
        {senha && (
          <TouchableOpacity style={s.olho} onPress={() => setVisivel(!visivel)}>
            <Feather name={visivel ? 'eye-off' : 'eye'} size={18} color={cores.textoClaro} />
          </TouchableOpacity>
        )}
      </View>
      {erro ? <Text style={s.textoErro}>{erro}</Text> : null}
    </>
  );
}
