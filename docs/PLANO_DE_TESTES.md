# Plano de testes no celular

Os testes automáticos do backend (`npm test`) já cobrem a API. Este plano cobre o que eles não alcançam: o app rodando no celular, tela por tela.

Quem executa preenche as colunas de resultado e as tabelas de ambiente e de bugs no final. O arquivo preenchido, com prints, é o relatório de testes do grupo.

## Como executar

1. Suba o banco, o backend e o app seguindo o `README.md`. Use `npm run banco:seed` para ter dados de exemplo.
2. Faça os casos na ordem. Os primeiros criam dados que os seguintes usam.
3. Em cada caso, marque `OK` ou `Falhou`. Se falhou, anote o que aconteceu e tire um print.
4. Registre cada problema na tabela de bugs e avise o grupo. Quem escreveu a parte corrigida refaz o caso depois.

## Ambiente do teste

| Item | Valor |
|---|---|
| Quem testou | |
| Data | |
| Celular e versão do sistema | |
| Versão do Expo Go | |
| Sistema do computador | |
| Backend rodando em | |

## Casos de teste

### Conta e sessão

| ID | O que fazer | Resultado esperado | Resultado | Observação |
|---|---|---|---|---|
| CT01 | Cadastrar uma conta nova com dados válidos | A conta é criada e o app abre a Home | | |
| CT02 | Cadastrar com um email que já existe | Alerta "Este email já está cadastrado" | | |
| CT03 | Cadastrar com senha e confirmação diferentes | Aviso de que as senhas não coincidem | | |
| CT04 | Digitar um email sem arroba e sair do campo | Mensagem "Email inválido" embaixo do campo | | |
| CT05 | Entrar com `demo@noteup.com` e `123456` | Abre a Home com os lembretes de exemplo | | |
| CT06 | Entrar com a senha errada | Alerta "Email ou senha incorretos" | | |
| CT07 | Fechar o app por completo e abrir de novo | Continua logado e os dados aparecem | | |
| CT08 | Tocar em "Sair da conta" no Perfil | Volta para o Login. Ao reabrir o app, continua no Login | | |

### Lembretes

| ID | O que fazer | Resultado esperado | Resultado | Observação |
|---|---|---|---|---|
| CT09 | Criar um lembrete com título e data | Aparece no topo da Home | | |
| CT10 | Tentar salvar sem título | Mensagem de erro no campo e o lembrete não é salvo | | |
| CT11 | Tentar salvar sem escolher a data | Mensagem "Escolha uma data" | | |
| CT12 | Escolher a data 25/12 | Aparece o aviso "é feriado nacional: Natal" | | |
| CT13 | Escolher uma data comum, como 10/12 | Nenhum aviso de feriado aparece e o lembrete salva normalmente | | |
| CT14 | Criar um lembrete só com data, sem hora | Mostra só a data, sem horário | | |
| CT15 | Em "Lembrar antes", escolher "Personalizado" e digitar o valor | O campo mantém o foco a cada letra e o lembrete salva com a opção escolhida | | |
| CT16 | Abrir um lembrete e tocar em "Editar lembrete", mudando o título | O novo título aparece nos Detalhes e na Home | | |
| CT17 | Tocar no círculo de um lembrete na Home | Fica riscado e aparece no filtro "Concluídos" | | |
| CT18 | Tocar de novo no mesmo círculo | Volta a ficar pendente | | |
| CT19 | Criar lembretes com prioridade alta, média e baixa | Cada um mostra a etiqueta com a cor correta | | |
| CT20 | Criar um lembrete para hoje | Aparece com a etiqueta "Hoje" e conta no filtro "Hoje" | | |

### Subtarefas

| ID | O que fazer | Resultado esperado | Resultado | Observação |
|---|---|---|---|---|
| CT21 | Nos Detalhes de um lembrete, adicionar uma subtarefa | Ela aparece na lista | | |
| CT22 | Marcar a subtarefa como concluída | Fica marcada | | |
| CT23 | Excluir a subtarefa | Ela some da lista | | |
| CT24 | Fechar o app, abrir de novo e voltar ao lembrete | As subtarefas continuam como estavam | | |

