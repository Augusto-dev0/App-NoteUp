const db = require('../config/db');

async function listarDosLembretes(idsLembretes) {
  if (idsLembretes.length === 0) return [];
  const [linhas] = await db.query(
    'SELECT * FROM subtarefas WHERE lembrete_id IN (?) ORDER BY id ASC',
    [idsLembretes]
  );
  return linhas;
}

// Busca a subtarefa só se o lembrete dela pertencer ao usuário.
async function buscar(id, usuarioId) {
  const [linhas] = await db.query(
    `SELECT s.* FROM subtarefas s
       JOIN lembretes l ON l.id = s.lembrete_id
      WHERE s.id = ? AND l.usuario_id = ?`,
    [id, usuarioId]
  );
  return linhas[0] || null;
}

async function criar(lembreteId, titulo) {
  const [resultado] = await db.query(
    'INSERT INTO subtarefas (lembrete_id, titulo) VALUES (?, ?)',
    [lembreteId, titulo]
  );
  const [linhas] = await db.query('SELECT * FROM subtarefas WHERE id = ?', [resultado.insertId]);
  return linhas[0];
}

async function atualizar(id, dados) {
  await db.query('UPDATE subtarefas SET ? WHERE id = ?', [dados, id]);
  const [linhas] = await db.query('SELECT * FROM subtarefas WHERE id = ?', [id]);
  return linhas[0];
}

async function excluir(id) {
  await db.query('DELETE FROM subtarefas WHERE id = ?', [id]);
}

module.exports = { listarDosLembretes, buscar, criar, atualizar, excluir };
