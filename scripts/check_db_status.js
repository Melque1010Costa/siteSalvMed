const db = require('../config/database');

async function checkDB() {
    try {
        console.log('Checking Users table...');
        const [users] = await db.query('SELECT COUNT(*) as count FROM users');
        console.log(`Users count: ${users[0].count}`);

        console.log('Checking Exams table...');
        const [exams] = await db.query('SELECT COUNT(*) as count FROM exams');
        console.log(`Exams count: ${exams[0].count}`);

        console.log('Database check passed!');
        process.exit(0);
    } catch (error) {
        console.error('Database check failed:', error);
        process.exit(1);
    }
}

checkDB();
