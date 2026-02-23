const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const { verifyToken } = require('../middlewares/authMiddleware');

// Create a new invoice (Billing Job Orders or Direct POS)
router.post('/', verifyToken, invoiceController.createInvoice);

// Get all invoices for the table
router.get('/', verifyToken, invoiceController.getAllInvoices);

// Update payment for partial balances
router.put('/:invoiceId/payment', verifyToken, invoiceController.updatePayment);

module.exports = router;