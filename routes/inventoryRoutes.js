const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

router.post('/', verifyToken, isAdmin, inventoryController.addPart);
router.get('/', verifyToken, inventoryController.getAllParts);
router.get('/low-stock', verifyToken, inventoryController.getLowStockParts);
router.put('/:partId', verifyToken, isAdmin, inventoryController.updatePart);

module.exports = router;