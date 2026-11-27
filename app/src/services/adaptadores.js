// Converte os dados entre o formato da API e o formato que as telas já usavam.
// Assim as telas continuam trabalhando com ids em texto e datas como "03/12/2026 20:00".
import { isoParaTexto, textoParaIso } from '../utils/datas';

// ---------- da API para o app ----------

export function usuarioDaApi(u) {
  return { id: String(u.id), nome: u.nome, email: u.email, foto: u.foto ?? null };
}

export function listaDaApi(l) {
  return { id: String(l.id), nome: l.nome, cor: l.cor, icone: l.icone, excluidoEm: l.excluidoEm ?? null };
}

export function subtarefaDaApi(s) {
  return { id: String(s.id), titulo: s.titulo, concluida: Boolean(s.concluida) };
}

export function lembreteDaApi(l) {
  return {
    id: String(l.id),
    titulo: l.titulo,
    notas: l.notas ?? '',
    dataHora: isoParaTexto(l.dataHora),
    categoria: l.categoria ?? '',
    url: l.url ?? '',
    prioridade: l.prioridade ?? null,
    listaId: l.listaId != null ? String(l.listaId) : null,
    antecipacao: l.antecipacao ?? null,
    repeticao: l.repeticao ?? null,
    concluido: Boolean(l.concluido),
    subtarefas: (l.subtarefas ?? []).map(subtarefaDaApi),
    excluidoEm: l.excluidoEm ?? null,
  };
}

// ---------- do app para a API ----------

// "Personalizado" vem da tela com o valor em texto ("3"). Sem valor, vira "sem opção".
function opcaoParaApi(opcao) {
  if (opcao === 'personalizado') return null; // escolheu "personalizado" mas não definiu o intervalo
  if (opcao && typeof opcao === 'object') {
    const valor = Number(opcao.valor);
    return valor > 0 ? { valor, unidade: opcao.unidade } : null;
  }
  return opcao ?? null;
}

export function lembreteParaApi(dados) {
  const corpo = {};
  if ('titulo' in dados) corpo.titulo = dados.titulo;
  if ('notas' in dados) corpo.notas = dados.notas;
  if ('categoria' in dados) corpo.categoria = dados.categoria;
  if ('url' in dados) corpo.url = dados.url;
  if ('prioridade' in dados) corpo.prioridade = dados.prioridade;
  if ('dataHora' in dados) corpo.dataHora = textoParaIso(dados.dataHora);
  if ('listaId' in dados) corpo.listaId = dados.listaId != null ? Number(dados.listaId) : null;
  if ('antecipacao' in dados) corpo.antecipacao = opcaoParaApi(dados.antecipacao);
  if ('repeticao' in dados) corpo.repeticao = opcaoParaApi(dados.repeticao);
  return corpo;
}
