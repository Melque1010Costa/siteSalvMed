const db = require('../config/database');

async function checkUsers() {
    try {
        const [rows] = await db.query('SELECT id, name, email, role FROM users');
        console.log('Users in DB:');
        console.table(rows);
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

checkUsers();
