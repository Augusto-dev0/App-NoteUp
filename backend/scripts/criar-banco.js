// Cria o banco executando banco/schema.sql (e banco/seed.sql com --seed).
// Serve para quem não quer usar o phpMyAdmin nem o terminal do MySQL.
require('dotenv').config({ quiet: true });
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function executar(conexao, arquivo) {
  const caminho = path.join(__dirname, '..', '..', 'banco', arquivo);
  await conexao.query(fs.readFileSync(caminho, 'utf8'));
  console.log(`Executado: banco/${arquivo}`);
}

(async () => {
  const conexao = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  try {
    await executar(conexao, 'schema.sql');
    if (process.argv.includes('--seed')) await executar(conexao, 'seed.sql');
    console.log('Banco pronto.');
  } finally {
    await conexao.end();
  }
})().catch((erro) => {
  console.error('Não foi possível criar o banco:', erro.message);
  console.error('Confira se o MySQL está ligado e se o arquivo .env está correto.');
  process.exit(1);
});