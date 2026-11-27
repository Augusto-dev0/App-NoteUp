// Último passo da cadeia: transforma qualquer erro em uma resposta JSON padronizada.
const ErroHttp = require('../utils/ErroHttp');

function rotaNaoEncontrada(req, res) {
  res.status(404).json({ erro: 'Rota não encontrada' });
}

// eslint-disable-next-line no-unused-vars
function tratarErros(err, req, res, next) {
  if (err instanceof ErroHttp) {
    const corpo = { erro: err.message };
    if (err.campos) corpo.campos = err.campos;
    return res.status(err.status).json(corpo);
  }

  // JSON mal formatado no corpo da requisição
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido' });
  }
  // Corpo maior que o limite (por exemplo, foto muito grande)
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ erro: 'Requisição grande demais' });
  }
  // Email repetido que escapou da checagem (duas requisições ao mesmo tempo)
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ erro: 'Este registro já existe' });
  }

  // Qualquer outra coisa é erro nosso. Detalhes só no console, nunca na resposta.
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor. Tente novamente' });
}

module.exports = { rotaNaoEncontrada, tratarErros };
