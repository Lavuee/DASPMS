const express = require('express');
const router = express.Router();
const jobOrderController = require('../controllers/jobOrderController');
const { verifyToken } = require('../middlewares/authMiddleware');

// Route to create a new job order or estimate
router.post('/', verifyToken, jobOrderController.createJobOrder);

// Route to retrieve all job orders
router.get('/', verifyToken, jobOrderController.getJobOrders);

// Route to update status or convert an estimate to a final order
router.put('/:orderId', verifyToken, jobOrderController.updateJobOrderStatus);

module.exports = router;