const Customer = require('../models/Customer');

exports.createCustomer = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, address } = req.body;
        
        const newCustomer = new Customer({
            firstName,
            lastName,
            email,
            phone,
            address
        });
        
        await newCustomer.save();
        res.status(201).json(newCustomer);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'A customer with this email already exists' });
        }
        res.status(500).json({ message: 'Error creating customer', error: error.message });
    }
};

exports.getAllCustomers = async (req, res) => {
    try {
        const customers = await Customer.find().sort({ createdAt: -1 });
        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching customers', error: error.message });
    }
};

exports.getCustomerById = async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);
        if (!customer) {
            return res.status(404).json({ message: 'Customer not found' });
        }
        res.status(200).json(customer);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching customer', error: error.message });
    }
};

exports.updateCustomer = async (req, res) => {
    try {
        const updatedCustomer = await Customer.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true, runValidators: true }
        );
        if (!updatedCustomer) {
            return res.status(404).json({ message: 'Customer not found' });
        }
        res.status(200).json(updatedCustomer);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Email already exists' });
        }
        res.status(500).json({ message: 'Error updating customer', error: error.message });
    }
};