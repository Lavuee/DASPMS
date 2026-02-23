const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

router.get('/sales', verifyToken, isAdmin, reportController.getSalesReport);

module.exports = router;