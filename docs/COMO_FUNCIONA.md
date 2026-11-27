# Como o projeto funciona (guia para a apresentação)

A atividade diz que todo integrante precisa entender e saber explicar o código, mesmo o que foi gerado com ajuda de IA. Este guia resume o essencial e lista perguntas que o professor pode fazer. Leiam antes de gravar o vídeo e façam a revisão em grupo: cada um explica uma parte que não escreveu.

## O que mudou em relação à primeira versão

A primeira versão tinha as telas prontas, mas os dados viviam só na memória do celular. Ao fechar o app, tudo sumia. O backend antigo só fazia cadastro e login, e o app nem chamava esse backend.

| Antes | Agora |
|---|---|
| Login aceitava qualquer email e senha | Login confere a senha no banco e devolve um token |
| Lembretes e listas em `useState` | Lembretes e listas no MySQL, acessados pela API |
| Uma tabela (`usuarios`) | Quatro tabelas, com chaves estrangeiras |
| Sem API externa | BrasilAPI de feriados na tela de criar lembrete |
| Sessão perdida ao fechar o app | Token salvo no AsyncStorage |
| Subtarefas só na memória | Subtarefas no banco |
| Lista excluída sumia, sem tela para recuperar | Listas excluídas aparecem na Lixeira |
| Telas com muito código repetido | Componentes reutilizáveis em `components/` |

As telas mantêm o mesmo visual e o mesmo comportamento. A mudança maior foi por baixo: de onde vêm os dados.

## Quem chama quem

```
Tela  ->  Context  ->  Service  ->  axios  ->  Backend (route -> controller -> model)  ->  MySQL
```

Exemplo, tela Home:

- `HomeScreen` pega `lembretes` do `useLembretes()` e desenha os cartões com `CartaoLembrete`.
- `LembretesContext` guarda a lista em um `useState` e a carrega com um `useEffect` quando o usuário loga.
- `lembretesService.listar()` faz `api.get('/lembretes')`.
- O backend responde com o JSON e o `adaptadores.js` ajusta o formato para o que as telas esperam.

## Perguntas que podem aparecer

**Para que serve o `useEffect` no projeto?**
Para executar algo quando a tela ou o contexto aparece ou quando um valor muda. No `LembretesContext`, ele busca os lembretes no servidor quando o usuário loga e limpa tudo quando sai. Na tela de criar lembrete, ele consulta a BrasilAPI sempre que a data muda.

**Por que usar Context em vez de passar dados por props?**
Várias telas precisam dos mesmos lembretes (Home, Busca, Lista, Lixeira, Detalhes). Com Context, o estado fica em um lugar só e qualquer tela acessa com um hook. Passar por props exigiria repassar os dados por muitos níveis.

**Qual a diferença entre o backend e a API externa?**
O backend é nosso: guarda e valida os dados do usuário no MySQL. A BrasilAPI é de terceiros e só devolve feriados. Uma não substitui a outra.

**Como o login funciona?**
O app envia email e senha para `POST /auth/login`. O backend busca o usuário, compara a senha com o hash do banco usando bcrypt e, se bater, devolve um token JWT assinado com um segredo que só o servidor conhece. O app guarda o token e manda em todas as requisições no header `Authorization`. O middleware `auth.js` verifica a assinatura e descobre quem é o usuário.

**Por que a senha é guardada como hash?**
Porque se o banco vazar, as senhas originais não vazam junto. O bcrypt é lento de propósito e gera um hash diferente a cada vez, mesmo para a mesma senha.

**O que acontece se alguém tentar acessar o lembrete de outro usuário?**
Todas as consultas incluem `usuario_id = <id do token>`. O servidor responde 404, como se o registro não existisse. Os testes em `backend/tests/api.test.js` cobrem esse caso.

**Como o projeto evita SQL Injection?**
Os valores vão como parâmetros (`?`) nos models, nunca concatenados no texto do SQL. O driver `mysql2` trata o escape.

**Por que a lixeira usa `deletado_em` em vez de apagar a linha?**
Para o usuário poder restaurar. Excluir move o registro para a lixeira (preenche `deletado_em`), restaurar volta para `NULL` e só "Excluir" na lixeira apaga de verdade.

**O que é o `adaptadores.js`?**
Um tradutor. A API usa datas como `2026-12-03T20:00:00` e ids numéricos. As telas já trabalhavam com `03/12/2026 20:00` e ids em texto. Em vez de mexer em todas as telas, a conversão fica em um arquivo só, na entrada e na saída da API.

**Por que os códigos de status são diferentes?**
Cada um diz o que aconteceu: 201 criou, 204 apagou sem devolver nada, 400 dados inválidos, 401 sem login, 404 não encontrado, 409 conflito (email repetido). O app usa a mensagem do corpo da resposta para avisar o usuário.

**Como o app mostra erro quando o servidor está desligado?**
O `mensagemDeErro` em `services/api.js` percebe que não houve resposta e devolve "Não foi possível conectar ao servidor...". Nas telas que carregam listas, aparece o botão "Tentar novamente".

**Como comprovar que os dados persistem?**
Crie um lembrete, feche o app por completo e reinicie o backend. Ao abrir de novo, o app restaura o login pelo token e os dados voltam do MySQL. Também dá para olhar as tabelas no phpMyAdmin.

**Por que o `ModalSelecaoOpcoes` é um componente separado?**
Na versão antiga ele era declarado dentro da tela. A cada letra digitada em "Personalizado", o React recriava o componente e o campo perdia o foco. Em arquivo próprio isso não acontece.

**O que o `useMemo` faz em `CartaoLembrete` e `CampoTexto`?**
Guarda o objeto de estilos entre renderizações, para não recriá-lo para cada item da lista a cada atualização.

## Para rodar na hora da apresentação

1. MySQL ligado (XAMPP) e banco criado com `npm run banco:seed` dentro de `backend/`.
2. `npm start` em `backend/`. Abra `http://localhost:3000/saude` e confira `{"status":"ok"}`.
3. `npx expo start` em `app/`, com o celular na mesma rede Wi-Fi do computador.
4. Entre com `demo@noteup.com` e `123456`, ou crie uma conta nova.
