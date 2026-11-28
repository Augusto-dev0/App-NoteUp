const app = require('./app');
const db = require('./config/db');

const porta = Number(process.env.PORT) || 3000;

// 0.0.0.0 permite que o celular, na mesma rede Wi-Fi, acesse o backend do computador.
app.listen(porta, '0.0.0.0', () => {
  console.log(`NoteUp API rodando na porta ${porta}`);
  console.log(`Teste no navegador: http://localhost:${porta}/saude`);
});

// Confere a conexão com o banco logo na partida, para o erro aparecer aqui e não só no app.
db.query('SELECT 1')
  .then(() => console.log('Banco de dados conectado.'))
  .catch((erro) => {
    console.error(`\nATENÇÃO: não foi possível conectar ao banco (${erro.code || 'erro'}: ${erro.message}).`);
    const dicas = {
      ECONNREFUSED: 'O MySQL não está ligado ou a porta/host do .env está errada. No XAMPP, clique em Start no MySQL.',
      ER_ACCESS_DENIED_ERROR: 'Usuário ou senha do MySQL incorretos. Confira DB_USER e DB_PASSWORD no arquivo .env.',
      ER_BAD_DB_ERROR: 'O banco ainda não foi criado. Rode "npm run banco:seed" dentro da pasta backend.',
      ER_NO_SUCH_TABLE: 'As tabelas não existem. Rode "npm run banco:seed" dentro da pasta backend.',
    };
    console.error(dicas[erro.code] || 'Confira se o MySQL está ligado e se o arquivo .env está correto.\n');
  });