const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
    itemName: {
        type: String,
        required: true,
        trim: true
    },
    partNumber: {
        type: String,
        trim: true,
        unique: true, // Useful for exact part identification
        sparse: true  // Allows null/undefined values if a part has no number
    },
    description: {
        type: String,
        trim: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    quantity: {
        type: Number,
        required: true,
        min: 0,
        default: 0
    },
    supplier: {
        type: String, // Simple string to support the "reorder reference list" without full supplier management 
        trim: true
    },
    lowStockThreshold: {
        type: Number,
        default: 4, // Sets the trigger point for alerts based on the "3-4 unit" requirement [cite: 49, 78, 138]
        min: 0
    }
}, { timestamps: true });

module.exports = mongoose.model('Inventory', inventorySchema);