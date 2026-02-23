const Invoice = require('../models/Invoice');
const JobOrder = require('../models/JobOrder');
const Inventory = require('../models/Inventory');

exports.createInvoice = async (req, res) => {
    try {
        const { 
            referenceNumber, jobOrder, transactionType, partsSold,
            totalAmount, amountPaid, paymentMethod, paymentReference 
        } = req.body;

        if (transactionType === 'Service' && amountPaid > 0) {
            const minimumDownPayment = totalAmount * 0.5;
            if (amountPaid < minimumDownPayment) {
                return res.status(400).json({ 
                    message: `Service transactions require a minimum 50% down payment. Minimum required: ₱${minimumDownPayment}` 
                });
            }
        }

        let status = 'Pending';
        if (amountPaid >= totalAmount) {
            status = 'Paid';
        } else if (amountPaid > 0) {
            status = 'Partial';
        }

        // Handle Direct Parts Sale
        if (transactionType === 'Parts Only' && partsSold && partsSold.length > 0) {
            for (const item of partsSold) {
                const part = await Inventory.findById(item.part);
                if (!part || part.quantity < item.quantity) {
                    return res.status(400).json({ message: 'Insufficient stock for a requested part' });
                }
            }
            for (const item of partsSold) {
                await Inventory.findByIdAndUpdate(item.part, { $inc: { quantity: -item.quantity } });
            }
        }

        // Handle Job Order Billing (Convert Estimate -> Active -> Deduct Stock)
        if (transactionType === 'Service' && jobOrder) {
            const jo = await JobOrder.findById(jobOrder);
            if (!jo) return res.status(404).json({ message: 'Job Order not found' });

            if (jo.isEstimate && amountPaid > 0) {
                for (const item of jo.partsUsed) {
                    const part = await Inventory.findById(item.part);
                    if (!part || part.quantity < item.quantity) {
                        return res.status(400).json({ message: 'Insufficient stock for parts used in this Job Order' });
                    }
                }
                for (const item of jo.partsUsed) {
                    await Inventory.findByIdAndUpdate(item.part, { $inc: { quantity: -item.quantity } });
                }
                jo.isEstimate = false; // Officially active
            }

            if (status === 'Paid') {
                jo.status = 'Completed';
            } else if (status === 'Partial') {
                jo.status = 'In Progress';
            }
            await jo.save();
        }

        const newInvoice = new Invoice({
            referenceNumber, jobOrder, transactionType, partsSold,
            totalAmount, amountPaid, paymentStatus: status, paymentMethod, paymentReference
        });

        await newInvoice.save();
        res.status(201).json(newInvoice);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Reference number already exists' });
        }
        res.status(500).json({ message: 'Error creating invoice', error: error.message });
    }
};

exports.getAllInvoices = async (req, res) => {
    try {
        const invoices = await Invoice.find()
            .populate('jobOrder')
            .populate('partsSold.part')
            .sort({ createdAt: -1 });
        res.status(200).json(invoices);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching invoices', error: error.message });
    }
};

exports.updatePayment = async (req, res) => {
    try {
        const { invoiceId } = req.params;
        const { additionalPayment, paymentMethod, paymentReference } = req.body;

        const invoice = await Invoice.findById(invoiceId);
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

        invoice.amountPaid += Number(additionalPayment);
        invoice.paymentMethod = paymentMethod || invoice.paymentMethod;
        invoice.paymentReference = paymentReference || invoice.paymentReference;

        if (invoice.amountPaid >= invoice.totalAmount) {
            invoice.paymentStatus = 'Paid';
            if (invoice.jobOrder) {
                await JobOrder.findByIdAndUpdate(invoice.jobOrder, { status: 'Completed' });
            }
        } else {
            invoice.paymentStatus = 'Partial';
        }

        await invoice.save();
        res.status(200).json(invoice);
    } catch (error) {
        res.status(500).json({ message: 'Error updating payment', error: error.message });
    }
};