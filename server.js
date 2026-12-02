const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
const path     = require('path');
require('dotenv').config();

const authRoutes     = require('./routes/auth');
const categoryRoutes = require('./routes/category');
const menuRoutes     = require('./routes/menu');
const publicRoutes   = require('./routes/public');
const uploadRoutes   = require('./routes/upload');
const paymentRoutes  = require('./routes/payment');
const orderRoutes    = require('./routes/orders');

const app = express();

app.use(cors({
  origin: true,   // mirrors request origin — allows LAN access from phones
  credentials: true,
}));
app.use(express.json());

// Serve uploaded images — accessible at /uploads/<filename>
// Vite proxies /uploads → this server in development (see vite.config.js)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth',       authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/menu',       menuRoutes);
app.use('/api/public',     publicRoutes);    // no auth — public menu
app.use('/api/upload',     uploadRoutes);    // image upload → local disk (BACKEND/uploads/)
app.use('/api/payment',   paymentRoutes);   // Razorpay — create order + verify
app.use('/api/orders',    orderRoutes);     // live orders — save + manage

app.get('/api/health', (req, res) => res.json({ message: 'Server is running ✅' }));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(process.env.PORT, () =>
      console.log(`🚀 Server running on http://localhost:${process.env.PORT}`)
    );
  })
  .catch((err) => { console.error('❌ MongoDB error:', err.message); process.exit(1); });
