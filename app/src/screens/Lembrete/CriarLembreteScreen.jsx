// CriarLembreteScreen.jsx
// Tela para criar ou editar um lembrete

import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { Feather } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTema } from '../../hooks/useTema';
import { useLembretes } from '../../context/LembretesContext';
import { formatarData, formatarHora } from '../../utils/datas';
import { tratarErro } from '../../utils/erros';
import { buscarFeriado } from '../../services/feriadosService';
import BotaoPrincipal from '../../components/BotaoPrincipal';
import ModalSelecaoOpcoes from '../../components/ModalSelecaoOpcoes';

const opcoesAntecipacao = [
  { id: '5min', label: '5 minutos antes' },
  { id: '10min', label: '10 minutos antes' },
  { id: '30min', label: '30 minutos antes' },
  { id: '1h', label: '1 hora antes' },
  { id: '2h', label: '2 horas antes' },
  { id: '1d', label: '1 dia antes' },
  { id: '2d', label: '2 dias antes' },
  { id: '1s', label: '1 semana antes' },
  { id: '1m', label: '1 mês antes' },
  { id: 'personalizado', label: 'Personalizado' },
];

const opcoesRepeticao = [
  { id: 'hora', label: 'A cada hora' },
  { id: 'diario', label: 'Diariamente' },
  { id: 'diasSemana', label: 'Dias de semana' },
  { id: 'fimSemana', label: 'Fins de semana' },
  { id: 'semanal', label: 'Semanalmente' },
  { id: 'quinzenal', label: 'Quinzenalmente' },
  { id: 'mensal', label: 'Mensalmente' },
  { id: '3meses', label: 'A cada 3 meses' },
  { id: '6meses', label: 'A cada 6 meses' },
  { id: 'personalizado', label: 'Personalizado' },
];

// Converte a string "dd/mm/aaaa hh:mm" de volta para objetos Date
// usada para pré-preencher os pickers no modo edição
function parsearDataHora(dataHoraStr) {
  if (!dataHoraStr) return { dataInicial: null, horaInicial: null };
  const partes = dataHoraStr.split(' ');
  const dataStr = partes[0]; // "dd/mm/aaaa"
  const horaStr = partes[1]; // "hh:mm" (opcional)

  let dataInicial = null;
  let horaInicial = null;

  if (dataStr) {
    const [dia, mes, ano] = dataStr.split('/');
    dataInicial = new Date(parseInt(ano), parseInt(mes) - 1, parseInt(dia));
  }

  if (horaStr) {
    const [horas, minutos] = horaStr.split(':');
    horaInicial = new Date();
    horaInicial.setHours(parseInt(horas), parseInt(minutos), 0, 0);
  }

  return { dataInicial, horaInicial };
}

