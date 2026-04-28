const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { reportMissingPerson, getMissingPersons, getUserFamilyMembers, getMissingPersonById, updateReportStatus, deleteReport } = require('../controllers/missingController');
const { protect, adminOrPoliceOnly } = require('../middleware/authMiddleware');

// Setup multer for local file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/uploads/')
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit per file
});

router.route('/')
    .post(protect, upload.fields([
        { name: 'images', maxCount: 5 },
        { name: 'irisImage', maxCount: 1 }
    ]), reportMissingPerson)
    .get(getMissingPersons);

router.route('/family')
    .get(protect, getUserFamilyMembers);

router.route('/:id/status')
    .put(protect, updateReportStatus);

router.route('/:id')
    .get(getMissingPersonById)
    .delete(protect, deleteReport);

module.exports = router;
