// Validação dos dados que chegam do app.
// Cada função devolve os dados já limpos e normalizados, ou lança um ErroHttp 400
// com a lista de campos errados: { erro: 'Dados inválidos', campos: { titulo: '...' } }.

const ErroHttp = require('./ErroHttp');

const PRIORIDADES = ['baixa', 'media', 'alta'];
const ANTECIPACOES = ['5min', '10min', '30min', '1h', '2h', '1d', '2d', '1s', '1m'];
const REPETICOES = ['hora', 'diario', 'diasSemana', 'fimSemana', 'semanal', 'quinzenal', 'mensal', '3meses', '6meses'];
const UNIDADES_ANTECIPACAO = ['minutos', 'horas', 'dias', 'semanas', 'meses'];
const UNIDADES_REPETICAO = ['horas', 'dias', 'semanas', 'meses'];

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REGEX_COR = /^#[0-9A-Fa-f]{6}$/;
const REGEX_ICONE = /^[a-z0-9-]+$/;
const REGEX_DATA_HORA = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/;
const TAMANHO_MAXIMO_FOTO = 6_000_000;

// ---------- utilitários ----------

function lerCorpo(req) {
  const corpo = req.body ?? {};
  if (typeof corpo !== 'object' || Array.isArray(corpo)) {
    throw new ErroHttp(400, 'Corpo da requisição inválido');
  }
  return corpo;
}

function lancarSeHouverErros(erros) {
  if (Object.keys(erros).length > 0) {
    throw new ErroHttp(400, 'Dados inválidos', erros);
  }
}

// Lê um campo de texto. Retorna undefined se o campo não foi enviado,
// null se veio vazio, ou o texto sem espaços nas pontas.
function lerTexto(corpo, campo, { obrigatorio = false, max, msgObrigatorio, parcial = false }, erros) {
  const bruto = corpo[campo];

  if (bruto === undefined) {
    if (obrigatorio && !parcial) erros[campo] = msgObrigatorio;
    return undefined;
  }
  if (bruto !== null && typeof bruto !== 'string') {
    erros[campo] = 'Valor inválido';
    return undefined;
  }

  const texto = bruto === null ? '' : bruto.trim();
  if (texto === '') {
    if (obrigatorio) erros[campo] = msgObrigatorio;
    return null;
  }
  if (max && texto.length > max) {
    erros[campo] = `Máximo de ${max} caracteres`;
    return undefined;
  }
  return texto;
}

function lerInteiroPositivo(valor) {
  const numero = typeof valor === 'string' && valor.trim() !== '' ? Number(valor) : valor;
  return Number.isInteger(numero) && numero > 0 ? numero : null;
}

// Aceita "AAAA-MM-DD" ou "AAAA-MM-DDTHH:mm[:ss]" e confere se a data existe de verdade.
function lerDataHora(valor, erros) {
  const partes = typeof valor === 'string' ? REGEX_DATA_HORA.exec(valor.trim()) : null;
  if (!partes) {
    erros.dataHora = 'Data inválida. Use AAAA-MM-DD ou AAAA-MM-DDTHH:mm:ss';
    return undefined;
  }

  const [, ano, mes, dia, hora, minuto, segundo] = partes;
  const temHora = hora !== undefined;
  const h = Number(hora ?? 0);
  const m = Number(minuto ?? 0);
  const s = Number(segundo ?? 0);

  const teste = new Date(Date.UTC(Number(ano), Number(mes) - 1, Number(dia), h, m, s));
  const existe =
    teste.getUTCFullYear() === Number(ano) &&
    teste.getUTCMonth() === Number(mes) - 1 &&
    teste.getUTCDate() === Number(dia) &&
    h < 24 && m < 60 && s < 60;
  if (!existe) {
    erros.dataHora = 'Data ou hora inexistente';
    return undefined;
  }

  const pad = (n) => String(n).padStart(2, '0');
  return {
    valor: `${ano}-${mes}-${dia} ${pad(h)}:${pad(m)}:${pad(s)}`,
    temHora,
  };
}

