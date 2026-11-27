const router = require('express').Router();
const controller = require('../controllers/authController');

router.post('/cadastro', controller.cadastrar);
router.post('/login', controller.entrar);

module.exports = router;
