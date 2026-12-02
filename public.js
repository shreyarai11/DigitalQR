const express  = require('express');
const router   = express.Router();
const User     = require('../models/User');
const Category = require('../models/Category');
const MenuItem = require('../models/MenuItem');

// GET /api/public/:restaurantId  — no auth, used by the public QR menu page
// restaurantId is the MongoDB _id of the restaurant owner / User document
router.get('/:restaurantId', async (req, res) => {
  try {
    const user = await User.findById(req.params.restaurantId);
    if (!user) return res.status(404).json({ success: false, message: 'Restaurant not found' });

    const categories = await Category.find({ owner: user._id }).sort({ sortOrder: 1, createdAt: 1 });
    const items      = await MenuItem.find({ owner: user._id, isAvailable: true })
      .populate('category', 'name')
      .sort({ createdAt: 1 });

    // Group items by category
    const grouped = categories.map((cat) => ({
      _id:         cat._id,
      name:        cat.name,
      description: cat.description,
      icon:        cat.icon,
      items:       items.filter((item) => String(item.category?._id) === String(cat._id)),
    })).filter((g) => g.items.length > 0);   // hide empty categories on public page

    res.json({
      success: true,
      restaurant: {
        id:             user._id,
        restaurantName: user.restaurantName,
        ownerName:      user.name,
        description:    user.description || '',
        address:        user.address     || '',
        phone:          user.phone       || '',
        logo:           user.logo        || '',
        coverImage:     user.coverImage  || '',
        facebook:           user.facebook            || '',
        instagram:          user.instagram           || '',
        google_review_link: user.google_review_link  || '',
        isOpen:         user.isOpen !== undefined ? user.isOpen : true,
      },
      menu: grouped,
      totalItems: items.length,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