// antecipacao / repeticao: id da opção, objeto { valor, unidade } ou null.
function lerOpcao(valor, campo, idsValidos, unidadesValidas, erros) {
  if (valor === null) return null;

  if (typeof valor === 'string') {
    if (idsValidos.includes(valor)) return valor;
    erros[campo] = 'Opção inválida';
    return undefined;
  }

  if (typeof valor === 'object' && !Array.isArray(valor)) {
    const numero = lerInteiroPositivo(valor.valor);
    if (numero === null || numero > 999) {
      erros[campo] = 'O valor personalizado deve ser um número inteiro entre 1 e 999';
      return undefined;
    }
    if (!unidadesValidas.includes(valor.unidade)) {
      erros[campo] = `Unidade inválida. Use: ${unidadesValidas.join(', ')}`;
      return undefined;
    }
    return { valor: numero, unidade: valor.unidade };
  }

  erros[campo] = 'Opção inválida';
  return undefined;
}

// ---------- usuário ----------

function validarCadastro(req) {
  const corpo = lerCorpo(req);
  const erros = {};

  const nome = lerTexto(corpo, 'nome', { obrigatorio: true, max: 100, msgObrigatorio: 'Nome obrigatório' }, erros);
  const email = lerTexto(corpo, 'email', { obrigatorio: true, max: 70, msgObrigatorio: 'Email obrigatório' }, erros);
  if (email && !REGEX_EMAIL.test(email)) erros.email = 'Email inválido';

  const senha = corpo.senha;
  if (typeof senha !== 'string' || senha === '') erros.senha = 'Senha obrigatória';
  else if (senha.length < 6) erros.senha = 'Mínimo 6 caracteres';
  else if (senha.length > 72) erros.senha = 'Máximo de 72 caracteres';

  lancarSeHouverErros(erros);
  return { nome, email: email.toLowerCase(), senha };
}

function validarLogin(req) {
  const corpo = lerCorpo(req);
  const erros = {};

  const email = lerTexto(corpo, 'email', { obrigatorio: true, msgObrigatorio: 'Email obrigatório' }, erros);
  if (typeof corpo.senha !== 'string' || corpo.senha === '') erros.senha = 'Senha obrigatória';

  lancarSeHouverErros(erros);
  return { email: email.toLowerCase(), senha: corpo.senha };
}

function validarPerfil(req) {
  const corpo = lerCorpo(req);
  const erros = {};
  const dados = {};

  const nome = lerTexto(corpo, 'nome', { obrigatorio: true, max: 100, msgObrigatorio: 'Nome obrigatório', parcial: true }, erros);
  if (nome !== undefined) dados.nome = nome;

  if (corpo.foto !== undefined) {
    if (corpo.foto === null) {
      dados.foto = null;
    } else if (
      typeof corpo.foto !== 'string' ||
      !corpo.foto.startsWith('data:image/') ||
      corpo.foto.length > TAMANHO_MAXIMO_FOTO
    ) {
      erros.foto = 'Foto inválida ou grande demais';
    } else {
      dados.foto = corpo.foto;
    }
  }

  lancarSeHouverErros(erros);
  if (Object.keys(dados).length === 0) throw new ErroHttp(400, 'Nenhum dado para atualizar');
  return dados;
}

// ---------- lista ----------

function validarLista(req, { parcial = false } = {}) {
  const corpo = lerCorpo(req);
  const erros = {};
  const dados = {};

  const nome = lerTexto(corpo, 'nome', { obrigatorio: true, max: 60, msgObrigatorio: 'Digite um nome para a lista', parcial }, erros);
  if (nome !== undefined) dados.nome = nome;

  if (corpo.cor === undefined) {
    if (!parcial) erros.cor = 'Cor obrigatória';
  } else if (typeof corpo.cor !== 'string' || !REGEX_COR.test(corpo.cor)) {
    erros.cor = 'Cor inválida. Use o formato #RRGGBB';
  } else {
    dados.cor = corpo.cor;
  }

  if (corpo.icone === undefined) {
    if (!parcial) dados.icone = 'list';
  } else if (typeof corpo.icone !== 'string' || !REGEX_ICONE.test(corpo.icone) || corpo.icone.length > 30) {
    erros.icone = 'Ícone inválido';
  } else {
    dados.icone = corpo.icone;
  }

  lancarSeHouverErros(erros);
  if (parcial && Object.keys(dados).length === 0) throw new ErroHttp(400, 'Nenhum dado para atualizar');
  return dados;
}

// ---------- lembrete ----------

