const router = require('express').Router();
const c = require('../controllers/applicationController');
const v = require('../middleware/validate');

router.get('/', v.validateListQuery, c.list);
router.get('/stats', c.stats); // must come before '/:id'
router.get('/:id', v.validateId, c.getOne);
router.post('/', v.validateCreate, c.create);
router.put('/:id', v.validateUpdate, c.update);
router.delete('/:id', v.validateId, c.remove);

module.exports = router;
