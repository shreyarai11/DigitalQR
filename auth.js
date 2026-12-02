const express = require('express');
const router  = express.Router();
const { protect } = require('../middleware/auth');
const {
  signup, login, getMe,
  updateProfile,
  changePassword, updateEmail, deleteAccount,
} = require('../controllers/authController');

router.post('/signup', signup);
router.post('/login',  login);
router.get ('/me',     protect, getMe);

router.put   ('/profile',         protect, updateProfile);
router.put   ('/change-password', protect, changePassword);
router.put   ('/update-email',    protect, updateEmail);
router.delete('/delete-account',  protect, deleteAccount);

module.exports = router;
