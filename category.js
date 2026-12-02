const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getCategories,
  getCategoryItems,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');

router.use(protect);

router.route('/').get(getCategories).post(createCategory);
router.get('/:id/items', getCategoryItems);
router.route('/:id').put(updateCategory).delete(deleteCategory);

module.exports = router;
