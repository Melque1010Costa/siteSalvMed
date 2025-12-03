const db = require('../config/database');

async function checkDb() {
    try {
        const [rows] = await db.query('SELECT 1');
        console.log('Database connection successful:', rows);

        const [columns] = await db.query('SHOW COLUMNS FROM users LIKE "profile_pic"');
        console.log('profile_pic column in users table:', columns);

        const [doctorCount] = await db.query('SELECT COUNT(*) as count FROM doctors');
        console.log('Doctor count:', doctorCount[0].count);

        const [appointmentCount] = await db.query('SELECT COUNT(*) as count FROM appointments');
        console.log('Appointment count:', appointmentCount[0].count);

    } catch (error) {
        console.error('Database check failed:', error);
    } finally {
        process.exit();
    }
}

checkDb();
