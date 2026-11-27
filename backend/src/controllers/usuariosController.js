const bcrypt = require('bcryptjs');
const ErroHttp = require('../utils/ErroHttp');
const { lerCorpo, validarPerfil } = require('../utils/validacao');
const { usuarioParaApi } = require('../utils/mapeamento');
const usuarioModel = require('../models/usuarioModel');

async function buscarLogado(req) {
  const usuario = await usuarioModel.buscarPorId(req.usuarioId);
  // O token pode ser de uma conta que já foi excluída.
  if (!usuario) throw new ErroHttp(401, 'Sessão expirada. Faça login novamente');
  return usuario;
}

// GET /usuarios/me
async function perfil(req, res) {
  res.json(usuarioParaApi(await buscarLogado(req)));
}

// PUT /usuarios/me
async function atualizarPerfil(req, res) {
  await buscarLogado(req);
  const dados = validarPerfil(req);
  const usuario = await usuarioModel.atualizar(req.usuarioId, dados);
  res.json(usuarioParaApi(usuario));
}

// DELETE /usuarios/me   corpo: { senha }
async function excluirConta(req, res) {
  const usuario = await buscarLogado(req);
  const { senha } = lerCorpo(req);

  if (typeof senha !== 'string' || !(await bcrypt.compare(senha, usuario.senha_hash))) {
    throw new ErroHttp(401, 'Senha incorreta');
  }

  await usuarioModel.excluir(req.usuarioId);
  res.status(204).end();
}

module.exports = { perfil, atualizarPerfil, excluirConta };
