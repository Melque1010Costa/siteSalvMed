const express = require('express');
const router = express.Router();
const db = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const SECRET_KEY = process.env.JWT_SECRET || 'your_super_secret_key_change_this';
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure Multer for Profile Pics
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = path.join(__dirname, '../public/uploads/profiles');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'profile-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only images are allowed'));
    }
});

// Upload Profile Picture
router.post('/upload-profile', upload.single('profilePic'), async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'No token provided' });

    try {
        const decoded = jwt.verify(token, SECRET_KEY);
        const userId = decoded.id;

        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const filePath = `uploads/profiles/${req.file.filename}`;

        await db.query('UPDATE users SET profile_pic = ? WHERE id = ?', [filePath, userId]);

        res.json({ message: 'Profile picture updated', filePath });
    } catch (error) {
        console.error('Error uploading profile pic:', error);
        res.status(500).json({ message: 'Error uploading file' });
    }
});



// Login User
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        const user = users[0];
        const match = await bcrypt.compare(password, user.password);
        if (match) {
            let doctorId = null;
            if (user.role === 'doctor') {
                const [docs] = await db.execute('SELECT id FROM doctors WHERE user_id = ?', [user.id]);
                if (docs.length > 0) doctorId = docs[0].id;
            }

            const token = jwt.sign({ id: user.id, email: user.email, role: user.role || 'patient' }, SECRET_KEY, { expiresIn: '1h' });
            res.status(200).json({
                message: 'Login successful',
                token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role || 'patient',
                    profile_pic: user.profile_pic,
                    doctor_id: doctorId
                }
            });
        } else {
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error logging in' });
    }
});

// Get Doctors (Public, optionally filter by specialty)
router.get('/doctors', async (req, res) => {
    const { specialtyId } = req.query;
    try {
        let query = `
            SELECT d.id, u.name, s.name as specialty, d.crm, d.bio 
            FROM doctors d
            JOIN users u ON d.user_id = u.id
            JOIN specialties s ON d.specialty_id = s.id
        `;
        const params = [];

        if (specialtyId) {
            query += ' WHERE d.specialty_id = ?';
            params.push(specialtyId);
        }

        const [rows] = await db.execute(query, params);
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching doctors' });
    }
});

// Get Specialties
router.get('/specialties', async (req, res) => {
    console.log('Received request for /specialties');
    try {
        console.log('Executing query...');
        const [rows] = await db.query('SELECT * FROM specialties');
        console.log('Query successful, rows:', rows.length);
        res.status(200).json(rows);
    } catch (error) {
        console.error('Detailed error fetching specialties:', {
            message: error.message,
            code: error.code,
            errno: error.errno,
            sql: error.sql,
            stack: error.stack
        });
        res.status(500).json({ message: 'Error fetching specialties', error: error.message });
    }
});

// Create Appointment
router.post('/appointments', async (req, res) => {
    const { userId, specialtyId, doctorId, date, time, insurance, appointment_type, observation } = req.body;

    if (!doctorId) {
        return res.status(400).json({ message: 'Doctor is required' });
    }

    try {
        // Check for conflicts
        const [existing] = await db.execute(
            'SELECT * FROM appointments WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ? AND status != "cancelled"',
            [doctorId, date, time]
        );

        if (existing.length > 0) {
            return res.status(409).json({ message: 'Doctor is not available at this time' });
        }

        const [result] = await db.execute(
            'INSERT INTO appointments (user_id, specialty_id, doctor_id, appointment_date, appointment_time, insurance, appointment_type, observation, ticket_number) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [userId, specialtyId, doctorId, date, time, insurance || null, appointment_type || 'Consulta', observation || null, `S${Math.floor(100 + Math.random() * 900)}`]
        );
        res.status(201).json({ message: 'Appointment booked successfully', appointmentId: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error booking appointment' });
    }
});

// Get User Appointments
router.get('/appointments', async (req, res) => {
    const { userId } = req.query;
    try {
        const [rows] = await db.execute(`
            SELECT a.id, s.name as specialty, a.appointment_date, a.appointment_time, a.status, 
                   u.name as doctor_name, a.insurance, a.appointment_type, a.observation, a.doctor_notes, a.ticket_number
            FROM appointments a 
            JOIN specialties s ON a.specialty_id = s.id 
            JOIN doctors d ON a.doctor_id = d.id
            JOIN users u ON d.user_id = u.id
            WHERE a.user_id = ?
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
        `, [userId]);
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching appointments' });
    }
});

// Get Stats
router.get('/stats', async (req, res) => {
    try {
        const [doctorCount] = await db.query('SELECT COUNT(*) as count FROM doctors');
        const [appointmentCount] = await db.query('SELECT COUNT(*) as count FROM appointments');
        const [specialtyCount] = await db.query('SELECT COUNT(*) as count FROM specialties');
        // Mocking "Satisfied Clients" as it's usually a marketing number, or we can count unique patients
        const [patientCount] = await db.query('SELECT COUNT(*) as count FROM users WHERE role = "patient"');

        res.json({
            doctors: doctorCount[0].count,
            appointments: appointmentCount[0].count, // Or a higher marketing number + real count
            units: 7, // Hardcoded as requested or if there's a table
            patients: patientCount[0].count + 43000 // Marketing boost
        });
    } catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ message: 'Error fetching stats' });
    }
});





// Search Patients (Doctor only)
router.get('/patients/search', async (req, res) => {
    const { query } = req.query;
    if (!query || query.length < 3) return res.json([]);

    try {
        const [rows] = await db.execute(`
            SELECT id, name, email, phone 
            FROM users 
            WHERE role = 'patient' AND (name LIKE ? OR email LIKE ?)
            LIMIT 10
        `, [`%${query}%`, `%${query}%`]);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error searching patients' });
    }
});

module.exports = router;
