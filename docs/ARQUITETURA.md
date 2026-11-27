# Arquitetura

O NoteUp tem três partes que nós escrevemos (app, backend e banco) e uma API externa que só consultamos.

![Diagrama de arquitetura](img/arquitetura.png)

O app fala com o backend por HTTP, em JSON, mandando o token de login em cada requisição. O backend valida os dados, aplica as regras e conversa com o MySQL. A BrasilAPI é consultada direto pelo app, só para avisar feriados na hora de escolher a data de um lembrete.

## App (pasta `app/`)

React Native com Expo. O código fica em `app/src`:

| Pasta | O que tem |
|---|---|
| `screens/` | As 10 telas, uma pasta por área (Auth, Home, Busca, Listas, Lembrete, Lixeira, Perfil) |
| `components/` | Peças que se repetem: `CartaoLembrete`, `CampoTexto`, `BotaoPrincipal`, `Carregando`, `MensagemVazia`, `ErroComTentarNovamente`, `EtiquetaPrioridade`, `ModalSelecaoOpcoes` |
| `context/` | Estado global: `AuthContext` (quem está logado), `LembretesContext`, `ListasContext` e `TemaContext` (claro e escuro) |
| `services/` | Tudo que fala com a rede. `api.js` cria o axios com o token. Cada arquivo de serviço cuida de um assunto. `adaptadores.js` converte o formato da API para o que as telas usam |
| `navigation/` | `AppNavigator.jsx`: Stack Navigation com as telas principais e Bottom Tabs com Início, Listas, Buscar e Lixeira |
| `utils/` | Funções de data, regras de validação dos formulários e o tratamento de erro |

Os contexts guardam os dados em memória, mas a fonte da verdade é o banco. Ao entrar no app, os contexts buscam tudo no servidor (um `useEffect` dispara a carga). Cada ação do usuário, como criar ou excluir, vai primeiro para o backend e só atualiza a tela depois que o servidor confirma.

O token de login fica no AsyncStorage do celular. Ao abrir o app de novo, o `AuthContext` lê o token, pede o perfil ao servidor e, se o token ainda vale, entra direto.

## Backend (pasta `backend/`)

Node.js com Express. O código fica em `backend/src` e segue quatro camadas:

| Pasta | Responsabilidade |
|---|---|
| `routes/` | Liga cada URL e método a uma função do controller |
| `middleware/` | `auth.js` confere o token, `id.js` confere se o `:id` é número, `erros.js` transforma qualquer erro em JSON |
| `controllers/` | Regras de cada rota: valida a entrada, chama o model, escolhe o status HTTP |
| `models/` | As consultas SQL. É a única camada que fala com o banco |

Também existem `utils/validacao.js` (valida e limpa o que chega do app), `utils/mapeamento.js` (converte linhas do banco para o JSON da API) e `config/db.js` (conexão com o MySQL).

Algumas decisões que tomamos:

- A senha é guardada com bcrypt. O banco nunca tem a senha original e a API nunca devolve o hash.
- Toda consulta filtra pelo `usuario_id` que vem do token. Por isso um usuário não enxerga os dados de outro.
- Os valores das consultas SQL vão como parâmetros, nunca colados no texto do SQL.
- Lembretes e listas excluídos ficam na lixeira (campo `deletado_em`). Só viram exclusão de verdade quando o usuário confirma na tela Lixeira.

## Banco de dados

MySQL, banco `app_Lembretes`, com quatro tabelas. O script de criação está em `banco/schema.sql` e os dados de exemplo em `banco/seed.sql`.

![Modelo do banco de dados](img/modelo-er.png)

## Caminho de uma ação: criar um lembrete

1. O usuário preenche `CriarLembreteScreen` e toca em salvar. A tela valida o formulário.
2. A tela chama `adicionar()` do `LembretesContext`.
3. O contexto chama `lembretesService.criar()`. O adaptador troca `"03/12/2026 20:00"` por `"2026-12-03T20:00:00"` e o id da lista de texto para número.
4. O axios envia `POST /lembretes` com o token no header.
5. No backend, `middleware/auth.js` lê o token e descobre o usuário. A rota chama `lembretesController.criar`.
6. O controller valida os campos (`utils/validacao.js`) e confere se a lista é do usuário.
7. O model executa o `INSERT` no MySQL e busca o registro criado.
8. O controller responde `201` com o lembrete em JSON.
9. De volta ao app, o adaptador converte a resposta para o formato das telas, o contexto coloca o lembrete no topo da lista e a tela volta para a Home.

Se qualquer passo falhar, o erro sobe até a tela e o usuário vê a mensagem do servidor num alerta.
