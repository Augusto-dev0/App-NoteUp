const router = require('express').Router();
const validarId = require('../middleware/id');
const controller = require('../controllers/lembretesController');

router.param('id', validarId);

router.get('/', controller.listar);
router.post('/', controller.criar);

// Rotas fixas da lixeira vêm ANTES das rotas com /:id.
router.get('/lixeira', controller.listarLixeira);
router.delete('/lixeira', controller.esvaziarLixeira);

router.get('/:id', controller.buscar);
router.put('/:id', controller.atualizar);
router.delete('/:id', controller.excluir);
router.patch('/:id/concluir', controller.concluir);
router.patch('/:id/restaurar', controller.restaurar);
router.delete('/:id/definitivo', controller.excluirDefinitivo);

router.post('/:id/subtarefas', controller.criarSubtarefa);

module.exports = router;
