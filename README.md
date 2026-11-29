# NoteUp

Projeto da segunda unidade (AV2) de Desenvolvimento Mobile, UNINASSAU.

O objetivo do projeto é aplicar na prática os conhecimentos adquiridos durante a disciplina, utilizando tecnologias e conceitos voltados ao desenvolvimento de aplicativos mobile, como React Native, Expo, navegação entre telas, consumo de APIs REST, persistência de dados, autenticação e integração com serviços externos.

A aplicação consiste em um aplicativo de lembretes, o NoteUp, desenvolvido para ajudar o usuário a organizar tarefas, compromissos e lembretes do dia a dia. O usuário cria uma conta, cadastra lembretes com data, hora, prioridade e subtarefas, agrupa tudo em listas e encontra o que precisa pela busca. Os itens excluídos vão para uma lixeira e podem ser restaurados. Ao escolher a data de um lembrete, o app também avisa se ela é feriado nacional, usando a BrasilAPI.

Público-alvo: estudantes, trabalhadores e qualquer pessoa que precise organizar a rotina.

## Tecnologias

| Parte          | Tecnologia                                                                         |
| -------------- | ---------------------------------------------------------------------------------- |
| App            | React Native com Expo, React Navigation (Stack e Bottom Tabs), axios, AsyncStorage |
| Backend        | Node.js, Express, JWT, bcryptjs                                                    |
| Banco de dados | MySQL (testado também no MariaDB do XAMPP)                                         |
| API externa    | BrasilAPI, feriados nacionais                                                      |
| Ferramentas    | GitHub, Figma, Trello                                                              |

## Estrutura do repositório

```
NoteUp/
├── app/        App React Native (Expo)
│   └── src/    screens, components, context, services, navigation, utils
├── backend/    API REST (Node.js e Express)
│   ├── src/    routes, controllers, models, middleware, utils, config
│   └── tests/  Testes automáticos da API
├── banco/      schema.sql (tabelas) e seed.sql (dados de exemplo)
└── docs/       Documentação da API, arquitetura, requisitos, diagramas
```

## Como rodar

### O que precisa estar instalado

- Node.js 20 ou mais novo
- MySQL (o do XAMPP serve)
- Aplicativo Expo Go no celular
- Celular e computador na mesma rede Wi-Fi

### 1. Clonar o repositório

```bash
git clone <https://github.com/Augusto-dev0/App-NoteUp.git>
cd NoteUp
```

### 2. Backend e banco de dados

Ligue o MySQL (no XAMPP, botão Start em MySQL). Depois:

```bash
cd backend
npm install
```

Copie o arquivo de configuração e confira os valores. No XAMPP o padrão já funciona (usuário `root`, senha vazia).

```bash
# Linux e macOS
cp .env.example .env
# Windows
copy .env.example .env
```

Crie o banco e as tabelas, já com dados de exemplo:

```bash
npm run banco:seed
```

Use `npm run banco` se preferir o banco vazio. Quem prefere o phpMyAdmin pode importar `banco/schema.sql` e `banco/seed.sql` pela aba Importar.

Inicie a API:

```bash
npm start
```

Abra `http://localhost:3000/saude` no navegador. Deve aparecer `{"status":"ok"}`.

### 3. App

Em outro terminal:

```bash
cd app
npm install
npx expo start
```

Leia o QR code com o Expo Go. O app descobre sozinho o IP do computador e usa a porta 3000.

Para entrar com a conta de exemplo (criada pelo seed): `demo@noteup.com` e senha `123456`. Também dá para criar uma conta nova pela tela de cadastro.

### Problemas comuns

| Sintoma                                              | O que fazer                                                                                                                                                                                                                                            |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| O app mostra "Não foi possível conectar ao servidor" | Confira se o backend está rodando e se o celular está na mesma rede. No Windows, libere o Node.js no firewall para redes privadas (a porta 3000 precisa aceitar conexões)                                                                              |
| Mesmo na mesma rede o app não conecta                | Crie `app/.env` copiando `app/.env.example` e coloque o IP do computador em `EXPO_PUBLIC_API_URL`. Depois rode `npx expo start -c`                                                                                                                     |
| `/saude` responde "Banco de dados indisponível"      | O backend está no ar, mas não alcança o MySQL. Olhe o terminal do backend: ele mostra o motivo logo na partida. Normalmente é o MySQL desligado (Start no XAMPP), o banco ainda não criado (`npm run banco:seed`) ou usuário e senha errados no `.env` |
| `ER_ACCESS_DENIED_ERROR` ao criar o banco            | Usuário ou senha do MySQL diferentes do padrão. Ajuste `DB_USER` e `DB_PASSWORD` em `backend/.env`                                                                                                                                                     |
| `ECONNREFUSED` ao criar o banco                      | O MySQL não está ligado ou usa outra porta. Confira `DB_PORT`                                                                                                                                                                                          |
| O Expo avisa que alguma versão de pacote não bate    | Rode `npx expo install --check` dentro de `app/`                                                                                                                                                                                                       |

## Testes

Os testes automáticos da API conversam com o banco de verdade. Com o MySQL ligado e o banco criado:

```bash
cd backend
npm test
```

Eles cobrem cadastro e login, validações, CRUD de listas, lembretes e subtarefas, lixeira, isolamento entre usuários e exclusão em cascata. Cada teste cria as próprias contas e as apaga no final.

## Documentação

| Arquivo                          | Conteúdo                                                   |
| -------------------------------- | ---------------------------------------------------------- |
| `docs/API.md`                    | Rotas, parâmetros, exemplos de requisição e resposta       |
| `docs/postman_collection.json`   | Coleção para importar no Postman                           |
| `docs/ARQUITETURA.md`            | Como as partes se conectam, com o diagrama                 |
| `docs/REQUISITOS.md`             | Cada exigência da atividade e onde ela está no projeto     |
| `docs/COMO_FUNCIONA.md`          | Guia para explicar o projeto na apresentação               |
| `docs/PLANO_DE_TESTES.md`        | Casos de teste para executar no celular e registro de bugs |
| `docs/RELATORIO_PARTICIPACAO.md` | Modelo do relatório de participação                        |
| `docs/ROTEIRO_VIDEO.md`          | Roteiro para gravar o vídeo                                |
| `banco/schema.sql`               | Script de criação das tabelas                              |

## Metodologia

O projeto usa Scrum, com o Trello para dividir tarefas e acompanhar o andamento. O Scrum ajuda o grupo a dividir o trabalho em etapas curtas, ver o progresso e corrigir problemas rápido.

## Equipe

| Nome                              | Função                  |
| --------------------------------- | ----------------------- |
| Jailton dos Santos Vieira Filho   | Scrum Master, backend   |
| Luiz Augusto Correia Freire       | Product Owner, frontend |
| Luís Felipe Silva Oliveira        | Desenvolvedor, UI/UX    |
| Darlan Lima Pereira da Silva      | Desenvolvedor, UI/UX    |
| Pedro Henrique Nogueira de Araújo | Desenvolvedor, frontend |
| Victor de almeida farias          | Desenvolvedor, backend  |       |                         |
