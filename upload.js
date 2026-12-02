/**
 * POST /api/upload
 * Authenticated. Accepts a single `image` field (multipart/form-data).
 * Saves the file to BACKEND/uploads/ and returns a relative URL.
 *
 * Response: { success: true, url: "/uploads/<filename>" }
 *
 * The URL is intentionally relative so it works in both development
 * (via the Vite /uploads proxy) and production (same-origin or behind a CDN).
 */

const express        = require('express');
const router         = express.Router();
const { protect }    = require('../middleware/auth');
const { upload }     = require('../middleware/upload');

router.post('/', protect, (req, res) => {
  // Wrap multer in a callback so we can return clean JSON on every error
  upload.single('image')(req, res, (err) => {

    if (err instanceof Error) {
      // multer validation error (bad type, too large, etc.)
      const status = err.message.toLowerCase().includes('allowed') ? 415 : 400;
      return res.status(status).json({ success: false, message: err.message });
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No image file was provided.' });
    }

    // Return a root-relative URL — works via the Vite proxy and in production
    const url = `/uploads/${req.file.filename}`;
    return res.status(201).json({ success: true, url });
  });
});

module.exports = router;