### Lixeira

| ID | O que fazer | Resultado esperado | Resultado | Observação |
|---|---|---|---|---|
| CT25 | Excluir um lembrete pela Home | Some da Home e aparece na Lixeira | | |
| CT26 | Na Lixeira, tocar em "Restaurar" | O lembrete volta para a Home | | |
| CT27 | Na Lixeira, tocar em "Excluir" e confirmar | O item some de vez | | |
| CT28 | Excluir vários itens e tocar em "Limpar tudo" | A Lixeira fica vazia | | |

### Listas

| ID | O que fazer | Resultado esperado | Resultado | Observação |
|---|---|---|---|---|
| CT29 | Criar uma lista com nome, cor e ícone | Aparece na tela Listas | | |
| CT30 | Editar o nome ou a cor de uma lista | A alteração aparece na tela Listas | | |
| CT31 | Abrir a lista e criar um lembrete por dentro dela | O lembrete já nasce naquela lista | | |
| CT32 | Excluir uma lista (segure o dedo no cartão ou use o modo de seleção) | A lista some e aparece na Lixeira | | |
| CT33 | Na Lixeira, restaurar a lista | Ela volta para a tela Listas | | |

### Busca

| ID | O que fazer | Resultado esperado | Resultado | Observação |
|---|---|---|---|---|
| CT34 | Na aba Buscar, digitar parte de um título | Mostra só os lembretes que combinam | | |
| CT35 | Filtrar por prioridade | Mostra só os lembretes daquela prioridade | | |
| CT36 | Buscar um texto que não existe | Aparece "Nenhum resultado encontrado." | | |

### Perfil e tema

| ID | O que fazer | Resultado esperado | Resultado | Observação |
|---|---|---|---|---|
| CT37 | Alterar o nome no Perfil | O novo nome aparece no app | | |
| CT38 | Escolher uma foto da galeria | A foto aparece no Perfil e na Home | | |
| CT39 | Fechar o app e abrir de novo | A foto continua lá (ela fica salva no banco) | | |
| CT40 | Remover a foto | Volta a aparecer a inicial do nome | | |
| CT41 | Alternar o tema claro e escuro (menu da Home) | As cores mudam em todas as telas | | |
| CT42 | Excluir a conta com a senha errada | Alerta de erro e a conta continua | | |
| CT43 | Excluir a conta com a senha certa | Volta ao Login e não dá mais para entrar com aquele email | | |

### Persistência, erros e segurança

| ID | O que fazer | Resultado esperado | Resultado | Observação |
|---|---|---|---|---|
| CT44 | Criar dados, parar o backend (`Ctrl+C`), iniciar de novo (`npm start`) e recarregar o app | Todos os dados continuam | | |
| CT45 | Parar o backend e puxar a Home para atualizar | Aparece mensagem de erro de conexão com o botão "Tentar novamente" | | |
| CT46 | Ligar o backend e tocar em "Tentar novamente" | Os lembretes carregam | | |
| CT47 | Com o backend parado, tentar salvar um lembrete | Alerta de erro e a tela de criação continua aberta | | |
| CT48 | Entrar com duas contas diferentes, uma de cada vez | Uma conta nunca vê as listas e os lembretes da outra | | |

## Registro de bugs

| ID | Caso | Tela | O que aconteceu | Gravidade (baixa, média, alta) | Quem corrige | Situação |
|---|---|---|---|---|---|---|
| B01 | | | | | | |
| B02 | | | | | | |
| B03 | | | | | | |

## Resumo da rodada

| Item | Quantidade |
|---|---|
| Casos executados | |
| Casos que passaram | |
| Casos que falharam | |
| Bugs corrigidos | |
| Bugs que ficaram abertos | |