// Com parcial = true (usado no PUT) só os campos enviados são validados e devolvidos.
function validarLembrete(req, { parcial = false } = {}) {
  const corpo = lerCorpo(req);
  const erros = {};
  const dados = {};

  const titulo = lerTexto(corpo, 'titulo', { obrigatorio: true, max: 150, msgObrigatorio: 'Título obrigatório', parcial }, erros);
  if (titulo !== undefined) dados.titulo = titulo;

  const notas = lerTexto(corpo, 'notas', { max: 5000 }, erros);
  if (notas !== undefined) dados.notas = notas;

  const categoria = lerTexto(corpo, 'categoria', { max: 50 }, erros);
  if (categoria !== undefined) dados.categoria = categoria;

  const url = lerTexto(corpo, 'url', { max: 500 }, erros);
  if (url !== undefined) {
    if (url !== null && !/^https?:\/\/\S+$/i.test(url)) erros.url = 'URL inválida, comece com http:// ou https://';
    else dados.url = url;
  }

  if (corpo.dataHora === undefined) {
    if (!parcial) erros.dataHora = 'Data obrigatória';
  } else {
    const dataHora = lerDataHora(corpo.dataHora, erros);
    if (dataHora) dados.dataHora = dataHora;
  }

  if (corpo.prioridade !== undefined) {
    if (corpo.prioridade === null || corpo.prioridade === '') dados.prioridade = null;
    else if (PRIORIDADES.includes(corpo.prioridade)) dados.prioridade = corpo.prioridade;
    else erros.prioridade = 'Prioridade inválida. Use: baixa, media ou alta';
  }

  if (corpo.listaId !== undefined) {
    if (corpo.listaId === null) dados.listaId = null;
    else {
      const id = lerInteiroPositivo(corpo.listaId);
      if (id === null) erros.listaId = 'Lista inválida';
      else dados.listaId = id;
    }
  }

  if (corpo.antecipacao !== undefined) {
    const opcao = lerOpcao(corpo.antecipacao, 'antecipacao', ANTECIPACOES, UNIDADES_ANTECIPACAO, erros);
    if (opcao !== undefined) dados.antecipacao = opcao;
  }
  if (corpo.repeticao !== undefined) {
    const opcao = lerOpcao(corpo.repeticao, 'repeticao', REPETICOES, UNIDADES_REPETICAO, erros);
    if (opcao !== undefined) dados.repeticao = opcao;
  }

  lancarSeHouverErros(erros);
  if (parcial && Object.keys(dados).length === 0) throw new ErroHttp(400, 'Nenhum dado para atualizar');
  return dados;
}

function validarConcluido(req) {
  const corpo = lerCorpo(req);
  if (typeof corpo.concluido !== 'boolean') {
    throw new ErroHttp(400, 'Dados inválidos', { concluido: 'Envie true ou false' });
  }
  return corpo.concluido;
}

// ---------- subtarefa ----------

function validarSubtarefa(req, { parcial = false } = {}) {
  const corpo = lerCorpo(req);
  const erros = {};
  const dados = {};

  const titulo = lerTexto(corpo, 'titulo', { obrigatorio: true, max: 150, msgObrigatorio: 'Título da subtarefa obrigatório', parcial }, erros);
  if (titulo !== undefined) dados.titulo = titulo;

  if (corpo.concluida !== undefined) {
    if (typeof corpo.concluida !== 'boolean') erros.concluida = 'Envie true ou false';
    else dados.concluida = corpo.concluida;
  }

  lancarSeHouverErros(erros);
  if (parcial && Object.keys(dados).length === 0) throw new ErroHttp(400, 'Nenhum dado para atualizar');
  return dados;
}

// ---------- filtros da listagem de lembretes ----------

function validarFiltrosLembretes(query) {
  const erros = {};
  const filtros = {};

  if (query.busca !== undefined && String(query.busca).trim() !== '') filtros.busca = String(query.busca).trim();

  if (query.prioridade !== undefined) {
    if (!PRIORIDADES.includes(query.prioridade)) erros.prioridade = 'Prioridade inválida';
    else filtros.prioridade = query.prioridade;
  }

  if (query.listaId !== undefined) {
    const id = lerInteiroPositivo(query.listaId);
    if (id === null) erros.listaId = 'Lista inválida';
    else filtros.listaId = id;
  }

  if (query.concluido !== undefined) {
    if (query.concluido !== 'true' && query.concluido !== 'false') erros.concluido = 'Use true ou false';
    else filtros.concluido = query.concluido === 'true';
  }

  lancarSeHouverErros(erros);
  return filtros;
}

module.exports = {
  lerCorpo,
  validarCadastro,
  validarLogin,
  validarPerfil,
  validarLista,
  validarLembrete,
  validarConcluido,
  validarSubtarefa,
  validarFiltrosLembretes,
};
