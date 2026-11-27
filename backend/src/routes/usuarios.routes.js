const router = require('express').Router();
const controller = require('../controllers/usuariosController');

router.get('/me', controller.perfil);
router.put('/me', controller.atualizarPerfil);
router.delete('/me', controller.excluirConta);

module.exports = router;
