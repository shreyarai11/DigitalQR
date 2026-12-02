const express = require('express');
const router  = express.Router();
const Order   = require('../models/Order');
const { protect } = require('../middleware/auth');

// ── POST /api/orders  (no auth — called from public menu after checkout) ──────
router.post('/', async (req, res) => {
  try {
    const { restaurantId, orderId, items, total, table } = req.body;
    if (!restaurantId || !orderId || !items?.length || !total) {
      return res.status(400).json({ success: false, message: 'Missing required fields.' });
    }
    const order = await Order.create({ restaurant: restaurantId, orderId, items, total, table: Number(table) || 0 });
    res.status(201).json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── GET /api/orders  (auth — restaurant owner sees their live orders) ─────────
router.get('/', protect, async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { restaurant: req.user._id };
    if (status && status !== 'all') filter.status = status;

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ── PATCH /api/orders/:id/status  (auth — update order status) ───────────────
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ['new', 'preparing', 'ready', 'completed'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status.' });
    }
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, restaurant: req.user._id },
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ success: false, message: 'Order not found.' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
