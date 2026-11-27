const db = require('../config/db');

async function buscarPorEmail(email) {
  const [linhas] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
  return linhas[0] || null;
}

async function buscarPorId(id) {
  const [linhas] = await db.query('SELECT * FROM usuarios WHERE id = ?', [id]);
  return linhas[0] || null;
}

async function criar({ nome, email, senhaHash }) {
  const [resultado] = await db.query(
    'INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)',
    [nome, email, senhaHash]
  );
  return buscarPorId(resultado.insertId);
}

async function atualizar(id, dados) {
  await db.query('UPDATE usuarios SET ? WHERE id = ?', [dados, id]);
  return buscarPorId(id);
}

async function excluir(id) {
  // Listas, lembretes e subtarefas do usuário são apagados junto (ON DELETE CASCADE).
  await db.query('DELETE FROM usuarios WHERE id = ?', [id]);
}

module.exports = { buscarPorEmail, buscarPorId, criar, atualizar, excluir };
