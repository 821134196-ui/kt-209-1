const express = require('express');
const router = express.Router();
const { createOrder, getOrderById, getOrders, payOrder, getRenewalReminders } = require('./controller');

router.get('/orders', getOrders);
router.get('/orders/:id', getOrderById);
router.post('/orders', createOrder);
router.post('/pay/:id', payOrder);
router.get('/renewal-reminders/:studentId', getRenewalReminders);

module.exports = router;
