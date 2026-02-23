const JobOrder = require('../models/JobOrder');
const Inventory = require('../models/Inventory');

exports.createJobOrder = async (req, res) => {
    try {
        const { customer, vehicle, serviceDetails, partsUsed, laborCost, isEstimate } = req.body;
        
        let totalPartsCost = 0;
        
        for (const item of partsUsed) {
            const part = await Inventory.findById(item.part);
            if (!part) {
                return res.status(404).json({ message: 'Part not found' });
            }
            if (!isEstimate && part.quantity < item.quantity) {
                return res.status(400).json({ message: 'Insufficient stock for a requested part' });
            }
            item.priceAtTimeOfService = part.price;
            totalPartsCost += (part.price * item.quantity);
        }

        const totalAmount = totalPartsCost + (laborCost || 0);

        const newJobOrder = new JobOrder({
            customer,
            vehicle,
            serviceDetails,
            partsUsed,
            laborCost,
            isEstimate,
            totalAmount
        });

        if (!isEstimate) {
            for (const item of partsUsed) {
                await Inventory.findByIdAndUpdate(item.part, {
                    $inc: { quantity: -item.quantity }
                });
            }
        }

        await newJobOrder.save();
        res.status(201).json(newJobOrder);
    } catch (error) {
        res.status(500).json({ message: 'Error creating job order', error: error.message });
    }
};

exports.getJobOrders = async (req, res) => {
    try {
        const jobOrders = await JobOrder.find()
            .populate('customer')
            .populate('vehicle')
            .populate('partsUsed.part');
        res.status(200).json(jobOrders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching job orders', error: error.message });
    }
};

exports.updateJobOrderStatus = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status, isEstimate } = req.body;

        const jobOrder = await JobOrder.findById(orderId);
        if (!jobOrder) {
            return res.status(404).json({ message: 'Job order not found' });
        }

        if (jobOrder.isEstimate && isEstimate === false) {
            for (const item of jobOrder.partsUsed) {
                const part = await Inventory.findById(item.part);
                if (part.quantity < item.quantity) {
                    return res.status(400).json({ message: 'Insufficient stock to proceed with repair' });
                }
            }
            for (const item of jobOrder.partsUsed) {
                await Inventory.findByIdAndUpdate(item.part, {
                    $inc: { quantity: -item.quantity }
                });
            }
            jobOrder.isEstimate = false;
        }

        if (status) {
            jobOrder.status = status;
        }

        await jobOrder.save();
        res.status(200).json(jobOrder);
    } catch (error) {
        res.status(500).json({ message: 'Error updating job order', error: error.message });
    }
};