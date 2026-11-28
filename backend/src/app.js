// Monta o app Express. O server.js só chama listen(); os testes importam este arquivo.
require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const { rotaNaoEncontrada, tratarErros } = require('./middleware/erros');

if (!process.env.JWT_SECRET) {
  throw new Error('Defina JWT_SECRET no arquivo .env (veja .env.example)');
}

const app = express();

app.use(cors());
// O limite maior existe por causa da foto de perfil, que viaja em base64.
app.use(express.json({ limit: '8mb' }));

// Log simples de cada requisição (útil para mostrar no vídeo de apresentação)
if (process.env.NODE_ENV !== 'test') {
  app.use((req, res, next) => {
    res.on('finish', () => console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode}`));
    next();
  });
}

app.use(routes);
app.use(rotaNaoEncontrada);
app.use(tratarErros);

module.exports = app;