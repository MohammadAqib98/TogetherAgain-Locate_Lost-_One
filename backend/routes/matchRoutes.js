const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { searchMatch, submitReport } = require('../controllers/matchController');
const { protect } = require('../middleware/authMiddleware');

// Setup multer for local file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/')
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, 'match-' + uniqueSuffix + path.extname(file.originalname))
    }
});

const upload = multer({ storage: storage });

// Public can search
router.post('/', upload.single('image'), searchMatch);

// Public can submit report (optionally authenticated to track who reported)
// Use protect but gracefully handle if no token (modify auth middleware or custom)
// Simplification: We'll leave it public for the boilerplate
router.post('/report', submitReport);

module.exports = router;
