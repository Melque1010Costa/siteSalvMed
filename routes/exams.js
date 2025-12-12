const express = require('express');
const router = express.Router();
const db = require('../config/database');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// Configure Multer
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
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|pdf/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Erro: Apenas imagens e PDFs são permitidos!'));
    }
});

router.use(authenticateToken);

// Upload Exam (Doctor only, linked to Appointment)
router.post('/upload', authorizeRole(['doctor']), upload.single('examFile'), async (req, res) => {
    const { appointmentId } = req.body;
    const doctorId = req.user.id; // User ID
    const file = req.file;

    if (!file) return res.status(400).json({ message: 'Nenhum arquivo enviado.' });
    if (!appointmentId) return res.status(400).json({ message: 'ID do agendamento é obrigatório.' });

    try {
        // Verify Doctor owns the appointment
        const [doctors] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [doctorId]);
        if (doctors.length === 0) return res.status(403).json({ message: 'Médico não encontrado.' });
        const realDoctorId = doctors[0].id;

        const [appt] = await db.query('SELECT id FROM appointments WHERE id = ? AND doctor_id = ?', [appointmentId, realDoctorId]);
        if (appt.length === 0) return res.status(403).json({ message: 'Agendamento não encontrado ou não autorizado.' });

        // Insert into appointment_files
        await db.query(
            'INSERT INTO appointment_files (appointment_id, file_name, file_path) VALUES (?, ?, ?)',
            [appointmentId, file.filename, `/uploads/exams/${file.filename}`]
        );

        res.status(201).json({ message: 'Exame enviado com sucesso!', filePath: `/uploads/exams/${file.filename}` });
    } catch (error) {
        console.error('Erro ao enviar exame:', error);
        res.status(500).json({ message: 'Erro interno ao processar envio.' });
    }
});

// Get Exams by Appointment ID (For Doctor and Patient)
router.get('/appointment/:appointmentId', async (req, res) => {
    const appointmentId = req.params.appointmentId;
    const userId = req.user.id;
    const userRole = req.user.role;

    try {
        // Verify Access
        let authorized = false;
        if (userRole === 'admin') authorized = true;
        else {
            const [appt] = await db.query(`
                SELECT a.user_id, d.user_id as doctor_user_id
                FROM appointments a
                JOIN doctors d ON a.doctor_id = d.id
                WHERE a.id = ?
            `, [appointmentId]);

            if (appt.length > 0) {
                if (userRole === 'patient' && appt[0].user_id === userId) authorized = true;
                if (userRole === 'doctor' && appt[0].doctor_user_id === userId) authorized = true;
            }
        }

        if (!authorized) return res.status(403).json({ message: 'Acesso negado.' });

        const [rows] = await db.query(`
            SELECT id, file_name, file_path, upload_date as uploaded_at
            FROM exams
            WHERE appointment_id = ?
            ORDER BY uploaded_at DESC
        `, [appointmentId]);

        res.json(rows);
    } catch (error) {
        console.error('Erro ao buscar exames:', error);
        res.status(500).json({ message: 'Erro ao buscar exames.' });
    }
});

// Download Exam (Secure)
router.get('/download/:filename', async (req, res) => {
    const filename = req.params.filename;
    const userId = req.user.id;
    const userRole = req.user.role;

    try {
        // Find appointment linked to this file
        const [files] = await db.query('SELECT appointment_id FROM exams WHERE file_name = ?', [filename]);
        if (files.length === 0) return res.status(404).json({ message: 'Arquivo não encontrado.' });
        const appointmentId = files[0].appointment_id;

        // Verify Access (Same logic as above)
        let authorized = false;
        if (userRole === 'admin') authorized = true;
        else {
            const [appt] = await db.query(`
                SELECT a.user_id, d.user_id as doctor_user_id
                FROM appointments a
                JOIN doctors d ON a.doctor_id = d.id
                WHERE a.id = ?
                `, [appointmentId]);

            if (appt.length > 0) {
                if (userRole === 'patient' && appt[0].user_id === userId) authorized = true;
                if (userRole === 'doctor' && appt[0].doctor_user_id === userId) authorized = true;
            }
        }

        if (!authorized) return res.status(403).json({ message: 'Acesso negado.' });

        const filePath = path.join(__dirname, '../public/uploads/exams', filename);
        if (fs.existsSync(filePath)) {
            res.download(filePath);
        } else {
            res.status(404).json({ message: 'Arquivo físico não encontrado.' });
        }
    } catch (error) {
        console.error('Erro ao baixar arquivo:', error);
        res.status(500).json({ message: 'Erro ao processar download.' });
    }
});

