// CartaoLembrete.jsx
// Cartão de um lembrete. É usado na Home, na tela de uma lista e na Busca.
// Os botões de concluir/excluir só aparecem quando as funções são passadas.

import { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTema } from '../hooks/useTema';
import { ehHoje } from '../utils/datas';
import EtiquetaPrioridade from './EtiquetaPrioridade';

export default function CartaoLembrete({
  lembrete,
  onPress,
  onConcluir,
  onExcluir,
  mostrarHoje = false,
  mostrarCategoria = false,
  lista = null, // quando informada, mostra a etiqueta da lista
}) {
  const { cores, fontes } = useTema();
  const comAcoes = Boolean(onConcluir || onExcluir);

  const styles = useMemo(() => StyleSheet.create({
    card: { backgroundColor: cores.fundoCard, borderRadius: 12, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: cores.borda },
    topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    tituloLinha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flex: 1 },
    titulo: { fontSize: 16, fontFamily: fontes.medio, color: cores.texto, flexShrink: 1, marginRight: 8 },
    tituloConcluido: { textDecorationLine: 'line-through', color: cores.textoClaro },
    infoLinha: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
    info: { fontSize: 13, fontFamily: fontes.regular, color: cores.textoClaro },
    tagHoje: { backgroundColor: cores.primaria, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start', marginTop: 6 },
    tagHojeTexto: { fontSize: 11, fontFamily: fontes.medio, color: '#fff' },
    listaBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', marginTop: 8, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, borderWidth: 1 },
    listaBadgeTexto: { fontSize: 12, fontFamily: fontes.regular },
    badge: { backgroundColor: cores.fundo, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start', marginTop: 8, borderWidth: 1, borderColor: cores.borda },
    badgeTexto: { fontSize: 12, fontFamily: fontes.regular, color: cores.textoClaro },
    acoes: { flexDirection: 'row', gap: 8 },
    btnCheck: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: cores.primaria, alignItems: 'center', justifyContent: 'center' },
    btnCheckAtivo: { backgroundColor: cores.primaria },
    btnExcluir: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: cores.borda, alignItems: 'center', justifyContent: 'center' },
  }), [cores, fontes]);

  const [dataTexto, horaTexto] = (lembrete.dataHora || '').split(' ');

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.topo}>
        <View style={{ flex: 1 }}>
          {/* Título à esquerda, etiqueta de prioridade à direita */}
          <View style={styles.tituloLinha}>
            <Text style={[styles.titulo, lembrete.concluido && styles.tituloConcluido]} numberOfLines={1}>
              {lembrete.titulo}
            </Text>
            {lembrete.prioridade && (
              <EtiquetaPrioridade
                prioridade={lembrete.prioridade}
                style={comAcoes ? { marginRight: 9, marginTop: 5 } : null}
              />
            )}
          </View>

          <View style={styles.infoLinha}>
            <Feather name="calendar" size={12} color={cores.textoClaro} />
            <Text style={styles.info}>{dataTexto}</Text>
          </View>
          {horaTexto && (
            <View style={styles.infoLinha}>
              <Feather name="clock" size={12} color={cores.textoClaro} />
              <Text style={styles.info}>{horaTexto}</Text>
            </View>
          )}

          {mostrarHoje && ehHoje(lembrete.dataHora) && !lembrete.concluido && (
            <View style={styles.tagHoje}>
              <Text style={styles.tagHojeTexto}>Hoje</Text>
            </View>
          )}

          {/* Etiqueta mostrando em qual lista o lembrete está */}
          {lista && (
            <View style={[styles.listaBadge, { borderColor: lista.cor }]}>
              <Feather name={lista.icone || 'list'} size={11} color={lista.cor} />
              <Text style={[styles.listaBadgeTexto, { color: lista.cor }]}>{lista.nome}</Text>
            </View>
          )}

          {mostrarCategoria && lembrete.categoria ? (
            <View style={styles.badge}>
              <Text style={styles.badgeTexto}>{lembrete.categoria}</Text>
            </View>
          ) : null}
        </View>

        {/* Botões de concluir e excluir */}
        {comAcoes && (
          <View style={styles.acoes}>
            <TouchableOpacity style={[styles.btnCheck, lembrete.concluido && styles.btnCheckAtivo]} onPress={onConcluir}>
              {lembrete.concluido && <Feather name="check" size={14} color="#fff" />}
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnExcluir} onPress={onExcluir}>
              <Feather name="x" size={14} color={cores.textoClaro} />
            </TouchableOpacity>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}
