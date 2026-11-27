// Funções que convertem entre o formato do banco (snake_case) e o da API (camelCase).

// "2026-12-03 20:00:00" -> "2026-12-03T20:00:00"
const paraIso = (texto) => (texto ? texto.replace(' ', 'T') : null);

// antecipacao / repeticao na API: "30min" | { valor, unidade } | null
// No banco: três colunas (<prefixo>, <prefixo>_valor, <prefixo>_unidade).
function opcaoParaColunas(prefixo, opcao) {
  const colunas = {
    [prefixo]: null,
    [`${prefixo}_valor`]: null,
    [`${prefixo}_unidade`]: null,
  };
  if (opcao === null || opcao === undefined) return colunas;
  if (typeof opcao === 'object') {
    colunas[prefixo] = 'personalizado';
    colunas[`${prefixo}_valor`] = opcao.valor;
    colunas[`${prefixo}_unidade`] = opcao.unidade;
  } else {
    colunas[prefixo] = opcao;
  }
  return colunas;
}

function opcaoDaLinha(linha, prefixo) {
  if (!linha[prefixo]) return null;
  if (linha[prefixo] === 'personalizado') {
    return { valor: linha[`${prefixo}_valor`], unidade: linha[`${prefixo}_unidade`] };
  }
  return linha[prefixo];
}

function usuarioParaApi(linha) {
  return {
    id: linha.id,
    nome: linha.nome,
    email: linha.email,
    foto: linha.foto ?? null,
    criadoEm: paraIso(linha.criado_em),
  };
}

function listaParaApi(linha) {
  const lista = {
    id: linha.id,
    nome: linha.nome,
    cor: linha.cor,
    icone: linha.icone,
    criadoEm: paraIso(linha.criado_em),
  };
  if (linha.deletado_em) lista.excluidoEm = paraIso(linha.deletado_em);
  return lista;
}

function subtarefaParaApi(linha) {
  return { id: linha.id, titulo: linha.titulo, concluida: Boolean(linha.concluida) };
}

function lembreteParaApi(linha, subtarefas = []) {
  const lembrete = {
    id: linha.id,
    titulo: linha.titulo,
    notas: linha.notas,
    // Se o usuário escolheu só a data, devolvemos só "AAAA-MM-DD".
    dataHora: linha.tem_hora ? paraIso(linha.data_hora) : linha.data_hora.slice(0, 10),
    categoria: linha.categoria,
    url: linha.url,
    prioridade: linha.prioridade,
    listaId: linha.lista_id,
    antecipacao: opcaoDaLinha(linha, 'antecipacao'),
    repeticao: opcaoDaLinha(linha, 'repeticao'),
    concluido: Boolean(linha.concluido),
    subtarefas: subtarefas.map(subtarefaParaApi),
    criadoEm: paraIso(linha.criado_em),
    atualizadoEm: paraIso(linha.atualizado_em),
  };
  if (linha.deletado_em) lembrete.excluidoEm = paraIso(linha.deletado_em);
  return lembrete;
}

module.exports = {
  opcaoParaColunas,
  usuarioParaApi,
  listaParaApi,
  subtarefaParaApi,
  lembreteParaApi,
};