export default function CriarLembreteScreen({ navigation, route }) {
  const { cores, fontes } = useTema();
  // FIX: importa editar além de adicionar — necessário para o modo edição
  const { adicionar, editar } = useLembretes();

  // FIX: detecta se a tela foi aberta para editar um lembrete existente
  const lembreteParaEditar = route.params?.lembrete ?? null;
  const modoEdicao = !!lembreteParaEditar;

  // FIX: extrai objetos Date da string dataHora para pré-preencher os pickers
  const { dataInicial, horaInicial } = parsearDataHora(lembreteParaEditar?.dataHora);

  // FIX: resolve o estado inicial de antecipação — pode ser string (id) ou objeto (personalizado)
  const _ant = lembreteParaEditar?.antecipacao;
  const antecipacaoInicial = (typeof _ant === 'object' && _ant !== null) ? 'personalizado' : (_ant ?? null);
  const antecipacaoPersonalizadaInicial = (typeof _ant === 'object' && _ant !== null) ? _ant : { valor: '', unidade: 'minutos' };

  // FIX: resolve o estado inicial de repetição — pode ser string (id) ou objeto (personalizado)
  const _rep = lembreteParaEditar?.repeticao;
  const repeticaoInicial = (typeof _rep === 'object' && _rep !== null) ? 'personalizado' : (_rep ?? null);
  const repeticaoPersonalizadaInicial = (typeof _rep === 'object' && _rep !== null) ? _rep : { valor: '', unidade: 'dias' };

  // FIX: todos os campos inicializados com os dados do lembrete existente quando em modo edição
  const [titulo, setTitulo] = useState(lembreteParaEditar?.titulo ?? '');
  const [notas, setNotas] = useState(lembreteParaEditar?.notas ?? '');
  const [categoria, setCategoria] = useState(lembreteParaEditar?.categoria ?? '');
  const [url, setUrl] = useState(lembreteParaEditar?.url ?? '');
  const [prioridade, setPrioridade] = useState(lembreteParaEditar?.prioridade ?? null);
  const [antecipacao, setAntecipacao] = useState(antecipacaoInicial);
  const [repeticao, setRepeticao] = useState(repeticaoInicial);
  const [carregando, setCarregando] = useState(false);
  const [erros, setErros] = useState({});
  const [listaId] = useState(lembreteParaEditar?.listaId ?? route.params?.listaId ?? null);

  const [data, setData] = useState(dataInicial);
  const [hora, setHora] = useState(horaInicial);
  // FIX: pickers também inicializados com os valores existentes para mostrar a data/hora correta
  const [dataTemp, setDataTemp] = useState(dataInicial ?? new Date());
  const [horaTemp, setHoraTemp] = useState(horaInicial ?? new Date());
  const [mostrarData, setMostrarData] = useState(false);
  const [mostrarHora, setMostrarHora] = useState(false);

  const [modalAntecipacao, setModalAntecipacao] = useState(false);
  const [modalRepeticao, setModalRepeticao] = useState(false);
  const [antecipacaoPersonalizada, setAntecipacaoPersonalizada] = useState(antecipacaoPersonalizadaInicial);
  const [repeticaoPersonalizada, setRepeticaoPersonalizada] = useState(repeticaoPersonalizadaInicial);

  // API externa (BrasilAPI): avisa quando a data escolhida é feriado nacional
  const [feriado, setFeriado] = useState(null);
  const [erroFeriado, setErroFeriado] = useState(false);

  useEffect(() => {
    if (!data) {
      setFeriado(null);
      setErroFeriado(false);
      return;
    }
    let cancelado = false; // evita atualizar o estado se a data mudar antes da resposta chegar
    setErroFeriado(false);
    buscarFeriado(data)
      .then(f => { if (!cancelado) setFeriado(f); })
      .catch(() => {
        // Falha na consulta não impede de salvar o lembrete, só avisamos
        if (!cancelado) { setFeriado(null); setErroFeriado(true); }
      });
    return () => { cancelado = true; };
  }, [data]);

  const unidadesAntecipacao = ['minutos', 'horas', 'dias', 'semanas', 'meses'];
  const unidadesRepeticao = ['horas', 'dias', 'semanas', 'meses'];

  const prioridades = [
    { id: 'baixa', label: 'Baixa', cor: '#10B981' },
    { id: 'media', label: 'Média', cor: '#F59E0B' },
    { id: 'alta', label: 'Alta', cor: '#EF4444' },
  ];

  function dataHoraFormatada() {
    if (!data && !hora) return null;
    if (data && !hora) return formatarData(data);
    if (!data && hora) return formatarHora(hora);
    return `${formatarData(data)} ${formatarHora(hora)}`;
  }

  function labelAntecipacao() {
    if (!antecipacao) return 'Nenhuma';
    if (antecipacao === 'personalizado') return antecipacaoPersonalizada.valor ? `${antecipacaoPersonalizada.valor} ${antecipacaoPersonalizada.unidade} antes` : 'Personalizado';
    return opcoesAntecipacao.find(o => o.id === antecipacao)?.label || 'Nenhuma';
  }

  function labelRepeticao() {
    if (!repeticao) return 'Nunca';
    if (repeticao === 'personalizado') return repeticaoPersonalizada.valor ? `A cada ${repeticaoPersonalizada.valor} ${repeticaoPersonalizada.unidade}` : 'Personalizado';
    return opcoesRepeticao.find(o => o.id === repeticao)?.label || 'Nunca';
  }

  function validar() {
    const novosErros = {};
    if (!titulo) novosErros.titulo = 'Título obrigatório';
    if (!data) novosErros.dataHora = 'Escolha uma data';
    if (url && !/^https?:\/\/\S+$/i.test(url)) novosErros.url = 'URL inválida, comece com http:// ou https://';
    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  }

  async function handleSalvar() {
    if (!validar()) return;
    setCarregando(true);
    try {
      const dados = {
        titulo,
        notas,
        dataHora: dataHoraFormatada(),
        categoria,
        url,
        prioridade,
        listaId,
        antecipacao: antecipacao === 'personalizado' ? antecipacaoPersonalizada : antecipacao,
        repeticao: repeticao === 'personalizado' ? repeticaoPersonalizada : repeticao,
      };

      // FIX: chama editar() ou adicionar() dependendo do modo. Só volta se o servidor salvou.
      if (modoEdicao) {
        await editar(lembreteParaEditar.id, dados);
      } else {
        await adicionar(dados);
      }

      navigation.goBack();
    } catch (e) {
      tratarErro(e, 'Não foi possível salvar o lembrete');
    } finally {
      setCarregando(false);
    }
  }

  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: cores.fundo },
    conteudo: { padding: 24, paddingBottom: 40 },
    secao: { backgroundColor: cores.fundoCard, borderRadius: 14, borderWidth: 1, borderColor: cores.borda, marginBottom: 16, overflow: 'hidden' },
    secaoTitulo: { fontSize: 11, fontFamily: fontes.medio, color: cores.textoClaro, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 4, textTransform: 'uppercase', letterSpacing: 0.8 },
    input: { padding: 14, paddingTop: 8, fontSize: 16, fontFamily: fontes.regular, color: cores.texto },
    inputArea: { height: 120, textAlignVertical: 'top', paddingTop: 8 },
    divisor: { height: 1, backgroundColor: cores.borda, marginHorizontal: 16 },
    textoErro: { fontSize: 12, color: cores.erro, marginTop: -10, marginBottom: 12, paddingHorizontal: 4 },
    prioridadeContainer: { flexDirection: 'row', padding: 12, gap: 8 },
    prioridadeBtn: { flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center', borderWidth: 1.5, borderColor: cores.borda, backgroundColor: cores.fundo },
    prioridadeTexto: { fontSize: 13, fontFamily: fontes.medio, color: cores.textoClaro, marginTop: 4 },
    seletorBtn: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
    seletorLabel: { fontSize: 16, fontFamily: fontes.regular, color: cores.texto },
    seletorValor: { fontSize: 15, fontFamily: fontes.regular, color: cores.textoClaro },
    botaoSecundario: { padding: 16, borderRadius: 14, alignItems: 'center', marginTop: 8, borderWidth: 1, borderColor: cores.borda },
    botaoSecundarioTexto: { color: cores.texto, fontSize: 16, fontFamily: fontes.medio },
    avisoFeriado: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: -8, marginBottom: 16, paddingHorizontal: 4 },
    avisoFeriadoTexto: { flex: 1, fontSize: 13, fontFamily: fontes.regular, color: cores.primaria },
    avisoFeriadoErro: { fontSize: 12, fontFamily: fontes.regular, color: cores.textoClaro, marginTop: -8, marginBottom: 12, paddingHorizontal: 4 },
    seletorContainer: { backgroundColor: cores.fundoCard, borderRadius: 14, borderWidth: 1, borderColor: cores.borda, marginBottom: 16, overflow: 'hidden' },
    seletorHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: cores.borda },
    seletorTitulo: { fontSize: 15, fontFamily: fontes.negrito, color: cores.texto },
    seletorCancelar: { fontSize: 15, fontFamily: fontes.medio, color: cores.erro },
    seletorConfirmar: { fontSize: 15, fontFamily: fontes.negrito, color: cores.primaria },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 24, paddingTop: 16, paddingBottom: 8 }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12 }}>
          <Feather name="arrow-left" size={22} color={cores.texto} />
        </TouchableOpacity>
        {/* FIX: título da tela muda conforme o modo */}
        <Text style={{ fontSize: 18, fontFamily: fontes.negrito, color: cores.texto }}>
          {modoEdicao ? 'Editar lembrete' : 'Novo lembrete'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.conteudo}>

        {/* Título e notas */}
        <View style={styles.secao}>
          <TextInput style={styles.input} value={titulo} onChangeText={setTitulo} placeholder="Título" placeholderTextColor={cores.textoClaro} />
          <View style={styles.divisor} />
          <TextInput style={[styles.input, styles.inputArea]} value={notas} onChangeText={setNotas} placeholder="Notas / descrição (opcional)" placeholderTextColor={cores.textoClaro} multiline />
        </View>
        {erros.titulo && <Text style={styles.textoErro}>{erros.titulo}</Text>}

        {/* Data e hora */}
        <View style={styles.secao}>
          <TouchableOpacity style={styles.seletorBtn} onPress={() => setMostrarData(true)} disabled={mostrarHora}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Feather name="calendar" size={16} color={cores.textoClaro} />
              <Text style={styles.seletorLabel}>Data</Text>
            </View>
            <Text style={[styles.seletorValor, data && { color: cores.texto, fontFamily: fontes.medio }]}>{data ? formatarData(data) : 'Nenhuma ›'}</Text>
          </TouchableOpacity>
          <View style={styles.divisor} />
          <TouchableOpacity style={styles.seletorBtn} onPress={() => setMostrarHora(true)} disabled={mostrarData}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Feather name="clock" size={16} color={cores.textoClaro} />
              <Text style={styles.seletorLabel}>Hora</Text>
            </View>
            <Text style={[styles.seletorValor, hora && { color: cores.texto, fontFamily: fontes.medio }]}>{hora ? formatarHora(hora) : 'Nenhuma ›'}</Text>
          </TouchableOpacity>
        </View>
        {erros.dataHora && <Text style={styles.textoErro}>{erros.dataHora}</Text>}

        {/* Resultado da API externa de feriados */}
        {feriado && (
          <View style={styles.avisoFeriado}>
            <Feather name="flag" size={14} color={cores.primaria} />
            <Text style={styles.avisoFeriadoTexto}>{formatarData(data)} é feriado nacional: {feriado.name}</Text>
          </View>
        )}
        {erroFeriado && <Text style={styles.avisoFeriadoErro}>Não foi possível consultar os feriados agora.</Text>}

        {/* Seletor de data */}
        {mostrarData && (
          Platform.OS === 'ios' ? (
            <View style={styles.seletorContainer}>
              <View style={styles.seletorHeader}>
                <TouchableOpacity onPress={() => setMostrarData(false)}><Text style={styles.seletorCancelar}>Cancelar</Text></TouchableOpacity>
                <Text style={styles.seletorTitulo}>Selecionar data</Text>
                <TouchableOpacity onPress={() => { setData(dataTemp); setMostrarData(false); }}><Text style={styles.seletorConfirmar}>Confirmar</Text></TouchableOpacity>
              </View>
              <DateTimePicker value={dataTemp} mode="date" display="spinner" onChange={(e, d) => { if (d) setDataTemp(d); }} minimumDate={new Date()} locale="pt-BR" textColor={cores.texto} />
            </View>
          ) : (
            <DateTimePicker value={dataTemp} mode="date" display="default" onChange={(e, d) => { setMostrarData(false); if (d) setData(d); }} minimumDate={new Date()} />
          )
        )}

        {/* Seletor de hora */}
        {mostrarHora && (
          Platform.OS === 'ios' ? (
            <View style={styles.seletorContainer}>
              <View style={styles.seletorHeader}>
                <TouchableOpacity onPress={() => setMostrarHora(false)}><Text style={styles.seletorCancelar}>Cancelar</Text></TouchableOpacity>
                <Text style={styles.seletorTitulo}>Selecionar hora</Text>
                <TouchableOpacity onPress={() => { setHora(horaTemp); setMostrarHora(false); }}><Text style={styles.seletorConfirmar}>Confirmar</Text></TouchableOpacity>
              </View>
              <DateTimePicker value={horaTemp} mode="time" display="spinner" onChange={(e, h) => { if (h) setHoraTemp(h); }} locale="pt-BR" textColor={cores.texto} />
            </View>
          ) : (
            <DateTimePicker value={horaTemp} mode="time" display="default" onChange={(e, h) => { setMostrarHora(false); if (h) setHora(h); }} />
          )
        )}

        {/* Antecipação e repetição */}
        <View style={styles.secao}>
          <TouchableOpacity style={styles.seletorBtn} onPress={() => setModalAntecipacao(true)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Feather name="bell" size={16} color={cores.textoClaro} />
              <Text style={styles.seletorLabel}>Lembrar antes</Text>
            </View>
            <Text style={styles.seletorValor}>{labelAntecipacao()} ›</Text>
          </TouchableOpacity>
          <View style={styles.divisor} />
          <TouchableOpacity style={styles.seletorBtn} onPress={() => setModalRepeticao(true)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Feather name="repeat" size={16} color={cores.textoClaro} />
              <Text style={styles.seletorLabel}>Repetir</Text>
            </View>
            <Text style={styles.seletorValor}>{labelRepeticao()} ›</Text>
          </TouchableOpacity>
        </View>

        {/* Prioridade */}
        <View style={styles.secao}>
          <Text style={styles.secaoTitulo}>Prioridade</Text>
          <View style={styles.prioridadeContainer}>
            {prioridades.map(p => (
              <TouchableOpacity key={p.id} style={[styles.prioridadeBtn, prioridade === p.id && { borderColor: p.cor, backgroundColor: p.cor }]} onPress={() => setPrioridade(prioridade === p.id ? null : p.id)}>
                <Feather name={p.id === 'alta' ? 'alert-circle' : p.id === 'media' ? 'alert-triangle' : 'info'} size={18} color={prioridade === p.id ? '#fff' : p.cor} />
                <Text style={[styles.prioridadeTexto, { color: prioridade === p.id ? '#fff' : p.cor }]}>{p.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Categoria e URL */}
        <View style={styles.secao}>
          <Text style={styles.secaoTitulo}>Categoria</Text>
          <TextInput style={styles.input} value={categoria} onChangeText={setCategoria} placeholder="Ex: Trabalho, Saúde" placeholderTextColor={cores.textoClaro} />
          <View style={styles.divisor} />
          <Text style={styles.secaoTitulo}>URL</Text>
          <TextInput style={styles.input} value={url} onChangeText={setUrl} placeholder="https://" placeholderTextColor={cores.textoClaro} keyboardType="url" autoCapitalize="none" />
        </View>
        {erros.url && <Text style={styles.textoErro}>{erros.url}</Text>}

        {/* FIX: texto do botão muda conforme o modo */}
        <BotaoPrincipal
          titulo={modoEdicao ? 'Atualizar lembrete' : 'Salvar lembrete'}
          tituloCarregando="Salvando..."
          carregando={carregando}
          onPress={handleSalvar}
          estilo={{ borderRadius: 14, marginTop: 8 }}
          corTexto="#FFFFFF"
        />
        <TouchableOpacity style={styles.botaoSecundario} onPress={() => navigation.goBack()}>
          <Text style={styles.botaoSecundarioTexto}>Cancelar</Text>
        </TouchableOpacity>
      </ScrollView>

      <ModalSelecaoOpcoes visivel={modalAntecipacao} titulo="Lembrar antes" opcoes={opcoesAntecipacao} valorAtual={antecipacao} onSelecionar={setAntecipacao} onFechar={() => setModalAntecipacao(false)} personalizado={antecipacaoPersonalizada} setPersonalizado={setAntecipacaoPersonalizada} unidades={unidadesAntecipacao} />
      <ModalSelecaoOpcoes visivel={modalRepeticao} titulo="Repetir" opcoes={opcoesRepeticao} valorAtual={repeticao} onSelecionar={setRepeticao} onFechar={() => setModalRepeticao(false)} personalizado={repeticaoPersonalizada} setPersonalizado={setRepeticaoPersonalizada} unidades={unidadesRepeticao} />
    </SafeAreaView>
  );
}
