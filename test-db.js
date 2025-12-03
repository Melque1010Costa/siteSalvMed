const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
});

const promisePool = pool.promise();

async function testConnection() {
    try {
        console.log('Testing connection...');
        console.log(`Host: ${process.env.DB_HOST}`);
        console.log(`User: ${process.env.DB_USER}`);
        console.log(`Database: ${process.env.DB_NAME}`);

        const [rows] = await promisePool.query('SELECT 1 as val');
        console.log('Connection successful:', rows);

        const [tables] = await promisePool.query('SHOW TABLES');
        console.log('Tables:', tables);

        const [specialties] = await promisePool.query('SELECT * FROM specialties');
        console.log('Specialties count:', specialties.length);

    } catch (error) {
        console.error('Connection failed:', error);
    } finally {
        pool.end();
    }
}

testConnection();
