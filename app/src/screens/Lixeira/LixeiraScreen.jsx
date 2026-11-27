// LixeiraScreen.jsx
// Exibe os lembretes e as listas excluídos — o usuário pode restaurar ou apagar definitivamente

import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { useTema } from '../../hooks/useTema';
import { useLembretes } from '../../context/LembretesContext';
import { useListas } from '../../context/ListasContext';
import { tratarErro } from '../../utils/erros';
import Carregando from '../../components/Carregando';

export default function LixeiraScreen() {
  const { cores, fontes } = useTema();
  const {
    lixeira, restaurar, excluirDefinitivo, esvaziarLixeira,
    carregando: carregandoLembretes, recarregar: recarregarLembretes,
  } = useLembretes();
  const {
    lixeiraListas, restaurarLista, excluirListaDefinitivo, esvaziarLixeiraListas,
    carregando: carregandoListas, recarregar: recarregarListas,
  } = useListas();

  const corPrioridade = { alta: '#E53935', media: '#FB8C00', baixa: '#43A047' };

  // Junta listas e lembretes excluídos numa lista só (listas primeiro)
  const itens = [
    ...lixeiraListas.map(l => ({ ...l, tipo: 'lista' })),
    ...lixeira.map(l => ({ ...l, tipo: 'lembrete' })),
  ];

  function handleRestaurar(item) {
    const acao = item.tipo === 'lista' ? restaurarLista : restaurar;
    acao(item.id).catch(tratarErro);
  }

  function handleExcluirDefinitivo(item) {
    const acao = item.tipo === 'lista' ? excluirListaDefinitivo : excluirDefinitivo;
    Alert.alert('Atenção', 'Excluir permanentemente? Não dá para desfazer.', [
      { text: 'Cancelar' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => acao(item.id).catch(tratarErro),
      },
    ]);
  }

  function handleLimparTudo() {
    Alert.alert('Limpar lixeira', 'Excluir todos os itens permanentemente?', [
      { text: 'Cancelar' },
      {
        text: 'Limpar tudo',
        style: 'destructive',
        onPress: () => Promise.all([esvaziarLixeira(), esvaziarLixeiraListas()]).catch(tratarErro),
      },
    ]);
  }

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: cores.fundo },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 24,
      paddingBottom: 12,
    },
    titulo: { fontSize: 28, fontFamily: fontes.negrito, color: cores.texto },
    btnLimpar: { fontSize: 15, fontFamily: fontes.medio, color: cores.erro },
    lista: { padding: 16 },
    card: {
      backgroundColor: cores.fundoCard,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: cores.borda,
    },
    cardTitulo: {
      fontSize: 16,
      fontFamily: fontes.medio,
      color: cores.textoClaro,
      marginBottom: 4,
    },
    tituloListaLinha: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 4 },
    iconeLista: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    cardInfoLinha: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 4,
    },
    cardInfo: {
      fontSize: 13,
      fontFamily: fontes.regular,
      color: cores.textoClaro,
    },
    acoes: { flexDirection: 'row', gap: 10, marginTop: 12 },
    btnRestaurar: {
      flex: 1,
      backgroundColor: cores.primaria,
      borderRadius: 8,
      paddingVertical: 10,
      alignItems: 'center',
    },
    btnExcluir: {
      flex: 1,
      backgroundColor: cores.fundo,
      borderRadius: 8,
      paddingVertical: 10,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: cores.erro,
    },
    btnRestaurarTexto: { color: cores.fundo, fontFamily: fontes.medio, fontSize: 14 },
    btnExcluirTexto: { color: cores.erro, fontFamily: fontes.medio, fontSize: 14 },
    vazio: {
      textAlign: 'center',
      color: cores.textoClaro,
      fontFamily: fontes.regular,
      marginTop: 16,
      fontSize: 15,
    },
    vazioContainer: {
      alignItems: 'center',
      marginTop: 60,
    },
  });

  return (
    <SafeAreaView style={styles.container}>

      {/* Header — botão "Limpar tudo" só aparece quando tem itens na lixeira */}
      <View style={styles.header}>
        <Text style={styles.titulo}>Lixeira</Text>
        {itens.length > 0 && (
          <TouchableOpacity onPress={handleLimparTudo}>
            <Text style={styles.btnLimpar}>Limpar tudo</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={itens}
        keyExtractor={item => `${item.tipo}-${item.id}`}
        contentContainerStyle={styles.lista}
        refreshing={(carregandoLembretes || carregandoListas) && itens.length > 0}
        onRefresh={() => Promise.all([recarregarLembretes(), recarregarListas()])}
        renderItem={({ item }) => (
          <View style={[
            styles.card,
            // Mantém a barra de prioridade (ou a cor da lista) mesmo na lixeira
            item.tipo === 'lista'
              ? { borderLeftWidth: 4, borderLeftColor: item.cor }
              : item.prioridade && { borderLeftWidth: 4, borderLeftColor: corPrioridade[item.prioridade] },
          ]}>
            {item.tipo === 'lista' ? (
              <>
                <View style={styles.tituloListaLinha}>
                  <View style={[styles.iconeLista, { backgroundColor: item.cor }]}>
                    <Feather name={item.icone || 'list'} size={14} color="#fff" />
                  </View>
                  <Text style={[styles.cardTitulo, { marginBottom: 0 }]}>{item.nome}</Text>
                </View>
                <View style={styles.cardInfoLinha}>
                  <Feather name="list" size={12} color={cores.textoClaro} />
                  <Text style={styles.cardInfo}>Lista</Text>
                </View>
              </>
            ) : (
              <>
                <Text style={styles.cardTitulo}>{item.titulo}</Text>

                <View style={styles.cardInfoLinha}>
                  <Feather name="clock" size={12} color={cores.textoClaro} />
                  <Text style={styles.cardInfo}>{item.dataHora}</Text>
                </View>

                {item.local ? (
                  <View style={styles.cardInfoLinha}>
                    <Feather name="map-pin" size={12} color={cores.textoClaro} />
                    <Text style={styles.cardInfo}>{item.local}</Text>
                  </View>
                ) : null}
              </>
            )}

            {/* Botões de ação */}
            <View style={styles.acoes}>
              <TouchableOpacity
                style={styles.btnRestaurar}
                onPress={() => handleRestaurar(item)}
              >
                <Text style={styles.btnRestaurarTexto}>Restaurar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.btnExcluir}
                onPress={() => handleExcluirDefinitivo(item)}
              >
                <Text style={styles.btnExcluirTexto}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          carregandoLembretes || carregandoListas ? (
            <Carregando texto="Carregando lixeira..." />
          ) : (
            <View style={styles.vazioContainer}>
              <Feather name="trash-2" size={40} color={cores.textoClaro} />
              <Text style={styles.vazio}>Lixeira vazia.</Text>
            </View>
          )
        }
      />

    </SafeAreaView>
  );
}
