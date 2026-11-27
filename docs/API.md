# Documentação da API

Esta é a API REST do NoteUp. Ela recebe e devolve JSON, guarda tudo no MySQL e exige login em todas as rotas, menos em `/saude` e em `/auth/*`.

Para testar sem o app, importe `docs/postman_collection.json` no Postman. A coleção já guarda o token depois do login.

## Convenções

| Item | Como funciona |
|---|---|
| Endereço base | `http://<IP-do-computador>:3000` |
| Formato | Corpo e resposta em JSON (`Content-Type: application/json`) |
| Login | Header `Authorization: Bearer <token>`. O token vem de `/auth/login` ou `/auth/cadastro` e vale por 7 dias |
| Datas | Texto em hora local, sem fuso: `2026-12-03T20:00:00`. Quando o lembrete tem só a data, fica `2026-12-03` |
| Nomes dos campos | `camelCase` na API (`dataHora`, `listaId`). No banco são `snake_case` |
| Dados de cada pessoa | Cada usuário só vê e altera os próprios dados. Um id de outro usuário responde `404` |
| Texto vazio | Campos opcionais enviados como `""` são salvos como `null` |

### Formato dos erros

Todo erro vem como JSON com uma mensagem em português que o app mostra na tela:

```json
{ "erro": "Email ou senha incorretos" }
```

Quando o problema está em campos específicos, a resposta também traz `campos`:

```json
{
  "erro": "Dados inválidos",
  "campos": { "titulo": "Título obrigatório", "dataHora": "Data ou hora inexistente" }
}
```

### Códigos de status

| Código | Quando acontece |
|---|---|
| 200 OK | Consulta ou atualização deu certo. Devolve o objeto |
| 201 Created | Registro criado. Devolve o objeto criado |
| 204 No Content | Exclusão deu certo. Sem corpo na resposta |
| 400 Bad Request | Dados inválidos, JSON quebrado ou `:id` que não é número |
| 401 Unauthorized | Sem token, token inválido ou vencido, ou email e senha errados |
| 404 Not Found | O registro não existe, não é do usuário ou não está na lixeira (quando a rota exige isso) |
| 409 Conflict | Email já cadastrado |
| 413 Payload Too Large | Corpo da requisição maior que 8 MB |
| 500 Internal Server Error | Erro inesperado. O detalhe fica só no console do servidor |
| 503 Service Unavailable | `/saude` não conseguiu falar com o banco |

## Objetos

**Usuario**

```json
{ "id": 1, "nome": "Usuario Demo", "email": "demo@noteup.com", "foto": null, "criadoEm": "2026-11-20T10:00:00" }
```

`foto` é uma imagem em texto (`data:image/jpeg;base64,...`) ou `null`.

**Lista**

```json
{ "id": 1, "nome": "Faculdade", "cor": "#3949AB", "icone": "book", "criadoEm": "2026-11-20T10:00:00" }
```

**Subtarefa**

```json
{ "id": 1, "titulo": "Gravar o vídeo", "concluida": false }
```

**Lembrete**

```json
{
  "id": 2,
  "titulo": "Ensaiar apresentação",
  "notas": null,
  "dataHora": "2026-12-02T19:00:00",
  "categoria": "Estudo",
  "url": null,
  "prioridade": "media",
  "listaId": 1,
  "antecipacao": { "valor": 2, "unidade": "horas" },
  "repeticao": null,
  "concluido": false,
  "subtarefas": [],
  "criadoEm": "2026-11-20T10:00:00",
  "atualizadoEm": "2026-11-20T10:00:00"
}
```

Itens que estão na lixeira vêm com um campo extra, `excluidoEm`.

### Antecipação e repetição

Os dois campos aceitam o id de uma opção, um objeto com intervalo personalizado ou `null`.

