const express = require('express');
const router = express.Router();
const db = require('../config/database');
const multer = require('multer'); // Biblioteca de Upload
const path = require('path');
const fs = require('fs');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

// --- CONFIGURAÇÃO DE UPLOAD (MULTER) ---
// Cria a pasta automaticamente se não existir
const uploadDir = path.join(__dirname, '../public/uploads/exams');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        // Nome do arquivo: exam-IDCONSULTA-TIMESTAMP.ext
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'exam-' + req.params.id + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // Limite de 10MB
    fileFilter: (req, file, cb) => {
        // Aceita Imagens e PDF
        const filetypes = /jpeg|jpg|png|pdf/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Apenas arquivos de Imagem (JPG, PNG) ou PDF são permitidos.'));
    }
});

// Middleware: Require Doctor Role
router.use((req, res, next) => {
    console.log('Doctor middleware hit:', req.url);
    next();
});
router.use(authenticateToken, authorizeRole(['doctor']));

// 7. Listar Pacientes (Para a lista lateral) - MOVED TO TOP
router.get('/patients', async (req, res) => {
    const { search } = req.query;
    console.log('GET /patients hit', search);
    try {
        let query = "SELECT id, name, email, phone, created_at FROM users WHERE role = 'patient'";
        const params = [];

        if (search) {
            query += " AND (name LIKE ? OR id = ?)";
            params.push(`%${search}%`, search);
        }

        query += " ORDER BY name ASC";

        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching patients' });
    }
});

// 8. Listar Todos os Exames (Para a lista lateral)
router.get('/all-exams', async (req, res) => {
    const { search } = req.query;
    console.log('GET /all-exams hit', search);
    try {
        // Join with appointments and users to get patient name
        let query = `
            SELECT e.id, e.file_name, e.file_path, e.upload_date as uploaded_at, 
                   u.name as patient_name, u.id as patient_id,
                   a.appointment_date
            FROM exams e
            LEFT JOIN appointments a ON e.appointment_id = a.id
            LEFT JOIN users u ON (a.user_id = u.id OR e.patient_id = u.id)
        `;
        const params = [];

        if (search) {
            query += " WHERE u.name LIKE ? OR u.id = ?";
            params.push(`%${search}%`, search);
        }

        query += " ORDER BY e.upload_date DESC";

        const [rows] = await db.query(query, params);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching exams' });
    }
});

// 1. Listar Consultas (Removido Ticket/Telão)
router.get('/appointments', async (req, res) => {
    const userId = req.user.id;
    const { startDate, endDate } = req.query;

    try {
        const [doctors] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [userId]);
        if (doctors.length === 0) {
            return res.status(404).json({ message: 'Doctor profile not found' });
        }
        const doctorId = doctors[0].id;

        let query = `
            SELECT a.id, u.name as patient_name, s.name as specialty_name, 
                   a.appointment_date, a.appointment_time, a.status, 
                   a.insurance, a.appointment_type, a.observation, a.doctor_notes
            FROM appointments a 
            JOIN users u ON a.user_id = u.id
            JOIN specialties s ON a.specialty_id = s.id 
            WHERE a.doctor_id = ?`;

        const params = [doctorId];

        if (startDate && endDate) {
            query += ' AND a.appointment_date BETWEEN ? AND ?';
            params.push(startDate, endDate);
        } else if (startDate) {
            query += ' AND a.appointment_date >= ?';
            params.push(startDate);
        }

        query += ' ORDER BY a.appointment_date, a.appointment_time';

        const [rows] = await db.query(query, params);

        res.status(200).json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Error fetching appointments' });
    }
});

// 2. NOVA ROTA: Upload de Exames
router.post('/appointments/:id/upload-exam', upload.single('examFile'), async (req, res) => {
    const appointmentId = req.params.id;
    const userId = req.user.id;

    if (!req.file) return res.status(400).json({ message: 'Nenhum arquivo enviado.' });

    try {
        const [doctors] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [userId]);
        const doctorId = doctors[0].id;

        // Verifica se a consulta é desse médico
        const [appt] = await db.query('SELECT id FROM appointments WHERE id = ? AND doctor_id = ?', [appointmentId, doctorId]);
        if (appt.length === 0) {
            fs.unlinkSync(req.file.path); // Deleta arquivo se não for autorizado
            return res.status(403).json({ message: 'Consulta não autorizada.' });
        }

        // Salva no banco
        await db.query(
            'INSERT INTO exams (appointment_id, file_name, file_path) VALUES (?, ?, ?)',
            [appointmentId, req.file.originalname, `/uploads/exams/${req.file.filename}`]
        );

        res.status(201).json({ message: 'Exame anexado com sucesso.', file: req.file.filename });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao salvar exame.' });
    }
});

