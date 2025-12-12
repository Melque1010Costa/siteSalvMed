const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
require('dotenv').config();


const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use((req, res, next) => {
    console.log(`[Request] ${req.method} ${req.url}`);
    next();
});

// Routes
const apiRoutes = require('./routes/api');
const adminRoutes = require('./routes/admin');
const doctorRoutes = require('./routes/doctor');
const examRoutes = require('./routes/exams');


app.use('/api/admin', adminRoutes);
app.use('/api/doctor', doctorRoutes);
app.use('/api/exams', examRoutes);
app.use('/api', apiRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads')));

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(port, async () => {
    console.log(`Server running on port ${port}`);
    try {
        const db = require('./config/database');
        const [rows] = await db.query('SELECT 1');
        console.log('Database connection successful:', rows);
    } catch (error) {
        console.error('Database connection failed on startup:', error);
    }
});
