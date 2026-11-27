// Testes de integração: sobem a API de verdade e conversam com o banco real.
// Para rodar: configure o .env, crie o banco (npm run banco) e use "npm test".
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'segredo-de-teste';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../src/app');
const db = require('../src/config/db');

let servidor;
let base;

before(async () => {
  await new Promise((resolve) => {
    servidor = app.listen(0, resolve);
  });
  base = `http://127.0.0.1:${servidor.address().port}`;
});

after(async () => {
  await new Promise((resolve) => servidor.close(resolve));
  await db.end();
});

async function chamar(metodo, caminho, corpo, token) {
  const resposta = await fetch(base + caminho, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  const texto = await resposta.text();
  return { status: resposta.status, corpo: texto ? JSON.parse(texto) : null };
}

async function criarConta(prefixo) {
  const email = `${prefixo}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@teste.com`;
  const r = await chamar('POST', '/auth/cadastro', { nome: `Teste ${prefixo}`, email, senha: '123456' });
  assert.equal(r.status, 201);
  return { email, token: r.corpo.token, usuario: r.corpo.usuario };
}

// ------------------------------------------------------------------

test('GET /saude responde ok', async () => {
  const r = await chamar('GET', '/saude');
  assert.equal(r.status, 200);
  assert.equal(r.corpo.status, 'ok');
});

test('rota inexistente: 401 sem login e 404 em JSON com login', async () => {
  assert.equal((await chamar('GET', '/nada')).status, 401);

  const conta = await criarConta('rota');
  const r = await chamar('GET', '/nada', undefined, conta.token);
  assert.equal(r.status, 404);
  assert.ok(r.corpo.erro);
  await chamar('DELETE', '/usuarios/me', { senha: '123456' }, conta.token);
});

test('autenticação: cadastro, login e proteção das rotas', async () => {
  const conta = await criarConta('auth');

  // cadastro repetido -> 409
  const repetido = await chamar('POST', '/auth/cadastro', { nome: 'X', email: conta.email, senha: '123456' });
  assert.equal(repetido.status, 409);

  // cadastro inválido -> 400 com os campos errados
  const invalido = await chamar('POST', '/auth/cadastro', { nome: '', email: 'sem-arroba', senha: '123' });
  assert.equal(invalido.status, 400);
  assert.ok(invalido.corpo.campos.nome && invalido.corpo.campos.email && invalido.corpo.campos.senha);

  // login correto / senha errada / email inexistente
  const ok = await chamar('POST', '/auth/login', { email: conta.email, senha: '123456' });
  assert.equal(ok.status, 200);
  assert.ok(ok.corpo.token);
  assert.equal(ok.corpo.usuario.senha_hash, undefined, 'nunca devolver o hash da senha');

  const errada = await chamar('POST', '/auth/login', { email: conta.email, senha: 'errada1' });
  assert.equal(errada.status, 401);
  const inexistente = await chamar('POST', '/auth/login', { email: 'ninguem@teste.com', senha: '123456' });
  assert.equal(inexistente.status, 401);
  assert.equal(errada.corpo.erro, inexistente.corpo.erro);

  // sem token / token falso -> 401
  assert.equal((await chamar('GET', '/lembretes')).status, 401);
  assert.equal((await chamar('GET', '/lembretes', undefined, 'token-falso')).status, 401);

  await chamar('DELETE', '/usuarios/me', { senha: '123456' }, conta.token);
});

test('perfil: consultar, atualizar nome e foto, excluir conta', async () => {
  const conta = await criarConta('perfil');

  const me = await chamar('GET', '/usuarios/me', undefined, conta.token);
  assert.equal(me.status, 200);
  assert.equal(me.corpo.email, conta.email);

  const foto = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==';
  const atualizado = await chamar('PUT', '/usuarios/me', { nome: 'Novo Nome', foto }, conta.token);
  assert.equal(atualizado.status, 200);
  assert.equal(atualizado.corpo.nome, 'Novo Nome');
  assert.equal(atualizado.corpo.foto, foto);

  assert.equal((await chamar('PUT', '/usuarios/me', { nome: '   ' }, conta.token)).status, 400);
  assert.equal((await chamar('PUT', '/usuarios/me', { foto: 'texto-qualquer' }, conta.token)).status, 400);
  assert.equal((await chamar('PUT', '/usuarios/me', {}, conta.token)).status, 400);

  const removida = await chamar('PUT', '/usuarios/me', { foto: null }, conta.token);
  assert.equal(removida.corpo.foto, null);

  // excluir conta exige a senha certa
  assert.equal((await chamar('DELETE', '/usuarios/me', { senha: 'errada' }, conta.token)).status, 401);
  assert.equal((await chamar('DELETE', '/usuarios/me', { senha: '123456' }, conta.token)).status, 204);
  assert.equal((await chamar('POST', '/auth/login', { email: conta.email, senha: '123456' })).status, 401);
  // o token antigo deixa de valer porque a conta não existe mais
  assert.equal((await chamar('GET', '/usuarios/me', undefined, conta.token)).status, 401);
});

test('listas: CRUD completo com lixeira', async () => {
  const conta = await criarConta('listas');
  const t = conta.token;

  const criada = await chamar('POST', '/listas', { nome: '  Faculdade ', cor: '#3949AB', icone: 'book' }, t);
  assert.equal(criada.status, 201);
  assert.equal(criada.corpo.nome, 'Faculdade');
  const id = criada.corpo.id;

  assert.equal((await chamar('POST', '/listas', { nome: '', cor: 'azul' }, t)).status, 400);

  const lista = await chamar('GET', '/listas', undefined, t);
  assert.equal(lista.corpo.length, 1);

  const editada = await chamar('PUT', `/listas/${id}`, { nome: 'Estudos' }, t);
  assert.equal(editada.status, 200);
  assert.equal(editada.corpo.nome, 'Estudos');
  assert.equal(editada.corpo.cor, '#3949AB');

  assert.equal((await chamar('DELETE', `/listas/${id}`, undefined, t)).status, 204);
  assert.equal((await chamar('GET', '/listas', undefined, t)).corpo.length, 0);
  const lixeira = await chamar('GET', '/listas/lixeira', undefined, t);
  assert.equal(lixeira.corpo.length, 1);
  assert.ok(lixeira.corpo[0].excluidoEm);

  const restaurada = await chamar('PATCH', `/listas/${id}/restaurar`, undefined, t);
  assert.equal(restaurada.status, 200);
  assert.equal((await chamar('GET', '/listas', undefined, t)).corpo.length, 1);

  // exclusão definitiva só vale para o que está na lixeira
  assert.equal((await chamar('DELETE', `/listas/${id}/definitivo`, undefined, t)).status, 404);
  await chamar('DELETE', `/listas/${id}`, undefined, t);
  assert.equal((await chamar('DELETE', `/listas/${id}/definitivo`, undefined, t)).status, 204);
  assert.equal((await chamar('GET', '/listas/lixeira', undefined, t)).corpo.length, 0);

  assert.equal((await chamar('PUT', '/listas/abc', { nome: 'x' }, t)).status, 400);
  assert.equal((await chamar('PUT', '/listas/999999', { nome: 'x' }, t)).status, 404);

  await chamar('DELETE', '/usuarios/me', { senha: '123456' }, t);
});

test('lembretes: CRUD, filtros, conclusão e lixeira', async () => {
  const conta = await criarConta('lembretes');
  const t = conta.token;

  const lista = (await chamar('POST', '/listas', { nome: 'Casa', cor: '#43A047' }, t)).corpo;

  // criar com hora, antecipação personalizada e repetição por id
  const criado = await chamar('POST', '/lembretes', {
    titulo: 'Pagar conta de luz',
    notas: '',
    dataHora: '2026-12-10T09:30:00',
    categoria: 'Contas',
    url: 'https://exemplo.com',
    prioridade: 'alta',
    listaId: lista.id,
    antecipacao: { valor: '2', unidade: 'horas' },
    repeticao: 'mensal',
  }, t);
  assert.equal(criado.status, 201);
  const l = criado.corpo;
  assert.equal(l.dataHora, '2026-12-10T09:30:00');
  assert.equal(l.notas, null, 'texto vazio vira null');
  assert.deepEqual(l.antecipacao, { valor: 2, unidade: 'horas' });
  assert.equal(l.repeticao, 'mensal');
  assert.equal(l.concluido, false);
  assert.deepEqual(l.subtarefas, []);

  // só a data (sem hora) volta só com a data
  const soData = await chamar('POST', '/lembretes', { titulo: 'Aniversário', dataHora: '2026-12-25' }, t);
  assert.equal(soData.status, 201);
  assert.equal(soData.corpo.dataHora, '2026-12-25');
  assert.equal(soData.corpo.listaId, null);

  // validações
  const ruim = await chamar('POST', '/lembretes', {
    titulo: '', dataHora: '2026-02-30', url: 'ftp://x', prioridade: 'urgente',
    antecipacao: '3 dias', repeticao: { valor: 0, unidade: 'dias' },
  }, t);
  assert.equal(ruim.status, 400);
  for (const campo of ['titulo', 'dataHora', 'url', 'prioridade', 'antecipacao', 'repeticao']) {
    assert.ok(ruim.corpo.campos[campo], `esperava erro em ${campo}`);
  }
  assert.equal((await chamar('POST', '/lembretes', { titulo: 'x' }, t)).status, 400, 'data é obrigatória');
  assert.equal((await chamar('POST', '/lembretes', { titulo: 'x', dataHora: '2026-12-01', listaId: 999999 }, t)).status, 404);

  // listagem: mais novo primeiro, filtros
  const todos = await chamar('GET', '/lembretes', undefined, t);
  assert.deepEqual(todos.corpo.map((x) => x.titulo), ['Aniversário', 'Pagar conta de luz']);
  assert.equal((await chamar('GET', '/lembretes?busca=conta', undefined, t)).corpo.length, 1);
  assert.equal((await chamar('GET', '/lembretes?prioridade=alta', undefined, t)).corpo.length, 1);
  assert.equal((await chamar('GET', `/lembretes?listaId=${lista.id}`, undefined, t)).corpo.length, 1);
  assert.equal((await chamar('GET', '/lembretes?concluido=true', undefined, t)).corpo.length, 0);
  assert.equal((await chamar('GET', '/lembretes?prioridade=zzz', undefined, t)).status, 400);

  // editar (parcial) e conferir que o resto não muda
  const editado = await chamar('PUT', `/lembretes/${l.id}`, { titulo: 'Pagar luz e água', antecipacao: null }, t);
  assert.equal(editado.status, 200);
  assert.equal(editado.corpo.titulo, 'Pagar luz e água');
  assert.equal(editado.corpo.antecipacao, null);
  assert.equal(editado.corpo.categoria, 'Contas');
  assert.equal((await chamar('PUT', `/lembretes/${l.id}`, {}, t)).status, 400);

  // concluir
  const concluido = await chamar('PATCH', `/lembretes/${l.id}/concluir`, { concluido: true }, t);
  assert.equal(concluido.corpo.concluido, true);
  assert.equal((await chamar('PATCH', `/lembretes/${l.id}/concluir`, { concluido: 'sim' }, t)).status, 400);
  assert.equal((await chamar('GET', '/lembretes?concluido=true', undefined, t)).corpo.length, 1);

  // lixeira: excluir, restaurar, excluir de vez, esvaziar
  assert.equal((await chamar('DELETE', `/lembretes/${l.id}`, undefined, t)).status, 204);
  assert.equal((await chamar('GET', `/lembretes/${l.id}`, undefined, t)).status, 404);
  assert.equal((await chamar('DELETE', `/lembretes/${l.id}`, undefined, t)).status, 404, 'já está na lixeira');
  const lixeira = await chamar('GET', '/lembretes/lixeira', undefined, t);
  assert.equal(lixeira.corpo.length, 1);
  assert.ok(lixeira.corpo[0].excluidoEm);

  assert.equal((await chamar('PATCH', `/lembretes/${l.id}/restaurar`, undefined, t)).status, 200);
  assert.equal((await chamar('GET', `/lembretes/${l.id}`, undefined, t)).status, 200);

  await chamar('DELETE', `/lembretes/${l.id}`, undefined, t);
  assert.equal((await chamar('DELETE', `/lembretes/${l.id}/definitivo`, undefined, t)).status, 204);
  await chamar('DELETE', `/lembretes/${soData.corpo.id}`, undefined, t);
  assert.equal((await chamar('DELETE', '/lembretes/lixeira', undefined, t)).status, 204);
  assert.equal((await chamar('GET', '/lembretes/lixeira', undefined, t)).corpo.length, 0);

  // excluir a lista de vez deixa os lembretes dela sem lista
  const outro = (await chamar('POST', '/lembretes', { titulo: 'Solto', dataHora: '2026-12-01', listaId: lista.id }, t)).corpo;
  await chamar('DELETE', `/listas/${lista.id}`, undefined, t);
  await chamar('DELETE', `/listas/${lista.id}/definitivo`, undefined, t);
  assert.equal((await chamar('GET', `/lembretes/${outro.id}`, undefined, t)).corpo.listaId, null);

  await chamar('DELETE', '/usuarios/me', { senha: '123456' }, t);
});

test('subtarefas: criar, marcar, excluir e vir junto do lembrete', async () => {
  const conta = await criarConta('subs');
  const t = conta.token;
  const lembrete = (await chamar('POST', '/lembretes', { titulo: 'Projeto', dataHora: '2026-12-03T20:00:00' }, t)).corpo;

  const a = await chamar('POST', `/lembretes/${lembrete.id}/subtarefas`, { titulo: 'Gravar vídeo' }, t);
  assert.equal(a.status, 201);
  assert.equal(a.corpo.concluida, false);
  await chamar('POST', `/lembretes/${lembrete.id}/subtarefas`, { titulo: 'Revisar README' }, t);
  assert.equal((await chamar('POST', `/lembretes/${lembrete.id}/subtarefas`, { titulo: '  ' }, t)).status, 400);
  assert.equal((await chamar('POST', '/lembretes/999999/subtarefas', { titulo: 'x' }, t)).status, 404);

  const feita = await chamar('PATCH', `/subtarefas/${a.corpo.id}`, { concluida: true }, t);
  assert.equal(feita.status, 200);
  assert.equal(feita.corpo.concluida, true);
  assert.equal((await chamar('PATCH', `/subtarefas/${a.corpo.id}`, {}, t)).status, 400);

  const lido = (await chamar('GET', `/lembretes/${lembrete.id}`, undefined, t)).corpo;
  assert.deepEqual(lido.subtarefas.map((s) => [s.titulo, s.concluida]), [['Gravar vídeo', true], ['Revisar README', false]]);
  const naLista = (await chamar('GET', '/lembretes', undefined, t)).corpo[0];
  assert.equal(naLista.subtarefas.length, 2);

  assert.equal((await chamar('DELETE', `/subtarefas/${a.corpo.id}`, undefined, t)).status, 204);
  assert.equal((await chamar('DELETE', `/subtarefas/${a.corpo.id}`, undefined, t)).status, 404);
  assert.equal((await chamar('GET', `/lembretes/${lembrete.id}`, undefined, t)).corpo.subtarefas.length, 1);

  await chamar('DELETE', '/usuarios/me', { senha: '123456' }, t);
});

test('isolamento: um usuário não enxerga nem altera os dados de outro', async () => {
  const ana = await criarConta('ana');
  const bia = await criarConta('bia');

  const lista = (await chamar('POST', '/listas', { nome: 'Da Ana', cor: '#3949AB' }, ana.token)).corpo;
  const lembrete = (await chamar('POST', '/lembretes', { titulo: 'Da Ana', dataHora: '2026-12-01', listaId: lista.id }, ana.token)).corpo;
  const sub = (await chamar('POST', `/lembretes/${lembrete.id}/subtarefas`, { titulo: 'Da Ana' }, ana.token)).corpo;

  assert.equal((await chamar('GET', '/lembretes', undefined, bia.token)).corpo.length, 0);
  assert.equal((await chamar('GET', '/listas', undefined, bia.token)).corpo.length, 0);
  assert.equal((await chamar('GET', `/lembretes/${lembrete.id}`, undefined, bia.token)).status, 404);
  assert.equal((await chamar('PUT', `/lembretes/${lembrete.id}`, { titulo: 'invadido' }, bia.token)).status, 404);
  assert.equal((await chamar('DELETE', `/lembretes/${lembrete.id}`, undefined, bia.token)).status, 404);
  assert.equal((await chamar('PUT', `/listas/${lista.id}`, { nome: 'invadida' }, bia.token)).status, 404);
  assert.equal((await chamar('PATCH', `/subtarefas/${sub.id}`, { concluida: true }, bia.token)).status, 404);
  assert.equal((await chamar('POST', `/lembretes/${lembrete.id}/subtarefas`, { titulo: 'x' }, bia.token)).status, 404);
  // não pode colocar um lembrete dela na lista da outra pessoa
  assert.equal((await chamar('POST', '/lembretes', { titulo: 'x', dataHora: '2026-12-01', listaId: lista.id }, bia.token)).status, 404);

  // os dados da Ana continuam intactos
  assert.equal((await chamar('GET', `/lembretes/${lembrete.id}`, undefined, ana.token)).corpo.titulo, 'Da Ana');

  await chamar('DELETE', '/usuarios/me', { senha: '123456' }, ana.token);
  await chamar('DELETE', '/usuarios/me', { senha: '123456' }, bia.token);
});

test('excluir a conta apaga em cascata listas, lembretes e subtarefas', async () => {
  const conta = await criarConta('cascata');
  const t = conta.token;
  const lista = (await chamar('POST', '/listas', { nome: 'L', cor: '#3949AB' }, t)).corpo;
  const lembrete = (await chamar('POST', '/lembretes', { titulo: 'x', dataHora: '2026-12-01', listaId: lista.id }, t)).corpo;
  await chamar('POST', `/lembretes/${lembrete.id}/subtarefas`, { titulo: 's' }, t);

  await chamar('DELETE', '/usuarios/me', { senha: '123456' }, t);

  const [[a]] = await db.query('SELECT COUNT(*) AS n FROM listas WHERE id = ?', [lista.id]);
  const [[b]] = await db.query('SELECT COUNT(*) AS n FROM lembretes WHERE id = ?', [lembrete.id]);
  const [[c]] = await db.query('SELECT COUNT(*) AS n FROM subtarefas WHERE lembrete_id = ?', [lembrete.id]);
  assert.deepEqual([a.n, b.n, c.n], [0, 0, 0]);
});

test('JSON quebrado devolve 400 e não derruba o servidor', async () => {
  const resposta = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{ email: ',
  });
  assert.equal(resposta.status, 400);
  assert.equal((await chamar('GET', '/saude')).status, 200);
});
