const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Customer',
        required: true
    },
    plateNumber: {
        type: String,
        required: true,
        unique: true,
        uppercase: true,
        trim: true
    },
    make: {
        type: String, // e.g., Toyota, Isuzu, or 'Farm Equipment'
        required: true,
        trim: true
    },
    model: {
        type: String, // e.g., Vios, Traviz, Tractor
        required: true,
        trim: true
    },
    year: {
        type: String,
        trim: true
    },
    color: {
        type: String,
        trim: true
    },
    notes: {
        type: String, // For mechanics to note specific conditions (e.g., "converted engine")
        trim: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Vehicle', vehicleSchema);