const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getMenuItems,
  getMenuItem,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  toggleAvailability,
} = require('../controllers/menuController');

router.use(protect); // all routes require auth

router.route('/').get(getMenuItems).post(createMenuItem);
router.route('/:id').get(getMenuItem).put(updateMenuItem).delete(deleteMenuItem);
router.patch('/:id/toggle', toggleAvailability);

module.exports = router;
