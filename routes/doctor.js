const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// Middleware: Require Doctor Role
router.use(authenticateToken, authorizeRole(['doctor']));

// Get My Appointments
router.get('/appointments', async (req, res) => {
    const userId = req.user.id; // From token
    try {
        // Find doctor ID from user ID
        const [doctors] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [userId]);
        if (doctors.length === 0) {
            return res.status(404).json({ message: 'Doctor profile not found' });
        }
        const doctorId = doctors[0].id;

        const [rows] = await db.query(`
            SELECT a.id, u.name as patient_name, s.name as specialty_name, a.appointment_date, a.appointment_time, a.status 
            FROM appointments a 
            JOIN users u ON a.user_id = u.id
            JOIN specialties s ON a.specialty_id = s.id 
            WHERE a.doctor_id = ?
            ORDER BY a.appointment_date, a.appointment_time
        `, [doctorId]);

        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching appointments' });
    }
});

// Update Appointment Status
router.put('/appointments/:id/status', async (req, res) => {
    const { status } = req.body; // 'completed' or 'cancelled'
    const appointmentId = req.params.id;
    const doctorId = req.user.id; // User ID from token

    try {
        // Verify doctor owns this appointment (via doctor table)
        const [doctors] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [doctorId]);
        if (doctors.length === 0) return res.status(403).json({ message: 'Not authorized' });

        const realDoctorId = doctors[0].id;

        // Update status
        const [result] = await db.query(
            'UPDATE appointments SET status = ? WHERE id = ? AND doctor_id = ?',
            [status, appointmentId, realDoctorId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Appointment not found or unauthorized' });
        }

        res.json({ message: 'Appointment status updated' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error updating appointment' });
    }
});

// Get Today's Appointments (Waiting List)
router.get('/today', async (req, res) => {
    const userId = req.user.id;
    try {
        const [doctors] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [userId]);
        if (doctors.length === 0) return res.status(404).json({ message: 'Doctor not found' });
        const doctorId = doctors[0].id;

        const today = new Date().toISOString().split('T')[0];

        const [rows] = await db.query(`
            SELECT a.id, u.name as patient_name, a.appointment_time, a.status, a.insurance, a.appointment_type, a.doctor_notes
            FROM appointments a 
            JOIN users u ON a.user_id = u.id
            WHERE a.doctor_id = ? AND a.appointment_date = ? AND a.status != 'cancelled'
            ORDER BY a.appointment_time ASC
        `, [doctorId, today]);

        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching today\'s schedule' });
    }
});

// Get Appointment History
router.get('/history', async (req, res) => {
    const userId = req.user.id;
    try {
        const [doctors] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [userId]);
        if (doctors.length === 0) return res.status(404).json({ message: 'Doctor not found' });
        const doctorId = doctors[0].id;

        const [rows] = await db.query(`
            SELECT a.id, u.name as patient_name, a.appointment_date, a.appointment_time, a.status, a.doctor_notes
            FROM appointments a 
            JOIN users u ON a.user_id = u.id
            WHERE a.doctor_id = ? AND a.status = 'completed'
            ORDER BY a.appointment_date DESC, a.appointment_time DESC
            LIMIT 50
        `, [doctorId]);

        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching history' });
    }
});

// Save Doctor Notes
router.post('/notes', async (req, res) => {
    const { appointmentId, notes } = req.body;
    const userId = req.user.id;

    try {
        const [doctors] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [userId]);
        if (doctors.length === 0) return res.status(403).json({ message: 'Not authorized' });
        const doctorId = doctors[0].id;

        // Verify ownership
        const [appt] = await db.query('SELECT id FROM appointments WHERE id = ? AND doctor_id = ?', [appointmentId, doctorId]);
        if (appt.length === 0) return res.status(404).json({ message: 'Appointment not found' });

        await db.query('UPDATE appointments SET doctor_notes = ? WHERE id = ?', [notes, appointmentId]);
        res.json({ message: 'Notes saved successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error saving notes' });
    }
});

module.exports = router;