| Campo | Ids aceitos | Personalizado | Unidades |
|---|---|---|---|
| `antecipacao` | `5min`, `10min`, `30min`, `1h`, `2h`, `1d`, `2d`, `1s`, `1m` | `{ "valor": 3, "unidade": "dias" }` | `minutos`, `horas`, `dias`, `semanas`, `meses` |
| `repeticao` | `hora`, `diario`, `diasSemana`, `fimSemana`, `semanal`, `quinzenal`, `mensal`, `3meses`, `6meses` | `{ "valor": 2, "unidade": "semanas" }` | `horas`, `dias`, `semanas`, `meses` |

O `valor` precisa ser um inteiro entre 1 e 999.

## Regras de validação

O backend valida tudo, mesmo que o app já tenha validado.

| Recurso | Regras |
|---|---|
| Usuário | `nome` de 1 a 100 caracteres. `email` válido, até 70 caracteres e único. `senha` de 6 a 72 caracteres |
| Lista | `nome` de 1 a 60 caracteres. `cor` no formato `#RRGGBB`. `icone` com letras minúsculas, números e hífen (padrão `list`) |
| Lembrete | `titulo` de 1 a 150. `dataHora` obrigatória e existente no calendário. `prioridade` igual a `baixa`, `media`, `alta` ou `null`. `url` começando com `http://` ou `https://`. `categoria` até 50. `notas` até 5000. `listaId` de uma lista do próprio usuário |
| Subtarefa | `titulo` de 1 a 150 caracteres |

## Rotas

### Saúde

| Método | Rota | Resposta |
|---|---|---|
| GET | `/saude` | `200 { "status": "ok" }`. Serve para conferir se o app alcança o servidor e se o banco responde |

### Autenticação (rotas públicas)

**POST `/auth/cadastro`** cria a conta e já devolve o token.

```json
// Requisição
{ "nome": "Maria Silva", "email": "maria@email.com", "senha": "123456" }

// 201 Created
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "usuario": { "id": 2, "nome": "Maria Silva", "email": "maria@email.com", "foto": null, "criadoEm": "2026-11-24T09:00:00" }
}

// 409 Conflict
{ "erro": "Este email já está cadastrado" }
```

**POST `/auth/login`**

```json
// Requisição
{ "email": "demo@noteup.com", "senha": "123456" }

// 200 OK
{ "token": "eyJhbGciOiJIUzI1NiIs...", "usuario": { "id": 1, "nome": "Usuario Demo", "email": "demo@noteup.com", "foto": null, "criadoEm": "2026-11-20T10:00:00" } }

// 401 Unauthorized (a mesma mensagem vale para email inexistente e senha errada)
{ "erro": "Email ou senha incorretos" }
```

### Usuário logado

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| GET | `/usuarios/me` | nenhum | `200` com o Usuario |
| PUT | `/usuarios/me` | `{ "nome"?, "foto"? }` | `200` com o Usuario atualizado. `foto: null` remove a foto |
| DELETE | `/usuarios/me` | `{ "senha": "123456" }` | `204`. Apaga a conta e tudo que é dela. `401` se a senha estiver errada |

### Listas

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| GET | `/listas` | nenhum | `200` com um array de Lista (as que não estão na lixeira) |
| POST | `/listas` | `{ "nome", "cor", "icone"? }` | `201` com a Lista |
| PUT | `/listas/:id` | `{ "nome"?, "cor"?, "icone"? }` | `200` com a Lista |
| DELETE | `/listas/:id` | nenhum | `204`. A lista vai para a lixeira. Os lembretes dela continuam existindo |
| GET | `/listas/lixeira` | nenhum | `200` com as listas excluídas |
| PATCH | `/listas/:id/restaurar` | nenhum | `200` com a Lista |
| DELETE | `/listas/:id/definitivo` | nenhum | `204`. Só funciona para listas que estão na lixeira. Os lembretes dela ficam com `listaId: null` |
| DELETE | `/listas/lixeira` | nenhum | `204`. Esvazia a lixeira de listas |

Exemplo de criação:

```json
// POST /listas
{ "nome": "Faculdade", "cor": "#3949AB", "icone": "book" }

// 201 Created
{ "id": 3, "nome": "Faculdade", "cor": "#3949AB", "icone": "book", "criadoEm": "2026-11-24T09:10:00" }
```

### Lembretes

