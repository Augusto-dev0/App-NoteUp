# Requisitos da atividade e onde cada um está

Esta tabela liga cada exigência do PDF da AV2 ao ponto do projeto que a atende. Serve de roteiro para a apresentação.

## Frontend

| Exigência | Onde está |
|---|---|
| React Native | Todo o `app/`, criado com Expo |
| Pelo menos 6 telas funcionais | 10 telas em `app/src/screens`: Login, Cadastro, Home, Buscar, Listas, Lembretes de uma lista, Criar/editar lembrete, Detalhes do lembrete, Lixeira e Perfil |
| Interface organizada para celular | Layout em coluna única, `SafeAreaView`, menu inferior, tema claro e escuro |
| Componentização e reutilização | `app/src/components`. O `CartaoLembrete` aparece na Home, na tela de uma lista e na Busca. O `CampoTexto` é usado em Login e Cadastro. O `BotaoPrincipal` é usado em Login, Cadastro, Perfil, Listas e Criar lembrete |
| `useState` e `useEffect` | `useState` em todas as telas. `useEffect` no `AuthContext` (restaurar sessão), no `LembretesContext` e no `ListasContext` (carregar dados ao logar) e na `CriarLembreteScreen` (consultar feriados) |
| `FlatList` | `HomeScreen`, `BuscaScreen`, `ListasScreen`, `LembretesListaScreen` e `LixeiraScreen` |
| Formulários com validação | Login, Cadastro, Criar lembrete, Nova lista e Alterar nome. Regras em `app/src/utils/validacao.js` e, de novo, no backend (`backend/src/utils/validacao.js`) |
| Erros e indicadores de carregamento | `Carregando`, `ErroComTentarNovamente`, botões que mudam de texto enquanto salvam, puxar para atualizar e alertas com a mensagem do servidor (`app/src/utils/erros.js`) |
| Comunicação com o backend | `app/src/services` |
| `fetch` ou `axios` | `axios`, configurado em `app/src/services/api.js` |

## Navegação

| Exigência | Onde está |
|---|---|
| React Navigation | `app/src/navigation/AppNavigator.jsx` |
| Stack Navigation | `createNativeStackNavigator`: Main, CriarLembrete, DetalhesLembrete, Perfil, LembretesLista (e Login e Cadastro quando não há sessão) |
| Bottom Tab Navigation | `createBottomTabNavigator`: Início, Listas, Buscar e Lixeira |
| Parâmetros entre telas | `navigate('DetalhesLembrete', { lembrete })`, `navigate('LembretesLista', { lista })`, `navigate('CriarLembrete', { lembrete })` para editar e `navigate('CriarLembrete', { listaId })` para criar dentro de uma lista |

## API externa

| Exigência | Onde está |
|---|---|
| Pelo menos uma API com dados reais e ligada ao tema | BrasilAPI, feriados nacionais. `app/src/services/feriadosService.js` |
| Requisição funcional, dados na tela e tratamento de erro | Na `CriarLembreteScreen`, ao escolher a data aparece "é feriado nacional: Natal". Se a consulta falhar, aparece um aviso e o lembrete ainda pode ser salvo |
| Independente do backend próprio | A chamada sai do app direto para a BrasilAPI. O backend é outro requisito, atendido separadamente |

## Backend

| Exigência | Onde está |
|---|---|
| API REST | `backend/src`, Node.js com Express. Rotas documentadas em `docs/API.md` |
| GET, POST, PUT ou PATCH, DELETE | Todos estão em `/listas` e `/lembretes` |
| JSON na entrada e na saída | `express.json()` em `app.js` e `res.json()` nos controllers |
| Cadastro, consulta, atualização e exclusão | Usuários, listas, lembretes e subtarefas têm as quatro operações |
| Comunicação com o banco | `backend/src/models` com `mysql2` |
| Validações e tratamento de erros | `utils/validacao.js` e `middleware/erros.js` |
| Códigos de status apropriados | 200, 201, 204, 400, 401, 404, 409, 413, 500 e 503, descritos em `docs/API.md` |

## Banco de dados

| Exigência | Onde está |
|---|---|
| CRUD | Em todas as tabelas, pela API |
| No mínimo 3 entidades | 4 tabelas: `usuarios`, `listas`, `lembretes` e `subtarefas` |
| Estrutura coerente com o app | Diagrama em `docs/img/modelo-er.png` e script em `banco/schema.sql` |
| Integrado ao backend | `backend/src/config/db.js` e os models |
| Comprovar a persistência | Feche o app, reinicie o backend e abra de novo: os dados continuam. Os testes de `backend/tests` também conferem isso |
| Sem dados simulados | Nenhuma tela usa array fixo. Tudo vem do MySQL |

## Funcionalidades mínimas

| Código | Descrição | Onde está |
|---|---|---|
| RF01 | Cadastro por formulários | Criar lembrete, Nova lista, Cadastro de usuário, subtarefas |
| RF02 | Consulta dos registros do banco | Home, Listas, Lixeira, Detalhes |
| RF03 | Atualização | Editar lembrete, editar lista, alterar nome e foto, concluir, marcar subtarefa |
| RF04 | Exclusão | Mover para a lixeira, excluir definitivamente, excluir lista, excluir subtarefa, excluir conta |
| RF05 | Pesquisa ou filtro | Tela Buscar (texto e prioridade) e filtros da Home (Hoje, Programados, Concluídos, Todos). O backend também filtra por `busca`, `prioridade`, `listaId` e `concluido` |
| RF06 | Integração externa | BrasilAPI |
| RF07 | Navegação com React Navigation | `AppNavigator.jsx` |
| RF08 | Persistência depois de fechar o app ou reiniciar o backend | Dados no MySQL e sessão no AsyncStorage |
| RF09 | Mensagens claras de erro | Mensagens do backend mostradas em alerta, tela de erro com "Tentar novamente" e aviso de falha na API de feriados |

## Entregáveis

| Entregável | Arquivo |
|---|---|
| Código-fonte (app e backend) | `app/` e `backend/` |
| Banco de dados | `banco/schema.sql` e `banco/seed.sql` |
| Documentação da API | `docs/API.md` e `docs/postman_collection.json` |
| README | `README.md` |
| Diagrama de arquitetura | `docs/img/arquitetura.png` (e `docs/ARQUITETURA.md`) |
| Vídeo de apresentação | Gravar seguindo `docs/ROTEIRO_VIDEO.md` |
| Relatório de participação | `docs/RELATORIO_PARTICIPACAO.md` (cada integrante preenche a sua parte) |
