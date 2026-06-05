const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const auth = require('../middleware/auth');

// Initialize Razorpay
console.log('[PAYMENT_DEBUG] Init Razorpay with Key ID:', process.env.RAZORPAY_KEY_ID || 'rzp_test_SRZsO7VGZvLFz3');
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_SRZsO7VGZvLFz3',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'LgyJY4gJrIaYhwXkek9LjHaq',
});

// @route   POST api/payment/create-order
// @desc    Create a new Razorpay order
// @access  Private
router.post('/create-order', auth, async (req, res) => {
    try {
        const { amount } = req.body;
        
        if (!amount) {
            return res.status(400).json({ msg: 'Amount is required' });
        }

        const options = {
            amount: amount * 100, // amount in smallest currency unit (paise)
            currency: "INR",
            receipt: `receipt_order_${Math.floor(Math.random() * 10000)}`,
        };

        const order = await razorpay.orders.create(options);

        if (!order) {
            return res.status(500).json({ msg: 'Failed to create order' });
        }

        res.json({
            id: order.id,
            currency: order.currency,
            amount: order.amount,
        });
    } catch (err) {
        console.error('Error creating razorpay order:', JSON.stringify(err, null, 2));
        res.status(500).json({ msg: 'Payment setup error. Please check your Razorpay keys.', error: err.error?.description || err.message });
    }
});

module.exports = router;
