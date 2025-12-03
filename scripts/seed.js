const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function seedDatabase() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            multipleStatements: true // Enable multiple statements for running SQL files
        });

        console.log('Connected to MySQL server.');

        // Create Database if not exists
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
        await connection.query(`USE ${process.env.DB_NAME}`);
        console.log(`Selected database: ${process.env.DB_NAME}`);

        // Read and Execute Schema
        const schemaPath = path.join(__dirname, '..', 'database', 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');
        await connection.query(schemaSql);
        console.log('Schema applied successfully.');

        // Read and Execute Seeds
        const seedsPath = path.join(__dirname, '..', 'database', 'seeds.sql');
        const seedsSql = fs.readFileSync(seedsPath, 'utf8');
        await connection.query(seedsSql);
        console.log('Seeds applied successfully.');

        // Programmatic User Seeding (to handle password hashing)
        const bcrypt = require('bcrypt');
        const hashedPassword = await bcrypt.hash('123456', 10);

        // 1. Create Admin
        const [adminResult] = await connection.query(
            'INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)',
            ['Admin User', 'admin@salvmed.com', hashedPassword, '0000000000', 'admin']
        );
        console.log('Admin user created.');

        // 2. Create Doctor User
        const [docResult] = await connection.query(
            'INSERT INTO users (name, email, password, phone, role) VALUES (?, ?, ?, ?, ?)',
            ['Dr. House', 'house@salvmed.com', hashedPassword, '1111111111', 'doctor']
        );
        const doctorUserId = docResult.insertId;
        console.log('Doctor user created.');

        // 3. Create Doctor Profile (Cardiology = ID 1 based on seeds.sql order usually, but let's fetch it to be safe or assume 1)
        // We reset auto_increment in seeds.sql so Cardiologia should be 1.
        await connection.query(
            'INSERT INTO doctors (user_id, specialty_id, crm, bio) VALUES (?, ?, ?, ?)',
            [doctorUserId, 1, 'CRM-12345', 'Especialista em diagnósticos complexos.']
        );
        console.log('Doctor profile created.');

        await connection.end();
        console.log('Database setup complete!');
        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
}

seedDatabase();
