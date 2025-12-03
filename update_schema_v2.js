const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'salvmed'
};

async function updateSchema() {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to database.');

        // Add doctor_notes to appointments
        try {
            await connection.query(`
                ALTER TABLE appointments
                ADD COLUMN doctor_notes TEXT NULL;
            `);
            console.log('Added doctor_notes column to appointments table.');
        } catch (error) {
            if (error.code === 'ER_DUP_FIELDNAME') {
                console.log('doctor_notes column already exists.');
            } else {
                console.error('Error adding doctor_notes column:', error);
            }
        }

        // Add profile_pic to users
        try {
            await connection.query(`
                ALTER TABLE users
                ADD COLUMN profile_pic VARCHAR(255) NULL;
            `);
            console.log('Added profile_pic column to users table.');
        } catch (error) {
            if (error.code === 'ER_DUP_FIELDNAME') {
                console.log('profile_pic column already exists.');
            } else {
                console.error('Error adding profile_pic column:', error);
            }
        }

    } catch (error) {
        console.error('Database connection failed:', error);
    } finally {
        if (connection) await connection.end();
        process.exit();
    }
}

updateSchema();
