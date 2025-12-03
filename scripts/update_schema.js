const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
};

async function updateSchema() {
    let connection;
    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to database.');

        // 1. Create exam_results table
        console.log('Creating exam_results table...');
        await connection.query(`
            CREATE TABLE IF NOT EXISTS exam_results (
                id INT AUTO_INCREMENT PRIMARY KEY,
                patient_id INT NOT NULL,
                doctor_id INT NOT NULL,
                file_name VARCHAR(255) NOT NULL,
                file_path VARCHAR(255) NOT NULL,
                description TEXT,
                upload_date DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (patient_id) REFERENCES users(id),
                FOREIGN KEY (doctor_id) REFERENCES doctors(id)
            )
        `);
        console.log('exam_results table created/verified.');

        // 2. Add columns to appointments table
        console.log('Checking appointments table columns...');
        const [columns] = await connection.query(`SHOW COLUMNS FROM appointments`);
        const columnNames = columns.map(c => c.Field);

        if (!columnNames.includes('insurance')) {
            console.log('Adding insurance column...');
            await connection.query(`ALTER TABLE appointments ADD COLUMN insurance VARCHAR(100)`);
        }

        if (!columnNames.includes('appointment_type')) {
            console.log('Adding appointment_type column...');
            await connection.query(`ALTER TABLE appointments ADD COLUMN appointment_type VARCHAR(50) DEFAULT 'Consulta'`);
        }

        if (!columnNames.includes('observation')) {
            console.log('Adding observation column...');
            await connection.query(`ALTER TABLE appointments ADD COLUMN observation TEXT`);
        }

        console.log('Schema update completed successfully.');

    } catch (error) {
        console.error('Error updating schema:', error);
    } finally {
        if (connection) await connection.end();
    }
}

updateSchema();