| Método | Rota | Corpo ou parâmetros | Resposta |
|---|---|---|---|
| GET | `/lembretes` | Query opcional: `busca`, `prioridade`, `listaId`, `concluido` | `200` com um array de Lembrete, o mais novo primeiro |
| POST | `/lembretes` | Veja o exemplo abaixo | `201` com o Lembrete |
| GET | `/lembretes/:id` | nenhum | `200` com o Lembrete |
| PUT | `/lembretes/:id` | Os mesmos campos do POST. Pode enviar só alguns | `200` com o Lembrete |
| PATCH | `/lembretes/:id/concluir` | `{ "concluido": true }` | `200` com o Lembrete |
| DELETE | `/lembretes/:id` | nenhum | `204`. Vai para a lixeira |
| GET | `/lembretes/lixeira` | nenhum | `200` com os lembretes excluídos |
| PATCH | `/lembretes/:id/restaurar` | nenhum | `200` com o Lembrete |
| DELETE | `/lembretes/:id/definitivo` | nenhum | `204`. Só para itens que estão na lixeira |
| DELETE | `/lembretes/lixeira` | nenhum | `204`. Esvazia a lixeira de lembretes |

Os filtros do GET podem ser combinados. O parâmetro `busca` procura no título, na categoria e nas notas. Exemplo: `/lembretes?busca=prova&prioridade=alta&concluido=false`.

```json
// POST /lembretes   (só titulo e dataHora são obrigatórios)
{
  "titulo": "Entregar projeto AV2",
  "notas": "Subir tudo no Classroom",
  "dataHora": "2026-12-03T20:00:00",
  "categoria": "Estudo",
  "url": "https://classroom.google.com",
  "prioridade": "alta",
  "listaId": 1,
  "antecipacao": "1d",
  "repeticao": null
}

// 201 Created
{
  "id": 6,
  "titulo": "Entregar projeto AV2",
  "notas": "Subir tudo no Classroom",
  "dataHora": "2026-12-03T20:00:00",
  "categoria": "Estudo",
  "url": "https://classroom.google.com",
  "prioridade": "alta",
  "listaId": 1,
  "antecipacao": "1d",
  "repeticao": null,
  "concluido": false,
  "subtarefas": [],
  "criadoEm": "2026-11-24T09:15:00",
  "atualizadoEm": "2026-11-24T09:15:00"
}

// 400 Bad Request
{ "erro": "Dados inválidos", "campos": { "titulo": "Título obrigatório", "dataHora": "Data ou hora inexistente" } }

// 404 Not Found (listaId de outra pessoa ou que não existe)
{ "erro": "Lista não encontrada" }
```

### Subtarefas

| Método | Rota | Corpo | Resposta |
|---|---|---|---|
| POST | `/lembretes/:id/subtarefas` | `{ "titulo" }` | `201` com a Subtarefa |
| PATCH | `/subtarefas/:id` | `{ "titulo"?, "concluida"? }` | `200` com a Subtarefa |
| DELETE | `/subtarefas/:id` | nenhum | `204` |

As subtarefas de um lembrete também vêm dentro dele, no campo `subtarefas`.

## API externa usada pelo app

O app consulta a BrasilAPI para avisar quando a data escolhida é feriado nacional. Essa chamada não passa pelo nosso backend.

```
GET https://brasilapi.com.br/api/feriados/v1/{ano}

200 OK
[ { "date": "2026-12-25", "name": "Natal", "type": "national" }, ... ]
```

A resposta de cada ano fica guardada na memória do app, então a API é consultada uma vez por ano. Se a consulta falhar (sem internet, por exemplo), a tela mostra um aviso e o lembrete pode ser salvo do mesmo jeito. A BrasilAPI só traz feriados nacionais.

## Testando pelo terminal

```bash
# Está no ar?
curl http://localhost:3000/saude

# Login (usuário do seed)
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@noteup.com","senha":"123456"}'

# Listar lembretes (troque SEU_TOKEN pelo token do login)
curl http://localhost:3000/lembretes -H "Authorization: Bearer SEU_TOKEN"
```
