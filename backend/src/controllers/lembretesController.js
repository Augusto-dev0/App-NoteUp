const ErroHttp = require('../utils/ErroHttp');
const {
  validarLembrete, validarConcluido, validarFiltrosLembretes, validarSubtarefa,
} = require('../utils/validacao');
const { lembreteParaApi, subtarefaParaApi } = require('../utils/mapeamento');
const lembreteModel = require('../models/lembreteModel');
const listaModel = require('../models/listaModel');
const subtarefaModel = require('../models/subtarefaModel');

const naoEncontrado = () => new ErroHttp(404, 'Lembrete não encontrado');
const naLixeira = () => new ErroHttp(404, 'Lembrete não encontrado na lixeira');

const paraApi = ({ linha, subtarefas }) => lembreteParaApi(linha, subtarefas);

// Confere se a lista informada existe e é do usuário (pode estar na lixeira).
async function conferirLista(listaId, usuarioId) {
  if (listaId === undefined || listaId === null) return;
  const lista = await listaModel.buscar(listaId, usuarioId, { incluirExcluidas: true });
  if (!lista) throw new ErroHttp(404, 'Lista não encontrada');
}

// GET /lembretes?busca=&prioridade=&listaId=&concluido=
async function listar(req, res) {
  const filtros = validarFiltrosLembretes(req.query);
  const itens = await lembreteModel.listar(req.usuarioId, filtros);
  res.json(itens.map(paraApi));
}

// GET /lembretes/lixeira
async function listarLixeira(req, res) {
  const itens = await lembreteModel.listarLixeira(req.usuarioId);
  res.json(itens.map(paraApi));
}

// GET /lembretes/:id
async function buscar(req, res) {
  const item = await lembreteModel.buscar(req.params.id, req.usuarioId);
  if (!item) throw naoEncontrado();
  res.json(paraApi(item));
}

// POST /lembretes
async function criar(req, res) {
  const dados = validarLembrete(req);
  await conferirLista(dados.listaId, req.usuarioId);
  const item = await lembreteModel.criar(req.usuarioId, dados);
  res.status(201).json(paraApi(item));
}

// PUT /lembretes/:id
async function atualizar(req, res) {
  const dados = validarLembrete(req, { parcial: true });
  if (!(await lembreteModel.buscar(req.params.id, req.usuarioId))) throw naoEncontrado();
  await conferirLista(dados.listaId, req.usuarioId);
  const item = await lembreteModel.atualizar(req.params.id, req.usuarioId, dados);
  res.json(paraApi(item));
}

// PATCH /lembretes/:id/concluir   corpo: { concluido: true|false }
async function concluir(req, res) {
  const concluido = validarConcluido(req);
  if (!(await lembreteModel.buscar(req.params.id, req.usuarioId))) throw naoEncontrado();
  const item = await lembreteModel.definirConcluido(req.params.id, req.usuarioId, concluido);
  res.json(paraApi(item));
}

// DELETE /lembretes/:id   (vai para a lixeira)
async function excluir(req, res) {
  if (!(await lembreteModel.moverParaLixeira(req.params.id, req.usuarioId))) throw naoEncontrado();
  res.status(204).end();
}

// PATCH /lembretes/:id/restaurar
async function restaurar(req, res) {
  if (!(await lembreteModel.restaurar(req.params.id, req.usuarioId))) throw naLixeira();
  res.json(paraApi(await lembreteModel.buscar(req.params.id, req.usuarioId)));
}

// DELETE /lembretes/:id/definitivo
async function excluirDefinitivo(req, res) {
  if (!(await lembreteModel.excluirDefinitivo(req.params.id, req.usuarioId))) throw naLixeira();
  res.status(204).end();
}

// DELETE /lembretes/lixeira
async function esvaziarLixeira(req, res) {
  await lembreteModel.esvaziarLixeira(req.usuarioId);
  res.status(204).end();
}

// POST /lembretes/:id/subtarefas
async function criarSubtarefa(req, res) {
  const { titulo } = validarSubtarefa(req);
  if (!(await lembreteModel.buscar(req.params.id, req.usuarioId))) throw naoEncontrado();
  const subtarefa = await subtarefaModel.criar(req.params.id, titulo);
  res.status(201).json(subtarefaParaApi(subtarefa));
}

module.exports = {
  listar, listarLixeira, buscar, criar, atualizar, concluir,
  excluir, restaurar, excluirDefinitivo, esvaziarLixeira, criarSubtarefa,
};
