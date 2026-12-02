const express = require('express');
const router  = express.Router();
const crypto  = require('crypto');

// Razorpay is loaded lazily so the server still starts if keys aren't set yet
let razorpayInstance = null;

function getRazorpay() {
  if (razorpayInstance) return razorpayInstance;
  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || RAZORPAY_KEY_ID === 'your_razorpay_key_id') return null;
  const Razorpay = require('razorpay');
  razorpayInstance = new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET });
  return razorpayInstance;
}

// ── POST /api/payment/create-order ─────────────────────────────────────────────
// Public (no auth) — called by a customer on the public menu page.
// Body: { amount: <number in rupees>, restaurantName: string }
// Returns: { orderId, amount, currency, keyId }
router.post('/create-order', async (req, res) => {
  const rzp = getRazorpay();
  if (!rzp) {
    return res.status(503).json({
      success: false,
      message: 'Payments are not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env',
    });
  }

  const { amount } = req.body;   // amount in ₹ from frontend
  if (!amount || Number(amount) <= 0) {
    return res.status(400).json({ success: false, message: 'Invalid amount.' });
  }

  try {
    const order = await rzp.orders.create({
      amount:   Math.round(Number(amount) * 100),  // convert ₹ → paise
      currency: 'INR',
      receipt:  `dqr_${Date.now()}`,
    });

    res.json({
      success:  true,
      orderId:  order.id,
      amount:   order.amount,    // in paise
      currency: order.currency,
      keyId:    process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message || 'Could not create order.' });
  }
});

// ── POST /api/payment/verify ───────────────────────────────────────────────────
// Verifies the HMAC signature Razorpay sends after a successful payment.
// Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
router.post('/verify', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return res.status(400).json({ success: false, message: 'Missing payment fields.' });
  }

  const body     = `${razorpay_order_id}|${razorpay_payment_id}`;
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
    .update(body)
    .digest('hex');

  if (expected === razorpay_signature) {
    return res.json({ success: true, paymentId: razorpay_payment_id });
  }
  return res.status(400).json({ success: false, message: 'Payment verification failed.' });
});

module.exports = router;
