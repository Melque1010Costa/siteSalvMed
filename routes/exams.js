const express = require('express');
const router = express.Router();
const db = require('../config/database');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// Configure Multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, '../public/uploads/exams');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|pdf/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Error: File upload only supports images and PDFs!'));
    }
});

// Middleware: Require Auth
router.use(authenticateToken);

// Upload Exam (Doctor only)
router.post('/upload', authorizeRole(['doctor']), upload.single('examFile'), async (req, res) => {
    const { patientId, description } = req.body;
    const doctorId = req.user.id; // User ID
    const file = req.file;

    if (!file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }

    try {
        // Get Doctor ID from doctors table
        const [doctors] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [doctorId]);
        if (doctors.length === 0) return res.status(403).json({ message: 'Not authorized' });
        const realDoctorId = doctors[0].id;

        await db.query(
            'INSERT INTO exam_results (patient_id, doctor_id, file_name, file_path, description) VALUES (?, ?, ?, ?, ?)',
            [patientId, realDoctorId, file.filename, `/uploads/exams/${file.filename}`, description]
        );

        res.status(201).json({ message: 'Exam uploaded successfully' });
    } catch (error) {
        console.error('Error uploading exam:', error);
        res.status(500).json({ message: 'Error uploading exam' });
    }
});

// Get My Exams (Patient)
router.get('/my-exams', authorizeRole(['patient']), async (req, res) => {
    const userId = req.user.id;
    try {
        const [rows] = await db.query(`
            SELECT e.id, e.file_name, e.file_path, e.description, e.upload_date, d_user.name as doctor_name
            FROM exam_results e
            JOIN doctors d ON e.doctor_id = d.id
            JOIN users d_user ON d.user_id = d_user.id
            WHERE e.patient_id = ?
            ORDER BY e.upload_date DESC
        `, [userId]);
        res.json(rows);
    } catch (error) {
        console.error('Error fetching exams:', error);
        res.status(500).json({ message: 'Error fetching exams' });
    }
});

module.exports = router;
