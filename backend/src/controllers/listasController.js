const ErroHttp = require('../utils/ErroHttp');
const { validarLista } = require('../utils/validacao');
const { listaParaApi } = require('../utils/mapeamento');
const listaModel = require('../models/listaModel');

const naoEncontrada = () => new ErroHttp(404, 'Lista não encontrada');

// GET /listas
async function listar(req, res) {
  const listas = await listaModel.listar(req.usuarioId);
  res.json(listas.map(listaParaApi));
}

// POST /listas
async function criar(req, res) {
  const dados = validarLista(req);
  const lista = await listaModel.criar(req.usuarioId, dados);
  res.status(201).json(listaParaApi(lista));
}

// PUT /listas/:id
async function atualizar(req, res) {
  const dados = validarLista(req, { parcial: true });
  if (!(await listaModel.buscar(req.params.id, req.usuarioId))) throw naoEncontrada();
  const lista = await listaModel.atualizar(req.params.id, req.usuarioId, dados);
  res.json(listaParaApi(lista));
}

// DELETE /listas/:id   (vai para a lixeira)
async function excluir(req, res) {
  if (!(await listaModel.moverParaLixeira(req.params.id, req.usuarioId))) throw naoEncontrada();
  res.status(204).end();
}

// GET /listas/lixeira
async function listarLixeira(req, res) {
  const listas = await listaModel.listarLixeira(req.usuarioId);
  res.json(listas.map(listaParaApi));
}

// PATCH /listas/:id/restaurar
async function restaurar(req, res) {
  if (!(await listaModel.restaurar(req.params.id, req.usuarioId))) {
    throw new ErroHttp(404, 'Lista não encontrada na lixeira');
  }
  res.json(listaParaApi(await listaModel.buscar(req.params.id, req.usuarioId)));
}

// DELETE /listas/:id/definitivo
async function excluirDefinitivo(req, res) {
  if (!(await listaModel.excluirDefinitivo(req.params.id, req.usuarioId))) {
    throw new ErroHttp(404, 'Lista não encontrada na lixeira');
  }
  res.status(204).end();
}

// DELETE /listas/lixeira
async function esvaziarLixeira(req, res) {
  await listaModel.esvaziarLixeira(req.usuarioId);
  res.status(204).end();
}

module.exports = { listar, criar, atualizar, excluir, listarLixeira, restaurar, excluirDefinitivo, esvaziarLixeira };
