// Erro com código HTTP. Quando lançado em qualquer parte da API,
// o middleware de erros transforma em resposta JSON { erro, campos? }.
class ErroHttp extends Error {
  constructor(status, mensagem, campos) {
    super(mensagem);
    this.status = status;
    this.campos = campos;
  }
}

module.exports = ErroHttp;
