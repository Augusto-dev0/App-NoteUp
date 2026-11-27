// LembretesListaScreen.jsx
// Mostra os lembretes de uma lista específica

import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useTema } from '../../hooks/useTema';
import { useLembretes } from '../../context/LembretesContext';
import { tratarErro } from '../../utils/erros';
import CartaoLembrete from '../../components/CartaoLembrete';
import MensagemVazia from '../../components/MensagemVazia';

export default function LembretesListaScreen({ navigation, route }) {
  const { cores, fontes } = useTema();
  const { lembretes, concluir, excluir } = useLembretes();
  const { lista } = route.params;

  const lembretesLista = lembretes.filter(l => l.listaId === lista.id);

  function handleExcluir(id) {
    Alert.alert('Excluir', 'Mover para a lixeira?', [
      { text: 'Cancelar' },
      { text: 'Excluir', onPress: () => excluir(id).catch(tratarErro) },
    ]);
  }

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: cores.fundo },
    header: { flexDirection: 'row', alignItems: 'center', padding: 24, paddingBottom: 12, gap: 12 },
    btnVoltar: { width: 36, height: 36, borderRadius: 18, backgroundColor: cores.fundoCard, borderWidth: 1, borderColor: cores.borda, alignItems: 'center', justifyContent: 'center' },
    bolinha: { width: 14, height: 14, borderRadius: 7 },
    headerTextos: { flex: 1 },
    titulo: { fontSize: 24, fontFamily: fontes.negrito, color: cores.texto },
    subtitulo: { fontSize: 13, fontFamily: fontes.regular, color: cores.textoClaro, marginTop: 2 },
    lista: { padding: 16, paddingTop: 8 },
    fab: { position: 'absolute', bottom: 24, right: 24, backgroundColor: lista.cor, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 4, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.btnVoltar} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={18} color={cores.texto} />
        </TouchableOpacity>
        <View style={[styles.bolinha, { backgroundColor: lista.cor }]} />
        <View style={styles.headerTextos}>
          <Text style={styles.titulo}>{lista.nome}</Text>
        </View>
      </View>

      <FlatList
        data={lembretesLista}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.lista}
        renderItem={({ item }) => (
          <CartaoLembrete
            lembrete={item}
            onPress={() => navigation.navigate('DetalhesLembrete', { lembrete: item })}
            onConcluir={() => concluir(item.id).catch(tratarErro)}
            onExcluir={() => handleExcluir(item.id)}
          />
        )}
        ListEmptyComponent={<MensagemVazia texto="Nenhum lembrete nessa lista ainda." />}
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CriarLembrete', { listaId: lista.id })}>
        <Feather name="plus" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}
