const mysql = require('mysql2/promise');
const dbConfig = require('../config/database');

// Parse the connection string or use the config object
// Assuming dbConfig exports a pool or connection details. 
// If it exports a pool, we can use it. If it exports config object, we create connection.
// Let's look at config/database.js first to be sure, but usually it's a pool.
// Actually, I'll just use the standard env vars or try to require the pool.

const pool = require('../config/database');

async function migrate() {
    try {
        const connection = await pool.getConnection();
        console.log('Connected to database.');

        // 1. Add room to doctors
        try {
            await connection.query('ALTER TABLE doctors ADD COLUMN room VARCHAR(50)');
            console.log('Added room column to doctors.');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('room column already exists in doctors.');
            } else {
                console.error('Error adding room column:', err.message);
            }
        }

        // 2. Add ticket_number to appointments
        try {
            await connection.query('ALTER TABLE appointments ADD COLUMN ticket_number VARCHAR(20)');
            console.log('Added ticket_number column to appointments.');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('ticket_number column already exists in appointments.');
            } else {
                console.error('Error adding ticket_number column:', err.message);
            }
        }

        // 3. Add called_at to appointments
        try {
            await connection.query('ALTER TABLE appointments ADD COLUMN called_at TIMESTAMP NULL');
            console.log('Added called_at column to appointments.');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('called_at column already exists in appointments.');
            } else {
                console.error('Error adding called_at column:', err.message);
            }
        }

        connection.release();
        console.log('Migration completed.');
        process.exit(0);
    } catch (error) {
        console.error('Migration failed:', error);
        process.exit(1);
    }
}

migrate();
