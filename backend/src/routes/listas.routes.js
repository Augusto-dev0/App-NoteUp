const router = require('express').Router();
const validarId = require('../middleware/id');
const controller = require('../controllers/listasController');

router.param('id', validarId);

router.get('/', controller.listar);
router.post('/', controller.criar);

// Rotas fixas da lixeira vêm ANTES das rotas com /:id,
// senão "lixeira" seria lido como se fosse um id.
router.get('/lixeira', controller.listarLixeira);
router.delete('/lixeira', controller.esvaziarLixeira);

router.put('/:id', controller.atualizar);
router.delete('/:id', controller.excluir);
router.patch('/:id/restaurar', controller.restaurar);
router.delete('/:id/definitivo', controller.excluirDefinitivo);

module.exports = router;