// 2.2 NOVA ROTA: Listar Consultas de um Paciente (Para anexar exames)
router.get('/patients/:id/appointments', async (req, res) => {
    const patientId = req.params.id;
    try {
        const [rows] = await db.query(`
            SELECT a.id, a.appointment_date, a.appointment_time, a.status, a.appointment_type, 
                   d.name as doctor_name, s.name as specialty_name
            FROM appointments a
            JOIN doctors doc ON a.doctor_id = doc.id
            JOIN users d ON doc.user_id = d.id
            JOIN specialties s ON a.specialty_id = s.id
            WHERE a.user_id = ?
            ORDER BY a.appointment_date DESC
        `, [patientId]);
        res.json(rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao buscar consultas do paciente.' });
    }
});

// 2.1 NOVA ROTA: Upload de Exames por Paciente (Sem consulta)
router.post('/patients/:id/upload-exam', upload.single('examFile'), async (req, res) => {
    const patientId = req.params.id;

    if (!req.file) return res.status(400).json({ message: 'Nenhum arquivo enviado.' });

    try {
        // Salva no banco vinculado ao paciente
        await db.query(
            'INSERT INTO exams (patient_id, file_name, file_path, upload_date) VALUES (?, ?, ?, NOW())',
            [patientId, req.file.originalname, `/uploads/exams/${req.file.filename}`]
        );

        res.status(201).json({ message: 'Exame anexado com sucesso.', file: req.file.filename });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Erro ao salvar exame.' });
    }
});

// 3. NOVA ROTA: Listar Exames
router.get('/appointments/:id/exams', async (req, res) => {
    const appointmentId = req.params.id;
    try {
        const [rows] = await db.query('SELECT * FROM exams WHERE appointment_id = ?', [appointmentId]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Erro ao buscar exames.' });
    }
});

// 4. Atualizar Status e Notas
router.put('/appointments/:id/status', async (req, res) => {
    const { status, observation, doctor_notes } = req.body;
    const appointmentId = req.params.id;
    const doctorId = req.user.id;

    try {
        const [doctors] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [doctorId]);
        if (doctors.length === 0) return res.status(403).json({ message: 'Not authorized' });
        const realDoctorId = doctors[0].id;

        let query = 'UPDATE appointments SET status = ?';
        const params = [status];

        if (observation !== undefined) {
            query += ', observation = ?';
            params.push(observation);
        }
        if (doctor_notes !== undefined) {
            query += ', doctor_notes = ?';
            params.push(doctor_notes);
        }

        query += ' WHERE id = ? AND doctor_id = ?';
        params.push(appointmentId, realDoctorId);

        const [result] = await db.query(query, params);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Appointment not found' });
        }

        res.json({ message: 'Appointment updated successfully' });
    } catch (error) {
        console.error('Error updating appointment:', error);
        res.status(500).json({ message: 'Error updating appointment' });
    }
});

