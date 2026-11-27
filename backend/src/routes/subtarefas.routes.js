const router = require('express').Router();
const validarId = require('../middleware/id');
const controller = require('../controllers/subtarefasController');

router.param('id', validarId);

router.patch('/:id', controller.atualizar);
router.delete('/:id', controller.excluir);

module.exports = router;
