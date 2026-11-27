const ErroHttp = require('../utils/ErroHttp');
const { validarSubtarefa } = require('../utils/validacao');
const { subtarefaParaApi } = require('../utils/mapeamento');
const subtarefaModel = require('../models/subtarefaModel');

const naoEncontrada = () => new ErroHttp(404, 'Subtarefa não encontrada');

// PATCH /subtarefas/:id   corpo: { titulo?, concluida? }
async function atualizar(req, res) {
  const dados = validarSubtarefa(req, { parcial: true });
  if (!(await subtarefaModel.buscar(req.params.id, req.usuarioId))) throw naoEncontrada();
  const subtarefa = await subtarefaModel.atualizar(req.params.id, dados);
  res.json(subtarefaParaApi(subtarefa));
}

// DELETE /subtarefas/:id
async function excluir(req, res) {
  if (!(await subtarefaModel.buscar(req.params.id, req.usuarioId))) throw naoEncontrada();
  await subtarefaModel.excluir(req.params.id);
  res.status(204).end();
}

module.exports = { atualizar, excluir };
