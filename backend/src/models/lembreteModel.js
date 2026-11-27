const db = require('../config/db');
const { opcaoParaColunas } = require('../utils/mapeamento');
const subtarefaModel = require('./subtarefaModel');

// Converte os dados validados (formato da API) nas colunas da tabela.
function paraColunas(dados) {
  const colunas = {};
  if ('titulo' in dados) colunas.titulo = dados.titulo;
  if ('notas' in dados) colunas.notas = dados.notas;
  if ('categoria' in dados) colunas.categoria = dados.categoria;
  if ('url' in dados) colunas.url = dados.url;
  if ('prioridade' in dados) colunas.prioridade = dados.prioridade;
  if ('listaId' in dados) colunas.lista_id = dados.listaId;
  if ('dataHora' in dados) {
    colunas.data_hora = dados.dataHora.valor;
    colunas.tem_hora = dados.dataHora.temHora ? 1 : 0;
  }
  if ('antecipacao' in dados) Object.assign(colunas, opcaoParaColunas('antecipacao', dados.antecipacao));
  if ('repeticao' in dados) Object.assign(colunas, opcaoParaColunas('repeticao', dados.repeticao));
  return colunas;
}

// Junta cada lembrete com as suas subtarefas, usando uma consulta só para todas.
async function comSubtarefas(linhas) {
  const subtarefas = await subtarefaModel.listarDosLembretes(linhas.map((l) => l.id));
  return linhas.map((linha) => ({
    linha,
    subtarefas: subtarefas.filter((s) => s.lembrete_id === linha.id),
  }));
}

async function listar(usuarioId, filtros = {}) {
  const condicoes = ['usuario_id = ?', 'deletado_em IS NULL'];
  const valores = [usuarioId];

  if (filtros.busca) {
    condicoes.push('(titulo LIKE ? OR categoria LIKE ? OR notas LIKE ?)');
    const termo = `%${filtros.busca}%`;
    valores.push(termo, termo, termo);
  }
  if (filtros.prioridade) {
    condicoes.push('prioridade = ?');
    valores.push(filtros.prioridade);
  }
  if (filtros.listaId) {
    condicoes.push('lista_id = ?');
    valores.push(filtros.listaId);
  }
  if (filtros.concluido !== undefined) {
    condicoes.push('concluido = ?');
    valores.push(filtros.concluido ? 1 : 0);
  }

  const [linhas] = await db.query(
    `SELECT * FROM lembretes WHERE ${condicoes.join(' AND ')} ORDER BY id DESC`,
    valores
  );
  return comSubtarefas(linhas);
}

async function listarLixeira(usuarioId) {
  const [linhas] = await db.query(
    'SELECT * FROM lembretes WHERE usuario_id = ? AND deletado_em IS NOT NULL ORDER BY deletado_em DESC, id DESC',
    [usuarioId]
  );
  return comSubtarefas(linhas);
}

async function buscarLinha(id, usuarioId, { naLixeira = false } = {}) {
  const [linhas] = await db.query(
    `SELECT * FROM lembretes WHERE id = ? AND usuario_id = ? AND deletado_em IS ${naLixeira ? 'NOT NULL' : 'NULL'}`,
    [id, usuarioId]
  );
  return linhas[0] || null;
}

// Devolve { linha, subtarefas } ou null.
async function buscar(id, usuarioId, opcoes) {
  const linha = await buscarLinha(id, usuarioId, opcoes);
  if (!linha) return null;
  const [item] = await comSubtarefas([linha]);
  return item;
}

async function criar(usuarioId, dados) {
  const [resultado] = await db.query('INSERT INTO lembretes SET ?', [
    { usuario_id: usuarioId, ...paraColunas(dados) },
  ]);
  return buscar(resultado.insertId, usuarioId);
}

async function atualizar(id, usuarioId, dados) {
  await db.query('UPDATE lembretes SET ? WHERE id = ? AND usuario_id = ?', [paraColunas(dados), id, usuarioId]);
  return buscar(id, usuarioId);
}

async function definirConcluido(id, usuarioId, concluido) {
  await db.query('UPDATE lembretes SET concluido = ? WHERE id = ? AND usuario_id = ?', [concluido ? 1 : 0, id, usuarioId]);
  return buscar(id, usuarioId);
}

async function moverParaLixeira(id, usuarioId) {
  const [r] = await db.query(
    'UPDATE lembretes SET deletado_em = NOW() WHERE id = ? AND usuario_id = ? AND deletado_em IS NULL',
    [id, usuarioId]
  );
  return r.affectedRows > 0;
}

async function restaurar(id, usuarioId) {
  const [r] = await db.query(
    'UPDATE lembretes SET deletado_em = NULL WHERE id = ? AND usuario_id = ? AND deletado_em IS NOT NULL',
    [id, usuarioId]
  );
  return r.affectedRows > 0;
}

async function excluirDefinitivo(id, usuarioId) {
  const [r] = await db.query(
    'DELETE FROM lembretes WHERE id = ? AND usuario_id = ? AND deletado_em IS NOT NULL',
    [id, usuarioId]
  );
  return r.affectedRows > 0;
}

async function esvaziarLixeira(usuarioId) {
  await db.query('DELETE FROM lembretes WHERE usuario_id = ? AND deletado_em IS NOT NULL', [usuarioId]);
}

module.exports = {
  listar, listarLixeira, buscar, criar, atualizar, definirConcluido,
  moverParaLixeira, restaurar, excluirDefinitivo, esvaziarLixeira,
};
