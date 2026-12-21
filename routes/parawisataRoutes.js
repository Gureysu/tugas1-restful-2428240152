const express = require('express');
const router = express.Router();
const c = require('../controllers/ParawisataControllers');
const verifyToken  = require('../middlewares/verifyToken');
const hanyaRole = require('../middlewares/hanyaRole');


router.get('/', c.getAll);
router.get('/:id', c.getById);

router.post('/', verifyToken , hanyaRole('user', 'admin'), c.create);
router.put('/:id', verifyToken , hanyaRole('user', 'admin'), c.update);

router.delete('/:id', verifyToken , hanyaRole('admin'), c.remove);

module.exports = router;
