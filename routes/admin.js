const express = require('express');
const router = express.Router();
const db = require('../config/database');
const bcrypt = require('bcrypt');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// Middleware: Require Admin Role
router.use(authenticateToken, authorizeRole(['admin']));

// Create Doctor
router.post('/doctors', async (req, res) => {
    const { name, email, password, phone, specialtyId, crm, bio } = req.body;
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Create User
        const hashedPassword = await bcrypt.hash(password, 10);
        const [userResult] = await connection.query(
            'INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)',
            [name, email, hashedPassword, phone, 'doctor']
        );
        const userId = userResult.insertId;

        // 2. Create Doctor Profile
        await connection.query(
            'INSERT INTO doctors (user_id, specialty_id, crm, bio) VALUES (?, ?, ?, ?)',
            [userId, specialtyId, crm, bio]
        );

        await connection.commit();
        res.status(201).json({ message: 'Doctor created successfully' });
    } catch (error) {
        await connection.rollback();
        console.error(error);
        res.status(500).json({ message: 'Error creating doctor', error: error.message });
    } finally {
        connection.release();
    }
});

// Get All Doctors (Admin View)
router.get('/doctors', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT d.id, u.name, u.email, s.name as specialty, d.crm 
            FROM doctors d
            JOIN users u ON d.user_id = u.id
            JOIN specialties s ON d.specialty_id = s.id
        `);
        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching doctors' });
    }
});

// Create Specialty
router.post('/specialties', async (req, res) => {
    const { name, description, imageUrl } = req.body;
    try {
        await db.query(
            'INSERT INTO specialties (name, description, image_url) VALUES (?, ?, ?)',
            [name, description, imageUrl]
        );
        res.status(201).json({ message: 'Specialty created successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error creating specialty' });
    }
});

// Dashboard Stats
router.get('/stats', async (req, res) => {
    try {
        const [users] = await db.query('SELECT COUNT(*) as count FROM users WHERE role = "patient"');
        const [doctors] = await db.query('SELECT COUNT(*) as count FROM doctors');
        const [appointments] = await db.query('SELECT COUNT(*) as count FROM appointments');

        res.status(200).json({
            patients: users[0].count,
            doctors: doctors[0].count,
            appointments: appointments[0].count
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching stats' });
    }
});

// Get specific doctor's appointments (for Admin view)
router.get('/doctors/:id/appointments', async (req, res) => {
    try {
        const doctorId = req.params.id;
        const [rows] = await db.query(
            `SELECT a.id, a.appointment_date, a.appointment_time, 
                    u.name as patient_name, s.name as specialty_name, a.status
             FROM appointments a
             JOIN users u ON a.user_id = u.id
             JOIN specialties s ON a.specialty_id = s.id
             WHERE a.doctor_id = ?
             ORDER BY a.appointment_date, a.appointment_time`,
            [doctorId]
        );
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching doctor appointments', error: error.message });
    }
});

module.exports = router;
