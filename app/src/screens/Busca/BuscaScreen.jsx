// BuscaScreen.jsx
// Tela de busca — só mostra resultados ao digitar ou filtrar

import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { useTema } from '../../hooks/useTema';
import { useLembretes } from '../../context/LembretesContext';
import { useListas } from '../../context/ListasContext';
import { coresPrioridade as corPrioridade } from '../../theme';
import CartaoLembrete from '../../components/CartaoLembrete';
import MensagemVazia from '../../components/MensagemVazia';

export default function BuscaScreen({ navigation }) {
  const { cores, fontes } = useTema();
  const { lembretes } = useLembretes();
  const { listas } = useListas();

  const [texto, setTexto] = useState('');
  const [filtroPrioridade, setFiltroPrioridade] = useState(null);

  const prioridades = [
    { id: 'alta', label: 'Alta' },
    { id: 'media', label: 'Média' },
    { id: 'baixa', label: 'Baixa' },
  ];

  // Só mostra resultados se o usuário digitou pelo menos 2 caracteres OU selecionou uma prioridade
  const buscaAtiva = texto.length >= 2 || filtroPrioridade !== null;

  function resultados() {
    if (!buscaAtiva) return [];
    return lembretes.filter(l => {
      const matchTexto = texto.length < 2 || (
        l.titulo?.toLowerCase().includes(texto.toLowerCase()) ||
        l.categoria?.toLowerCase().includes(texto.toLowerCase()) ||
        l.notas?.toLowerCase().includes(texto.toLowerCase())
      );
      const matchPrioridade = !filtroPrioridade || l.prioridade === filtroPrioridade;
      return matchTexto && matchPrioridade;
    });
  }

  function nomeLista(listaId) {
    if (!listaId) return null;
    return listas.find(l => l.id === listaId) || null;
  }

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: cores.fundo },
    header: { padding: 24, paddingBottom: 12 },
    titulo: { fontSize: 28, fontFamily: fontes.negrito, color: cores.texto, marginBottom: 12 },
    buscaContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: cores.fundoCard, borderRadius: 12, borderWidth: 1, borderColor: cores.borda, paddingHorizontal: 12 },
    input: { flex: 1, padding: 13, fontSize: 16, fontFamily: fontes.regular, color: cores.texto },
    filtros: { flexDirection: 'row', gap: 8, marginTop: 12 },
    filtroBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.fundoCard, flexDirection: 'row', alignItems: 'center', gap: 6 },
    filtroBtnAtivo: { borderWidth: 1.5 },
    filtroTexto: { fontSize: 13, fontFamily: fontes.medio, color: cores.textoClaro },
    lista: { padding: 16, paddingTop: 8 },
    // Estado inicial — convida o usuário a digitar
    dicaContainer: { alignItems: 'center', marginTop: 60 },
    dicaTexto: { textAlign: 'center', color: cores.textoClaro, fontFamily: fontes.regular, marginTop: 12, fontSize: 15 },
    dicaSubTexto: { textAlign: 'center', color: cores.textoClaro, fontFamily: fontes.regular, marginTop: 4, fontSize: 13 },
  });

  const lista = resultados();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.titulo}>Buscar</Text>

        {/* Campo de busca */}
        <View style={styles.buscaContainer}>
          <Feather name="search" size={16} color={cores.textoClaro} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.input}
            value={texto}
            onChangeText={setTexto}
            placeholder="Título, categoria, notas..."
            placeholderTextColor={cores.textoClaro}
          />
          {texto.length > 0 && (
            <TouchableOpacity onPress={() => setTexto('')}>
              <Feather name="x" size={18} color={cores.textoClaro} />
            </TouchableOpacity>
          )}
        </View>

        {/* Filtros de prioridade */}
        <View style={styles.filtros}>
          {prioridades.map(p => (
            <TouchableOpacity
              key={p.id}
              style={[styles.filtroBtn, filtroPrioridade === p.id && { ...styles.filtroBtnAtivo, borderColor: corPrioridade[p.id] }]}
              onPress={() => setFiltroPrioridade(filtroPrioridade === p.id ? null : p.id)}
            >
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: corPrioridade[p.id] }} />
              <Text style={[styles.filtroTexto, filtroPrioridade === p.id && { color: corPrioridade[p.id] }]}>{p.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={lista}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.lista}
        renderItem={({ item }) => (
          <CartaoLembrete
            lembrete={item}
            mostrarCategoria
            lista={nomeLista(item.listaId)}
            onPress={() => navigation.navigate('DetalhesLembrete', { lembrete: item })}
          />
        )}
        ListEmptyComponent={
          !buscaAtiva ? (
            // Estado inicial — ainda não pesquisou nada
            <View style={styles.dicaContainer}>
              <Feather name="search" size={40} color={cores.borda} />
              <Text style={styles.dicaTexto}>Digite para buscar</Text>
              <Text style={styles.dicaSubTexto}>ou filtre por prioridade acima</Text>
            </View>
          ) : (
            <MensagemVazia texto="Nenhum resultado encontrado." />
          )
        }
      />
    </SafeAreaView>
  );
}
