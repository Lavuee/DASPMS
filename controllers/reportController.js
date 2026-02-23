const Invoice = require('../models/Invoice');

exports.getSalesReport = async (req, res) => {
    try {
        const { period } = req.query; 
        const now = new Date();
        let startDate = new Date();

        if (period === 'daily') {
            startDate.setHours(0, 0, 0, 0);
        } else if (period === 'weekly') {
            startDate.setDate(now.getDate() - 7);
        } else if (period === 'monthly') {
            startDate.setMonth(now.getMonth() - 1);
        } else {
            return res.status(400).json({ message: 'Invalid period. Use daily, weekly, or monthly.' });
        }

        const reports = await Invoice.aggregate([
            {
                $match: {
                    createdAt: { $gte: startDate, $lte: now },
                    paymentStatus: { $in: ['Paid', 'Partial'] }
                }
            },
            {
                $group: {
                    _id: "$transactionType",
                    totalRevenue: { $sum: "$amountPaid" },
                    transactionCount: { $sum: 1 }
                }
            }
        ]);

        res.status(200).json({
            period,
            reportGeneratedAt: now,
            data: reports
        });
    } catch (error) {
        res.status(500).json({ message: 'Error generating report', error: error.message });
    }
};