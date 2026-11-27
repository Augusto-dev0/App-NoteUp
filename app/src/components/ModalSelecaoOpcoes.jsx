// ModalSelecaoOpcoes.jsx
// Janela de baixo para cima com uma lista de opções (usada em "Lembrar antes" e "Repetir").
// Se o usuário escolhe "personalizado", aparecem campos de valor e unidade.
//
// Este componente fica em arquivo próprio de propósito: se ele fosse declarado dentro da tela,
// o React o recriaria a cada tecla digitada e o campo de texto perderia o foco.

import { useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTema } from '../hooks/useTema';

export default function ModalSelecaoOpcoes({
  visivel,
  titulo,
  opcoes,
  valorAtual,
  onSelecionar,
  onFechar,
  personalizado,
  setPersonalizado,
  unidades,
}) {
  const { cores, fontes } = useTema();

  const styles = useMemo(() => StyleSheet.create({
    modal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
    modalConteudo: { backgroundColor: cores.fundoCard, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 40, maxHeight: '80%' },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: cores.borda },
    modalTitulo: { fontSize: 17, fontFamily: fontes.negrito, color: cores.texto },
    modalFechar: { fontSize: 16, fontFamily: fontes.medio, color: cores.erro },
    opcaoItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: cores.borda },
    opcaoTexto: { fontSize: 16, fontFamily: fontes.regular, color: cores.texto },
    personalizado: { padding: 16 },
    personalizadoTitulo: { fontSize: 14, fontFamily: fontes.medio, color: cores.textoClaro, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
    personalizadoInput: { backgroundColor: cores.fundo, borderWidth: 1, borderColor: cores.borda, borderRadius: 10, padding: 12, fontSize: 16, color: cores.texto, fontFamily: fontes.regular },
    unidadeBtn: { paddingHorizontal: 12, paddingVertical: 10, borderRadius: 8, borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.fundo },
    unidadeBtnAtivo: { backgroundColor: cores.primaria, borderColor: cores.primaria },
    unidadeTexto: { fontSize: 13, fontFamily: fontes.medio, color: cores.textoClaro },
    unidadeTextoAtivo: { color: '#FFFFFF' },
    confirmarBtn: { backgroundColor: cores.primaria, margin: 16, padding: 14, borderRadius: 12, alignItems: 'center' },
    confirmarTexto: { color: '#FFFFFF', fontSize: 16, fontFamily: fontes.negrito },
  }), [cores, fontes]);

  return (
    <Modal visible={visivel} transparent animationType="slide">
      <View style={styles.modal}>
        <View style={styles.modalConteudo}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitulo}>{titulo}</Text>
            <TouchableOpacity onPress={onFechar}><Text style={styles.modalFechar}>Fechar</Text></TouchableOpacity>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled">
            {opcoes.map(op => (
              <TouchableOpacity
                key={op.id}
                style={styles.opcaoItem}
                onPress={() => { onSelecionar(op.id); if (op.id !== 'personalizado') onFechar(); }}
              >
                <Text style={styles.opcaoTexto}>{op.label}</Text>
                {valorAtual === op.id && <Feather name="check" size={16} color={cores.primaria} />}
              </TouchableOpacity>
            ))}
            {valorAtual === 'personalizado' && (
              <View style={styles.personalizado}>
                <Text style={styles.personalizadoTitulo}>Definir intervalo</Text>
                <TextInput
                  style={styles.personalizadoInput}
                  value={personalizado.valor}
                  onChangeText={v => setPersonalizado(prev => ({ ...prev, valor: v }))}
                  placeholder="Ex: 3"
                  placeholderTextColor={cores.textoClaro}
                  keyboardType="numeric"
                />
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  {unidades.map(u => (
                    <TouchableOpacity
                      key={u}
                      style={[styles.unidadeBtn, personalizado.unidade === u && styles.unidadeBtnAtivo]}
                      onPress={() => setPersonalizado(prev => ({ ...prev, unidade: u }))}
                    >
                      <Text style={[styles.unidadeTexto, personalizado.unidade === u && styles.unidadeTextoAtivo]}>{u}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TouchableOpacity style={styles.confirmarBtn} onPress={onFechar}>
                  <Text style={styles.confirmarTexto}>Confirmar</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
