const db = require('../config/db');

async function listar(usuarioId) {
  const [linhas] = await db.query(
    'SELECT * FROM listas WHERE usuario_id = ? AND deletado_em IS NULL ORDER BY id ASC',
    [usuarioId]
  );
  return linhas;
}

async function listarLixeira(usuarioId) {
  const [linhas] = await db.query(
    'SELECT * FROM listas WHERE usuario_id = ? AND deletado_em IS NOT NULL ORDER BY deletado_em DESC, id DESC',
    [usuarioId]
  );
  return linhas;
}

// Busca uma lista do usuário. Por padrão só as que não estão na lixeira.
async function buscar(id, usuarioId, { incluirExcluidas = false } = {}) {
  const [linhas] = await db.query(
    `SELECT * FROM listas WHERE id = ? AND usuario_id = ?${incluirExcluidas ? '' : ' AND deletado_em IS NULL'}`,
    [id, usuarioId]
  );
  return linhas[0] || null;
}

async function criar(usuarioId, { nome, cor, icone }) {
  const [resultado] = await db.query(
    'INSERT INTO listas (usuario_id, nome, cor, icone) VALUES (?, ?, ?, ?)',
    [usuarioId, nome, cor, icone]
  );
  return buscar(resultado.insertId, usuarioId);
}

async function atualizar(id, usuarioId, dados) {
  await db.query('UPDATE listas SET ? WHERE id = ? AND usuario_id = ?', [dados, id, usuarioId]);
  return buscar(id, usuarioId);
}

// As funções abaixo devolvem true se alguma linha foi alterada.
async function moverParaLixeira(id, usuarioId) {
  const [r] = await db.query(
    'UPDATE listas SET deletado_em = NOW() WHERE id = ? AND usuario_id = ? AND deletado_em IS NULL',
    [id, usuarioId]
  );
  return r.affectedRows > 0;
}

async function restaurar(id, usuarioId) {
  const [r] = await db.query(
    'UPDATE listas SET deletado_em = NULL WHERE id = ? AND usuario_id = ? AND deletado_em IS NOT NULL',
    [id, usuarioId]
  );
  return r.affectedRows > 0;
}

async function excluirDefinitivo(id, usuarioId) {
  // Os lembretes da lista ficam sem lista (ON DELETE SET NULL).
  const [r] = await db.query(
    'DELETE FROM listas WHERE id = ? AND usuario_id = ? AND deletado_em IS NOT NULL',
    [id, usuarioId]
  );
  return r.affectedRows > 0;
}

async function esvaziarLixeira(usuarioId) {
  await db.query('DELETE FROM listas WHERE usuario_id = ? AND deletado_em IS NOT NULL', [usuarioId]);
}

module.exports = {
  listar, listarLixeira, buscar, criar, atualizar,
  moverParaLixeira, restaurar, excluirDefinitivo, esvaziarLixeira,
};
