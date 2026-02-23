const mongoose = require('mongoose');

const jobOrderSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        required: true
    },
    vehicle: {
        type: String,
        required: true,
        trim: true
    },
    serviceDetails: {
        type: String,
        required: true,
        trim: true
    },
    status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Completed'],
        default: 'Pending'
    },
    partsUsed: [{
        part: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Inventory',
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        priceAtTimeOfService: {
            type: Number,
            required: true,
            min: 0
        }
    }],
    laborCost: {
        type: Number,
        default: 0,
        min: 0
    },
    isEstimate: {
        type: Boolean,
        default: true
    },
    totalAmount: {
        type: Number,
        default: 0,
        min: 0
    }
}, { timestamps: true });

module.exports = mongoose.model('JobOrder', jobOrderSchema);