// 5. Gerar Relatório (Layout Verde #18433C)
router.get('/appointments/:id/report', async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    try {
        const [doctors] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [userId]);
        const doctorId = doctors[0].id;

        const [rows] = await db.query(`
            SELECT a.*, u.name as patient_name, d_u.name as doctor_name, d.crm
            FROM appointments a
            JOIN users u ON a.user_id = u.id
            JOIN doctors d ON a.doctor_id = d.id
            JOIN users d_u ON d.user_id = d_u.id
            WHERE a.id = ? AND a.doctor_id = ?
        `, [id, doctorId]);

        if (rows.length === 0) return res.status(404).send('Appointment not found');
        const appt = rows[0];

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Laudo Médico - ${appt.patient_name}</title>
                <style>
                    body { font-family: sans-serif; padding: 40px; color: #333; max-width: 210mm; margin: 0 auto; }
                    .header { border-bottom: 4px solid #18433C; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
                    .logo-text { color: #18433C; font-size: 32px; font-weight: bold; text-transform: uppercase; }
                    .doc-type { background-color: #18433C; color: white; padding: 5px 15px; border-radius: 4px; font-weight: bold; }
                    .info-box { background-color: #f0f7f4; border-left: 5px solid #18433C; padding: 15px; margin-bottom: 25px; }
                    .info-row { display: flex; justify-content: space-between; margin-bottom: 10px; }
                    .label { font-size: 12px; color: #666; text-transform: uppercase; }
                    .value { font-size: 16px; font-weight: bold; color: #000; }
                    .content-area { min-height: 400px; line-height: 1.6; text-align: justify; }
                    .signature { margin-top: 50px; text-align: center; border-top: 1px solid #ccc; padding-top: 10px; width: 300px; margin-left: auto; margin-right: auto; }
                    .footer { text-align: center; font-size: 10px; color: #999; margin-top: 50px; border-top: 1px solid #eee; padding-top: 10px; }
                    @media print { .no-print { display: none; } body { padding: 0; } }
                </style>
            </head>
            <body>
                <button class="no-print" onclick="window.print()" style="margin-bottom:20px; padding:10px; background:#18433C; color:white; border:none; cursor:pointer;">Imprimir Documento</button>
                
                <div class="header">
                    <div>
                        <div class="logo-text">SalvMed</div>
                        <div style="font-size: 12px; color: #666;">Complexo Médico Integrado</div>
                    </div>
                    <div class="doc-type">LAUDO MÉDICO</div>
                </div>

                <div class="info-box">
                    <div class="info-row">
                        <div><div class="label">Paciente</div><div class="value">${appt.patient_name}</div></div>
                        <div><div class="label">Data</div><div class="value">${new Date(appt.appointment_date).toLocaleDateString()}</div></div>
                    </div>
                    <div class="info-row">
                        <div><div class="label">Médico</div><div class="value">Dr(a). ${appt.doctor_name}</div></div>
                        <div><div class="label">CRM</div><div class="value">${appt.crm || 'N/A'}</div></div>
                    </div>
                </div>

                <h3>Descrição Clínica / Conduta</h3>
                <div class="content-area">
                    ${(appt.doctor_notes || 'Nenhuma observação registrada.').replace(/\n/g, '<br>')}
                </div>

                <div class="signature">
                    <strong>Dr(a). ${appt.doctor_name}</strong><br>
                    CRM: ${appt.crm || ''}
                </div>

                <div class="footer">
                    Documento gerado digitalmente pelo sistema SalvMed em ${new Date().toLocaleString()}.<br>
                    SalvMed - Excelência e Tecnologia em Saúde.
                </div>
            </body>
            </html>
        `;
        res.send(html);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error generating report');
    }
});

// 6. Gerar Receita (Layout Verde #18433C)
router.get('/appointments/:id/prescription', async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    try {
        const [doctors] = await db.query('SELECT id FROM doctors WHERE user_id = ?', [userId]);
        const doctorId = doctors[0].id;

        const [rows] = await db.query(`
            SELECT a.*, u.name as patient_name, d_u.name as doctor_name, d.crm
            FROM appointments a
            JOIN users u ON a.user_id = u.id
            JOIN doctors d ON a.doctor_id = d.id
            JOIN users d_u ON d.user_id = d_u.id
            WHERE a.id = ? AND a.doctor_id = ?
        `, [id, doctorId]);

        if (rows.length === 0) return res.status(404).send('Appointment not found');
        const appt = rows[0];

        const html = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Receituário - ${appt.patient_name}</title>
                <style>
                    body { font-family: 'Arial', sans-serif; padding: 40px; max-width: 210mm; margin: 0 auto; background: white; }
                    .header { text-align: center; color: #18433C; margin-bottom: 40px; }
                    .brand { font-size: 36px; font-weight: bold; letter-spacing: 2px; }
                    .prescription-container { border: 2px solid #18433C; border-radius: 15px; padding: 40px; min-height: 600px; position: relative; }
                    .patient-info { border-bottom: 1px dashed #ccc; padding-bottom: 15px; margin-bottom: 30px; }
                    .patient-name { font-size: 18px; font-weight: bold; color: #333; }
                    .rx-symbol { font-size: 40px; font-family: serif; font-style: italic; color: #18433C; margin-bottom: 20px; }
                    .medication-lines { line-height: 2.5; font-size: 16px; }
                    .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 80px; color: rgba(24, 67, 60, 0.05); font-weight: bold; z-index: 0; pointer-events: none; }
                    .footer-doc { margin-top: 50px; display: flex; justify-content: space-between; align-items: flex-end; }
                    .doc-sig { text-align: center; border-top: 2px solid #18433C; padding-top: 10px; width: 40%; }
                    @media print { .no-print { display: none; } }
                </style>
            </head>
            <body>
                <button class="no-print" onclick="window.print()" style="margin-bottom:20px; padding:10px; background:#18433C; color:white; border:none; cursor:pointer;">Imprimir Receita</button>
                
                <div class="header">
                    <div class="brand">SALVMED</div>
                    <small>Dr(a). ${appt.doctor_name} - Clínico Geral</small>
                </div>

                <div class="prescription-container">
                    <div class="watermark">SALVMED</div>
                    
                    <div class="patient-info">
                        <span style="color:#18433C; font-weight:bold;">PARA:</span> 
                        <span class="patient-name">${appt.patient_name}</span>
                    </div>

                    <div class="rx-symbol">Rx</div>

                    <div class="medication-lines" contenteditable="true">
                        <p>1. _______________________________________________________</p>
                        <p>   Posologia: _____________________________________________</p>
                        <br>
                        <p>2. _______________________________________________________</p>
                        <p>   Posologia: _____________________________________________</p>
                    </div>

                    <div class="footer-doc">
                        <div>Data: ${new Date().toLocaleDateString()}</div>
                        <div class="doc-sig">
                            <strong>Dr(a). ${appt.doctor_name}</strong><br>
                            CRM: ${appt.crm || ''}
                        </div>
                    </div>
                </div>
            </body>
            </html>
        `;
        res.send(html);
    } catch (error) {
        console.error(error);
        res.status(500).send('Error generating prescription');
    }
});

module.exports = router;