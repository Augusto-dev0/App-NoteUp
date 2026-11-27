// HomeScreen.jsx
// Tela principal do app

import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, Modal, Switch, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useContext } from 'react';
import { Feather } from '@expo/vector-icons';
import { useTema } from '../../hooks/useTema';
import { useLembretes } from '../../context/LembretesContext';
import { AuthContext } from '../../context/AuthContext';
import { useListas } from '../../context/ListasContext';
import { useTemaContext } from '../../context/TemaContext';
import { ehHoje } from '../../utils/datas';
import { tratarErro } from '../../utils/erros';
import CartaoLembrete from '../../components/CartaoLembrete';
import Carregando from '../../components/Carregando';
import MensagemVazia from '../../components/MensagemVazia';
import ErroComTentarNovamente from '../../components/ErroComTentarNovamente';

export default function HomeScreen({ navigation }) {
  const { cores, fontes } = useTema();
  const { lembretes, concluir, excluir, carregando, erro, recarregar } = useLembretes();
  const { usuario, logout } = useContext(AuthContext);
  const { listas } = useListas();
  const { modoEscuro, alternarTema } = useTemaContext();

  const [filtro, setFiltro] = useState('todos');
  const [menuAberto, setMenuAberto] = useState(false);

  const hoje = lembretes.filter(l => ehHoje(l.dataHora));
  const programados = lembretes.filter(l => !l.concluido);
  const concluidos = lembretes.filter(l => l.concluido);

  const cards = [
    { id: 'hoje', label: 'Hoje', count: hoje.length },
    { id: 'programados', label: 'Programados', count: programados.length },
    { id: 'concluidos', label: 'Concluídos', count: concluidos.length },
    { id: 'todos', label: 'Todos', count: lembretes.length },
  ];

  // Filtra lembretes pela categoria selecionada
  function lembretesFiltrados() {
    if (filtro === 'hoje') return hoje;
    if (filtro === 'programados') return programados;
    if (filtro === 'concluidos') return concluidos;
    return lembretes;
  }

  function handleExcluir(id) {
    Alert.alert('Excluir', 'Mover para a lixeira?', [
      { text: 'Cancelar' },
      { text: 'Excluir', onPress: () => excluir(id).catch(tratarErro) },
    ]);
  }

  function handleSair() {
    setMenuAberto(false);
    Alert.alert('Sair', 'Deseja sair da conta?', [
      { text: 'Cancelar' },
      { text: 'Sair', style: 'destructive', onPress: () => logout() },
    ]);
  }

  const inicialUsuario = usuario?.nome?.charAt(0).toUpperCase() || 'U';

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: cores.fundo },
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 },
    headerEsquerda: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
    avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: cores.primaria, alignItems: 'center', justifyContent: 'center' },
    avatarTexto: { color: '#fff', fontSize: 16, fontFamily: fontes.negrito },
    headerTextos: { flex: 1 },
    titulo: { fontSize: 22, fontFamily: fontes.negrito, color: cores.primaria, marginRight: 8 },
    headerDireita: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    btnIcone: { width: 36, height: 36, borderRadius: 18, backgroundColor: cores.fundoCard, borderWidth: 1, borderColor: cores.borda, alignItems: 'center', justifyContent: 'center' },
    cardsContainer: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 10, marginBottom: 8 },
    card: { width: '47%', backgroundColor: cores.fundoCard, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: cores.borda },
    cardAtivo: { backgroundColor: cores.primaria, borderColor: cores.primaria },
    cardCount: { fontSize: 22, fontFamily: fontes.negrito, color: cores.texto, marginBottom: 2 },
    cardCountAtivo: { color: '#fff' },
    cardLabel: { fontSize: 13, fontFamily: fontes.regular, color: cores.textoClaro },
    cardLabelAtivo: { color: '#fff' },
    listasContainer: { paddingHorizontal: 16, marginBottom: 8 },
    listasTitulo: { fontSize: 13, fontFamily: fontes.medio, color: cores.textoClaro, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 },
    listaItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: cores.fundoCard, borderRadius: 12, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: cores.borda, gap: 12 },
    listaIcone: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
    listaNome: { flex: 1, fontSize: 15, fontFamily: fontes.medio, color: cores.texto },
    listaDir: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    listaCount: { fontSize: 14, fontFamily: fontes.regular, color: cores.textoClaro },
    lista: { padding: 16, paddingTop: 8 },
    fab: { position: 'absolute', bottom: 24, right: 24, backgroundColor: cores.primaria, width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', elevation: 4, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'flex-start', alignItems: 'flex-end' },
    menuContainer: { backgroundColor: cores.fundoCard, borderRadius: 14, marginTop: 90, marginRight: 16, width: 220, borderWidth: 1, borderColor: cores.borda, overflow: 'hidden' },
    menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: cores.borda },
    menuItemUltimo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
    menuItemEsquerda: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    menuTexto: { fontSize: 15, fontFamily: fontes.regular, color: cores.texto },
    menuTextoPerigo: { fontSize: 15, fontFamily: fontes.regular, color: cores.erro },
  });

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerEsquerda}>
          <TouchableOpacity style={styles.avatar} onPress={() => navigation.navigate('Perfil')}>
            {usuario?.foto ? (
              <Image source={{ uri: usuario.foto }} style={{ width: 38, height: 38, borderRadius: 19 }} />
            ) : (
              <Text style={styles.avatarTexto}>{inicialUsuario}</Text>
            )}
          </TouchableOpacity>
          <View style={styles.headerTextos}>
            <Text style={styles.titulo}>Noteup</Text>
          </View>
        </View>
        <View style={styles.headerDireita}>
          <TouchableOpacity style={styles.btnIcone} onPress={() => setMenuAberto(true)}>
            <Feather name="more-vertical" size={18} color={cores.texto} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Lista principal */}
      <FlatList
        data={lembretesFiltrados()}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.lista}
        ListHeaderComponent={(
          <>
            {/* Cards de resumo */}
            <View style={styles.cardsContainer}>
              {cards.map(c => (
                <TouchableOpacity
                  key={c.id}
                  style={[styles.card, filtro === c.id && styles.cardAtivo]}
                  onPress={() => setFiltro(c.id)}
                >
                  <Text style={[styles.cardCount, filtro === c.id && styles.cardCountAtivo]}>{c.count}</Text>
                  <Text style={[styles.cardLabel, filtro === c.id && styles.cardLabelAtivo]}>{c.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Listas do usuário */}
            {listas.length > 0 && (
              <View style={styles.listasContainer}>
                <Text style={styles.listasTitulo}>Minhas listas</Text>
                {listas.map(lista => (
                  <TouchableOpacity
                    key={lista.id}
                    style={styles.listaItem}
                    onPress={() => navigation.navigate('LembretesLista', { lista })}
                  >
                    <View style={[styles.listaIcone, { backgroundColor: lista.cor }]}>
                      <Feather name={lista.icone || 'list'} size={16} color="#fff" />
                    </View>
                    <Text style={styles.listaNome}>{lista.nome}</Text>
                    <View style={styles.listaDir}>
                      <Text style={styles.listaCount}>{lembretes.filter(l => l.listaId === lista.id).length}</Text>
                      <Feather name="chevron-right" size={16} color={cores.textoClaro} />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}
        renderItem={({ item }) => (
          <CartaoLembrete
            lembrete={item}
            mostrarHoje
            mostrarCategoria
            onPress={() => navigation.navigate('DetalhesLembrete', { lembrete: item })}
            onConcluir={() => concluir(item.id).catch(tratarErro)}
            onExcluir={() => handleExcluir(item.id)}
          />
        )}
        refreshing={carregando && lembretes.length > 0}
        onRefresh={recarregar}
        ListEmptyComponent={
          carregando ? <Carregando texto="Carregando lembretes..." />
            : erro ? <ErroComTentarNovamente mensagem={erro} onTentarNovamente={recarregar} />
            : <MensagemVazia texto="Nenhum lembrete nessa categoria" />
        }
      />

      {/* Botão flutuante */}
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('CriarLembrete')}>
        <Feather name="plus" size={28} color="#fff" />
      </TouchableOpacity>

      {/* Menu de três pontos */}
      <Modal visible={menuAberto} transparent animationType="fade">
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setMenuAberto(false)}>
          <View style={styles.menuContainer}>

            {/* Abrir perfil */}
            <TouchableOpacity style={styles.menuItem} onPress={() => { setMenuAberto(false); navigation.navigate('Perfil'); }}>
              <View style={styles.menuItemEsquerda}>
                <Feather name="user" size={18} color={cores.texto} />
                <Text style={styles.menuTexto}>Meu perfil</Text>
              </View>
              <Feather name="chevron-right" size={16} color={cores.textoClaro} />
            </TouchableOpacity>

            {/* Modo escuro / claro */}
            <View style={styles.menuItem}>
              <View style={styles.menuItemEsquerda}>
                <Feather name={modoEscuro ? 'moon' : 'sun'} size={18} color={cores.texto} />
                <Text style={styles.menuTexto}>{modoEscuro ? 'Modo escuro' : 'Modo claro'}</Text>
              </View>
              <Switch value={modoEscuro} onValueChange={alternarTema} trackColor={{ false: cores.borda, true: cores.primaria }} thumbColor={cores.fundo} />
            </View>

            {/* Sair da conta */}
            <TouchableOpacity style={styles.menuItemUltimo} onPress={handleSair}>
              <View style={styles.menuItemEsquerda}>
                <Feather name="log-out" size={18} color={cores.erro} />
                <Text style={styles.menuTextoPerigo}>Sair da conta</Text>
              </View>
            </TouchableOpacity>

          </View>
        </TouchableOpacity>
      </Modal>

    </SafeAreaView>
  );
}
