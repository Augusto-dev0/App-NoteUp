const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const ErroHttp = require('../utils/ErroHttp');
const { validarCadastro, validarLogin } = require('../utils/validacao');
const { usuarioParaApi } = require('../utils/mapeamento');
const usuarioModel = require('../models/usuarioModel');

function gerarToken(usuario) {
  return jwt.sign({ sub: String(usuario.id) }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// POST /auth/cadastro
async function cadastrar(req, res) {
  const { nome, email, senha } = validarCadastro(req);

  if (await usuarioModel.buscarPorEmail(email)) {
    throw new ErroHttp(409, 'Este email já está cadastrado');
  }

  const senhaHash = await bcrypt.hash(senha, 10);
  const usuario = await usuarioModel.criar({ nome, email, senhaHash });

  res.status(201).json({ token: gerarToken(usuario), usuario: usuarioParaApi(usuario) });
}

// POST /auth/login
async function entrar(req, res) {
  const { email, senha } = validarLogin(req);

  const usuario = await usuarioModel.buscarPorEmail(email);
  const senhaCorreta = usuario && (await bcrypt.compare(senha, usuario.senha_hash));

  // Mesma mensagem para email inexistente e senha errada, para não revelar quais emails existem.
  if (!senhaCorreta) throw new ErroHttp(401, 'Email ou senha incorretos');

  res.json({ token: gerarToken(usuario), usuario: usuarioParaApi(usuario) });
}

module.exports = { cadastrar, entrar };
