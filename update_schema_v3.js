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

        // Add ticket_number to appointments
        try {
            await connection.query(`
                ALTER TABLE appointments
                ADD COLUMN ticket_number VARCHAR(20) NULL,
                ADD COLUMN called_at TIMESTAMP NULL;
            `);
            console.log('Added ticket_number and called_at columns to appointments table.');
        } catch (error) {
            if (error.code === 'ER_DUP_FIELDNAME') {
                console.log('Columns already exist in appointments.');
            } else {
                console.error('Error altering appointments table:', error);
            }
        }

        // Add room to doctors
        try {
            await connection.query(`
                ALTER TABLE doctors
                ADD COLUMN room VARCHAR(50) NULL;
            `);
            console.log('Added room column to doctors table.');
        } catch (error) {
            if (error.code === 'ER_DUP_FIELDNAME') {
                console.log('room column already exists in doctors.');
            } else {
                console.error('Error altering doctors table:', error);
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
