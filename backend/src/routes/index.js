const router = require('express').Router();
const autenticar = require('../middleware/auth');
const db = require('../config/db');

// Rotas públicas
router.get('/saude', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.json({ status: 'ok' });
  } catch {
    res.status(503).json({ erro: 'Banco de dados indisponível' });
  }
});
router.use('/auth', require('./auth.routes'));

// Tudo daqui para baixo exige login
router.use(autenticar);
router.use('/usuarios', require('./usuarios.routes'));
router.use('/listas', require('./listas.routes'));
router.use('/lembretes', require('./lembretes.routes'));
router.use('/subtarefas', require('./subtarefas.routes'));

module.exports = router;
