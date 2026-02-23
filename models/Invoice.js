const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
    referenceNumber: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    jobOrder: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'JobOrder'
    },
    transactionType: {
        type: String,
        enum: ['Service', 'Parts Only'],
        required: true
    },
    partsSold: [{
        part: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Inventory'
        },
        quantity: {
            type: Number,
            min: 1
        },
        price: {
            type: Number,
            min: 0
        }
    }],
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    amountPaid: {
        type: Number,
        default: 0,
        min: 0
    },
    paymentStatus: {
        type: String,
        enum: ['Pending', 'Partial', 'Paid'],
        default: 'Pending'
    },
    paymentMethod: {
        type: String,
        enum: ['Cash', 'GCash', 'Cheque', 'Bank Transfer']
    },
    paymentReference: {
        type: String,
        trim: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Invoice', invoiceSchema);