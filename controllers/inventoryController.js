const Inventory = require('../models/Inventory');

exports.addPart = async (req, res) => {
    try {
        const { itemName, partNumber, description, price, quantity, supplier, lowStockThreshold } = req.body;
        const newPart = new Inventory({ itemName, partNumber, description, price, quantity, supplier, lowStockThreshold });
        
        await newPart.save();
        res.status(201).json(newPart);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Part number already exists' });
        }
        res.status(500).json({ message: 'Error adding inventory part', error: error.message });
    }
};

exports.getAllParts = async (req, res) => {
    try {
        const parts = await Inventory.find().sort({ itemName: 1 });
        res.status(200).json(parts);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching inventory', error: error.message });
    }
};

exports.getLowStockParts = async (req, res) => {
    try {
        const lowStockParts = await Inventory.find({ $expr: { $lte: ["$quantity", "$lowStockThreshold"] } }).sort({ quantity: 1 });
        res.status(200).json(lowStockParts);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching low stock parts', error: error.message });
    }
};

exports.updatePart = async (req, res) => {
    try {
        const { partId } = req.params;
        const updates = req.body;
        
        const updatedPart = await Inventory.findByIdAndUpdate(partId, updates, { new: true, runValidators: true });
        
        if (!updatedPart) {
            return res.status(404).json({ message: 'Part not found' });
        }
        res.status(200).json(updatedPart);
    } catch (error) {
        res.status(500).json({ message: 'Error updating part', error: error.message });
    }
};