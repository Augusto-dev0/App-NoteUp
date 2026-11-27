// Usado com router.param('id', validarId): garante que o :id da rota é um número inteiro.
const ErroHttp = require('../utils/ErroHttp');

function validarId(req, res, next, valor) {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErroHttp(400, 'Identificador inválido');
  }
  req.params.id = id;
  next();
}

module.exports = validarId;