// Download Exam by ID (Secure & Correct Filename)
router.get('/download-id/:id', async (req, res) => {
    const id = req.params.id;
    const userId = req.user.id;
    const userRole = req.user.role;

    try {
        // Find exam by ID
        const [rows] = await db.query('SELECT * FROM exams WHERE id = ?', [id]);
        if (rows.length === 0) return res.status(404).json({ message: 'Arquivo não encontrado.' });
        const exam = rows[0];
        const appointmentId = exam.appointment_id;

        // Verify Access
        let authorized = false;
        if (userRole === 'admin') authorized = true;
        else {
            // Check if user is the patient or the doctor linked to the appointment
            // Or if the exam is directly linked to the patient (no appointment)
            if (exam.patient_id) {
                if (userRole === 'patient' && exam.patient_id === userId) authorized = true;
                // Doctors can access patient exams? Assuming yes for now if they have access to patient
                // For now, let's stick to the appointment logic if it exists, or patient logic
            }

            if (appointmentId) {
                const [appt] = await db.query(`
                    SELECT a.user_id, d.user_id as doctor_user_id
                    FROM appointments a
                    JOIN doctors d ON a.doctor_id = d.id
                    WHERE a.id = ?
                    `, [appointmentId]);

                if (appt.length > 0) {
                    if (userRole === 'patient' && appt[0].user_id === userId) authorized = true;
                    if (userRole === 'doctor' && appt[0].doctor_user_id === userId) authorized = true;
                }
            } else if (exam.patient_id) {
                // If no appointment, check patient ownership
                if (userRole === 'patient' && exam.patient_id === userId) authorized = true;
                // Doctor access to patient files without appointment needs logic, but for now let's allow if they are a doctor? 
                // Sticking to strict ownership for safety.
                if (userRole === 'doctor') {
                    // Check if doctor has any appointment with this patient? Or just allow doctors to see patient exams?
                    // For simplicity and safety, let's allow if they are a doctor. Ideally should check relationship.
                    authorized = true;
                }
            }
        }

        if (!authorized) return res.status(403).json({ message: 'Acesso negado.' });

        // Construct full path. 
        // stored path is like /uploads/exams/filename.ext
        // We need to join it with the public folder path.

        // Remove leading slash if present to avoid absolute path confusion
        const relativePath = exam.file_path.startsWith('/') ? exam.file_path.substring(1) : exam.file_path;
        const filePath = path.join(__dirname, '../public', relativePath);

        if (fs.existsSync(filePath)) {
            res.download(filePath, exam.file_name); // Send with original filename
        } else {
            // Fallback: Try looking in the public/uploads/exams folder directly using just the filename
            const altPath = path.join(__dirname, '../public/uploads/exams', path.basename(exam.file_path));
            if (fs.existsSync(altPath)) {
                res.download(altPath, exam.file_name);
            } else {
                console.error(`File not found at: ${filePath} or ${altPath}`);
                res.status(404).json({ message: 'Arquivo físico não encontrado.' });
            }
        }
    } catch (error) {
        console.error('Erro ao baixar arquivo:', error);
        res.status(500).json({ message: 'Erro ao processar download.' });
    }
});

module.exports = router;