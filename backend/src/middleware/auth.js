// Exige um token JWT válido no header "Authorization: Bearer <token>".
// Se estiver tudo certo, coloca o id do usuário em req.usuarioId.
const jwt = require('jsonwebtoken');
const ErroHttp = require('../utils/ErroHttp');

function autenticar(req, res, next) {
  const cabecalho = req.headers.authorization || '';
  const [tipo, token] = cabecalho.split(' ');

  if (tipo !== 'Bearer' || !token) {
    throw new ErroHttp(401, 'Faça login para continuar');
  }

  try {
    const dados = jwt.verify(token, process.env.JWT_SECRET);
    req.usuarioId = Number(dados.sub);
    next();
  } catch {
    throw new ErroHttp(401, 'Sessão expirada. Faça login novamente');
  }
}

module.exports = autenticar;
