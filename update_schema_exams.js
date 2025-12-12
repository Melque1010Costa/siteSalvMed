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

        // Create appointment_files table
        try {
            await connection.query(`
                CREATE TABLE IF NOT EXISTS appointment_files (
                    id INT AUTO_INCREMENT PRIMARY KEY,
                    appointment_id INT NOT NULL,
                    file_path VARCHAR(255) NOT NULL,
                    file_name VARCHAR(255) NOT NULL,
                    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE
                );
            `);
            console.log('Created appointment_files table.');
        } catch (error) {
            console.error('Error creating appointment_files table:', error);
        }

    } catch (error) {
        console.error('Database connection failed:', error);
    } finally {
        if (connection) await connection.end();
        process.exit();
    }
}

updateSchema();
